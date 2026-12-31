extends SceneTree
## The first hour's tips, walked from a new save (2026-12-23): the welcome sheet and both its answers, the yard, the
## church, the crypt's fights with one tip a round, and the settings switch. With SHOTS=<folder> and a display it also
## saves a picture of each stage. godot --path . --script res://tests/tips_test.gd
var fails := 0
var m
var dir := OS.get_environment("SHOTS")

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func wait(n: int) -> void:
	for k in n:
		await process_frame

func shot(name: String) -> void:
	if dir == "":
		return
	await wait(30)
	root.get_texture().get_image().save_png(dir.path_join(name + ".png"))

func fresh() -> void:
	SaveIO.remove(Run.meta_path())
	Run.meta = {}
	Run.meta_load()

func tip() -> String:
	return Tutor.inst.lesson_id

func enter() -> void:   # the title's "Enter the abbey"
	m.hub.show_title()
	await wait(3)
	m.hub._play()
	await create_timer(4.6).timeout
	await wait(3)

func welcome() -> Welcome:
	for c in m.hub.get_children():
		if c is Welcome and not c.is_queued_for_deletion():
			return c
	return null

func read_on() -> void:   # a click on the tip's empty ground
	await create_timer(0.4).timeout
	var ev := InputEventMouseButton.new()
	ev.button_index = MOUSE_BUTTON_LEFT
	ev.pressed = true
	Tutor.inst._on_click(ev)
	await wait(2)

