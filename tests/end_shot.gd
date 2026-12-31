extends SceneTree
## The end of a descent as the game shows it: coming home, turning back, falling, and the sealed cards.
##   xvfb-run godot --path . --rendering-driver opengl3 --script res://tests/end_shot.gd -- <out> home home_loss turned fell fell_second endless_home cards cards_open cards_one | film <frames dir>
var m: Node
var out := ""
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_end"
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

func snap(n: String) -> void:
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_jpg(out.path_join(n + ".jpg"), 0.94)
	print("saved ", n)

func wait(s: float) -> void:
	await create_timer(s).timeout

const FRESH := ["bm_mend_the_haft", "al_aqua_fortis", "bw_shatterguard", "or_red_harvest", "al_athanor", "du_hundred_touches", "el_conflux"]

func pick() -> Array:
	var got := []
	for r in ["C", "U", "R", "X", "L", "U", "C", "R"]:
		for k in Unlocks.tasks():
			if not got.has(k) and Data.CARDS.has(k) and String(Data.CARDS[k].get("rarity", "")) == r and hash(k + "7") % 5 == 0:
				got.append(k)
				break
	return got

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
	if what.begins_with("cards") or what == "film":
		var cs := pick()
		if what == "cards_one":
			cs = cs.slice(4, 5)
		SealedCards._broken = {}
		ui.show_unlocks(cs, {}, 0)
		await wait(1.0)
		var s: SealedCards = ui.screen.find_children("*", "Control", true, false).filter(func(c): return c is SealedCards)[0]
		if what == "cards_open":
			for i in 4:
				s.press(i)
			await wait(2.6)
			s._point(1)
			await wait(0.4)
		if what == "film":
			var f := 0
			var acts := {24: func(): s.press(1), 62: func(): s.press(4), 104: func(): s._point(4), 140: func(): s._leave(4), 150: func(): s.break_all()}
			for k in 230:
				if acts.has(k):
					acts[k].call()
				await process_frame
				await RenderingServer.frame_post_draw
				root.get_texture().get_image().save_jpg("%s/f_%04d.jpg" % [out, k], 0.93)
			print("clip done")
			return
		await snap(what)
		return
	ui._begin_run()
	for k in 6:
		await process_frame
	Run.r.gold = 240
	Run.r.world = ui.hub_world
	Run.move_to(Run.next_nodes()[0])
	var hs: Array = Run.r.heroes
	Run.r.relics = ["rl_tidestone", "rl_black_pearl"]
	Run.r["elites_won"] = 2
	match what:
		"home", "home_loss":
			Run.r.outcome = "victory"
			Run.r.commission = OS.get_environment("RULER") if OS.get_environment("RULER") != "" else "drowned_king"
			if what == "home_loss":
				hs[1]["dead"] = true
		"turned":
			Run.abandon(-1)
		"fell":
			Run.r.outcome = "defeat"
			for h in hs:
				h["dead"] = true
		"fell_second":
			Run.r.outcome = "defeat"
			Run.r["descent_no"] = 2
			Run.r["first"] = {"shape": "hunt", "world": "drowned", "ostia": 220, "opened": [], "lines": []}
			for h in hs:
				h["dead"] = true
	ui.show_end()
	if what == "fell":
		await wait(1.9)
		await snap("fell_early")
	await wait(4.0)
	await snap(what)
	if OS.get_environment("HOLD") != "":
		for b in ui.screen.find_children("*", "Button", true, false):
			if b.text in ["Come home", "What comes home"]:
				b.pressed.emit()
		await wait(0.6)
		await snap(what + "_held")
