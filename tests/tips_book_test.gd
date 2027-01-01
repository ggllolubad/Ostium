extends SceneTree
# The Tips book (Cole, 2026-12-30): every page builds, stays inside its leaf and says what the fight's rules do; working
# its sums leaves nothing behind.   godot --headless --path . --script res://tests/tips_book_test.gd
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_tips_%d" % OS.get_process_id()
	# the damage written for each Conjunction is the damage it does
	for key in Data.REACTIONS:
		ok(TipsBook.CONJ.has(key), "%s has its line" % key)
		var p := String(key).split("+")
		for side in 2:
			var r := TipSums.run({"hp": 500, "on": {p[1 - side]: 4}, "prep": func(st: Dictionary): st.enemies[0].hp = 400}, [{"lay": [p[side], 2, "volatile"]}])
			var per: int = TipsBook.CONJ[key][1]
			ok(int(r.steps[0].lost) == per * int(r.power[0][1]) and int(r.power[0][1]) == TipSums.power(2, 4), "%s (%s Volatile): power %d, %d damage" % [Data.REACTIONS[key].name, p[side], r.power[0][1], r.steps[0].lost])
	for how in ["", "weak", "resist"]:
		var o := {"hp": 500, "on": {"toxin": 8}}
		if how != "":
			o.resist = {"fire": how}
		ok(int(TipSums.run(o, [{"lay": ["fire", 4, "volatile"]}]).power[0][1]) == TipSums.power(4, 8, how), "the power against a foe that is '%s'" % how)
	# the rest of what the lines say
	var one := func(on: Dictionary, e: String, n: int, extra := {}) -> Dictionary: return TipSums.run({"hp": 100, "on": on, "armor": 5}.merged(extra, true), [{"lay": [e, n, "volatile"]}])
	var r: Dictionary = one.call({"frost": 4}, "fire", 2)
	ok(int(r.foe.plate) == 0 and int(r.foe.armor) == 5 - 3, "Thermal Shock breaks the plating and takes half its power off the Armor")
	r = one.call({"water": 4}, "frost", 2)
	ok(int(r.foe.st.freeze) > 0 and int(r.foe.st.freeze_bonus) == 12, "Freeze: 2 a power on the first physical hit")
	r = one.call({"void": 4}, "fire", 2)
	ok(r.foe.hollow and int(r.foe.elements.fire) == 6, "Hollow Flame: 1 Burn a power, and it stops fading")
	r = one.call({"toxin": 4}, "frost", 2)
	ok(int(r.foe.max_hp) == 94, "Cryo-rot: 1 max HP a power")
	r = one.call({"void": 4}, "frost", 2, {"hp": 12})
	ok(r.foe.dead, "Absolute Zero kills at 2 HP a power")
	ok(int(one.call({"void": 4}, "frost", 2, {"hp": 13, "armor": 0}).steps[0].lost) == 6, "and does 1 a power above that")
	ok(not Data.ENEMIES.has(TipSums.FOE), "the foe made for the sums is gone from the bestiary")
	# every page, in a fight
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	for i in 3:
		await process_frame
	Tutor.quiet = true
	Tutor.set_enabled(false)
	m.hub.visible = false
	for party in [["bulwark", "alchemist", "elementalist", "hexweaver"], ["vessel", "duelist", "oracle", "billman"]]:
		m.party = party
		m._start_encounter(0)
		for i in 3:
			await process_frame
		var before := JSON.stringify([m.s.heroes, m.s.enemies, m.s.log])
		m._toggle_glossary()
		var b: TipsBook = m.glossary
		for sec in b.sections():
			for i in sec[2].size():
				b.show_tab(sec[0], i, false)
				await process_frame
				var out := []
				for c in b.body.get_children():
					if (c is Label or c is RichTextLabel) and c.position.y < TipsBook.FOOT:
						var h: float = c.get_content_height() if c is RichTextLabel else c.size.y
						var left: bool = c.position.x < 700.0
						var x1: float = c.position.x + c.size.x
						if c.position.y + h > TipsBook.FOOT + 8.0 or x1 > (TipsBook.COL[0] if left else TipsBook.COL[1]) + TipsBook.W + 24.0:
							out.append(String(c.text).left(40))
				ok(out.is_empty(), "%s, page %d stays on its leaves %s" % [sec[1], i + 1, out if not out.is_empty() else ""])
		for e in Data.ELEMENTS:   # any pair may be asked for, and any sum tried
			for f in Data.ELEMENTS:
				if e != f:
					TipsBook.pick = [e, f]
					b.show_tab("conj", 1, false)
		for how in ["", "weak", "resist", "immune"]:
			for vol in [true, false]:
				TipsBook.tried = {"on": {"toxin": 8, "water": 3}, "e": "fire", "n": 5, "vol": vol, "how": how, "armor": 4, "ward": 2}
				b.show_tab("try", 0, false)
		ok(JSON.stringify([m.s.heroes, m.s.enemies, m.s.log]) == before, "the fight under it is untouched")
		# where a thing is pressed is where it is seen: the tongues and a course on the wheel
		b.show_tab("conj", 1, false)
		await process_frame
		ok(b.sections().size() == 7 and b.tabs_c.get_child_count() == 7, "seven tongues")
		# keys: nothing reaches the fight, Esc closes the book and only the book
		var ev := InputEventKey.new()
		ev.keycode = KEY_D
		ev.pressed = true
		Input.parse_input_event(ev)
		for i in 3:
			await process_frame
		ok(m.deck_sheet == null or not is_instance_valid(m.deck_sheet), "D does not open the decks under the book")
		ev = InputEventKey.new()
		ev.keycode = KEY_ESCAPE
		ev.pressed = true
		Input.parse_input_event(ev)
		for i in 3:
			await process_frame
		ok((m.glossary == null or not is_instance_valid(m.glossary)) and (m.settings_sheet == null or not is_instance_valid(m.settings_sheet)), "Esc closes the book and nothing else")
	print("PASS" if fails == 0 else "%d FAILED" % fails)
	quit(1 if fails > 0 else 0)
