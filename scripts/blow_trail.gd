class_name BlowTrail
extends Node2D
## The stroke a weapon leaves in the air (2026-12-30). It is drawn along the path the weapon truly took, so a thrust leaves a needle, an overhand
## blow a falling crescent and a hook a pulled curve: no two motions leave the same mark. UiUnit feeds it the working length of what the figure
## strikes with (hand's side, tip) every frame; it shows only while that moves fast, and dries away behind it.

const SH := preload("res://shaders/ink_trail.gdshader")
const LIFE := 0.15
const SLOW := 620.0     # px a second at the tip: under this nothing shows
const FAST := 1900.0

var pts: Array = []     # [inner, tip, age, how strongly it shows]
var last := Vector2.INF
var way := Vector2.RIGHT     # where the tip was going when it last went fast
var axis := Vector2.RIGHT    # where it points
var peak := 0.0
var strength := 1.0

func _init() -> void:
	var m := ShaderMaterial.new()
	m.shader = SH
	m.set_shader_parameter("seed", randf() * 40.0)
	material = m

func tint(core: Color, body: Color) -> void:
	(material as ShaderMaterial).set_shader_parameter("core", core)
	(material as ShaderMaterial).set_shader_parameter("body", body)

func feed(inner: Vector2, tip: Vector2, delta: float, on: bool, real := -1.0) -> void:      # real: the time that has passed, also while the weapon hangs in whoever it hit
	for p in pts:
		p[2] += delta if real < 0.0 else real
	while not pts.is_empty() and float(pts[0][2]) > LIFE:
		pts.pop_front()
	if delta > 0.0:
		var v := (tip - last) / delta if last != Vector2.INF else Vector2.ZERO
		var s := smoothstep(SLOW, FAST, v.length()) if on else 0.0
		if s > 0.05 and v.length() > peak * 0.6:
			way = v.normalized()
			peak = maxf(peak * 0.9, v.length())
		if s > 0.0 or not pts.is_empty():
			pts.append([inner, tip, 0.0, s * strength])
	last = tip
	if tip.distance_to(inner) > 1.0:
		axis = (tip - inner).normalized()
	if not on and pts.is_empty():
		peak = 0.0
	queue_redraw()

func _draw() -> void:
	if pts.size() < 2:
		return
	var P := PackedVector2Array()
	var U := PackedVector2Array()
	var C := PackedColorArray()
	var I := PackedInt32Array()
	var n := pts.size()
	var any := false
	# a swing is three or four frames long: the curve between them is filled in, or the stroke has corners
	for i in n - 1:
		var a: Array = pts[maxi(0, i - 1)]
		var b: Array = pts[i]
		var c: Array = pts[i + 1]
		var d: Array = pts[mini(n - 1, i + 2)]
		var steps := 10
		var vb: Vector2 = (b[1] as Vector2) - (b[0] as Vector2)
		var vc: Vector2 = (c[1] as Vector2) - (c[0] as Vector2)
		var turn := vb.angle_to(vc)
		for k in steps + (1 if i == n - 2 else 0):
			var x := float(k) / steps
			var s: float = lerpf(b[3], c[3], x)
			any = any or s > 0.02
			var fresh := clampf(1.0 - lerpf(b[2], c[2], x) / LIFE, 0.0, 1.0)
			# the hand's own path, and the weapon turned about it: the tip runs on a true arc between two frames
			var hand := (b[0] as Vector2).cubic_interpolate(c[0], a[0], d[0], x)
			P.append(hand)
			P.append(hand + vb.normalized().rotated(turn * x) * lerpf(vb.length(), vc.length(), x))
			U.append(Vector2(fresh, 0.0))
			U.append(Vector2(fresh, 1.0))
			C.append(Color(1, 1, 1, s))
			C.append(Color(1, 1, 1, s))
	if not any:
		return
	for i in P.size() / 2 - 1:
		var j := i * 2
		I.append_array([j, j + 1, j + 2, j + 1, j + 3, j + 2])
	RenderingServer.canvas_item_add_triangle_array(get_canvas_item(), I, P, C, U)
