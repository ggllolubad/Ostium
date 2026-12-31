class_name HandCourse
extends Node2D
## The course an Elementalist holds, alive in the hand (Cole, 2026-12-30: "instead of [...] just bobbing up and down, I want it to be an actually
## animated movement. Fire is moving like how fire does, electricity is crackling and branching out"). It takes the place of the picture on
## the "sign" bone. Fire climbs and tears; water turns over itself and throws drops; the void's edge tears and knits; frost grows a crystal at a
## time until one snaps; lightning strikes anew a dozen times a second and reaches for his fingers; the toxin's pod breathes, splits and drips.
## It stands in the palm and up, whichever way the hand is turned, leans in the wind of the hand's own movement, and swells when it is fed.
## Space: the rig's grid px, the palm at the origin.

const SH := preload("res://shaders/hand_course.gdshader")
const KINDS := {"fire": 0, "water": 1, "void": 2}
const BEADS := [["fire", Color("b8402c")], ["frost", Color("a9c8d6")], ["lightning", Color("d2a24a")], ["water", Color("3f62a8")], ["toxin", Color("7d9a4a")], ["void", Color("5c3a80")]]
const INK := Color("1a120e")

var course := ""
var power := 1.0          # 1 held, up to about 2 as he feeds it
var t := 0.0
var wind := Vector2.ZERO
var tips: Array = []      # where his fingertips are (this space), for the sparks that jump to them
var _at := Vector2.INF
var _rect: ColorRect
var _mat: ShaderMaterial
var _glow: Sprite2D
var _mist: CPUParticles2D
var _bolts: Array = []    # [points, width, age, life]
var _next := 0.0
var _shards: Array = []   # frost: {x, lean, h, w, born, life}
var _loose: Array = []    # pieces come off: {p, v, a, va, h, w, age}
var rng := RandomNumberGenerator.new()

func _init() -> void:
	rng.randomize()
	t = rng.randf() * 30.0
	_glow = Sprite2D.new()
	_glow.texture = ElemFx._glow()
	_glow.material = ElemFx._additive()
	_glow.show_behind_parent = true
	add_child(_glow)
	_rect = ColorRect.new()
	_rect.size = Vector2(150, 190)
	_rect.position = -Vector2(75, 165)
	_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_mat = ShaderMaterial.new()
	_mat.shader = SH
	_mat.set_shader_parameter("seed", rng.randf() * 20.0)
	_rect.material = _mat
	_rect.show_behind_parent = true
	add_child(_rect)

func set_course(c: String) -> void:
	if c == course:
		return
	course = c
	_rect.visible = KINDS.has(c)
	if KINDS.has(c):
		_mat.set_shader_parameter("kind", KINDS[c])
	_bolts = []
	_shards = []
	_loose = []
	if _mist != null:
		_mist.queue_free()
		_mist = null
	match c:
		"fire":
			_mist = _motes([Color("ffd47a"), Color("ff8a2a"), Color("8a1c08", 0.0)], 9, 0.75, Vector2(0, -95), 0.028, 12.0)
			_mist.position = Vector2(0, -34)
		"frost":
			_mist = _motes([Color(0.86, 0.95, 1.0, 0.0), Color(0.86, 0.95, 1.0, 0.3), Color(0.8, 0.92, 1.0, 0.0)], 9, 1.5, Vector2(0, 26), 0.32, 14.0, true)
			_mist.position = Vector2(0, -12)
			for i in 5:
				_shards.append(_grow(i, rng.randf_range(-0.4, 1.2)))
		"toxin":
			_mist = _motes([Color("c8e07a", 0.0), Color("a9cc4c", 0.75), Color("6c8a2c", 0.0)], 8, 1.5, Vector2(4, -17), 0.035, 13.0)
			_mist.position = Vector2(0, -40)

