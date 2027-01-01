class_name Elements
extends RefCounted
## The six courses as real things in the room (2026-12-30; Cole: "more like a realistic thing of that rather than a stylized version [...] ingrained in the world
## instead of pasted on top"). Fire, smoke and water are pictures out of fluid simulations (tools/fx), ice is worked out as solid crystals, the void bends the room.
## All of them take the room's measured light, throw their own on the figures and the walls, mark whoever they touch (UiUnit.touched) and leave something on the
## floor (StageLight.stain). ElemFx, SpellFx and HandCourse are built from the pieces here. Everything frees itself.

const FIRE := preload("res://shaders/fx_fire.gdshader")
const SMOKE := preload("res://shaders/fx_smoke.gdshader")
const WATER := preload("res://shaders/fx_water.gdshader")
const ICE := preload("res://shaders/fx_ice.gdshader")
const ORB := preload("res://shaders/fx_orb.gdshader")
const VOID := preload("res://shaders/fx_void.gdshader")
const BAND := preload("res://shaders/fx_band.gdshader")
const SHEETS := {   # picture sheet, grid, frames, one frame's size
	"hold": [preload("res://assets/fx/fire_hold.png"), Vector2(8, 6), 48, Vector2(128, 256)],
	"bed": [preload("res://assets/fx/fire_bed.png"), Vector2(12, 8), 96, Vector2(204, 234)],
	"comet": [preload("res://assets/fx/fire_comet.png"), Vector2(8, 3), 24, Vector2(128, 320)],
	"burst": [preload("res://assets/fx/fire_burst.png"), Vector2(8, 5), 36, Vector2(240, 268)],
	"puff": [preload("res://assets/fx/smoke_puff.png"), Vector2(8, 4), 32, Vector2(208, 208)],
	"fall": [preload("res://assets/fx/vapour_fall.png"), Vector2(8, 5), 40, Vector2(128, 216)],
	"splash": [preload("res://assets/fx/water_splash.png"), Vector2(6, 5), 30, Vector2(320, 320)],
	"splash_b": [preload("res://assets/fx/water_splash_b.png"), Vector2(6, 5), 30, Vector2(320, 320)],
	"gout": [preload("res://assets/fx/water_gout.png"), Vector2(4, 4), 16, Vector2(420, 150)],
	"venom": [preload("res://assets/fx/venom_splash.png"), Vector2(6, 5), 30, Vector2(260, 260)],
	"venom_gout": [preload("res://assets/fx/venom_gout.png"), Vector2(4, 4), 16, Vector2(420, 150)],
	"spurt": [preload("res://assets/fx/blood_spurt.png"), Vector2(6, 4), 22, Vector2(260, 200)],
	"crown": [preload("res://assets/fx/water_crown.png"), Vector2(6, 3), 18, Vector2(180, 96)],
}
const CLEAR := {"eats": Vector3(0.52, 0.22, 0.17), "milk": Color(0.74, 0.83, 0.84, 0.13)}
const VENOM := {"eats": Vector3(1.7, 1.0, 3.6), "milk": Color(0.27, 0.33, 0.065, 0.42), "smooth_": 0.85}
const BLOOD := {"eats": Vector3(1.1, 6.0, 7.0), "milk": Color(0.34, 0.018, 0.012, 0.62), "smooth_": 0.6}
const BLACK := {"eats": Vector3(3.6, 2.8, 1.9), "milk": Color(0.05, 0.10, 0.14, 0.35)}      # deep water, for what drowns
const STEAM := Color(0.90, 0.92, 0.93, 0.8)
const SOOT := Color(0.16, 0.145, 0.135, 0.8)
const COLD := Color(0.80, 0.90, 0.95, 0.24)
const FUME := Color(0.33, 0.38, 0.13, 0.42)
const BOLT := Color("8f86ff")      # the air round a stroke; the stroke itself is white

static func ok(layer: Variant) -> bool:      # (untyped: a layer may have been freed while an effect waited, and a freed one is refused by a typed argument)
	return is_instance_valid(layer) and (layer as Node).is_inside_tree()

static func _free(n: Node, t: float) -> void:
	var tw := n.create_tween()
	tw.tween_interval(t)
	tw.tween_callback(n.queue_free)

## A picture that a shader draws; `foot`: which point of it (0 to 1) stands at `pos`. Those that look at the room behind take a fresh look at it first.
static func quad(layer: Node, sh: Shader, pos: Vector2, size: Vector2, foot: Vector2, look := false) -> ColorRect:
	var r := ColorRect.new()
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.size = size
	r.pivot_offset = size * foot
	r.position = pos - r.pivot_offset
	r.material = RoomLight.material(sh)
	if look:
		look_behind(layer)
	layer.add_child(r)
	return r

static var _looked := {}      # layer -> the frame it last took its look
static func look_behind(layer: Node) -> void:
	var f := Engine.get_process_frames()
	if int(_looked.get(layer.get_instance_id(), -1)) == f:
		return
	_looked[layer.get_instance_id()] = f
	if _looked.size() > 40:
		_looked = {layer.get_instance_id(): f}
	var b := BackBufferCopy.new()
	b.copy_mode = BackBufferCopy.COPY_MODE_VIEWPORT
	layer.add_child(b)
	_free(b, 1.6)

static func sheet(m: ShaderMaterial, name: String) -> Array:
	var s: Array = SHEETS[name]
	m.set_shader_parameter("tex", s[0])
	m.set_shader_parameter("grid", s[1])
	m.set_shader_parameter("frames", float(s[2]))
	return s

# ------------------------------------------------------------------ light
static func light(layer: Node, pos: Vector2, e: String, I: float, rng: float, dur: float, close := false) -> void:
	if layer is CanvasItem and RoomLight.active:
		if e == "lightning":      # it must not blow a bright window out, and for whoever asked for less motion it hardly flashes
			I = minf(I, 2.6) * (0.35 if UiStyle.reduced_motion() else 1.0)
		RoomLight._fx_n += 1
		RoomLight.fx_set("el%d" % RoomLight._fx_n, (layer as CanvasItem).get_global_transform() * pos, glow_of(e), I, rng, 6.0 if close else 5.0, dur)

static func glow_of(e: String) -> Color:
	return {"fire": Color(1.0, 0.50, 0.17), "frost": Color(0.62, 0.84, 1.0), "lightning": Color(0.74, 0.72, 1.0), "water": Color(0.45, 0.72, 0.85), "toxin": Color(0.60, 0.82, 0.18), "void": Color(1, 1, 1)}.get(e, Color.WHITE)

## Fire throws light that jumps. Follows `at` (a Callable) while it lasts.
static func burn_light(n: Node, id: String, at: Callable, e: String, I: float, rng: float, dur: float) -> void:
	var tw := n.create_tween()
	tw.tween_method(func(t: float) -> void:
		if not RoomLight.active:
			return
		var k := 1.0 - t
		var c := RoomLight.clock
		RoomLight.fx_set(id, at.call(), glow_of(e), I * sqrt(k) * (0.82 + 0.13 * sin(c * 23.0) + 0.10 * sin(c * 37.0 + 1.0)), rng, 6.0), 0.0, 1.0, dur)
	tw.tween_callback(func(): RoomLight.fx_clear(id))
	n.tree_exiting.connect(func(): RoomLight.fx_clear(id))

# ------------------------------------------------------------------ fire
## A flame that stands at `pos` for a while. o: wind, hue, delay, turn, z.
static func flame(layer: Node, pos: Vector2, tall: float, dur: float, o := {}) -> ColorRect:
	if not ok(layer):
		return null
	var torn: bool = o.get("torn", randf() < 0.3)      # one licks up from a root, the other is torn along: no two alike
	var foot := 0.86 if torn else 0.905
	var size := Vector2(tall * randf_range(0.8, 1.3), tall * 2.0) * 0.86 if not torn else Vector2(tall * randf_range(0.75, 1.1), tall * 1.9)
	var r := quad(layer, FIRE, pos, size, Vector2(0.5, foot))
	var m: ShaderMaterial = r.material
	sheet(m, "comet" if torn else "hold")
	m.set_shader_parameter("root_v", foot)
	m.set_shader_parameter("hue", float(o.get("hue", 0.0)))
	m.set_shader_parameter("smoke", float(o.get("smoke", 0.5)))
	m.set_shader_parameter("gain", 2.4)
	m.set_shader_parameter("root_soft", 1.0)
	r.rotation = float(o.get("turn", 0.0))
	r.scale.x = 1.0 if randf() < 0.5 else -1.0
	var f0 := randf() * 48.0
	var wind: Vector2 = o.get("wind", Vector2(randf_range(-0.1, 0.1), 0.0))
	wind.x *= r.scale.x
	r.visible = false
	var tw := r.create_tween()
	tw.tween_interval(float(o.get("delay", 0.0)))
	tw.tween_callback(func(): r.visible = true)
	tw.tween_method(func(t: float) -> void:
		m.set_shader_parameter("frame", f0 + t * 30.0)
		var u := t / dur
		m.set_shader_parameter("fade", minf(smoothstep(0.0, 0.14, u), 1.0 - smoothstep(0.55, 1.0, u)))
		m.set_shader_parameter("wind", wind * (0.6 + 0.4 * sin(t * 5.0 + f0))), 0.0, dur, dur)
	tw.tween_callback(r.queue_free)
	return r

