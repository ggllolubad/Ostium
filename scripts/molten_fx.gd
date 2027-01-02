extends Node2D
## What is molten, or thick and dark as wine, and moves as one body (2026-12-31): the water simulations broke bronze up into yellow crumbs. "pour": it runs over a lip and down to the floor as long as it is
## tipped; "fling": one long gout through the air, a head and a tail; "flood": it runs low along the floor (shaders/fx_molten.gdshader). Drawn in ink round its own light. MotionCues "molten".
const Self := preload("res://scripts/molten_fx.gd")
const HAND := preload("res://shaders/fx_water_hand.gdshader")
const SH := preload("res://shaders/fx_molten.gdshader")
const LOOK := {      # line, body, its light, hottest
	"bronze": [Color(0.13, 0.06, 0.03), Color(0.80, 0.39, 0.11), Color(0.95, 0.64, 0.25), Color(1.0, 0.92, 0.74)],      # the painter's own, off the stream under the Crucible: beside it the effect was another metal (grader, 2027-01-01)
	"black": [Color(0.03, 0.02, 0.05), Color(0.20, 0.07, 0.34), Color(0.52, 0.30, 0.86), Color(0.90, 0.80, 1.0)],      # the heretics' fire, seen through a crack
	"water": [Color("1d2e31"), Color("587d82"), Color("93b7b8"), Color("e4f1ee")],
	"wine": [Color(0.10, 0.015, 0.02), Color(0.34, 0.03, 0.06), Color(0.55, 0.07, 0.10), Color(0.86, 0.45, 0.42)],
}
var how := "pour"
var look: Array = LOOK.bronze
var from: Callable
var to: Callable
var a := Vector2.ZERO
var b := Vector2.ZERO
var floor_y := 0.0
var secs := 0.3
var high := 60.0
var wide := 20.0
var way := 1.0
var stands := ""      # "start": the drawn stream stood here until now, it breaks off at the lip and falls away after `secs`; "end": it comes from the lip and then the drawn one takes over; "both"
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
static func pour(L: Node, from_: Callable, floor_: float, secs_: float, wide_: float, way_: float, of := "bronze", into := Vector2.INF, stands_ := "") -> void:      # into: what it is meant to fall in
	var n := _new(L, "pour", of)
	n.b = into
	n.from = from_
	n.floor_y = floor_
	n.secs = secs_
	n.wide = wide_
	n.way = way_
	n.stands = stands_

## Drops that fall off a lip or a ladle, `n_` of them over `secs_`: round as they let go, long as they fall.
static func beads(L: Node, from_: Callable, floor_: float, secs_: float, big: float, n_: int, of := "bronze") -> void:
	var n := _new(L, "beads", of)
	n.from = from_
	n.floor_y = floor_
	n.secs = secs_
	n.wide = big
	n.way = float(n_)

static func fling(L: Node, a_: Vector2, b_: Vector2, secs_: float, high_: float, wide_: float, of := "bronze") -> void:
	var n := _new(L, "fling", of)
	n.a = a_
	n.b = b_
	n.secs = secs_
	n.high = high_
	n.wide = wide_

## A seam that opens: a white-hot crack from `from_` to `to_` (Callables), there at once and gone dark slowly.
static func seam(L: Node, from_: Callable, to_: Callable, secs_: float, wide_: float, of := "bronze") -> void:
	var n := _new(L, "seam", of)
	n.from = from_
	n.to = to_
	n.secs = secs_
	n.wide = wide_

static func cup(L: Node, from_: Callable, secs_: float, wide_: float) -> void:
	var n := _new(L, "cup", "bronze")
	n.from = from_
	n.secs = secs_
	n.wide = wide_

## Water that sweats out of iron and runs down it: `n_` threads from a seam `wide_` px long, `long` px down.
static func streaks(L: Node, from_: Callable, secs_: float, wide_: float, long: float, n_: int) -> void:
	var n := _new(L, "streaks", "water")
	n.from = from_
	n.secs = secs_
	n.wide = wide_
	n.high = long
	n.way = float(n_)

