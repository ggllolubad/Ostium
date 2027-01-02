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
const CURTAIN := preload("res://shaders/fx_curtain.gdshader")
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
const BLOOD := {"eats": Vector3(0.9, 5.2, 6.2), "milk": Color(0.43, 0.022, 0.014, 0.46), "smooth_": 0.85, "ink_": Vector4(0.10, 0.008, 0.008, 0.80)}
const BLACK := {"eats": Vector3(2.9, 2.0, 1.4), "milk": Color(0.075, 0.155, 0.20, 0.52), "smooth_": 0.80, "ink_": Vector4(0.008, 0.016, 0.022, 0.95)}      # deep water, for what drowns
const STEAM := Color(0.74, 0.77, 0.78, 0.8)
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
	if int(o.get("hue", 0.0)) == 1:
		o = o.merged({"hue": 3.0}, true)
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

## A piece of a burning hedge: fire that stands on a stretch of floor.
static func bed(layer: Node, foot: Vector2, size: Vector2, dur: float, o := {}) -> void:
	if not ok(layer):
		return
	var r := quad(layer, FIRE, foot, size * Vector2(1.0, 1.06), Vector2(0.5, 0.955))
	var m: ShaderMaterial = r.material
	sheet(m, "bed")
	m.set_shader_parameter("root_v", 0.955)
	m.set_shader_parameter("gain", 2.3 if float(o.get("hue", 0.0)) < 2.5 else 4.6)      # (the black one is seen by its thin places, and they are most of its height)
	m.set_shader_parameter("crisp", 0.70)
	m.set_shader_parameter("smoke", 0.4)
	m.set_shader_parameter("hue", float(o.get("hue", 0.0)))
	var f0 := randf() * 96.0
	var sx := 1.0 if randf() < 0.5 else -1.0
	r.visible = false
	var tw := r.create_tween()
	tw.tween_interval(float(o.get("delay", 0.0)))
	tw.tween_callback(func(): r.visible = true)
	tw.tween_method(func(u: float) -> void:
		m.set_shader_parameter("frame", f0 + u * dur * 30.0)
		r.scale = Vector2(sx * lerpf(0.35, 1.0, smoothstep(0.0, 0.14, u)), lerpf(0.15, 1.0, sin(minf(1.0, u / 0.20) * PI * 0.5)) * (1.0 - 0.72 * smoothstep(0.68, 1.0, u)))      # it stands up; at the end there is less of it, and it goes out from its thin places
		m.set_shader_parameter("fade", 1.0 - 0.999 * smoothstep(0.72, 1.0, u))
		m.set_shader_parameter("wind", (o.get("wind", Vector2.ZERO) as Vector2) * Vector2(sx, 1.0)), 0.0, 1.0, dur)
	tw.tween_callback(r.queue_free)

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
	m.set_shader_parameter("grain", clampf(0.35 + wide * 0.0020, 0.5, 0.85))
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
		m.set_shader_parameter("cool", smoothstep(0.30, 0.78, u))      # (what was left of it hung about him as red scraps: blood)
		m.set_shader_parameter("fade", 1.0 - 0.999 * smoothstep(0.55, 0.88, u)), 0.0, 1.0, dur)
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
	m.set_shader_parameter("crisp", float(o.get("crisp", 1.0 if col.g > col.b * 1.45 and col.g > col.r and col.a > 0.3 else 0.0)))      # foul gas has an edge; steam, smoke and cold are air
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
	sheet(m, "spurt" if randf() < 0.5 else "spurt_b")
	_wet(m, kind)
	m.set_shader_parameter("thin", 0.62 if kind == BLOOD else 0.0)
	m.set_shader_parameter("stop_y", ((layer as CanvasItem).get_global_transform() * Vector2(0, feet(layer, pos, who(layer, pos)).y + 10.0)).y if layer is CanvasItem else 1e6)      # (it fell through the stones, over names and numbers)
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
		if kind == BLOOD:      # it comes out of the wound, it is not there at once; and it is soon threads
			r.scale = Vector2(side, 1.0) * lerpf(0.34, 1.0, sqrt(minf(1.0, u / 0.34)))
			m.set_shader_parameter("thin", lerpf(0.50, 0.95, u))
		r.position.y = pos.y - r.pivot_offset.y + 90.0 * u * u      # (it has weight: it went out where it hung)
		m.set_shader_parameter("fade", 1.0 - smoothstep(0.86, 1.0, u)), 0.0, 1.0 if stops <= 0.0 else clampf(stops / dur, 0.2, 0.8), dur if stops <= 0.0 else minf(stops, dur * 0.8))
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
static func chips(layer: Node, pos: Vector2, n: int, hard := 1.0, floor_y := INF, big := 1.0, way := -PI / 2.0, spread := 1.5, col := Color(0.50, 0.66, 0.72)) -> void:
	if not ok(layer):
		return
	var s: Node2D = BlowFx.PowerFx.Shards.new()
	s.floor_y = floor_y
	s.col = col
	s.solid = true
	for i in Gfx.particles(n * 3):
		var k := pow(randf(), 2.2)      # a few large, many small
		var a := way + randf_range(-1.0, 1.0) * spread
		s.bits.append([pos + Vector2(randf_range(-24, 24), randf_range(-30, 24)) * clampf(n * 0.2, 0.3, 1.5), Vector2.from_angle(a) * randf_range(120.0, 400.0) * hard * (1.1 - 0.3 * k), randf() * TAU, randf_range(-13, 13), lerpf(1.3, 7.5, k) * big, randf() * TAU, randf_range(0.5, 1.0), randf_range(-1.0, 1.0)])
	s.wide = 11.0
	BlowFx.PowerFx._lit(s, 0.06)
	layer.add_child(s)

## Ice that breaks out of a place: a body, or the floor; some of it grown to a point, some broken off. o: hold, lean (rad), wide; hang: icicles, that grow down from there.
static func spikes(layer: Node, foot: Vector2, tall: float, n := 5, o := {}) -> void:
	if not ok(layer):
		return
	n = mini(n, 6)
	var hang: bool = o.get("hang", false)
	var box := Vector2(tall * 2.4, tall * 1.5)
	var set0 := []
	var odd := randi() % 2
	for i in n:
		var u := (float(i) / maxi(1, n - 1) - 0.5) * 2.0 if n > 1 else 0.0
		var k := 1.0 - 0.45 * absf(u) + randf_range(-0.16, 0.12)
		set0.append([u * tall * float(o.get("wide", 0.36)), randf_range(-3, 3), tall * k, tall * randf_range(0.075, 0.125), u * randf_range(0.42, 0.72) + randf_range(-0.12, 0.12), randf_range(-0.3, 0.5), randf() * TAU, 0.0 if (i + odd) % 2 == 0 else 2.0])
		if hang:
			set0[-1] = [u * tall * float(o.get("wide", 0.36)), 0.0 - absf(u) * 3.0, tall * [1.0, 0.52, 0.80, 0.36, 0.66, 0.9][(i * 5 + odd) % 6], tall * randf_range(0.075, 0.11), PI + randf_range(-0.05, 0.05), 0.0, randf() * TAU, 4.0]
	if o.get("squat", false):      # slabs: broad, nearly upright, every one broken off
		for c in set0:
			c[3] = tall * randf_range(0.15, 0.24)
			c[4] *= 0.45
			c[7] = 2.0
	set0.sort_custom(func(a, b): return absf(a[4]) > absf(b[4]))
	var r := ice(layer, foot, box, Vector2(box.x * 0.5, box.y * (0.88 if not hang else 0.14)), set0, float(o.get("rime", 1.0)))
	(r.material as ShaderMaterial).set_shader_parameter("milk", 0.46)
	(r.material as ShaderMaterial).set_shader_parameter("stone", 1.0 if o.get("stone", false) else 0.0)
	if o.has("col"):
		(r.material as ShaderMaterial).set_shader_parameter("ice_col", o.col)
		if (o.col as Color).b < 0.3:      # foul ice is clouded through
			(r.material as ShaderMaterial).set_shader_parameter("milk", 0.74)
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
			var g := clampf((t - 0.035 * i) / (0.11 if not hang else 0.20), 0.0, 1.0)
			g = 1.0 - pow(1.0 - g, 3.0)
			var c: Array = set0[i].duplicate()
			c[2] *= g
			c[3] *= 0.4 + 0.6 * g
			now.append(c)
		set_ice(m, now), 0.0, 0.34, 0.34)
	tw.tween_interval(hold)
	tw.tween_callback(func() -> void:
		r.visible = false
		if o.get("stone", false):
			_break(layer, foot, set0, tall, r.rotation, foot.y + 6.0, m)
			BlowFx.step(layer, foot, tall * 2.0, Color("9a8f7c"))
			return
		_break(layer, foot, set0, tall, r.rotation, float(o.get("floor", foot.y + 6.0 if not o.has("lean") or o.get("squat", false) else foot.y + 150.0)), m)
		chips(layer, foot + Vector2(0, -tall * 0.45), int(o.get("chips", 4 + n) / 2.0) + 1, 0.75, float(o.get("floor", foot.y + 6.0 if not o.has("lean") else INF)), clampf(tall / 60.0, 0.5, 1.15), -PI / 2.0, 1.5, o.get("col", Color(0.66, 0.82, 0.88)))
		if not o.has("chips"):
			smoke(layer, foot + Vector2(0, -tall * 0.3), tall * 2.2, 0.9, COLD, {"rise": Vector2(0, 10)}))
	tw.tween_callback(r.queue_free)

