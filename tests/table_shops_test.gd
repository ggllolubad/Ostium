extends SceneTree
# The keepers' tables after the smithy's (tests/table_view_test.gd): each opens in its room, everything its panel did is reached by pressing a thing,
# the save says what it should, and nothing is left behind.   godot --headless --path . --script res://tests/table_shops_test.gd [-- <shop>]
var fails := 0
var m
var hub: Hub
var d: Dictionary
var P: TableView

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func fr(n := 3) -> void:
	for i in n:
		await process_frame

func press(key: String) -> bool:
	for p in P.pieces:
		if String(p.key).begins_with(key) and p.hit != null and not p.hit.disabled and p.hit.mouse_default_cursor_shape == Control.CURSOR_POINTING_HAND:
			p.hit.button_down.emit()
			p.hit.pressed.emit()
			await fr(2)
			return true
	return false

func press_tip(t: String) -> bool:
	for b in P.body.find_children("*", "BaseButton", true, false):
		if b.visible and not b.disabled and not b.is_queued_for_deletion() and String(b.tooltip_text).contains(t):
			b.button_down.emit()
			b.pressed.emit()
			await fr(2)
			return true
	return false

func count(k: String) -> int:
	return P.pieces.filter(func(p): return String(p.key).begins_with(k)).size()

func words() -> String:
	var o := ""
	for l in P.words.find_children("*", "Label", true, false):
		if not l.is_queued_for_deletion():
			o += l.text + "\n"
	return o

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_shops_%d" % OS.get_process_id()
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.meta_load()
	Run.meta.tutor_off = true
	Run.meta.ostia = 900
	Abbey.save()
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await fr(5)
	if m.get_script() == null or m.get("hub") == null:
		print("FAIL the game itself did not load")
		quit(1)
		return
	hub = m.hub
	Tutor.quiet = true
	hub.enter()
	var a := OS.get_cmdline_user_args()
	for s in TableSet.SHOPS:
		if s != "smithy" and (a.is_empty() or a[0] == s):
			await _shop(s)
	SaveIO.remove(Run.meta_path())
	print("PASS" if fails == 0 else "%d FAILS" % fails)
	quit(1 if fails > 0 else 0)

func _shop(s: String) -> void:
	print("---- ", s)
	ok(TableSet.has(s), "%s has a table" % s)
	hub.show_room(s)
	await fr()
	var kit := TableSet.now
	for pl in kit.J.places:
		var ids: Array = kit.J.places[pl].get("ids", [])
		var map: Dictionary = kit.sheet(pl).map
		ok(not map.is_empty() and ids.all(func(i): return map.has(i)), "%s: all of it is drawn (%d)" % [pl, map.size()])
	d = Run.meta
	if has_method("_before_" + s):
		call("_before_" + s)
	var before := root.find_children("*", "", true, false).size()
	hub.open_panel(s)
	await fr()
	P = hub.panel as TableView
	ok(P != null and P.shop == s, "the table opens")
	var tries := 0
	while P.going != 0 and tries < 200:
		tries += 1
		await fr(1)
	d = Run.meta
	await call("_do_" + s)
	for p in P.pieces:
		if p._d.is_empty():
			ok(false, "%s (%s in %s) has a picture" % [p.key, p.id, p.place])
	hub.close_panel()
	await fr(6)
	tries = 0
	while tries < 90 and root.find_children("*", "TableView", true, false).size() > 0:
		tries += 1
		await fr(1)
	ok(hub.panel == null and hub.hud.visible, "closed again")
	hub.show_garth()
	await fr(6)
	ok(TableSet.now == null, "its pictures are let go at the door")

