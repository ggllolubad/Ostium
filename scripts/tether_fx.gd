extends Node2D
## Something long between a figure and whoever it has caught (2026-12-31): a chain that is thrown and hauled in, a root, a rope, a tongue. It flies out, hangs in a curve while it is slack, is
## pulled straight, and is drawn back or lets go. Drawn piece by piece in ink, never a picture pulled out of shape. MotionCues "tether".
const Self := preload("res://scripts/tether_fx.gd")
const LOOK := {
	"chain": [Color("6d6a66"), Color("a5a29b"), 13.0], "rope": [Color("7d6545"), Color("b39a70"), 9.0], "root": [Color("4d3a28"), Color("80664a"), 15.0], "cane": [Color("4b4a2a"), Color("7f8048"), 10.0],
	"weed": [Color("2c3a24"), Color("55693d"), 12.0], "tongue": [Color("7a2f33"), Color("c2696a"), 24.0], "cable": [Color("6b3f24"), Color("c07a4a"), 11.0], "thread": [Color("3a3632"), Color("d8cfbd"), 3.0], "linen": [Color("a49b88"), Color("d9d1bd"), 34.0], "gut": [Color("6b2a2a"), Color("a85a50"), 11.0],
}
var from: Callable
var to: Callable
var kind := "chain"
var out := 0.25        # s to get there
var hold := 0.5        # s it stays
var home := 0.25       # s to go back
var bow := -60.0       # how high it goes on its way out
var fat := 1.0
var over := false        # there are friends of his in between: it stays over their heads while it holds (it went straight through three of them, graders, 2027-01-01)
var brings := false        # it comes back with something in it
var t := 0.0
var _seed := 0.0

static func cast(layer: Node, from_: Callable, to_: Callable, k: String, times: Array, o := {}) -> void:
	var n := Self.new()
	n.from = from_
	n.to = to_
	n.kind = k if LOOK.has(k) else "chain"
	n.out = times[0]
	n.hold = times[1]
	n.home = times[2]
	n.bow = float(o.get("bow", -60.0))
	n.fat = float(o.get("fat", 1.0))
	n.over = bool(o.get("over", false))
	n.brings = bool(o.get("brings", false))
	n._seed = randf() * 9.0
	n.z_index = 5
	layer.add_child(n)

func _process(dt: float) -> void:
	t += dt
	if t >= out + hold + home:
		queue_free()
	queue_redraw()

