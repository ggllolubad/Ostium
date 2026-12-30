extends SceneTree
# One screen at a time, and its keys (Cole, 2026-12-29): a fight that is over or left is not drawn and answers no key under the abbey, the church or
# the chart; Esc in the abbey does one thing; the playtest switch is on the settings opened there; what is won never lies over the buttons of the cards;
# the pictures of a long Ordo keep their shape.
#   godot --headless --path . --script res://tests/screens_test.gd
var fails := 0
var m

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func frames(n: int) -> void:
	for k in n:
		await process_frame

func wait(t: float) -> void:
	await create_timer(t).timeout
	await process_frame

func key(k: int) -> void:
	for d in [true, false]:
		var e := InputEventKey.new()
		e.keycode = k
		e.pressed = d
		root.push_input(e, false)

func sheets() -> Array:
	return root.find_children("*", "SettingsPanel", true, false).filter(func(c): return not c.is_queued_for_deletion())

func fight() -> void:
	m.party = ["bulwark", "duelist", "elementalist"]
	m.hub.visible = false
	m._start_encounter(3)
	await frames(3)

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_screens"
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	UiStyle.settings.erase("playtest_all")
	UiStyle.settings["playtest_seen"] = true
	root.size = Vector2i(1600, 1000)
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await frames(4)
	Tutor.quiet = true
	var hub: Hub = m.hub
	if hub.title_ui != null:
		hub.title_ui.free()
		hub.title_ui = null
	ok(not m.room_root.is_visible_in_tree(), "no fight is drawn under the title")

	# --- a fight left half-way, then the abbey
	await fight()
	ok(m.room_root.is_visible_in_tree() and m.hand_layer.is_visible_in_tree() and m.fight_on_show(), "a fight shows its room and its hands")
	m._toggle_log()
	m._show_menu()
	await frames(3)
	ok(not m.room_root.is_visible_in_tree() and not m.hand_layer.is_visible_in_tree() and not m.log_panel.is_visible_in_tree(), "left for the abbey, nothing of it is drawn, its open Chronicle neither")
	var r0: int = m.s.round
	key(KEY_ENTER)
	key(KEY_P)
	key(KEY_L)
	await wait(0.3)
	ok(int(m.s.round) == r0 and not m.resolving, "Enter and the fight's keys do nothing in the abbey")
	hub.show_room("smithy")
	await frames(3)
	key(KEY_ESCAPE)
	await wait(1.2)
	ok(hub.place == "garth" and sheets().is_empty(), "Esc in a room goes back to the yard and opens nothing else (%s, %d sheets)" % [hub.place, sheets().size()])
	hub.show_room("smithy")
	await frames(3)
	hub.open_panel("smithy")
	await wait(1.6)          # the way down to the table: a key on it only ends it
	key(KEY_ESCAPE)
	await wait(0.9)
	ok(hub.panel == null and hub.place == "smithy" and sheets().is_empty(), "Esc at a table steps back from it, no more (%s, %s, %d sheets)" % [hub.panel, hub.place, sheets().size()])
	hub.show_garth()
	await frames(2)
	key(KEY_ESCAPE)
	await wait(0.3)
	ok(sheets().is_empty(), "Esc in the yard goes up to the title, without the fight's settings over it")
	await wait(3.4)
	ok(hub.title_ui != null, "and the title is there")
	if hub.title_ui != null:
		hub.title_ui.free()
		hub.title_ui = null

	# --- the playtest switch, found and then looked for after a fight
	hub.input_on = true
	hub._settings()
	SettingsPanel.page = "game"
	var sp: SettingsPanel = m.settings_sheet
	sp._rebuild()
	await frames(2)
	var sw: Array = sp._sheet.get_children().filter(func(c): return c is Button and String(c.text).begins_with("Unlock everything"))
	ok(sw.size() == 1, "the playtest switch is on the abbey's settings after a fight")
	if sw.size() == 1:
		ok(sw[0].position.y + sw[0].size.y < SettingsPanel.SHEET_H - 96.0, "and stands on the sheet, clear of Close (%d of %d)" % [sw[0].position.y + sw[0].size.y, SettingsPanel.SHEET_H - 96.0])
	sp.queue_free()
	await frames(2)

	# --- church and chart
	await fight()
	m._show_menu()
	m.open_church()
	await frames(3)
	ok(not m.room_root.is_visible_in_tree(), "no fight is drawn under the church")
	m.run_ui.hub_world = "drowned"
	m.run_ui._begin_run()
	await frames(4)
	ok(m.run_ui.screen_kind == "map" and not m.room_root.is_visible_in_tree(), "nor under the chart")

	# --- the Ordo's pictures
	var art := "res://assets/art/cards/%s.jpg" % Data.CARDS["bw_mace_blow"].art
	var worst := 0.0
	for w in [96.0, 110.0, 130.0, 149.0, 150.0, 190.0, 224.0]:
		var sl := UiSlot.new()
		sl.main = m
		sl.setup(m, 0, true, "Mace Blow", "", "I", Color.WHITE, Color.BLACK, "", w, art)
		var tr: TextureRect = sl.get_children().filter(func(c): return c is TextureRect)[0]
		var rg: Rect2 = (tr.texture as AtlasTexture).region
		worst = maxf(worst, absf((rg.size.x / rg.size.y) / (tr.size.x / tr.size.y) - 1.0))
		sl.free()
	ok(worst < 0.01, "a card's picture keeps its shape on a chip of any width (%.1f%% off at most)" % (worst * 100.0))

	print("all ok, passed" if fails == 0 else "%d failed" % fails)
	quit(1 if fails > 0 else 0)
