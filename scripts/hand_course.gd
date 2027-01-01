class_name HandCourse
extends Node2D
## The course an Elementalist holds, a real thing in the hand (Cole, 2026-12-30: first "an actually animated movement", then "they look too pasted in [...] not
## interacting in the world the same way that everything else is"). Fire is out of a simulation and leaves sparks and a little smoke; frost is a cluster of clear
## crystals that grow, crack and shed cold; lightning strikes up out of the palm and at his own fingers; water and venom are bodies of liquid with the room upside
## down in them; the void bends what is behind it. Each takes the room's light and gives his hand, face and sleeve its own (UiUnit._held_light).
## A foe that gathers a course to throw holds the same thing (SpellFx.gather). Space: the rig's grid px, the palm at the origin.

const BOX := Vector2(150, 190)
const ROOT := Vector2(75, 165)

var course := ""
var power := 1.0          # 1 held, up to about 2 as he feeds it
var t := 0.0
var wind := Vector2.ZERO
var tips: Array = []      # where his fingertips are (this space), for the sparks that jump to them
var spent := 0.0          # seconds until the palm is full again after a throw (UiUnit)
var glow := 1.0           # how bright it is just now, for the light it throws
var _at := Vector2.INF
var _own: Array = []      # what the course now held is made of
var _mat: ShaderMaterial
var _air: ShaderMaterial
var _bolts: Array = []    # [points, width, age, life]
var _next := 0.0
var _surge := 0.0
var _shards: Array = []
var rng := RandomNumberGenerator.new()

func _init() -> void:
	rng.randomize()
	t = rng.randf() * 30.0

func _put(sh: Shader, size: Vector2, root: Vector2, look := false) -> ShaderMaterial:
	if look:
		var b := BackBufferCopy.new()
		b.copy_mode = BackBufferCopy.COPY_MODE_VIEWPORT
		add_child(b)
		_own.append(b)
	var r := ColorRect.new()
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.size = size
	r.position = -root
	r.material = RoomLight.material(sh)
	add_child(r)
	_own.append(r)
	return r.material

func set_course(c: String) -> void:
	if c == course:
		return
	course = c
	for n in _own:
		n.queue_free()
	_own = []
	_mat = null
	_air = null
	_bolts = []
	_shards = []
	material = null
	queue_redraw()
	match c:
		"fire":
			_mat = _put(Elements.FIRE, Vector2(112, 224), Vector2(56, 204))
			Elements.sheet(_mat, "hold")
			_mat.set_shader_parameter("root_v", 204.0 / 224.0)
			_mat.set_shader_parameter("gain", 3.0)
			_mat.set_shader_parameter("smoke", 0.35)
			_own.append(_motes([Color(1, 0.85, 0.5), Color(1, 0.5, 0.12), Color(0.7, 0.14, 0.03, 0.0)], 7, 0.95, Vector2(0, -120), 0.075, 9.0, Vector2(0, -40)))
		"frost":
			_air = _put(Elements.SMOKE, Vector2(92, 150), Vector2(46, 34))      # the cold pours off it and down through his fingers
			Elements.sheet(_air, "fall")
			_air.set_shader_parameter("loops", true)
			_air.set_shader_parameter("body", Color(0.80, 0.90, 0.95, 0.30))
			_mat = _put(Elements.ICE, BOX, ROOT, true)
			_mat.set_shader_parameter("box", BOX)
			_mat.set_shader_parameter("root", ROOT)
			_mat.set_shader_parameter("bend", 13.0)
			_mat.set_shader_parameter("seed", rng.randf() * 40.0)
			for i in 5:
				_shards.append(_grow(i, rng.randf_range(0.3, 1.6)))
		"lightning":
			material = ElemFx._additive()
		"water", "toxin":
			if c == "toxin":
				_air = _put(Elements.SMOKE, Vector2(84, 142), Vector2(42, 48))
				Elements.sheet(_air, "fall")
				_air.set_shader_parameter("loops", true)
				_air.set_shader_parameter("body", Color(0.46, 0.55, 0.16, 0.42))
			_mat = _put(Elements.ORB, BOX, ROOT, true)
			_mat.set_shader_parameter("kind", 0 if c == "water" else 1)
			_mat.set_shader_parameter("seed", rng.randf() * 40.0)
		"void":
			_mat = _put(Elements.VOID, Vector2(190, 190), Vector2(95, 119), true)
			_mat.set_shader_parameter("box", Vector2(190, 190))
			_mat.set_shader_parameter("root", Vector2(95, 95))

func _motes(cols: Array, n: int, life: float, grav: Vector2, size: float, r: float, at: Vector2) -> CPUParticles2D:
	var p := CPUParticles2D.new()
	p.position = at
	p.amount = maxi(3, Gfx.particles(n))
	p.lifetime = life
	p.lifetime_randomness = 0.6
	p.texture = Elements.streak()
	p.particle_flag_align_y = true
	p.material = ElemFx._additive()
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_SPHERE
	p.emission_sphere_radius = r
	p.gravity = grav
	p.direction = Vector2(0, -1)
	p.spread = 40.0
	p.initial_velocity_min = 10.0
	p.initial_velocity_max = 50.0
	p.tangential_accel_min = -70.0
	p.tangential_accel_max = 70.0
	p.scale_amount_min = size * 0.6
	p.scale_amount_max = size * 1.3
	p.local_coords = false
	p.color_ramp = Elements.ramp(cols)
	add_child(p)
	return p

