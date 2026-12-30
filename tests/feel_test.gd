extends SceneTree
# What an act on a screen feels like (UiFeel, 2026-12-23): no gesture leaves anything behind (fifty purchases at the
# merchant and fifty in the Abbey), nothing takes the mouse from the screen under it, figures always end on the true
# number even when the screen is drawn again in the middle of a roll, a refusal moves the price and nothing else, the
# Subtle and Reduced motion settings are obeyed, and in co-op another player's press shows nothing here.
# Usage: godot --headless --path . --script res://tests/feel_test.gd
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func wait(n := 3) -> void:
	for i in n:
		await process_frame

func secs(s: float) -> void:
	await create_timer(s).timeout

## Everything in the tree but the sound director's pool of players, which grows to eight and stays.
func _nodes() -> int:
	var a := root.get_node_or_null("Audio")
	return get_node_count() - (a.get_child_count() if a != null else 0)

## The first button on show whose text, tooltip or tag holds `word`.
func _find(n: Node, word: String) -> Control:
	for c in n.get_children():
		if c is BaseButton and c.is_visible_in_tree() and not c.is_queued_for_deletion() and (str(c.get("text")) + c.tooltip_text).contains(word):
			return c
		var d := _find(c, word)
		if d != null:
			return d
	return null

func _press(b: Control) -> void:
	UiFeel.touch(b)
	if b is UiCard:
		b.reward_cb.call()
	else:
		(b as BaseButton).pressed.emit()

## A real click, through the window.
func _click(at: Vector2) -> void:
	var p: Vector2 = root.canvas_transform * at
	var mv := InputEventMouseMotion.new()
	mv.position = p
	mv.global_position = p
	root.push_input(mv, true)
	await wait(2)
	for down in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.pressed = down
		e.position = p
		e.global_position = p
		root.push_input(e, true)
		await wait(1)

func _gold_label(ui: Node) -> Label:
	var w: WeakRef = UiFeel._where.get("gold")
	return w.get_ref() if w != null else null