## Five fingers of hot water out of one palm rise round `at_`, as high as `tall`, and close (shaders/fx_water_hand.gdshader).
static func grasp(L: Node, at_: Vector2, tall: float, secs_: float) -> void:
	var r := Elements.quad(L, HAND, at_ + Vector2(0, 8), Vector2(1.6, 1.4) * tall, Vector2(0.5, 1.0 - 0.12 / 1.4), true)
	var m: ShaderMaterial = r.material
	m.set_shader_parameter("tall", tall)
	var tw := r.create_tween()
	var lasts := secs_ + 0.18
	tw.tween_method(func(t_: float) -> void:
		m.set_shader_parameter("age", t_)
		m.set_shader_parameter("up", 1.0 - pow(1.0 - clampf(t_ / (secs_ * 0.36), 0.0, 1.0), 2.0))
		m.set_shader_parameter("shut", smoothstep(secs_ * 0.36, secs_ * 0.70, t_))
		m.set_shader_parameter("gone", smoothstep(secs_ * 0.88, lasts, t_)), 0.0, lasts, lasts)
	tw.tween_callback(r.queue_free)

static func flood(L: Node, a_: Vector2, b_: Vector2, secs_: float, tall: float) -> void:
	var r := ColorRect.new()
	var m := ShaderMaterial.new()
	m.shader = SH
	var w := absf(b_.x - a_.x) + tall * 2.0
	r.size = Vector2(w, tall)
	r.position = Vector2(a_.x - tall if b_.x > a_.x else a_.x + tall - w, minf(a_.y, b_.y) - tall * 0.90)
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
	if t > secs + ({"pour": 0.5 if stands in ["", "start"] else 0.0, "beads": 0.7}.get(how, 0.22) as float):
		queue_free()
	queue_redraw()

