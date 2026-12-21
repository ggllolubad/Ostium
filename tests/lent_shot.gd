extends SceneTree
# Screenshots for the Prior's wardens and the unsealed-cards screens (2026-12-21).
# Usage: xvfb-run godot --path . --rendering-driver opengl3 --script res://tests/lent_shot.gd -- <mode> <out.png> [n]
#   company       the company panel with every guest Shattered: the three wardens at the cross
#   company_one   the same with one guest still able, standing in the fourth place
#   garth         the yard, the wardens in the row of faces at its foot
#   prepare       the Prepare screen with the wardens
#   card          one unsealed card, arrived at the usual way (the ink has drained)
#   card_next     the card after it, `WAIT` seconds into its calm arrival (default: settled)
#   film, film_ink the change from one card to the next in five frames: the calm arrival, and the old ink wipe
#   card_back     a card opened from the sheet of all of them
#   summary       all the unsealed cards on one sheet; n = how many (default 8), PAGE = which sheet
#   home          the homecoming with new cards to see: the two ways on
# SHOT_SIZE=WxH sets the window (scripts/stage.gd); WAIT=seconds before the shot.
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_lent_shot"
	var args := OS.get_cmdline_user_args()
	var mode: String = args[0] if args.size() > 0 else "company"
	var out: String = args[1] if args.size() > 1 else "/tmp/lent_shot.png"
	var n := int(args[2]) if args.size() > 2 else 8
	root.size = Vector2i(1600, 1000)
	if OS.get_environment("SHOT_SIZE") != "":
		var wh := OS.get_environment("SHOT_SIZE").split("x")
		root.size = Vector2i(int(wh[0]), int(wh[1]))
	var wait := float(OS.get_environment("WAIT")) if OS.get_environment("WAIT") != "" else 1.8
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.r = {}
	Run.meta_load()
	if mode in ["company", "company_one", "garth", "prepare"]:
		for i in Run.meta.roster.size():
			var h: Dictionary = Run.meta.roster[i]
			h.level = 3 if i < 2 else 2
			h.shattered = 0 if (mode == "company_one" and i == 1) else 2
		Run.meta.ostia = 6
	Run.meta_save()
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	if mode in ["company", "company_one", "garth"]:
		m.hub.visible = true
		m.hub._set_pan(0.0)
		m.hub.hud.visible = true
		m.hub.input_on = true
		m.hub.show_garth()
		if mode != "garth":
			m.hub.open_panel("company")
			await process_frame
			m.hub.panel.modulate.a = 1.0
	else:
		m.hub.visible = false
		m.run_ui.visible = true
		m.run_ui.hub_world = "drowned"
		# a spread of real cards from several callings, the rarer ones first
		var cards: Array = []
		for rar in ["L", "R", "U"]:
			for cid in Data.CARDS:
				var c: Dictionary = Data.CARDS[cid]
				if String(c.get("rarity", "")) == rar and Data.HEROES.has(String(c.get("cls", ""))) and not String(cid).ends_with("+") and cards.size() < n and (cards.size() % 3 != 0 or String(c.cls) != "bulwark"):
					if cards.filter(func(k): return String(Data.CARDS[k].cls) == String(c.cls)).size() < int(ceil(n / 3.0)):
						cards.append(cid)
		if mode == "prepare":
			m.run_ui.show_prepare()
		elif mode == "card":
			m.run_ui.show_unlocks(cards, {}, 0)
		elif mode == "card_next":
			m.run_ui.show_unlocks(cards, {}, 0)
			await create_timer(1.5).timeout
			m.run_ui.show_unlocks(cards, {}, 1, true)
		elif mode == "film" or mode == "film_ink":
			# the change from one card to the next, slowed twenty times and shot five times on the way: `film` the
			# calm arrival, `film_ink` the ink wipe every card had before it. Saves <out>_0.png .. <out>_4.png.
			m.run_ui.show_unlocks(cards, {}, 0)
			await create_timer(1.6).timeout
			Engine.time_scale = 0.05
			m.run_ui.show_unlocks(cards, {}, 1, mode == "film")
			var at := 0.0
			var marks := [0.03, 0.09, 0.16, 0.26, 0.45]   # seconds into the change, as a player would see them
			for i in marks.size():
				await create_timer((marks[i] - at) / 0.05, true, false, true).timeout
				at = marks[i]
				await process_frame
				root.get_texture().get_image().save_png("%s_%d.png" % [out.get_basename(), i])
			Engine.time_scale = 1.0
			print("saved film ", out)
			quit()
			return
		elif mode == "card_back":
			m.run_ui.show_unlocks(cards, {}, 2, true, 0)
		elif mode == "summary":
			m.run_ui.show_unlock_summary(cards, {}, int(OS.get_environment("PAGE")) if OS.get_environment("PAGE") != "" else 0)
		elif mode == "home":
			Abbey.start_descent("hunt", "drowned", 21)
			Run.r.outcome = "defeat"
			Run.r.new_cards = cards
			m.run_ui.show_end()
	await create_timer(wait).timeout
	for k in 3:
		await process_frame
	root.get_texture().get_image().save_png(out)
	print("saved ", out)
	quit()
