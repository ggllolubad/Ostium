extends SceneTree
## A frame of the ink wipe, mid-way, to check it covers the whole window (scripts/stage.gd). -- <out.png>
func _initialize() -> void:
	SaveIO.dir = "user://test_saves"
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	for k in 30:
		await process_frame
	UiFlair.wipe(self, "test", 4.0)
	for k in 12:
		await process_frame
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png(OS.get_cmdline_user_args()[0])
	quit()
