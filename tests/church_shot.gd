extends SceneTree
# The church of doors as the player sees it: a first run (one door open), then the whole road open.
# godot --path . --rendering-driver opengl3 --script res://tests/church_shot.gd -- <outdir>
func _initialize() -> void:
	SaveIO.dir = "user://test_saves"
	var args := OS.get_cmdline_user_args()
	var out: String = args[0]
	root.size = Vector2i(1600, 1000)
	UiStyle.load_fonts()
	Tutor.quiet = true
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.visible = false
	m.run_ui.visible = true
	for all in [false, true]:
		SaveIO.remove(Run.meta_path())
		Run.meta_load()
		if all:
			Run.meta.doors = Data.STORY.order.duplicate()
			Run.meta.cleared = Data.STORY.order.slice(0, 8)
		Run.meta_save()   # show_hub reads it again
		m.run_ui.hub_world = "mire" if all else "drowned"
		m.run_ui.show_hub()
		await create_timer(1.5).timeout
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png(out + "/church_%s.png" % ("open" if all else "first"))
		print("saved church ", all)
	quit()