## Fire bursting on something.
static func fireburst(layer: Node, pos: Vector2, wide: float, dur := 1.05, o := {}) -> void:
	if not ok(layer):
		return
	var r := quad(layer, FIRE, pos, Vector2(240, 268) * wide / 150.0, Vector2(0.5, 0.62))
	var m: ShaderMaterial = r.material
	sheet(m, "burst")
	m.set_shader_parameter("loops", false)
	m.set_shader_parameter("gain", 2.5)
	m.set_shader_parameter("root_v", 0.62)
	m.set_shader_parameter("hue", float(o.get("hue", 0.0)))
	m.set_shader_parameter("smoke", 0.85)
	r.rotation = randf_range(-0.5, 0.5)
	r.scale.x = 1.0 if randf() < 0.5 else -1.0
	var tw := r.create_tween()
	tw.tween_interval(float(o.get("delay", 0.0)))
	tw.tween_method(func(u: float) -> void:
		m.set_shader_parameter("frame", lerpf(float(o.get("from", 0.0)), 35.0, pow(u, 0.80)))
		m.set_shader_parameter("fade", 1.0 - 0.999 * smoothstep(0.62, 1.0, u)), 0.0, 1.0, dur)
	tw.tween_callback(r.queue_free)

## Embers: they fly, are carried up by the heat, cool as they go.
static func embers(layer: Node, pos: Vector2, n: int, hard := 1.0, way := Vector2(0, -1), spread := 70.0, col := Color(1.0, 0.62, 0.2)) -> void:
	if not ok(layer):
		return
	var p := CPUParticles2D.new()
	p.position = pos
	p.amount = Gfx.particles(n)
	p.one_shot = true
	p.explosiveness = 0.86
	p.lifetime = 1.1
	p.lifetime_randomness = 0.6
	p.texture = streak()
	p.particle_flag_align_y = true
	p.direction = way
	p.spread = spread
	p.initial_velocity_min = 60.0 * hard
	p.initial_velocity_max = 330.0 * hard
	p.damping_min = 90.0
	p.damping_max = 260.0
	p.gravity = Vector2(0, -60)
	p.tangential_accel_min = -90.0
	p.tangential_accel_max = 90.0
	p.scale_amount_min = 0.10
	p.scale_amount_max = 0.24
	p.color_ramp = ramp([col.lerp(Color.WHITE, 0.65), col, col.darkened(0.35), Color(col.darkened(0.7), 0.0)])
	p.material = ElemFx._additive()
	layer.add_child(p)
	p.emitting = true
	_free(p, 2.0)

static func ramp(cs: Array) -> Gradient:
	var g := Gradient.new()
	var off := PackedFloat32Array()
	for i in cs.size():
		off.append(float(i) / (cs.size() - 1))
	g.offsets = off
	g.colors = PackedColorArray(cs)
	return g

static var _streak: Texture2D
static func streak() -> Texture2D:      # a spark: small, bright, drawn out along its flight
	if _streak == null:
		var im := Image.create(16, 48, false, Image.FORMAT_RGBA8)
		for y in 48:
			for x in 16:
				var d := Vector2((x - 7.5) / 6.0, (y - 23.5) / 22.0).length()
				im.set_pixel(x, y, Color(1, 1, 1, pow(clampf(1.0 - d, 0.0, 1.0), 1.4)))
		_streak = ImageTexture.create_from_image(im)
	return _streak

# ------------------------------------------------------------------ smoke, steam, cold, fumes
static func smoke(layer: Node, pos: Vector2, wide: float, dur: float, col := SOOT, o := {}) -> void:
	if not ok(layer):
		return
	var r := quad(layer, SMOKE, pos, Vector2.ONE * wide, Vector2(0.5, 0.60))
	var m: ShaderMaterial = r.material
	sheet(m, "puff")
	m.set_shader_parameter("body", col)
	m.set_shader_parameter("thick", float(o.get("thick", 1.0)))
	m.set_shader_parameter("own", float(o.get("own", 0.0)))
	r.scale = Vector2(1.0 if randf() < 0.5 else -1.0, float(o.get("flat", 1.0)))      # (its light is baked by side: the mirror swaps them)
	var from := float(o.get("from", 0.0))      # begin with it already spread
	var rise: Vector2 = o.get("rise", Vector2(0, -26))
	var p0 := r.position
	r.visible = false
	var tw := r.create_tween()
	tw.tween_interval(float(o.get("delay", 0.0)))
	tw.tween_callback(func(): r.visible = true)
	tw.tween_method(func(u: float) -> void:
		m.set_shader_parameter("frame", lerpf(from, 31.0, pow(u, 0.7)))
		m.set_shader_parameter("fade", (1.0 - smoothstep(0.35, 1.0, u)) * smoothstep(0.0, 0.05 + from * 0.01, u))
		r.position = p0 + rise * u * dur, 0.0, 1.0, dur)
	tw.tween_callback(r.queue_free)

# ------------------------------------------------------------------ water, and venom, which is a thick water
static func _wet(m: ShaderMaterial, kind: Dictionary) -> void:
	for k in kind:
		m.set_shader_parameter(k, kind[k])

## Liquid thrown from the left (way 1) or the right (-1) breaking on a body at `pos`.
static func splash(layer: Node, pos: Vector2, wide: float, way := 1.0, kind := CLEAR, dur := 0.92, from := 0.0) -> void:
	if not ok(layer):
		return
	var r := quad(layer, WATER, pos, Vector2.ONE * wide, Vector2(0.48, 0.56), true)
	var m: ShaderMaterial = r.material
	sheet(m, "venom" if kind == VENOM else ("splash" if randf() < 0.5 else "splash_b"))
	_wet(m, kind)
	r.scale.x = way
	m.set_shader_parameter("flip", way)
	m.set_shader_parameter("bend", 20.0)
	var tw := r.create_tween()
	tw.tween_method(func(u: float) -> void:
		m.set_shader_parameter("frame", lerpf(from, 29.0, u))
		m.set_shader_parameter("fade", 1.0 - smoothstep(0.72, 1.0, u)), 0.0, 1.0, dur)
	tw.tween_callback(r.queue_free)

## Blood out of a wound, the way the weapon went (rad).
static func spurt(layer: Node, pos: Vector2, wide: float, ang: float, dur := 0.62, kind := BLOOD) -> void:
	if not ok(layer):
		return
	var side := 1.0 if cos(ang) >= 0.0 else -1.0
	var r := quad(layer, WATER, pos, Vector2(260, 200) * wide / 150.0, Vector2(40.0 / 260.0, 90.0 / 200.0), true)
	var m: ShaderMaterial = r.material
	sheet(m, "spurt")
	_wet(m, kind)
	r.scale.x = side
	var a := ang if side > 0.0 else wrapf(ang - PI, -PI, PI)
	r.rotation = clampf(a, -0.7, 0.5)
	m.set_shader_parameter("flip", side)
	m.set_shader_parameter("turn", r.rotation)
	m.set_shader_parameter("bend", 6.0)
	var tw := r.create_tween()
	tw.tween_method(func(u: float) -> void:
		m.set_shader_parameter("frame", 1.0 + 20.0 * u)
		m.set_shader_parameter("fade", 1.0 - smoothstep(0.7, 1.0, u)), 0.0, 1.0, dur)
	tw.tween_callback(r.queue_free)

## Drops that come down on the floor.
static func crown(layer: Node, at: Vector2, wide: float, delay := 0.0, kind := CLEAR) -> void:
	if not ok(layer):
		return
	var r := quad(layer, WATER, at, Vector2(180, 96) * wide / 110.0, Vector2(0.5, 0.80), true)
	var m: ShaderMaterial = r.material
	sheet(m, "crown")
	_wet(m, kind)
	if wide < 40.0 and kind == CLEAR:      # a small one is a wet ring and no more: drawn whole it is a pinch of white grit
		r.modulate.a = 0.38
	m.set_shader_parameter("bend", 12.0)
	r.scale.x = 1.0 if randf() < 0.5 else -1.0
	m.set_shader_parameter("flip", r.scale.x)
	r.visible = false
	var tw := r.create_tween()
	tw.tween_interval(delay)
	tw.tween_callback(func(): r.visible = true)
	tw.tween_method(func(u: float) -> void:
		m.set_shader_parameter("frame", 1.0 + 16.0 * u)
		m.set_shader_parameter("fade", 1.0 - smoothstep(0.6, 1.0, u)), 0.0, 1.0, 0.46)
	tw.tween_callback(r.queue_free)

# ------------------------------------------------------------------ ice
## One picture of up to six crystals: each [x, y, length, half width, lean, tilt, turn, both ends pointed].
static func ice(layer: Node, pos: Vector2, box: Vector2, root: Vector2, crystals: Array, rime := 0.0) -> ColorRect:
	var r := quad(layer, ICE, pos, box, root / box, true)
	var m: ShaderMaterial = r.material
	m.set_shader_parameter("box", box)
	m.set_shader_parameter("root", root)
	m.set_shader_parameter("rime", rime)
	m.set_shader_parameter("seed", randf() * 50.0)
	m.set_shader_parameter("milk", 0.50)
	set_ice(m, crystals)
	return r

static func set_ice(m: ShaderMaterial, crystals: Array) -> void:
	var a := PackedVector4Array()
	var b := PackedVector4Array()
	for c in crystals:
		a.append(Vector4(c[0], c[1], c[2], c[3]))
		b.append(Vector4(c[4], c[5], c[6], c[7]))
	a.resize(6)
	b.resize(6)
	m.set_shader_parameter("at", a)
	m.set_shader_parameter("set_", b)
	m.set_shader_parameter("count", mini(6, crystals.size()))

