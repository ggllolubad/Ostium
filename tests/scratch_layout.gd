extends SceneTree
func _initialize() -> void:
	SaveIO.dir = "user://test_saves"
	root.size = Vector2i(1600, 1000)
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	m._start_encounter(0)
	for k in 6: await process_frame
	for c in [m.summary_panel, m.energy_view, m.commit_btn, m.undo_btn, m.kit_box]:
		print(c.name, " ", c.get_global_rect())
	quit()
