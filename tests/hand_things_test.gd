extends SceneTree
# What lies under the hands (scripts/hand_thing.gd): every calling has its own thing; it is the innate skill and plays it; used, too dear and frozen
# are said without colour; hand and hero light each other; nothing overlaps with four heroes.
var fails := 0
var m
func ok(c: bool, t: String) -> void:
	print(("ok   " if c else "FAIL ") + t)
	if not c:
		fails += 1
func parts(hid: int) -> Dictionary:
	var o := {}
	for c in m.hand_layer.get_children():
		if c is HandThing and c.hid == hid and not c.is_queued_for_deletion():
			o[c.what] = c
	return o
func start(party: Array) -> void:
	m.party = party
	m._start_encounter(3)
	m.hub.visible = false
	for k in 6:
		await process_frame
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_things"
	root.size = Vector2i(1600, 1000)
	UiStyle.load_fonts()
	Tutor.quiet = true
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	m.hand_pointer = Vector2(800, 300)
	for party in [["bulwark", "duelist", "hexweaver", "elementalist"], ["alchemist", "oracle", "vessel"], ["pursuivant", "billman"]]:
		await start(party)
		for h in m.s.heroes:
			var p := parts(h.id)
			ok(p.size() == 3 and HandThing._info.has(p.thing.pic) and HandThing.art(p.thing.pic + ".webp") != null and HandThing.art(p.thing.pic + "_s.webp") != null, "%s has a thing of their own" % h.name)
			ok(String(p.thing.get_meta("kit")) == String(h.kit[0]) and p.thing.tip.length() > 10 and String(p.thing.words[0][0]) == String(Data.CARDS[h.kit[0]].name), "it is %s, named and explained" % Data.CARDS[h.kit[0]].name)
			for w in ["thing", "swap", "name"]:
				p[w].mouse_entered.emit()
				await process_frame
				await process_frame
				var nr: Rect2 = HandThing._note.get_global_rect()
				if nr.position.y < 745.0 or nr.end.y > HandThing.ROW - 38.0 or nr.position.x < 0.0 or nr.end.x > 1600.0:
					ok(false, "%s's note for the %s stays clear of vials and window: %s" % [h.name, w, nr])
				p[w].mouse_exited.emit()
			ok(p.name.tip.contains("to draw") and p.name.tip.contains("discarded"), "the name still says how the cards stand")
	for i in 6:
		ok(HandThing.art("elementalist_%s.webp" % Data.ELEMENTS[i]) != null, "the signet lit for %s" % Data.ELEMENTS[i])
	await start(["bulwark", "duelist", "hexweaver", "elementalist"])
	var hs: Array = m.s.heroes
	var end := -1.0
	var clear := true
	for i in range(hs.size() - 1, -1, -1):
		var p := parts(hs[i].id)
		var r: Rect2 = p.thing.get_rect().merge(p.name.get_rect()).merge(p.swap.get_rect())
		clear = clear and r.position.x > end - 1.0 and not p.name.get_rect().intersects(p.swap.get_rect()) and r.end.y < 1000.0
		end = r.end.x
	var low := 0.0
	for id in m._hand_cards:
		for cv in m._hand_cards[id]:
			low = maxf(low, cv.rest_pos.y + UiCard.H + absf(sin(cv.rest_rot)) * UiCard.W * cv.rest_scale / 2.0)
	ok(low < HandThing.ROW - HandThing.TALL / 2.0 + 1.0, "no thing touches the cards (cards to %.0f, things from %.0f)" % [low, HandThing.ROW - HandThing.TALL / 2.0])
	ok(clear and end < 1190.0, "four heroes' lines stand beside one another and clear of the vigour (ends at %.0f)" % end)
	# pointing at the thing lights the hero and turns the deck to them
	var d: Dictionary = parts(hs[1].id)
	d.thing.mouse_entered.emit()
	await create_timer(0.3).timeout
	ok(m.hero_light(hs[1].id) > 0.95 and m.unit_views[hs[1].id]._shine > 0.95, "pointing at the thing lights the hero")
	ok(m.pile_hid == hs[1].id, "and the draw deck is theirs")
	var nb: Rect2 = HandThing._note.get_global_rect()
	ok(nb.position.y >= 752.0 and nb.end.y <= d.thing.position.y + 6.0, "the note stands between the vials and the thing (%.0f to %.0f)" % [nb.position.y, nb.end.y])
	d.thing.mouse_exited.emit()
	await create_timer(0.3).timeout
	ok(m.hero_light(hs[1].id) < 0.05, "and lets them go")
	m.unit_views[hs[2].id]._notification(Control.NOTIFICATION_MOUSE_ENTER)
	await create_timer(0.3).timeout
	ok(m.hero_light(hs[2].id) > 0.95, "pointing at the hero lights their thing")
	m.unit_views[hs[2].id]._notification(Control.NOTIFICATION_MOUSE_EXIT)
	# playing it
	m.hand_pointer = m._hand_rect(hs[0].id, false).get_center()
	await create_timer(0.4).timeout
	ok(m.hero_light(hs[0].id) > 0.95, "an open hand lights its hero")
	m.hand_pointer = Vector2(800, 300)
	await create_timer(0.4).timeout
	d = parts(hs[1].id)
	d.thing.pressed.emit()
	if not m.targeting.is_empty():
		m.on_unit_clicked(m.valid_targets[0])
	await process_frame
	await process_frame
	d = parts(hs[1].id)
	ok(m.plan.size() == 1 and d.thing.disabled and d.thing.spent and String(d.thing.words[0][0]).ends_with("used"), "pressed, the skill goes to the Ordo and the thing says it is used")
	d.name.pressed.emit()
	await process_frame
	ok(m.active_hero == hs[1].id and parts(hs[1].id).name.active, "the name chooses the hero")
	ok(m.pile_hero().id == m.active_hero, "the draw deck is the chosen hero's")
	m.light_hero(hs[0].id, true, "hand")
	ok(m.active_hero == hs[0].id and m.pile_hero().id == hs[0].id and parts(hs[0].id).name.active and not parts(hs[1].id).name.active, "pointing at a hero's things moves the stroke, the ring and the deck together")
	m.light_hero(hs[0].id, false, "hand")
	m.set_active(hs[1].id)
	await process_frame
	for h in hs:
		h.st.freeze = 1 if h.id == hs[2].id else 0
	m.s.energy = 0
	m.plan = []
	m.refresh_all()
	await process_frame
	d = parts(hs[2].id)
	ok(d.thing.poor and d.thing.disabled and d.name.words.any(func(q): return String(q[0]).contains("frozen")), "too dear, and frozen in words")
	SaveIO.remove(Run.meta_path())
	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
