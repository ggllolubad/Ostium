extends Node2D
## What leaves the Vessel's open hand and the Oracle's glass. LIGHT: a handful of bright threads that rise out of the palm, go over the heads of whoever stands
## between, and come down together into one place. SAND: the same way, poured: a rope of fine grains and dust that falls apart as it lands. Drawn, never a texture pulled
## out of shape. Nothing here crosses a friend's body: the way is always a bow, higher the farther it goes.
const Self := preload("res://scripts/light_threads.gd")
const GOLD := Color(1.0, 0.80, 0.42)
const PALE := Color(1.0, 0.95, 0.80)

var a := Vector2.ZERO
var b := Vector2.ZERO
var dur := 0.3
var sand := false
var soft := false      # for a friend: it comes to rest over him, nothing strikes
var under: Node2D      # the same threads in amber, laid on and not added: light added to a bright window was not to be seen
var t := 0.0
var _way := []       # one for each thread: [rise, side, late, phase]
var _bits := []      # what is left at the place it struck: [pos, vel, life, size]
var _landed := false
var _rng := RandomNumberGenerator.new()

class Under extends Node2D:
	var of: Node2D
	func _draw() -> void:
		of.draw_under(self)

static func send(layer: Node, from: Vector2, to: Vector2, secs: float, is_sand := false, big := false, gentle := false) -> void:
	var n := Self.new()
	n.a = from
	n.b = to
	n.dur = secs
	n.sand = is_sand
	n.soft = gentle
	n.z_index = 6
	if not is_sand:
		n.under = Under.new()
		n.under.of = n
		n.under.show_behind_parent = true
		n.add_child(n.under)
		var m := CanvasItemMaterial.new()
		m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		n.material = m
	n._rng.seed = int(from.x * 7.0 + to.x * 13.0) + 5
	if is_sand:      # hundreds, and fine: sixty big round ones were coins (Cole, 2026-12-31)
		for i in (520 if big else 380):
			n._way.append([n._rng.randfn(1.0, 0.045), n._rng.randfn(0.0, 0.42), n._rng.randf_range(0.0, 0.46), n._rng.randf() * 0.7, n._rng.randf_range(0.7, 1.35)])
	else:
		for i in (13 if big else 8):
			n._way.append([n._rng.randf_range(0.82, 1.16), n._rng.randf_range(-1.0, 1.0), n._rng.randf_range(0.0, 0.16), n._rng.randf() * TAU, n._rng.randf_range(0.7, 1.3)])
	layer.add_child(n)
	await layer.get_tree().create_timer(secs * 1.16).timeout

func _point(w: Array, u: float) -> Vector2:
	var d := b - a
	var up := clampf(absf(d.x) * 0.42, 58.0, 156.0) * float(w[0])
	var m := a + d * 0.42 + Vector2(0, -up * 2.0 + minf(0.0, d.y) * 0.3) + Vector2(0, float(w[1]) * 26.0)
	var p := a.lerp(m, u).lerp(m.lerp(b, u), u)
	return p + Vector2(0, sin(u * 9.0 + float(w[3])) * 5.0 * sin(u * PI)) + Vector2(float(w[1]) * 7.0, 0) * u

func _process(delta: float) -> void:
	t += delta
	if not _landed and t >= dur * 1.16:
		_landed = true
		for i in (130 if sand else (0 if soft else 20)):
			var ang := _rng.randf_range(-PI * 0.95, -PI * 0.05)
			_bits.append([b + Vector2(_rng.randf_range(-9, 9), _rng.randf_range(-12, 12)), Vector2(cos(ang), sin(ang)) * (_rng.randf_range(20, 130) if sand else _rng.randf_range(40, 190)), _rng.randf_range(0.35, 0.8), _rng.randf_range(0.6, 1.2) if sand else _rng.randf_range(0.5, 1.1)])
	for q in _bits:
		q[0] += q[1] * delta
		q[1].y += (520.0 if sand else -18.0) * delta
		q[1] *= 1.0 - (1.6 if sand else 4.2) * delta
		q[2] -= delta
	if t > dur * 1.16 + 0.9:
		queue_free()
	queue_redraw()
	if under != null:
		under.queue_redraw()

func draw_under(on: Node2D) -> void:
	for w in _way:
		var s := _span(w)
		if s.y > 0.0 and s.x < 0.999:
			_thread(w, s.x, s.y, 5.5 * float(w[4]), Color(0.62, 0.34, 0.07, 0.30), on)
			_thread(w, s.x, s.y, 2.6 * float(w[4]), Color(0.86, 0.55, 0.16, 0.80), on)