## Splinters of it thrown about: they turn in the air, fall and skip on the floor.
static func chips(layer: Node, pos: Vector2, n: int, hard := 1.0, floor_y := INF, big := 1.0, way := -PI / 2.0, spread := 1.5) -> void:
	if not ok(layer):
		return
	for i in n:
		var ln := randf_range(9.0, 24.0) * big
		var w := ln * randf_range(0.18, 0.34)
		var s := ln * 2.6
		var r := ice(layer, pos, Vector2(s, s), Vector2(s, s) * 0.5, [[0, -ln * 0.5, ln, w, 0.0, 0.2, 0.0, 1.0]])
		var m: ShaderMaterial = r.material
		m.set_shader_parameter("bend", 8.0)
		var a := way + randf_range(-1.0, 1.0) * spread
		var st := {"p": pos + Vector2(randf_range(-14, 14), randf_range(-18, 18)), "v": Vector2.from_angle(a) * randf_range(120.0, 400.0) * hard, "a": randf() * TAU, "va": randf_range(-11, 11), "t": randf() * TAU, "vt": randf_range(-9, 9)}
		var life := randf_range(0.6, 1.1)
		var last := [0.0]
		var tw := r.create_tween()
		tw.tween_method(func(t: float) -> void:
			var dt: float = t - last[0]
			last[0] = t
			st.v.y += 980.0 * dt
			st.p += st.v * dt
			if st.p.y > floor_y and st.v.y > 0.0:
				st.p.y = floor_y
				st.v = Vector2(st.v.x * 0.5, -st.v.y * 0.3)
				st.va *= 0.6
			st.a += st.va * dt
			st.t += st.vt * dt
			r.position = st.p - r.pivot_offset
			set_ice(m, [[-sin(st.a) * cos(st.t) * ln * 0.5, -cos(st.a) * cos(st.t) * ln * 0.5, ln, w, st.a, st.t, st.t * 1.7, 1.0]])
			m.set_shader_parameter("fade", 1.0 - smoothstep(life * 0.72, life, t)), 0.0, life, life)
		tw.tween_callback(r.queue_free)

## Crystals that break out of a place: a body, or the floor. o: hold, lean (rad), wide.
static func spikes(layer: Node, foot: Vector2, tall: float, n := 5, o := {}) -> void:
	if not ok(layer):
		return
	n = mini(n, 6)
	var box := Vector2(tall * 2.4, tall * 1.5)
	var set0 := []
	for i in n:
		var u := (float(i) / maxi(1, n - 1) - 0.5) * 2.0 if n > 1 else 0.0
		var k := 1.0 - 0.45 * absf(u) + randf_range(-0.16, 0.12)
		set0.append([u * tall * float(o.get("wide", 0.36)), randf_range(-3, 3), tall * k, tall * randf_range(0.075, 0.125), u * randf_range(0.42, 0.72) + randf_range(-0.12, 0.12), randf_range(-0.3, 0.5), randf() * TAU, 0.0])
	set0.sort_custom(func(a, b): return absf(a[4]) > absf(b[4]))
	var r := ice(layer, foot, box, Vector2(box.x * 0.5, box.y * 0.88), set0, float(o.get("rime", 1.0)))
	(r.material as ShaderMaterial).set_shader_parameter("milk", 0.46)
	r.rotation = float(o.get("lean", 0.0))
	var m: ShaderMaterial = r.material
	var hold := float(o.get("hold", 0.45))
	var tw := r.create_tween()
	tw.tween_interval(float(o.get("delay", 0.0)))
	tw.tween_method(func(t: float) -> void:      # out in jerks, one after another
		var now := []
		for i in set0.size():
			var g := clampf((t - 0.035 * i) / 0.11, 0.0, 1.0)
			g = 1.0 - pow(1.0 - g, 3.0)
			var c: Array = set0[i].duplicate()
			c[2] *= g
			c[3] *= 0.4 + 0.6 * g
			now.append(c)
		set_ice(m, now), 0.0, 0.34, 0.34)
	tw.tween_interval(hold)
	tw.tween_callback(func() -> void:
		r.visible = false
		chips(layer, foot + Vector2(0, -tall * 0.45), 4 + n, 0.75, foot.y + 6.0 if not o.has("lean") else INF, tall / 60.0)
		smoke(layer, foot + Vector2(0, -tall * 0.3), tall * 2.2, 0.9, COLD, {"rise": Vector2(0, 10)}))
	tw.tween_callback(r.queue_free)

# ------------------------------------------------------------------ lightning
## A stroke: a path broken the way lightning breaks, white and thin, the air round it lit; it flickers three or four times down the SAME path, as lightning does, and its
## branches die first. o: w (width), forks, jag, delay, last (s), col.
class Stroke extends Node2D:
	var paths: Array = []      # [points, width, branch depth]
	var col := BOLT
	var t := 0.0
	var beats: Array = []
	var last := 0.26
	var lines: Array = []
	static var _tex: Texture2D
	static func _soft() -> Texture2D:
		if _tex == null:
			var im := Image.create(4, 64, false, Image.FORMAT_RGBA8)
			for y in 64:
				var d := absf(y - 31.5) / 32.0
				var a := 0.9 * exp(-d * d * 60.0) + 0.30 * exp(-d * 7.0)
				for x in 4:
					im.set_pixel(x, y, Color(1, 1, 1, clampf(a * (1.0 - d), 0.0, 1.0)))
			_tex = ImageTexture.create_from_image(im)
		return _tex
	static func path(a: Vector2, b: Vector2, jag: float, fine := 7.0) -> PackedVector2Array:
		var line: Array = [a, b]
		var L := a.distance_to(b)
		var side := (b - a).orthogonal().normalized()
		var amp := L * jag
		while L / (line.size() - 1) > fine and line.size() < 130:
			var finer: Array = [line[0]]
			for q in range(1, line.size()):
				finer.append((line[q - 1] as Vector2).lerp(line[q], randf_range(0.32, 0.68)) + side * randf_range(-1.0, 1.0) * amp)
				finer.append(line[q])
			line = finer
			amp *= 0.54
		return PackedVector2Array(line)
	func branch(from: PackedVector2Array, w: float, n: int, reach: float, deep := 0) -> void:
		for i in n:
			var k := randi_range(int(from.size() * 0.12), int(from.size() * 0.85))
			var d := (from[mini(k + 3, from.size() - 1)] - from[maxi(k - 3, 0)]).normalized().rotated(randf_range(0.35, 1.0) * (1.0 if randf() < 0.5 else -1.0))
			var p := path(from[k], from[k] + d * reach * randf_range(0.4, 1.1), 0.17, 6.0)
			paths.append([p, w, deep + 1])
			if deep < 1 and p.size() > 8:
				branch(p, w * 0.6, 2, reach * 0.42, deep + 1)
	func _ready() -> void:
		material = ElemFx._additive()
		var thin := Curve.new()
		thin.add_point(Vector2(0, 1))
		thin.add_point(Vector2(1, 0.12))
		beats = [0.0]
		while beats[-1] < last * 0.8:
			beats.append(beats[-1] + randf_range(0.035, 0.075))
		for p in paths:
			for k in 2:
				var l := Line2D.new()
				l.points = p[0]
				l.width = float(p[1]) * [22.0, 1.0][k]
				l.joint_mode = Line2D.LINE_JOINT_ROUND
				l.material = material
				if int(p[2]) > 0:
					l.width_curve = thin
				if k == 0:
					l.texture = _soft()
					l.texture_mode = Line2D.LINE_TEXTURE_STRETCH
					l.default_color = Color(col, 0.85)
				else:
					l.antialiased = true
					l.default_color = Color(1.0, 0.99, 1.0)
				add_child(l)
				lines.append([l, int(p[2]), k])
	func _process(delta: float) -> void:
		t += delta
		var b := 0.0
		for q in beats:
			if t >= q:
				b = exp(-(t - q) / 0.028)
		var after := 0.22 * exp(-t / (last * 0.5))
		for l in lines:
			var a: float = maxf(b * pow(0.45, l[1]) * (1.0 if t < last * 0.45 or l[1] == 0 else 0.35), after * (0.5 if l[1] == 0 else 0.15))
			l[0].modulate.a = a if t < last * 1.9 else 0.0
		if t > last * 1.9:
			queue_free()

static func stroke(layer: Node, from: Vector2, to: Vector2, o := {}) -> void:
	if not ok(layer):
		return
	var s := Stroke.new()
	s.last = float(o.get("last", 0.24))
	s.col = o.get("col", BOLT)
	var w := float(o.get("w", 3.0))
	var p := Stroke.path(from, to, float(o.get("jag", 0.10)))
	s.paths.append([p, w, 0])
	s.branch(p, w * 0.5, int(o.get("forks", 5)), minf(170.0, from.distance_to(to) * 0.42))
	var d := float(o.get("delay", 0.0))
	if d > 0.0:
		await layer.get_tree().create_timer(d).timeout
		if not ok(layer):
			s.free()
			return
	layer.add_child(s)

## Sparks off a stroke: white, fast, they bounce.
static func sparks(layer: Node, pos: Vector2, n: int, floor_y: float, hard := 1.0, way := Vector2(0, -1), col := Color(0.80, 0.78, 1.0)) -> void:
	if not ok(layer):
		return
	var s := Sparks.new()
	s.floor_y = floor_y
	s.col = col
	for i in Gfx.particles(n):
		var v := way.rotated(randf_range(-1.35, 1.35)) * randf_range(90.0, 520.0) * hard
		s.bits.append([pos, v, randf_range(0.2, 0.7), 0.0, randf_range(0.5, 1.3)])
	layer.add_child(s)

