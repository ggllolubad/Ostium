extends SceneTree
# What turns behind the great door, large and as small as the church shows it, at several moments: xvfb-run godot --path . --rendering-driver opengl3 --fixed-fps 10 --script res://tests/swirl_shot.gd -- <folder> [frames, for a clip]
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	root.size = Vector2i(1600, 1000)
	var g := Node2D.new()
	root.add_child(g)
	var b := ColorRect.new()
	b.color = Color(0.25, 0.22, 0.27)
	b.size = Vector2(1600, 1000)
	g.add_child(b)
	g.add_child(GreatDoor.swirl(Rect2(20, 20, 560, 953)))
	g.add_child(GreatDoor.swirl(Rect2(640, 20, 400, 680), 1.0, Color8(28, 25, 40)))
	g.add_child(GreatDoor.swirl(Rect2(1100, 20, 103, 185), 1.15, Color8(76, 65, 75)))
	var n := int(a[1]) if a.size() > 1 else 0
	for k in (n if n > 0 else 121):
		await process_frame
		if n > 0 or k in [10, 60, 120]:
			await RenderingServer.frame_post_draw
			root.get_texture().get_image().save_jpg("%s/w_%04d.jpg" % [a[0], k], 0.94)
	print("clip done")
	quit()