func _do_cellarium() -> void:
	var o := int(d.ostia)
	var n := count("food:")
	ok(n == TableCellarium.given("food") + int(d.provisions.food), "every loaf that goes along lies there (%d)" % n)
	ok(await press("buy:food") and int(d.provisions.food) == 1 and int(d.ostia) == o - 2 and count("food:") == n + 1, "a loaf is bought and lies on your side")
	ok(await press("buy:food") and await press("buy:food") and int(d.provisions.food) == 3, "two more")
	var second: String = P.pieces.filter(func(p): return String(p.key).begins_with("food:"))[n + 1].key
	ok(await press(second) and int(d.provisions.food) == 2 and int(d.ostia) == o - 4 and count(second) == 0, "the one that is pressed goes back, paid out again")
	for k in ["light", "medicine", "tools"]:
		ok(await press("buy:" + k) and int(d.provisions[k]) == 1, "one of %s" % k)
	while await press("buy:food"):
		pass
	ok(int(d.provisions.food) == 8 and words().contains("+8 bought"), "eight loaves and no more")
	ok(words().contains("For the next descent") and words().contains("Relics carried"), "the slate keeps the count")
	d.unlocked.append_array(["provisioner", "lamplighter", "surgeon"])
	while await press("buy:light"):
		pass
	while await press("buy:medicine"):
		pass
	while await press("buy:tools"):
		pass
	ok(count("food:") == 18 and count("light:") == 14 and count("medicine:") == 6 and count("tools:") == 5, "with every work done all of it still has its place")
	d.ostia = 1
	P.refresh()
	d.provisions.tools = 0
	P.refresh()
	ok(not await press("buy:tools"), "without ostia nothing comes across")

func _before_almonry() -> void:
	d.armoury = []
	for id in ["w_templar_hammer", "a_hauberk", "t_kings_ring", "w_stormglass_blade", "a_thorned_mail", "t_grave_moss", "w_bone_dice", "a_oilskin", "a_shroud", "w_witch_skull"]:
		d.armoury.append({"id": id, "runes": []})
	d.armoury[1].runes = ["r_iron"]
	d.provisions.belt = []
	d.belt_max = 2
	Abbey.save()

func _do_almonry() -> void:
	var n: int = d.stock.gear.size()
	var o := int(d.ostia)
	ok(count("good:") == n and count("price:") == n and n > 1, "%d pieces lie on the baize, each with its price" % n)
	var first: Dictionary = d.stock.gear[0].item
	var cost := int(d.stock.gear[0].price)
	var last_at: Vector2 = P.pieces.filter(func(p): return p.key == "good:%d" % (n - 1))[0].spot
	ok(await press("price:0") and int(d.ostia) == o - cost and d.armoury.any(func(x): return is_same(x, first)), "one is bought by its price (%d) and waits in the armoury" % cost)
	ok(count("good:") == n - 1 and P.pieces.filter(func(p): return p.key == "good:%d" % (n - 1))[0].spot == last_at, "the others keep their places")
	ok(await press("good:%d" % (n - 1)) and d.stock.gear.size() == n - 2, "one is bought by taking hold of it")
	var f: int = d.stock.flasks.size()
	ok(f > 2 and count("flask:") == f, "%d flasks lie in the straw" % f)
	ok(await press("flask:") and await press("flask:") and d.provisions.belt.size() == 2 and count("belt:") == 2, "two go on the belt")
	ok(not await press("flask:"), "a full belt takes no more")
	o = int(d.ostia)
	ok(await press("widen") and int(d.belt_max) == 3 and int(d.ostia) == o - 30, "a wider belt")
	ok(await press("widen") and int(d.belt_max) == 4 and not await press("widen"), "and another, and that is the widest")
	ok(count("arm") == 8, "eight of the armoury to a page")
	ok(await press_tip("The next page") and P.page2 == 1 and count("arm") == d.armoury.size() - 8, "and the rest on the next")
	await press_tip("The page before")
	var it: Dictionary = d.armoury[1]
	var v := Abbey.sell_value(it)
	o = int(d.ostia)
	var runes: int = d.runes.size()
	for p in P.pieces:
		if p.ref != null and is_same(p.ref, it):
			p.hit.button_down.emit()
			p.hit.pressed.emit()
			break
	await fr(2)
	ok(int(d.ostia) == o + v and not d.armoury.any(func(x): return is_same(x, it)) and d.runes.size() == runes + 1, "Fenn takes one for %d and its rune comes back" % v)
	d.armoury.clear()
	d.stock.gear.clear()
	d.stock.flasks.clear()
	P.refresh()
	await fr(3)
	ok(words().contains("shelves are bare") and words().contains("Nothing hangs"), "bare shelves and an empty armoury say so")
	d.ostia = 0
	P.refresh()
	ok(not await press("widen"), "without ostia nothing is sold")
