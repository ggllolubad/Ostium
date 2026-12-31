extends SceneTree
## Films every move of each foe named, one after another, against the same Ordo (2026-12-31): the own blows of rulers and of common foes, as a fight plays them.
## godot --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie out.avi --script res://tests/foes_film.gd -- <foe,foe,...> [room] [move name part, only those]
## Prints "move <foe> | <move> | <first frame> | <last frame>"; tools/anim/film/moves.py cuts the film by it.

func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	SaveIO.dir = "user://test_saves_film"
	root.size = Vector2i(1600, 1000) if OS.get_environment("SMALL") == "" else Vector2i(960, 600)   # SMALL=1: a third of the pixels, for a first look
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
	m.party = Array(ps.split(",")) if ps != "" else ["bulwark", "duelist", "elementalist", "oracle"]
	var room := a[1] if a.size() > 1 else "nave"
	var part := a[2].to_lower() if a.size() > 2 else ""
	var idx := 0
	for i in Data.ENCOUNTERS.size():
		if Data.ENCOUNTERS[i].get("room", "") == room:
			idx = i
	var n0 := Engine.get_process_frames()
	var t0 := Time.get_ticks_msec()
	for key in String(a[0]).split(","):
		Data.ENCOUNTERS[idx]["enemies"] = Array(key.split("+"))
		m._start_encounter(idx)
		if OS.get_environment("PLAIN") != "":   # PLAIN=1: no room, no hands, for a first look at half the time
			RenderingServer.set_default_clear_color(Color(0.36, 0.39, 0.39))
			for x in [m.room_root, m.room_front, m.hand_layer, m.stage_shade, m.belt_layer, m.flair_motes]:
				if x != null:
					x.visible = false
		var who: int = m.s.enemies[0].id
		for e in m.s.enemies:   # an escort can stand before it
			if e.key == key.split("+")[0]:
				who = e.id
		for k in 12:
			await process_frame
		for it in Data.ENEMIES[key.split("+")[0]].intents:
			if part != "" and not (String(it) + " " + String(Data.ENEMIES[key.split("+")[0]].intents[it].get("name", ""))).to_lower().contains(part):
				continue
			for e in m.s.enemies:
				e.hp = 400
				e.max_hp = 400
			for h in m.s.heroes:
				h.max_hp = 400
				h.hp = 400
				h.stress = 0
				h.status = {}
			var e: Dictionary = Combat.find(m.s, who)
			if e.is_empty():
				print("gone ", key)
				break
			e.intent = it
			e.last_intent = it
			e.intent_target = Combat._intent_target(m.s, e, Data.ENEMIES[e.key].intents[it])
			m.s.enemy_queue = [who]
			m.refresh_all()
			for k in 8:
				await process_frame
			var f0 := Engine.get_process_frames() - n0
			m.s.events = []
			m.resolving = true
			Combat.resolve_enemy_action(m.s, who)
			await m._play_events()
			m.resolving = false
			print("move ", key, " | ", Data.ENEMIES[e.key].intents[it].get("name", it), " | ", f0, " | ", Engine.get_process_frames() - n0)
			for k in 26:
				await process_frame
	print("filmed ", Engine.get_process_frames() - n0, " frames in ", (Time.get_ticks_msec() - t0) / 1000, " s, after ", t0 / 1000)
	quit()
