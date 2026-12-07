class_name RoomLight
extends RefCounted
## Fight lighting (2026-11-29). The painted combat rooms carry their light sources in data/rooms/<room>_lights.json
## (found in the art by tools/art/room_lights.py): candles, fires, windows, the moon. This class places them on the
## screen and feeds every lit material: the room layers (shaders/room_lit), the halos and light shafts
## (shaders/room_glow), each figure (shaders/unit_lit: lit on the side facing the light, rim-lit on that edge, in
## shadow on the far side) and each figure's cast shadows (shaders/unit_shadow).

const MAX := 24
const ROOM_SIZE := Vector2(1480, 470)
static var lights: Array = []     # {pos: Vector2 (canvas px), range: float (canvas px), col: Color, I: float, kind: String}
static var mats: Array = []       # weakrefs
static var version := 0
static var active := false        # the current room has a lights file: only then are rooms and figures relit
static var look := {"ambient": 0.42, "ambient_col": Color(0.78, 0.8, 0.88), "unit_ambient": 0.5, "side": 0.6, "rim": 1.1,
	"glow": 1.0, "shadow": 0.62}

## Places the room's lights on screen. `layer` is a room layer (any; they share the frame) so its transform maps the
## painting's coordinates to the canvas.
static func load_room(room: String, layer: Control) -> void:
	lights = []
	var path := "res://data/rooms/%s_lights.json" % room
	active = FileAccess.file_exists(path) and OS.get_environment("OSTIUM_FLAT") == ""
	if active:
		var d = JSON.parse_string(FileAccess.get_file_as_string(path))
		var xf := layer.get_global_transform()
		var k := xf.get_scale().x * (layer.size.x / ROOM_SIZE.x)
		for l in (d.get("lights", []) if d is Dictionary else []):
			var p: Vector2 = xf * (Vector2(l.u, l.v) * layer.size)
			var c: Array = l.col
			lights.append({"pos": p, "range": float(l.range) * k, "col": Color(c[0], c[1], c[2]), "I": float(l.I), "kind": String(l.kind)})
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
	for l in lights.slice(0, MAX):
		var kind_id: float = {"flame": 0.0, "fire": 1.0, "window": 2.0, "moon": 3.0, "sky": 4.0}.get(l.kind, 0.0)
		pos.append(Vector4(l.pos.x, l.pos.y, l.range, kind_id))
		col.append(Vector4(l.col.r, l.col.g, l.col.b, l.I))
	while pos.size() < MAX:
		pos.append(Vector4.ZERO)
		col.append(Vector4.ZERO)
	m.set_shader_parameter("light_pos", pos)
	m.set_shader_parameter("light_col", col)
	m.set_shader_parameter("light_count", min(lights.size(), MAX))
	m.set_shader_parameter("use_scene", active)
	for k in look:
		m.set_shader_parameter(k, look[k])

## How strongly a light reaches a point (the same falloff the shaders use).
static func reach(l: Dictionary, at: Vector2) -> float:
	var d: float = ((at - l.pos) * Vector2(1.0, 1.25)).length()
	var rng: float = l.range
	var win: float = pow(clamp(1.0 - pow(d / rng, 4.0), 0.0, 1.0), 2.0)
	return l.I * win / (1.0 + pow(d / (rng * 0.3), 2.0))

## The two lights that matter most at a point, strongest first: [{l, f}].
static func strongest(at: Vector2, n := 2) -> Array:
	var all: Array = []
	for l in lights:
		var f := reach(l, at)
		if f > 0.02:
			all.append({"l": l, "f": f})
	all.sort_custom(func(a, b): return a.f > b.f)
	return all.slice(0, n)
