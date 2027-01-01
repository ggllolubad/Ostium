extends Node2D
## What is molten, or thick and dark as wine, and moves as one body (2026-12-31): the water simulations broke bronze up into yellow crumbs. "pour": it runs over a lip and down to the floor as long as it is
## tipped; "fling": one long gout through the air, a head and a tail; "flood": it runs low along the floor (shaders/fx_molten.gdshader). Drawn in ink round its own light. MotionCues "molten".
const Self := preload("res://scripts/molten_fx.gd")
const SH := preload("res://shaders/fx_molten.gdshader")
const LOOK := {      # line, body, its light, hottest
	"bronze": [Color(0.22, 0.05, 0.02), Color(0.93, 0.33, 0.04), Color(1.0, 0.62, 0.16), Color(1.0, 0.90, 0.58)],
	"water": [Color("1d2e31"), Color("587d82"), Color("93b7b8"), Color("e4f1ee")],
	"wine": [Color(0.10, 0.015, 0.02), Color(0.34, 0.03, 0.06), Color(0.55, 0.07, 0.10), Color(0.86, 0.45, 0.42)],
}
var how := "pour"
var look: Array = LOOK.bronze
var from: Callable
var a := Vector2.ZERO
var b := Vector2.ZERO
var floor_y := 0.0
var secs := 0.3
var high := 60.0
var wide := 20.0
var way := 1.0
var t := 0.0
var _seed := 0.0

static func _new(L: Node, how_: String, of: String) -> Node2D:
	var n := Self.new()
	n.how = how_
	n.look = LOOK.get(of, LOOK.bronze)
	n._seed = randf() * 20.0
	n.z_index = 4
	L.add_child(n)
	return n

## Over the lip `from_` (a Callable: it swings) for `secs_`, thrown `way_` px a second sideways.
static func pour(L: Node, from_: Callable, floor_: float, secs_: float, wide_: float, way_: float, of := "bronze") -> void:
	var n := _new(L, "pour", of)
	n.from = from_
	n.floor_y = floor_
	n.secs = secs_
	n.wide = wide_
	n.way = way_

static func fling(L: Node, a_: Vector2, b_: Vector2, secs_: float, high_: float, wide_: float, of := "bronze") -> void:
	var n := _new(L, "fling", of)
	n.a = a_
	n.b = b_
	n.secs = secs_
	n.high = high_
	n.wide = wide_

## Five fingers of hot water rise round `at_`, as high as `tall`, and close.
static func grasp(L: Node, at_: Vector2, tall: float, secs_: float) -> void:
	for k in 2:      # those behind them, then those before
		var n := _new(L, "grasp", "water")
		n.a = at_
		n.high = tall
		n.secs = secs_
		n.wide = k
		n.z_index = 4 if k == 1 else -1

static func flood(L: Node, a_: Vector2, b_: Vector2, secs_: float, tall: float) -> void:
	var r := ColorRect.new()
	var m := ShaderMaterial.new()
	m.shader = SH
	var w := absf(b_.x - a_.x) + tall * 2.0
	r.size = Vector2(w, tall)
	r.position = Vector2(a_.x - tall if b_.x > a_.x else a_.x + tall - w, minf(a_.y, b_.y) - tall * 0.80)
	r.material = m
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.z_index = 3
	m.set_shader_parameter("size", r.size)
	m.set_shader_parameter("seed", randf() * 40.0)
	m.set_shader_parameter("flip", 1.0 if b_.x > a_.x else -1.0)
	L.add_child(r)
	var tw := r.create_tween()
	var lasts := secs_ + 1.1
	tw.tween_method(func(s: float) -> void:
		var u := clampf(s / secs_, 0.0, 1.0)
		m.set_shader_parameter("age", s)
		m.set_shader_parameter("front", lerpf(tall * 0.4, w, 1.0 - pow(1.0 - u, 1.5)))
		m.set_shader_parameter("back", w * 0.75 * smoothstep(secs_ * 0.7, lasts, s))
		m.set_shader_parameter("cool", smoothstep(secs_ * 0.9, lasts, s)), 0.0, lasts, lasts)
	tw.tween_callback(r.queue_free)

func _process(dt: float) -> void:
	t += dt
	if t > secs + (0.5 if how == "pour" else 0.22):
		queue_free()
	queue_redraw()