## Once a frame: `at` where the palm is on the board, to know how the hand moves.
func tick(delta: float, at: Vector2) -> void:
	t += delta * (0.92 + 0.3 * (power - 1.0))
	if _at != Vector2.INF and delta > 0.0:
		var v := (at - _at) / delta
		wind = wind.lerp((v / 420.0).limit_length(1.7), 1.0 - exp(-delta / 0.07))      # the tip is left behind
	_at = at
	var P := sqrt(power)
	match course:
		"fire":
			_mat.set_shader_parameter("frame", fmod(t * 30.0, 4800.0))
			_mat.set_shader_parameter("wind", Vector2(-wind.x * 0.42 + 0.05 * sin(t * 1.3), 0.0))
			_mat.set_shader_parameter("gain", 1.6 + 0.9 * power)
			var r: ColorRect = _own[0]
			r.pivot_offset = Vector2(56, 204)
			r.scale = Vector2(P, 0.6 + 0.4 * power) * Vector2(1.0, 1.0 - 0.18 * minf(absf(wind.x), 1.0))
			glow = 1.0 + 0.13 * sin(t * 9.1) + 0.10 * sin(t * 21.7) + 0.06 * sin(t * 33.0)
		"frost":
			_freeze(delta)
			_air.set_shader_parameter("frame", fmod(t * 15.0, 4000.0))
			_air.set_shader_parameter("wind", Vector2(-wind.x * 0.8, 0.0))
			glow = 1.0
		"lightning":
			_strike(delta)
			var b := 0.0
			for q in _bolts:
				b = maxf(b, 1.0 - float(q[2]) / float(q[3]))
			glow = 0.30 + 1.0 * b * b
			queue_redraw()
		"water", "toxin":
			_mat.set_shader_parameter("clock", fmod(t, 900.0))
			_mat.set_shader_parameter("power", power)
			_mat.set_shader_parameter("wind", Vector2(-wind.x, wind.y))
			if _air != null:
				_air.set_shader_parameter("frame", fmod(t * 13.0, 4000.0))
				_air.set_shader_parameter("wind", Vector2(-wind.x * 0.7, 0.0))
			glow = 1.0
		"void":
			_mat.set_shader_parameter("clock", fmod(t, 900.0))
			_mat.set_shader_parameter("size", 10.5 * P * (1.0 + 0.04 * sin(t * 2.1)))
			queue_redraw()
			glow = 1.0

# ------------------------------------------------------------------ lightning
func _strike(delta: float) -> void:
	for b in _bolts:
		b[2] += delta
	_bolts = _bolts.filter(func(b): return float(b[2]) < float(b[3]))
	_next -= delta
	if _next > 0.0:
		return
	_surge = fmod(_surge + 1.0, 7.0)      # it comes in flurries, then waits
	_next = (rng.randf_range(0.030, 0.075) if _surge < 5.0 else rng.randf_range(0.12, 0.26)) / power
	var root := Vector2(rng.randf_range(-7, 7), rng.randf_range(-3, 3))
	var top := Vector2(rng.randf_range(-26, 26) - wind.x * 16.0, -rng.randf_range(44.0, 82.0) * (0.75 + 0.25 * power))
	var trunk := Elements.Stroke.path(root, top, 0.17, 2.6)
	_bolts.append([trunk, 1.15, 0.0, 0.17])
	for i in rng.randi_range(2, 4):
		var k := rng.randi_range(4, trunk.size() - 5)
		var way := (trunk[k + 2] - trunk[k - 2]).normalized().rotated(rng.randf_range(0.4, 1.1) * (1.0 if rng.randf() < 0.5 else -1.0))
		var arm := Elements.Stroke.path(trunk[k], trunk[k] + way * rng.randf_range(12.0, 34.0), 0.18, 2.4)
		_bolts.append([arm, 0.7, 0.0, 0.12])
		if arm.size() > 6 and rng.randf() < 0.7:
			_bolts.append([Elements.Stroke.path(arm[4], arm[4] + way.rotated(rng.randf_range(-1.0, 1.0)) * rng.randf_range(7.0, 15.0), 0.2, 2.4), 0.5, 0.0, 0.09])
	if not tips.is_empty():       # and it feels for his fingers
		for i in rng.randi_range(0, 2):
			_bolts.append([Elements.Stroke.path(trunk[rng.randi_range(1, 7)], tips[rng.randi() % tips.size()], 0.2, 2.4), 0.7, 0.0, 0.13])