func _motes(cols: Array, n: int, life: float, grav: Vector2, size: float, r: float, puff := false) -> CPUParticles2D:
	var p := CPUParticles2D.new()
	p.amount = maxi(3, Gfx.particles(n))
	p.lifetime = life
	p.texture = ElemFx._puff() if puff else ElemFx._glow()
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_SPHERE
	p.emission_sphere_radius = r
	p.gravity = grav
	p.spread = 180.0
	p.initial_velocity_min = 2.0
	p.initial_velocity_max = 12.0
	p.scale_amount_min = size * 0.6
	p.scale_amount_max = size * 1.3
	p.local_coords = false
	var g := Gradient.new()
	g.colors = PackedColorArray(cols)
	g.offsets = PackedFloat32Array([0.0, 0.35, 1.0])
	p.color_ramp = g
	add_child(p)
	return p

## Once a frame: `at` where the palm is on the board, to know how the hand moves.
func tick(delta: float, at: Vector2) -> void:
	t += delta * (0.9 + 0.35 * (power - 1.0))
	if _at != Vector2.INF and delta > 0.0:
		var v := (at - _at) / delta
		wind = wind.lerp((v / 420.0).limit_length(1.7), 1.0 - exp(-delta / 0.07))      # the tip is left behind
	_at = at
	_mat.set_shader_parameter("clock", t)
	_mat.set_shader_parameter("power", power)
	_mat.set_shader_parameter("wind", Vector2(-wind.x, wind.y))
	var c: Color = Vfx.EL.get(course, Color.WHITE)
	var flick := 1.0
	if course == "fire":
		flick = 0.9 + 0.1 * sin(t * 9.1) + 0.07 * sin(t * 21.7)
	elif course == "lightning":
		flick = 0.35 + (0.75 if not _bolts.is_empty() and float(_bolts[0][2]) < 0.05 else 0.1)
	_glow.position = Vector2(0, -34)
	_glow.scale = Vector2.ONE * 0.62 * power * (0.94 + 0.06 * flick)
	_glow.modulate = Color(c, (0.34 if course != "void" else 0.16) * flick)
	if course == "lightning":
		_strike(delta)
	elif course == "frost":
		_freeze(delta)
	queue_redraw()

# ------------------------------------------------------------------ lightning
## Broken the way lightning breaks: halved and pushed aside, each half again by less.
func _jag(a: Vector2, b: Vector2, much: float, deep := 4) -> PackedVector2Array:
	var line: Array = [a, b]
	var side := (b - a).orthogonal().normalized()
	var amp := a.distance_to(b) * much
	for i in deep:
		var finer: Array = [line[0]]
		for q in range(1, line.size()):
			finer.append((line[q - 1] as Vector2).lerp(line[q], rng.randf_range(0.34, 0.66)) + side * rng.randf_range(-1.0, 1.0) * amp)
			finer.append(line[q])
		line = finer
		amp *= 0.55
	return PackedVector2Array(line)

func _strike(delta: float) -> void:
	for b in _bolts:
		b[2] += delta
	_bolts = _bolts.filter(func(b): return float(b[2]) < float(b[3]))
	_next -= delta
	if _next > 0.0:
		return
	_next = rng.randf_range(0.045, 0.12) / power
	var root := Vector2(rng.randf_range(-4, 4), 4)
	var h := rng.randf_range(52.0, 80.0) * (0.75 + 0.25 * power)
	var top := Vector2(rng.randf_range(-20, 20) - wind.x * 14.0, -h)
	var trunk := _jag(root, top, 0.2, 4)
	_bolts.append([trunk, 2.1, 0.0, 0.13])
	for i in rng.randi_range(3, 5):       # it forks, and the forks fork
		var k := rng.randi_range(3, trunk.size() - 4)
		var from := trunk[k]
		var way := (trunk[k + 2] - trunk[k - 2]).normalized().rotated(rng.randf_range(0.45, 1.15) * (1.0 if rng.randf() < 0.5 else -1.0))
		var arm := _jag(from, from + way * rng.randf_range(12.0, 36.0), 0.24, 3)
		_bolts.append([arm, 1.25, 0.0, 0.1])
		if rng.randf() < 0.6:
			var f2 := arm[4]
			_bolts.append([_jag(f2, f2 + way.rotated(rng.randf_range(-1.0, 1.0)) * rng.randf_range(8.0, 16.0), 0.2, 2), 1.0, 0.0, 0.08])
	if not tips.is_empty() and rng.randf() < 0.55:       # and it feels for his fingers
		var f: Vector2 = tips[rng.randi() % tips.size()]
		_bolts.append([_jag(trunk[rng.randi_range(1, 5)], f, 0.22, 3), 1.2, 0.0, 0.12])

