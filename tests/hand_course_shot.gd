extends SceneTree
## The six courses in the Elementalist's hand, eight moments of each a tenth of a second apart, to look them over.
## xvfb-run godot --path . --rendering-driver opengl3 --script res://tests/hand_course_shot.gd -- <out.png> [seconds between]
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var gap := float(a[1]) if a.size() > 1 else 0.1
	var vp := SubViewport.new()
	vp.size = Vector2i(8 * 200, 6 * 230)
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(vp)
	var bg := ColorRect.new()
	bg.color = Color(0.2, 0.24, 0.23)
	bg.size = vp.size
	vp.add_child(bg)
	var tips := [Vector2(20, -8), Vector2(16, -16), Vector2(12, -20), Vector2(-14, -10)]
	var row := 0
	for c in ["fire", "frost", "lightning", "water", "toxin", "void"]:
		for k in 8:
			var n := HandCourse.new()
			n.position = Vector2(100 + 200 * k, 190 + 230 * row)
			n.scale = Vector2(1.9, 1.9)
			vp.add_child(n)
			n.rng.seed = 5
			n.t = 3.0
			n.tips = tips
			n.set_course(c)
			var x := 0.0
			for i in int(60 * (1.5 + gap * k)):
				if k >= 6:      # the last two: the hand on the move
					x += 6.0
				n.tick(1.0 / 60.0, Vector2(x, 0))
		row += 1
	for i in 4:
		await process_frame
	await RenderingServer.frame_post_draw
	vp.get_texture().get_image().save_png(a[0])
	quit()