func _draw() -> void:
	if how == "seam":
		_seam()
		return
	if how == "streaks":
		_streaks()
		return
	if how == "beads":
		_beads()
		return
	if how == "cup":
		var m: Vector2 = from.call()
		if m == Vector2.INF or t > secs:
			return
		var w := wide * 0.5 * smoothstep(0.0, 0.10, t)
		if w < 5.0:      # smaller than its own ripple: no outline to fill
			return
		for k in 4:
			var e := PackedVector2Array()
			for i in 18:
				var an := TAU * i / 18.0
				e.append(m + Vector2(cos(an) * w * [1.0, 0.92, 0.68, 0.36][k] + w * [0.0, 0.0, 0.08, 0.14][k], sin(an) * w * [0.34, 0.28, 0.19, 0.10][k] + sin(t * 20.0 + i) * 0.5))
			draw_colored_polygon(e, look[k])
		return
	var pts := PackedVector2Array()
	var wid := PackedFloat32Array()
	if how == "pour":      # thin as it starts and as it ends, wide between; a sheet, not a string of beads
		var p0: Vector2 = from.call()
		if p0 == Vector2.INF:
			return
		var end_y := b.y if b != Vector2.INF else floor_y
		var fall := maxf(end_y - p0.y, 10.0)
		const G := 2600.0
		var full := sqrt(2.0 * fall / G)
		var s1 := full if stands in ["both", "start"] else minf(t, full)
		var s0 := 0.0
		var body := 1.0
		if stands == "":
			body = smoothstep(0.0, minf(0.30, secs * 0.35), t) * (1.0 - smoothstep(secs * 0.72, secs + 0.35, t))
		elif stands == "end":
			body = smoothstep(0.0, minf(0.22, secs * 0.5), t)
		elif stands == "start":      # it thins, lets go of the lip, and the last of it falls
			body = 1.0 - 0.72 * smoothstep(0.0, secs, t)
			s0 = maxf(0.0, t - secs * 0.8)
		if s1 - s0 < 0.02 or body < 0.03:
			return
		var n := 30
		for i in n + 1:
			var s := lerpf(s0, s1, float(i) / n)
			var q := p0 + Vector2(way * s, 0.5 * G * s * s)
			if b != Vector2.INF:
				q.x = lerpf(q.x, b.x, pow(s / full, 1.3))
			q.x += sin(s * 30.0 - t * 22.0 + _seed) * 1.6 * smoothstep(0.0, 0.1, s)
			pts.append(q)
			var w := wide * body * (lerpf(0.12, 1.0, pow(smoothstep(0.0, 0.05, s), 0.5)) if s0 <= 0.0 else smoothstep(0.0, 0.25, float(i) / n)) * lerpf(1.25 if stands != "" else 1.0, 0.72, smoothstep(0.0, 0.5, s / full)) * (1.0 + 0.07 * sin(s * 44.0 - t * 40.0 + _seed * 2.0))
			if s1 < full:
				w *= 1.0 - 0.85 * smoothstep(0.70, 1.0, float(i) / n)      # its foremost is drawn out to a point
			wid.append(w)
		_ribbon(pts, wid)
		if stands != "" and s1 >= full and body > 0.12:      # as it is drawn: it stands up in teeth round its foot
			var foot := Vector2(pts[n].x, end_y)
			for k in 3:
				var r: float = wide * body * float([0.98, 0.90, 0.62][k])
				var e := PackedVector2Array([foot + Vector2(-r, 2.0)])
				for i in 9:
					var x := -0.88 + 1.76 * i / 8.0
					var up := (0.20 + 0.16 * absf(sin(i * 1.9 + _seed))) if i % 2 == 0 else (0.52 + 0.34 * absf(sin(i * 2.3 + _seed + floorf(t * 15.0) * 1.3)))
					e.append(foot + Vector2(x * r * (1.0 + 0.10 * up), -up * r * [1.0, 0.92, 0.66][k]))
				e.append(foot + Vector2(r, 2.0))
				draw_colored_polygon(e, look[[0, 1, 3][k]])
		elif stands == "" and t >= full and wide * body > 6.0:      # where it lands it rises round itself a little
			var r := wide * body
			for k in 3:
				var c: Color = look[[0, 1, 2][k]]
				var e := PackedVector2Array()
				for i in 20:
					var an := TAU * i / 20.0
					e.append(Vector2(pts[n].x, end_y) + Vector2(cos(an) * r * [0.95, 0.85, 0.5][k], sin(an) * r * [0.26, 0.20, 0.11][k] - (r * 0.10 * absf(sin(i * 2.1 + t * 17.0)) if sin(an) < 0.0 else 0.0)))
				draw_colored_polygon(e, c)
			for i in 5:
				var h := fposmod(t * 2.6 + i * 0.37 + _seed, 1.0)
				var o := Vector2(pts[n].x, end_y) + Vector2(sin(i * 2.4 + _seed) * r * (0.5 + 1.1 * h), -r * (1.5 * h * (1.0 - h) * 2.0))
				draw_circle(o, 3.4 * (1.0 - h * 0.5), look[0])
				draw_circle(o, 2.2 * (1.0 - h * 0.5), look[2])
		return
	if true:
		var n := 26
		for i in n + 1:
			var u := t / secs - 0.30 * float(i) / n * minf(1.0, t / secs * 2.5)
			if u < 0.0 or u > 1.0:
				continue
			var q := a.lerp(b, u) - Vector2(0, 4.0 * high * u * (1.0 - u))
			q += (b - a).orthogonal().normalized() * sin(i * 0.55 + t * 16.0 + _seed) * wide * 0.16 * float(i) / n
			pts.append(q)
			var k := float(i) / n
			wid.append(wide * lerpf(0.30, 1.0, smoothstep(0.0, 0.40, t / secs)) * (pow(1.0 - k, 0.7) * (0.9 + 0.25 * sin(i * 0.9 + _seed - t * 14.0)) + 0.05))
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

func _beads() -> void:
	var p: Vector2 = from.call()
	for i in int(way):
		var born := secs * (i + 0.5 * fposmod(i * 0.618 + _seed, 1.0)) / way
		var s := t - born
		if s < 0.0:
			continue
		if not has_meta("b%d" % i):
			if p == Vector2.INF:
				continue
			set_meta("b%d" % i, p + Vector2((fposmod(i * 0.37 + _seed, 1.0) - 0.5) * wide * 3.0, 0.0))
		var q: Vector2 = get_meta("b%d" % i)
		q.y += 1300.0 * s * s
		if q.y > floor_y:
			continue
		var r := wide * (0.34 + 0.30 * fposmod(i * 0.73 + _seed, 1.0))
		var long := minf(r * 6.0, 2600.0 * s * 0.03)
		for k in 3:
			var w: float = [r + 1.7, r, r * 0.5][k]
			var c: Color = look[[0, 1, 3][k]]
			draw_circle(q, w, c)
			if long > 1.0:
				draw_primitive(PackedVector2Array([q + Vector2(-w, 0), q + Vector2(w, 0), q + Vector2(0, -long - w)]), PackedColorArray([c, c, c]), PackedVector2Array())