class Sparks extends Node2D:
	var bits: Array = []      # [place, speed, life, age, width]
	var floor_y := INF
	var col := Color.WHITE
	func _ready() -> void:
		material = ElemFx._additive()
	func _process(delta: float) -> void:
		for b in bits:
			b[3] += delta
			b[1] = (b[1] as Vector2) * exp(-1.4 * delta) + Vector2(0, 900) * delta
			b[0] += b[1] * delta
			if b[0].y > floor_y and b[1].y > 0.0:
				b[0].y = floor_y - randf() * 2.0
				b[1] = Vector2(b[1].x * 0.6, -b[1].y * randf_range(0.2, 0.5))
		bits = bits.filter(func(b): return b[3] < b[2])
		if bits.is_empty():
			queue_free()
		queue_redraw()
	func _draw() -> void:
		for b in bits:
			var k: float = 1.0 - b[3] / b[2]
			var tail: Vector2 = b[0] - (b[1] as Vector2) * 0.022
			draw_line(tail, b[0], Color(col, 0.42 * k), b[4] * 2.0, true)
			draw_line(tail.lerp(b[0], 0.4), b[0], Color(col.lerp(Color.WHITE, 0.65), k), b[4] * 0.8, true)

# ------------------------------------------------------------------ the void
## A hole in the air: opens, holds, shuts. `at` a Callable or a place. Returns its picture.
static func hole(layer: Node, at: Variant, size: float, dur: float, o := {}) -> ColorRect:
	if not ok(layer):
		return null
	var box := Vector2.ONE * size * 13.0
	var p0: Vector2 = at.call() if at is Callable else at
	var r := quad(layer, VOID, p0, box, Vector2(0.5, 0.5), true)
	var m: ShaderMaterial = r.material
	m.set_shader_parameter("box", box)
	m.set_shader_parameter("root", box * 0.5)
	r.rotation = randf_range(-0.35, 0.35)
	var id := "hole%d" % r.get_instance_id()
	var c0 := randf() * 40.0
	var open := float(o.get("open", 0.16))
	var tw := r.create_tween()
	tw.tween_method(func(t: float) -> void:
		var k := sin(minf(1.0, t / (dur * open)) * PI * 0.5)
		var shut := clampf((t - dur * 0.78) / (dur * 0.22), 0.0, 1.0)
		k *= (1.0 - shut * shut) * (1.0 + 0.5 * sin(PI * shut))
		m.set_shader_parameter("size", maxf(0.3, size * k))
		m.set_shader_parameter("clock", c0 + t)
		m.set_shader_parameter("fade", smoothstep(0.0, 0.12, k))
		if at is Callable:
			r.position = at.call() - r.pivot_offset
		if RoomLight.active:
			RoomLight.fx_set(id, (layer as CanvasItem).get_global_transform() * (r.position + r.pivot_offset), Color(1.0, 0.92, 0.7), -0.85 * k, size * 15.0, 6.0), 0.0, dur, dur)
	tw.tween_callback(func(): RoomLight.fx_clear(id))
	tw.tween_callback(r.queue_free)
	r.tree_exiting.connect(func(): RoomLight.fx_clear(id))
	return r

## What lies about is drawn in: dust, straw, drops of light, going round as they fall.
static func drawn_in(layer: Node, pos: Vector2, from: float, n: int, dur: float) -> void:
	if not ok(layer):
		return
	var s := Fall.new()
	s.position = pos
	s.dur = dur
	for i in Gfx.particles(n):
		s.bits.append([randf() * TAU, from * randf_range(0.55, 1.15), randf_range(0.0, dur * 0.45), randf_range(1.0, 2.6), [Color("b9a7d6"), Color("5b4a72"), Color("8d8290")][randi() % 3]])
	layer.add_child(s)

class Fall extends Node2D:
	var bits: Array = []      # [angle, distance, wait, size, colour]
	var t := 0.0
	var dur := 0.5
	func _process(delta: float) -> void:
		t += delta
		if t > dur:
			queue_free()
		queue_redraw()
	func _at(b: Array, u: float) -> Vector2:
		var r: float = b[1] * pow(1.0 - u, 0.62)
		var a: float = b[0] + 3.4 * (1.0 - pow(1.0 - u, 0.5))
		return Vector2(cos(a), sin(a) * 0.72) * r
	func _draw() -> void:
		for b in bits:
			var u: float = (t - b[2]) / (dur * 0.55)
			if u <= 0.0 or u >= 1.0:
				continue
			draw_polyline(PackedVector2Array([_at(b, maxf(0.0, u - 0.05)), _at(b, maxf(0.0, u - 0.025)), _at(b, u)]), Color(b[4], 0.7 * smoothstep(0.0, 0.25, u)), b[3] * (1.0 - 0.6 * u), true)

# ------------------------------------------------------------------ whoever is there
## A layer right behind one figure (the same space as the fighters'), for what passes at his back. It goes by itself.
static func behind(u: UiUnit, last := 3.6) -> Control:
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	u.get_parent().add_child(c)
	u.get_parent().move_child(c, u.get_index())
	_free(c, last)
	return c

## The figure standing at `pos` (the fighters' own space, as the layer's), if any.
static func who(layer: Node, pos: Vector2) -> UiUnit:
	var best: UiUnit = null
	var d := 130.0
	for u in layer.get_tree().get_nodes_in_group("fighters"):
		if u is UiUnit and (u as UiUnit).is_visible_in_tree():
			var x: float = absf(u.position.x + u.body_point().x - pos.x)
			if x < d:
				d = x
				best = u
	return best

static func feet(layer: Node, pos: Vector2, u: UiUnit) -> Vector2:
	return u.position + u.floor_point() if u != null else pos + Vector2(0, 130)

static func ground(layer: Node, e: String, at: Vector2, r: float, hold: float) -> void:
	if layer is CanvasItem:
		StageLight.stain(e, (layer as CanvasItem).get_global_transform() * at, r, hold)

# ------------------------------------------------------------------ the six courses' hits
## A course breaking on someone. m: how strong; way: 1 from the left, -1 from the right.
static func hit(layer: Node, pos: Vector2, e: String, m := 1.0) -> void:
	if not ok(layer):
		return
	var u := who(layer, pos)
	var foot := feet(layer, pos, u)
	var way := -u.facing if u != null else 1.0
	if u != null:
		u.touched(e, pos, m)
	match e:
		"fire":
			light(layer, pos, e, 2.6 * m, 760.0, 0.75)
			fireburst(layer, pos + Vector2(way * 6, 0), 150.0 * m)
			embers(layer, pos, int(34 * m), 1.0 * m, Vector2(way * 0.5, -1), 80.0)
			var n := 6 if m < 1.3 else 9
			for i in n:      # it catches on them and climbs
				var off := Vector2(randf_range(-30, 30), lerpf(74.0, -40.0, pow(float(i) / (n - 1), 0.8)))
				flame(layer, pos + off, randf_range(24.0, 78.0) * sqrt(m), randf_range(0.7, 1.7), {"delay": 0.10 + 0.05 * i, "turn": randf_range(-0.35, 0.35), "wind": Vector2(way * 0.16, 0), "smoke": 0.8})
			smoke(layer, pos + Vector2(way * 8, -46), 190.0 * m, 1.5, SOOT, {"delay": 0.34, "rise": Vector2(way * 10, -58), "thick": 0.7})
			ground(layer, e, foot, 0.42 * m, 2.4)
			var hold := Node2D.new()
			layer.add_child(hold)
			burn_light(hold, "burn%d" % hold.get_instance_id(), func() -> Vector2: return (layer as CanvasItem).get_global_transform() * pos, e, 1.1 * m, 420.0, 1.2)
			_free(hold, 1.3)
		"frost":
			light(layer, pos, e, 1.0 * m, 520.0, 0.35)
			var k := 1 if m < 1.3 else 2
			for i in k + 1:
				spikes(layer, pos + Vector2(way * -10, lerpf(30.0, -26.0, float(i) / k)), randf_range(72.0, 92.0) * m, 6, {"lean": -way * (0.55 + 0.75 * i) + randf_range(-0.2, 0.2), "hold": 0.50 + 0.08 * i, "wide": 0.16, "rime": 1.0, "delay": 0.03 * i})
			chips(layer, pos, int(8 * m), 1.0, foot.y + 6.0, 0.8, PI if way > 0.0 else 0.0, 1.25)
			smoke(layer, pos, 240.0 * m, 1.3, COLD, {"rise": Vector2(way * 6, 26)})
			smoke(layer, foot + Vector2(0, -12), 250.0 * m, 1.7, COLD, {"delay": 0.2, "rise": Vector2(0, 3), "thick": 0.7})
			ground(layer, e, foot, 0.55 * m, 2.8)
		"lightning":
			light(layer, pos, e, 3.6 * m, 1100.0, 0.30)
			for i in (2 if m < 1.3 else 3):      # over them and into the ground
				stroke(layer, pos + Vector2(randf_range(-16, 16), randf_range(-26, 10)), foot + Vector2(randf_range(-70, 70), randf_range(-3, 12)), {"w": 1.7, "forks": 3, "jag": 0.16, "last": 0.30, "delay": 0.04 * i})
			sparks(layer, pos, int(30 * m), foot.y + 8.0, 1.0)
			sparks(layer, foot, int(12 * m), foot.y + 8.0, 0.6)
			smoke(layer, pos + Vector2(0, -20), 130.0 * m, 1.3, Color(0.42, 0.42, 0.46, 0.6), {"delay": 0.12, "rise": Vector2(0, -50), "thick": 0.6})
			ground(layer, e, foot, 0.34 * m, 1.6)
		"water":
			splash(layer, pos, 400.0 * sqrt(m), way, CLEAR, 0.95)
			light(layer, pos, e, 0.35, 300.0, 0.3)
			_after_water(layer, pos, foot, way, m, CLEAR)
			ground(layer, e, foot + Vector2(way * 26, 2), 0.62 * m, 3.6)
		"toxin":
			splash(layer, pos, 310.0 * sqrt(m), way, VENOM, 1.05)
			smoke(layer, pos + Vector2(way * 20, 10), 250.0 * m, 1.9, FUME, {"rise": Vector2(way * 14, 6), "delay": 0.16, "from": 9.0, "thick": 0.7})
			smoke(layer, foot + Vector2(0, -14), 250.0 * m, 2.2, FUME, {"rise": Vector2(0, 1), "delay": 0.35, "thick": 0.6})
			_after_water(layer, pos, foot, way, m * 0.6, VENOM)
			ground(layer, e, foot, 0.46 * m, 3.2)
		"void":
			drawn_in(layer, pos, 170.0 * m, int(46 * m), 0.62)
			hole(layer, pos, 25.0 * m, 0.72)
			await layer.get_tree().create_timer(0.56).timeout
			if ok(layer):      # and it shuts: what it bent springs back
				smoke(layer, pos, 170.0 * m, 0.9, Color(0.10, 0.075, 0.14, 0.85), {"rise": Vector2(0, -10)})
				light(layer, pos, "lightning", 0.8 * m, 380.0, 0.2)

