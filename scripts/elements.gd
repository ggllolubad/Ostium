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
const POOL := preload("res://shaders/fx_pool.gdshader")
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
	"venom": [preload("res://assets/fx/venom_splash.png"), Vector2(6, 5), 30, Vector2(320, 320)],
	"venom_gout": [preload("res://assets/fx/venom_gout.png"), Vector2(4, 4), 16, Vector2(420, 150)],
	"spurt": [preload("res://assets/fx/blood_spurt.png"), Vector2(6, 4), 22, Vector2(260, 200)],
	"spurt_b": [preload("res://assets/fx/water_spurt.png"), Vector2(6, 4), 22, Vector2(260, 200)],
	"drown": [preload("res://assets/fx/water_drown.png"), Vector2(6, 5), 30, Vector2(300, 400)],
	"rise": [preload("res://assets/fx/water_rise.png"), Vector2(6, 5), 30, Vector2(320, 320)],
	"crown": [preload("res://assets/fx/water_crown.png"), Vector2(6, 3), 18, Vector2(180, 96)],
}
const CLEAR := {"eats": Vector3(0.52, 0.22, 0.17), "milk": Color(0.74, 0.83, 0.84, 0.13)}
const VENOM := {"eats": Vector3(1.6, 0.85, 3.4), "milk": Color(0.255, 0.315, 0.06, 0.46), "smooth_": 0.85, "ink_": Vector4(0.05, 0.07, 0.02, 0.9)}
const BLOOD := {"eats": Vector3(1.1, 6.0, 7.0), "milk": Color(0.34, 0.018, 0.012, 0.62), "smooth_": 0.6, "ink_": Vector4(0.10, 0.01, 0.01, 0.85)}
const BLACK := {"eats": Vector3(2.9, 2.0, 1.4), "milk": Color(0.075, 0.155, 0.20, 0.52), "smooth_": 0.80, "ink_": Vector4(0.008, 0.016, 0.022, 0.95)}      # deep water, for what drowns
const STEAM := Color(0.90, 0.92, 0.93, 0.8)
const SOOT := Color(0.16, 0.145, 0.135, 0.8)
const COLD := Color(0.80, 0.90, 0.95, 0.24)
const FUME := Color(0.30, 0.335, 0.15, 0.46)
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
	m.set_shader_parameter("crisp", 0.85 if int(o.get("hue", 0.0)) == 1 else 0.66)
	m.set_shader_parameter("ragged", 1.0 if int(o.get("hue", 0.0)) == 1 else 0.0)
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
	m.set_shader_parameter("gain", 2.15)
	m.set_shader_parameter("crisp", clampf(0.74 + (wide - 150.0) * 0.001, 0.74, 0.80))      # the larger it is drawn, the more its edge is asked for
	m.set_shader_parameter("root_v", 0.62)
	m.set_shader_parameter("hue", float(o.get("hue", 0.0)))
	m.set_shader_parameter("smoke", 0.42)      # (more, and whoever burns is a brown blot)
	r.rotation = randf_range(-0.35, 0.35)
	r.scale.x = float(o.get("way", 1.0 if randf() < 0.5 else -1.0))      # (it rolls on the way it was thrown)
	var side_ := r.scale.x
	r.visible = false      # nothing of it before its first step
	var tw := r.create_tween()
	tw.tween_interval(float(o.get("delay", 0.0)))
	tw.tween_callback(func(): r.visible = true)
	tw.tween_method(func(u: float) -> void:
		m.set_shader_parameter("frame", lerpf(float(o.get("from", 0.0)), 35.0, pow(u, 0.90)))
		r.scale = Vector2(side_, 1.0) * lerpf(0.20, 1.0, 1.0 - pow(1.0 - minf(1.0, u * dur / 0.17), 2.0))      # (it opens; it was there whole from one picture to the next)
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
	p.scale_amount_min = 0.06
	p.scale_amount_max = 0.19
	p.color_ramp = ramp([col.lerp(Color.WHITE, 0.35), col, col.darkened(0.35), Color(col.darkened(0.7), 0.0)])
	p.material = ElemFx._additive()
	layer.add_child(p)
	p.emitting = true
	_free(p, 2.0)

## A thing that flies, drawn: full at its head, nothing at its tail (a stroke of one width with square ends read as chalk, as confetti).
static func wisp(on: CanvasItem, pts: PackedVector2Array, w: float, col: Color, both := false) -> void:      # both: thin at either end (with a round head, what the void draws in was a tadpole)
	var n := pts.size()
	if n < 2 or col.a <= 0.01 or pts[0].distance_squared_to(pts[n - 1]) < 1.0:
		return
	var up := PackedVector2Array()
	var dn := PackedVector2Array()
	for i in n:
		var d := (pts[mini(i + 1, n - 1)] - pts[maxi(i - 1, 0)]).normalized().orthogonal() * w * 0.5 * (sin(PI * float(i) / (n - 1)) if both else pow(float(i) / (n - 1), 0.8))
		up.append(pts[i] + d)
		dn.append(pts[i] - d)
	for i in n - 1:
		var a := Color(col, col.a * (1.0 if both else float(i) / (n - 1)))
		var b := Color(col, col.a * (1.0 if both else float(i + 1) / (n - 1)))
		on.draw_primitive(PackedVector2Array([up[i], up[i + 1], dn[i + 1], dn[i]]), PackedColorArray([a, b, b, a]), PackedVector2Array())
	if not both:
		on.draw_circle(pts[n - 1], w * 0.5, col)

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
	var r := quad(layer, WATER, pos, Vector2.ONE * wide, Vector2(0.42, 0.48), true)
	var m: ShaderMaterial = r.material
	sheet(m, "venom" if kind == VENOM else ("splash" if randf() < 0.5 else "splash_b"))
	_wet(m, kind)
	r.scale.x = way
	m.set_shader_parameter("flip", way)
	m.set_shader_parameter("bend", 14.0)
	var tw := r.create_tween()
	tw.tween_method(func(u: float) -> void:
		r.scale = Vector2(way, 1.0) * lerpf(0.34, 1.0, smoothstep(0.0, 0.20, u * dur))      # (no more of it at first than was thrown)
		m.set_shader_parameter("frame", lerpf(from, 29.0, u))
		m.set_shader_parameter("fade", 1.0 - smoothstep(0.90, 1.0, u)), 0.0, 1.0, dur)      # (it falls out of the picture by itself; faded where it hung, it was smoke)
	tw.tween_callback(r.queue_free)

## Blood out of a wound, the way the weapon went (rad).
static func spurt(layer: Node, pos: Vector2, wide: float, ang: float, dur := 0.62, kind := BLOOD, late := 0.0, from := 1.0, stops := 0.0) -> void:
	if not ok(layer):
		return
	var side := 1.0 if cos(ang) >= 0.0 else -1.0
	var r := quad(layer, WATER, pos, Vector2(260, 200) * wide / 150.0, Vector2(40.0 / 260.0, 90.0 / 200.0), true)
	var m: ShaderMaterial = r.material
	sheet(m, "spurt" if kind == BLOOD or randf() < 0.5 else "spurt_b")
	_wet(m, kind)
	r.scale.x = side
	var a := ang if side > 0.0 else wrapf(ang - PI, -PI, PI)
	r.rotation = clampf(a, -0.7, 0.5)
	m.set_shader_parameter("flip", side)
	m.set_shader_parameter("turn", r.rotation)
	m.set_shader_parameter("bend", 6.0)
	r.visible = false
	var tw := r.create_tween()
	tw.tween_interval(late)
	tw.tween_callback(func(): r.visible = true)
	tw.tween_method(func(u: float) -> void:
		m.set_shader_parameter("frame", lerpf(from, 21.0, u))
		m.set_shader_parameter("fade", 1.0 - smoothstep(0.88, 1.0, u)), 0.0, 1.0 if stops <= 0.0 else clampf(stops / dur, 0.2, 0.8), dur if stops <= 0.0 else minf(stops, dur * 0.8))
	if stops > 0.0:      # it freezes where it hangs, and what comes down is splinters (held there as ice it was blue worms)
		tw.tween_callback(func(): for k in 3: chips(layer, pos + Vector2.from_angle(ang) * wide * (0.18 + 0.14 * k), 3, 0.30, INF, 0.62))
	tw.tween_callback(r.queue_free)

## What somebody is soaked with flies off him, all ways at once, out of his own outline: nothing of it is there before.
static func burst_off(layer: Node, u: UiUnit, pos: Vector2, foot: Vector2, way: float, kind := CLEAR, m := 1.0, stops := 0.0) -> void:
	for side in [way, -way]:
		var on := skin(u, side, 5, pos).slice(1)
		for i in 4:
			var ang: float = [-1.05, -0.55, -0.15, 0.25][i] + randf_range(-0.15, 0.15)
			if i in ([1, 3] if side == way else [2]):      # (two and one, no two of a size or a moment: eight alike were a stamp; the rest of it is drops)
				spurt(layer if i % 2 == 0 else (behind(u) if u != null else layer), on[i] as Vector2 + Vector2(side * 14.0, 0), [190.0, 110.0, 145.0, 92.0][(i + int(side + 1.0)) % 4] * randf_range(0.85, 1.15) * sqrt(m), ang if side < 0.0 else PI - ang, randf_range(0.42, 0.66), kind, 0.035 * i * (1.0 if stops <= 0.0 else 0.3) + randf() * 0.03, randf_range(0.0, 3.0), stops)
			fling(layer, on[i], int(11 * m) + 3, Vector2(-side, -0.9 + 0.35 * i), 420.0, foot.y, kind, 0.6)
	for i in int(5 * m) + 2:
		plop(layer, foot + Vector2(randf_range(-120, 120), randf_range(-5, 12)), randf_range(30.0, 62.0), randf_range(0.25, 0.6), kind)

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

## Splinters of it thrown about: flat broken pieces that turn in the air, flash as they do, fall and skip on the floor.
static func chips(layer: Node, pos: Vector2, n: int, hard := 1.0, floor_y := INF, big := 1.0, way := -PI / 2.0, spread := 1.5, col := Color(0.66, 0.82, 0.88)) -> void:
	if not ok(layer):
		return
	var s: Node2D = BlowFx.PowerFx.Shards.new()
	s.floor_y = floor_y
	s.col = col
	for i in Gfx.particles(n * 3):
		var k := pow(randf(), 2.2)      # a few large, many small
		var a := way + randf_range(-1.0, 1.0) * spread
		s.bits.append([pos + Vector2(randf_range(-14, 14), randf_range(-18, 18)), Vector2.from_angle(a) * randf_range(120.0, 400.0) * hard * (1.1 - 0.3 * k), randf() * TAU, randf_range(-13, 13), lerpf(1.8, 11.0, k) * big, randf() * TAU, randf_range(0.5, 1.0)])
	BlowFx.PowerFx._lit(s, 0.12)
	layer.add_child(s)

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
	if o.has("col"):
		(r.material as ShaderMaterial).set_shader_parameter("ice_col", o.col)
		if (o.col as Color).b < 0.3:      # foul ice is clouded through
			(r.material as ShaderMaterial).set_shader_parameter("milk", 0.92)
	r.rotation = float(o.get("lean", 0.0))
	var m: ShaderMaterial = r.material
	var hold := float(o.get("hold", 0.45))
	r.visible = false      # (whole for one picture before it grew: graded as a flash on six effects, 2027-01-01)
	var tw := r.create_tween()
	tw.tween_interval(float(o.get("delay", 0.0)))
	tw.tween_callback(func(): r.visible = true)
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
		chips(layer, foot + Vector2(0, -tall * 0.45), int(o.get("chips", 4 + n)), 0.75, foot.y + 6.0 if not o.has("lean") else INF, tall / 60.0)
		if not o.has("chips"):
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
	var rough: Array = []
	var loose := false      # it ends in the air: thinner and thinner
	var _beat := 0
	static func _smooth(p: PackedVector2Array) -> PackedVector2Array:
		var q := PackedVector2Array()
		for i in range(0, p.size(), 2):      # (every fourth: the light cut the corners and the white line stood beside it)
			q.append(p[i])
		if (p.size() - 1) % 2 != 0:
			q.append(p[p.size() - 1])
		return q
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
		while L / (line.size() - 1) > fine and line.size() < 200:
			var finer: Array = [line[0]]
			for q in range(1, line.size()):
				finer.append((line[q - 1] as Vector2).lerp(line[q], randf_range(0.32, 0.68)) + side * randf_range(-1.0, 1.0) * amp)
				finer.append(line[q])
			line = finer
			amp *= 0.60
		return PackedVector2Array(line)
	func branch(from: PackedVector2Array, w: float, n: int, reach: float, deep := 0) -> void:
		for i in n:
			var k := randi_range(int(from.size() * 0.12), int(from.size() * 0.85))
			var d := (from[mini(k + 3, from.size() - 1)] - from[maxi(k - 3, 0)]).normalized().rotated(randf_range(0.35, 1.0) * (1.0 if randf() < 0.5 else -1.0))
			var p := path(from[k], from[k] + d * reach * randf_range(0.4, 1.1), 0.12, 3.5)      # (with few points and wide throws a short branch was bent wire)
			paths.append([p, w, deep + 1])
			if deep < 1 and p.size() > 8:
				branch(p, w * 0.6, 2, reach * 0.42, deep + 1)
	func _ready() -> void:
		material = ElemFx._additive()
		use_parent_material = false
		var thin := Curve.new()
		thin.add_point(Vector2(0, 1))
		thin.add_point(Vector2(1, 0.12))
		if loose:      # out of somebody into the air: thin at either end (full at its root, a handful of them was a cross of square stubs)
			thin.clear_points()
			thin.add_point(Vector2(0, 0.25))
			thin.add_point(Vector2(0.18, 1))
			thin.add_point(Vector2(1, 0.10))
		for i in 4:
			var c := Curve.new()
			c.min_value = 0.0
			c.max_value = 2.0
			for k in 15:
				c.add_point(Vector2(k / 14.0, randf_range(0.5, 1.4) * (1.0 if k > 0 else 0.35)))
			rough.append(c)
		beats = [0.0]
		while beats[-1] < last * 0.8:
			beats.append(beats[-1] + randf_range(0.035, 0.075))
		for p in paths:
			for k in 2:
				var l := Line2D.new()
				l.points = p[0] if k == 1 else _smooth(p[0])
				l.width = float(p[1]) * [15.0, 1.0][k]
				l.joint_mode = Line2D.LINE_JOINT_ROUND
				if k == 1:
					l.end_cap_mode = Line2D.LINE_CAP_ROUND
					l.begin_cap_mode = Line2D.LINE_CAP_ROUND
				if k == 0:      # (the core is laid on, not added: added to itself it had a bead at every joint)
					l.material = material
				l.width_curve = thin if int(p[2]) > 0 or loose else rough[0]
				if k == 0:
					l.texture = _soft()
					l.texture_mode = Line2D.LINE_TEXTURE_STRETCH
					l.default_color = Color(col, 0.85)
				else:
					l.antialiased = true
					l.default_color = Color(1.0, 0.99, 1.0)
				add_child(l)
				lines.append([l, int(p[2]), k, p[0]])
	func _process(delta: float) -> void:
		t += delta
		var b := 0.0
		for i in beats.size():
			var q: float = beats[i]
			if t >= q:
				b = exp(-(t - q) / 0.028)
				if i > _beat:
					_beat = i
					_again()
		var after := 0.22 * exp(-t / (last * 0.5))
		for l in lines:
			var a: float = maxf(b * pow(0.45, l[1]) * (1.0 if t < last * 0.45 or l[1] == 0 else 0.35), after * (0.5 if l[1] == 0 else 0.15))
			l[0].modulate.a = a if t < last * 1.9 else 0.0
		if t > last * 1.9:
			queue_free()

	## The next stroke goes down the same way a hand's breadth off, thinner each time.
	func _again() -> void:
		var bump := PackedVector2Array()
		for i in 12:
			bump.append(Vector2(randf_range(-1, 1), randf_range(-1, 1)))
		var of := {}
		for l in lines:
			var base: PackedVector2Array = l[3]
			var n := base.size()
			var far_ := base[0].distance_to(base[n - 1]) * 0.05
			var pts: PackedVector2Array = of.get(base, PackedVector2Array())
			for i in (n if pts.is_empty() else 0):
				var x := float(i) / maxf(1.0, n - 1) * 10.0
				var w: Vector2 = bump[int(x)].lerp(bump[int(x) + 1], x - int(x)) * minf(15.0, far_) * sin(PI * clampf(float(i) / maxf(1.0, n - 1), 0.0, 1.0)) if int(l[1]) == 0 else bump[0] * 4.0
				pts.append(base[i] + w + Vector2(randf_range(-1.6, 1.6), randf_range(-1.6, 1.6)))
			of[base] = pts      # (the light and the line in it go the same way)
			l[0].points = pts if int(l[2]) == 1 else _smooth(pts)
			if int(l[1]) == 0 and not loose:
				l[0].width_curve = rough[_beat % rough.size()]
			l[0].width *= 0.86

static func stroke(layer: Node, from: Vector2, to: Vector2, o := {}) -> void:
	if not ok(layer):
		return
	var s := Stroke.new()
	s.last = float(o.get("last", 0.24))
	s.col = o.get("col", BOLT)
	s.loose = o.get("loose", false)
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
			var bow: Vector2 = (tail + b[0]) * 0.5 - Vector2(0, 0.25) * b[0].distance_to(tail) * 0.12
			Elements.wisp(self, PackedVector2Array([tail, bow, b[0]]), b[4] * 2.3, Color(col, 0.45 * k))
			Elements.wisp(self, PackedVector2Array([tail.lerp(b[0], 0.3), bow.lerp(b[0], 0.3), b[0]]), b[4] * 1.1, Color(col.lerp(Color.WHITE, 0.65), k))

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
	r.scale.y = float(o.get("flat", 1.0))      # it lies on the floor
	m.set_shader_parameter("seed", randf() * 40.0)
	var id := "hole%d" % r.get_instance_id()
	var c0 := randf() * 40.0
	var open := float(o.get("open", 0.16))
	var tw := r.create_tween()
	tw.tween_method(func(t: float) -> void:
		var k := sin(minf(1.0, t / (dur * open)) * PI * 0.5)
		var shut := clampf((t - dur * 0.58) / (dur * 0.42), 0.0, 1.0)
		k *= (1.0 - shut * shut * shut) * (1.0 + 0.22 * sin(PI * minf(1.0, shut * 2.0)))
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
		s.bits.append([randf() * TAU, from * randf_range(0.55, 1.15), randf_range(0.0, dur * 0.45), randf_range(1.0, 2.6), [Color("2c1c46"), Color("18101f"), Color("3b2f3c")][randi() % 3]])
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
			var run := PackedVector2Array()
			for i in 7:
				run.append(_at(b, maxf(0.0, u - (0.10 + 0.10 * u) * (1.0 - i / 6.0))))      # longer the faster it goes
			Elements.wisp(self, run, b[3] * 1.15 * (1.0 - 0.4 * u), Color(b[4], 0.80 * smoothstep(0.0, 0.2, u)), true)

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
	if u != null:      # it is shown once as it lands; when the count of it comes up a moment later it is there already (2027-01-01: every spell went off twice)
		var was: Dictionary = u.get_meta("had", {})
		if RoomLight.clock - float(was.get(e, -9.0)) < 0.75:
			return
		was[e] = RoomLight.clock
		u.set_meta("had", was)
		u.touched(e, pos, m)
	match e:
		"fire":
			light(layer, pos, e, 2.6 * m, 760.0, 0.75)
			fireburst(layer, pos + Vector2(way * 6, 0), 158.0 * m, 1.05, {"way": way})
			embers(layer, pos, int(34 * m), 1.0 * m, Vector2(way * 0.5, -1), 80.0)
			var n := 6 if m < 1.3 else 9
			var on := skin(u, way, n, pos)      # it catches on their own outline and climbs
			for i in n:
				flame(layer if i % 2 == 0 or u == null else behind(u), (on[i] as Vector2) + Vector2(way * randf_range(0.0, 9.0), 4.0), randf_range(30.0, 72.0) * sqrt(m) * (0.7 if i < 1 else 1.0), randf_range(0.7, 1.6), {"delay": 0.10 + 0.05 * (n - 1 - i), "turn": randf_range(-0.3, 0.3), "wind": Vector2(way * 0.16, 0), "smoke": 0.6})
			for i in 3:      # off their shoulders, behind the head
				smoke(behind(u) if u != null else layer, pos + Vector2(way * -12 + 22 * i, -60 - 14 * i), 150.0 * m, 1.6, SOOT, {"delay": 0.24 + 0.14 * i, "rise": Vector2(way * 12, -96), "thick": 0.85, "from": 2.0})
			ground(layer, e, foot, 0.42 * m, 2.4)
			var hold := Node2D.new()
			layer.add_child(hold)
			burn_light(hold, "burn%d" % hold.get_instance_id(), func() -> Vector2: return (layer as CanvasItem).get_global_transform() * pos, e, 1.1 * m, 420.0, 1.2)
			_free(hold, 1.3)
		"frost":
			light(layer, pos, e, 1.0 * m, 520.0, 0.35)
			frozen(layer, u, pos, way, m)
			chips(layer, pos + Vector2(-way * 24, 0), int(7 * m), 1.0, foot.y + 6.0, 0.8, PI if way > 0.0 else 0.0, 1.25)
			smoke(layer, pos + Vector2(0, 20), 220.0 * m, 1.3, Color(COLD, 0.14), {"rise": Vector2(way * 6, 26)})
			smoke(layer, foot + Vector2(0, -12), 250.0 * m, 1.7, COLD, {"delay": 0.2, "rise": Vector2(0, 3), "thick": 0.7})
			ground(layer, e, foot, 0.55 * m, 2.8)
		"lightning":
			light(layer, pos, e, 1.9 * m, 900.0, 0.26)
			for i in (2 if m < 1.3 else 3):      # over them and into the ground
				stroke(layer, pos + Vector2(randf_range(-16, 16), randf_range(-26, 10)), foot + Vector2(randf_range(-70, 70), randf_range(-3, 12)), {"w": 1.7, "forks": 3, "jag": 0.16, "last": 0.30, "delay": 0.04 * i})
			sparks(layer, pos, int(15 * m), foot.y + 8.0, 1.1)
			sparks(layer, foot, int(7 * m), foot.y + 8.0, 0.6)
			smoke(layer, pos + Vector2(0, -20), 130.0 * m, 1.3, Color(0.42, 0.42, 0.46, 0.6), {"delay": 0.12, "rise": Vector2(0, -50), "thick": 0.6})
			ground(layer, e, foot, 0.34 * m, 1.6)
		"water":
			splash(layer, pos, 380.0 * sqrt(m), way, CLEAR, 0.90)
			fling(layer, pos, int(26 * m), Vector2(way, -0.9), 520.0, foot.y)
			light(layer, pos, e, 0.35, 300.0, 0.3)
			_after_water(layer, pos, foot, way, m, CLEAR)
			pool(layer, u, foot + Vector2(way * 14, 2), 250.0 * sqrt(m), CLEAR, {"late": 0.22, "hold": 1.0})
			ground(layer, e, foot + Vector2(way * 26, 2), 0.62 * m, 3.6)
		"toxin":
			splash(layer, pos, 320.0 * sqrt(m), way, VENOM, 1.0)
			fling(layer, pos, int(14 * m), Vector2(way, -0.8), 400.0, foot.y, VENOM)
			smoke(layer, pos + Vector2(way * 20, 10), 250.0 * m, 1.9, FUME, {"rise": Vector2(way * 14, 6), "delay": 0.16, "from": 9.0, "thick": 0.7})
			smoke(layer, foot + Vector2(0, -14), 250.0 * m, 2.2, FUME, {"rise": Vector2(0, 1), "delay": 0.35, "thick": 0.6})
			_after_water(layer, pos, foot, way, m * 0.6, VENOM)
			pool(layer, u, foot + Vector2(way * 8, 2), 210.0 * sqrt(m), VENOM, {"late": 0.30, "hold": 1.2, "boils": 0.7})
			ground(layer, e, foot, 0.46 * m, 3.2)
		"void":
			drawn_in(layer, pos, 170.0 * m, int(46 * m), 0.62)
			hole(layer, pos, 27.0 * m, 0.95, {"open": 0.06})      # (what has come across goes on growing: it shut and opened anew)

## Places down the outline of whoever it is on the side it came from, from the shoulder to the knee (the layer's space); without a figure, round `pos`.
static func skin(u: UiUnit, way: float, n: int, pos: Vector2) -> Array:
	var out := []
	if u == null or u.bone == null:
		for i in n:
			out.append(pos + Vector2(-way * randf_range(4.0, 26.0), lerpf(-46.0, 84.0, float(i) / maxf(1.0, n - 1))))
		return out
	var P: Dictionary = u.bone.profile(way)
	var top: float = P.top
	var tall: float = float(P.foot) - top
	var o: Vector2 = u.position + u.sprite.position
	for i in n:
		var y := top + tall * lerpf(0.22, 0.80, (i + randf_range(-0.25, 0.25) + 0.25) / maxf(1.0, n - 0.5))
		var x: float = P.x[clampi(int((y - float(P.y0)) / float(P.step)), 0, (P.x as Array).size() - 1)]
		out.append(pos + Vector2(-way * 10.0, lerpf(-46.0, 84.0, float(i) / maxf(1.0, n - 1))) if is_nan(x) else o + Vector2(x, y))
	return out

## Ice takes hold of them: it stands out of their own outline in small crowds, on the side it came from, each its own size and way; holds, cracks, and falls off them.
static func frozen(layer: Node, u: UiUnit, pos: Vector2, way: float, m := 1.0, hold := 0.55, n := 6, col := Color(0.80, 0.92, 0.96)) -> void:
	var on := skin(u, way, n, pos)
	var back: Node = behind(u) if u != null else layer
	for i in range(1, n):      # (none at the head: there they were ears)
		var big := randf_range(30.0, 62.0) * sqrt(m) * (1.15 if i == int(n / 2.0) else 1.0)
		var f := float(i) / maxf(1.0, n - 1)
		var far := f < 0.55 or i % 2 == 0      # most of it grows out from behind their edge: rooted in them, its foot unseen, and never across a face
		spikes(back if far else layer, (on[i] as Vector2) + Vector2(way * (20.0 if far else 9.0), 0), big * (1.25 if far else 0.72), 4 if i % 2 == 0 else 3, {"lean": -way * lerpf(0.55, 1.75, f) + randf_range(-0.25, 0.25), "hold": hold + randf_range(-0.05, 0.08), "wide": 0.20, "rime": 0.45 if far else 0.0, "delay": 0.022 * absf(i - n / 2.0), "chips": 2, "col": col})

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
	for i in int(6 * m + 1):
		plop(layer, foot + Vector2(way * randf_range(-30, 130), randf_range(-3, 12)), randf_range(34.0, 78.0), randf_range(0.22, 0.62), kind)
	for i in int(6 * m + 1):
		drip(layer, pos + Vector2(randf_range(-26, 26), randf_range(-10, 60)), foot.y + randf_range(-2, 9), randf_range(0.55, 1.7), kind)

static func drip(layer: Node, from: Vector2, floor_y: float, delay: float, kind := CLEAR) -> void:
	if not ok(layer):
		return
	var d := Drops.of(layer, kind)
	d.fall.append([from, Vector2(randf_range(-14, 14), randf_range(0, 40)), floor_y, delay, randf_range(1.1, 2.3)])

## Thrown off: many drops at once, the way it went and up, that fall on the floor round about.
static func fling(layer: Node, pos: Vector2, n: int, way: Vector2, hard: float, floor_y: float, kind := CLEAR, spread := 0.9, delay := 0.0) -> void:
	if not ok(layer):
		return
	var d := Drops.of(layer, kind)
	for i in Gfx.particles(n):
		var big := pow(randf(), 2.0)
		d.fall.append([pos + Vector2(randf_range(-16, 16), randf_range(-26, 30)), way.rotated(randf_range(-spread, spread)) * randf_range(0.25, 1.0) * hard, floor_y + randf_range(-5, 12), delay + randf() * 0.05, lerpf(0.9, 3.2, big)])

## It lies on the floor about someone's feet: runs out, stands there, draws in and is gone. Drawn behind the figure, so that he stands in it. o: hold, late, boils.
static func pool(layer: Node, u: UiUnit, foot: Vector2, wide: float, kind := CLEAR, o := {}) -> void:
	if not ok(layer):
		return
	var hold := float(o.get("hold", 1.6))
	var late := float(o.get("late", 0.0))
	var on: Node = behind(u, late + hold + 2.0) if u != null and is_instance_valid(u) else layer
	var box := Vector2(wide, wide * 0.19)
	var r := quad(on, POOL, foot + Vector2(0, 1), box, Vector2(0.5, 0.5))
	var m: ShaderMaterial = r.material
	var thick: bool = kind.milk.a > 0.3
	m.set_shader_parameter("box", box)
	m.set_shader_parameter("seed", randf() * 30.0)
	m.set_shader_parameter("milk", Color(kind.milk.r * 0.88, kind.milk.g * 0.88, kind.milk.b * 0.88, 0.94) if thick else Color(0.42, 0.56, 0.58, 0.34))
	m.set_shader_parameter("ink_", kind.get("ink_", Vector4(0.05, 0.13, 0.14, 0.8)))
	m.set_shader_parameter("boils", float(o.get("boils", 0.0)))
	m.set_shader_parameter("grow", 0.0)
	var t0 := randf() * 20.0
	var all := 0.5 + hold + 0.8
	var tw := r.create_tween()
	tw.tween_interval(late)
	tw.tween_method(func(t: float) -> void:
		var g := 1.0 - pow(1.0 - minf(1.0, t / 0.5), 2.4)
		var go := smoothstep(0.5 + hold, all, t)
		m.set_shader_parameter("grow", g * (1.0 - 0.45 * go))
		m.set_shader_parameter("fade", 1.0 - go * go)
		m.set_shader_parameter("now", t0 + t), 0.0, all, all)
	tw.tween_callback(r.queue_free)

## It strikes the floor: a low broken ring that runs out over the stones and a few drops thrown up from it.
static func plop(layer: Node, at: Vector2, wide: float, delay := 0.0, kind := CLEAR) -> void:
	if not ok(layer):
		return
	Drops.of(layer, kind).rings.append([at, wide, -delay, randf() * TAU, false])

## Everything small and wet of one effect: what falls, what it throws up, the rings it leaves on the floor. Drawn, in the room's light: a splash's picture at a tenth of its size was white grit.
class Drops extends Node2D:
	var fall: Array = []      # [place, speed, floor, wait, size]
	var rings: Array = []     # [place, width, age, phase, thrown]
	var col := Color.WHITE
	var ink := Color.BLACK
	var idle := 0.0
	var kind: Dictionary = {}
	static func of(layer: Node, k: Dictionary) -> Drops:
		for c in layer.get_children():
			if c is Drops and (c as Drops).kind == k and not c.is_queued_for_deletion():
				(c as Drops).idle = 0.0
				return c
		var d := Drops.new()
		d.kind = k
		var m: Color = k.milk
		var thick := clampf(m.a * 2.2, 0.0, 1.0)
		d.col = Color(m.r, m.g, m.b, 0.97) if thick > 0.5 else Color(m.r * 0.78, m.g * 0.86, m.b * 0.88, 0.55)
		var i: Vector4 = k.get("ink_", Vector4(0.05, 0.13, 0.14, 0.8))
		d.ink = Color(i.x, i.y, i.z, lerpf(0.55, 0.9, thick))
		d.material = RoomLight.material(preload("res://shaders/fx_lit.gdshader"))
		layer.add_child(d)
		return d
	func _process(delta: float) -> void:
		for f in fall:
			f[3] = float(f[3]) - delta
			if float(f[3]) <= 0.0:
				f[1] = (f[1] as Vector2) + Vector2(0, 1250.0) * delta
				f[0] = (f[0] as Vector2) + (f[1] as Vector2) * delta
				if f[0].y >= float(f[2]) and f[1].y > 0.0:
					if float(f[4]) > 1.2:
						rings.append([Vector2(f[0].x, f[2]), float(f[4]) * 8.5, 0.0, randf() * TAU, false])
					f[2] = -1e9
		fall = fall.filter(func(f): return float(f[2]) > -1e8)
		for r in rings:
			r[2] = float(r[2]) + delta
			if float(r[2]) >= 0.0 and not bool(r[4]):
				r[4] = true
				var w := float(r[1])
				for i in (clampi(int(w / 9.0), 0, 8) if w > 24.0 else 0):
					var s := randf_range(-1.0, 1.0)
					fall.append([(r[0] as Vector2) + Vector2(s * w * 0.18, -1.0), Vector2(s * w * 1.5, -randf_range(1.6, 4.4) * w - 30.0), r[0].y + s * 3.0, 0.0, randf_range(0.7, 1.15) * (1.0 if w < 60.0 else 1.5)])
		rings = rings.filter(func(r): return float(r[2]) < 0.62)
		idle = idle + delta if fall.is_empty() and rings.is_empty() else 0.0
		if idle > 0.3:
			queue_free()
		queue_redraw()
	func _draw() -> void:
		for r in rings:
			var u := float(r[2]) / 0.6
			if u < 0.0:
				continue
			var k := (1.0 - u) * smoothstep(0.0, 0.06, u)
			var w := float(r[1]) * 0.5 * (0.30 + 0.85 * sqrt(u))
			for q in (2 if w > 14.0 else 1):      # broken: it runs out farther here than there
				var ww := w * (1.0 - 0.42 * q)
				for s in 3:
					var a0 := float(r[3]) + TAU * s / 3.0 + 0.9 * q
					var run := PackedVector2Array()
					for i in 9:
						var a := a0 + (0.95 + 0.5 * sin(float(r[3]) * 3.0 + s)) * i / 8.0
						var wob := 1.0 + 0.09 * sin(a * 5.0 + float(r[3]))
						run.append((r[0] as Vector2) + Vector2(cos(a) * ww * wob, sin(a) * ww * wob * 0.24))
					var th := clampf(float(r[1]) * 0.035, 0.9, 2.6) * (1.0 - 0.5 * u)
					draw_polyline(run, Color(ink, ink.a * k * 0.9), th + 1.5, true)
					draw_polyline(run, Color(col.lightened(0.12), col.a * k * 0.8), th, true)
		for f in fall:
			if float(f[3]) > 0.0:
				continue
			var v: Vector2 = f[1]
			var s := float(f[4])
			var tail := (v * 0.020).limit_length(s * 6.0)
			var p: Vector2 = f[0]
			var nose := tail.normalized() * s * 0.9
			if s > 1.5:      # (a line round the smallest made a string of beads of them)
				Elements.wisp(self, PackedVector2Array([p - tail * 1.3, p - tail * 0.5, p, p + nose * 1.5]), s * 1.8 + 1.1, Color(ink, ink.a * 0.55), true)
			Elements.wisp(self, PackedVector2Array([p - tail * 1.2, p - tail * 0.45, p, p + nose]), s * 1.8, col, true)
			if s > 2.2:      # (a glint high on its shoulder; a disc in the middle made an eye of each drop)
				draw_line(p + Vector2(-0.52, -0.30) * s, p + Vector2(-0.10, -0.62) * s, Color(1.1, 1.1, 1.1, 0.7 * col.a), 0.8, true)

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
	m.set_shader_parameter("gain", 2.0)
	m.set_shader_parameter("crisp", 0.6)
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
		var big := lerpf(0.55, 1.0, smoothstep(0.0, 0.35, u))
		r.scale = Vector2(big * 0.66, maxf(big * 0.50, minf(lerpf(0.45, 1.12, smoothstep(0.0, 0.4, u)), come)))      # (shorter than that it was a sliver standing across its own way)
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
	var w := ln * randf_range(0.07, 0.16)
	var turn := randf() * TAU
	var r := ice(layer, from, Vector2(ln, ln) * 2.3, Vector2(ln, ln) * 1.15, [[0, 0, ln, w, 0.0, 0.0, turn, 1.0]])
	var m: ShaderMaterial = r.material
	var tip_ := randf_range(-0.38, 0.38)      # no two lie alike in the air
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
		var a := d.angle() + PI / 2.0 + tip_ * (1.0 - x)      # (length runs up)
		r.position = p - r.pivot_offset
		var k := smoothstep(0.0, 0.25, u)
		set_ice(m, [[-sin(a) * ln * 0.5, -cos(a) * ln * 0.5, ln * (0.4 + 0.6 * k), w, a, 0.12, turn + u * 5.0, 1.0]]), 0.0, 1.0, dur)
	tw.tween_interval(randf_range(0.10, 0.34))      # (it stands in him for a moment)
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
		"void+water":      # Drown: a weight of black water comes down on them, closes over them, and is drawn together at their feet and away through a hole in the floor
			var tall_ := clampf(foot.y - (u.crown_point().y if u != null else foot.y - 250.0), 170.0, 420.0) / 198.0
			var r := quad(layer, WATER, foot + Vector2(0, 6), Vector2(300, 400) * tall_, Vector2(0.5, 0.889), true)
			var m_: ShaderMaterial = r.material
			sheet(m_, "drown")
			_wet(m_, BLACK)
			m_.set_shader_parameter("bend", 14.0)
			var tw := r.create_tween()
			tw.tween_method(func(f: float) -> void:
				m_.set_shader_parameter("frame", f)
				m_.set_shader_parameter("fade", smoothstep(0.5, 2.0, f) * (1.0 - smoothstep(27.0, 29.5, f))), 1.0, 29.5, 1.08)
			tw.tween_callback(r.queue_free)
			if u != null and is_instance_valid(u):      # the floor opens as it comes down, and it goes in there
				hole(behind(u), foot + Vector2(0, 2), 86.0, 1.75, {"flat": 0.24, "open": 0.14})
			await wait(layer, 0.24)
			mark.call("water", 1.6)
			light(layer, pos, "void", -0.5, 460.0, 0.9, true)
			ground(layer, "water", foot, 0.95, 3.4)
			await wait(layer, 0.44)
			drawn_in(layer, foot + Vector2(0, -10), 190.0, 34, 0.7)
			for p in skin(u, way, 4, pos) + skin(u, -way, 3, pos):
				drip(layer, p, foot.y + randf_range(-2, 8), randf_range(0.1, 0.9), BLACK)
		"fire+frost":      # Thermal Shock: ice seizes them; the heat gets into it and it cracks; it flies off them, and what is left of it is steam
			frozen(layer, u, pos, way, 1.25, 0.10, 7)
			frozen(layer, u, pos, -way, 1.0, 0.10, 5)
			mark.call("frost", 1.5)
			light(layer, pos, "frost", 1.0, 480.0, 0.2)
			await wait(layer, 0.24)
			for i in 3:      # cracks, lit from inside
				stroke(layer, pos + Vector2(randf_range(-12, 12), 20 - 20 * i), pos + Vector2(way * [-58.0, 52.0, -30.0][i], [-96.0, -50.0, 96.0][i]), {"w": 3.0, "jag": 0.13, "forks": 6, "last": 0.20, "col": Color("ff7a2c"), "loose": true})
			light(layer, pos, "fire", 1.6, 520.0, 0.3)
			await wait(layer, 0.11)
			light(layer, pos, "fire", 2.4, 760.0, 0.5)
			mark.call("fire", 1.1)
			chips(layer, pos + Vector2(0, -20), 13, 1.35, foot.y + 6.0, 1.45, -PI / 2, 2.3)
			embers(layer, pos, 18, 1.0)
			for i in 9:      # it goes off white all round them
				var a := TAU * i / 9.0 + randf() * 0.4
				smoke(layer if i % 3 == 0 else (behind(u) if u != null else layer), pos + Vector2(cos(a) * 44.0, sin(a) * 74.0), randf_range(150.0, 220.0), randf_range(0.9, 1.4), STEAM, {"from": 2.0, "delay": 0.03 * (i % 4), "rise": Vector2(cos(a) * 90.0, sin(a) * 30.0 - 90.0), "thick": 0.72})
			_steam(layer, u, pos, way, 0.30, 0.9)
			ground(layer, "fire", foot, 0.4, 2.0)
		"fire+lightning":      # Plasma: the fire goes up, and what was in the air runs out of them through it
			light(layer, pos, "lightning", 2.4, 1100.0, 0.4)
			fireburst(layer, pos, 205.0, 0.95, {"way": way})
			mark.call("fire", 1.3)
			embers(layer, pos, 40, 1.3, Vector2(0, -1), 180.0)
			for k in 4:
				for i in 3:      # from wherever on them it finds a way out, and never twice from the same place
					var side := way if (i + k) % 2 == 0 else -way
					var on := skin(u, side, 6, pos)
					var at: Vector2 = on[(i * 2 + k) % 6]
					stroke(layer, at + Vector2(side * 14.0, 0), at + Vector2(-side * randf_range(80, 190), randf_range(-120, 60)), {"w": randf_range(2.0, 3.4), "delay": randf() * 0.06, "forks": 5, "jag": 0.15, "last": 0.13, "loose": true})
				var to_ := skin(u, -way, 6, pos)
				stroke(layer, skin(u, way, 6, pos)[k], to_[5 - k], {"w": 2.8, "forks": 6, "jag": 0.15, "last": 0.13, "delay": 0.03})      # and right through, from one side to the other
				sparks(layer, pos + Vector2(randf_range(-40, 40), randf_range(-70, 60)), 8, foot.y + 8.0, 1.2)
				light(layer, pos, "lightning", 1.6, 800.0, 0.10)
				await wait(layer, 0.10)
			mark.call("lightning", 1.5)
			for i in 3:
				smoke(behind(u) if u != null else layer, pos + Vector2(-26 + 26 * i, -60), 180.0, 1.5, SOOT, {"delay": 0.08 * i, "rise": Vector2(way * 12, -96), "from": 2.0, "thick": 0.8})
			ground(layer, "fire", foot, 0.7, 2.6)
		"fire+water":      # Scald: what has soaked them boils off them all at once
			mark.call("fire", 0.8)      # he is hot: it glows through the first of the steam
			burst_off(layer, u, pos, foot, way, CLEAR, 1.0)
			light(layer, pos, "fire", 2.4, 620.0, 0.5)
			embers(layer, pos, 16, 0.7)
			var behind_: Node = behind(u) if u != null else layer
			for i in 10:      # rolling out from behind them and from under their arms, and up
				var a := TAU * i / 10.0 + randf() * 0.4
				smoke(behind_ if i % 4 != 0 else layer, pos + Vector2(cos(a) * 42.0, 52.0 + sin(a) * 52.0), randf_range(150.0, 230.0), randf_range(1.0, 1.6), STEAM, {"from": 1.0, "delay": 0.05 + 0.035 * (i % 5), "rise": Vector2(cos(a) * 74.0, -randf_range(70.0, 150.0)), "thick": 0.80})
			smoke(layer, foot + Vector2(0, -6), 300.0, 1.4, STEAM, {"delay": 0.10, "rise": Vector2(0, -6), "thick": 0.6, "flat": 0.5})
			await wait(layer, 0.36)
			mark.call("scald", 1.3)
			_steam(layer, u, pos, way, 0.10, 0.8)
			_steam(layer, u, pos, -way, 0.45, 0.7)
		"fire+toxin":      # Combust: the fumes hang about them, catch at one edge, and the fire runs through them to the other
			for i in 5:      # a bank of them, thick enough to see, each with its own shape
				smoke(layer if i % 2 == 0 else (behind(u) if u != null else layer), pos + Vector2(way * (-96 + 48 * i), 56 - 30 * i + randf_range(-14, 14)), randf_range(110.0, 170.0), 0.72, Color(0.25, 0.28, 0.13, 0.92), {"from": 1.0 + 1.5 * (i % 3), "thick": 1.5, "rise": Vector2(way * 20, -24)})
			await wait(layer, 0.26)
			light(layer, pos, "fire", 4.0, 1150.0, 0.9)
			for i in 4:
				fireburst(layer, pos + Vector2(way * [-88.0, -30.0, 34.0, 84.0][i], [34.0, 2.0, -34.0, -74.0][i]), [110.0, 190.0, 210.0, 130.0][i], [0.6, 0.85, 0.95, 0.9][i], {"way": way, "delay": [0.0, 0.05, 0.11, 0.19][i]})
			embers(layer, pos, 60, 1.5, Vector2(0, -1), 120.0)
			mark.call("fire", 1.8)
			var at_ := skin(u, way, 5, pos)
			for i in range(1, 4):      # (none on a face)
				for k in 2:
					flame(layer, (at_[i] as Vector2) + Vector2(way * randf_range(8.0, 24.0), randf_range(-8, 8)), randf_range(30, 78), randf_range(0.55, 1.5), {"delay": 0.34 + 0.05 * i + 0.1 * k, "turn": randf_range(-0.25, 0.25), "wind": Vector2(way * 0.12, 0)})
			for i in 3:      # foul smoke, over their heads and away
				smoke(behind(u) if u != null else layer, pos + Vector2(way * (-10 + 34 * i), -78 - 16 * i), randf_range(150.0, 200.0), randf_range(1.5, 1.9), Color(0.16, 0.16, 0.11, 0.85), {"delay": 0.34 + 0.10 * i, "from": 2.0, "rise": Vector2(way * 20, -96), "thick": 0.7})
			ground(layer, "fire", foot, 0.85, 3.0)
		"fire+void":      # Hollow Flame: a fire that takes light: black, with one violet line to every tongue
			mark.call("void", 1.5)
			light(layer, pos, "void", -0.8, 520.0, 1.2, true)
			var back_: Node = behind(u) if u != null else layer
			for i in 9:      # the most of it stands up behind them, and is taller than they are
				flame(back_ if i % 3 != 0 else layer, foot + Vector2(-76 + 19 * i, -4 + randf_range(-6, 6)), (randf_range(150, 250) if i % 3 != 0 else randf_range(60, 110)) * (1.0 - 0.07 * absf(i - 4)), randf_range(1.0, 1.4), {"hue": 1.0, "delay": 0.03 * absf(i - 4), "smoke": 0.3, "torn": false, "turn": randf_range(-0.12, 0.12)})
			var on_ := skin(u, way, 4, pos)
			for i in range(1, 4):      # (none on a face)
				flame(layer, on_[i], randf_range(46, 84), randf_range(0.8, 1.1), {"hue": 1.0, "delay": 0.14 + 0.06 * (3 - i), "torn": false, "smoke": 0.3, "turn": randf_range(-0.3, 0.3)})
			drawn_in(layer, pos, 190.0, 26, 0.9)
			await wait(layer, 0.8)
			smoke(layer, pos + Vector2(0, -40), 200.0, 1.2, Color(0.10, 0.07, 0.14, 0.7), {"rise": Vector2(0, -60), "from": 4.0, "thick": 0.7})
		"frost+lightning":      # Lockdown: ice takes their feet, strokes come down round them
			if u != null:      # round them: behind the heels and before the toes
				spikes(behind(u), foot + Vector2(0, -6), 84.0, 6, {"hold": 0.85, "wide": 0.60})
			spikes(layer, foot + Vector2(-34, 8), 44.0, 5, {"hold": 0.80, "wide": 0.55, "delay": 0.04})
			spikes(layer, foot + Vector2(38, 8), 50.0, 5, {"hold": 0.86, "wide": 0.55, "delay": 0.07})
			ground(layer, "frost", foot, 0.9, 2.8)
			mark.call("frost", 1.0)
			await wait(layer, 0.12)
			light(layer, pos, "lightning", 3.0, 1000.0, 0.5)
			for i in 5:
				stroke(layer, Vector2(pos.x - 84 + 42 * i + randf_range(-10, 10), pos.y - 260), Vector2(pos.x - 76 + 38 * i, foot.y + absf(i - 2) * -4 + 6), {"w": 2.4, "jag": 0.085, "forks": 4, "last": 0.30, "delay": 0.07 * ((i * 2) % 5)})
				sparks(layer, Vector2(pos.x - 76 + 38 * i, foot.y), 8, foot.y + 8.0, 0.6)
			await wait(layer, 0.4)
			mark.call("lightning", 1.0)
			await wait(layer, 0.52)      # the last one breaks the ice
			if ok(layer):
				light(layer, foot, "lightning", 2.2, 700.0, 0.2)
				stroke(layer, Vector2(pos.x + randf_range(-60, 60), pos.y - 250), foot + Vector2(randf_range(-14, 14), 4), {"w": 2.8, "jag": 0.10, "forks": 7, "last": 0.16})
		"frost+water":      # Freeze: the water on them turns as it falls
			mark.call("water", 1.3)
			burst_off(layer, u, pos, foot, way, CLEAR, 0.8, 0.24)      # it stops in the air where it was: ice
			ground(layer, "water", foot, 0.9, 0.6)
			await wait(layer, 0.20)
			mark.call("frost", 1.8)
			light(layer, pos, "frost", 1.3, 600.0, 0.5)
			frozen(layer, u, pos, way, 1.45, 0.80, 7)      # what was running down them stands out of them, and what ran along the floor stands up about their feet
			frozen(layer, u, pos, -way, 1.25, 0.80, 6)
			if u != null and is_instance_valid(u):
				spikes(behind(u), foot + Vector2(0, -2), 128.0, 6, {"hold": 0.66, "wide": 0.55})
			spikes(layer, foot + Vector2(-64, 8), 46.0, 5, {"hold": 0.72, "delay": 0.05, "wide": 0.5, "rime": 0.3})
			spikes(layer, foot + Vector2(62, 8), 52.0, 5, {"hold": 0.76, "delay": 0.08, "wide": 0.5, "rime": 0.3})
			ground(layer, "frost", foot, 1.05, 3.0)
			smoke(layer, foot + Vector2(0, -20), 360.0, 2.0, COLD, {"rise": Vector2(0, 2)})
		"frost+toxin":      # Cryo-rot: foul ice
			var foul := Color(0.37, 0.40, 0.15)
			frozen(layer, u, pos, way, 1.05, 0.80, 6, foul)
			frozen(layer, u, pos, -way, 0.85, 0.85, 4, foul.lerp(Color(0.55, 0.62, 0.52), 0.4))
			mark.call("foul", 1.5)
			smoke(layer, foot + Vector2(0, -14), 300.0, 2.0, FUME.lerp(COLD, 0.5), {"delay": 0.15, "rise": Vector2(0, 2), "thick": 0.7, "flat": 0.6})
			ground(layer, "frost", foot, 0.8, 2.8)
			for p in skin(u, way, 5, pos):      # it weeps
				drip(layer, p, foot.y + randf_range(0, 8), randf_range(0.35, 1.0), VENOM)
				drip(layer, p + Vector2(way * 12, 10), foot.y + randf_range(0, 8), randf_range(0.9, 1.9), VENOM)
		"frost+void":      # Absolute Zero: all warmth goes into one point; nothing; then the ice stands
			drawn_in(layer, pos, 230.0, 70, 0.5)
			hole(layer, pos, 20.0, 0.46)
			mark.call("void", 1.4)
			await wait(layer, 0.46)
			light(layer, pos, "frost", 1.5, 800.0, 0.3)
			mark.call("frost", 2.2)
			frozen(layer, u, pos, way, 1.05, 0.80, 5)
			frozen(layer, u, pos, -way, 0.95, 0.80, 4)
			chips(layer, pos, 12, 1.0, foot.y + 6.0)
			smoke(layer, pos, 380.0, 1.8, COLD, {"rise": Vector2(0, 16)})
			ground(layer, "frost", foot, 1.1, 3.0)
		"lightning+water":      # Electrocute: what ran off them lies about their feet; the charge runs over it and up into them
			pool(layer, u, foot + Vector2(0, 3), 400.0, CLEAR, {"hold": 1.5})
			ground(layer, "water", foot, 1.0, 3.2)
			mark.call("water", 1.2)
			burst_off(layer, u, pos, foot, way, CLEAR, 0.45)
			await wait(layer, 0.24)
			light(layer, pos, "lightning", 2.4, 1000.0, 0.5)
			mark.call("lightning", 1.8)
			for i in 8:      # over the water, from its edge in to the feet
				var a := TAU * i / 8.0 + randf() * 0.5
				stroke(layer, foot + Vector2(cos(a) * 165.0, sin(a) * 22.0 - 2.0), foot + Vector2(cos(a) * 22.0, sin(a) * 5.0 - 4.0), {"w": 1.5, "forks": 3, "jag": 0.10, "last": 0.34, "delay": 0.04 * (i % 5)})
			for i in 5:
				stroke(layer, foot + Vector2(randf_range(-26, 26), 0), pos + Vector2(randf_range(-24, 24), randf_range(-70, 10)), {"w": 2.0, "forks": 4, "jag": 0.13, "delay": 0.05 + 0.06 * i, "last": 0.26, "loose": true})
			sparks(layer, foot + Vector2(-50, -4), 12, foot.y + 8.0, 0.9)
			sparks(layer, foot + Vector2(54, -2), 12, foot.y + 8.0, 0.9)
			_steam(layer, u, pos, way, 0.45, 0.8)
			_steam(layer, u, pos, -way, 0.52, 0.8)
			smoke(layer, foot + Vector2(0, -8), 320.0, 1.6, STEAM, {"delay": 0.4, "rise": Vector2(0, -22), "flat": 0.5, "thick": 0.45})
		"lightning+toxin":      # Neurotoxin: it is in them, and it jerks them about
			for i in 4:
				smoke(layer if i % 2 == 0 else (behind(u) if u != null else layer), pos + Vector2(-36 + 24 * i, 30 - 24 * i), 170.0, 1.4, FUME, {"from": 2.0, "thick": 0.8, "delay": 0.05 * i, "rise": Vector2(0, -26)})
			mark.call("toxin", 1.4)
			for k in 4:
				if not ok(layer):
					return
				mark.call("lightning", 1.5)
				light(layer, pos, "lightning", 1.5, 560.0, 0.12)
				if u != null and is_instance_valid(u) and u.mp != null:
					u.mp.play_hit(k % 2 == 0, 1.0)
				for i in 3:
					var at := skin(u, way if i % 2 == 0 else -way, 6, pos)      # along them, in and out of their own edge
					var a := randi() % 4
					stroke(layer, at[a], at[a + 2], {"w": 1.5, "jag": 0.11, "forks": 2, "delay": 0.02 * i, "last": 0.12, "loose": true})
				await wait(layer, 0.15)
			await wait(layer, 0.25)
			mark.call("toxin", 1.3)
		"lightning+void":      # Discharge: drawn in, then let go
			drawn_in(layer, pos, 200.0, 60, 0.44)
			hole(layer, pos, 22.0, 0.40)
			await wait(layer, 0.36)
			light(layer, pos, "lightning", 4.4, 1300.0, 0.45)
			mark.call("lightning", 2.0)
			sparks(layer, pos, 22, foot.y + 8.0, 1.5)
			for k in 3:      # three waves of it, each its own way
				var a0 := randf() * TAU
				for i in int([8, 5, 4][k]):
					var a: float = a0 + TAU * i / float([8, 5, 4][k]) + randf() * 0.5
					stroke(layer, pos + Vector2(cos(a), sin(a)) * randf_range(0, 22), pos + Vector2(cos(a), sin(a) * 0.85) * randf_range(150, 290) * (1.0 - 0.14 * k), {"w": 3.2 - 0.6 * k, "forks": 5, "jag": 0.12, "delay": 0.015 * i, "last": 0.15, "loose": true})
				if k < 2:
					await wait(layer, 0.11)
			ground(layer, "lightning", foot, 0.5, 1.8)
		"toxin+water":      # Toxic Pool: it comes down off them, runs together on the floor, and boils there
			mark.call("toxin", 1.6)
			burst_off(layer, u, pos, foot, way, VENOM, 0.8)
			for side in [way, -way]:      # it pours off them wherever they have an edge
				for p in skin(u, side, 6, pos):
					for k in 4:
						drip(layer, p + Vector2(side * randf_range(2, 16), randf_range(-6, 6)), foot.y + randf_range(-4, 10), 0.03 + 0.07 * k + randf() * 0.05, VENOM)
			_after_water(layer, pos, foot, way, 1.0, VENOM)
			pool(layer, u, foot + Vector2(0, 4), 470.0, VENOM, {"late": 0.26, "hold": 2.4, "boils": 1.3})
			for i in 9:
				plop(layer, foot + Vector2(randf_range(-130, 130), randf_range(-10, 14)), randf_range(22, 40), 0.55 + 0.13 * i, VENOM)
			smoke(layer, foot + Vector2(0, -12), 340.0, 2.4, FUME, {"delay": 0.4, "rise": Vector2(0, -6), "flat": 0.55, "thick": 0.7})
		"toxin+void":      # Blight: the dark goes into them, and what it leaves rots: their colour goes, rags of it peel and fall, and a low fume comes off them
			hole(layer, pos, 22.0, 0.62)
			drawn_in(layer, pos, 150.0, 30, 0.5)
			mark.call("void", 1.5)
			await wait(layer, 0.34)
			mark.call("blight", 1.6)
			for side in [way, -way]:      # a low foul breath off them, and crumbs of what they were
				var at := skin(u, side, 6, pos)
				for i in 6:
					smoke(behind(u) if u != null else layer, at[i], randf_range(110.0, 160.0), randf_range(1.4, 2.0), Color(0.11, 0.115, 0.075, 0.74) if i % 2 == 0 else Color(0.27, 0.29, 0.13, 0.5), {"delay": 0.07 * i, "from": 1.0, "rise": Vector2(-side * randf_range(10, 26), randf_range(-40, 6)), "thick": 0.9})
				for i in 3:
					chips(layer, at[1 + i * 2], 2, 0.22, foot.y + 6.0, 0.42, PI if side > 0.0 else 0.0, 0.8, Color(0.13, 0.12, 0.08))
			ground(layer, "toxin", foot, 0.8, 3.0)
		_:
			hit(layer, pos, key.get_slice("+", 0), 1.4)
			hit(layer, pos, key.get_slice("+", 1), 1.4)

## Steam off whoever is hot and wet: it goes up in threads from where it lies on them, thickens, and is gone.
static func _steam(layer: Node, u: UiUnit, pos: Vector2, way: float, late := 0.0, k := 1.0) -> void:
	var at := skin(u, way, 5, pos)
	for i in 5:
		smoke(layer, (at[i] as Vector2) + Vector2(way * -8.0, -8), randf_range(105.0, 165.0) * k, randf_range(0.95, 1.35), STEAM, {"delay": late + 0.045 * i, "from": 1.0, "rise": Vector2(way * randf_range(8, 30), -randf_range(95.0, 150.0)), "thick": 0.62})

## A ward for a friend (2026-12-31). It must not touch him: whatever strikes a man, climbs him or stands about his feet reads as harm done to him (a grader, twice). So it goes round him, an arm's
## length off, one and a half times, behind him and before him, rises and is gone, and its light lies on him meanwhile. `back` lies behind the figure, `layer` before it; dir: the side it comes from.
static func embrace(layer: Node, back: Node, feet_: Vector2, e: String, wide := 78.0, tall := 150.0, dir := -1.0) -> void:
	if not ok(layer) or not ok(back):
		return
	var way := 1.0 if dir < 0.0 else -1.0
	var a0 := PI if dir < 0.0 else 0.0
	var dur := 1.25
	var R := wide * 1.42
	light(layer, feet_ + Vector2(0, -tall * 0.6), e, {"fire": 1.7, "lightning": 1.6, "void": -0.6}.get(e, 0.5), 380.0, dur + 0.3, true)
	# where a thing of the ring is at the moment u (0 to 1); lag: how far round behind the first
	var at := func(u: float, lag: float, h: float) -> Array:
		var a := a0 + way * (TAU * 1.5 * (u * (1.6 - 0.6 * u)) - lag)
		var r := R * (0.80 + 0.20 * smoothstep(0.0, 0.2, u))
		return [feet_ + Vector2(cos(a) * r, sin(a) * r * 0.20 - tall * (h + 0.24 + 0.26 * smoothstep(0.62, 1.0, u))), sin(a) < 0.0, a]
	if e == "frost":      # nine splinters standing in the air round him, great and small
		for i in 9:
			var ln: float = tall * [0.44, 0.22, 0.34, 0.46, 0.26, 0.38, 0.20, 0.42, 0.30][i]
			var two := []
			for on in [back, layer]:
				var r := ice(on, feet_, Vector2(ln, ln) * 1.5, Vector2(ln * 0.75, ln * 1.1), [[0, 0, ln, ln * 0.13, 0.0, 0.10, float(i), 1.0]], 0.35)
				r.visible = false
				two.append(r)
			var step := func(u: float) -> void:
				var v := clampf((u - 0.014 * i) / (1.0 - 0.014 * i), 0.0, 1.0)
				var q: Array = at.call(v, TAU * i / 9.0 * smoothstep(0.0, 0.25, v), 0.32 + 0.05 * (i % 3))
				for k in 2:
					var r = two[k]
					if not is_instance_valid(r):
						continue
					r.visible = u > 0.014 * i and (k == 0) == bool(q[1])
					r.position = q[0] - r.pivot_offset
					r.rotation = 0.16 * cos(q[2])
					r.scale = Vector2.ONE * smoothstep(0.0, 0.12, v) * (1.0 - 0.94 * smoothstep(0.78, 1.0, v))
					r.modulate.a = 1.0 - smoothstep(0.95, 1.0, v)
			var tw := layer.create_tween()
			tw.tween_method(step, 0.02, 1.0, dur)
			tw.tween_callback(func(): for r in two: if is_instance_valid(r): r.queue_free())
	if e != "frost":      # a band of it, unbroken, that runs round him; at the end it draws in to him and sinks away
		var box := Vector2(R * 2.0 + 60.0, R * 0.44 + (130.0 if e != "fire" else 190.0))
		var halves := []
		for front in [-1.0, 1.0]:
			var r := quad(back if front < 0.0 else layer, BAND, feet_, box, Vector2(0.5, 0.5))
			var m: ShaderMaterial = r.material
			m.set_shader_parameter("kind", {"water": 0, "toxin": 1, "void": 2, "fire": 3, "lightning": 4}[e])
			m.set_shader_parameter("front", front)
			m.set_shader_parameter("room", box)
			m.set_shader_parameter("from", a0)
			m.set_shader_parameter("way", way)
			m.set_shader_parameter("reach", 0.0)      # (nothing of it before its first step: it stood whole at his feet for one frame)
			m.set_shader_parameter("fade", 0.0)
			m.set_shader_parameter("thick", {"water": 9.0, "toxin": 8.0, "void": 8.5, "fire": 5.0, "lightning": 8.0}[e])
			halves.append(r)
		var t0 := randf() * 9.0
		var step := func(u: float) -> void:
			for r in halves:
				if not is_instance_valid(r):
					continue
				var m: ShaderMaterial = r.material
				var in_ := smoothstep(0.76, 1.0, u)
				m.set_shader_parameter("now", t0 + u * dur)
				m.set_shader_parameter("reach", 0.10 + smoothstep(-0.10, 0.40, u) * (1.14 if e in ["water", "toxin"] else 1.02))
				m.set_shader_parameter("ab", Vector2(R, R * 0.21) * (1.0 - 0.42 * in_))
				m.set_shader_parameter("fade", (0.30 + 0.70 * smoothstep(0.0, 0.20, u)) * (1.0 - smoothstep(0.66, 1.0, u)))      # a thread drawn out of the handful that swells to its full height; at the end it is used up
				r.position = feet_ - Vector2(0, tall * (0.72 + 0.10 * smoothstep(0.35, 1.0, u))) - r.pivot_offset
		step.call(0.0)      # (its first piece is there in the frame it is made)
		var tw := layer.create_tween()
		tw.tween_method(step, 0.0, 1.0, dur + 0.15)
		tw.tween_callback(func(): for r in halves: if is_instance_valid(r): r.queue_free())
		if e in ["water", "toxin"]:
			for i in 7:
				var a := a0 + way * TAU * (i + 0.5) / 7.0
				drip(back if sin(a) < 0.0 else layer, feet_ + Vector2(cos(a) * R, sin(a) * R * 0.20 - tall * 0.70), feet_.y + sin(a) * R * 0.20, 0.25 + 0.11 * i, CLEAR if e == "water" else VENOM)
		if e in ["fire", "lightning"]:      # and it throws sparks, a few at a time
			for i in 8:
				await wait(layer, dur / 9.0)
				if not ok(layer) or not ok(back):
					return
				var a := a0 + way * TAU * randf() * minf(1.0, smoothstep(0.0, 0.40, i / 8.0))
				var q := feet_ + Vector2(cos(a) * R, sin(a) * R * 0.21 - tall * 0.76)
				if e == "fire":
					embers(layer, q, 3, 0.25, Vector2(0, -1), 40.0)
				elif i < 7:
					sparks(layer, q, 3, feet_.y + sin(a) * R * 0.21, 0.35)
		return
	for i in 8:      # the cold that goes with the splinters
		if not ok(layer) or not ok(back):
			return
		var q: Array = at.call(i / 7.0, 0.2, 0.30)
		smoke(back if q[1] else layer, q[0], 84.0, 0.8, Color(COLD, 0.26), {"from": 5.0, "rise": Vector2(0, 8)})
		await wait(layer, dur / 8.0)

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
			var r := quad(layer, WATER, at + Vector2(0, 8), Vector2.ONE * 320.0 * tall / 222.0, Vector2(0.5, 0.918), true)      # thrown up out of the floor in one sheet, hangs, tears, and comes down
			var m: ShaderMaterial = r.material
			sheet(m, "rise")
			_wet(m, kind)
			m.set_shader_parameter("bend", 14.0)
			m.set_shader_parameter("flip", f)
			r.scale.x = f
			var tw := r.create_tween()
			tw.tween_method(func(q: float): m.set_shader_parameter("frame", q), 0.0, 29.0, 1.0 if e == "water" else 1.15)
			tw.tween_callback(r.queue_free)
			ground(layer, e, at, 0.8, 3.0)
			pool(layer, null, at + Vector2(0, 8), 210.0, kind, {"late": 0.1, "hold": 1.0})
			for i in 5:
				plop(layer, at + Vector2(randf_range(-80, 80), randf_range(0, 12)), randf_range(36.0, 60.0), randf_range(0.5, 0.95), kind)
			await wait(layer, 0.16)
			fling(layer, at + Vector2(0, -tall * 0.7), 16, Vector2(0.15 * f, -1), 260.0, at.y, kind, 1.3)
		"void":
			hole(layer, at + Vector2(0, -tall * 0.5), 19.0, 0.85)
			drawn_in(layer, at + Vector2(0, -tall * 0.5), 150.0, 34, 0.7)

static func wait(layer: Node, t: float) -> void:
	if ok(layer):
		await layer.get_tree().create_timer(t).timeout
