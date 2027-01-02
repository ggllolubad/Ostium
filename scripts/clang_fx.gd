extends Node2D
## The stroke of a great bell, seen (2027-01-01; graders on the Crucible and the Bell Below: "nothing was seen to reach them"). No drawn circle: a front of pressure runs out through the
## air, and is seen only in what it shakes: dust (or spray) that jumps off the floor as it passes, low and dense, and thinner dust thrown on above it; grit that falls after it. No drawn strokes:
## twice they were read as quills, feathers, a shoal of fish (graders, 2027-01-01). MotionCues "clang" (from a place) and send("clang") (it is with the nearest of them as the blow lands).
const Self := preload("res://scripts/clang_fx.gd")
var far := 800.0        # px it runs
var secs := 0.5
var way := 0.0          # 1 or -1: only to that side; 0 both
var of := "dust"
var hard := 1.0
var floor_y := 0.0
var t := 0.0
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
	n._next = clampf(150.0 / maxf(far_, 300.0), 0.08, 0.3)      # it begins outside the bronze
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
				Elements.smoke(get_parent(), q, randf_range(110.0, 190.0) * k, 0.8, Color(0.52, 0.45, 0.37, 0.62), {"flat": 0.55, "rise": Vector2(side * 110.0, -46.0), "from": 2.0, "thick": 0.8})
				ElemFx.shards(get_parent(), q, Color("4f4236"), 4, {"dir": -PI / 2, "spread": 0.6, "vmin": 70.0, "vmax": 210.0 * k, "smin": 2.0, "smax": 4.5})
			for j in 4:      # and the dust that hangs in the air is thrown on by it: a torn wall of it, not a line
				var a := lerpf(-0.62, 0.10, (j + randf()) / 4.0)
				var h := Vector2(cos(a) * side, sin(a)) * far * _ease(_next)
				if h.y < floor_y - position.y - 20.0:
					Elements.smoke(get_parent(), position + h, randf_range(70.0, 130.0) * k, 0.5, Color(0.62, 0.74, 0.76, 0.42) if of == "water" else Color(0.47, 0.40, 0.32, 0.46), {"flat": 0.9, "rise": h.normalized() * 120.0, "from": 1.6, "thick": 0.5})
		_next += 62.0 / maxf(far, 200.0)
	if u >= 1.0:
		queue_free()

static func _ease(u: float) -> float: return 1.0 - pow(1.0 - clampf(u, 0.0, 1.0), 1.25)
