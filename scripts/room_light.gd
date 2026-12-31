class_name RoomLight
extends RefCounted
## Fight lighting (2026-11-29). The painted combat rooms carry their light sources in data/rooms/<room>_lights.json
## (found in the art by tools/art/room_lights.py): candles, fires, windows, the moon. This class places them on the
## screen and feeds every lit material: the room layers (shaders/room_lit), the halos and light shafts
## (shaders/room_glow), each figure (shaders/unit_lit: lit on the side facing the light, rim-lit on that edge, in
## shadow on the far side) and each figure's cast shadows (shaders/unit_shadow).

const MAX := 24
const ROOM_FX := preload("res://shaders/room_fx.gdshader")
const ROOM_SIZE := Vector2(1480, 470)
static var lights: Array = []     # {pos: Vector2 (canvas px), range: float (canvas px), col: Color, I: float, kind: String}
static var mats: Array = []       # weakrefs
static var version := 0
static var active := false        # the current room has a lights file: only then are figures lit by it
## The rooms keep their painted light (Cole, 2026-12-07: the figures are lit to match the painting; the painting is
## not relit). True brings back the 2026-11-29 prototype that relit the room layers and laid halos over them.
const ROOMS_RELIT := false
static var look := {"ambient": 0.42, "ambient_col": Color(0.78, 0.8, 0.88), "unit_ambient": 0.5, "side": 0.6, "rim": 1.1,
	"glow": 1.0, "shadow": 0.62,
	"soft": 0.35, "relief": 1.4, "back_k": 0.6, "tint": 0.6, "back_rim": 0.8}   # how hard a relit figure's brightest light rolls off (shaders/rig_lit): less than 1 keeps the room's contrast

## Places the room's lights on screen. `layer` is a room layer (any; they share the frame) so its transform maps the
## painting's coordinates to the canvas.
static func load_room(room: String, layer: Control) -> void:
	lights = []
	fx.clear()
	var path := "res://data/rooms/%s_lights.json" % room
	active = FileAccess.file_exists(path) and OS.get_environment("OSTIUM_FLAT") == ""
	if active:
		var d = JSON.parse_string(FileAccess.get_file_as_string(path))
		var xf := layer.get_global_transform()
		var k := xf.get_scale().x * (layer.size.x / ROOM_SIZE.x)
		var amb: Dictionary = d.get("ambient", {}) if d is Dictionary else {}
		if not amb.is_empty():   # the room's own average light (tools/art/room_probe.py)
			look.unit_ambient = float(amb.level)
			look.ambient_col = Color(amb.col[0], amb.col[1], amb.col[2])
		for l in (d.get("lights", []) if d is Dictionary else []):
			var p: Vector2 = xf * (Vector2(l.u, l.v) * layer.size)
			var c: Array = l.col
			lights.append({"pos": p, "range": float(l.range) * k, "col": Color(c[0], c[1], c[2]), "I": float(l.I), "kind": String(l.kind),
				"fill": bool(l.get("fill", false))})
	StageLight.load_room(room, layer)
	version += 1
	refresh()

## No room's lights (out of the fight): lit materials fall back to their painted look.
static func clear() -> void:
	lights = []
	fx.clear()
	StageLight.clear()
	active = false
	version += 1
	refresh()

static func register(mat: ShaderMaterial) -> ShaderMaterial:
	mats.append(weakref(mat))
	_push(mat)
	return mat

static func material(shader: Shader) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = shader
	m.set_shader_parameter("noise", UiCard.NOISE)
	return register(m)

static func refresh() -> void:
	var keep: Array = []
	for w in mats:
		var m = w.get_ref()
		if m:
			_push(m)
			keep.append(w)
	mats = keep

