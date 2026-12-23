extends SceneTree
# Screenshots of the abbey: the title, the garth, each room, and every shop panel with some state in it.
# Usage: godot --path . --rendering-driver opengl3 --script res://tests/hub_shot.gd -- <outdir> [only]

var out := "/tmp/hub_shots"
var hub: Hub

func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size() > 0:
		out = args[0]
	var only: String = args[1] if args.size() > 1 else ""
	DirAccess.make_dir_recursive_absolute(out)
	root.size = Vector2i(1600, 1000)
	UiStyle.load_fonts()
	SaveIO.dir = "user://test_saves"
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	_seed_state()
	var main := Control.new()
	var stub := GDScript.new()   # hub.gd asks main for its co-op
	stub.source_code = "extends Control\nvar coop = null\n"
	stub.reload()
	main.set_script(stub)
	main.theme = UiStyle.make_theme()
	main.size = Vector2(1600, 1000)
	root.add_child(main)
	hub = Hub.new()
	hub.main = main
	main.add_child(hub)
	await process_frame
	if only == "" or only == "title":
		hub.show_title()
		await process_frame
		for c in hub.title_ui.get_children():
			c.modulate.a = 1.0
		await _shot("title_0")
		hub._set_pan(700.0)
		await _shot("title_mid")
		hub._set_pan(0.0)
		if hub.title_ui:
			hub.title_ui.queue_free()
			hub.title_ui = null
		hub.hud.visible = true
	hub.input_on = true
	if only == "" or only == "garth":
		hub.show_garth()
		await _shot("garth")
		hub.ring.hover_at(Vector2(800, 420))
		for k in 20:
			await process_frame
		await _shot("garth_hover")
		hub.ring.set_heading(deg_to_rad(104))
		await _shot("garth_east")
	for room in ["smithy", "infirmarium", "almonry", "cellarium", "sacristy", "scriptorium", "chapter", "guesthouse"]:
		if only != "" and only != room and only != "panels":
			continue
		hub.show_room(room)
		if only != "panels":
			await _shot("room_" + room)
		hub.open_panel(room)
		await process_frame
		hub.panel.modulate.a = 1.0
		if room == "smithy":
			hub.panel.sel = {"kind": "armoury", "item": Run.meta.armoury[0]}
			hub.panel.refresh()
		if room == "sacristy" and OS.get_environment("CASE_TRAY") != "":
			hub.panel.case_tray = int(OS.get_environment("CASE_TRAY"))
			hub.panel.refresh()
		if room == "scriptorium":
			hub.panel.sel = {"kind": "foe", "key": Data.WORLDS.drowned.foes[0]}
			hub.panel.refresh()
		await _shot("panel_" + room)
		if room == "scriptorium":
			for k in ["ledger", "worlds", "truth", "chronicle", "lessons"]:
				hub.panel.tab = k
				hub.panel.sel = {}
				hub.panel.refresh()
				await _shot("panel_scriptorium_" + k)
		if room == "chapter":
			hub.panel.chapter_tab = "decks"
			hub.panel.sel = {"kind": "deck", "id": StarterDecks.for_calling("bulwark")[0]}
			hub.panel.refresh()
			await _shot("panel_chapter_decks")
			# the Callings (2026-12-17): an open calling, one on its way (a tally), and the secret one
			hub.panel.chapter_tab = "callings"
			for k in ["duelist", "pursuivant", "billman", "vessel"]:
				hub.panel.sel = {"kind": "calling", "key": k}
				hub.panel.refresh()
				await _shot("panel_chapter_callings_" + k)
		hub.panel.queue_free()
		hub.panel = null
	if only == "" or only == "company" or only == "panels":
		hub.show_garth()
		hub.open_panel("company")
		await process_frame
		hub.panel.modulate.a = 1.0
		await _shot("panel_company")
	quit()

func _shot(name: String) -> void:
	for i in 5:
		await process_frame
	if hub.panel != null:
		await create_timer(1.0).timeout   # the panel is set down and its contents laid out (2026-12-02)
	root.get_texture().get_image().save_png("%s/%s.png" % [out, name])
	print("saved ", name)

## A lived-in abbey: more guests, gear, runes, relics, wounds, a found relic still veiled, a cleared world.
func _seed_state() -> void:
	var m: Dictionary = Run.meta
	m.ostia = 340
	Unlocks.add("conj", 10)   # the Alchemist earned (callings come by deeds since 2026-12-17)
	Run.check_callings()
	m.ostia = 340
	Abbey.recruit(0)
	m.roster[0].injuries = ["broken_ribs", "broken_arm"]
	m.roster[0].stress = 64
	m.roster[1].deck.append("dread")
	m.roster[1].stress = 112
	if m.roster.size() > 3:
		m.roster[3].shattered = 1
	for id in ["w_templar_hammer", "a_brigandine", "t_rosary", "w_notched_rapier", "a_hauberk"]:
		m.armoury.append({"id": id, "runes": []})
	m.armoury[0].temper = 1
	m.runes = ["r_iron", "r_blood", "r_wrath"]
	m.relics = {"rl_bell_clapper": "known", "rl_saints_finger": "known", "rl_drowned_lantern": "veiled"}
	m.carried = ["rl_bell_clapper"]
	if OS.get_environment("ALL_RELICS") != "":   # every relic known, to check the case holds them all
		for id in Run.C.relics:
			m.relics[id] = "known"
	m.provisions.food = 3
	m.provisions.light = 2
	m.provisions.belt = ["fl_heal", "fl_fire"]
	m.cleared = ["drowned"]
	m.doors = ["drowned", "mire"]
	m.vows = ["a_hp"]
	m.wins = 1
	for k in Data.WORLDS.drowned.foes:
		m.codex.foes[k] = [3, 2]
	m.ostia = 186
	var ids: Array = Run.C.gear.keys()
	for i in 11:
		m.armoury.append({"id": ids[(i * 7) % ids.size()], "runes": []})
	m.runes = ["r_iron", "r_blood", "r_wrath", "r_iron", "r_blood", "r_wrath"]
	for i in 5:
		var h: Dictionary = m.roster[i % 3].duplicate(true)
		h.id = 900 + i
		m.roster.append(h)
	m.vows = Run.C.ascension.map(func(a): return a.id)
	for id in Run.C.relics:
		m.relics[id] = "known"
	for k in ["food", "light", "medicine", "tools"]:
		m.provisions[k] = int(Abbey.A.cellarium[k].cap)
	Run.meta_save()