## A stroke that thins to nothing at its end, with hard corners: its dark edge, the burning yellow, the white heart.
func _stroke(pts: PackedVector2Array, w: float, pass_i: int, a: float) -> void:
	var n := pts.size()
	for i in n - 1:
		var k := 1.0 - float(i) / n
		var ww: float = w * (0.25 + 0.75 * k)
		var c: Color = [Color("2a1a06", 0.75 * a), Color("ffc93c", a), Color(1.0, 1.0, 0.94, a)][pass_i]
		ww = [ww + 1.9, ww + 0.5, ww * 0.42][pass_i]
		if pass_i == 2 and ww < 0.35:
			continue
		draw_line(pts[i], pts[i + 1] + (pts[i + 1] - pts[i]).normalized() * ww * 0.25, c, ww, true)

# ------------------------------------------------------------------ frost
func _grow(i: int, born: float) -> Dictionary:
	var side: float = [0.0, -1.0, 1.0, -0.55, 0.6][i]
	return {"i": i, "x": side * 9.0, "lean": side * rng.randf_range(0.42, 0.66), "h": rng.randf_range(48, 60) if i == 0 else rng.randf_range(25, 41), "w": rng.randf_range(6.5, 8.5) if i == 0 else rng.randf_range(4.0, 6.0),
		"born": born, "life": rng.randf_range(1.3, 2.6) + (0.9 if i == 0 else 0.0), "steps": rng.randi_range(3, 5)}

func _freeze(delta: float) -> void:
	for k in _shards.size():
		var s: Dictionary = _shards[k]
		s.born = float(s.born) + delta * (0.8 + 0.4 * power)
		if float(s.born) > float(s.life):       # it has grown as far as it can: it cracks off and falls
			_loose.append({"p": Vector2(s.x, -6) + Vector2.UP.rotated(s.lean) * float(s.h) * 0.45, "v": Vector2(float(s.lean) * 50.0 + rng.randf_range(-12, 12), -34.0), "a": float(s.lean), "va": rng.randf_range(-5, 5), "h": float(s.h) * 0.62, "w": float(s.w) * 0.8, "age": 0.0})
			_shards[k] = _grow(int(s.i), 0.0)
	for l in _loose:
		l.age += delta
		l.v += Vector2(0, 210) * delta
		l.p += l.v * delta
		l.a += l.va * delta
	_loose = _loose.filter(func(l): return float(l.age) < 0.75)

func _crystal(at: Vector2, lean: float, h: float, w: float, a := 1.0, gleam := -1.0) -> void:
	if h < 2.0:
		return
	var x := Transform2D(lean, at)
	var L := x * Vector2(-w, -h * 0.12)
	var R := x * Vector2(w, -h * 0.12)
	var LT := x * Vector2(-w * 0.82, -h * 0.74)
	var RT := x * Vector2(w * 0.86, -h * 0.68)
	var T := x * Vector2(-w * 0.08, -h)
	var F := x * Vector2(w * 0.22, h * 0.02)
	var M := x * Vector2(w * 0.16, -h * 0.7)
	draw_colored_polygon(PackedVector2Array([L, LT, T, M, F]), Color("dff0f6", a))
	draw_colored_polygon(PackedVector2Array([F, M, T, RT, R]), Color("7fa9c4", a))
	draw_colored_polygon(PackedVector2Array([M, T, RT]), Color("b4d3e2", a))
	if gleam >= 0.0 and gleam <= 1.0:       # light runs up the lit face
		var g0 := x * Vector2(-w * 0.8, -h * (0.12 + 0.55 * gleam))
		var g1 := x * Vector2(w * 0.18, -h * (0.05 + 0.6 * gleam))
		draw_line(g0, g1, Color(1, 1, 1, a * sin(PI * gleam)), 2.4, true)
	draw_polyline(PackedVector2Array([L, LT, T, RT, R, F, L]), Color("16242e", a), 1.5, true)
	draw_polyline(PackedVector2Array([F, M, T]), Color("2c475a", a * 0.8), 0.9, true)