## Powder goes off: white for a blink, a ball of fire that is gone before it has burned, and then smoke, a great deal of it, that stands and drifts. Clay, grit and burning scraps
## go out low to both sides; the floor is black after.
static func blast(layer: Node, pos: Vector2, foot: Vector2, m := 1.0) -> void:
	if not ok(layer):
		return
	light(layer, pos, "fire", 5.0 * m, 1300.0, 0.16)
	light(layer, pos, "fire", 2.4 * m, 900.0, 0.7)
	fireburst(layer, pos, 250.0 * m, 0.62)
	fireburst(layer, pos + Vector2(randf_range(-40, 40), -10) * m, 170.0 * m, 0.7, {"delay": 0.04})
	embers(layer, pos, int(60 * m), 1.9 * m, Vector2(0, -1), 110.0)
	ElemFx.shards(layer, pos, Color("7a5236"), int(16 * m), {"dir": -PI / 2, "spread": 1.5, "vmin": 200.0, "vmax": 620.0 * m, "smin": 3.0, "smax": 10.0})
	ElemFx.shards(layer, foot + Vector2(0, -6), Color("5c5148"), int(14 * m), {"dir": -PI / 2, "spread": 1.25, "vmin": 120.0, "vmax": 460.0, "smin": 3.0, "smax": 8.0})
	for s in [-1.0, 1.0]:      # along the floor
		smoke(layer, foot + Vector2(s * 40.0, -8), 260.0 * m, 1.3, Color(0.50, 0.46, 0.41, 0.55), {"rise": Vector2(s * 210.0 * m, -6), "flat": 0.5, "thick": 0.8, "from": 3.0})
	for i in 5:      # and up: grey powder smoke, thick at first
		smoke(layer, pos + Vector2(randf_range(-46, 46), lerpf(20.0, -56.0, i / 4.0)) * m, randf_range(230.0, 330.0) * m, randf_range(1.7, 2.6), Color(0.40, 0.385, 0.37, 0.80).lerp(SOOT, randf() * 0.5),
			{"delay": 0.07 + 0.05 * i, "rise": Vector2(randf_range(-22, 22), randf_range(-64, -30)), "thick": 0.95, "from": 2.0})
	ground(layer, "fire", foot, 0.62 * m, 3.0)

## What was thrown comes down on the stones, and they drip.
static func _after_water(layer: Node, pos: Vector2, foot: Vector2, way: float, m: float, kind: Dictionary) -> void:
	for i in int(5 * m + 1):
		crown(layer, foot + Vector2(way * randf_range(-30, 130), randf_range(-3, 12)), randf_range(34.0, 78.0), randf_range(0.22, 0.62), kind)
	for i in int(6 * m + 1):
		drip(layer, pos + Vector2(randf_range(-26, 26), randf_range(-10, 60)), foot.y + randf_range(-2, 9), randf_range(0.55, 1.7), kind)

static func drip(layer: Node, from: Vector2, floor_y: float, delay: float, kind := CLEAR) -> void:
	var r := quad(layer, WATER, from, Vector2(12, 7), Vector2(0.5, 0.5))
	var m: ShaderMaterial = r.material
	sheet(m, "crown")
	_wet(m, kind)
	m.set_shader_parameter("frame", 0.0)
	m.set_shader_parameter("bend", 4.0)
	r.scale = Vector2(0.7, 1.9)
	r.visible = false
	var h := maxf(4.0, floor_y - from.y)
	var fall := sqrt(2.0 * h / 1250.0)
	var tw := r.create_tween()
	tw.tween_interval(delay)
	tw.tween_callback(func(): r.visible = true)
	tw.tween_method(func(t: float): r.position.y = from.y - r.pivot_offset.y + 625.0 * t * t, 0.0, fall, fall)
	tw.tween_callback(func(): crown(layer, Vector2(from.x, floor_y), randf_range(16.0, 26.0), 0.0, kind))
	tw.tween_callback(r.queue_free)

# ------------------------------------------------------------------ thrown
## Liquid in the air from one place to another: its front arrives as it breaks on them. `drop`: it comes down on them instead.
static func gout(layer: Node, from: Vector2, to: Vector2, dur: float, tall: float, kind := CLEAR, high := 34.0, wait_ := 0.0) -> void:
	if not ok(layer):
		return
	var late := randf_range(0.0, 3.0) + (5.0 if kind == BLACK else 0.0)
	var thin := Vector2(1.7, 0.62) if kind == BLACK else Vector2.ONE      # poured, not thrown
	var flip := 1.0 if randf() < 0.5 else -1.0
	var way := 1.0 if to.x >= from.x else -1.0
	var r := quad(layer, WATER, from, Vector2(420, 150) * tall / 100.0, Vector2(385.0 / 420.0, 70.0 / 150.0), true)
	var m: ShaderMaterial = r.material
	sheet(m, "venom_gout" if kind == VENOM else "gout")
	_wet(m, kind)
	m.set_shader_parameter("bend", 17.0)
	m.set_shader_parameter("flip_y", flip)
	var mid := (from + to) * 0.5 + Vector2(0, -high - from.distance_to(to) * 0.05)
	r.visible = false
	var tw := r.create_tween()
	tw.tween_interval(wait_)
	tw.tween_callback(func(): r.visible = true)
	tw.tween_method(func(u: float) -> void:
		var x := u * (1.12 - 0.12 * u)
		var p := from.lerp(mid, x).lerp(mid.lerp(to, x), x)
		var x2 := minf(1.0, x + 0.02)
		var d := from.lerp(mid, x2).lerp(mid.lerp(to, x2), x2) - p
		if d.length() < 0.01:
			d = to - mid
		r.rotation = d.angle()
		r.position = p - r.pivot_offset
		m.set_shader_parameter("turn", d.angle())
		m.set_shader_parameter("frame", floorf((late if kind != VENOM else 4.0 + late) + u * (8.0 if kind != VENOM else 7.0)))
		r.scale = Vector2(1.0 + 0.10 * u, flip) * thin * lerpf(0.45, 1.0, smoothstep(0.0, 0.5, u)), 0.0, 1.0, dur)
	tw.tween_callback(r.queue_free)

## A burning body flung across.
static func fireball(layer: Node, from: Vector2, to: Vector2, dur: float, wide: float, black := false, up := 36.0) -> void:      # up: how far its bow is pulled up in the middle
	if not ok(layer):
		return
	var size := Vector2(128, 320) * wide / 62.0
	var r := quad(layer, FIRE, from, size, Vector2(0.5, 0.86))
	var m: ShaderMaterial = r.material
	sheet(m, "comet")
	m.set_shader_parameter("root_v", 0.86)
	m.set_shader_parameter("gain", 2.3)
	m.set_shader_parameter("smoke", 0.9)
	if black:      # the heretics' fire: an orange ball left a black pyre
		m.set_shader_parameter("hue", 1.0)
		m.set_shader_parameter("crisp", 0.8)
	var f0 := randf() * 24.0
	var mid := (from + to) * 0.5 + Vector2(0, -up)
	var id := "ball%d" % r.get_instance_id()
	var puffs := [2]      # the first puff a third of the way out
	var tw := r.create_tween()
	tw.tween_method(func(u: float) -> void:
		var x := u * u * (1.5 - 0.5 * u)            # it leaves heavily and arrives fast
		var p := from.lerp(mid, x).lerp(mid.lerp(to, x), x)
		var x2 := minf(1.0, x + 0.02)
		var d := from.lerp(mid, x2).lerp(mid.lerp(to, x2), x2) - p
		if d.length() < 0.01:
			d = to - mid
		r.rotation = d.angle() - PI / 2.0
		r.position = p - r.pivot_offset
		# the tail is no longer than the way it has come, and black only once it is away: it lay over the face it came from (graded five times, 2026-12-31)
		var come := clampf((p.distance_to(from) + wide * 0.55) / (size.y * 0.86), 0.16, 1.0)
		r.scale = Vector2(lerpf(0.55, 1.0, smoothstep(0.0, 0.35, u)), minf(lerpf(0.35, 1.0, smoothstep(0.0, 0.5, u)), come))
		m.set_shader_parameter("smoke", 0.9 * smoothstep(0.25, 0.6, u))
		m.set_shader_parameter("frame", f0 + u * dur * 34.0)
		if u * 7.0 > puffs[0]:
			puffs[0] += 1
			smoke(layer, p, wide * 1.5, 0.8, SOOT, {"from": 8.0, "thick": 0.5, "rise": Vector2(0, -34)})
			if not black:
				embers(layer, p, 5, 0.35, -d.normalized(), 50.0)
		if RoomLight.active:
			RoomLight.fx_set(id, (layer as CanvasItem).get_global_transform() * p, glow_of("lightning" if black else "fire"), 1.9 * wide / 60.0 * randf_range(0.88, 1.12), 560.0), 0.0, 1.0, dur)
	tw.tween_callback(func(): RoomLight.fx_clear(id))
	tw.tween_callback(r.queue_free)
	r.tree_exiting.connect(func(): RoomLight.fx_clear(id))

