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
	ok(m.deck_sheet.get_node("Table").get_children().filter(func(c): return c is UiCard).size() == rows.size(), "a card to each kind in it")
	var was: Array = h.draw.duplicate()               # the deck of a whole descent lies in leaves, and every card is on one of them
	h.draw.append_array(Data.CARDS.keys().filter(func(c): return String(Data.CARDS[c].get("cls", "")) == String(h.key) and not String(c).ends_with("+")).slice(0, 30))
	var kinds: int = FightSheets.deck_of(h).size()
	var seen := 0
	m.turn_deck(int(h.id))
	var n_leaves: int = m.deck_sheet.leaves
	for i in n_leaves:
		await create_timer(0.2).timeout
		ok(m.deck_sheet.leaf == i, "leaf %d of %d lies open" % [i + 1, n_leaves])
		seen += m.deck_sheet.get_node("Table").get_children().filter(func(c): return c is UiCard).size()
		m.deck_sheet.turn(1)
	ok(n_leaves == ceili(kinds / float(DeckTable.LEAF)) and n_leaves > 1 and seen == kinds, "a long deck is turned like a book, and each of its %d kinds is found once" % kinds)
	ok(m.deck_sheet.leaf == n_leaves - 1, "it does not turn past its last leaf")
	h.draw = was
	m.turn_deck(int(h.id))
	await create_timer(0.2).timeout
	await key(KEY_ESCAPE)
	ok(not up(m.deck_sheet) and not up(m.settings_sheet), "Esc closes it, and only it")
	await key(KEY_D)
	await key(KEY_D)
	ok(not up(m.deck_sheet), "D closes it too")
	# the Chronicle, a book of its own: it opens at the newest leaf, older ones are turned back to, and nothing runs off a leaf
	for k in 130:
		m.s.log.append("\u2014 Round %d \u2014" % (k / 10 + 2) if k % 10 == 0 else "%s uses Mace Blow, and Barrow Draugr takes %d with a good many words after it to fill the line." % [h.name, k])
	await key(KEY_L)
	ok(up(m.chronicle), "L opens the Chronicle")
	var b: ChronicleBook = m.chronicle
	ok(b._pages.size() > 2 and b.spread == b._spreads().size() - 1, "at its newest leaves (%d)" % b._pages.size())
	var lines: Array = []
	for g in b._pages:
		lines.append_array(g.filter(func(q): return q.size() < 3))
	ok(lines.size() == m.s.log.size(), "with every line of the fight in it")
	var off := []
	for i in b._spreads().size():
		b.spread = i
		b.refresh()
		await fr(1)
		for c in b.body.get_children():
			if (c is RichTextLabel and c.position.y + c.get_content_height() > TipsBook.FOOT + 4.0):
				off.append(String(c.text).left(30))
	ok(off.is_empty(), "no line runs off a leaf %s" % [off])
	await key(KEY_P)
	ok(up(m.chronicle) and not up(m.glossary), "no other key reaches the fight under it")
	await key(KEY_L)
	ok(not up(m.chronicle), "L closes it")
	await key(KEY_P)
	ok(up(m.glossary) and m.glossary.sec == "paths" and m.glossary._spreads().size() == 3, "P opens the Tips book at the paths, a spread to each calling")
	await key(KEY_G)
	ok(not up(m.glossary), "G closes it")
	await key(KEY_G)
	ok(up(m.glossary) and m.glossary.sec != "paths", "and opens it where it was left")
	await key(KEY_P)
	ok(m.glossary.sec == "paths", "P turns to the paths")
	await key(KEY_P)
	ok(not up(m.glossary), "and closes the book from there")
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