## Ice that gives way: the very crystals that stood there, each in two, come apart where they are, turn over and fall, and break small on the floor (2027-01-01: a hedge of crystals was gone
## from one picture to the next and a few flat splinters hung where it had been).
static func _break(layer: Node, foot: Vector2, was: Array, tall: float, rot: float, floor_y: float, like: ShaderMaterial) -> void:
	if not ok(layer):
		return
	var bits := []      # [middle (y down), speed, length, half width, lean, spin, tilt, turn]
	for c in was:
		for k in (2 if tall > 40.0 else 1):
			var ln: float = float(c[2]) * ([0.52, 0.50][k] if tall > 40.0 else 0.9)
			var ax := Vector2(sin(c[4]), -cos(c[4]))
			var mid := (Vector2(c[0], -float(c[1])) + ax * float(c[2]) * (0.27 + 0.46 * k if tall > 40.0 else 0.5)).rotated(rot)
			bits.append([mid, Vector2(signf(mid.x + randf_range(-20, 20) + 0.01) * randf_range(30.0, 150.0) * (0.45 + k), randf_range(-110.0, 0.0) * (0.3 + k)), ln, float(c[3]) * (1.0 - 0.18 * k), float(c[4]) + rot, randf_range(-5.0, 5.0) * (0.4 + k), float(c[5]), float(c[6])])
	var c_: Variant = like.get_shader_parameter("ice_col")
	var col_: Color = (c_ as Color).lerp(Color(0.66, 0.82, 0.88), 0.5 if (c_ as Color).b > 0.5 else 0.0) if c_ is Color else Color(0.66, 0.82, 0.88)
	var box := Vector2(tall * 2.6 + 60.0, tall * 1.4 + maxf(60.0, floor_y - foot.y) + 50.0)
	var root := Vector2(box.x * 0.5, tall * 1.4 + 20.0)
	for g in int(ceilf(bits.size() / 6.0)):
		var mine := bits.slice(g * 6, g * 6 + 6)
		var r := ice(layer, foot, box, root, [])
		var m: ShaderMaterial = r.material
		m.set_shader_parameter("worn", 0.55)
		for k in ["ice_col", "milk", "stone"]:
			if like.get_shader_parameter(k) != null:
				m.set_shader_parameter(k, like.get_shader_parameter(k))
		r.visible = false
		var gone := {}
		var tw := r.create_tween()
		tw.tween_method(func(t: float) -> void:
			r.visible = true
			var now := []
			for i in mine.size():
				var b: Array = mine[i]
				var wait_ := 0.02 * i
				var v := maxf(0.0, t - wait_)
				var p: Vector2 = (b[0] as Vector2) + (b[1] as Vector2) * v + Vector2(0, 640.0 * v * v)
				var fl_ := floor_y + float((i * 5) % 7) - 3.0
				if foot.y + p.y > fl_:
					if not gone.has(i):      # it comes to lie, long way down, and a moment after it breaks
						gone[i] = v
					if v < float(gone[i]) + 0.13 + 0.02 * i:
						var flat_ := PI / 2.0 * (1.0 if float(b[5]) >= 0.0 else -1.0) + 0.10 * sin(i * 2.0)
						var px_ := (b[0] as Vector2).x + (b[1] as Vector2).x * float(gone[i])
						now.append([px_ - sin(flat_) * float(b[2]) * 0.5, -(fl_ - foot.y) + float(b[3]) * 0.4, b[2], b[3], flat_, 0.1, float(b[7]) + float(gone[i]) * 3.0, 3.0])
						continue
					if float(gone[i]) < 90.0:
						gone[i] = 99.0
						chips(layer, Vector2(foot.x + p.x, floor_y - 3.0), 1, 0.5, floor_y, clampf(tall / 90.0, 0.4, 1.0), -PI / 2.0, 1.5, col_)
					continue
				var a := float(b[4]) + float(b[5]) * v
				now.append([p.x - sin(a) * float(b[2]) * 0.5, -p.y - cos(a) * float(b[2]) * 0.5, b[2], b[3], a, float(b[6]) + v * 1.5, float(b[7]) + v * 3.0, 3.0])
			set_ice(m, now), 0.0, 0.85, 0.85)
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
		s.bits.append([pos, v, 0.07 + 0.62 * pow(randf(), 2.6), 0.0, randf_range(0.4, 1.25)])      # (most are gone at once, a few go far: all alike, they were a dandelion)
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
			var tail: Vector2 = b[0] - (b[1] as Vector2) * (0.014 + 0.016 * float(b[4]))
			var hot := Color(1.0, 0.34, 0.07).lerp(col, smoothstep(0.15, 0.75, k)) if col.r > col.b + 0.2 else col      # iron cools as it flies
			var bow: Vector2 = (tail + b[0]) * 0.5 - Vector2(0, 0.25) * b[0].distance_to(tail) * 0.12
			Elements.wisp(self, PackedVector2Array([tail, bow, b[0]]), b[4] * 2.3, Color(hot, 0.5 * k))
			Elements.wisp(self, PackedVector2Array([tail.lerp(b[0], 0.3), bow.lerp(b[0], 0.3), b[0]]), b[4] * 1.1, Color(hot.lerp(Color.WHITE, 0.65 * k), k))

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
		var k := lerpf(float(o.get("from", 0.0)), 1.0, sin(minf(1.0, t / (dur * open)) * PI * 0.5))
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
static func drawn_in(layer: Node, pos: Vector2, from: float, n: int, dur: float, lit := false) -> void:      # lit: their edges show, before dark iron too
	if not ok(layer):
		return
	var s := Fall.new()
	s.position = pos
	s.dur = dur
	s.lit = lit
	for i in Gfx.particles(n):
		s.bits.append([randf() * TAU, from * randf_range(0.55, 1.15), randf_range(0.0, dur * 0.45), randf_range(1.0, 2.6), [Color("2c1c46"), Color("18101f"), Color("3b2f3c")][randi() % 3]])
	layer.add_child(s)

