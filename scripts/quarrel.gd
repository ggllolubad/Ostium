extends Node2D
## A crossbow's bolt in the air: a short thick shaft, a steel head, two vanes, and the line it leaves in the air behind it. It rises a little on its way, goes a
## third of its length into whom it hits, stands there a moment and is gone.
const Self := preload("res://scripts/quarrel.gd")
var a := Vector2.ZERO
var b := Vector2.ZERO
var dur := 0.22
var big := 1.0
var t := 0.0

static func shoot(layer: Node, from: Vector2, to: Vector2, secs: float, heavy := false) -> void:
	var n := Self.new()
	n.a = from
	n.b = to
	n.dur = secs
	n.big = 1.35 if heavy else 1.0
	n.z_index = 6
	var m := RoomLight.material(preload("res://shaders/fx_lit.gdshader"))      # in the room's light, like the hand that loosed it
	m.set_shader_parameter("keeps", 0.10)
	n.material = m
	layer.add_child(n)
	await layer.get_tree().create_timer(secs).timeout

func _at(u: float) -> Vector2:
	return a.lerp(b, u) - Vector2(0, 4.0 * u * (1.0 - u) * clampf(a.distance_to(b) * 0.05, 8.0, 34.0))

func _process(delta: float) -> void:
	t += delta
	if t > dur + 0.75:
		queue_free()
	queue_redraw()

func _draw() -> void:
	var u := clampf(t / dur, 0.0, 1.0)
	var way := (_at(minf(u, 0.98) + 0.02) - _at(minf(u, 0.98))).normalized()
	var ln := 46.0 * big
	var tip := _at(u) + (way * ln * 0.3 if u >= 1.0 else Vector2.ZERO)
	var gone := clampf((t - dur - 0.4) / 0.35, 0.0, 1.0)
	var side := way.orthogonal()
	if u < 1.0 or t < dur + 0.1:      # the air behind it
		var u0 := maxf(0.0, u - 0.42)
		for i in 14:
			var p := _at(lerpf(u0, u, i / 14.0))
			var q := _at(lerpf(u0, u, (i + 1) / 14.0))
			draw_line(p, q, Color(0.92, 0.95, 0.92, 0.42 * (i + 1) / 14.0 * (1.0 if u < 1.0 else 1.0 - (t - dur) / 0.1)), (0.6 + 2.6 * i / 14.0) * big)
	var ink := Color(0.07, 0.055, 0.045, 1.0 - gone)      # slim, as a bolt is: a shaft no thicker than a finger beside his hand (2027-01-01; before, a toy's arrow in hard white)
	var tail := tip - way * ln
	var neck := tip - way * (9.0 * big if u < 1.0 else 14.0 * big)
	draw_line(tail, neck, ink, 3.9 * big, true)
	draw_line(tail + way, neck, Color(0.34, 0.235, 0.14, 1.0 - gone), 2.2 * big, true)
	draw_line(tail + way - side * 0.6, neck - side * 0.6, Color(0.55, 0.41, 0.26, 0.8 * (1.0 - gone)), 0.7 * big, true)
	for s in [-1.0, 1.0]:
		var v := PackedVector2Array([tail + way * 3.0 + side * s * 1.2, tail + way * 15.0 * big + side * s * 1.2, tail + way * 9.0 * big + side * s * 4.3 * big, tail + way * 0.5 + side * s * 4.3 * big])
		draw_colored_polygon(v, Color(0.44, 0.39, 0.31, 1.0 - gone) if s > 0.0 else Color(0.58, 0.53, 0.43, 1.0 - gone))
		draw_polyline(PackedVector2Array([v[1], v[2], v[3], v[0]]), ink, 1.0, true)
		for k in 3:
			draw_line(v[0].lerp(v[1], 0.2 + 0.25 * k), v[3].lerp(v[2], 0.1 + 0.25 * k), Color(ink, 0.45 * (1.0 - gone)), 0.7, true)
	draw_line(tail + way * 16.0 * big - side * 2.0, tail + way * 16.0 * big + side * 2.0, ink, 1.6, true)      # the whipping
	if u < 1.0:
		var h := PackedVector2Array([tip + way * 5.0 * big, neck + side * 2.9 * big, neck - way * 4.0, neck - side * 2.9 * big])
		draw_colored_polygon(h, Color(0.30, 0.32, 0.33))
		draw_colored_polygon(PackedVector2Array([h[0], neck, neck - way * 4.0, h[3]]), Color(0.60, 0.64, 0.65))
		draw_polyline(PackedVector2Array([h[0], h[1], h[2], h[3], h[0]]), ink, 1.0, true)
