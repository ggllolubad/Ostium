extends SceneTree
# The endless descent's pages through the real buttons: godot --path . --script res://tests/endless_shot.gd -- <folder>, with --fixed-fps 60
# (a display is needed: xvfb-run). Church, Prepare, the mark, the map after it, turning back, and both ends.
var out := "/tmp"
var m: Node
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	fails += 0 if c else 1

func snap(name: String, frames := 150) -> void:
	# nothing is drawn while the screens play out, only the last frames before a picture (run with --fixed-fps 60)
	for k in frames:
		await process_frame
	RenderingServer.render_loop_enabled = true
	for k in 5:
		await process_frame
	root.get_texture().get_image().save_png(out.path_join(name + ".png"))
	print("saved ", name)
	RenderingServer.render_loop_enabled = false

func press(label: String) -> bool:
	for b in m.run_ui.screen.find_children("*", "Button", true, false):
		if String(b.text) == label and not b.disabled:
			b.pressed.emit()
			return true
	return false

func mark() -> void:
	Run.r.map.nodes[Run.r.map.layers[-1][0]].visited = true
	Run.r.at = Run.r.map.layers[-1][0]
	Run.r.nodes_moved = Run.layers() - 1
	Run.r.kills_foe = 14
	Run.r.kills_elite = 4
	Run.r.elites_won = 2
	Run.r.outcome = "victory"
	Run.r.pending = []
	m.run_ui.show_map()

func _initialize() -> void:
	SaveIO.dir = "user://test_saves"
	var a := OS.get_cmdline_user_args()
	if a.size() > 0:
		out = a[0]
	var sz := OS.get_environment("SIZE")
	root.size = Vector2i(int(sz.get_slice("x", 0)), int(sz.get_slice("x", 1))) if sz != "" else Vector2i(1600, 1000)
	RenderingServer.render_loop_enabled = false
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	Endless.rehearse = true
	Run.meta_load()
	Run.meta.runs = 1
	Run.meta.cleared = ["drowned"]
	Run.meta.doors = ["drowned", "mire"]
	Run.meta.crypt_offered = true
	Run.meta.endless_door = true         # the unlocking has its own test (great_door_shot.gd)
	Run.meta_save()
	m.hub.visible = false
	m.run_ui.visible = true
	m.run_ui.show_hub()
	Tutor.quiet = false
	Tutor.done_list().append("church")
	m.run_ui.show_hub()
	await snap("0_tip")
	Tutor.shelve()
	Tutor.quiet = true
	m.run_ui.show_hub()
	await snap("1_church")
	ok(press("Endless descent"), "the church offers the endless descent")
	await snap("2_prepare")
	ok(press("Descend"), "and it can be set out on")
	for k in 20:
		await process_frame
	ok(Endless.on() and Run.layers() == Endless.LAYERS, "an endless descent is under way")
	Run.r.heroes[1].hp = int(Run.r.heroes[1].hp) - 14
	Run.r.heroes[2].stress = 62
	Run.r.gold = 240
	mark()
	await snap("3_mark")
	ok(press(String(Endless.vow(String(Endless.d().offer[1].vow)).name)), "a vow can be chosen")
	await snap("3_mark_chosen")
	ok(press("Swear it and go on"), "and sworn")
	for k in 20:
		await process_frame
	Run.r.pending = []
	m.run_ui.show_map()
	await snap("4_map")
	Run.r.asc = ["a_food", "a_hp", "a_stress", "a_elite", "a_prices", "a_boss"]
	Run.r.heroes[1].dead = true
	mark()
	Run.r.endless.offer[1].reward = {"kind": "relic", "relics": ["rl_moneylenders_scale"]}
	Run.r.endless.offer[2] = {"vow": "a_scaling", "again": 0, "reward": {"kind": "relics", "relics": ["rl_fences_thumb_ring", "rl_lantern_hook"]}}
	m.run_ui.show_map()
	await snap("5_mark_late")
	var at_mark: Dictionary = Run.r.duplicate(true)
	press(String(Endless.vow(String(Endless.d().offer[2].vow)).name))
	ok(press("Swear it and go on"), "and another")
	for k in 10:
		await process_frame
	Run.r.pending = []
	Run.r.stash.append(Run.gear_drop())
	Run.save()
	m.run_ui.show_map()
	m.run_ui._abandon_ask()
	await snap("6_turn_back")
	for h in Run.r.heroes:
		h.dead = true
	Run.r.outcome = "defeat"
	m.run_ui.show_map()
	await snap("7_fall")
	Run.r = at_mark
	m.run_ui.show_map()
	ok(press("Climb home with %d Ostia" % Endless.worth_now()), "the mark offers the way home")
	await snap("8_home")
	print("PASS" if fails == 0 else "%d failed" % fails)
	quit()
