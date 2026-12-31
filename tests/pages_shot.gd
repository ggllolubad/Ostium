extends SceneTree
## The pages of a descent that were parchment, as the game shows them now: path, level (talents), upgrade and strike away from a camp, a card's place, an event's cards.
##   xvfb-run godot --path . --script res://tests/pages_shot.gd -- <out> path path_match talent talent2 talent_boss event_card hone_floor hone_merchant hone_sure strike_floor cull_merchant swap
var m: Node
var out := ""
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_pages"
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

func play(what: String) -> void:
	var ui: RunUI = m.run_ui
	for v in [ui.camp, ui.spoils, ui.stall]:
		if v != null and is_instance_valid(v):
			v.leave()
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	m.hub.visible = false
	ui.visible = true
	ui.hub_world = OS.get_environment("WORLD") if OS.get_environment("WORLD") != "" else "drowned"
	ui._begin_run()
	for k in 6:
		await process_frame
	Run.r.gold = 400
	Run.r.world = ui.hub_world
	Run.move_to(Run.next_nodes()[0])
	var nd: Dictionary = Run.node(Run.r.at)
	Run.r.resolving = Run.r.at
	if what in ["event_card", "swap"]:
		nd.type = "event"
	if what == "talent_boss":
		for i in Data.ENCOUNTERS.size():
			if String(Data.ENCOUNTERS[i].tier) == "boss" and String(Data.ENCOUNTERS[i].get("world", "drowned")) == ui.hub_world:
				nd.type = "boss"
				nd.room = i
				break
	var hero := 0
	for i in Run.r.heroes.size():
		if OS.get_environment("HERO") == Run.r.heroes[i].key:
			hero = i
	var h: Dictionary = Run.r.heroes[hero]
	if OS.get_environment("HERO") != "":
		h.key = OS.get_environment("HERO")
	match what:
		"path", "path_match":
			if what == "path_match":
				h["run_deck_path"] = Data.HEROES[h.key].subclasses.keys()[1]
			Run.r.pending = [{"kind": "subclass", "hero": hero}]
			ui.show_map()
		"talent", "talent2", "talent_boss":
			Run.r.pending = [{"kind": "talent", "hero": hero, "level": 5, "picks": {"talent": ["sharp", "grit", "steady"], "talent2": ["quick", "iron_hide", "studied"], "talent_boss": ["tough", "steady", "iron_hide"]}[what]}]
			ui.show_map()
		"event_card":
			Run.r.pending = [{"kind": "card", "hero": hero}]
			ui.show_map()
		"hone_floor":
			Run.r.pending = [{"kind": "upgrade", "hero": hero}]
			ui.show_map()
		"strike_floor":
			Run.r.pending = [{"kind": "remove", "hero": hero}]
			ui.show_map()
		"hone_merchant":
			nd.type = "merchant"
			ui.show_merchant()
			await wait(0.8)
			ui._pick_upgrade(h, ui.show_merchant, 60)
		"hone_sure":
			nd.type = "merchant"
			ui.show_merchant()
			await wait(0.8)
			ui._pick_upgrade(h, ui.show_merchant, 60)
			ui._confirm_upgrade(h, 0, ui.show_merchant, 60)
		"cull_merchant":
			nd.type = "merchant"
			ui.show_merchant()
			await wait(0.8)
			ui._pick_removal(50, ui.show_merchant)
		"swap":
			ui._basic_pick(h, Run.card_choices(h)[0], func(_c): pass, func(): pass)
	var mo := InputEventMouseMotion.new()
	mo.position = Vector2(2, 500)
	root.push_input(mo)
	await wait(1.8)
	for i in 4:
		await process_frame
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_jpg("%s/%s.jpg" % [out, what], 0.94)
	print("saved ", what)
