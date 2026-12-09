extends SceneTree
# Screenshots for the starting decks (2026-12-08): the Chapter House's Starting Decks tab, a deck selected, and the
# Prepare screen with a hero bringing a path deck.
# Usage: godot --path . --rendering-driver opengl3 --script res://tests/deck_shot.gd -- <chapter|chapter_sel|prepare|chooser|unlocks|spoils|camp> <out.png>
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_decks"
	var args := OS.get_cmdline_user_args()
	var mode: String = args[0] if args.size() > 0 else "chapter"
	var out: String = args[1] if args.size() > 1 else "/tmp/deck_shot.png"
	root.size = Vector2i(1600, 1000)
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	Run.meta.ostia = 300
	Run.meta.stats = {"buff_momentum": 150, "execute": 6, "status_bleed": 120}
	Run.meta.decks_owned = ["duelist:bladedancer"]
	for h in Run.meta.roster:
		if h.key == "duelist":
			h.start_deck = "duelist:bladedancer"
	Run.meta_save()
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	if mode.begins_with("chapter"):
		if m.hub.title_ui:
			m.hub.title_ui.queue_free()
			m.hub.title_ui = null
		m.hub.visible = true
		m.hub.open_panel("chapter")
		for k in 4:
			await process_frame
		var p = m.hub.panel
		p.chapter_tab = "decks"
		p.deck_cls = "duelist"
		if mode == "chapter_sel":
			p.sel = {"kind": "deck", "id": "duelist:executioner" if OS.get_environment("DECK") == "" else OS.get_environment("DECK")}
		p.refresh()
	elif mode == "prepare" or mode == "chooser":
		m.hub.visible = false
		m.run_ui.visible = true
		m.run_ui.hub_world = "drowned"
		if mode == "chooser":
			# the deck chooser (2026-12-09): the Duelist, level 5 on the Executioner path, looking at the Bladedancer deck
			Run.meta.decks_owned = ["duelist:bladedancer", "duelist:executioner"]
			for h in Run.meta.roster:
				if h.key == "duelist":
					h.level = 5
					h.subclass = "executioner"
					m.run_ui.deck_view = {"hero": int(h.id), "sel": "duelist:bladedancer"}
			Run.meta_save()   # show_prepare reloads the meta from disk
		m.run_ui.show_prepare()
	elif mode == "unlocks":
		# the card unlock screen after a descent (2026-12-09): a path card earned by ten wins
		m.hub.visible = false
		m.run_ui.visible = true
		m.run_ui.hub_world = "drowned"
		Run.meta.stats["pathwins_bladedancer"] = 10
		var card := OS.get_environment("CARD") if OS.get_environment("CARD") != "" else "du_encore"
		m.run_ui.show_unlocks([card, "bw_church_door"], {}, 0)
	elif mode == "spoils" or mode == "camp":
		m.hub.visible = false
		m.run_ui.visible = true
		m.run_ui.hub_world = "drowned"
		m.run_ui._begin_run()
		for k in 4:
			await process_frame
		if mode == "spoils":
			Run.r.pending = [{"kind": "card", "hero": 1}]
			m.run_ui.show_reward()
		else:
			Run.r.supplies.tools = 2
			m.run_ui.show_field_camp()
	for k in 40:
		await process_frame
	root.get_texture().get_image().save_png(out)
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	quit()
