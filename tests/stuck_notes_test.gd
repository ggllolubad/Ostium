extends SceneTree
# No note stays on the screen (Cole, 2026-12-28: "this is the like third UI element that has had this issue"). A fight is played
# under a wandering pointer: notes open on fighters, on the signs over their heads, on a hand's things and on words of cards;
# the board, the hands and the whole screen change under them. Whatever opened must be gone once the pointer is elsewhere.
#   godot --headless --path . --script res://tests/stuck_notes_test.gd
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
	await create_timer(t, true, false, true).timeout
	await process_frame

func point(p: Vector2) -> void:
	var e := InputEventMouseMotion.new()
	e.position = root.get_final_transform() * root.canvas_transform * p
	e.global_position = e.position
	NoteWatch.mouse = root.canvas_transform * p
	root.push_input(e, false)

func key(k: int) -> void:
	for d in [true, false]:
		var e := InputEventKey.new()
		e.keycode = k
		e.pressed = d
		root.push_input(e, false)

## Every note standing now, by its name. The engine's own tips are windows.
func open_notes() -> Array:
	var out := []
	for n in root.find_children("*", "Control", true, false):
		if n.has_meta("note") and not n.is_queued_for_deletion() and (n as Control).is_visible_in_tree():
			out.append(String(n.get_meta("note")))
	for w in root.get_embedded_subwindows():
		if w.visible and w is PopupPanel:
			out.append("tooltip")
	return out

const NOWHERE := Vector2(800, 330)      # between the two lines, on nothing

func gone(what: String) -> void:
	var c0 := NoteWatch.caught
	point(NOWHERE)
	await wait(0.9)
	var left := open_notes()
	ok(left.is_empty(), "%s: nothing is left on the screen %s" % [what, left if not left.is_empty() else ""])
	if NoteWatch.caught > c0:
		print("     (the net took away: %s)" % NoteWatch.last)

func at(id: int) -> Vector2:
	var v: UiUnit = m.unit_views[id]
	return v.get_global_transform() * (v.vial.position + Vector2(0, UnitVial.MID) * v.vial.scale)

func chip_of(id: int) -> Control:
	var l: Array = m.unit_views[id].effects.get_children()
	return null if l.is_empty() else l[0]

func start() -> void:
	m.party = ["bulwark", "duelist", "elementalist"]
	m._start_encounter(3)
	m.hub.visible = false
	var h: Dictionary = m.s.heroes[0]
	h.hp = 0
	h.deaths_door = true
	h.st.bleed = 2
	m.s.enemies[0].st.bleed = 3
	m.refresh_all()
	await wait(0.4)

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_notes"
	root.size = Vector2i(1600, 1000)
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await frames(4)
	Tutor.quiet = true
	await start()
	var h0: int = m.s.heroes[0].id
	var e0: int = m.s.enemies[0].id

	# --- one at a time
	point(at(h0))
	await wait(0.4)
	ok(open_notes() == ["fighter's slip"], "pointing at a hero at Death's Door opens the slip %s" % str(open_notes()))
	for id in [h0, e0]:
		var c := chip_of(id)
		point(c.get_global_rect().get_center())
		await wait(0.5)
		ok(not open_notes().has("fighter's slip"), "the sign over a head does not open the fighter's slip as well %s" % str(open_notes()))
	m.unit_views[e0].hovered = false
	await gone("away from the signs")

	# --- what changes under a resting pointer
	point(at(h0))
	await wait(0.4)
	m.s.heroes[0].hp = 9
	m.s.heroes[0].deaths_door = false
	m.refresh_all()
	await gone("a hero healed from Death's Door under the pointer")
	m.s.heroes[0].hp = 0
	m.s.heroes[0].deaths_door = true
	m.refresh_all()
	for i in 3:                         # quickly from one to the next and back
		for id in [h0, m.s.heroes[1].id, e0, h0]:
			point(at(id))
			await frames(1 + i * 3)
	await gone("a quick sweep over the fighters")
	point(at(h0))
	await wait(0.3)
	m._show_menu()                      # the fight is left with the pointer still on him
	await wait(0.9)
	ok(open_notes().is_empty(), "the fight left with a note open: it is gone in the abbey %s" % str(open_notes()))
	await start()
	h0 = m.s.heroes[0].id
	point(at(h0))
	await wait(0.3)
	m._start_encounter(4)               # another fight takes its place
	await wait(0.9)
	point(NOWHERE)
	await wait(0.5)
	ok(open_notes().is_empty(), "another fight begun with a note open %s" % str(open_notes()))

	# --- a hero falls under the pointer
	await start()
	h0 = m.s.heroes[0].id
	point(at(h0))
	await wait(0.4)
	m.s.events = [{"t": "death", "unit": h0}]
	m._play_events()
	await wait(0.3)
	ok(open_notes().is_empty(), "a hero who falls under the pointer takes their slip with them %s" % str(open_notes()))

	# --- a word explained on a card
	await start()
	var said := false
	for h in m.s.heroes:
		for cv in m._hand_cards.get(h.id, []):
			if not said:
				NoteWatch.mouse = root.canvas_transform * (cv as Control).get_global_rect().get_center()
				cv._kw_on("Death's Door")
				said = open_notes().has("word on a card")
	ok(said, "a word on a card opens its note")
	await gone("a word on a card whose hand was left")
	await start()
	for h in m.s.heroes:
		for cv in m._hand_cards.get(h.id, []):
			if open_notes().is_empty():
				NoteWatch.mouse = root.canvas_transform * (cv as Control).get_global_rect().get_center()
				cv._kw_on("Death's Door")
	m._show_menu()
	await wait(0.9)
	ok(open_notes().is_empty(), "the fight left with a word open: it is gone in the abbey %s" % str(open_notes()))

	# --- a long walk
	var rng := RandomNumberGenerator.new()
	rng.seed = 41
	var worst := ""
	for step in 260:
		point(Vector2(rng.randf_range(40, 1560), rng.randf_range(110, 960)))
		await frames(rng.randi_range(1, 5))
		match rng.randi_range(0, 14):
			0: m.refresh_all()
			1:
				var h: Dictionary = m.s.heroes[rng.randi() % m.s.heroes.size()]
				h.deaths_door = not h.deaths_door
				h.hp = 0 if h.deaths_door else 12
				m.refresh_all()
			2: m._layout_units()
			3: m._open_hand(m.s.heroes[rng.randi() % m.s.heroes.size()].id)
			4:
				if not m.resolving and m.s.outcome == "":
					var h: Dictionary = m.s.heroes[rng.randi() % m.s.heroes.size()]
					if not h.hand.is_empty():
						m.on_card_clicked(h.id, 0)
						if not m.valid_targets.is_empty():
							m.on_unit_clicked(m.valid_targets[0])
			5:
				if not m.resolving and m.plan.size() > 0 and m.s.outcome == "":
					m.cancel_targeting()
					Engine.time_scale = 6.0
					await m._commit()
					Engine.time_scale = 1.0
		if m.s.outcome != "":
			await wait(0.6)
			await start()
		if step % 52 == 51:
			point(NOWHERE)
			await wait(0.9)
			var left := open_notes()
			if not left.is_empty():
				worst += "%d: %s  " % [step, left]
	ok(worst == "", "a long walk over a fight that goes on leaves nothing %s" % worst)
	print("     notes the net had to take away: %d %s" % [NoteWatch.caught, NoteWatch.last])
	print("all ok, passed" if fails == 0 else "%d failed" % fails)
	quit(1 if fails > 0 else 0)