## A long splinter of ice on its way: it turns its point in the air and comes in.
static func lance(layer: Node, from: Vector2, to: Vector2, dur: float, ln: float, bow: float, wait := 0.0) -> void:
	if not ok(layer):
		return
	var w := ln * randf_range(0.10, 0.15)
	var turn := randf() * TAU
	var r := ice(layer, from, Vector2(ln, ln) * 2.3, Vector2(ln, ln) * 1.15, [[0, 0, ln, w, 0.0, 0.0, turn, 1.0]])
	var m: ShaderMaterial = r.material
	var ctrl := from.lerp(to, 0.40) + Vector2(0, bow)
	r.visible = false
	var tw := r.create_tween()
	tw.tween_interval(wait)
	tw.tween_callback(func(): r.visible = true)
	tw.tween_method(func(u: float) -> void:
		var x := u * u * (1.8 - 0.8 * u)
		var p := from.lerp(ctrl, x).lerp(ctrl.lerp(to, x), x)
		var x2 := minf(1.0, x + 0.02)
		var d := from.lerp(ctrl, x2).lerp(ctrl.lerp(to, x2), x2) - p
		if d.length() < 0.01:
			d = to - ctrl
		var a := d.angle() + PI / 2.0      # (length runs up)
		r.position = p - r.pivot_offset
		set_ice(m, [[-sin(a) * ln * 0.5, -cos(a) * ln * 0.5, ln, w, a, 0.12, turn + u * 5.0, 1.0]]), 0.0, 1.0, dur)
	tw.tween_callback(func(): chips(layer, to, 3, 0.8, INF, ln / 60.0, d_way(from, to) + PI, 1.1))
	tw.tween_callback(r.queue_free)

static func d_way(a: Vector2, b: Vector2) -> float:
	return (b - a).angle()

