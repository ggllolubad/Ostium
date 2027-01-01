extends SceneTree
## Films the heroes at work in a real fight, one blow after another, a card for every motion they have (2026-12-31): what foes_film.gd is for the foes.
## PARTY=<rank 1,2,3,4; a path as "billman__breaker"> godot --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie out.avi --script res://tests/heroes_film.gd -- <hero[=clip+clip],...|all> [room] [seconds of waiting first] [foes csv]
## A hero without a list shows every motion his cards use, is then struck twice (lightly, heavily) and falls. The card is the first of his own a fight would let him play from where he stands.
## Prints "move <figure> | <clip> <card> | <first frame> | <last frame>" (tools/anim/film/moves.py cuts the film by it) and "no card" when nothing could be played.
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	SaveIO.dir = "user://test_saves_film"
	root.size = Vector2i(1600, 1000) if OS.get_environment("SMALL") == "" else Vector2i(960, 600)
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
	var who := Array(OS.get_environment("PARTY").split(","))
	m.party = who.map(func(k): return String(k).get_slice("__", 0))
	m.run_mode = false
	var room := a[1] if a.size() > 1 and a[1] != "" else "nave"
	var idx := 0
	for i in Data.ENCOUNTERS.size():
		if Data.ENCOUNTERS[i].get("room", "") == room:
			idx = i
	Data.ENCOUNTERS[idx]["enemies"] = Array((a[3] if a.size() > 3 else "x").split(","))
	m._clear_overlay()
	m.encounter_idx = idx
	m.s = Combat.new_state(m.party, Data.ENCOUNTERS[idx].enemies, 1000)
	for i in who.size():
		if String(who[i]).contains("__"):
			m.s.heroes[i].sub = String(who[i]).get_slice("__", 1)
	m._begin_fight(Data.ENCOUNTERS[idx])
	if OS.get_environment("PLAIN") != "":
		RenderingServer.set_default_clear_color(Color(0.36, 0.39, 0.39))
		for x in [m.room_root, m.room_front, m.hand_layer, m.stage_shade, m.belt_layer, m.flair_motes]:
			if x != null:
				x.visible = false
	var n0 := Engine.get_process_frames()
	var order: Array = m.s.heroes.duplicate()
	var foes: Array = m.s.enemies.duplicate()
	_fresh(m, order, foes)
	m.refresh_all()
	for k in int(float(a[2] if a.size() > 2 else "1") * 30.0):
		await process_frame
	print("move all | idle | 0 | ", Engine.get_process_frames() - n0)
	for w in (who if a[0] == "all" else Array(a[0].split(","))):
		var key := String(w).get_slice("=", 0)
		var h: Dictionary = order[who.find(key)]
		var v: UiUnit = m.unit_views[h.id]
		var clips := {}      # clip -> cards
		for c in Data.CARDS:
			var d: Dictionary = Data.CARDS[c]
			if String(d.get("cls", "")) == h.key and not d.has("offer") and not d.has("pay") and not d.get("kw", []).has("Kindled"):
				var q := CardMotion.clip_for(c, v.mp.set_d)
				if not clips.has(q):
					clips[q] = []
				if String(d.get("arch", "core")) in ["core", h.get("sub", "-")]:      # his own first, then what the other paths have
					clips[q].push_front(c)
				else:
					clips[q].append(c)
		var want: Array = Array(String(w).get_slice("=", 1).split("+")) if String(w).contains("=") else clips.keys() + ["stance_attack", "stance_guard", "stance_cast", "shift", "hit_light", "hit_heavy", "death"]
		for q in want:
			_fresh(m, order, foes)
			if m.s.heroes != order or m.s.enemies != foes:
				m.s.heroes = order.duplicate()
				m.s.enemies = foes.duplicate()
				m._layout_units(true)
				for k in 24:
					await process_frame
			m.refresh_all()
			var f0 := Engine.get_process_frames() - n0
			if q in ["stance_attack", "stance_guard", "stance_cast", "shift"]:      # how he stands when that is what he will do; changing places with the next man and back
				if q == "shift":
					var i: int = m.s.heroes.find(h)
					m.s.heroes.remove_at(i)
					m.s.heroes.insert(i + 1 if i == 0 else i - 1, h)
					m._layout_units(true)
				elif v.mp.life != null:
					v.mp.life.stance = String(q).trim_prefix("stance_")
				for k in 60:
					await process_frame
				if v.mp.life != null:
					v.mp.life.stance = ""
				print("move ", key, " | ", q, " | ", f0, " | ", Engine.get_process_frames() - n0)
				continue
			if q in ["hit_light", "hit_heavy", "death"]:
				if q == "death":
					v.play_death()
				else:
					v.play_hit(q == "hit_heavy")
				for k in (80 if q == "death" else 45):
					await process_frame
				print("move ", key, " | ", q, " | ", f0, " | ", Engine.get_process_frames() - n0)
				continue
			var act := {}
			var why := ""
			for c in clips.get(q, []):
				h.hand = [c]
				for tg in ([foes[0].id, foes[-1].id] if Data.CARDS[c].target == "enemy" else order.filter(func(o): return o.id != h.id).map(func(o): return o.id)):
					var t := {"hero": h.id, "card": c, "source": "hand", "hand_index": 0, "target": tg, "x": 0, "cost": 0}
					why = Combat.check_action(m.s, t)
					if why == "":
						act = t
						break
				if not act.is_empty():
					break
			if act.is_empty():
				print("no card for ", key, " ", q, ": ", why)
				continue
			m.s.energy = 30
			m.s.enemy_queue = []
			m.plan = [act]
			m.refresh_all()
			for k in 10:
				await process_frame
			f0 = Engine.get_process_frames() - n0
			m.resolving = true      # (the round itself, its draw and the foes' answer are not wanted: only this one card)
			m.s.events = []
			await m._card_play_fx(act)
			Combat.resolve_player_action(m.s, act)
			await m._play_events()
			m.resolving = false
			m.plan = []
			for k in 24:
				await process_frame
			print("move ", key, " | ", q, " ", act.card, " | ", f0, " | ", Engine.get_process_frames() - n0)
	print("filmed ", Engine.get_process_frames() - n0)
	quit()

func _fresh(m, order: Array, foes: Array) -> void:
	for h in order:
		h.max_hp = 200
		h.hp = 200
		h.stress = 0
		h.st.spanned = 1 if h.key == "pursuivant" else 0
		h.discard = []
		h.exhaust = []
	for e in foes:
		e.max_hp = 900
		e.hp = 900
		e.block = 0
	m.s.reactions_round = 0