# ------------------------------------------------------------------ drawing
func _draw() -> void:
	_beads(false)
	match course:
		"lightning":
			for pass_i in 3:
				for b in _bolts:
					var fade := 1.0 - float(b[2]) / float(b[3])
					_stroke(b[0], float(b[1]) * (0.5 + 0.5 * fade), pass_i, fade)
			draw_circle(Vector2(0, 2), 4.2 * power, Color("20160a"))
			draw_circle(Vector2(0, 2), 3.2 * power, Color("ffc93c"))
			draw_circle(Vector2(-0.6, 1.2), 2.0 * power, Color("fff6d2"))
		"frost":
			var by_h := _shards.duplicate()
			by_h.sort_custom(func(a, b): return absf(float(a.lean)) > absf(float(b.lean)))
			for s in by_h:
				var g := clampf(float(s.born) / 0.65, 0.0, 1.0)
				# it grows in starts: a creak, a hand's breadth, a creak
				var n := float(s.steps)
				var k: float = (floor(g * n) + smoothstep(0.55, 1.0, fposmod(g * n, 1.0))) / n
				var left := float(s.life) - float(s.born)
				var shiver := sin(t * 70.0) * 0.6 if left < 0.28 else 0.0
				_crystal(Vector2(float(s.x) + shiver, 2), float(s.lean) - wind.x * 0.05, float(s.h) * k * sqrt(power), float(s.w) * (0.5 + 0.5 * k), 1.0, fposmod(t * 0.45 + float(s.i) * 0.31, 2.2) * 1.4)
			# rime over the root of them, and a rough edge to it
			var rime := PackedVector2Array()
			for i in 13:
				var a := PI * i / 12.0
				rime.append(Vector2(-cos(a) * 16.0, 3.0 - sin(a) * (6.0 + 2.2 * sin(i * 2.3))))
			for i in 9:
				rime.append(Vector2(16.0 - i * 4.0, 3.0 + (5.0 + 2.0 * sin(i * 1.9 + 1.0) if i % 2 == 1 else 1.5)))
			draw_colored_polygon(rime, Color("c3dce8"))
			draw_polyline(rime + PackedVector2Array([rime[0]]), Color("16242e"), 1.4, true)
			for l in _loose:
				_crystal(l.p, l.a, l.h, l.w, 1.0 - smoothstep(0.45, 0.75, float(l.age)))
		"toxin":
			_pod()
	_beads(true)

