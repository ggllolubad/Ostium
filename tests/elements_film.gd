extends SceneTree
## Films the six courses in a real fight: held, thrown, landing (mode "six"), or the fifteen Conjunctions one after another (mode "conj"), or one of either by name; "wards": each of the six given to a friend (or ward-fire, ward-frost ...).
## godot --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie out.avi --script res://tests/elements_film.gd -- <six|conj|name,name> [room] [foes csv]
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	SaveIO.dir = "user://test_saves_film"
	root.size = Vector2i(1600, 1000)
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
	m.party = ["bulwark", "elementalist", "duelist"]
	var room := a[1] if a.size() > 1 else "nave"
	var idx := 0
	for i in Data.ENCOUNTERS.size():
		if Data.ENCOUNTERS[i].get("room", "") == room:
			idx = i
	Data.ENCOUNTERS[idx]["enemies"] = Array((a[2] if a.size() > 2 else "thrall,barnacle_knight,siren").split(","))
	m._start_encounter(idx)
	for e in m.s.enemies:
		e.hp = 400
		e.max_hp = 400
	for h in m.s.heroes:
		h.hp = h.max_hp
	m.refresh_all()
	var els := ["fire", "frost", "lightning", "water", "toxin", "void"]
	var what: Array = els if a[0] == "six" else (["void+water", "fire+frost", "fire+lightning", "fire+water", "fire+toxin", "fire+void", "frost+lightning", "frost+water", "frost+toxin", "frost+void", "lightning+water", "lightning+toxin", "lightning+void", "toxin+water", "toxin+void"] if a[0] == "conj" else Array(a[0].split(",")))
	if a[0] == "wards":
		what = els.map(func(e): return "ward-" + e)
	for k in 20:
		await process_frame
	var hero: Dictionary = {}
	for h in m.s.heroes:
		if h.key == "elementalist":
			hero = h
	var units := {}
	for u in get_nodes_in_group("fighters"):
		units[u.unit_id] = u
	var me = units[hero.id]
	var n := 0
	for w in what:
		if String(w).begins_with("still"):      # nothing but the fight standing there, to weigh the effects against
			for k in 60:
				await process_frame
			continue
		if String(w).begins_with("ward-"):      # to a friend: the handful, then the ring round him, as main.gd _send and blow_fx.gd "circle" do it
			var e: String = String(w).get_slice("-", 1)
			hero.attuned = Data.ELEMENTS.find(e)
			m.refresh_all()
			for k in 30:
				await process_frame
			print("%s %d" % [w, Engine.get_process_frames()])
			var fr = units[m.s.heroes[n % 2 * 2].id]
			n += 1
			var res_: Dictionary = me.play_clip("cast")
			me.begin_cast(e)
			await create_timer(float(res_.release)).timeout
			await m._send(me, fr, e)
			BlowFx.guard(m.fx_layer, me, fr, {"guard": "circle"}, Color.WHITE)
			for k in 62:
				await process_frame
			continue
		var tv = units[m.s.enemies[n % 2].id]
		n += 1
		var to: Vector2 = tv.position + tv.body_point()
		print("%s %d" % [w, Engine.get_process_frames()])
		if String(w).contains("+"):
			Vfx.conjunction(m.fx_layer, to, w, tv.position + tv.floor_point())
			for k in 75:
				await process_frame
			continue
		hero.attuned = Data.ELEMENTS.find(w)
		m.refresh_all()
		for k in 40:
			await process_frame
		var res: Dictionary = me.play_clip("invoke" if w in ["lightning", "void"] else "cast")
		me.begin_cast(w)
		await create_timer(float(res.release)).timeout
		await SpellFx.fly(m.fx_layer, me.position + me.hand_point(), to, w, false)
		Vfx.element(m.fx_layer, to, w, false)
		tv.play_hit(true)
		for k in 62:
			await process_frame
	quit()
