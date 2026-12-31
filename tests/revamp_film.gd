extends SceneTree
## Films one staged fight, the same Ordo every time, so two versions of the motions can be set side by side (2026-12-30).
## godot --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie out.avi --script res://tests/revamp_film.gd -- <seconds of standing first> <round;round> [foes csv] [room]
## A round is "hero index:card:target index:course" steps with commas between; "+foes" at its end lets the foes answer.

func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	SaveIO.dir = "user://test_saves_film"
	root.size = Vector2i(1600, 1000) if OS.get_environment("SMALL") == "" else Vector2i(960, 600)   # SMALL=1: a third of the pixels
	seed(5)
	Tutor.quiet = true
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.set_enabled(false)
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.visible = false
	m.gauntlet = true
	m.carry = {}
	var ps := OS.get_environment("PARTY")
	m.party = Array(ps.split(",")) if ps != "" else ["elementalist", "duelist", "bulwark"]
	var room := a[3] if a.size() > 3 else "nave"
	var idx := 0
	for i in Data.ENCOUNTERS.size():
		if Data.ENCOUNTERS[i].get("room", "") == room:
			idx = i
	if a.size() > 2:
		Data.ENCOUNTERS[idx]["enemies"] = Array(String(a[2]).split(","))
	m._start_encounter(idx)
	if OS.get_environment("PLAIN") != "":   # PLAIN=1 (with OSTIUM_FLAT=1): no room, no hands, for a first look at a third of the time
		RenderingServer.set_default_clear_color(Color(0.36, 0.39, 0.39))
		for x in [m.room_root, m.room_front, m.hand_layer, m.stage_shade, m.belt_layer, m.flair_motes]:
			if x != null:
				x.visible = false
	for e in m.s.enemies:
		e.hp = 400
		e.max_hp = 400
	for h in m.s.heroes:
		h.hp = h.max_hp
	m.refresh_all()
	print("heroes ", m.s.heroes.map(func(h): return h.key), " foes ", m.s.enemies.map(func(h): return h.key))
	for k in int(float(a[0]) * 30.0):
		await process_frame
	for r in String(a[1]).split(";"):
		var foes := r.ends_with("+foes")
		r = r.trim_suffix("+foes")
		if not foes:
			m.s.enemy_queue = []
		var plan := []
		for st in r.split(",", false):
			var p := st.split(":")
			var h: Dictionary = {}
			for x in m.s.heroes:
				if x.key == p[0]:
					h = x
			h.hand.append(p[1])
			h.stress = 0
			if p.size() > 3 and p[3] != "":
				h.attuned = Data.ELEMENTS.find(p[3])
			var tg: Variant = m.s.enemies[mini(int(p[2]), m.s.enemies.size() - 1)].id if Data.CARDS[p[1]].target == "enemy" else (m.s.heroes[0].id if m.s.heroes[0].id != h.id or m.s.heroes.size() < 2 else m.s.heroes[1].id)
			plan.append({"hero": h.id, "card": p[1], "source": "hand", "hand_index": h.hand.size() - 1, "target": tg, "x": 0, "cost": 0})
		m.s.energy = 30
		m.plan = plan
		m.refresh_all()
		for k in 30:
			await process_frame
		m._commit()
		var guard := 0
		while m.resolving and guard < 4000:
			await process_frame
			guard += 1
		for k in 20:
			await process_frame
	quit()