class Fall extends Node2D:
	var lit := false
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
			if lit:
				Elements.wisp(self, run, b[3] * 1.15 * (1.0 - 0.4 * u) + 2.2, Color(0.47, 0.31, 0.78, 0.60 * smoothstep(0.0, 0.25, u)), true)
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
				stroke(layer, pos + Vector2(-way * 30.0, randf_range(-60, -20)), pos + Vector2(way * randf_range(4, 30), randf_range(10, 60)), {"w": 2.8, "forks": 5, "jag": 0.20, "last": 0.26, "delay": 0.05 * i})      # in at the breast, through him ...
				stroke(layer, pos + Vector2(randf_range(-16, 16), randf_range(10, 40)), foot + Vector2(randf_range(-46, 46), randf_range(-3, 12)), {"w": 2.1, "forks": 3, "jag": 0.16, "last": 0.30, "delay": 0.04 * i})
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
			splash(layer, pos, 250.0 * sqrt(m), way, VENOM, 0.9, 2.0)
			fling(layer, pos, int(24 * m), Vector2(way, -0.8), 420.0, foot.y, VENOM)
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

## Ice takes hold of them, as it does of a thing left out in spray: a crust of broken lumps and plates along their own outline on the side it came from, a few long ones driven out behind them,
## and icicles that run down from arm and belt; it holds, cracks, and falls off them in the pieces it was made of (2027-01-01: it was a garden of quartz points).
static func frozen(layer: Node, u: UiUnit, pos: Vector2, way: float, m := 1.0, hold := 0.55, n := 6, col := Color(0.80, 0.92, 0.96)) -> void:
	var on := skin(u, way, n, pos)
	var back: Node = behind(u) if u != null else layer
	var ground_ := feet(layer, pos, u).y
	for i in range(1, n):      # (none at the head: there they were ears)
		var big := randf_range(34.0, 62.0) * sqrt(m) * (1.15 if i == int(n / 2.0) else 1.0)
		var f := float(i) / maxf(1.0, n - 1)
		var late := 0.022 * absf(i - n / 2.0)
		var at: Vector2 = on[i]
		var o := {"hold": hold + randf_range(-0.05, 0.08), "chips": 2, "col": col, "floor": ground_ + randf_range(-4.0, 8.0)}
		# behind his edge, rooted in him, their feet unseen, and never across a face
		spikes(back, at + Vector2(way * 20.0, 0), big * 1.25, 4 if i % 2 == 0 else 3, o.merged({"lean": -way * lerpf(0.55, 1.75, f) + randf_range(-0.25, 0.25), "wide": 0.20, "rime": 0.4, "delay": late}))
		# the crust on him: lumps that lie along his edge
		_crust(layer, at + Vector2(way * 7.0, 0), 15.0 * sqrt(m), way, late + 0.03, o)
		if i % 2 == 0:
			spikes(layer, at + Vector2(way * 9.0, 7), big * randf_range(0.62, 0.95), 4, o.merged({"hang": true, "wide": 0.22, "rime": 0.0, "delay": late + 0.07}))

## Lumps of ice along somebody's edge, one over the other.
static func _crust(layer: Node, at: Vector2, size: float, way: float, late: float, o: Dictionary) -> void:
	if not ok(layer):
		return
	var set0 := []
	for i in 5:
		var ln := size * randf_range(1.0, 1.7)
		set0.append([randf_range(-0.4, 0.4) * size - way * 0.45 * size, (i - 2) * size * 0.66, ln, size * randf_range(0.44, 0.66), randf() * TAU, randf_range(-0.5, 0.5), randf() * TAU, 3.0])
	var box := Vector2(size * 7.0, size * 8.0)
	var r := ice(layer, at, box, box * 0.5, [], 0.0)
	var m: ShaderMaterial = r.material
	m.set_shader_parameter("worn", 0.5)
	m.set_shader_parameter("milk", 0.50 if (o.col as Color).b > 0.3 else 0.74)
	m.set_shader_parameter("ice_col", o.col)
	r.visible = false
	var tw := r.create_tween()
	tw.tween_interval(late)
	tw.tween_callback(func(): r.visible = true)
	tw.tween_method(func(t: float) -> void:
		var now := []
		for i in set0.size():
			var c: Array = set0[i].duplicate()
			var g := 1.0 - pow(1.0 - clampf((t - 0.03 * absf(i - 2)) / 0.13, 0.0, 1.0), 3.0)
			c[2] *= g
			c[3] *= g
			now.append(c)
		set_ice(m, now), 0.02, 0.24, 0.22)
	tw.tween_interval(float(o.hold))
	tw.tween_callback(func() -> void:
		r.visible = false
		_break(layer, at, set0, size * 1.6, 0.0, float(o.floor), m))
	tw.tween_callback(r.queue_free)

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
		var g := 1.0 - pow(1.0 - minf(1.0, t / float(o.get("slow", 0.5))), 2.4)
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
	var spots: Array = []     # blood where it fell: [place, width, age, how long, shape]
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
					if kind == BLOOD:
						if spots.size() < 60:
							spots.append([Vector2(f[0].x, f[2]), float(f[4]) * randf_range(2.6, 5.5), 0.0, randf_range(2.2, 4.0), randf() * 9.0])
					elif float(f[4]) > 1.2:
						rings.append([Vector2(f[0].x, f[2]), float(f[4]) * 8.5, 0.0, randf() * TAU, false])
					f[2] = -1e9
		fall = fall.filter(func(f): return float(f[2]) > -1e8)
		for q in spots:
			q[2] = float(q[2]) + delta
		spots = spots.filter(func(q): return float(q[2]) < float(q[3]))
		for r in rings:
			r[2] = float(r[2]) + delta
			if kind == BLOOD and float(r[2]) >= 0.0:      # blood makes no rings: it lies where it came down
				spots.append([r[0], float(r[1]) * 0.55, 0.0, randf_range(2.6, 4.4), randf() * 9.0])
				r[2] = 9.0
			if float(r[2]) >= 0.0 and not bool(r[4]):
				r[4] = true
				var w := float(r[1])
				for i in (clampi(int(w / 9.0), 0, 8) if w > 24.0 else 0):
					var s := randf_range(-1.0, 1.0)
					fall.append([(r[0] as Vector2) + Vector2(s * w * 0.18, -1.0), Vector2(s * w * 1.5, -randf_range(1.6, 4.4) * w - 30.0), r[0].y + s * 3.0, 0.0, randf_range(0.7, 1.15) * (1.0 if w < 60.0 else 1.5)])
		rings = rings.filter(func(r): return float(r[2]) < 0.62)
		idle = idle + delta if fall.is_empty() and rings.is_empty() and spots.is_empty() else 0.0
		if idle > 0.3:
			queue_free()
		queue_redraw()
	## A drop as it falls: round in front, drawn out behind (of four points it was a lozenge; graded so, 2027-01-01).
	static func _tear(p: Vector2, tail: Vector2, half: float) -> PackedVector2Array:
		var d := tail.normalized()
		var n := d.orthogonal()
		var q := PackedVector2Array([p - tail])
		for i in 7:
			var a := -1.25 + 2.5 * i / 6.0
			q.append(p + (d * cos(a) - n * sin(a) * -1.0) * half)
		return q
	func _draw() -> void:
		for q in spots:
			var g := 1.0 - pow(1.0 - clampf(float(q[2]) / 0.12, 0.0, 1.0), 2.0)
			var left_ := 1.0 - smoothstep(float(q[3]) - 0.8, float(q[3]), float(q[2]))
			var w := float(q[1]) * g * (0.5 + 0.5 * left_)
			if w < 0.8:
				continue
			var s0 := float(q[4])
			var v := PackedVector2Array()
			for i in 11:
				var a := TAU * i / 11.0
				v.append((q[0] as Vector2) + Vector2(cos(a) * w, sin(a) * w * 0.28) * (0.78 + 0.26 * sin(a * 2.0 + s0) + 0.16 * sin(a * 5.0 + s0 * 3.0)))
			draw_colored_polygon(v, Color(col.r * 0.72, col.g * 0.72, col.b * 0.72, 0.9 * left_))
			if w > 4.0:
				pass      # (a pale line on each: where they lay on each other it was a wall of pink bricks)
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
			var tail := (v * 0.020).limit_length(s * 3.0)      # (longer, each was a thorn)
			var p: Vector2 = f[0]
			if tail.length() < 0.2:
				continue
			if kind == BLOOD:      # a streak of it, dark, drawn out by its speed; no cone with a light on it
				Elements.wisp(self, PackedVector2Array([p - (v * 0.030).limit_length(16.0), p - (v * 0.012).limit_length(6.0), p]), clampf(s * 1.15, 0.9, 3.4), Color(col.r * 0.80, col.g * 0.8, col.b * 0.8, 0.95))
				continue
			if s > 1.5:      # (a line round the smallest made a string of beads of them)
				draw_colored_polygon(_tear(p, tail * 1.3, s * 0.90 + 0.55), Color(ink, ink.a * 0.55))
			draw_colored_polygon(_tear(p, tail * 1.2, s * 0.90), col)
			if s > 2.2:      # (a glint high on its shoulder; a disc in the middle made an eye of each drop)
				draw_line(p + Vector2(-0.52, -0.30) * s, p + Vector2(-0.10, -0.62) * s, Color(1.1, 1.1, 1.1, 0.7 * col.a), 0.8, true)

