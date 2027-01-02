extends Node2D
## The floor opens (2027-01-01; graders, the Riven Jarl's Open the Fissure: "no fissure opens"). A crack runs from where it is struck to under the last of them: black inside, its far lip lit by what is
## below, splinters of stone tipped up along it, a fork here and there; then it is fire's turn (the flames are set by MotionCues). It closes from its ends. MotionCues send("fissure").
const Self := preload("res://scripts/fissure_fx.gd")
var b := Vector2.ZERO      # from here
var secs := 0.4
var hold := 0.9
var wide := 15.0
var cold := false
var t := 0.0
var _mid := PackedVector2Array()
var _w := PackedFloat32Array()
var _forks := []
var _chips := []

static func open(L: Node, from: Vector2, to: Vector2, secs_: float, wide_ := 15.0, hold_ := 0.9, cold_ := false) -> void:
	var n := Self.new()
	n.position = from
	n.b = to - from
	n.secs = secs_
	n.hold = hold_
	n.wide = wide_
	n.cold = cold_
	var steps := maxi(8, int(n.b.length() / 26.0))
	var y := 0.0
	for i in steps + 1:
		var u := float(i) / steps
		y = clampf(y + randf_range(-5.5, 5.5), -8.0, 7.0)
		n._mid.append(n.b * u + Vector2(randf_range(-7.0, 7.0), y if i > 0 and i < steps else 0.0))
		n._w.append(randf_range(0.55, 1.0) * lerpf(1.0, 0.55, u))
		if i > 1 and i < steps and i % 4 == 2:
			var s := signf(n.b.x)
			n._forks.append([i, Vector2(s * randf_range(22.0, 46.0), randf_range(7.0, 12.0) * (1.0 if i % 8 == 2 else -1.0)), randf_range(0.3, 0.5)])
		if i > 0:
			n._chips.append([i, randf_range(-0.9, 0.9), randf_range(5.0, 11.0), -1.0 if i % 2 else 1.0])
	L.add_child(n)
	L.move_child(n, 0)      # it is in the floor: everything else of the blow is over it

func _process(dt: float) -> void:
	t += dt
	if t > secs + hold + 0.45:
		queue_free()
	queue_redraw()

func _draw() -> void:
	var n := _mid.size() - 1
	var head := clampf(t / secs, 0.0, 1.0) * n
	var shut := smoothstep(secs + hold, secs + hold + 0.45, t)
	var heat := 1.0 - 0.75 * smoothstep(secs + hold * 0.4, secs + hold, t)
	var hot := Color(0.62, 0.86, 1.0) if cold else Color(1.0, 0.56, 0.14)
	var deep := Color(0.20, 0.42, 0.62) if cold else Color(0.72, 0.18, 0.03)
	var top := PackedVector2Array()
	var low := PackedVector2Array()
	for i in n + 1:
		if float(i) > head + 1.0:
			break
		var since := clampf((head - i) / 3.5, 0.0, 1.0)
		var w := wide * _w[i] * since * (1.0 - shut) * (0.35 if i == 0 else 1.0)
		var p := _mid[i] if float(i) <= head else _mid[i - 1].lerp(_mid[i], head - (i - 1))
		top.append(p - Vector2(0, w * 0.5))
		low.append(p + Vector2(0, w * 0.34))
	if top.size() < 2:
		return
	for f in _forks:      # where it splits
		if head > float(f[0]) + 1.0:
			var q: Vector2 = _mid[f[0]]
			var grow := clampf((head - float(f[0]) - 1.0) / 3.0, 0.0, 1.0) * (1.0 - shut)
			var e: Vector2 = q + (f[1] as Vector2) * grow
			var m := q.lerp(e, 0.5) + Vector2(0, 3.0)
			draw_polyline(PackedVector2Array([q, m, e]), Color(0.05, 0.03, 0.03, 0.9), wide * float(f[2]) * 0.55)
			draw_polyline(PackedVector2Array([q, m]), Color(deep, 0.9 * heat), wide * float(f[2]) * 0.2)
	for i in top.size() - 1:
		var quad := PackedVector2Array([top[i], top[i + 1], low[i + 1], low[i]])
		if absf((quad[2] - quad[0]).cross(quad[3] - quad[1])) < 1.5:
			draw_line(top[i], top[i + 1], Color(0.05, 0.03, 0.03), 2.0)
			continue
		draw_primitive(quad, PackedColorArray([Color(0.03, 0.02, 0.02), Color(0.03, 0.02, 0.02), Color(deep, 1.0) * lerpf(0.45, 1.0, heat), Color(deep, 1.0) * lerpf(0.45, 1.0, heat)]), PackedVector2Array())
		draw_line(low[i], low[i + 1], Color(hot, 0.95 * heat), 2.6)      # the lip nearest us is lit from below
		draw_line(low[i] + Vector2(0, 2.4), low[i + 1] + Vector2(0, 2.4), Color(0.05, 0.03, 0.03, 0.85), 1.7)
		draw_line(top[i], top[i + 1], Color(0.05, 0.03, 0.03), 2.4)
	for c in _chips:      # stones it has lifted along its edge
		var i: int = c[0]
		if head < float(i) + 1.0 or i >= top.size():
			continue
		var up := clampf((head - i - 1.0) / 2.0, 0.0, 1.0) * (1.0 - shut)
		var s: float = float(c[2]) * up
		var q := (top[i] if float(c[3]) < 0.0 else low[i]) + Vector2(4.0, 0.0)
		var d := Vector2.from_angle(float(c[1]) * 0.5)
		var tri := PackedVector2Array([q - d * s, q + d * s, q + Vector2(s * 0.3 * float(c[1]), -s * 0.95)])
		if absf((tri[1] - tri[0]).cross(tri[2] - tri[0])) > 2.0:
			draw_colored_polygon(tri, Color(0.24, 0.21, 0.19))
			draw_polyline(PackedVector2Array([tri[0], tri[2], tri[1]]), Color(0.05, 0.04, 0.04), 1.6)
