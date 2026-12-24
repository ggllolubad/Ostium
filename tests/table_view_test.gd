extends SceneTree
# A keeper's table in place of a panel (scripts/table_view.gd, table_smithy.gd): it opens and closes, every function of the old panel is reached by
# pressing a thing, the save says what the old one said, nothing is left behind. With a window (xvfb) it also travels: the way in, a skip, the way out.
# godot --headless --path . --script res://tests/table_view_test.gd

var fails := 0
var m
var hub: Hub

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func fr(n := 3) -> void:
	for i in n:
		await process_frame

func press(key: String) -> bool:
	for p in (hub.panel as TableView).pieces:
		if p.key == key and p.hit != null and not p.hit.disabled:
			p.hit.button_down.emit()
			p.hit.pressed.emit()
			await fr(2)
			return true
	return false

func press_tip(t: String) -> bool:
	for b in hub.panel.body.find_children("*", "BaseButton", true, false):
		if b.visible and not b.disabled and not b.is_queued_for_deletion() and String(b.tooltip_text).contains(t):
			b.button_down.emit()
			b.pressed.emit()
			await fr(2)
			return true
	return false

func has_key(k: String) -> bool:
	return (hub.panel as TableView).pieces.any(func(p): return p.key == k)

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_table_%d" % OS.get_process_id()
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.meta_load()
	var d: Dictionary = Run.meta
	d.tutor_off = true
	d.ostia = 900
	d.armoury = []
	for id in Run.C.gear:
		d.armoury.append({"id": id, "runes": []})
	d.runes = ["r_iron", "r_blood", "r_blood"]
	d.stock.runes = ["r_thorn", "r_eye", "r_eye"]
	Abbey.save()
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await fr(5)
	hub = m.hub
	Tutor.quiet = true
	hub.enter()
	hub.show_room("smithy")
	await fr()
	ok(TableSet.has("smithy") and not TableSet.has("cellarium"), "the smithy has a table, the cellar still its panel")
	ok(hub.bench != null and hub.bench.get_child_count() > TableSmithy.PER, "the goods lie on the bench in the room")
	var kit := TableSet.now
	for id in Run.C.gear:
		for pl in ["rack_f", "rack_n", "gear_f", "gear_n", "anvil", "room_rack", "room_gear"]:
			if not kit.sheet(pl).map.has(id):
				ok(false, "%s is drawn for %s" % [id, pl])
	for id in Run.C.runes:
		ok(kit.sheet("tray").map.has(id) and kit.sheet("stock").map.has(id), "%s is drawn" % id)
	var before := root.find_children("*", "", true, false).size()
	hub.open_panel("smithy")
	await fr()
	ok(hub.panel is TableView and hub.panel is ShopPanel and hub.panel.shop == "smithy", "the table opens as the smithy's panel")
	await _arrived()
	var P: TableView = hub.panel
	d = Run.meta          # the room read the save again
	# ---- every function
	ok(await press("rack"), "a piece is taken from the blanket")
	var it: Dictionary = TableSmithy.chosen(P.sel)[0]
	ok(not it.is_empty() and has_key("anvil"), "it lies on the anvil (%s)" % it.get("id", ""))
	ok(await press("anvil") and not has_key("anvil"), "and goes back")
	P.sel = {"kind": "armoury", "item": d.armoury[0]}
	P.refresh()
	it = d.armoury[0]
	var o := int(d.ostia)
	ok(await press("tool:temper") and int(it.temper) == 1 and int(d.ostia) == o - 25, "temper, 25")
	ok(await press("tool:temper") and int(it.temper) == 2 and not await press("tool:temper"), "temper again, and no more")
	var so := Abbey.sockets(it)
	while Abbey.sockets(it) < 2:
		if not await press("tool:socket"):
			break
	ok(Abbey.sockets(it) == 2 and (so == 2 or int(it.sockets_extra) > 0), "a socket is cut")
	ok(await press("tray:r_blood") and it.runes == ["r_blood"] and d.runes.count("r_blood") == 1, "a rune goes from the tablet into it")
	ok(await press("tool:strip") and it.runes.is_empty() and d.runes.count("r_blood") == 2, "and is prised out again")
	o = int(d.ostia)
	ok(await press("stock:r_eye:1") and d.runes.has("r_eye") and int(d.ostia) == o - 30 and has_key("tray:r_eye"), "a stone is bought and lies on the tablet")
	var who: Dictionary = {}
	for h in d.roster:
		if h.key == "bulwark":
			who = h
	if who.is_empty():
		who = d.roster[0]
		who.key = "bulwark"
	P.sel_hero = int(who.id)
	P.refresh()
	ok(await press("tool:give") and who.gear.weapon.get("id", "") == it.id and not has_key("anvil"), "it is given to %s" % who.name)
	ok(await press("gear") and has_key("anvil"), "what a hero wears is taken up")
	ok(await press("tool:give") and who.gear.weapon.is_empty() and d.armoury.any(func(x): return is_same(x, it)), "and goes back on the rack")
	P.sel = {"kind": "armoury", "item": it}
	P.refresh()
	ok(await press_tip("Put ") and who.gear.weapon.get("id", "") == it.id, "an empty pocket takes what fits it")
	ok(await press_tip("The next page") and P.page2 == 1, "the blanket has a second page (%d pieces)" % d.armoury.size())
	ok(await press_tip("Choose ") or d.roster.size() == 1, "another hero is chosen")
	while d.roster.size() < 6:
		var c: Dictionary = d.roster[0].duplicate(true)
		c.id = 900 + d.roster.size()
		d.roster.append(c)
	P.refresh()
	P.page2 = 2
	P.refresh()
	ok(await press_tip("The next page") and P.page == 4, "six heroes have a second page")
	d.ostia = 5
	P.sel = {"kind": "armoury", "item": d.armoury[3]}
	P.refresh()
	ok(not await press("tool:temper") and not await press("tool:socket"), "without ostia her tools stay where they are")
	d.armoury.clear()
	d.runes.clear()
	d.stock.runes.clear()
	P.sel = {}
	P.refresh()
	await fr(3)
	ok(not has_key("rack") and has_key("dish") and has_key("till"), "a bare table stands too")
	m.coop_meta_changed("A companion has been here.")
	ok(P.says_l.text == "A companion has been here.", "another player's act is told and shown")
	# ---- gone without a trace
	hub.close_panel()
	ok(hub.panel == null and hub.hud.visible, "closed, the dish is back")
	await _left()
	await fr(4)
	var after := root.find_children("*", "", true, false).size()
	ok(after <= before + 6, "nothing is left behind (%d nodes, %d before)" % [after, before])
	hub.show_garth()
	await fr()
	ok(TableSet.now == null, "its pictures are let go at the door")
	UiStyle.settings["shop_tables"] = false
	hub.show_room("smithy")
	hub.open_panel("smithy")
	await fr()
	ok(not (hub.panel is TableView), "the switch brings the old panel back")
	UiStyle.settings.erase("shop_tables")
	hub.close_panel()
	await create_timer(0.4).timeout
	SaveIO.remove(Run.meta_path())
	print("PASS" if fails == 0 else "%d failed" % fails)
	quit(0 if fails == 0 else 1)

func _arrived() -> void:
	if TableView.still_eye():
		return
	await fr(3)
	ok(hub.panel.going == 1 and hub.panel.u < 1.0, "the camera is on its way")
	var e := InputEventMouseButton.new()
	e.button_index = MOUSE_BUTTON_LEFT
	e.pressed = true
	Input.parse_input_event(e)
	await fr(3)
	ok(hub.panel.going == 0 and hub.panel.u == 1.0, "a press ends the way at once")

func _left() -> void:
	if TableView.still_eye():
		return
	await fr(3)
	await create_timer(1.6).timeout
	ok(root.find_children("*", "", true, false).filter(func(n): return n is TableView).is_empty(), "the way back ends by itself")
	ok(hub.world.visible, "and the room stands there")