# ------------------------------------------------------------------ the fifteen Conjunctions: two real things meeting
static func conj(layer: Node, pos: Vector2, key: String, foot: Vector2) -> void:
	var u := who(layer, pos)
	var way := -u.facing if u != null else 1.0
	var mark := func(e: String, m := 1.2) -> void:
		if is_instance_valid(u):
			u.touched(e, pos, m)
	match key:
		"void+water":      # Drown: a weight of black water comes down, stands about them, and goes into a hole
			for i in 6:      # in broken streams, from here and there
				var x := [-52.0, 30.0, -10.0, 60.0, -34.0, 14.0][i] as float
				gout(layer, pos + Vector2(x * 1.5 - way * 50, -340 - 30 * (i % 3)), pos + Vector2(x, -40 + 16 * (i % 3)), 0.20 + 0.02 * (i % 4), [34.0, 46.0, 40.0, 30.0, 44.0, 36.0][i], BLACK, 0.0, 0.03 * i)
			await wait(layer, 0.18)
			splash(layer, pos + Vector2(0, -20), 380.0, way, BLACK, 0.8, 7.0)      # already broken up as it arrives: the first pictures of a splash are one solid lump
			splash(layer, pos + Vector2(0, 30), 330.0, -way, BLACK, 0.85, 9.0)
			mark.call("water", 1.6)
			ground(layer, "water", foot, 0.95, 3.4)
			_after_water(layer, pos, foot, way, 1.3, BLACK)
			await wait(layer, 0.26)
			drawn_in(layer, pos, 190.0, 50, 0.6)
			hole(layer, pos + Vector2(0, -8), 27.0, 0.75)
		"fire+frost":      # Thermal Shock: ice seizes them; it cracks; the heat comes out of it as steam
			spikes(layer, pos + Vector2(0, 40), 86.0, 6, {"hold": 0.10, "rime": 1.0, "wide": 0.30})
			mark.call("frost", 1.4)
			light(layer, pos, "frost", 1.0, 480.0, 0.2)
			await wait(layer, 0.24)
			light(layer, pos, "fire", 3.0, 820.0, 0.6)
			fireburst(layer, pos, 175.0, 0.8)
			chips(layer, pos, 14, 1.25, foot.y + 6.0, 1.1, -PI / 2, 2.4)
			embers(layer, pos, 30, 1.1)
			mark.call("fire", 1.0)
			for i in 3:
				smoke(layer, pos + Vector2(randf_range(-46, 46), -26 - 26 * i), randf_range(200.0, 270.0), 1.6, STEAM, {"delay": 0.26 + 0.09 * i, "from": 8.0, "rise": Vector2(randf_range(-16, 16), -74), "thick": 0.75})
			smoke(layer, foot + Vector2(0, -20), 280.0, 1.8, STEAM, {"delay": 0.2, "rise": Vector2(0, -20), "thick": 0.6})
		"fire+lightning":      # Plasma: strokes run through the fire
			light(layer, pos, "lightning", 4.0, 1200.0, 0.4)
			fireburst(layer, pos, 205.0, 0.95)
			for i in 7:
				var a := TAU * i / 7.0 + randf() * 0.6
				stroke(layer, pos, pos + Vector2(cos(a), sin(a) * 0.8) * randf_range(120, 210), {"w": 2.4, "delay": 0.05 * (i % 4), "forks": 4, "col": Color("ff9f6e") if i % 2 else BOLT})
			sparks(layer, pos, 50, foot.y + 8.0, 1.3)
			embers(layer, pos, 40, 1.3, Vector2(0, -1), 180.0)
			mark.call("fire", 1.4)
			smoke(layer, pos + Vector2(0, -30), 260.0, 1.5, SOOT, {"delay": 0.3, "rise": Vector2(0, -60)})
			ground(layer, "fire", foot, 0.7, 2.6)
		"fire+water":      # Scald: the water on them goes to steam all at once
			splash(layer, pos, 330.0, way, CLEAR, 0.6)
			fireburst(layer, pos + Vector2(0, 16), 120.0, 0.45)
			light(layer, pos, "fire", 1.8, 620.0, 0.4)
			mark.call("water", 1.0)
			for i in 4:
				smoke(layer, pos + Vector2(randf_range(-40, 40), 30 - 34 * i), randf_range(260.0, 360.0), randf_range(1.5, 2.1), STEAM, {"delay": 0.05 + 0.07 * i, "rise": Vector2(randf_range(-10, 10), -70), "thick": 1.2})
			smoke(layer, foot + Vector2(0, -12), 330.0, 1.8, STEAM, {"delay": 0.16, "rise": Vector2(0, -8), "thick": 0.7})
		"fire+toxin":      # Combust: the fumes gather, catch, and go up
			smoke(layer, pos, 270.0, 0.7, FUME, {"from": 5.0})
			await wait(layer, 0.24)
			light(layer, pos, "fire", 4.0, 1150.0, 0.9)
			fireburst(layer, pos, 250.0, 1.15)
			fireburst(layer, pos + Vector2(way * 34, -50), 170.0, 1.0, {"delay": 0.16, "hue": 2.0, "from": 9.0})
			embers(layer, pos, 60, 1.5, Vector2(0, -1), 120.0)
			mark.call("fire", 1.8)
			for i in 4:
				flame(layer, pos + Vector2(randf_range(-40, 40), 60 - 30 * i), randf_range(60, 95), 1.1, {"delay": 0.2 + 0.05 * i, "hue": 2.0 if i == 1 else 0.0})
			for i in 4:
				smoke(layer, pos + Vector2(randf_range(-60, 60), -20 - 34 * i), randf_range(190.0, 290.0), randf_range(1.6, 2.2), Color(0.17, 0.165, 0.12, 0.62), {"delay": 0.34 + 0.08 * i, "from": 5.0, "rise": Vector2(randf_range(-26, 26), -80), "thick": 0.8})
			ground(layer, "fire", foot, 0.85, 3.0)
		"fire+void":      # Hollow Flame: a fire that takes light
			mark.call("void", 1.5)
			for i in 9:
				flame(layer, foot + Vector2(-72 + 18 * i, -4 + randf_range(-6, 6)), randf_range(90, 200) * (1.0 - 0.07 * absf(i - 4)), randf_range(1.0, 1.4), {"hue": 1.0, "delay": 0.03 * absf(i - 4), "smoke": 0.9, "torn": i % 4 == 0, "turn": randf_range(-0.15, 0.15)})
			for i in 5:
				flame(layer, pos + Vector2(randf_range(-34, 34), 56 - 32 * i), randf_range(50, 100), randf_range(0.9, 1.2), {"hue": 1.0, "delay": 0.12 + 0.06 * i, "torn": i % 3 == 0, "turn": randf_range(-0.3, 0.3)})
			smoke(layer, pos + Vector2(0, 20), 300.0, 1.5, Color(0.12, 0.08, 0.17, 0.7), {"delay": 0.1, "from": 6.0, "rise": Vector2(0, -60)})
			light(layer, pos, "void", -0.8, 520.0, 1.1, true)
			drawn_in(layer, pos, 200.0, 50, 0.9)
			embers(layer, foot, 18, 0.8)
			await wait(layer, 0.7)
			smoke(layer, pos + Vector2(0, -40), 260.0, 1.4, Color(0.10, 0.07, 0.14, 0.8), {"rise": Vector2(0, -50)})
		"frost+lightning":      # Lockdown: ice takes their feet, strokes come down round them
			spikes(layer, foot + Vector2(0, 6), 70.0, 6, {"hold": 0.75, "wide": 0.62})
			ground(layer, "frost", foot, 0.9, 2.8)
			mark.call("frost", 1.0)
			await wait(layer, 0.12)
			light(layer, pos, "lightning", 3.0, 1000.0, 0.5)
			for i in 5:
				stroke(layer, Vector2(pos.x - 84 + 42 * i + randf_range(-10, 10), pos.y - 260), Vector2(pos.x - 76 + 38 * i, foot.y + absf(i - 2) * -4 + 6), {"w": 2.6, "jag": 0.05, "forks": 3, "last": 0.42, "delay": 0.045 * i})
				sparks(layer, Vector2(pos.x - 76 + 38 * i, foot.y), 8, foot.y + 8.0, 0.6)
			await wait(layer, 0.4)
			mark.call("lightning", 1.0)
		"frost+water":      # Freeze: the water on them turns as it falls
			splash(layer, pos, 330.0, way, CLEAR, 0.5)
			ground(layer, "water", foot, 0.9, 0.6)
			await wait(layer, 0.17)
			mark.call("frost", 1.8)
			light(layer, pos, "frost", 1.3, 600.0, 0.5)
			spikes(layer, foot + Vector2(0, 8), 150.0, 6, {"hold": 0.62, "wide": 0.30})
			spikes(layer, foot + Vector2(-70, 4), 78.0, 5, {"hold": 0.58, "delay": 0.05})
			spikes(layer, foot + Vector2(70, 4), 84.0, 5, {"hold": 0.66, "delay": 0.08})
			ground(layer, "frost", foot, 1.05, 3.0)
			smoke(layer, foot + Vector2(0, -20), 360.0, 2.0, COLD, {"rise": Vector2(0, 2)})
		"frost+toxin":      # Cryo-rot: foul ice
			for i in 3:
				spikes(layer, pos + Vector2(randf_range(-24, 24), 52 - 44 * i), randf_range(48, 66), 5, {"hold": 0.55, "lean": randf_range(-1.2, 1.2), "delay": 0.05 * i, "wide": 0.2})
			mark.call("frost", 1.5)
			smoke(layer, pos, 290.0, 1.8, FUME, {"rise": Vector2(0, 14)})
			smoke(layer, foot + Vector2(0, -16), 320.0, 2.1, FUME.lerp(COLD, 0.5), {"delay": 0.15, "rise": Vector2(0, 2)})
			ground(layer, "frost", foot, 0.8, 2.8)
			await wait(layer, 0.55)
			mark.call("toxin", 1.2)
		"frost+void":      # Absolute Zero: all warmth goes into one point; nothing; then the ice stands
			drawn_in(layer, pos, 230.0, 70, 0.5)
			hole(layer, pos, 20.0, 0.46)
			mark.call("void", 1.4)
			await wait(layer, 0.46)
			light(layer, pos, "frost", 3.0, 950.0, 0.4)
			mark.call("frost", 2.2)
			spikes(layer, pos + Vector2(0, 26), 96.0, 6, {"hold": 0.5, "wide": 0.10})
			spikes(layer, pos + Vector2(0, 6), 90.0, 6, {"hold": 0.5, "wide": 0.10, "lean": PI * 0.72})
			spikes(layer, pos + Vector2(0, 6), 90.0, 6, {"hold": 0.5, "wide": 0.10, "lean": -PI * 0.72})
			chips(layer, pos, 12, 1.0, foot.y + 6.0)
			smoke(layer, pos, 380.0, 1.8, COLD, {"rise": Vector2(0, 16)})
			ground(layer, "frost", foot, 1.1, 3.0)
		"lightning+water":      # Electrocute: the charge runs over the wet floor and up into them
			splash(layer, pos, 300.0, way, CLEAR, 0.6)
			ground(layer, "water", foot, 1.0, 3.2)
			mark.call("water", 1.2)
			await wait(layer, 0.14)
			light(layer, pos, "lightning", 3.6, 1100.0, 0.5)
			mark.call("lightning", 1.8)
			for i in 7:
				var x := randf_range(-130, 130)
				stroke(layer, foot + Vector2(x, randf_range(-3, 12)), foot + Vector2(x * 0.2 + randf_range(-20, 20), randf_range(-4, 8)), {"w": 1.6, "forks": 3, "jag": 0.13, "last": 0.4, "delay": 0.04 * i})
				if i < 5:
					stroke(layer, foot + Vector2(randf_range(-26, 26), 2), pos + Vector2(randf_range(-24, 24), randf_range(-60, 20)), {"w": 2.2, "forks": 4, "delay": 0.03 + 0.05 * i, "last": 0.34})
			sparks(layer, pos, 34, foot.y + 8.0, 1.1)
			smoke(layer, pos, 220.0, 1.3, STEAM, {"delay": 0.3, "rise": Vector2(0, -50), "thick": 0.5})
		"lightning+toxin":      # Neurotoxin: it jerks through them
			smoke(layer, pos, 270.0, 1.8, FUME, {"own": 0.05})
			mark.call("lightning", 1.4)
			light(layer, pos, "toxin", 2.0, 620.0, 0.7)
			for i in 10:
				var a := pos + Vector2(randf_range(-22, 22), randf_range(-80, 20))
				stroke(layer, a, a + Vector2(randf_range(-26, 26), randf_range(50, 95)), {"w": 1.3, "jag": 0.18, "forks": 3, "delay": 0.055 * i, "last": 0.14, "col": Color("a9c98a")})
			await wait(layer, 0.5)
			mark.call("toxin", 1.2)
		"lightning+void":      # Discharge: drawn in, then let go
			drawn_in(layer, pos, 200.0, 60, 0.44)
			hole(layer, pos, 22.0, 0.40)
			await wait(layer, 0.36)
			light(layer, pos, "lightning", 4.4, 1300.0, 0.45)
			mark.call("lightning", 2.0)
			for i in 9:
				var a := TAU * i / 9.0 + randf() * 0.4
				stroke(layer, pos, pos + Vector2(cos(a), sin(a) * 0.85) * randf_range(170, 290), {"w": 3.0, "forks": 5, "delay": 0.03 * (i % 3), "last": 0.32})
			sparks(layer, pos, 50, foot.y + 8.0, 1.4)
		"toxin+water":      # Toxic Pool
			splash(layer, pos + Vector2(0, 20), 340.0, way, VENOM, 1.0)
			mark.call("toxin", 1.3)
			ground(layer, "toxin", foot, 1.15, 4.0)
			_after_water(layer, pos, foot, way, 1.4, VENOM)
			for i in 9:
				crown(layer, foot + Vector2(randf_range(-110, 110), randf_range(-4, 14)), randf_range(18, 34), 0.5 + 0.11 * i, VENOM)
			smoke(layer, foot + Vector2(0, -16), 380.0, 2.6, FUME, {"delay": 0.2, "rise": Vector2(0, -4)})
		"toxin+void":      # Blight
			hole(layer, pos, 17.0, 0.5)
			drawn_in(layer, pos, 150.0, 30, 0.5)
			mark.call("void", 1.4)
			await wait(layer, 0.4)
			mark.call("toxin", 1.6)
			for i in 6:      # in rags, dark ones and pale ones, so that it has a shape
				smoke(layer, pos + Vector2(randf_range(-64, 64), 44 - 22 * i), randf_range(150.0, 250.0), randf_range(1.7, 2.4), Color(0.13, 0.14, 0.09, 0.8) if i % 2 else Color(FUME, 0.6), {"delay": 0.06 * i, "from": 2.0 + i, "rise": Vector2(randf_range(-30, 30), randf_range(-22, 8)), "thick": 1.1})
			ground(layer, "toxin", foot, 1.0, 3.4)
		_:
			hit(layer, pos, key.get_slice("+", 0), 1.4)
			hit(layer, pos, key.get_slice("+", 1), 1.4)