func _draw() -> void:
	var a: Vector2 = from.call()
	var b: Vector2 = to.call()
	if a == Vector2.INF or b == Vector2.INF:
		return
	var reach := 1.0
	var slack := 0.0
	if t < out:
		var u := t / out
		reach = 1.0 - (1.0 - u) * (1.0 - u)
		slack = bow
	elif t < out + hold:
		var u := (t - out) / maxf(hold, 0.01)
		slack = lerpf(bow, minf(-95.0, bow * 0.7) if over else 0.0, smoothstep(0.0, 0.22, u)) + (0.0 if over else 26.0) * smoothstep(0.0, 0.1, u) * (1.0 - smoothstep(0.12, 0.35, u))      # it drops, and is pulled straight
	else:
		var u := (t - out - hold) / home
		reach = 1.0 - u * u
		slack = 46.0 * sin(u * PI) + (lerpf(minf(-95.0, bow * 0.7), 0.0, u) if over else 0.0)
	var tip := a.lerp(b, reach)
	var mid := a.lerp(tip, 0.5) + Vector2(0, slack * 2.0 * minf(1.0, a.distance_to(tip) / 300.0))
	var pts := PackedVector2Array()
	var L := a.distance_to(tip) + absf(slack)
	var n := clampi(int(L / 11.0), 3, 90)
	for i in n + 1:
		var u := float(i) / n
		var p := a.lerp(mid, u).lerp(mid.lerp(tip, u), u)
		if t < out:
			p += (tip - a).orthogonal().normalized() * sin(u * 11.0 + t * 30.0 + _seed) * 7.0 * u
		pts.append(p)
	var look: Array = LOOK[kind]
	var w: float = float(look[2]) * fat
	if kind == "chain":
		for i in n:      # one link flat, the next on edge
			var p := pts[i]
			var q := pts[i + 1]
			var d := (q - p).normalized()
			if i % 2 == 0:
				_link(p - d * 3.0, q + d * 3.0, w, look)
			else:
				draw_line(p - d * 3.5, q + d * 3.5, Color(0.07, 0.06, 0.05), w * 0.52)
				draw_line(p - d * 3.0, q + d * 3.0, look[0], w * 0.30)
		var e := pts[n]      # the hook it catches with
		var f := (pts[n] - pts[n - 1]).normalized()
		var g := f.orthogonal() * (1.0 if f.orthogonal().y > 0.0 else -1.0)
		var hook := PackedVector2Array([e, e + f * w * 0.9])
		for m in 9:
			var a_ := PI * 1.15 * m / 8.0
			hook.append(e + f * w * (0.9 + 0.85 * sin(a_)) + g * w * 0.85 * (1.0 - cos(a_)))
		draw_polyline(hook, Color(0.07, 0.06, 0.05), w * 0.62)
		draw_polyline(hook, look[0], w * 0.38)
		draw_polyline(hook.slice(1, 7), look[1], w * 0.12)
		return
	if brings and t > out + hold:      # what it tore off comes back with it
		for k in 7:      # tatters, cloth and worse, that hang from it and trail behind (until 2026-12-31 a flat red stone with an outline)
			var q := tip + Vector2(-13.0 + 4.3 * k, 4.0 * sin(k * 2.7 + _seed))
			var fall := Vector2((a - tip).normalized().x * -9.0, 11.0 + 5.0 * absf(sin(k * 1.9 + _seed)))
			var rag := PackedVector2Array([q])
			for m in 4:
				rag.append(rag[m] + (fall * (1.0 - 0.14 * m)).rotated(0.35 * sin(t * 9.0 + m * 0.9 + k)) * fat * 0.7)
			for m in 4:
				draw_line(rag[m], rag[m + 1], Color(0.07, 0.055, 0.045), (8.5 - 1.7 * m) * fat * 0.7 + 1.6)
			for m in 4:
				draw_line(rag[m], rag[m + 1], [Color("5a2523"), Color("4a3d33"), Color("6e3530"), Color("3d3a38")][k % 4], (8.5 - 1.7 * m) * fat * 0.7)
	if kind == "weed":
		_weed(pts, w, look)
		return
	if kind == "linen":
		_cloth(pts, w, look)
		return
	if kind == "tongue":
		_tongue(pts, w, look)
		return
	for i in n:
		var thin := lerpf(1.0, 0.45, float(i) / n) if kind in ["root", "cane", "weed", "tongue"] else 1.0
		draw_line(pts[i], pts[i + 1], Color(0.07, 0.055, 0.045), w * thin + 3.0)
		draw_circle(pts[i], (w * thin + 3.0) * 0.5, Color(0.07, 0.055, 0.045))
	if kind == "linen":
		_cloth(pts, w, look)
		return
	for i in n:
		var thin := lerpf(1.0, 0.45, float(i) / n) if kind in ["root", "cane", "weed", "tongue"] else 1.0
		var d := (pts[i + 1] - pts[i]).normalized()
		var s := d.orthogonal()
		draw_line(pts[i], pts[i + 1], look[0], w * thin)
		draw_circle(pts[i], w * thin * 0.5, look[0])
		draw_line(pts[i] - s * w * thin * 0.22, pts[i + 1] - s * w * thin * 0.22, Color(look[1], 0.75), maxf(1.0, w * thin * 0.22))
		if kind in ["rope", "cable"]:
			draw_line(pts[i] - s * w * 0.45, pts[i] + s * w * 0.45 + d * 4.0, Color(0.07, 0.055, 0.045, 0.8), 1.3)
		elif kind == "cane" and i % 3 == 0:
			var o := s * (1.0 if i % 2 == 0 else -1.0)
			draw_colored_polygon(PackedVector2Array([pts[i] - d * 3.0, pts[i] + d * 3.0, pts[i] + o * w * 1.3 - d * 3.0]), Color(0.16, 0.12, 0.07))
		elif kind == "root" and i % 7 == 3:
			draw_line(pts[i], pts[i] + s * w * (1.5 if i % 2 == 0 else -1.5) + d * 9.0, Color(0.13, 0.09, 0.06), 2.2)