func _seam() -> void:
	var p: Vector2 = from.call()
	var q: Vector2 = to.call()
	if p == Vector2.INF or q == Vector2.INF:
		return
	var open := 1.0 - pow(1.0 - clampf(t / 0.10, 0.0, 1.0), 2.0)
	var fade := 1.0 - smoothstep(secs * 0.55, secs + 0.2, t)
	var s := (q - p).normalized().orthogonal()
	var pts := PackedVector2Array()
	var n := 24
	for i in n + 1:
		var u := open * i / n
		pts.append(p.lerp(q, u) + s * (sin(i * 2.3 + _seed) * 3.0 + sin(i * 5.1 + _seed * 3.0) * 2.2))
	for k in 4:
		var c: Color = ([Color(0.12, 0.05, 0.03, 0.9), Color(0.95, 0.38, 0.08), Color(1.0, 0.74, 0.34), Color(1.0, 0.97, 0.86)] if look == LOOK.bronze else look)[k]
		c.a *= fade if k > 0 else 1.0 - smoothstep(secs * 0.9, secs + 0.2, t)
		var w: float = wide * [1.5, 1.0, 0.62, 0.3][k]
		for i in n:
			var thick := w * sin(PI * clampf((i + 0.5) / n, 0.04, 0.96)) * (0.75 + 0.45 * absf(sin(i * 1.7 + _seed)))
			draw_line(pts[i], pts[i + 1], c, maxf(1.0, thick))

func _streaks() -> void:
	var p: Vector2 = from.call()
	if p == Vector2.INF:
		return
	var fade := 1.0 - smoothstep(secs * 0.8, secs + 0.2, t)
	for f in int(way):
		var late := secs * 0.45 * fposmod(f * 0.618 + _seed, 1.0)
		if t < late:
			continue
		var x := (float(f) + 0.3 + 0.4 * fposmod(f * 0.37 + _seed, 1.0)) / way - 0.5
		var long := high * (0.55 + 0.45 * fposmod(f * 0.73 + _seed, 1.0))
		var u := clampf((t - late) / (secs * 0.45), 0.0, 1.0)
		var run := long * (u * u * 0.6 + u * 0.4)
		var at := p + Vector2(x * wide, 0)
		var w := 1.5 + 1.3 * fposmod(f * 0.29 + _seed, 1.0)      # a film of water on copper, not a tube: outlined and beaded they were worms (graded so, 2026-12-31)
		var last := at
		for i in range(1, 15):      # it does not run straight: it finds its way between the rivets
			var v := i / 14.0
			var q := at + Vector2(sin(v * 7.0 + f * 1.9) * 2.6, run * v)
			draw_line(last, q, Color(0.16, 0.10, 0.09, 0.20 * fade), w * 2.6)      # wet metal is darker
			draw_line(last, q, Color(0.86, 0.93, 0.94, (0.24 + 0.34 * v) * fade), w)
			last = q
		if u < 1.0:      # the drop at its end
			draw_circle(last, w * 0.85, Color(0.93, 0.98, 0.99, 0.75 * fade))

## One smooth strip: its line, its body, its light, and where it is hottest.
func _ribbon(pts: PackedVector2Array, wid: PackedFloat32Array) -> void:
	var n := pts.size()
	for k in 4:
		var thin: float = [1.0, 1.0, 0.64, 0.30][k]
		var more: float = [2.4, 0.0, 0.0, 0.0][k]
		var shift: float = [0.0, 0.0, 0.06, 0.10][k]
		var last_l := Vector2.ZERO
		var last_r := Vector2.ZERO
		for i in n:
			var d := (pts[mini(i + 1, n - 1)] - pts[maxi(i - 1, 0)]).normalized().orthogonal()
			var h := maxf(0.3, wid[i] * 0.5 * thin * (1.0 if k < 2 else 0.85 + 0.25 * sin(i * 0.8 - t * 30.0 + k)) + more)
			var m := pts[i] + d * wid[i] * shift
			var l := m - d * h
			var r := m + d * h
			if i > 0 and absf((l - last_l).cross(r - last_r)) + (l - last_l).length() > 0.3:
				draw_primitive(PackedVector2Array([last_l, l, r, last_r]), PackedColorArray([look[k], look[k], look[k], look[k]]), PackedVector2Array())
			last_l = l
			last_r = r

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