func _pod() -> void:
	# it draws a long breath, splits with it, and shuts
	var br := pow(0.5 + 0.5 * sin(t * 3.1), 1.4)
	var beat := pow(maxf(0.0, sin(t * 3.1 + 0.5)), 4.0)
	var c := Vector2(-wind.x * 4.0, -34.0)
	var H := 27.0 * (0.9 + 0.1 * power) + 2.6 * br
	var W := (12.5 + 6.5 * br) * sqrt(power)
	var gape := (0.9 + 8.6 * br) * power
	var skin := PackedVector2Array()
	var slit := PackedVector2Array()
	var N := 26
	for i in N:
		var a := TAU * i / N
		var lump := 1.0 + 0.085 * sin(a * 3.0 + t * 2.6) + 0.055 * sin(a * 5.0 - t * 3.9)
		skin.append(c + Vector2(sin(a) * W * lump, -cos(a) * H * lump * (1.0 if cos(a) > 0.0 else 0.93)))
	for i in N:
		var a := TAU * i / N
		slit.append(c + Vector2(sin(a) * gape * (1.0 + 0.16 * sin(a * 6.0 + t * 3.0)), -cos(a) * H * 0.72))
	# the drip first: it hangs from under the pod, thins, and lets go
	var u := fposmod(t * 0.62, 1.0)
	var foot := c + Vector2(1.0, H * 0.9)
	var ln := 24.0 * smoothstep(0.0, 0.62, u)
	if u < 0.66:
		var thick := lerpf(3.4, 1.0, smoothstep(0.1, 0.62, u))
		draw_line(foot, foot + Vector2(0, ln), INK, thick + 2.4, true)
		draw_line(foot, foot + Vector2(0, ln), Color("9ab83c"), thick, true)
	var bead := foot + Vector2(0, ln + 260.0 * pow(maxf(0.0, u - 0.62), 2.0))
	if u < 0.9:
		draw_circle(bead, 4.0 * smoothstep(0.0, 0.3, u) + 1.0, INK)
		draw_circle(bead, 4.0 * smoothstep(0.0, 0.3, u), Color("a8c844"))
		draw_circle(bead + Vector2(-1.0, -1.2), 1.1 * smoothstep(0.0, 0.3, u), Color("e8f4b0"))
	draw_colored_polygon(skin, Color("56732c"))
	var lit := PackedVector2Array()
	for q in skin:
		lit.append(c + ((q as Vector2) - c) * 0.82 + Vector2(-2.6, -2.4))
	draw_colored_polygon(lit, Color("7f9f40"))
	for s in [-1.0, 1.0]:      # veins that fill with each beat
		for k in 3:
			var y := lerpf(-0.5, 0.5, k / 2.0)
			var p0 := c + Vector2(s * gape, y * H)
			var p1 := c + Vector2(s * W * 0.86 * sqrt(1.0 - y * y * 0.9), y * H * 1.15 - 3.0)
			draw_polyline(PackedVector2Array([p0, p0.lerp(p1, 0.5) + Vector2(0, -2.0), p1]), Color("c6dc6a").lerp(Color("41591e"), 1.0 - beat), 1.0 + beat, true)
	draw_colored_polygon(slit, Color("1c1408"))
	for k in 4:
		var sp := c + Vector2(sin(k * 2.1 + t * 0.8) * gape * 0.28, lerpf(-0.48, 0.5, k / 3.0) * H)
		draw_circle(sp, 2.5 + 0.7 * beat, Color("6b4a24"))
		draw_circle(sp + Vector2(-0.7, -0.7), 0.9, Color("c79a58"))
	draw_polyline(slit + PackedVector2Array([slit[0]]), INK, 1.5, true)
	draw_polyline(skin + PackedVector2Array([skin[0]]), INK, 1.8, true)
	var stem := c + Vector2(0, -H)
	draw_polyline(PackedVector2Array([stem, stem + Vector2(2.0 + sin(t * 1.7) * 2.0, -6.0), stem + Vector2(-1.0 + sin(t * 1.7 - 0.7) * 5.0, -12.0)]), INK, 3.4, true)
	draw_polyline(PackedVector2Array([stem, stem + Vector2(2.0 + sin(t * 1.7) * 2.0, -6.0), stem + Vector2(-1.0 + sin(t * 1.7 - 0.7) * 5.0, -12.0)]), Color("7f9f40"), 1.6, true)

## The six beads go round it, half their way behind.
func _beads(front: bool) -> void:
	for i in BEADS.size():
		if String(BEADS[i][0]) == course:
			continue
		var a := t * 0.62 + TAU * i / BEADS.size()
		if (sin(a) > 0.0) != front:
			continue
		var p := Vector2(cos(a) * 34.0, -34.0 + sin(a) * 17.0) - wind * Vector2(5, 0)
		var r := 1.7 + 0.35 * sin(a)
		draw_circle(p, r + 0.9, INK)
		draw_circle(p, r, BEADS[i][1])
		draw_circle(p + Vector2(-0.6, -0.7), r * 0.34, (BEADS[i][1] as Color).lightened(0.6))
