extends SceneTree
## A card struck and a card made better, as the game itself plays them, on each kind of page they can happen on. Saves every frame as jpg.
##   xvfb-run godot --path . --fixed-fps 24 --script res://tests/fate_shot.gd -- <out> hone strike merchant_strike merchant_hone floor_strike
var m: Node
var out := ""
var clip := ""
var n := 0
var drawn := -1
var rolling := false

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_fate"
	var a := OS.get_cmdline_user_args()
	out = a[0]
	var sz := OS.get_environment("SIZE")
	root.size = Vector2i(int(sz.get_slice("x", 0)), int(sz.get_slice("x", 1))) if sz != "" else Vector2i(1600, 1000)
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	UiStyle.settings["camp_view"] = true
	RenderingServer.frame_post_draw.connect(func():
		if rolling:
			if Engine.get_process_frames() == drawn:     # CardFate draws the screen once for itself: nobody sees that one, the frame after it counts
				n -= 1
			drawn = Engine.get_process_frames()
			root.get_texture().get_image().save_jpg("%s/%s_%04d.jpg" % [out, clip, n], 0.92)
			n += 1)
	for c in a.slice(1):
		await play(c)
	quit()

func wait(s: float) -> void:
	await create_timer(s).timeout

func press(t: String) -> bool:
	for b in m.run_ui.screen.find_children("*", "Button", true, false):
		if (String(b.text).begins_with(t) or String(b.tooltip_text).begins_with(t)) and not b.disabled:
			UiFeel.touch(b)
			b.pressed.emit()
			return true
	print("no button ", t, " on ", clip, ": ", m.run_ui.screen.find_children("*", "Button", true, false).map(func(b): return b.text))
	return false

func press_card(k: int) -> void:
	var cvs: Array = m.run_ui.screen.find_children("*", "UiCard", true, false).filter(func(x): return x.on_click.is_valid() if "on_click" in x else true)
	if cvs.is_empty():
		cvs = m.run_ui.screen.find_children("*", "", true, false).filter(func(x): return x is UiCard)
	print(clip, " cards ", cvs.size())
	if cvs.is_empty():
		return
	var c: UiCard = cvs[mini(k, cvs.size() - 1)]
	var ev := InputEventMouseButton.new()
	ev.button_index = MOUSE_BUTTON_LEFT
	ev.pressed = true
	UiFeel.touch(c)
	c._gui_input(ev)
	var e2 := ev.duplicate()
	e2.pressed = false
	c._gui_input(e2)

func play(what: String) -> void:
	clip = what
	n = 0
	var ui: RunUI = m.run_ui
	if ui.camp != null:
		ui.camp.leave()
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	m.hub.visible = false
	ui.visible = true
	ui.hub_world = "drowned"
	ui._begin_run()
	for k in 6:
		await process_frame
	Run.r.gold = 400
	Run.r.supplies["tools"] = 3
	Run.move_to(Run.next_nodes()[0])
	var nd: Dictionary = Run.node(Run.r.at)
	Run.r.resolving = Run.r.at
	var before: int = Run.r.heroes[0].deck.size()
	match what:
		"hone":
			nd.type = "camp"
			ui.show_field_camp()
			await wait(1.6)
			press("Hone")
		"strike":
			nd.type = "waypoint"
			ui.show_waypoint()
			await wait(1.6)
			press("Strike a Card")
		"merchant_strike":
			nd.type = "merchant"
			ui.show_merchant()
			await wait(1.6)
			ui._pick_removal(Run.price(50), ui.show_merchant)
		"merchant_hone":
			nd.type = "merchant"
			ui.show_merchant()
			await wait(1.6)
			ui._pick_upgrade(Run.r.heroes[0], ui.show_merchant, Run.price(60))
		"floor_strike":
			Run.r.pending = [{"kind": "remove", "hero": 0}]
			ui.show_map()
	await wait(2.0)
	rolling = true
	await wait(0.2)
	press_card(2)
	await wait(0.3)
	if what.ends_with("hone"):
		await wait(1.0)
		rolling = false
		n = 0
		rolling = true
		for t in ["Hone it", "Upgrade", "Hone", "Confirm"]:
			if ui.screen.find_children("*", "Button", true, false).any(func(b): return String(b.text).begins_with(t) and not b.disabled):
				press(t)
				break
	else:
		for b in ui.screen.find_children("*", "Button", true, false):
			print("  button: ", b.text)
	await wait(3.6)
	rolling = false
	print("clip ", what, " ", n, " frames; deck ", before, " -> ", Run.r.heroes[0].deck.size(), " better: ", Run.r.heroes[0].deck.filter(func(c): return String(c).ends_with("+")))