# ------------------------------------------------------------------ thrown
## A heavy throw of venom: one body with a head and a tail that lags, along a bow `up` px high at its control point (shaders/fx_curtain.gdshader, kind 3).
static func heave(layer: Node, from: Vector2, to: Vector2, dur: float, up: float, wide: float) -> void:
	if not ok(layer):
		return
	var over := (from + to) * 0.5 + Vector2(0, -up)
	var pad := Vector2.ONE * (wide * 2.0 + 30.0)
	var lo := from.min(to).min(over) - pad
	var box := from.max(to).max(over) + pad - lo
	var r := quad(layer, CURTAIN, lo, box, Vector2.ZERO)
	var m: ShaderMaterial = r.material
	for kv in [["kind", 3], ["box", box], ["pa", from - lo], ["pc", over - lo], ["pb", to - lo], ["seed", randf() * 30.0], ["wide_", wide]]:
		m.set_shader_parameter(kv[0], kv[1])
	var tw := r.create_tween()
	tw.tween_method(func(v: float) -> void:
		m.set_shader_parameter("now", v * dur)
		m.set_shader_parameter("s1", minf(v, 1.0))
		m.set_shader_parameter("s0", clampf(v * 1.16 - 0.50, 0.0, 1.0)), 0.04, 1.25, dur * 1.25)
	tw.tween_callback(r.queue_free)

