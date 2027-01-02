extends Node2D
## The stroke of a great bell, seen (2027-01-01; graders on the Crucible and the Bell Below: "nothing was seen to reach them"). No drawn circle: a front of pressure runs out through the
## air, and is seen only in what it shakes: short torn strokes that stand across its way, never closed, thinner the farther it has come; dust (or spray) that jumps off the floor as it
## passes; grit that hangs and falls after it. MotionCues "clang" (from a place) and send("clang") (it is with the nearest of them as the blow lands).
const Self := preload("res://scripts/clang_fx.gd")
var far := 800.0        # px it runs
var secs := 0.5
var way := 0.0          # 1 or -1: only to that side; 0 both
var of := "dust"
var hard := 1.0
var floor_y := 0.0
var t := 0.0
var _s := []
var _next := 0.0

static func ring(L: Node, p: Vector2, floor_: float, far_: float, secs_: float, way_ := 0.0, of_ := "dust", hard_ := 1.0) -> void:
	var n := Self.new()
	n.position = p
	n.floor_y = floor_
	n.far = far_
	n.secs = secs_
	n.way = way_
	n.of = of_
	n.hard = hard_
	n.z_index = 3
	for i in int(24 * (1.0 if way_ != 0.0 else 1.7)):
		var a := randf_range(-0.80, 0.62)
		if way_ < 0.0 or (way_ == 0.0 and i % 2 == 1):
			a = PI - a
		n._s.append({"a": a, "w": randf_range(0.16, 0.44), "lag": randf_range(0.0, 0.10) + (0.13 if i % 3 == 0 else 0.0), "k": randf_range(0.65, 1.0), "b": randf_range(-0.07, 0.07)})
	L.add_child(n)

func _process(dt: float) -> void:
	t += dt
	var u := t / secs
	while _next < minf(u, 1.0):      # the floor answers as it passes
		for side in ([signf(way)] if way != 0.0 else [-1.0, 1.0]):
			var q := Vector2(position.x + side * far * _ease(_next) + randf_range(-14, 14), floor_y + randf_range(-9.0, 3.0))
			var k := hard * lerpf(1.1, 0.6, _next)
			if of == "water":
				Elements.crown(get_parent(), q + Vector2(0, -7), randf_range(40.0, 74.0) * k)
			else:
				Elements.smoke(get_parent(), q, randf_range(70.0, 120.0) * k, 0.7, Color(0.58, 0.51, 0.43, 0.40), {"flat": 0.6, "rise": Vector2(side * 60.0, -34.0), "from": 2.0, "thick": 0.6})
				ElemFx.shards(get_parent(), q, Color("6b5a47"), 2, {"dir": -PI / 2, "spread": 0.6, "vmin": 70.0, "vmax": 210.0 * k, "smin": 2.0, "smax": 4.5})
			for j in 3:      # and the dust that hangs in the air is thrown on by it: a torn wall of it, not a line
				var a := lerpf(-0.95, 0.10, (j + randf()) / 3.0)
				var h := Vector2(cos(a) * side, sin(a)) * far * _ease(_next)
				if h.y < floor_y - position.y - 20.0:
					Elements.smoke(get_parent(), position + h, randf_range(60.0, 110.0) * k, 0.45, Color(0.80, 0.88, 0.88, 0.30) if of == "water" else Color(0.52, 0.45, 0.37, 0.34), {"flat": 0.9, "rise": h.normalized() * 120.0, "from": 1.6, "thick": 0.5})
		_next += 62.0 / maxf(far, 200.0)
	if u >= 1.0:
		queue_free()
	queue_redraw()

static func _ease(u: float) -> float: return 1.0 - pow(1.0 - clampf(u, 0.0, 1.0), 1.25)

func _draw() -> void:
	var u := t / secs
	var low := floor_y - position.y - 4.0
	var tint := Color(0.86, 0.93, 0.92) if of == "water" else Color(0.95, 0.89, 0.78)
	for q in _s:
		var v := u - float(q.lag)
		if v <= 0.03:
			continue
		var r := far * _ease(v)
		var fade := (1.0 - smoothstep(0.55, 1.0, u)) * smoothstep(0.03, 0.10, v) * float(q.k) * minf(1.0, hard)
		var pts := PackedVector2Array()
		for i in 9:      # bent a little off the round, so that no circle can be made of them
			var a := float(q.a) + float(q.w) * (i / 8.0 - 0.5)
			var p := Vector2.from_angle(a) * r * (1.0 + float(q.b) * (i / 8.0 - 0.5))
			if p.y < low:
				pts.append(p)
		if pts.size() < 4:
			continue
		var n := pts.size() - 1
		for i in n:
			var thin := sin(PI * (i + 0.5) / n)
			draw_line(pts[i], pts[i + 1], Color(0.06, 0.05, 0.05, 0.60 * fade * thin), (11.0 - 5.0 * u) * thin + 1.0)
			draw_line(pts[i], pts[i + 1], Color(tint, 0.90 * fade * thin), (6.4 - 3.0 * u) * thin + 0.5)
