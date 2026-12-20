extends SceneTree
# The seven saints (Cole, 2026-12-20): the playtest switch is hidden in Settings until the seven saints' heads over the
# church door are touched in their order (scripts/abbey_ring.gd SAINT_ORDER); it stays shown while it is on, and
# turning it on puts a hero of every calling in the book at once (Abbey.sync_debug_roster), not at the church.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func _switch_shown(host: Control) -> bool:
	SettingsPanel.page = "game"
	var p := SettingsPanel.open(host)
	var found := false
	for c in p._sheet.get_children():
		if c is Button and String(c.text).begins_with("Playtest: unlock everything"):
			found = true
	p.queue_free()
	return found

func _initialize() -> void:
	root.size = Vector2i(1600, 1000)
	UiStyle.load_fonts()
	SaveIO.dir = "user://test_saves_saints"
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	UiStyle.settings.erase("playtest_all")
	UiStyle.settings.erase("playtest_seen")
	UiStyle.settings.erase("playtest_new")
	Tutor.quiet = true
	var main = load("res://scenes/main.tscn").instantiate()
	root.add_child(main)
	await process_frame
	Tutor.set_enabled(false)
	var hub: Hub = main.hub
	if hub.title_ui:
		hub.title_ui.queue_free()
		hub.title_ui = null
	hub.show_garth()
	for i in 5:
		await process_frame
	var r: AbbeyRing = hub.ring
	r.set_heading(0.0)

	# --- the heads, as drawn at heading 0 (stage px): each finds its saint, the stone between them finds none
	var heads := [Vector2(689, 392), Vector2(735, 392), Vector2(781, 392), Vector2(826, 392), Vector2(872, 392), Vector2(918, 392), Vector2(964, 392)]
	var each := true
	for i in heads.size():
		each = each and r.saint_at(heads[i]) == i
	ok(each, "each of the seven heads is found where it is drawn")
	ok(r.saint_at(Vector2(712, 392)) == -1 and r.saint_at(Vector2(826, 465)) == -1 and r.saint_at(Vector2(826, 600)) == -1,
		"the stone between the heads, the church's sign and its door are not heads")
	# turned a little, the heads move with the yard
	r.set_heading(0.1)
	ok(r.saint_at(heads[3]) != 3, "turned away, the middle saint is no longer where it was")
	var t := tan(0.03420 - 0.1)
	ok(r.saint_at(Vector2(800.0 + 760.0 * t, 392.0)) == 3, "turned away, it is found where it went")
	r.set_heading(0.0)

	# --- hidden until found
	ok(not _switch_shown(main), "the playtest switch is hidden in Settings at first")
	var answered := [0]
	r.saints_answered.connect(func(): answered[0] += 1)
	# a wrong touch starts the order again
	for i in [3, 0, 6, 2]:
		r.touch_saint(i)
	ok(answered[0] == 0 and r._saint_step == 0, "a wrong head starts the order again")
	for i in [3, 0, 3]:
		r.touch_saint(i)
	ok(r._saint_step == 0, "a wrong head always starts the order from the beginning")
	var ev: Dictionary = root.get_node("Audio").events
	ok(["hub.saint.press", "hub.saint.wrong", "hub.saint.reset", "hub.saint.answer"].all(func(k): return ev.has(k) and not (ev[k].files as Array).is_empty() and ResourceLoader.exists("res://assets/audio/" + String(ev[k].files[0]))),
		"the press, wrong, reset and answer sounds are all in the game")
	for i in AbbeyRing.SAINT_ORDER:
		r.touch_saint(i)
	await process_frame
	ok(answered[0] == 1, "touched in their order, the saints answer")
	ok(bool(UiStyle.settings.get("playtest_seen", false)) and bool(UiStyle.settings.get("playtest_new", false)), "found is kept with the settings, marked new")
	ok(_switch_shown(main), "the switch shows in Settings after the saints")
	ok(not UiStyle.settings.has("playtest_new"), "the new mark is shown once")

	# --- clicking a head does not open the church
	var opened := [false]
	r.building_pressed.connect(func(_k): opened[0] = true)
	var press := InputEventMouseButton.new()
	press.button_index = MOUSE_BUTTON_LEFT
	press.pressed = true
	press.position = heads[2]
	r._gui_input(press)
	var release := press.duplicate()
	release.pressed = false
	r.hover_at(heads[2])
	r._gui_input(release)
	ok(not opened[0], "a click on a saint's head does not open the church under it")

	# --- turning it on gives a hero of every calling straight away; while on it stays shown even if not found
	SettingsPanel.page = "game"
	var p := SettingsPanel.open(main)
	for c in p._sheet.get_children():
		if c is Button and String(c.text).begins_with("Playtest: unlock everything"):
			(c as Button).pressed.emit()
			break
	await process_frame
	var keys := {}
	for h in Run.meta.roster:
		if h.get("debug", false):
			keys[h.key] = true
	ok(Run.playtest_all() and Data.CLASS_ORDER.all(func(k): return keys.has(k) or Run.meta.roster.any(func(h): return h.key == k)),
		"turned on in Settings, every calling has a hero in the book at once")
	p.queue_free()
	UiStyle.settings.erase("playtest_seen")
	ok(_switch_shown(main), "while it is on the switch shows, found or not, so it can be turned off")
	UiStyle.settings.erase("playtest_all")
	Abbey.sync_debug_roster()
	ok(not Run.meta.roster.any(func(h): return h.get("debug", false)), "turned off, the debug heroes leave the book")
	ok(not _switch_shown(main), "off and not found, it is hidden again")

	UiStyle.settings.erase("playtest_new")
	UiStyle.save_settings()
	print("saints_test: %s" % ("PASS" if fails == 0 else "%d FAILS" % fails))
	quit(1 if fails else 0)
