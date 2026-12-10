extends SceneTree
# Hands open on hover (Cole, 2026-12-10): every hand rests as a small tight fan under its hero; the hand the pointer is
# on opens out, card beside card; its neighbours step aside and stay in view, so the pointer can sweep on to them.
#   godot --headless --path . --script res://tests/hand_hover_test.gd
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
	await process_frame

func start(party: Array, extra: int) -> void:
	m.party = party
	m.hand_open = -1
	m.hand_pointer = Vector2(800, 300)
	m._start_encounter(3)
	m.hub.visible = false
	for h in m.s.heroes:
		Combat._draw(m.s, h, extra)
	m.refresh_all()
	await wait(0.3)

## Every fan's strip of screen, by hero id, as it stands now.
func rects() -> Dictionary:
	var o := {}
	for h in m.s.heroes:
		o[h.id] = m._hand_rect(h.id, h.id == m.hand_open)
	return o

func apart(o: Dictionary) -> bool:
	var ids: Array = o.keys()
	for i in ids.size():
		for j in range(i + 1, ids.size()):
			# the strips carry a 10 px margin each side, so touching margins are not an overlap of cards
			if (o[ids[i]] as Rect2).grow(-10.0).intersects((o[ids[j]] as Rect2).grow(-10.0)):
				return false
	return true

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_handhover"
	root.size = Vector2i(1600, 1000)
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true

	# ---- three heroes, four cards each
	await start(["bulwark", "duelist", "elementalist"], 0)
	var hs: Array = m.s.heroes
	ok(m.hand_open == -1, "no hand is open while the pointer is elsewhere")
	var all_rest := true
	var all_deaf := true
	for id in m._hand_cards:
		for cv in m._hand_cards[id]:
			all_rest = all_rest and is_equal_approx(cv.rest_scale, m.REST_SCALE)
			all_deaf = all_deaf and cv.mouse_filter == Control.MOUSE_FILTER_IGNORE
	ok(all_rest, "every card rests at the small size")
	ok(all_deaf, "a resting hand's cards do not answer the mouse one by one")
	ok(apart(rects()), "the resting fans stand apart")
	var mid: int = hs[1].id
	m.hand_pointer = m._hand_rect(mid, false).get_center()
	await wait(0.3)
	ok(m.hand_open == mid, "the pointer on a resting fan opens that hand")
	var cards: Array = m._hand_cards[mid]
	ok(is_equal_approx(cards[0].rest_scale, m.OPEN_SCALE), "four cards open at the full open size")
	ok(cards[1].rest_pos.x - cards[0].rest_pos.x >= UiCard.W * m.OPEN_SCALE, "and lie beside each other with no overlap")
	ok(cards[0].mouse_filter == Control.MOUSE_FILTER_STOP, "once spread, the open hand's cards answer the mouse")
	ok(m._hand_cards[hs[0].id][0].mouse_filter == Control.MOUSE_FILTER_IGNORE, "the other hands' cards still do not")
	ok(apart(rects()), "the neighbours stay clear of the open hand")
	ok(m._hand_rect(mid, true).has_point(m.hand_pointer), "the open hand is under the pointer")
	# sweep on to the neighbour on the right, where it stands now
	var right: int = hs[0].id
	m.hand_pointer = m._hand_rect(right, false).get_center()
	await wait(0.3)
	ok(m.hand_open == right, "sweeping on to the next fan opens it")
	await wait(0.4)
	ok(m.hand_open == right and m._hand_rect(right, true).has_point(m.hand_pointer), "and it stays open under a still pointer")
	ok(is_equal_approx(m._hand_cards[mid][0].rest_scale, m.REST_SCALE), "the hand left behind draws in")
	# a card played from the open hand
	var before: int = m._hand_n[right]
	m.on_card_clicked(right, 0)
	if not m.targeting.is_empty():
		m.on_unit_clicked(m.valid_targets[0])
	await frames(4)
	ok(m.plan.size() == 1 and m._hand_n[right] == before - 1, "a card played from the open hand goes up to the Ordo")
	m.take_back_last()
	await frames(4)
	# away
	m.hand_pointer = Vector2(800, 300)
	await wait(0.4)
	ok(m.hand_open == -1, "the pointer gone, the hand draws in")

	# ---- four heroes, six cards each: the crowded case
	await start(["bulwark", "duelist", "elementalist", "alchemist"], 2)
	hs = m.s.heroes
	ok(hs.size() == 4 and hs[0].hand.size() == 6, "four heroes with six cards each")
	ok(apart(rects()), "four resting fans of six stand apart")
	var good := true
	var steady := true
	var inside := true
	var beside := true
	for h in hs:
		m.hand_pointer = m._hand_rect(h.id, false).get_center()
		await wait(0.25)
		good = good and m.hand_open == h.id
		await wait(0.25)
		steady = steady and m.hand_open == h.id and m._hand_rect(h.id, true).has_point(m.hand_pointer)
		var o := rects()
		inside = inside and apart(o)
		for id in o:
			inside = inside and (o[id] as Rect2).position.x >= m.HAND_X0 - 11.0 and (o[id] as Rect2).end.x <= m.HAND_X1 + 11.0
		var cs: Array = m._hand_cards[h.id]
		beside = beside and cs[1].rest_pos.x - cs[0].rest_pos.x >= UiCard.W * cs[0].rest_scale - 4.0 and cs[0].rest_scale >= m.OPEN_SCALE_MIN - 0.001
	ok(good, "each of the four hands opens in turn as the pointer reaches it")
	ok(steady, "each stays open under the pointer (no flicker to a neighbour)")
	ok(inside, "every fan stays on the row and clear of the others, whichever hand is open")
	ok(beside, "six open cards lie beside each other (4 px of overlap at most)")
	# a resting fan of six does not hang over the kit buttons below it
	m.hand_pointer = Vector2(800, 300)
	await wait(0.4)
	var low := 0.0
	for id in m._hand_cards:
		for cv in m._hand_cards[id]:
			var half: float = UiCard.W * cv.rest_scale / 2.0
			low = max(low, cv.rest_pos.y + UiCard.H + absf(sin(cv.rest_rot)) * half)
	ok(low <= m.ROW_Y, "a resting fan of six stays above the plates and kit buttons (lowest corner %.0f, row %.0f)" % [low, m.ROW_Y])

	# ---- the longest hand there can be
	await start(["bulwark", "duelist", "elementalist", "alchemist"], 6)
	hs = m.s.heroes
	ok(hs[0].hand.size() == 10, "ten cards in hand")
	m.hand_pointer = m._hand_rect(hs[2].id, false).get_center()
	await wait(0.4)
	var o10 := rects()
	ok(m.hand_open == hs[2].id and apart(o10), "a hand of ten opens and its neighbours stay clear")
	ok((o10[hs[2].id] as Rect2).position.x >= m.HAND_X0 - 11.0 and (o10[hs[2].id] as Rect2).end.x <= m.HAND_X1 + 11.0, "and stays on the row")

	# ---- the foes' turn
	m.resolving = true
	await frames(3)
	ok(m.hand_open == -1, "while the Ordo plays out, every hand is drawn in")
	m.resolving = false
	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
