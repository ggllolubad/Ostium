extends SceneTree
## The table before the door in the running game: setting out, a hero's decks, pressing on. One jpg each.
##   xvfb-run godot --path . --script res://tests/setting_out_shot.gd -- <out> prepare few packs tuned press press_big
var m: Node
var out := ""
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_setting"
	var a := OS.get_cmdline_user_args()
	out = a[0]
	var sz := OS.get_environment("SIZE")
	root.size = Vector2i(int(sz.get_slice("x", 0)), int(sz.get_slice("x", 1))) if sz != "" else Vector2i(1600, 1000)
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	for q in a.slice(1):
		await play(q)
	quit()

func wait(s: float) -> void:
	await create_timer(s).timeout

func snap(n: String) -> void:
	for i in 6:
		await process_frame
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_jpg("%s/%s.jpg" % [out, n], 0.94)
	print("saved ", n)

func roster(keys: Array) -> void:
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	var R: Array = Run.meta.roster
	for i in keys.size():
		while R.size() <= i:
			var h: Dictionary = R[0].duplicate(true)
			h.id = 900 + i
			R.append(h)
		var h: Dictionary = R[i]
		h.key = keys[i]
		h.name = ["Quill of the Fen", "Thibault Orme", "Bertram Crowfoot", "Bede the Younger"][i]
		h.level = [3, 6, 5, 2][i]
		h.stress = [20, 45, 64, 12][i]
		h.subclass = ["", "", "last_bastion", ""][i] if keys[i] == "bulwark" else ""
		h.erase("start_deck")
	R[2 if R.size() > 2 else 0]["injuries"] = [Run.C.injuries.keys()[0], Run.C.injuries.keys()[1]]
	Run.meta.party = R.slice(0, keys.size()).map(func(h): return h.id)
	Run.meta["decks_owned"] = StarterDecks.for_calling("bulwark") + StarterDecks.for_calling("duelist") + StarterDecks.for_calling("elementalist")

func play(what: String) -> void:
	var ui: RunUI = m.run_ui
	m.hub.visible = false
	ui.visible = true
	ui.deck_view = {}
	roster(["elementalist", "duelist", "bulwark", "vessel"] if not what.begins_with("few") else ["duelist", "bulwark", "elementalist"])
	ui.hub_world = OS.get_environment("WORLD") if OS.get_environment("WORLD") != "" else "drowned"
	if what.begins_with("press"):
		ui._begin_run()
		await wait(0.5)
		Run.r.outcome = "victory"
		Run.r.pending = []
		Run.r["kills_foe"] = 40 if what == "press_big" else 9
		for i in Run.r.heroes.size():
			Run.r.heroes[i].hp = int(Run.max_hp(Run.r.heroes[i]) * [0.7, 0.4, 0.9, 0.6][i])
		ui.thr_world = OS.get_environment("WORLD")
		print("won ", Run.ostia_won())
		ui.show_threshold()
	else:
		Run.meta["vows"] = [Run.C.ascension[0].id] if what != "few" else []
		var hs: Array = Abbey.party_heroes()
		for i in hs.size():
			hs[i].name = ["Quill of the Fen", "Bertram Crowfoot", "Thibault Orme", "Bede the Younger"][i]
			hs[i].stress = [20, 64, 45, 12][i]
			hs[i].level = [3, 6, 5, 2][i]
			hs[i]["injuries"] = [Run.C.injuries.keys()[0], Run.C.injuries.keys()[1]] if i == 1 else []
			if hs[i].key == "bulwark":
				hs[i]["subclass"] = "last_bastion"
				hs[i]["start_deck"] = "bulwark:last_bastion"
		ui.show_prepare()
		if what in ["packs", "tuned"]:
			await wait(0.5)
			ui.deck_view = {"hero": hs.filter(func(h): return h.key == ("elementalist" if what == "tuned" else "bulwark"))[0].id}
			ui.show_prepare()
	var mo := InputEventMouseMotion.new()
	mo.position = Vector2(2, 500)
	root.warp_mouse(Vector2(2, 500))
	root.push_input(mo)
	await wait(1.2)
	await snap(what)