## A tongue: thick at the root, narrow in the middle, a club at its end; a furrow along it, and wet.
func _tongue(pts: PackedVector2Array, w: float, look: Array) -> void:
	var n := pts.size() - 1
	var wide := func(u: float) -> float: return w * (lerpf(1.05, 0.46, smoothstep(0.0, 0.75, u)) + 0.30 * exp(-pow((u - 0.95) / 0.06, 2.0)))
	for k in 4:
		for i in n:
			var u := float(i) / n
			var d := (pts[i + 1] - pts[i]).normalized()
			var s := d.orthogonal() * (1.0 if d.orthogonal().y < 0.0 else -1.0)
			var t_: float = wide.call(u)
			if k == 0:
				draw_circle(pts[i + 1], t_ * 0.5 + 2.2, Color(0.07, 0.045, 0.045))
				draw_line(pts[i], pts[i + 1], Color(0.07, 0.045, 0.045), t_ + 4.4)
			elif k == 1:
				draw_circle(pts[i + 1], t_ * 0.5, look[0])
				draw_line(pts[i], pts[i + 1], look[0], t_)
			elif k == 2:
				draw_line(pts[i] + s * t_ * 0.16, pts[i + 1] + s * t_ * 0.16, look[1], t_ * 0.44)
				draw_line(pts[i] - s * t_ * 0.06, pts[i + 1] - s * t_ * 0.06, Color(0.28, 0.08, 0.10, 0.85), maxf(1.2, t_ * 0.09))
			elif (i + int(_seed * 7.0)) % 9 < 5:      # where it is wet
				draw_line(pts[i] + s * t_ * 0.30, pts[i + 1] + s * t_ * 0.30, Color(1.0, 0.90, 0.86, 0.85), maxf(1.0, t_ * 0.09))

## A wet towel: flat, gathered in the fist, its folds running along it, its edges going in and out, torn at the far end.
func _cloth(pts: PackedVector2Array, w: float, look: Array) -> void:
	var n := pts.size() - 1
	if n < 3:
		return
	var L := PackedVector2Array()
	var R := PackedVector2Array()
	for i in n + 1:
		var u := float(i) / n
		var s := (pts[mini(i + 1, n)] - pts[maxi(i - 1, 0)]).normalized().orthogonal()
		var h := w * 0.5 * (0.30 + 0.85 * smoothstep(0.0, 0.25, u)) * (1.0 + 0.20 * sin(u * 13.0 + t * 7.0 + _seed))
		var off := s * sin(u * 8.0 - t * 9.0 + _seed) * w * 0.16 * u
		L.append(pts[i] + off - s * h)
		R.append(pts[i] + off + s * h * (1.0 + 0.16 * sin(u * 19.0 - t * 5.0)))
	var ink := Color(0.07, 0.055, 0.045)
	for i in n:
		var u := float(i) / n
		var d := (pts[i + 1] - pts[i])
		for f in 5:      # five breadths between the folds: turned to the light, turned from it
			var k: float = [0.55, 0.95, 0.25, 0.80, 0.10][f] + 0.22 * sin(u * 9.0 + f * 1.9 + t * 4.0)
			var c: Color = (look[0] as Color).darkened(0.28).lerp(look[1], clampf(k, 0.0, 1.0))
			var q0 := L[i].lerp(R[i], f / 5.0)
			var q1 := L[i + 1].lerp(R[i + 1], f / 5.0)
			var q2 := L[i + 1].lerp(R[i + 1], (f + 1) / 5.0)
			var q3 := L[i].lerp(R[i], (f + 1) / 5.0)
			if absf((q2 - q0).cross(q3 - q1)) > 1.0:
				draw_primitive(PackedVector2Array([q0, q1 + d * 0.06, q2 + d * 0.06, q3]), PackedColorArray([c, c, c, c]), PackedVector2Array())
			if f in [2, 4]:
				draw_line(q0, q1, Color(ink, 0.55), 1.4)
		draw_line(L[i], L[i + 1], ink, 2.6)
		draw_line(R[i], R[i + 1], ink, 2.6)
	var way := (pts[n] - pts[n - 2]).normalized()
	for f in 5:      # the torn end
		var q0 := L[n].lerp(R[n], f / 5.0)
		var q1 := L[n].lerp(R[n], (f + 1) / 5.0)
		var tip_: Vector2 = q0.lerp(q1, 0.5) + way * w * float([0.55, 0.24, 0.70, 0.34, 0.50][f])
		var c: Color = (look[0] as Color).lerp(look[1], [0.3, 0.8, 0.1, 0.7, 0.4][f])
		if absf((q1 - q0).cross(tip_ - q0)) > 1.0:
			draw_primitive(PackedVector2Array([q0, tip_, q1]), PackedColorArray([c, c, c]), PackedVector2Array())
		draw_line(q0, tip_, ink, 2.0)
		draw_line(tip_, q1, ink, 2.0)

