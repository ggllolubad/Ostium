extends SceneTree
## The six courses held in the hand, moving, side by side; the hand swings and they are fed in turn.
## xvfb-run godot --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie out.avi --script res://tests/hand_course_film.gd
var held := []
var t := 0.0
func _initialize() -> void:
	var bg := ColorRect.new()
	bg.color = Color(0.13, 0.17, 0.165)
	bg.size = Vector2(1600, 1000)
	root.add_child(bg)
	for i in 6:
		var n := HandCourse.new()
		n.scale = Vector2(3.6, 3.6)
		n.tips = [Vector2(20, -8), Vector2(16, -16), Vector2(12, -20), Vector2(-14, -10)]
		root.add_child(n)
		n.set_course(["fire", "frost", "lightning", "water", "toxin", "void"][i])
		held.append([n, Vector2(290 + 510 * (i % 3), 430 + 480 * (i / 3))])

func _process(delta: float) -> bool:
	t += delta
	for i in held.size():
		var n: HandCourse = held[i][0]
		var x := 70.0 * sin(t * 4.2) * smoothstep(3.2, 3.6, t) * (1.0 - smoothstep(5.0, 5.6, t))      # the hand on the move for a while
		n.position = (held[i][1] as Vector2) + Vector2(x, 0)
		n.power = 1.0 + 0.75 * smoothstep(6.0, 6.6, t) * (1.0 - smoothstep(7.8, 8.4, t))              # then fed
		n.tick(delta, n.position)
	return t > 9.0