## A ward for a friend (2026-12-31). It must not touch him: whatever strikes a man, climbs him or stands about his feet reads as harm done to him (a grader, twice). So it goes round him, an arm's
## length off, one and a half times, behind him and before him, rises and is gone, and its light lies on him meanwhile. `back` lies behind the figure, `layer` before it; dir: the side it comes from.
static func embrace(layer: Node, back: Node, feet_: Vector2, e: String, wide := 78.0, tall := 150.0, dir := -1.0) -> void:
	if not ok(layer) or not ok(back):
		return
	var way := 1.0 if dir < 0.0 else -1.0
	var a0 := PI if dir < 0.0 else 0.0
	var dur := 1.25
	var R := wide * 1.42
	light(layer, feet_ + Vector2(0, -tall * 0.6), e, {"fire": 0.8, "lightning": 0.9, "void": -0.45}.get(e, 0.45), 380.0, dur + 0.3, true)
	# where a thing of the ring is at the moment u (0 to 1); lag: how far round behind the first
	var at := func(u: float, lag: float, h: float) -> Array:
		var a := a0 + way * (TAU * 1.5 * (u * (1.6 - 0.6 * u)) - lag)
		var r := R * (0.80 + 0.20 * smoothstep(0.0, 0.2, u))
		return [feet_ + Vector2(cos(a) * r, sin(a) * r * 0.20 - tall * (h + 0.24 + 0.26 * smoothstep(0.62, 1.0, u))), sin(a) < 0.0, a]
	if e == "frost":      # six splinters standing in the air round him
		for i in 6:
			var ln: float = tall * [0.40, 0.30, 0.44, 0.33, 0.38, 0.28][i]
			var two := []
			for on in [back, layer]:
				var r := ice(on, feet_, Vector2(ln, ln) * 1.5, Vector2(ln * 0.75, ln * 1.1), [[0, 0, ln, ln * 0.13, 0.0, 0.10, float(i), 1.0]], 0.35)
				r.visible = false
				two.append(r)
			var tw := layer.create_tween()
			tw.tween_method(func(u: float) -> void:
				var v := clampf((u - 0.02 * i) / (1.0 - 0.02 * i), 0.0, 1.0)
				var q: Array = at.call(v, TAU * i / 6.0 * smoothstep(0.0, 0.25, v), 0.32 + 0.05 * (i % 3))
				for k in 2:
					var r = two[k]
					if not is_instance_valid(r):
						continue
					r.visible = u > 0.02 * i and (k == 0) == bool(q[1])
					r.position = q[0] - r.pivot_offset
					r.rotation = 0.16 * cos(q[2])
					r.scale = Vector2.ONE * smoothstep(0.0, 0.12, v) * (1.0 - 0.6 * smoothstep(0.86, 1.0, v))
					r.modulate.a = 1.0 - smoothstep(0.86, 1.0, v), 0.0, 1.0, dur)
			tw.tween_callback(func(): for r in two: if is_instance_valid(r): r.queue_free())
	if e in ["water", "toxin", "void", "fire"]:      # a band of it, unbroken, that runs round him; at the end it draws in to him and sinks away
		var box := Vector2(R * 2.0 + 60.0, R * 0.44 + 130.0)
		var halves := []
		for front in [-1.0, 1.0]:
			var r := quad(back if front < 0.0 else layer, BAND, feet_, box, Vector2(0.5, 0.5))
			var m: ShaderMaterial = r.material
			m.set_shader_parameter("kind", {"water": 0, "toxin": 1, "void": 2, "fire": 3}[e])
			m.set_shader_parameter("front", front)
			m.set_shader_parameter("room", box)
			m.set_shader_parameter("from", a0)
			m.set_shader_parameter("way", way)
			m.set_shader_parameter("reach", 0.0)      # (nothing of it before its first step: it stood whole at his feet for one frame)
			m.set_shader_parameter("fade", 0.0)
			m.set_shader_parameter("thick", {"water": 9.0, "toxin": 8.0, "void": 8.5, "fire": 5.0}[e])
			halves.append(r)
		var t0 := randf() * 9.0
		var tw := layer.create_tween()
		tw.tween_method(func(u: float) -> void:
			for r in halves:
				if not is_instance_valid(r):
					continue
				var m: ShaderMaterial = r.material
				var in_ := smoothstep(0.76, 1.0, u)
				m.set_shader_parameter("now", t0 + u * dur)
				m.set_shader_parameter("reach", 0.10 + smoothstep(-0.10, 0.40, u) * (1.14 if e in ["water", "toxin"] else 1.02))
				m.set_shader_parameter("ab", Vector2(R, R * 0.21) * (1.0 - 0.42 * in_))
				m.set_shader_parameter("fade", 1.0 - smoothstep(0.84, 1.0, u))
				r.position = feet_ - Vector2(0, tall * (0.72 + 0.10 * smoothstep(0.35, 1.0, u))) - r.pivot_offset, 0.0, 1.0, dur + 0.15)
		tw.tween_callback(func(): for r in halves: if is_instance_valid(r): r.queue_free())
		if e in ["water", "toxin"]:
			for i in 7:
				var a := a0 + way * TAU * (i + 0.5) / 7.0
				drip(back if sin(a) < 0.0 else layer, feet_ + Vector2(cos(a) * R, sin(a) * R * 0.20 - tall * 0.70), feet_.y + sin(a) * R * 0.20, 0.25 + 0.11 * i, CLEAR if e == "water" else VENOM)
		if e == "fire":      # and it burns: small tongues stand up from it wherever it has come, each for a moment
			for i in 40:
				if not ok(layer) or not ok(back):
					return
				var u := i / 40.0
				for k in 3:
					var a := a0 + way * TAU * randf() * minf(1.0, smoothstep(0.0, 0.40, u) * 1.05)
					var shut := 1.0 - 0.42 * smoothstep(0.76, 1.0, u)
					var big := randf()
					flame(back if sin(a) < 0.0 else layer, feet_ + Vector2(cos(a) * R * shut, sin(a) * R * 0.21 * shut - tall * (0.70 + 0.10 * smoothstep(0.35, 1.0, u))), lerpf(24.0, 62.0, big * big) * (1.0 - 0.6 * smoothstep(0.7, 1.0, u)), randf_range(0.22, 0.40), {"smoke": 0.0, "wind": Vector2(sin(a) * way * 0.25, 0.0)})
				if i % 5 == 0:
					embers(layer, feet_ + Vector2(randf_range(-R, R), -tall * 0.75), 2, 0.25, Vector2(0, -1), 40.0)
				await wait(layer, dur / 40.0)
		return
	var steps: int = {"lightning": 13, "frost": 8}.get(e, 20)
	for i in steps:
		if not ok(layer) or not ok(back):
			return
		var u := float(i) / (steps - 1)
		var gone := 1.0 - smoothstep(0.80, 1.0, u)
		match e:
			"lightning":      # a hoop of it that crackles; it never comes nearer than an arm's length
				var n := 16
				var at_ := func(k: int) -> Vector2:
					var a := TAU * k / n
					return feet_ + Vector2(cos(a) * R, sin(a) * R * 0.20 - tall * (0.74 + 0.26 * smoothstep(0.55, 1.0, u)) - 5.0 * sin(3.0 * a + 9.0 * u))
				for k in n:
					var a := TAU * (k + 0.5) / n
					if gone > 0.05 and (u > 0.18 or absf(angle_difference(a, a0)) < TAU * (0.1 + u * 2.4)):
						stroke(back if sin(a) < 0.0 else layer, at_.call(k), at_.call(k + 1), {"w": 1.6 * gone + 0.3, "jag": 0.09, "forks": 1 if k % 5 == 0 else 0, "last": 0.13})
			"frost":
				var q: Array = at.call(u, 0.2, 0.30)
				smoke(back if q[1] else layer, q[0], 70.0, 0.7, Color(COLD, 0.22), {"from": 5.0, "rise": Vector2(0, 8)})
		await wait(layer, dur / steps)

## What he holds stands up out of the floor before someone, between them and what is coming: a ward made of the thing itself. `f`: the way they face.
static func wall(layer: Node, feet_: Vector2, f: float, e: String, tall := 200.0) -> void:
	if not ok(layer):
		return
	var at := feet_ + Vector2(66.0 * f, 0)
	light(layer, at + Vector2(0, -tall * 0.5), e, {"fire": 1.8, "lightning": 1.6, "void": -0.8}.get(e, 0.7), 460.0, 0.8)
	match e:
		"fire":
			for i in 6:
				flame(layer, at + Vector2((i - 2.5) * 15.0 * f, 4 + 5 * (i % 3)), tall * [0.62, 0.86, 1.0, 0.94, 0.78, 0.55][i], 1.05, {"delay": 0.035 * absf(i - 2.5), "torn": false, "smoke": 0.35})
			embers(layer, at, 16, 0.7)
			ground(layer, "fire", at, 0.5, 2.2)
		"frost":
			spikes(layer, at + Vector2(0, 6), tall * 1.02, 6, {"hold": 0.75, "rime": 1.0, "wide": 0.22, "lean": 0.12 * f})
			spikes(layer, at + Vector2(26 * f, 14), tall * 0.55, 5, {"hold": 0.7, "rime": 1.0, "wide": 0.34, "delay": 0.06, "lean": 0.16 * f})
			smoke(layer, at, 230.0, 1.4, COLD, {"flat": 0.4, "rise": Vector2(18 * f, 0), "from": 3.0})
			ground(layer, "frost", at, 0.7, 2.6)
		"lightning":
			for k in 4:
				for i in 3:
					var x := (i - 1) * 26.0
					stroke(layer, at + Vector2(x, randf_range(-3, 6)), at + Vector2(x * 0.6 + randf_range(-14, 14), -tall * randf_range(0.8, 1.1)), {"w": 2.0, "jag": 0.13, "forks": 3, "last": 0.13, "delay": 0.13 * k + 0.03 * i})
			sparks(layer, at, 14, feet_.y, 0.7)
		"water", "toxin":
			var kind: Dictionary = CLEAR if e == "water" else VENOM
			for i in 4:      # it is thrown up out of the floor in a sheet, hangs, and comes down
				gout(layer, at + Vector2((i - 1.5) * 24.0 * f, 8), at + Vector2((i - 1.5) * 32.0 * f, -tall * [0.8, 1.0, 0.94, 0.7][i]), 0.30, [44.0, 58.0, 54.0, 40.0][i], kind, 0.0, 0.03 * i)
				crown(layer, at + Vector2((i - 1.5) * 26.0, 6), 46.0, 0.0, kind)
			await wait(layer, 0.20)
			splash(layer, at + Vector2(0, -tall * 0.55), tall * 1.35, f, kind, 0.95, 5.0)
			ground(layer, e, at, 0.8, 3.0)
			_after_water(layer, at + Vector2(0, -tall * 0.5), at, f, 0.8, kind)
		"void":
			hole(layer, at + Vector2(0, -tall * 0.5), 19.0, 0.85)
			drawn_in(layer, at + Vector2(0, -tall * 0.5), 150.0, 34, 0.7)

static func wait(layer: Node, t: float) -> void:
	if ok(layer):
		await layer.get_tree().create_timer(t).timeout
