extends SceneTree
# the real church as it stands in the game, half way down the road; and today's Company sheet. -- <outdir>
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_mock"
	var o := OS.get_cmdline_user_args()[0]
	root.size = Vector2i(1600, 1000)
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	for k in 6: await process_frame
	Tutor.quiet = true
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	Run.meta.crypt_offered = true
	Run.meta.doors = ["drowned", "rime", "baths", "pits", "mire", "barrow", "foundry", "pyre", "hive", "coast"]
	Run.meta.cleared = ["drowned", "rime", "baths", "mire"]
	Run.meta_save()
	pass
	m._ensure_run_ui()
	m.run_ui.hub_world = "mire"
	m.open_church()
	for k in 240: await process_frame
	root.get_texture().get_image().save_png(o + "/church_ui_mire.png")
	print("saved church")
	quit()