## How high the middle of a bow from `from` to `to` has to lie (its control point, px over the straight line) so that it passes over the head of whoever stands between: what is thrown goes over a
## friend, never through his face (rule 32; graded again on all six courses, 2027-01-01).
static func clears(layer: Node, from: Vector2, to: Vector2, up: float, room_ := 22.0) -> float:
	var need := up
	if absf(to.x - from.x) < 60.0 or not ok(layer):
		return need
	for u in layer.get_tree().get_nodes_in_group("fighters"):
		if not (u is UiUnit) or not (u as UiUnit).is_visible_in_tree() or (u as UiUnit).hp <= 0:
			continue
		var c: Vector2 = (u as UiUnit).crown_point()
		for dx in [-26.0, 0.0, 26.0]:
			var x: float = (c.x + float(dx) - from.x) / (to.x - from.x)
			if x < 0.16 or x > 0.86:
				continue
			var line: float = lerpf(from.y, to.y, x)
			need = maxf(need, (line - (c.y - room_)) / (2.0 * x * (1.0 - x)))
	return minf(need, 420.0)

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
	var mid := (from + to) * 0.5 + Vector2(0, -clears(layer, from, to, high + from.distance_to(to) * 0.05))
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
	var mid := (from + to) * 0.5 + Vector2(0, -clears(layer, from, to, up))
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
		r.scale = Vector2(big * 0.66, maxf(big * (0.50 if black else 0.78), minf(lerpf(0.45, 1.12, smoothstep(0.0, 0.4, u)), come)))      # (shorter than that it was a sliver standing across its own way)
		m.set_shader_parameter("smoke", 0.9 * smoothstep(0.25, 0.6, u))
		if not black:
			m.set_shader_parameter("crisp", lerpf(0.05, 0.60, smoothstep(0.10, 0.55, u)))      # (it leaves as the flame he held: with an edge at once it was a crumpled cloth)
			m.set_shader_parameter("gain", lerpf(3.4, 2.0, smoothstep(0.1, 0.5, u)))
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
		"void+water":      # Drown: a weight of black water comes down on them, closes over them, and goes away through a hole that has opened in the floor
			var T := clampf(foot.y - (u.crown_point().y if u != null else foot.y - 250.0) + 210.0, 380.0, 640.0)
			var W := clampf((u.sprite_size.x if u != null else 220.0) * 1.05, 230.0, 330.0)
			if u != null and is_instance_valid(u):      # the floor opens as it comes, and is open when it has gone
				hole(behind(u), foot + Vector2(0, 2), 92.0, 2.0, {"flat": 0.24, "open": 0.12})
			for i in 3:
				var on: Node = behind(u) if i == 0 and u != null else layer
				var box := Vector2(W * [1.18, 1.0, 1.1][i], T)
				var r := quad(on, CURTAIN, foot + Vector2([0.0, -8.0, 12.0][i], [-4.0, 6.0, 10.0][i]), box, Vector2(0.5, (T - 18.0) / T))
				var m: ShaderMaterial = r.material
				m.set_shader_parameter("kind", 2)
				m.set_shader_parameter("front", 0.0 if i == 0 else 1.0)
				m.set_shader_parameter("box", box)
				m.set_shader_parameter("foot", T - 18.0)
				m.set_shader_parameter("seed", randf() * 30.0)
				m.set_shader_parameter("u", 0.0)
				r.visible = false
				var t0 := randf() * 5.0
				var tw := r.create_tween()
				tw.tween_interval(0.045 * i)
				tw.tween_callback(func(): r.visible = true)
				tw.tween_method(func(q: float) -> void:
					m.set_shader_parameter("u", q)
					m.set_shader_parameter("now", t0 + q * 1.15), 0.0, 0.90, 1.05)
				tw.tween_callback(r.queue_free)
			await wait(layer, 0.20)
			if not ok(layer):
				return
			mark.call("water", 1.6)
			light(layer, pos, "void", -0.5, 460.0, 0.9, true)
			ground(layer, "water", foot, 0.95, 3.4)
			for k in 4:      # it breaks on his shoulders and on the floor
				fling(layer, pos + Vector2(0, -50 + 30 * k), 10, Vector2(way if k % 2 == 0 else -way, -0.5), 430.0, foot.y, BLACK, 0.8)
				for i in 3:
					plop(layer, foot + Vector2(randf_range(-130, 130), randf_range(-6, 12)), randf_range(40.0, 80.0), randf_range(0.0, 0.1), BLACK)
				await wait(layer, 0.09)
			drawn_in(layer, foot + Vector2(0, -6), 210.0, 40, 0.8, true)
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
			light(layer, pos, "fire", 1.3, 760.0, 0.5)
			mark.call("fire", 1.1)
			chips(layer, pos + Vector2(0, -20), 9, 1.35, foot.y + 6.0, 1.45, -PI / 2, 2.3)
			embers(layer, pos, 18, 1.0)
			for i in 9:      # it goes off white all round them
				var a := TAU * i / 9.0 + randf() * 0.4
				smoke(layer if i % 3 == 0 else (behind(u) if u != null else layer), pos + Vector2(cos(a) * 44.0, sin(a) * 74.0), randf_range(150.0, 220.0), randf_range(0.9, 1.4), STEAM, {"from": 2.0, "delay": 0.05 + 0.04 * (i % 5), "rise": Vector2(cos(a) * 110.0, sin(a) * 30.0 - 90.0), "thick": 0.62})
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
					stroke(layer, at + Vector2(side * 14.0, 0), (Vector2(at.x - side * randf_range(40, 130), foot.y + randf_range(-4, 8)) if i != 1 else at + Vector2(-side * randf_range(50, 90), randf_range(-70, 40))), {"w": randf_range(2.0, 3.4), "delay": randf() * 0.06, "forks": 5, "jag": 0.15, "last": 0.13, "loose": true})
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
			mark.call("scald", 1.3)      # (the glowing cracks were Combust's: here it is water that burns him)
			splash(layer, pos, 330.0, way, CLEAR, 0.6, 3.0)
			fling(layer, pos, 26, Vector2(0, -1), 420.0, foot.y, CLEAR, 1.4)
			light(layer, pos, "fire", 0.9, 520.0, 0.5)
			for p in skin(u, way, 6, pos) + skin(u, -way, 6, pos):      # it spits where it touches him
				fling(layer, p, 2, Vector2(0, -1), 190.0, foot.y, CLEAR, 1.0, randf() * 0.5)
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
				smoke(layer if i % 2 == 0 else (behind(u) if u != null else layer), pos + Vector2(way * (-96 + 48 * i), 56 - 30 * i + randf_range(-14, 14)), randf_range(110.0, 170.0), 0.72, Color(0.27, 0.31, 0.12, 0.85), {"from": 0.5, "delay": 0.05 * i, "thick": 1.5, "rise": Vector2(way * 46, -30)})
			await wait(layer, 0.34)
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
		"fire+void":      # Hollow Flame: a fire that takes light: it burns as fire does, black where that is brightest, and the room goes dim round it
			mark.call("void", 1.5)
			light(layer, pos, "void", -3.0, 1100.0, 1.5, true)
			var back_: Node = behind(u) if u != null else layer
			var high := clampf((foot.y - u.crown_point().y) if u != null else 240.0, 200.0, 420.0)
			for i in 3:      # the most of it stands up behind them, and is taller than they are
				bed(back_, foot + Vector2([-46.0, 44.0, 0.0][i], [-8.0, -6.0, -2.0][i]), Vector2([230.0, 240.0, 290.0][i], high * [1.9, 1.7, 2.3][i]), 1.5, {"hue": 3.0, "delay": [0.05, 0.08, 0.0][i]})
			for i in 2:      # a low one before their feet
				bed(layer, foot + Vector2([-52.0, 50.0][i], 8.0), Vector2(120.0, high * 0.48), 1.35, {"hue": 3.0, "delay": 0.06 + 0.05 * i})
			var on_ := skin(u, way, 5, pos)
			for i in range(1, 5):      # (none on a face)
				flame(layer, on_[i], randf_range(46, 84), randf_range(0.8, 1.2), {"hue": 1.0, "delay": 0.12 + 0.06 * (4 - i), "torn": false, "smoke": 0.0, "turn": randf_range(-0.3, 0.3)})
			drawn_in(layer, pos, 200.0, 34, 1.0, true)
			await wait(layer, 0.9)
			smoke(layer, pos + Vector2(0, -40), 200.0, 1.2, Color(0.10, 0.07, 0.14, 0.7), {"rise": Vector2(0, -60), "from": 4.0, "thick": 0.7})
		"frost+lightning":      # Lockdown: ice takes their feet, strokes come down round them
			var half := clampf(u.sprite_size.x * 0.17 if u != null else 30.0, 24.0, 64.0)
			var o_ := {"hold": 0.90, "chips": 2, "col": Color(0.80, 0.92, 0.96), "floor": foot.y + 6.0}
			for s_ in [-1.0, 1.0]:      # each boot is shut in: a crust over it, ice grown up against the shin behind and before, and none of it between his legs, where it would hold nothing
				var boot := foot + Vector2(s_ * half, -4.0)
				if u != null:
					spikes(behind(u), boot + Vector2(s_ * 6.0, 2), 92.0, 4, {"hold": 0.88, "wide": 0.26, "rime": 0.4, "lean": 0.10 * s_})
				_crust(layer, boot + Vector2(0, -12), 19.0, s_, 0.03, o_)
				_crust(layer, boot + Vector2(s_ * 7.0, -36), 15.0, s_, 0.07, o_)
				spikes(layer, boot + Vector2(s_ * 12.0, 9), 46.0, 4, {"hold": 0.84, "wide": 0.34, "delay": 0.05, "rime": 0.3, "lean": 0.16 * s_})
			ground(layer, "frost", foot, 0.9, 2.8)
			mark.call("frost", 1.5)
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
			mark.call("water", 1.6)
			splash(layer, pos, 380.0, way, CLEAR, 0.62, 2.0)      # it breaks over him ...
			fling(layer, pos, 20, Vector2(way, -0.9), 420.0, foot.y)
			ground(layer, "water", foot, 0.9, 0.6)
			await wait(layer, 0.24)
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
			var foul := Color(0.27, 0.285, 0.175)
			frozen(layer, u, pos, way, 1.35, 0.80, 7, foul)
			frozen(layer, u, pos, -way, 1.1, 0.85, 5, foul.lerp(Color(0.55, 0.62, 0.52), 0.4))
			mark.call("foul", 1.5)
			light(layer, pos, "toxin", 1.0, 480.0, 0.25)
			chips(layer, pos, 8, 1.0, foot.y + 6.0, 0.9, PI if way > 0.0 else 0.0, 1.3, foul)
			if is_instance_valid(u) and u.mp != null:
				u.mp.play_hit(true, 0.9)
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
			frozen(layer, u, pos, way, 1.55, 0.80, 6)
			frozen(layer, u, pos, -way, 1.45, 0.80, 6)
			if u != null and is_instance_valid(u):      # the floor as well
				for s_ in [-1.0, 1.0]:
					spikes(behind(u), foot + Vector2(s_ * 52.0, -2), 138.0, 5, {"hold": 0.74, "wide": 0.34, "lean": 0.12 * s_, "rime": 0.5})
			chips(layer, pos, 6, 1.2, foot.y + 6.0)
			smoke(layer, pos, 380.0, 1.8, COLD, {"rise": Vector2(0, 16)})
			ground(layer, "frost", foot, 1.1, 3.0)
		"lightning+water":      # Electrocute: what ran off them lies about their feet; the charge runs over it and up into them
			pool(layer, u, foot + Vector2(0, 3), 400.0, CLEAR, {"hold": 1.5})
			ground(layer, "water", foot, 1.0, 3.2)
			mark.call("water", 1.5)
			splash(layer, pos, 340.0, way, CLEAR, 0.6, 3.0)
			fling(layer, pos, 18, Vector2(way, -0.9), 400.0, foot.y)
			await wait(layer, 0.18)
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
				smoke(layer if i % 2 == 0 else (behind(u) if u != null else layer), pos + Vector2(-36 + 24 * i, 30 - 24 * i), 170.0, 1.4, FUME, {"from": 0.5, "thick": 0.8, "delay": 0.05 * i, "rise": Vector2(0, -34)})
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
					var in__ := Vector2((-way if i % 2 == 0 else way) * -16.0, 0)      # (within his outline: outside it they hung in the air)
					stroke(layer, (at[a] as Vector2) + in__, (at[a + 2] as Vector2) + in__ * 1.6, {"w": 1.7, "jag": 0.13, "forks": 2, "delay": 0.02 * i, "last": 0.12, "loose": true})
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
					stroke(layer, pos + Vector2(cos(a), sin(a)) * randf_range(0, 5), pos + Vector2(cos(a), sin(a) * 0.85) * randf_range(150, 290) * (1.0 - 0.14 * k), {"w": 3.2 - 0.6 * k, "forks": 5, "jag": 0.12, "delay": 0.015 * i, "last": 0.15, "loose": true})
				if k < 2:
					await wait(layer, 0.11)
			ground(layer, "lightning", foot, 0.5, 1.8)
		"toxin+water":      # Toxic Pool: it comes down off them, runs together on the floor, and boils there
			mark.call("toxin", 1.6)
			fling(layer, pos, 34, Vector2(0, -0.7), 330.0, foot.y, VENOM, 1.5)
			for side in [way, -way]:      # it pours off them wherever they have an edge
				for p in skin(u, side, 6, pos):
					for k in 4:
						drip(layer, p + Vector2(side * randf_range(2, 16), randf_range(-6, 6)), foot.y + randf_range(-4, 10), 0.03 + 0.07 * k + randf() * 0.05, VENOM)
			_after_water(layer, pos, foot, way, 1.0, VENOM)
			pool(layer, u, foot + Vector2(0, 4), 340.0, VENOM, {"late": 0.22, "hold": 2.4, "boils": 1.4, "slow": 1.1})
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

