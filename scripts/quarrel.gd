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
	var ink := Color(0.09, 0.07, 0.06, 1.0 - gone)
	var tail := tip - way * ln
	var neck := tip - way * (10.0 * big if u < 1.0 else 14.0 * big)
	draw_line(tail, neck, ink, 5.6 * big)
	draw_line(tail + way, neck, Color(0.50, 0.35, 0.21, 1.0 - gone), 3.0 * big)
	for s in [-1.0, 1.0]:
		var v := PackedVector2Array([tail + way * 2.0, tail + way * 14.0 * big, tail + way * 7.0 * big + side * s * 6.0 * big, tail - way * 1.0 + side * s * 6.0 * big])
		draw_colored_polygon(v, Color(0.80, 0.76, 0.66, 1.0 - gone))
		draw_polyline(PackedVector2Array([v[1], v[2], v[3], v[0]]), ink, 1.4)
	if u < 1.0:
		var h := PackedVector2Array([tip + way * 5.0 * big, neck + side * 4.6 * big, neck - way * 2.0, neck - side * 4.6 * big])
		draw_colored_polygon(h, Color(0.78, 0.82, 0.84))
		draw_polyline(PackedVector2Array([h[0], h[1], h[2], h[3], h[0]]), ink, 1.4)