func _initialize() -> void:
	SaveIO.dir = "user://test_saves"
	root.size = Vector2i(1600, 1000)
	# the words: short, and pointing at things that exist
	var d := Tutor.data()
	for id in d.order:
		var l: Dictionary = d.lessons[id]
		for st in l.steps:
			if String(st.text).split(" ").size() > 25:
				ok(false, "%s: over 25 words" % id)
			if String(st.text).count("*") % 2 != 0:
				ok(false, "%s: a star without its pair" % id)
			if not st.has("target") and not st.has("at") and id != "ledger":   # the ledger's comes on whatever screen the way home ends on
				ok(false, "%s: a step that points at nothing lies over the middle of the screen" % id)
	ok(d.order.size() == d.lessons.size(), "every tip is in the Codex's order")
	for id in d.order:
		for st in d.lessons[id].steps:
			var who := String(st.get("target", "")).get_slice(":", 0)
			if who != "" and not ["card", "unit", "stacks", "foes", "ordo", "intents", "commit", "swap", "belt", "kitof", "bar", "foe", "hero", "course", "heroes", "vigour", "hub", "prepare", "table", "company", "run", "endless"].has(who):
				ok(false, "%s: nobody answers for the target %s" % [id, who])
	for f in Data.CRYPT.fights:
		for id in f.teach:
			if not d.lessons.has(id):
				ok(false, "crypt names a missing tip: " + id)
		for id in f.lessons.values():
			if not d.crypt.has(id):
				ok(false, "crypt names a missing lesson: " + id)
				continue
			for st in d.crypt[id].steps:
				if String(st.text).split(" ").size() > 25 or String(st.text).count("*") % 2 != 0 or not st.has("target"):
					ok(false, "%s: over 25 words, a star without its pair, or pointing at nothing: %s" % [id, st.text])
			for c in d.crypt[id].covers:
				if not d.lessons.has(c):
					ok(false, "%s covers a missing tip: %s" % [id, c])
		for rd in f.hands:   # every card laid in a hand is in that hero's starting deck, as often as it is laid
			for k in f.hands[rd]:
				for c in f.hands[rd][k]:
					if f.hands[rd][k].count(c) > Data.HEROES[k].deck.count(c):
						ok(false, "%s round %s: %s has too few of %s" % [f.name, rd, k, c])
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await wait(3)
	# without tips
	fresh()
	await enter()
	ok(welcome() != null and tip() == "" and not m.hub.input_on, "a new save is welcomed before any tip")
	await shot("1_welcome")
	welcome()._choose(false)
	await create_timer(0.5).timeout
	ok(not Tutor.enabled() and tip() == "" and m.hub.input_on, "play without tips: none play")
	await enter()
	ok(welcome() == null, "asked once only")
	# an old save is not asked
	fresh()
	Tutor.done_list().append("combat_basics")
	Run.meta.erase("tutor_v")
	ok(not Welcome.due(), "a save that has played is not asked")
	ok(Tutor.is_done("combat_order") and Tutor.is_done("combat_swap"), "a save that knew the Ordo is not taught its parts again")
	# with tips
	fresh()
	await enter()
	welcome()._choose(true)
	await create_timer(0.5).timeout
	ok(tip() == "abbey_garth", "play with tips: the yard's comes first")
	var church: Rect2 = m.hub.ring.rect_of("church")
	ok(church.size.x > 500.0 and not Tutor.inst.shade.visible and m.hub.ring._ringed == "church", "the church is ringed on its own outline, not boxed (%s)" % str(church))
	await shot("2_yard")
	m.open_church()
	await wait(4)
	ok(tip() == "" and m.run_ui.crypt_offer_open, "the church: the crypt's offer, no tip over it")
	await shot("3_crypt_offer")
	m.run_ui._go_crypt()
	for k in 600:
		if not m.s.is_empty() and tip() != "":
			break
		await process_frame
	await wait(20)
	ok(tip() == "crypt_strike", "first fight: the crypt's first lesson")
	await shot("4_fight_foes")
	await read_on()
	ok(Tutor.inst.step == 1, "a click moves a reading step on")
	await read_on()
	await read_on()
	ok(Tutor.inst.step == 2, "a click does not skip a step to do")
	await shot("5_fight_card")
	var him: Dictionary = m.s.heroes[0]
	m.on_card_clicked(him.id, him.hand.find("bw_mace_blow"))
	await wait(3)
	ok(Tutor.inst.step == 3, "clicking the card moves on")
	m.cancel_targeting()   # Esc
	await wait(3)
	ok(Tutor.inst.step == 2, "letting go of the card asks for it again")
	m.on_card_clicked(him.id, him.hand.find("bw_mace_blow"))
	await wait(3)
	await shot("6_fight_aim")
	m.on_unit_clicked(m.valid_targets[0])
	await wait(3)
	ok(Tutor.inst.step == 4, "aiming it moves on")
	await shot("7_fight_play")
	Tutor.inst._finish(false)
	ok(Tutor.is_done("combat_basics") and Tutor.is_done("combat_answer"), "a lesson heard out stands for the ordinary tips it covers")
	# the whole crypt, lesson by lesson: tests/crypt_walk_test.gd. Here its last fight, where the ordinary tips take over
	m.crypt_pos = 3
	Tutor.done_list().append("crypt_alone")
	Tutor.done_list().append_array(["combat_order", "combat_ranks", "combat_foes", "calling_bulwark", "calling_elementalist"])
	m._start_crypt_fight()
	await wait(30)
	Tutor.inst._finish(true)
	# a course on a foe, then a card that would meet it: each has its tip, a round apart
	for id in ["combat_courses", "combat_conj", "calling_duelist"]:
		Tutor.done_list().erase(id)
	m.crypt_pos = 3
	if m.s.outcome == "" and not m.s.enemies.is_empty():
		var foe: Dictionary = m.s.enemies.filter(func(e): return not e.dead)[0]
		for h in m.s.heroes:
			if h.key == "elementalist":
				h.hand = ["el_wet_the_nib", "el_ink_bolt", "el_sigil_flick", "el_strike_across"]
		foe.elements.toxin = 3   # not the course the Elementalist is attuned to
		m.refresh_all()
		m._tutor_combat()
		await wait(3)
		ok(tip() == "combat_courses", "a course on a foe has its tip (%s)" % tip())
		await shot("9_course")
		Tutor.inst._finish(false)
		m._tutor_combat()
		await wait(3)
		ok(tip() == "combat_conj", "then the Conjunction (%s)" % tip())
		await shot("9_conj")
	Tutor.inst._finish(true)
	# the settings switch
	m.crypt = false
	m._show_menu()
	await wait(5)
	SettingsPanel.page = "game"
	var sp := SettingsPanel.open(m.hub)
	await shot("8_settings")
	sp.queue_free()
	SaveIO.remove(Run.meta_path())
	print("tips_test: %d failed" % fails if fails > 0 else "tips_test: PASS")
	quit(1 if fails > 0 else 0)