## A handful of a course on its way or running round somebody: what he held, in flight, its head first. go(): where, which way (rad), how large, how much of a tail it may have yet (0 to 1).
class Body extends Node2D:
	var e := ""
	var px := 46.0
	var r: ColorRect
	var t := 0.0
	var seed_ := randf() * 20.0
	static func of(layer: Node, e_: String, px_: float) -> Body:
		var b := Body.new()
		b.e = e_
		b.px = px_
		layer.add_child(b)
		match e_:
			"fire":
				b.r = Elements.quad(b, Elements.FIRE, Vector2.ZERO, Vector2(128, 320) * px_ / 62.0, Vector2(0.5, 0.86))
				var m: ShaderMaterial = b.r.material
				Elements.sheet(m, "comet")
				m.set_shader_parameter("root_v", 0.86)
				m.set_shader_parameter("gain", 2.2)
				m.set_shader_parameter("crisp", 0.66)
				m.set_shader_parameter("smoke", 0.35)
			"water", "toxin":
				b.r = Elements.quad(b, Elements.WATER, Vector2.ZERO, Vector2(420, 150) * px_ / 100.0, Vector2(385.0 / 420.0, 70.0 / 150.0), true)
				Elements.sheet(b.r.material, "gout" if e_ == "water" else "venom_gout")
				Elements._wet(b.r.material, Elements.CLEAR if e_ == "water" else Elements.VENOM)
			"frost":
				b.r = Elements.ice(b, Vector2.ZERO, Vector2.ONE * px_ * 3.0, Vector2.ONE * px_ * 1.5, [], 0.0)
			"void":
				b.r = Elements.quad(b, Elements.VOID, Vector2.ZERO, Vector2.ONE * px_ * 5.0, Vector2(0.5, 0.5), true)
				(b.r.material as ShaderMaterial).set_shader_parameter("box", Vector2.ONE * px_ * 5.0)
				(b.r.material as ShaderMaterial).set_shader_parameter("root", Vector2.ONE * px_ * 2.5)
				(b.r.material as ShaderMaterial).set_shader_parameter("seed", b.seed_)
		b.visible = false
		return b
	func go(p: Vector2, ang: float, k: float, come: float, now: float) -> void:
		t = now
		position = p
		if r == null:
			return
		var m: ShaderMaterial = r.material
		match e:
			"fire":
				r.rotation = ang - PI / 2.0
				r.scale = Vector2(0.72, clampf(come, 0.30, 1.0)) * k
				m.set_shader_parameter("frame", seed_ + t * 30.0)
			"water", "toxin":
				r.rotation = ang
				r.scale = Vector2(clampf(come, 0.30, 1.0), 1.0) * k
				m.set_shader_parameter("turn", ang)
				m.set_shader_parameter("frame", floorf(3.0 + fmod(t * 20.0 + seed_, 8.0)))
			"frost":      # a crowd of splinters, points forward
				var now_ := []
				for i in 5:
					var a := ang + PI / 2.0 + [0.0, 0.42, -0.38, 0.16, -0.20][i] as float
					var ln: float = px * [1.15, 0.72, 0.78, 0.55, 0.6][i] * k
					now_.append([-sin(a) * ln * 0.62 + [0, 6, -7, 10, -9][i] * k, -cos(a) * ln * 0.62 + [0, -7, 6, 10, -10][i] * k, ln, px * [0.15, 0.11, 0.12, 0.08, 0.09][i] * k, a, 0.15, seed_ + i * 1.3 + t * 3.0, 1.0 if i % 2 == 0 else 3.0])
				Elements.set_ice(m, now_)
			"void":
				m.set_shader_parameter("size", maxf(0.3, px * 0.24 * k))
				m.set_shader_parameter("clock", seed_ + t)

## A ward for a friend (2026-12-31). It must not touch him: whatever strikes a man, climbs him or stands about his feet reads as harm done to him (a grader, twice). So it goes round him, an arm's
## length off, behind him and before him. What was thrown to him is its head (2027-01-01: it came down beside him and went out, and a hoop began somewhere else): it runs on round him and is spent
## on the way, and each course ends as it would: fire burns out here and there, ice breaks and falls, water and venom give way and rain down, the void is drawn into the hole at its own head.
## `back` lies behind the figure, `layer` before it; dir: the side it comes from. o: low and high (how high it runs at first and at last, in `tall`), dur.
static func ring_at(feet_: Vector2, wide: float, tall: float, dir: float, low := 0.72) -> Vector2:      # where it begins
	return feet_ + Vector2(signf(dir) * wide * 1.42, -tall * low)