func _initialize() -> void:
	root.size = Vector2i(1600, 1000)
	SaveIO.dir = "user://test_saves_feel"
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Tutor.quiet = true
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await wait(5)
	UiStyle.settings.erase("ui_effects")
	UiStyle.settings.erase("reduced_motion")
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.visible = false
	m.run_ui.visible = true
	m.run_ui._begin_run()
	await secs(1.4)
	var ui = m.run_ui
	ok(UiFeel.alive() == 0, "the seal on the writ has gone (%d nodes)" % UiFeel.alive())

	# --- fifty purchases, a frame or two apart, then one at leisure: nothing is left on the layer, nor in the tree
	Run.r.gold = 100000
	ui.show_merchant()
	if ui.stall != null:      # from before him to his table
		ui.stall.sit_down(true)
	await secs(1.2)
	_press(_ware(ui, "food"))   # the first one, for the count of nodes to stand on
	await secs(2.2)
	var g0 := int(Run.r.gold)
	var n0 := _nodes()
	for i in 50:
		_press(_ware(ui, "food"))
		await wait(1 + i % 3)
	ok(int(Run.r.gold) < g0, "fifty loaves paid for (%d gold)" % (g0 - int(Run.r.gold)))
	ok(UiFeel._groups.size() <= 2, "never more than one gesture and the one leaving (%d)" % UiFeel._groups.size())
	await secs(2.2)
	ok(UiFeel.alive() == 0, "nothing left on the layer after fifty purchases (%d)" % UiFeel.alive())
	ok(absi(_nodes() - n0) <= 4, "nothing left in the tree (%d nodes before, %d after)" % [n0, _nodes()])
	ok(_gold_label(ui).text == str(int(Run.r.gold)), "the purse shows the true sum (%s)" % _gold_label(ui).text)

	# --- a roll taken up again by a redrawn screen, and its end
	_press(_ware(ui, "food"))
	await wait(3)
	var mid := int(_gold_label(ui).text)
	ui.show_merchant()
	if ui.stall != null:      # from before him to his table
		ui.stall.sit_down(true)
	ok(int(_gold_label(ui).text) >= int(Run.r.gold) and int(_gold_label(ui).text) <= mid, "a screen drawn again goes on with the roll (%d, then %s, to %d)" % [mid, _gold_label(ui).text, int(Run.r.gold)])
	await secs(1.2)
	ok(_gold_label(ui).text == str(int(Run.r.gold)), "and it ends on the true sum")

	# --- a refusal: the price shakes and comes to rest where it was; nothing is drawn, nothing is paid
	Run.r.gold = 0
	ui.show_merchant()
	if ui.stall != null:      # from before him to his table
		ui.stall.sit_down(true)
	await secs(1.6)
	var b := _ware(ui, "food")
	var br := b.get_global_rect()
	_press(b)
	await wait(2)
	var pr := UiFeel._price_near(br)
	ok(pr != null and pr.has_meta("feel_shake"), "the price that cannot be paid shakes")
	ok(UiFeel.alive() == 0 and int(Run.r.gold) == 0, "and nothing else happens")
	var b2 := _ware(ui, "food")
	await secs(0.5)
	pr = UiFeel._price_near(b2.get_global_rect())
	ok(not pr.has_meta("feel_shake") and is_equal_approx(pr.position.x, roundf(pr.position.x)), "it comes to rest in its place")

	# --- the sound of the act stands alone: no button tick under the coins
	var a: Node = root.get_node_or_null("Audio")
	if a != null:
		Run.r.gold = 500
		ui.show_merchant()
		if ui.stall != null:      # from before him to his table
			ui.stall.sit_down(true)
		await wait(3)
		a.history.clear()
		_press(_ware(ui, "food"))
		await wait(3)
		var ids: Array = a.history.map(func(h): return String(h.id))
		var hits := func(ev := "shop.gold") -> Array: return a.history.filter(func(h): return String(h.id) == ev)
		ok(not ids.has("ui.press"), "a purchase is not a button's click (%s)" % str(ids))
		# as many coins as the price is worth, in as long: 10 to 220 gold, 2 to 160 ostia
		await secs(1.2)
		for money in [["shop.gold", false, [10, 25, 45, 70, 110, 160, 220], [1, 2, 4, 5, 8, 10, 12]], ["shop.ostia", true, [2, 9, 26, 48, 84, 160], [1, 1, 3, 5, 9, 12]]]:
			var last := -1.0
			var fine := true
			var said := []
			for i in money[2].size():
				UiFeel._money_t = -100.0
				a.history.clear()
				var at: Array = UiFeel.money_sound(money[2][i], money[1])
				await secs(UiFeel.ARRIVE + at[-1] + 0.25)
				var heard: Array = hits.call(money[0])
				fine = fine and at.size() == money[3][i] and heard.size() == at.size() and at[-1] >= last and at[-1] <= 0.9
				last = at[-1]
				var files: Array = heard.map(func(h): return h.file)
				for f in files.size():
					fine = fine and files.find(files[f]) == f and files[f] != ""
				said.append("%d: %d in %.2f s" % [money[2][i], heard.size(), at[-1]])
			ok(fine, "%s, as many as it is worth, no take twice in a sum (%s)" % [money[0], ", ".join(said)])
		a.history.clear()
		UiFeel._money_t = -100.0
		var landed := [0]
		UiFeel.send(Vector2(100, 100), Vector2(500, 300), 110, {"heard": true, "each": func(_i): landed[0] += 1})
		await wait(2)
		var drawn: int = UiFeel._stage.find_children("*", "Sprite2D", true, false).size()
		await secs(1.8)
		ok(drawn == 8 and landed[0] == 8 and hits.call().size() == 8, "110 gold sent: 8 coins seen, 8 heard (%d, %d)" % [drawn, hits.call().size()])
		# eight purchases in a row: each no longer than the last; the bag opens once and stays open
		await secs(3.2)
		Run.r.gold = 5000
		UiFeel.seen("gold", 5000)
		ui.show_merchant()
		if ui.stall != null:      # from before him to his table
			ui.stall.sit_down(true)
		a.history.clear()
		var bags := {}
		for i in 8:
			_press(_ware(ui, "medicine"))
			await secs(0.3)
			if UiFeel._pack != null:
				bags[UiFeel._pack.get_instance_id()] = String(UiFeel._pack.get_meta("state"))
		await secs(0.5)
		var files: Array = hits.call().map(func(h): return String(h.file))
		files = files.filter(func(f): return f != "")      # (two coins landing in the same 4 ms are heard as one)
		var twice := false
		for i in range(1, files.size()):
			twice = twice or files[i] == files[i - 1]
		ok(files.size() >= 8 and files.size() <= 20 and not twice and not files.has(""), "eight purchases in a row, %d coins, no take twice running (%s)" % [files.size(), str(files.map(func(f): return f.get_file()))])
		ok(bags.size() == 1 and bags.values() == ["open"], "one bag, open all the while (%s)" % str(bags.values()))
		await secs(1.6)
		ok(UiFeel._pack == null and UiFeel.alive() == 0, "then it is shut and carried off (%d)" % UiFeel.alive())

	# --- nothing on the layer takes the mouse: a real click lands on the button under a seal and a satchel
	var hits := [0]
	var under := Button.new()
	under.text = "under"
	under.position = Vector2(100, 860)
	under.size = Vector2(220, 120)
	under.z_index = 100
	under.pressed.connect(func(): hits[0] += 1)
	ui.screen.add_child(under)
	await wait(2)
	UiFeel.touch(under)
	UiFeel.taken({"card": "bw_shield_rim"})
	UiFeel._last_ms = -100000
	UiFeel._press_seal(UiFeel._group(1.0), Vector2(210, 920), 90.0, 0.5)
	await wait(4)
	ok(UiFeel.alive() > 0, "a card on its way to the satchel, a seal over the button")
	await _click(Vector2(210, 920))
	ok(hits[0] == 1, "the click reaches the button beneath (%d)" % hits[0])
	var bad := UiFeel._stage.find_children("*", "Control", true, false).filter(func(c): return c.mouse_filter != Control.MOUSE_FILTER_IGNORE)
	ok(bad.is_empty(), "nothing drawn takes the mouse (%d)" % bad.size())

	# --- a large one ends at a click, a locked thing holds
	await secs(1.8)
	UiFeel.unseal(Vector2(800, 400), 150.0)
	await wait(4)
	ok(UiFeel.alive() > 0, "the seal lies on the new card")
	await _click(Vector2(210, 920))
	await secs(0.3)
	ok(UiFeel.alive() == 0, "a click ends it (%d)" % UiFeel.alive())
	under.disabled = true
	await _click(Vector2(210, 920))
	ok(under.has_meta("feel_shake"), "a locked button holds when it is pressed")
	await secs(0.4)
	ok(under.position == Vector2(100, 860), "and stands where it stood")
	under.queue_free()

	# --- every other act, one after another
	for act in [func(): UiFeel.burn("bw_shield_rim"), func(): UiFeel.honed("bw_shield_rim+", Rect2(890, 230, 297, 403)), func(): UiFeel.struck("r_iron"),
			func(): UiFeel.blot(), func(): UiFeel.set_down(), func(): UiFeel.seal(), func(): UiFeel.taken({"icon": "r_iron"}), func(): UiFeel.earned(Rect2(1500, 20, 54, 54))]:
		UiFeel.touch(_ware(ui, "food"))
		act.call()
		await secs(0.15)
	await secs(2.4)
	ok(UiFeel.alive() == 0, "every act cleans up after itself (%d)" % UiFeel.alive())

	# --- money between any two points, on any node: it lands, is heard, counts, and stays only when asked to
	var table := Node2D.new()
	ui.screen.add_child(table)
	var sum := UiStyle.label("", 20)
	ui.screen.add_child(sum)
	UiFeel.seen("t_sum", 10)
	await secs(1.1)
	var hit := [0]
	var sent := UiFeel.send(Vector2(100, 100), Vector2(400, 300), 60, {"on": table, "keep": true, "landed": func(): hit[0] += 1, "count": [sum, "t_sum", 70]})
	ok(sent == 5 and table.get_child_count() == 5, "60 gold is five coins on the table (%d)" % sent)
	await secs(1.3)
	ok(hit[0] == 1 and sum.text == "70" and table.get_child_count() == 5, "they land once, the figure says 70 and they lie there")
	UiFeel.send(Vector2(400, 300), Vector2(100, 100), 60, {"on": table, "ostia": true})
	await secs(1.3)
	ok(table.get_child_count() == 5 and UiFeel.alive() == 0, "those not kept are gone again (%d on the table)" % table.get_child_count())
	UiStyle.settings["ui_effects"] = "subtle"
	UiFeel.send(Vector2(100, 100), Vector2(400, 300), 60, {"on": table, "landed": func(): hit[0] += 1, "count": [sum, "t_sum", 90]})
	await secs(0.9)
	ok(table.get_child_count() == 5 and hit[0] == 2 and sum.text == "90", "Subtle: nothing crosses, the figure and the landing still come")
	UiStyle.settings.erase("ui_effects")
	table.queue_free()
	sum.queue_free()

	# --- less, when less is asked for
	for set in [["ui_effects", "subtle"], ["reduced_motion", true]]:
		UiStyle.settings[set[0]] = set[1]
		Run.r.gold = 500
		UiFeel.seen("gold", 500)
		ui.show_merchant()
		if ui.stall != null:      # from before him to his table
			ui.stall.sit_down(true)
		await wait(2)
		_press(_ware(ui, "food"))
		await wait(3)
		ok(UiFeel.alive() == 0, "%s: nothing flies" % set[0])
		await secs(0.6)
		ok(_gold_label(ui).text == str(int(Run.r.gold)) and int(Run.r.gold) < 500, "%s: the figure still ends on the true sum" % set[0])
		UiStyle.settings.erase(set[0])

	# --- co-op: the press of another player shows nothing here, our own does
	m.coop.in_run = true
	UiFeel.sent(4, 7)
	UiFeel.heard(4, 9)
	UiFeel.touch(_ware(ui, "food"))
	UiFeel._last_ms = -100000
	UiFeel.seal()
	ok(UiFeel.alive() == 0, "another player's press shows nothing here")
	UiFeel.heard(4, 7)
	UiFeel.seal()
	ok(UiFeel.alive() > 0, "our own does")
	m.coop.in_run = false
	await secs(1.2)

	# --- fifty acts in the Abbey's cellar
	Run.r = {}
	Run.meta.ostia = 5000
	m._show_menu()
	await wait(3)
	m.hub.show_room("cellarium")
	m.hub.open_panel("cellarium")
	await secs(1.4)
	n0 = _nodes()
	for i in 50:
		var p: ShopPanel = m.hub.panel
		var w := _find(p.body, "put it back") if i % 2 == 1 else _find(p.body, "Up to")
		p._pressed_at(w)
		_press(w)
		await wait(1 + i % 3)
	await secs(2.0)
	ok(UiFeel.alive() == 0 and absi(_nodes() - n0) <= 4, "nothing left after fifty acts in the cellar (%d; %d and %d nodes)" % [UiFeel.alive(), n0, _nodes()])
	ok(m.hub.panel.ostia_l.text == "%d ostia" % int(Run.meta.ostia), "the dish shows the true sum (%s)" % m.hub.panel.ostia_l.text)
	print("PASS" if fails == 0 else "%d failed" % fails)
	quit(0 if fails == 0 else 1)

## A line of the merchant's ledger by the icon beside it: the button whose rect holds that icon.
func _ware(ui: Node, icon: String) -> Control:
	if ui.stall != null:                    # his table: the thing itself
		return ui.stall.hits.get(icon)
	var tex := UiStyle.icon(icon)
	for t in ui.screen.find_children("*", "TextureRect", true, false):
		if t.texture == tex and t.is_visible_in_tree() and t.global_position.y > 480.0:
			for b in ui.screen.find_children("*", "Button", true, false):
				if b.get_global_rect().has_point(t.get_global_rect().get_center()):
					return b
	return null