static func _push(m: ShaderMaterial) -> void:
	var pos := PackedVector4Array()
	var col := PackedVector4Array()
	# the effects' lights go in first (at most FX_MAX), the room's fill what is left
	var now := clock
	for id in fx:
		if pos.size() >= FX_MAX:
			break
		var e: Dictionary = fx[id]
		var I: float = e.I * _fx_fade(e, now)
		pos.append(Vector4(e.pos.x, e.pos.y, e.range, e.kind))
		col.append(Vector4(e.col.r, e.col.g, e.col.b, I))
	# in a room whose light was measured (StageLight) the figures and their edges take that; only the effects' lights are laid on top. The
	# painted room itself (shaders/room_fx) still flickers by the fires found in it
	var room_lights: Array = [] if StageLight.on and m.shader != ROOM_FX else lights
	for l in room_lights.slice(0, MAX - pos.size()):
		var kind_id: float = {"flame": 0.0, "fire": 1.0, "window": 2.0, "moon": 3.0, "sky": 4.0}.get(l.kind, 0.0)
		pos.append(Vector4(l.pos.x, l.pos.y, l.range, kind_id))
		col.append(Vector4(l.col.r, l.col.g, l.col.b, l.I))
	var n := pos.size()
	while pos.size() < MAX:
		pos.append(Vector4.ZERO)
		col.append(Vector4.ZERO)
	m.set_shader_parameter("light_pos", pos)
	m.set_shader_parameter("light_col", col)
	m.set_shader_parameter("light_count", n)
	m.set_shader_parameter("use_scene", active)
	for k in look:
		m.set_shader_parameter(k, look[k])
	StageLight.push(m)

# ------------------------------------------------------------------ effects' lights (Cole, 2026-12-07)
## Light thrown by what happens in the fight: the Elementalist's attuned course in the hand, a bolt or a flask in flight,
## an element bursting on its target, sparks off a blow. Each is one entry in the lights every figure is lit by (kind 5:
## no flicker, no halo; kind 0 flickers like a flame), set or moved every frame by whatever makes it and dropped when it
## runs out. They do not move the figures' shadows (strongest() reads the room's lights only).
const FX_MAX := 8
static var fx := {}       # id -> {pos: Vector2 (canvas px), col: Color, I, range, kind, t0, life (s; < 0: until cleared)}
static var _fx_n := 0

## Sets (or moves) an effect's light. `life` < 0 keeps it until fx_clear(id); otherwise it fades out over `life` s.
static func fx_set(id: String, pos: Vector2, col: Color, I: float, rng: float, kind := 5.0, life := -1.0) -> void:
	var e: Dictionary = fx.get(id, {})
	var keep_t := not e.is_empty() and life < 0.0
	fx[id] = {"pos": pos, "col": col, "I": I, "range": rng, "kind": kind, "life": life,
		"t0": e.t0 if keep_t else clock}

## A short flash that fades by itself (an element bursting, sparks off a blow).
static func fx_flash(pos: Vector2, col: Color, I: float, rng: float, dur := 0.35) -> void:
	_fx_n += 1
	fx_set("flash%d" % _fx_n, pos, col, I, rng, 5.0, dur)

static func fx_clear(id: String) -> void:
	fx.erase(id)

static func _fx_fade(e: Dictionary, now: float) -> float:
	if float(e.life) < 0.0:
		return 1.0
	var u: float = (now - float(e.t0)) / maxf(float(e.life), 0.01)
	return clampf(1.0 - u, 0.0, 1.0) * clampf(u * 12.0, 0.0, 1.0)   # a quick rise, then fading out

## Every frame while a fight is on (main.gd): drops spent effects and pushes the lights if any effect is lit.
static var _fx_was := false
static var clock := 0.0      # the fight's own seconds: they stop with the game and run at its speed
static func tick(dt := 0.0) -> void:
	clock += dt
	var now := clock
	for id in fx.keys():
		var e: Dictionary = fx[id]
		if float(e.life) >= 0.0 and now - float(e.t0) > float(e.life):
			fx.erase(id)
	if not active:
		return
	if not fx.is_empty() or _fx_was:
		refresh()
	_fx_was = not fx.is_empty()

## How strongly a light reaches a point (the same falloff the shaders use).
static func reach(l: Dictionary, at: Vector2) -> float:
	var d: float = ((at - l.pos) * Vector2(1.0, 1.25)).length()
	var rng: float = l.range
	var win: float = pow(clamp(1.0 - pow(d / rng, 4.0), 0.0, 1.0), 2.0)
	return l.I * win / (1.0 + pow(d / (rng * 0.3), 2.0))

## All the room's light at a point (for how much of it one light is).
static func total_reach(at: Vector2) -> float:
	var t := 0.0
	for l in lights:
		t += reach(l, at)
	return t

## The two lights that matter most at a point, strongest first: [{l, f}].
static func strongest(at: Vector2, n := 2) -> Array:
	var all: Array = []
	for l in lights:
		if l.get("fill", false):   # the overhead fill casts no shadow and edges no figure
			continue
		var f := reach(l, at)
		if f > 0.02:
			all.append({"l": l, "f": f})
	all.sort_custom(func(a, b): return a.f > b.f)
	return all.slice(0, n)