## A hank of weed: flat, ragged, thick where it is held and a thread at its end, with leaves that lie back along it and stir.
func _weed(pts: PackedVector2Array, w: float, look: Array) -> void:
	var n := pts.size() - 1
	if n < 3:
		return
	for strand in 3:
		var left := PackedVector2Array()
		var right := PackedVector2Array()
		for i in n + 1:
			var u := float(i) / n
			var d := (pts[mini(i + 1, n)] - pts[maxi(i - 1, 0)]).normalized()
			var s := d.orthogonal()
			var c := pts[i] + s * (strand - 1) * w * 0.42 * (1.0 - u) + s * sin(i * 0.55 + strand * 2.1 + t * 5.0) * w * 0.22
			var h := w * lerpf(0.52, 0.05, pow(u, 0.8)) * (0.62 + 0.55 * absf(sin(i * 1.7 + strand * 1.3 + _seed))) * minf(1.0, 0.18 + i * 0.16)      # it closes where the fist holds it
			left.append(c - s * h)
			right.append(c + s * h)
			if strand == 1 and i % 3 == 1 and i < n - 1:
				var o := s * (1.0 if (i / 3) % 2 == 0 else -1.0)
				var long := w * lerpf(2.5, 0.9, u) * (0.7 + 0.5 * absf(sin(i * 2.9 + _seed)))
				var end := c + (o * 0.75 - d * 0.55).rotated(0.22 * sin(t * 6.0 + i)) * long
				var mid_ := c.lerp(end, 0.55) + (end - c).orthogonal() * 0.16 * (1.0 if (i / 3) % 2 == 0 else -1.0)      # a leaf bends over, it is not a stick
				draw_polyline(PackedVector2Array([c, mid_, end]), Color(0.07, 0.055, 0.045), w * 0.42 + 2.0)
				draw_polyline(PackedVector2Array([c, mid_, c.lerp(end, 0.94)]), look[1] if i % 2 == 0 else look[0], maxf(1.5, w * 0.36))
		right.reverse()
		var skin := left + right
		for i in range(1, left.size()):      # by pieces: a strip that crosses itself cannot be filled whole
			var quad := PackedVector2Array([left[i - 1], left[i], right[right.size() - 1 - i], right[right.size() - i]])
			draw_line(quad[0], quad[1], Color(0.07, 0.055, 0.045), 2.6)
			draw_line(quad[3], quad[2], Color(0.07, 0.055, 0.045), 2.6)
			if absf((quad[2] - quad[0]).cross(quad[3] - quad[1])) > 2.0:
				draw_primitive(quad, PackedColorArray([(look[0] as Color).lerp(look[1], 0.3 * strand), (look[0] as Color).lerp(look[1], 0.3 * strand), look[0], look[0]]), PackedVector2Array())
		if skin.is_empty():
			return

func _link(p: Vector2, q: Vector2, w: float, look: Array) -> void:
	var d := (q - p).normalized()
	var s := d.orthogonal() * w * 0.5
	var r := PackedVector2Array([p + s * 0.5, p + d * w * 0.3 + s, q - d * w * 0.3 + s, q + s * 0.5, q - s * 0.5, q - d * w * 0.3 - s, p + d * w * 0.3 - s, p - s * 0.5, p + s * 0.5])
	draw_polyline(r, Color(0.07, 0.06, 0.05), w * 0.46)
	draw_polyline(r, look[0], w * 0.27)
	draw_polyline(PackedVector2Array([r[1], r[2]]), look[1], w * 0.10)
