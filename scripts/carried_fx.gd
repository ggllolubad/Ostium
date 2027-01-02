## Blood that is drawn off a foe and put back into a friend (the Duelist's Staunch): dark drops lifted out of him, over in a bow above everybody's heads, and in at the friend's breast. It is what ties the two halves of the card together.
extends Node2D
var from: Variant = null
var to: Variant = null
var t := 0.0
var bits: Array = []
var over := 90.0
func _ready() -> void:
	var a: Vector2 = from.core_point()
	var b: Vector2 = to.core_point()
	over = minf(Elements.clears(get_parent(), a, b, 90.0, 10.0), 230.0)
	for i in 46:
		bits.append([randf() * 0.30, Vector2(randf_range(-34, 34), randf_range(-60, 50)), randf_range(-1.0, 1.0), randf_range(1.2, 3.6), randf_range(0.40, 0.52)])
func _process(delta: float) -> void:
	t += delta
	if t > 0.9 or not is_instance_valid(from) or not is_instance_valid(to):
		queue_free()
		return
	queue_redraw()
func _at(b: Array, k: float) -> Vector2:
	var p0: Vector2 = from.core_point() + (b[1] as Vector2)
	var p2: Vector2 = to.core_point() + Vector2(0, -16) + (b[1] as Vector2) * 0.22
	var p1 := (p0 + p2) * 0.5 + Vector2(0, -over + 26.0 * float(b[2]))
	return p0.lerp(p1, k).lerp(p1.lerp(p2, k), k)
func _draw() -> void:
	for b in bits:
		var u := (t - float(b[0])) / float(b[4])
		if u <= 0.0 or u >= 1.0:
			continue
		var k := u * u * (3.0 - 2.0 * u)
		var run := PackedVector2Array()
		for i in 5:
			run.append(_at(b, maxf(0.0, k - 0.026 * (1.0 - i / 4.0))))
		Elements.wisp(self, run, float(b[3]) * smoothstep(0.0, 0.15, u), Color(0.36, 0.022, 0.016, 0.95 * smoothstep(1.0, 0.90, u)))