static func embrace(layer: Node, back: Node, feet_: Vector2, e: String, wide := 78.0, tall := 150.0, dir := -1.0, o := {}) -> void:
	if not ok(layer) or not ok(back):
		return
	var way := 1.0 if dir < 0.0 else -1.0
	var a0 := PI if dir < 0.0 else 0.0
	var dur := float(o.get("dur", 1.55))
	var R := wide * 1.42
	var low := float(o.get("low", 0.72))
	var high := float(o.get("high", 0.84))
	var closes := 0.32      # it is round him by then
	light(layer, feet_ + Vector2(0, -tall * 0.6), e, {"fire": 1.7, "lightning": 1.6, "void": -0.6}.get(e, 0.5), 380.0, dur + 0.3, true)
	var height := func(u: float) -> float: return tall * lerpf(low, high, smoothstep(0.12, 0.62, u))
	# the place on the ring a part of a round from where it began, at the moment u
	var at := func(u: float, part: float, lift := 0.0) -> Array:
		var a := a0 + way * TAU * part
		return [feet_ + Vector2(cos(a) * R, sin(a) * R * 0.21 - float(height.call(u)) - lift), sin(a) < 0.0, a]
	var reach := func(u: float) -> float: return sin(clampf(u / closes, 0.0, 1.0) * PI * 0.5) * 1.04
	# its head: what came across
	var heads := []
	if e != "lightning":
		for on in [back, layer]:
			heads.append(Body.of(on, e, {"fire": 40.0, "frost": 40.0, "void": 40.0}.get(e, 44.0)))
	var head := func(u: float, tail: float) -> void:
		var part: float = reach.call(u)
		var q: Array = at.call(u, part)
		var q2: Array = at.call(u, part + 0.012)
		var ang: float = ((q2[0] as Vector2) - (q[0] as Vector2)).angle()
		var k := 1.0 - 0.9 * smoothstep(closes * 0.35, closes * 1.02, u)
		if e == "void":      # it stays, and takes its own ring back
			k = lerpf(1.0, 0.72, smoothstep(0.0, closes, u)) * (1.0 - 0.96 * smoothstep(0.90, 1.0, u)) * (1.0 + 0.25 * sin(PI * clampf(tail, 0.0, 1.0)))
		for i in 2:
			var b = heads[i]
			if is_instance_valid(b):
				b.visible = (i == 0) == bool(q[1]) and (u < closes * 1.02 or e == "void")
				b.go(q[0], ang, k * (0.88 if bool(q[1]) else 1.0), 0.45 + 0.4 * minf(1.0, u / 0.1), u * dur)
	# the ring
	var rings := []
	if e == "frost":
		_ice_ring(layer, back, feet_, R, tall, a0, way, dur, closes, height, reach)
	else:
		var box := Vector2(R * 2.0 + 60.0, R * 0.44 + (130.0 if e != "fire" else 190.0))
		var t0 := randf() * 9.0
		for front in [-1.0, 1.0]:
			var r := quad(back if front < 0.0 else layer, BAND, feet_, box, Vector2(0.5, 0.5))
			var m: ShaderMaterial = r.material
			m.set_shader_parameter("kind", {"water": 0, "toxin": 1, "void": 2, "fire": 3, "lightning": 4}[e])
			m.set_shader_parameter("front", front)
			m.set_shader_parameter("room", box)
			m.set_shader_parameter("from", a0)
			m.set_shader_parameter("way", way)
			m.set_shader_parameter("ab", Vector2(R, R * 0.21))
			m.set_shader_parameter("now", t0)
			m.set_shader_parameter("reach", 0.0)      # (nothing of it before its first step: it stood whole at his feet for one frame)
			m.set_shader_parameter("thick", {"water": 9.0, "toxin": 8.0, "void": 10.0, "fire": 5.0, "lightning": 8.0}[e])
			r.set_meta("t0", t0)
			rings.append(r)
	var ends := {"lightning": 0.70, "void": 0.62}.get(e, 0.62) as float
	var step := func(u: float) -> void:
		var tail := smoothstep(ends, 0.93, u) * 1.06 if e == "void" else 0.0
		if not heads.is_empty():
			head.call(u, tail)
		for r in rings:
			if not is_instance_valid(r):
				continue
			var m: ShaderMaterial = r.material
			m.set_shader_parameter("now", float(r.get_meta("t0")) + u * dur)
			m.set_shader_parameter("reach", float(reach.call(u)) * (1.24 if e in ["water", "toxin"] else (1.30 if e == "void" else 1.14)))
			m.set_shader_parameter("fade", 1.0 if e == "void" else 1.0 - smoothstep(ends, 1.0, u))
			m.set_shader_parameter("tail", tail)
			r.position = feet_ - Vector2(0, float(height.call(u))) - r.pivot_offset
	step.call(0.0)
	var tw := layer.create_tween()
	tw.tween_method(step, 0.0, 1.0, dur)
	tw.tween_callback(func(): for r in rings + heads: if is_instance_valid(r): r.queue_free())
	# what leaves it while it stands, and when it goes
	var kind: Dictionary = VENOM if e == "toxin" else CLEAR
	var n := 11
	for i in n:
		if not ok(layer) or not ok(back):
			return
		var u := float(i) / n
		var q: Array = at.call(u, randf() if u > closes else float(reach.call(u)) * randf(), 4.0)
		var on: Node = back if q[1] else layer
		match e:
			"fire": embers(on, q[0], 4, 0.3, Vector2(0, -1), 40.0)
			"lightning": sparks(on, q[0], 3, feet_.y + sin(q[2]) * R * 0.21, 0.35)
			"frost": smoke(on, q[0] as Vector2 + Vector2(0, 10), 84.0, 0.8, Color(COLD, 0.26), {"from": 5.0, "rise": Vector2(0, 14)})
			"water", "toxin":
				for k in (3 if u < ends else 13):
					var w: Array = at.call(u, randf() if u > closes else float(reach.call(u)) * randf(), -8.0)
					drip(back if w[1] else layer, w[0], feet_.y + sin(w[2]) * R * 0.21, randf() * 0.10, kind)
		await wait(layer, dur / n)

## A ring of ice: it grows splinter upon splinter after the head that runs round, each rooted under the one before; it stands; then one after another they crack off, fall and break on the floor.
static func _ice_ring(layer: Node, back: Node, feet_: Vector2, R: float, tall: float, a0: float, way: float, dur: float, closes: float, height: Callable, reach: Callable) -> void:
	var n := 24
	var all := []      # [angle, part, length, half width, up, turn, falls at, spin]
	for i in n:
		var part := (float(i) + 0.15) / n
		all.append([a0 + way * TAU * part, part, tall * [0.30, 0.20, 0.36, 0.24, 0.28, 0.40, 0.22, 0.33][i % 8] * randf_range(0.9, 1.1), tall * randf_range(0.040, 0.066), [0.55, 0.16, 0.95, 0.30, 0.62, 0.05, 0.80, 0.36][(i * 3) % 8] + randf_range(-0.1, 0.1), randf() * TAU, 0.60 + 0.22 * fposmod(i * 0.382, 1.0) + randf() * 0.04, randf_range(-2.4, 2.4)])
	var groups := []
	for g in 4:      # four pictures of six, each only as large as its part of the ring
		var mine := all.slice(g * 6, g * 6 + 6)
		var mid := 0.0
		for c in mine:
			mid += cos(float(c[0])) * R / 6.0
		var isback := sin(float(mine[2][0])) + sin(float(mine[3][0])) < 0.0
		var box := Vector2(R * 1.25 + 90.0, tall * 1.35)
		var r := ice(back if isback else layer, feet_, box, Vector2(box.x * 0.5, box.y * 0.45), [], 0.0)
		r.visible = false
		(r.material as ShaderMaterial).set_shader_parameter("milk", 0.42)
		groups.append([r, mine, mid])
	var broke := {}
	var step := func(u: float) -> void:
		for G in groups:
			var r = G[0]
			if not is_instance_valid(r):
				continue
			var base := Vector2(float(G[2]), 0)
			r.position = feet_ + base - Vector2(0, float(height.call(minf(u, 0.6)))) - r.pivot_offset
			var now := []
			for c in G[1]:
				var g := clampf((float(reach.call(u)) - float(c[1])) / 0.13, 0.0, 1.0)
				g = 1.0 - pow(1.0 - g, 2.5)
				var a: float = c[0]
				var d := Vector3(-sin(a) * way, float(c[4]), cos(a) * way).normalized()      # along the ring and up
				var p := Vector2(cos(a) * R, -sin(a) * R * 0.21)      # (y up)
				var t := (u - float(c[6])) * dur
				if t > 0.0:      # off it comes
					if not broke.has(c[1]):
						broke[c[1]] = true
						chips(r.get_parent(), feet_ + Vector2(p.x, -p.y - float(height.call(0.6))), 1, 0.3, feet_.y + sin(a) * R * 0.21, 0.5)
					d = d.rotated(Vector3(0, 0, 1), float(c[7]) * t * 2.0)
					p.y -= 620.0 * t * t
					if p.y < -float(height.call(0.6)) - sin(a) * R * 0.21:
						if broke[c[1]]:
							broke[c[1]] = false
							chips(r.get_parent(), feet_ + Vector2(p.x, sin(a) * R * 0.21 - 4.0), 2, 0.55, feet_.y + sin(a) * R * 0.21 + 3.0, 0.75)
						continue
				var flat := Vector2(d.x, d.y - d.z * 0.21)      # as it is seen: a little from above
				var ax := Vector3(flat.x, flat.y, d.z).normalized()
				now.append([p.x - base.x - ax.x * float(c[2]) * 0.25, p.y - ax.y * float(c[2]) * 0.25, float(c[2]) * g, float(c[3]) * (0.5 + 0.5 * g), atan2(ax.x, ax.y), asin(clampf(ax.z, -0.95, 0.95)), c[5], 1.0 if fposmod(float(c[1]) * 12.0, 1.0) < 0.5 and t <= 0.0 else 3.0])
			r.visible = not now.is_empty() and u > 0.01
			set_ice(r.material, now)
	var tw := layer.create_tween()
	tw.tween_method(step, 0.0, 1.35, dur * 1.35)
	tw.tween_callback(func(): for G in groups: if is_instance_valid(G[0]): G[0].queue_free())