func _draw() -> void:
	if how == "grasp":
		_hand()
		return
	var pts := PackedVector2Array()
	var wid := PackedFloat32Array()
	if how == "pour":
		var p0: Vector2 = from.call()
		if p0 == Vector2.INF:
			return
		var fall := maxf(floor_y - p0.y, 10.0)
		const G := 2600.0
		var full := sqrt(2.0 * fall / G)
		var s0 := maxf(0.0, t - secs)      # how long ago the last of it went over the lip
		var s1 := minf(t, full)
		if s0 >= s1:
			return
		var n := 22
		for i in n + 1:
			var s := lerpf(s0, s1, float(i) / n)
			var q := p0 + Vector2(way * s, 0.5 * G * s * s)
			q.x += sin(s * 42.0 - t * 30.0 + _seed) * 2.6 * smoothstep(0.0, 0.1, s)
			pts.append(q)
			var w := wide * lerpf(1.0, 0.55, s / full) * (1.0 + 0.16 * sin(s * 60.0 - t * 46.0 + _seed * 2.0))
			if s0 > 0.0:
				w *= smoothstep(0.0, 0.25, float(i) / n) * 0.8 + 0.1
			elif t < full:
				w *= 1.0 + 0.35 * smoothstep(0.75, 1.0, float(i) / n)      # its head is heavier
			wid.append(w)
	else:
		var n := 26
		for i in n + 1:
			var u := t / secs - 0.30 * float(i) / n * minf(1.0, t / secs * 2.5)
			if u < 0.0 or u > 1.0:
				continue
			var q := a.lerp(b, u) - Vector2(0, 4.0 * high * u * (1.0 - u))
			q += (b - a).orthogonal().normalized() * sin(i * 0.55 + t * 16.0 + _seed) * wide * 0.16 * float(i) / n
			pts.append(q)
			var k := float(i) / n
			wid.append(wide * (pow(1.0 - k, 0.7) * (0.9 + 0.25 * sin(i * 0.9 + _seed - t * 14.0)) + 0.05))
	_body(pts, wid)
	if how == "fling":      # what it loses on the way
		for i in 7:
			var u := t / secs - 0.06 * i - 0.05
			if u <= 0.02 or u > 1.0:
				continue
			var q := a.lerp(b, u) - Vector2(0, 4.0 * high * u * (1.0 - u)) + Vector2(sin(i * 2.4 + _seed) * 9.0, 10.0 + 26.0 * fposmod(i * 0.37 + _seed, 1.0) * (1.0 + t / secs))
			var r := wide * (0.07 + 0.05 * (i % 3))
			draw_circle(q, r + 1.8, look[0])
			draw_circle(q, r, look[1])
			draw_circle(q - Vector2(0, r * 0.25), r * 0.5, look[2])

func _hand() -> void:
	var up := 1.0 - pow(1.0 - clampf(t / (secs * 0.34), 0.0, 1.0), 2.0)
	var shut := smoothstep(secs * 0.36, secs * 0.62, t)
	var gone := smoothstep(secs * 0.9, secs + 0.2, t)
	for f in 5:
		if (f in [1, 3]) != (wide < 0.5):
			continue
		var x: float = [-0.44, -0.26, 0.02, 0.28, 0.46][f] * high
		var tall: float = high * [0.72, 0.98, 1.06, 0.96, 0.66][f] * up * (1.0 - gone)
		if tall < 6.0:
			continue
		var base := a + Vector2(x, 8.0 if wide > 0.5 else -6.0)
		var knee := base + Vector2(x * 0.42 * (1.0 - 0.5 * shut), -tall * 0.72)
		var tip := base + Vector2(lerpf(x * 0.30, -x * 0.80, shut), -tall * lerpf(1.06, 0.80, shut))
		var pts := PackedVector2Array()
		var wid := PackedFloat32Array()
		for i in 19:
			var u := i / 18.0
			pts.append(base.lerp(knee, u).lerp(knee.lerp(tip, u), u) + Vector2(sin(u * 9.0 - t * 15.0 + f) * 2.4, 0))
			wid.append(high * 0.155 * (1.0 - 0.52 * u) * (1.0 + 0.10 * sin(u * 16.0 - t * 22.0 + f)))
		_body(pts, wid)

func _body(pts: PackedVector2Array, wid: PackedFloat32Array) -> void:
	if pts.size() < 2:
		return
	for k in 4:      # the line, the body, its light, and where it is hottest: each narrower, each a little higher on it
		var c: Color = look[k]
		var thin: float = [1.0, 1.0, 0.62, 0.26][k]
		var more: float = [2.6, 0.0, 0.0, 0.0][k]
		for i in pts.size():
			var r := wid[i] * 0.5 * thin + more
			var d := (pts[mini(i + 1, pts.size() - 1)] - pts[maxi(i - 1, 0)]).normalized().orthogonal()
			if d.y > 0.0:
				d = -d
			var o: Vector2 = d * wid[i] * float([0.0, 0.0, 0.10, 0.17][k])
			if r > 0.4:
				draw_circle(pts[i] + o, r, c)
			if i > 0 and r > 0.4:
				var step := pts[i - 1].distance_to(pts[i])
				var m := int(step / maxf(2.0, r * 0.5))
				for q in range(1, m):
					var f := float(q) / m
					draw_circle(pts[i - 1].lerp(pts[i], f) + o, lerpf(wid[i - 1], wid[i], f) * 0.5 * thin + more, c)