func _span(w: Array) -> Vector2:
	return Vector2(clampf((t / dur - float(w[2]) - 0.46) / 0.9, 0.0, 1.0), clampf((t / dur - float(w[2])), 0.0, 1.0))

func _draw() -> void:
	if sand:
		# the pour itself, a soft rope of dust, dark under pale so that it shows before a bright window as well as before a dark wall
		var h := clampf(t / dur / 0.70, 0.0, 1.0)
		var e := clampf((t / dur - 0.40) / 0.74, 0.0, 1.0)
		if h > e:
			var mean := [1.0, 0.0, 0.0, 0.35, 1.0]
			_thread(mean, e, h, 20.0, Color(0.36, 0.27, 0.16, 0.16))
			_thread(mean, e, h, 12.0, Color(0.72, 0.60, 0.40, 0.20))
			_thread(mean, e, h, 5.0, Color(0.84, 0.74, 0.54, 0.34))
		for w in _way:
			var u := (t / dur - float(w[2])) / 0.70
			if u <= 0.0 or u >= 1.0:
				continue
			var p := _point(w, u)
			var way := (p - _point(w, maxf(0.0, u - 0.02))).normalized()
			var k := float(w[4])
			var shade := Color(0.55, 0.42, 0.25).lerp(Color(0.93, 0.85, 0.66), (k - 0.7) / 0.65)      # each grain its own dun, some catch the light
			draw_line(p - way * 4.2 * k, p, Color(shade, 0.92 * minf(1.0, u * 10.0)), 1.5 * k)
	else:
		for w in _way:
			var head := clampf((t / dur - float(w[2])), 0.0, 1.0)
			var tail := clampf((t / dur - float(w[2]) - 0.46) / 0.9, 0.0, 1.0)
			if head <= 0.0 or tail >= 0.999:
				continue
			_thread(w, tail, head, 6.5 * float(w[4]), Color(GOLD, 0.16))
			_thread(w, tail, head, 3.0 * float(w[4]), Color(GOLD, 0.42))
			_thread(w, tail, head, 1.3 * float(w[4]), Color(PALE, 0.95))
	for q in _bits:
		if q[2] <= 0.0:
			continue
		if sand:
			draw_circle(q[0], q[3], Color(0.80, 0.69, 0.48, minf(0.95, q[2] * 3.0)))
		else:      # splinters of light, thin ones (a dozen white discs were beads)
			var v_: Vector2 = q[1]
			var k_ := minf(1.0, float(q[2]) * 2.2)
			Elements.wisp(self, PackedVector2Array([q[0] - v_ * 0.075 * k_, q[0] - v_ * 0.045 * k_ + v_.orthogonal() * 0.006, q[0] - v_ * 0.018 * k_ + v_.orthogonal() * 0.005, q[0]]), q[3] * 2.3 * k_, Color(GOLD.lerp(PALE, k_), 0.9), true)
	if _landed and not sand:      # a soft bloom where it goes in, no ring
		var s := (t - dur * 1.16) / 0.5
		if s < 1.0:
			for i in 7:
				draw_circle(b, lerpf(10.0, 58.0, sqrt(s)) * (1.0 - i / 8.0), Color(GOLD, 0.075 * (1.0 - s)))

## A thread from u0 to u1 of its way: nothing at the tail, full just behind its head, and a point in front.
func _thread(w: Array, u0: float, u1: float, wide: float, col: Color, on: Node2D = null) -> void:
	const N := 22
	var up := PackedVector2Array()
	var dn := PackedVector2Array()
	for i in N + 1:
		var f := float(i) / N
		var u := lerpf(u0, u1, f)
		var p := _point(w, u)
		var q := _point(w, minf(u + 0.01, 1.02)) - _point(w, u - 0.01)
		var side := q.orthogonal().normalized() * wide * 0.5 * pow(f, 0.8) * (1.0 if f < 0.93 else sqrt(maxf(0.0, (1.0 - f) / 0.07)))
		up.append(p + side)
		dn.append(p - side)
	for i in N:      # four corners at a time: a long thin shape in one piece does not always fill
		var f := float(i) / N
		var c0 := Color(col, col.a * f)
		var c1 := Color(col, col.a * (f + 1.0 / N))
		(on if on != null else self).draw_primitive(PackedVector2Array([up[i], up[i + 1], dn[i + 1], dn[i]]), PackedColorArray([c0, c1, c1, c0]), PackedVector2Array())
