extends SceneTree
## Pictures of what is read over a fight: the Paths, a hero's deck, the Chronicle with the order summary, and the Tips book.
## godot --path . --rendering-driver opengl3 --script res://tests/fight_sheets_shot.gd -- <out dir> [paths deck record tips]
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var what: Array = Array(a.slice(1)) if a.size() > 1 else ["paths", "deck", "record", "tips"]
	DirAccess.make_dir_recursive_absolute(a[0])
	SaveIO.dir = "user://test_saves_fight_sheets_shot"
	root.size = Vector2i(1600, 1000)
	if OS.get_environment("SHOT_SIZE") != "":
		var wh := OS.get_environment("SHOT_SIZE").split("x")
		root.size = Vector2i(int(wh[0]), int(wh[1]))
	Tutor.quiet = true
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.set_enabled(false)
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.visible = false
	m.gauntlet = true
	m.carry = {}
	var party := ["bulwark", "duelist", "elementalist"]
	m.party = party
	m.encounter_idx = 0
	m.run_mode = false
	m.s = Combat.new_state(party, Data.ENCOUNTERS[0].enemies, 1000)
	m.s.heroes[1]["sub"] = "bloodletter"
	m._begin_fight(Data.ENCOUNTERS[0])
	await create_timer(3.0).timeout
	for w in what:
		match w:
			"paths": m._toggle_paths()
			"deck": m._toggle_deck()
			"record": m._toggle_log()
			"tips": m._toggle_glossary()
		await create_timer(1.2).timeout
		root.get_texture().get_image().save_jpg(a[0].path_join(w + ".jpg"), 0.94)
		print("saved ", w)
		match w:
			"paths": m._toggle_paths()
			"deck": m._toggle_deck()
			"record": m._toggle_log()
			"tips": m._toggle_glossary()
		await create_timer(0.3).timeout
	quit()
