extends SceneTree
# The deck sheet in a fight (Cole, 2026-12-29) and the co-op callouts folded under one word (2026-12-27).
#   godot --headless --path . --script res://tests/fight_sheets_test.gd
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func fr(n := 3) -> void:
	for i in n:
		await process_frame

func key(k: int) -> void:
	var ev := InputEventKey.new()
	ev.keycode = k
	ev.pressed = true
	Input.parse_input_event(ev)
	await fr(4)

func up(n) -> bool:
	return n != null and is_instance_valid(n) and not n.is_queued_for_deletion()

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_sheets_%d" % OS.get_process_id()
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await fr(5)
	Tutor.quiet = true
	if m.hub.title_ui != null:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.visible = false
	m.party = ["bulwark", "vessel", "oracle"]
	m._start_encounter(0)
	await fr(10)
	var h: Dictionary = m.s.heroes[1]
	var gone: String = h.draw.pop_back()
	h.exhaust.append(gone)
	var rows: Array = FightSheets.deck_of(h)
	ok(rows.reduce(func(n, r): return n + int(r.n), 0) == h.deck.size(), "every card of the deck is counted, wherever it lies (%d)" % h.deck.size())
	ok(rows.any(func(r): return r.id == gone and int(r.out) == 1) and rows.reduce(func(n, r): return n + int(r.out), 0) == 1, "and which are out of the fight")
	var names: Array = rows.map(func(r): return String(Data.CARDS[r.id].name).to_lower())
	var sorted := names.duplicate()
	sorted.sort()
	ok(names == sorted, "in the order of their names, never the order they will be drawn in")
	await key(KEY_D)
	ok(up(m.deck_sheet), "D opens the deck")
	m.turn_deck(int(h.id))
	await fr()
	ok(m.deck_sheet.get_children().filter(func(c): return c is UiCard).size() == rows.size(), "a card to each kind in it")
	await key(KEY_ESCAPE)
	ok(not up(m.deck_sheet) and not up(m.settings_sheet), "Esc closes it, and only it")
	await key(KEY_D)
	await key(KEY_D)
	ok(not up(m.deck_sheet), "D closes it too")
	m.coop.players = [{"slot": 1, "name": "Nell", "peer": 1}]
	m.coop.in_fight = true
	m._coop_build_ui()
	var says: Control = m._coop_ui.get_node("Says")
	ok(not says.visible, "the callouts are folded away when a fight begins")
	m._coop_ui.get_node("SaysHead").pressed.emit()
	ok(says.visible and says.get_child_count() == Coop.CALLOUTS.size(), "a press opens all of them")
	m._coop_ui.get_node("SaysHead").pressed.emit()
	ok(not says.visible, "another folds them")
	m.coop.in_fight = false
	print("PASS" if fails == 0 else "%d FAILS" % fails)
	quit(1 if fails > 0 else 0)
