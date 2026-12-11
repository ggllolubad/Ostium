extends SceneTree
# Checks for the 2026-12-08 round of fixes, with a screenshot of each (run under a display, e.g. xvfb-run):
#   godot --path . --rendering-driver opengl3 --script res://tests/dec08_check.gd -- <out dir>
# the belt only in a fight; the Ordo's dropped-down cards picked up and moved; a saved descent: the church offers
# Continue and Abandon (not a new descent), the abbey keeps its hands off the company, abandoning ends it with its
# cost; the camp's market has a way back to the camp; honing at a field camp can go back before anything is honed;
# another player's hover shown on a descent screen; and the Mire Mother's fight in the bog ("Pinned in the Pool").
var fails := 0
var out := "/tmp"
var m

func ok(c: bool, what: String) -> void:
	print("%s %s" % ["ok  " if c else "FAIL", what])
	if not c:
		fails += 1

func shot(name: String) -> void:
	for k in 8:
		await process_frame
	root.get_texture().get_image().save_png(out.path_join(name + ".png"))

func frames(n: int) -> void:
	for k in n:
		await process_frame

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_dec08"
	var args := OS.get_cmdline_user_args()
	if args.size() > 0:
		out = args[0]
	root.size = Vector2i(1600, 1000)
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	Run.meta_load()

	# ---- Pinned in the Pool (mire_f2), in the bog
	var idx := -1
	for i in Data.ENCOUNTERS.size():
		if String(Data.ENCOUNTERS[i].get("key", "")) == "mire_f2":
			idx = i
	ok(idx >= 0, "Pinned in the Pool is an encounter")
	m.party = ["bulwark", "duelist", "elementalist"]
	m._start_encounter(idx)
	m.hub.visible = false
	await frames(30)
	ok(m.s.enemies.size() == 3, "three foes: catcher, leeches, hag")
	await shot("pinned_in_the_pool")

	# ---- the Ordo dropped down, a card picked up and moved
	var h: Array = m.s.heroes
	for hi in [0, 1, 2]:
		m.set_active(h[hi].id)
		m.on_card_clicked(h[hi].id, 0)
		if not m.targeting.is_empty():
			m.on_unit_clicked(m.valid_targets[0])
	await frames(5)
	ok(m.plan.size() >= 3, "three cards in the Ordo")
	var first_card: String = m.plan[0].card
	var strip = m.ordo_strip
	m.ordo_strip = null
	m._show_ordo_full(false)
	await frames(2)
	var s0: Control = m.ordo_slots[0]
	var p0: Vector2 = s0.get_global_rect().get_center()
	root.warp_mouse(p0)
	await frames(2)
	m.ordo_strip = strip   # the strip is there in play; the view stays down while the hand is over it
	var press := InputEventMouseButton.new()
	press.button_index = MOUSE_BUTTON_LEFT
	press.pressed = true
	press.position = p0
	press.global_position = p0
	Input.parse_input_event(press)
	await frames(3)
	ok(m.ordo_drag == 0, "a press on the first card picks it up")
	var p2: Vector2 = (m.ordo_slots[2] as Control).get_global_rect().get_center() + Vector2(30, 20)
	for k in 12:
		root.warp_mouse(p0.lerp(p2, (k + 1) / 12.0))
		var mv := InputEventMouseMotion.new()
		mv.position = p0.lerp(p2, (k + 1) / 12.0)
		mv.global_position = mv.position
		mv.button_mask = MOUSE_BUTTON_MASK_LEFT
		Input.parse_input_event(mv)
		await process_frame
	await shot("ordo_drag")
	var rel := InputEventMouseButton.new()
	rel.button_index = MOUSE_BUTTON_LEFT
	rel.pressed = false
	rel.position = p2
	rel.global_position = p2
	Input.parse_input_event(rel)
	await frames(4)
	ok(m.ordo_drag == -1, "letting go sets it down")
	ok(String(m.plan[m.plan.size() - 1].card) == first_card or String(m.plan[min(2, m.plan.size() - 1)].card) == first_card, "the first card now plays last")
	m.ordo_strip = strip
	m._hide_ordo_full()

	# ---- the belt: shown in the fight, gone on the chart
	m.s.belt = ["fl_heal"]
	m.refresh_all()
	await frames(3)
	ok(m.pile_belt.visible and m.pile_belt.count == 1, "the belt shows in a fight, as a pile of one flask")
	m.run_ui.hub_world = "drowned"
	m.run_ui._begin_run()
	await frames(6)
	m.run_ui.show_map()
	await frames(4)
	ok(not m.belt_layer.visible, "the belt's cards are gone on the chart")
	await shot("map_no_belt")

	# ---- the camp's market: back to the camp
	var wp := ""
	for nid in Run.r.map.nodes:
		if String(Run.r.map.nodes[nid].type) == "waypoint":
			wp = nid
	Run.r.at = wp
	Run.r.resolving = wp
	m.run_ui.show_waypoint()
	await frames(3)
	m.run_ui.show_merchant()
	await frames(3)
	ok(_has_button(m.run_ui.screen, "Back to the camp"), "the camp's market has Back to the camp")
	await shot("camp_market_back")

	# ---- the field camp: honing can go back while nothing is honed, the food given back
	Run.r.supplies.food = 5
	m.run_ui.show_field_camp()
	await frames(3)
	var hone := _button(m.run_ui.screen, "Hone")
	ok(hone != null, "the field camp offers Hone")
	if hone != null:
		hone.pressed.emit()
		await frames(3)
		ok(int(Run.r.supplies.food) == 3, "honing takes two food")
		var back := _button(m.run_ui.screen, "Back")
		ok(back != null, "the first hero's upgrade sheet has Back")
		await shot("hone_back")
		if back != null:
			back.pressed.emit()
			await frames(3)
			ok(int(Run.r.supplies.food) == 5, "Back gives the food back")
			ok(_button(m.run_ui.screen, "Hone") != null, "and returns to the camp")

	# ---- another player's hover on a reward screen
	Run.r.pending = [{"kind": "card", "hero": 0}]
	m.run_ui.show_reward()
	await frames(4)
	var cards := []
	for c in m.run_ui.screen.get_children():
		if c is UiCard:
			cards.append(c)
	if m.run_ui.shown.is_empty():
		m.run_ui.shown = cards   # alone the screen does not share; for the check, name its cards as co-op would
	m.run_ui.remote_hover(2, m.run_ui.serial, 1, true)
	await frames(6)
	ok((m.run_ui.remote_marks.get(2, []) as Array).size() >= 3, "a partner's hover is shown: the card lifted, magnified, ringed and named")
	await shot("remote_hover")
	m.run_ui.remote_hover(2, m.run_ui.serial, 1, false)
	await frames(2)
	ok(not m.run_ui.remote_marks.has(2), "and taken down when they look away")

	# ---- a saved descent: the abbey keeps its hands off, the church offers Continue and Abandon
	Run.r.pending = []
	Run.save()
	ok(Run.descent_underway(), "a saved descent is underway")
	m._show_menu()
	await frames(6)
	m.hub.show_garth()
	await frames(4)
	for shop in ["company", "smithy", "infirmarium", "guesthouse"]:
		m.hub.open_panel(shop)
		ok(m.hub.panel == null, "%s stays shut while the company is below" % shop)
	m.hub.open_panel("scriptorium")
	ok(m.hub.panel != null, "the Scriptorium still opens")
	m.hub.close_panel()
	await frames(3)
	m.hub.open_panel("smithy")
	await shot("abbey_shut")
	m.hub.visible = false
	m.run_ui.visible = true
	m.run_ui.show_hub()
	await frames(6)
	ok(_has_button(m.run_ui.screen, "Continue the descent"), "the church offers Continue the descent")
	ok(_has_button(m.run_ui.screen, "Abandon the descent"), "and Abandon the descent")
	ok(not _has_button(m.run_ui.screen, "Prepare the expedition"), "and no new descent over it")
	await shot("church_underway")
	m.run_ui._abandon_ask()
	await frames(4)
	await shot("abandon_ask")
	var ostia0 := int(Run.meta.ostia)
	var turn := _button(m.run_ui.screen, "Turn back")
	ok(turn != null, "the question has Turn back")
	if turn != null:
		turn.pressed.emit()
		await frames(6)
		ok(not Run.has_save(), "turning back ends the descent")
		ok(String(Run.r.get("outcome", "")) == "abandoned", "as abandoned")
		ok(int(Run.meta.ostia) >= ostia0, "the order pays what it pays")
		await shot("abandon_end")

	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)

func _button(n: Node, text_start: String) -> Button:
	for c in n.get_children():
		if c is Button and String((c as Button).text).begins_with(text_start) and c.is_visible_in_tree():
			return c
		var r := _button(c, text_start)
		if r != null:
			return r
	return null

func _has_button(n: Node, text_start: String) -> bool:
	return _button(n, text_start) != null
