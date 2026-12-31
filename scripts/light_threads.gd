extends Node2D
## What leaves the Vessel's open hand and the Oracle's glass. LIGHT: a handful of bright threads that rise out of the palm, go over the heads of whoever stands
## between, and come down together into one place. SAND: the same way, poured: a rope of grains that falls apart as it lands. Drawn, never a texture pulled
## out of shape. Nothing here crosses a friend's body: the way is always a bow, higher the farther it goes.
const Self := preload("res://scripts/light_threads.gd")
const GOLD := Color(1.0, 0.80, 0.42)
const PALE := Color(1.0, 0.95, 0.80)

var a := Vector2.ZERO
var b := Vector2.ZERO
var dur := 0.3
var sand := false
var t := 0.0
var _way := []       # one for each thread: [rise, side, late, phase]
var _bits := []      # what is left at the place it struck: [pos, vel, life, size]
var _landed := false
var _rng := RandomNumberGenerator.new()

static func send(layer: Node, from: Vector2, to: Vector2, secs: float, is_sand := false, big := false) -> void:
	var n := Self.new()
	n.a = from
	n.b = to
	n.dur = secs
	n.sand = is_sand
	n.z_index = 6
	if not is_sand:
		var m := CanvasItemMaterial.new()
		m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		n.material = m
	n._rng.seed = int(from.x * 7.0 + to.x * 13.0) + 5
	for i in (64 if is_sand else (8 if big else 6)):
		n._way.append([n._rng.randf_range(0.82, 1.16), n._rng.randf_range(-1.0, 1.0), n._rng.randf_range(0.0, 0.42 if is_sand else 0.16), n._rng.randf() * TAU, n._rng.randf_range(0.7, 1.3)])
	layer.add_child(n)
	await layer.get_tree().create_timer(secs * 1.16).timeout

func _point(w: Array, u: float) -> Vector2:
	var d := b - a
	var up := clampf(absf(d.x) * 0.34, 40.0, 128.0) * float(w[0])
	var m := a + d * 0.42 + Vector2(0, -up * 2.0 + minf(0.0, d.y) * 0.3) + Vector2(0, float(w[1]) * 26.0)
	var p := a.lerp(m, u).lerp(m.lerp(b, u), u)
	return p + Vector2(0, sin(u * 9.0 + float(w[3])) * 5.0 * sin(u * PI)) + Vector2(float(w[1]) * 7.0, 0) * u

func _process(delta: float) -> void:
	t += delta
	if not _landed and t >= dur * 1.16:
		_landed = true
		for i in (22 if sand else 12):
			var ang := _rng.randf_range(-PI * 0.95, -PI * 0.05)
			_bits.append([b + Vector2(_rng.randf_range(-9, 9), _rng.randf_range(-12, 12)), Vector2(cos(ang), sin(ang)) * (_rng.randf_range(40, 150) if sand else _rng.randf_range(14, 60)), _rng.randf_range(0.35, 0.8), _rng.randf_range(1.2, 2.6)])
	for q in _bits:
		q[0] += q[1] * delta
		q[1].y += (520.0 if sand else -18.0) * delta
		q[1] *= 1.0 - 1.6 * delta
		q[2] -= delta
	if t > dur * 1.16 + 0.9:
		queue_free()
	queue_redraw()

func _draw() -> void:
	if sand:
		for w in _way:
			var u := (t / dur - float(w[2])) / 0.74
			for k in 3:      # each grain with two behind it
				var v := u - 0.035 * k
				if v > 0.0 and v < 1.0:
					var r := (3.2 - 0.6 * k) * float(w[4])
					if k == 0:      # a dark edge, or it is lost before a bright window; and some of them glint
						draw_circle(_point(w, v), r + 1.3, Color(0.30, 0.18, 0.06, 0.55))
					draw_circle(_point(w, v), r, Color(0.93, 0.74, 0.36, (0.95 - 0.28 * k) * minf(1.0, v * 8.0)))
					if k == 0 and sin(t * 40.0 + float(w[3]) * 3.0) > 0.55:
						draw_circle(_point(w, v), r * 0.6, Color(1.0, 0.97, 0.82))
	else:
		for w in _way:
			var head := clampf((t / dur - float(w[2])), 0.0, 1.0)
			var tail := clampf((t / dur - float(w[2]) - 0.46) / 0.9, 0.0, 1.0)
			if head <= 0.0 or tail >= 0.999:
				continue
			_thread(w, tail, head, 6.5 * float(w[4]), Color(GOLD, 0.16))
			_thread(w, tail, head, 3.0 * float(w[4]), Color(GOLD, 0.42))
			_thread(w, tail, head, 1.3 * float(w[4]), Color(PALE, 0.95))
			if head < 1.0:
				draw_circle(_point(w, head), 3.4, Color(PALE, 0.5))
	for q in _bits:
		if q[2] > 0.0:
			draw_circle(q[0], q[3], Color(0.90, 0.80, 0.56, minf(1.0, q[2] * 3.0)) if sand else Color(PALE, minf(0.9, q[2] * 1.8)))
	if _landed and not sand:      # a soft bloom where it goes in, no ring
		var s := (t - dur * 1.16) / 0.5
		if s < 1.0:
			for i in 7:
				draw_circle(b, lerpf(10.0, 58.0, sqrt(s)) * (1.0 - i / 8.0), Color(GOLD, 0.075 * (1.0 - s)))

## A thread from u0 to u1 of its way: nothing at the tail, full just behind its head, and a point in front.
func _thread(w: Array, u0: float, u1: float, wide: float, col: Color) -> void:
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
		draw_primitive(PackedVector2Array([up[i], up[i + 1], dn[i + 1], dn[i]]), PackedColorArray([c0, c1, c1, c0]), PackedVector2Array())
