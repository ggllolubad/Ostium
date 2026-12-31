extends SceneTree
## The crypt played by its own lessons: does what each step asks, takes the planner's round otherwise, and checks that
## every step stands on the screen and is moved on by doing it (Cole, 2026-12-30: the crypt should fully teach combat).
## godot --headless --path . --script res://tests/crypt_walk_test.gd (with a display: -- <folder> saves a picture of every step)
var m
var out := ""
var fails := 0
func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c: fails += 1
func shot(n: String) -> void:
	if out == "": return
	await create_timer(0.35).timeout
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_jpg("%s/%s.jpg" % [out, n], 0.9)
func click(p: Vector2) -> void:   # a real click, through whatever lies over the place
	for d in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT; e.pressed = d; e.position = p; e.global_position = p
		var mv := InputEventMouseMotion.new(); mv.position = p; mv.global_position = p
		root.push_input(mv, true)
		await process_frame
		root.push_input(e, true)
		await process_frame
## What the step asks for: a real click on the place with a display, the same call the click ends in without one.
func answer(target: String, r: Rect2) -> void:
	var what := target.get_slice(":", 0)
	var id := target.get_slice(":", 1)
	if DisplayServer.get_name() != "headless":
		await click(r.get_center() if what != "kitof" else r.position + Vector2(24, r.size.y / 2.0))
		return
	match what:
		"card":
			for h in m.s.heroes:
				for i in h.hand.size():
					if h.hand[i] == id and not m.plan.any(func(a): return a.hero == h.id and a.hand_index == i):
						m.on_card_clicked(h.id, i)
						return
		"foe", "hero":
			for u in m.s.enemies + m.s.heroes:
				if u.key == id and not u.dead:
					m.on_unit_clicked(u.id)
					return
		"kitof":
			for h in m.s.heroes:
				if h.kit.has(id):
					m.on_kit_clicked(h.id, id)
					return
		"course":
			for b in m.course_pick.find_children("*", "Button", true, false):
				if String(b.get_meta("course", "")) == id:
					b.pressed.emit()
					return
		"commit": m._commit()
		"bar": m._toggle_glossary()

func settle(cond: Callable, secs := 30.0) -> bool:
	var t := Time.get_ticks_msec()
	while Time.get_ticks_msec() - t < secs * 1000.0:
		if cond.call(): return true
		await process_frame
	return false
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_crypt_walk"
	var a := Array(OS.get_cmdline_user_args()).filter(func(x): return not x.begins_with("--"))
	out = a[0] if not a.is_empty() else ""
	root.size = Vector2i(1600, 1000)
	UiStyle.load_fonts()
	SaveIO.remove(Run.meta_path())
	Run.meta = {}
	Run.meta_load()
	Run.meta.welcomed = true
	Run.meta.crypt_offered = true
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	await process_frame
	m.start_crypt()
	for f in Data.CRYPT.fights.size():
		var fd: Dictionary = Data.CRYPT.fights[f]
		ok(await settle(func(): return m.crypt_pos == f and not m.s.is_empty() and m.s.outcome == "" and int(m.s.round) == 1 and not m.resolving and not m.entering_fight), "fight %d begins" % (f + 1))
		ok(m.s.heroes.map(func(h): return h.key) == fd.heroes, "with %s" % ", ".join(fd.heroes))
		var said := []
		while m.s.outcome == "" and int(m.s.round) < 20:
			var rd := int(m.s.round)
			var id := String(fd.lessons.get(str(rd), ""))
			if id != "":
				ok(await settle(func(): return Tutor.inst.lesson_id == id, 6.0), "fight %d round %d: %s" % [f + 1, rd, id])
				said.append(id)
			var played := false
			var guard := 0
			while Tutor.inst.lesson_id != "" and guard < 40:
				guard += 1
				if not Tutor.data().crypt.has(Tutor.inst.lesson_id):   # an ordinary tip after the lessons: tests/tips_shot.gd has those
					Tutor.inst._finish(true)
					break
				await create_timer(0.45).timeout
				var st: Dictionary = Tutor.inst._cur()
				var n: int = Tutor.inst.step
				var r: Rect2 = Tutor.inst._target()
				ok(r.size != Vector2.ZERO and not Tutor.inst.body.text.contains("{"), "  %s %d at %s: %s" % [Tutor.inst.lesson_id, n + 1, st.get("target", ""), Tutor.inst.body.text.replace("[color=#9c3d2b]", "*").replace("[/color]", "*")])
				await shot("f%d_r%d_%s_%d" % [f + 1, rd, Tutor.inst.lesson_id, n + 1])
				var w := String(st.get("wait", ""))
				var was: String = Tutor.inst.lesson_id
				if w == "ordo_played" and st.get("free", false):
					break   # free play: the planner spends what is left
				if w == "":
					if DisplayServer.get_name() == "headless":
						Tutor.inst._advance()
					else:
						await click(Tutor.inst.box.get_global_rect().get_center())
				else:
					await answer(String(st.target), r)
				var moved: bool = await settle(func(): return Tutor.inst.lesson_id != was or Tutor.inst.step != n, 3.0)
				ok(moved, "    doing it moves on")
				if not moved:
					await shot("STUCK_f%d_r%d_%d" % [f + 1, rd, n + 1])
					Tutor.inst._finish(true)
				if w == "tips_open":
					await shot("tips_open")
					if m.glossary != null: m._toggle_glossary()
				if w == "ordo_played":
					played = true
					break
			if not played:
				var plan0: Array = m.plan.duplicate(true)
				var more: Array = SimPlanner.plan_round(m.s, "casual")
				if plan0.is_empty():
					m.plan = more
				m.refresh_all()
				m._commit()
			await settle(func(): return not m.resolving and (m.s.outcome != "" or int(m.s.round) > rd), 90.0)
			print("  round %d: %s | %s" % [rd, m.s.heroes.map(func(h): return "%s %d/%d" % [h.key, h.hp, h.max_hp]), m.s.enemies.map(func(e): return "%s %d %s" % [e.key, e.hp, e.elements.keys().filter(func(k): return e.elements[k] > 0)])])
		ok(m.s.outcome == "victory", "fight %d won in %d rounds" % [f + 1, int(m.s.round)])
		ok(said == fd.lessons.values(), "every lesson of the fight was heard (%s)" % str(said))
		if f < Data.CRYPT.fights.size() - 1:
			await create_timer(1.0).timeout
			Tutor.shelve()
			m._crypt_next()
	print("crypt_walk_test: %s" % ("PASS" if fails == 0 else "%d failed" % fails))
	SaveIO.remove(Run.meta_path())
	quit(1 if fails > 0 else 0)