## What it draws in: dust and threads of light off his fingers, the cuff and the book, going round as they fall.
func _draw_in() -> void:
	var mid := Vector2(0, -24)
	var from := [Vector2(14, 2), Vector2(-14, 4), Vector2(2, 8), Vector2(-24, 26), Vector2(20, 34)] + tips
	for i in 16:
		var T := 0.9 + 0.13 * (i % 5)
		var u := fposmod(t / T + i * 0.37, 1.0)
		var a: Vector2 = (from[i % from.size()] as Vector2) - mid + Vector2(sin(i * 3.7) * 7.0, cos(i * 2.3) * 5.0)
		var at := func(x: float) -> Vector2: return mid + (a * pow(1.0 - x, 0.8)).rotated(2.6 * x * x) 
		var line := PackedVector2Array([at.call(maxf(0.0, u - 0.07)), at.call(maxf(0.0, u - 0.035)), at.call(u)])
		Elements.wisp(self, line, 1.3, Color(0.27, 0.16, 0.44, 0.75 * smoothstep(0.0, 0.2, u) * (1.0 - smoothstep(0.85, 1.0, u))))

func _draw() -> void:
	if course == "void":
		_draw_in()
	if course != "lightning":
		return
	var tex := ElemFx._glow()
	var s := 62.0 * glow
	draw_texture_rect(tex, Rect2(-s, -34.0 - s, s * 2.0, s * 2.0), false, Color(0.42, 0.38, 1.0, 0.30 * glow))
	for b in _bolts:
		var a := 1.0 - float(b[2]) / float(b[3])
		a = a * sqrt(a)
		var w: float = b[1]
		for k in 4:
			draw_polyline(b[0], [Color(0.36, 0.30, 1.0, 0.055 * a), Color(0.48, 0.43, 1.0, 0.14 * a), Color(0.70, 0.67, 1.0, 0.42 * a), Color(1, 1, 1, a)][k], w * [11.0, 5.5, 2.4, 0.95][k], true)
	var h := 5.0 + 3.0 * glow
	draw_texture_rect(tex, Rect2(-h, -h, h * 2.0, h * 2.0), false, Color(0.92, 0.90, 1.0, 0.55 * glow))

# ------------------------------------------------------------------ frost
func _grow(i: int, born: float) -> Dictionary:
	var side: float = [0.0, -1.0, 1.0, -0.5, 0.62][i]
	return {"i": i, "x": side * 9.0, "lean": side * rng.randf_range(0.46, 0.74) + rng.randf_range(-0.08, 0.08), "h": rng.randf_range(60, 72) if i == 0 else rng.randf_range(34, 50),
		"w": rng.randf_range(8.0, 9.6) if i == 0 else rng.randf_range(5.2, 7.2), "tilt": rng.randf_range(-0.2, 0.45), "turn": rng.randf() * TAU, "born": born,
		"life": rng.randf_range(2.6, 5.2) + (2.0 if i == 0 else 0.0), "steps": rng.randi_range(3, 5)}

func _freeze(delta: float) -> void:
	var now := []
	for k in _shards.size():
		var s: Dictionary = _shards[k]
		s.born = float(s.born) + delta * (0.7 + 0.5 * power)
		if float(s.born) > float(s.life):       # it has grown as far as it can: it cracks off and falls
			var here := Vector2(s.x, 0) + Vector2.UP.rotated(s.lean) * float(s.h) * 0.45
			if is_inside_tree() and get_parent() != null:
				_fall(here, s)
			_shards[k] = _grow(int(s.i), 0.0)
			s = _shards[k]
		var g := clampf(float(s.born) / 1.1, 0.0, 1.0)
		var n := float(s.steps)
		var q: float = (floor(g * n) + smoothstep(0.6, 1.0, fposmod(g * n, 1.0))) / n      # in starts: a creak, a finger's breadth, a creak
		var shiver := sin(t * 70.0) * 0.5 if float(s.life) - float(s.born) < 0.3 else 0.0
		now.append([float(s.x) + shiver, -4.0, float(s.h) * q * sqrt(power), float(s.w) * (0.5 + 0.5 * q), float(s.lean) - wind.x * 0.04, s.tilt, s.turn, 0.0])
	Elements.set_ice(_mat, now)

func _fall(from: Vector2, s: Dictionary) -> void:
	var ln := float(s.h) * 0.55
	var w := float(s.w) * 0.75
	var r := Elements.ice(self, from, Vector2(ln, ln) * 2.4, Vector2(ln, ln) * 1.2, [[0, 0, ln, w, s.lean, 0.0, s.turn, 1.0]])
	var m: ShaderMaterial = r.material
	var vx := float(s.lean) * 34.0
	var tw := r.create_tween()
	tw.tween_method(func(u: float) -> void:
		var a: float = float(s.lean) + float(s.lean) * 5.0 * u
		r.position = from + Vector2(vx * u, -26.0 * u + 330.0 * u * u) - r.pivot_offset
		Elements.set_ice(m, [[-sin(a) * ln * 0.5, -cos(a) * ln * 0.5, ln, w, a, u * 3.0, float(s.turn) + u * 4.0, 1.0]])
		m.set_shader_parameter("fade", 1.0 - smoothstep(0.55, 0.8, u)), 0.0, 0.8, 0.8)
	tw.tween_callback(r.queue_free)
