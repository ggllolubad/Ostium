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
	Run.meta["hybrids_seen"] = ["bladedancer>bloodletter", "bloodletter>executioner", "lastbastion>ironwarden"]
	if OS.get_environment("LONG") != "":             # the deck of a whole descent, a long fight
		var all: Array = Data.CARDS.keys().filter(func(c): return String(Data.CARDS[c].get("cls", "")) == "duelist" and not String(c).ends_with("+"))
		m.s.heroes[1].draw.append_array(all.slice(0, int(OS.get_environment("LONG"))))
		m.s.heroes[1].exhaust.append(all[3])
		for k in 90:
			m.s.log.append("\u2014 Round %d \u2014" % (k / 9 + 2) if k % 9 == 0 else ["Bulwark uses Brace.", "Grave Axe hits Bulwark for 11, 6 stopped by Block.", "Scald! (fire + water on Plague Wight, power 4)", "Plague Wight falls."][k % 4])
	m.plan_told = {"vigour": "4 of 6 vigour.", "mine": ["[b]Barrow Draugr[/b]: [color=#9c3d2b]-14 HP[/color], +2 Bleed", "[b]Plague Wight[/b]: [color=#9c3d2b]dies[/color]", "[b]Bulwark[/b]: +6 Block"], "foes": ["[b]Bulwark[/b]: [color=#9c3d2b]-5 HP[/color], -6 Block", "[b]Elementalist[/b]: [color=#9c3d2b]-8 HP[/color], +4 stress"]}
	for w in what:
		match w:
			"paths": m._toggle_paths()
			"deck":
				m._toggle_deck()
				m.turn_deck(int(m.s.heroes[1].id), int(OS.get_environment("LEAF")))
			"record": m._toggle_log()
			"tips": m._toggle_glossary()
		if w == "paths":
			(m.glossary as TipsBook).turn(1)
		await create_timer(1.6).timeout
		if w == "deck" and OS.get_environment("HOVER") != "":        # a card pointed at comes up to be read
			var hs: Control = m.deck_sheet.get_node("Table").hits
			hs.get_children().filter(func(c): return not c is Button)[int(OS.get_environment("HOVER"))].mouse_entered.emit()
			await create_timer(0.6).timeout
		root.get_texture().get_image().save_jpg(a[0].path_join(w + ".jpg"), 0.94)
		print("saved ", w)
		m.put_away()
		await create_timer(0.3).timeout
	quit()
