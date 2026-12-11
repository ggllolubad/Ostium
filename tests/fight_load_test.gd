extends SceneTree
# Fight loading (2026-12-10): a fight's pictures are listed before it is built and loaded on background threads under
# ink, so the screen does not freeze on the map. Without a window (here, by default) a fight is built at once as before.
var fails := 0
var m

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func until(cond: Callable, limit := 15000) -> bool:
	var t0 := Time.get_ticks_msec()
	while not cond.call() and Time.get_ticks_msec() - t0 < limit:
		await process_frame
	return cond.call()

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_fightload"
	SaveIO.remove(Run.meta_path()); SaveIO.remove(Run.run_path())
	root.size = Vector2i(1600, 1000)
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	ok(not FightLoad.background, "without a window the background loading is off")
	# ---- the list of a fight's pictures
	var rows := [{"key": "bulwark", "deck": Data.HEROES.bulwark.deck}, {"key": "elementalist", "deck": Data.HEROES.elementalist.deck}]
	var list := FightLoad.for_fight("mire_bog", ["bog_body", "turf_wife", "bog_body"], rows)
	var missing := []
	for p in list:
		if not ResourceLoader.exists(p):
			missing.append(p)
	ok(missing.is_empty(), "every listed picture exists %s" % str(missing.slice(0, 3)))
	ok(list.has("res://assets/art/rooms/mire_bog_far.webp") and list.has("res://assets/art/rooms/mire_bog_mid.webp") and list.has("res://assets/art/rooms/mire_bog_fore.webp"), "the room's three paintings are listed")
	var per := {}
	for p in list:
		for k in ["bulwark", "elementalist", "bog_body", "turf_wife"]:
			if String(p).contains("/rigs_li/%s/" % k):
				per[k] = int(per.get(k, 0)) + 1
	ok(per.size() == 4 and int(per.bog_body) >= 10 and int(per.bulwark) >= 10, "each figure's layers are listed %s" % str(per))
	var uniq := {}
	for p in list:
		uniq[p] = true
	ok(uniq.size() == list.size(), "no picture is listed twice (two bog bodies share one set)")
	var arts := 0
	for p in list:
		if String(p).contains("/art/cards/"):
			arts += 1
	ok(arts >= 6, "the art of the heroes' cards is listed (%d)" % arts)
	# what the fight really loads is in the list: build the same fight and see which pictures its figures hold
	m.party = ["bulwark", "elementalist"]
	m._start_encounter(121)
	await process_frame
	var used := {}
	for v in m.unit_views.values():
		if v.bone != null:
			for nm in v.bone.layer_tex:
				var t = v.bone.layer_tex[nm][0]
				if t is CanvasTexture:
					used[(t as CanvasTexture).diffuse_texture.resource_path] = true
					if (t as CanvasTexture).normal_texture.resource_path != "":
						used[(t as CanvasTexture).normal_texture.resource_path] = true
				elif t != null:
					used[t.resource_path] = true
	for r in [m.room_far, m.room_mid, m.room_fore]:
		used[r.texture.resource_path] = true
	var want_list := FightLoad.for_fight(String(Data.ENCOUNTERS[121].room), Data.ENCOUNTERS[121].enemies, rows)
	var unlisted := []
	for p in used:
		if not want_list.has(p):
			unlisted.append(p)
	ok(used.size() > 40 and unlisted.is_empty(), "every picture the built fight holds (%d) was on its list %s" % [used.size(), str(unlisted.slice(0, 3))])
	# ---- asking, waiting, letting go
	var some := FightLoad.for_fight("sky_gate", ["rift_crawler"], [])
	FightLoad.keep([])
	FightLoad.want(some)
	ok(await until(func(): return FightLoad.ready(some)), "pictures asked for in the background arrive (%d)" % some.size())
	ok(FightLoad.done_count(some) == some.size() and FightLoad.asked() == 0, "all of them are held, none still loading")
	var cached := true
	for p in some:
		cached = cached and ResourceLoader.has_cached(p)
	ok(cached, "so the fight's own load() of each is answered from memory")
	FightLoad.keep(some.slice(0, 2))
	ok(FightLoad.held() == 2, "once the fight is built, everything but what is to be kept is let go")
	FightLoad.keep([])
	# ---- without a window: built at once
	var built := [false]
	m.enter_fight(some, func(): built[0] = true)
	ok(built[0] and not m.entering_fight, "without a window a fight is built at once, as before")
	# ---- with the background loading on: under ink, then built
	FightLoad.background = true
	Run.meta_load()
	Abbey.start_descent("hunt", "pyre", 11)
	m.open_church()
	await process_frame
	m.run_ui.visible = true
	m.run_ui.show_map()
	await process_frame
	ok(m.company_paths.size() > 20, "on the map the company's own pictures are warmed (%d)" % m.company_paths.size())
	var n := {}
	var best := 99
	for id in Run.r.map.nodes:
		var o: Dictionary = Run.r.map.nodes[id]
		if o.type == "combat" and int(o.layer) < best:
			n = o
			best = int(o.layer)
	m.run_ui._enter(Run.move_to(n.id))
	ok(m.entering_fight and m.run_ui.visible and not m.run_mode, "a step onto a fight: the map stays up while the ink comes in and nothing is built yet")
	ok(await until(func(): return not m.entering_fight), "the fight's pictures come in and the wait ends")
	ok(m.entered_under_ink, "the ink covered the whole screen when the fight was built")
	ok(m.run_mode and m.board.visible and m.unit_views.size() == m.s.heroes.size() + m.s.enemies.size() and not m.run_ui.visible, "the fight is built with every figure, and the map is put away")
	ok(not Run.saved_fight().is_empty(), "and saved, so closing the game here resumes it")
	ok(FightLoad.asked() == 0 and FightLoad.held() == m.company_paths.size(), "afterwards only the company's pictures are still held")
	FightLoad.background = false
	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