## What he holds stands up out of the floor before someone, between them and what is coming: a ward made of the thing itself. `f`: the way they face. `hand`: whoever makes it throws it down
## there first, and it stands up from where it strikes (2027-01-01: it was simply there, and nobody had made it).
static func wall(layer: Node, feet_: Vector2, f: float, e: String, tall := 200.0, hand := Vector2.INF) -> void:
	if not ok(layer):
		return
	var at := feet_ + Vector2(98.0 * f, 2)
	if hand != Vector2.INF:
		if e == "lightning":
			pass
		else:
			var b := Body.of(layer, e, {"fire": 44.0, "void": 46.0}.get(e, 42.0))
			b.visible = true
			var to := at + Vector2(0, -tall * 0.5 if e == "void" else -6.0)
			var fly := 0.22
			var mid := hand.lerp(to, 0.5) + Vector2(26.0 * f, -22.0)
			var tw := b.create_tween()
			tw.tween_method(func(u: float) -> void:
				var x := u * (0.6 + 0.4 * u)
				var p := hand.lerp(mid, x).lerp(mid.lerp(to, x), x)
				var d := mid.lerp(to, x) - hand.lerp(mid, x)
				b.go(p, d.angle(), lerpf(0.7, 1.0, u), 0.3 + 0.7 * u, u * fly), 0.0, 1.0, fly)
			tw.tween_callback(b.queue_free)
			await wait(layer, fly - 0.02)
			if not ok(layer):
				return
	light(layer, at + Vector2(0, -tall * 0.5), e, {"fire": 1.8, "lightning": 1.6, "void": -0.8}.get(e, 0.7), 460.0, 0.9)
	match e:
		"fire":      # a hedge of it across the way, the far end first; the low ones in front hide where the tall ones stand
			for i in 6:
				bed(layer, at + Vector2([-40.0, 38.0, -14.0, 16.0, 0.0, -4.0][i] * f, [-10.0, -6.0, -4.0, -1.0, 4.0, 10.0][i]), Vector2([136.0, 142.0, 150.0, 156.0, 168.0, 140.0][i], tall * [1.70, 1.55, 2.05, 1.95, 1.75, 0.95][i]), 1.25, {"delay": [0.06, 0.05, 0.02, 0.0, 0.02, 0.04][i], "wind": Vector2(0.06 * f, 0)})
			embers(layer, at, 20, 0.7)
			ground(layer, "fire", at, 0.5, 2.2)
		"frost":
			spikes(layer, at + Vector2(-4 * f, 4), tall * 1.02, 6, {"hold": 0.75, "rime": 0.5, "wide": 0.20, "lean": 0.10 * f})
			spikes(layer, at + Vector2(20 * f, 12), tall * 0.55, 5, {"hold": 0.7, "rime": 0.5, "wide": 0.30, "delay": 0.06, "lean": 0.14 * f})
			smoke(layer, at, 230.0, 1.4, COLD, {"flat": 0.4, "rise": Vector2(18 * f, 0), "from": 3.0})
			ground(layer, "frost", at, 0.7, 2.6)
		"lightning":      # out of his hand into the floor, again and again, side by side: a fence of it, and along the stones from foot to foot
			for k in 7:
				if not ok(layer):
					return
				var from := hand if hand != Vector2.INF else at + Vector2(0, -tall)
				for i in 3:
					var x: float = (i - 1) * 46.0 + [0.0, 17.0, -12.0, 8.0, -19.0, 12.0, -5.0][k]
					var foot := at + Vector2(x * f, 5.0 * (i - 1))
					stroke(layer, from, foot, {"w": 2.5 if i == k % 3 else 1.5, "jag": 0.11, "forks": 4, "last": 0.13, "delay": 0.02 * i})
					sparks(layer, foot, 4, foot.y + 3.0, 0.55)
				stroke(layer, at + Vector2(-58, -2), at + Vector2(62, 4), {"w": 1.3, "jag": 0.07, "forks": 3, "last": 0.12})
				light(layer, at + Vector2(0, -20), e, 1.0, 260.0, 0.12)
				await wait(layer, 0.115)
			ground(layer, "lightning", at, 0.34, 1.4)
		"water", "toxin":
			var kind: Dictionary = CLEAR if e == "water" else VENOM
			var dur := 1.05 if e == "water" else 1.25
			pool(layer, null, at + Vector2(0, 8), 230.0, kind, {"late": 0.05, "hold": 1.0})
			for i in (2 if e == "water" else 1):      # two sheets of it, one behind the other; the venom is one body
				var box := Vector2(tall * 1.16, tall * 1.55) * (0.94 if i == 0 and e == "water" else 1.0)
				var r := quad(layer, CURTAIN, at + Vector2((-9.0 if i == 0 else 5.0) * f, (-5.0 if i == 0 else 7.0) if e == "water" else 4.0), box, Vector2(0.5, (box.y - 16.0) / box.y))
				var m: ShaderMaterial = r.material
				m.set_shader_parameter("kind", 0 if e == "water" else 1)
				m.set_shader_parameter("box", box)
				m.set_shader_parameter("foot", box.y - 16.0)
				m.set_shader_parameter("tall", tall * (1.05 if i == 0 else 0.92))
				m.set_shader_parameter("seed", randf() * 30.0)
				m.set_shader_parameter("u", 0.0)
				var t0 := randf() * 9.0
				r.visible = false
				var tw := r.create_tween()
				tw.tween_interval(0.05 * i)
				tw.tween_callback(func(): r.visible = true)
				tw.tween_method(func(u: float) -> void:
					m.set_shader_parameter("u", u)
					m.set_shader_parameter("now", t0 + u * dur), 0.03, 1.0, dur)
				tw.tween_callback(r.queue_free)
			ground(layer, e, at, 0.8, 3.0 if e == "water" else 1.6)
			for i in 5:
				plop(layer, at + Vector2(randf_range(-80, 80), randf_range(0, 12)), randf_range(36.0, 60.0), randf_range(0.5, 1.0), kind)
			await wait(layer, 0.20)
			for k in (4 if e == "water" else 2):      # its top tears off in drops
				fling(layer, at + Vector2(randf_range(-40, 40), -tall * 0.72), 7 if e == "water" else 3, Vector2(0.2 * f, -1), 230.0, at.y, kind, 1.0)
				await wait(layer, 0.10)
		"void":      # it comes out of his hand and opens there, as tall as he is
			var r := hole(layer, at + Vector2(0, -tall * 0.5), 27.0, 1.05, {"open": 0.34, "from": 0.38})
			if r != null:
				r.scale.x = 0.66
			drawn_in(layer, at + Vector2(0, -tall * 0.5), 170.0, 40, 0.9)

static func wait(layer: Node, t: float) -> void:
	if ok(layer):
		await layer.get_tree().create_timer(t).timeout
