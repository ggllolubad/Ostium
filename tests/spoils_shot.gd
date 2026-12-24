extends SceneTree
## Pictures of the end of a fight on the floor of its room (scripts/spoils_view.gd), out of a real run:
##   godot --path . --script res://tests/spoils_shot.gd -- <out dir> <case> [case ...]      case: room[:what[:party[:ruler]]]     what: plain (cards, gear, rune), loot (nothing but things), elite, talent, four, ruler
## Saves <room>_<what>_0 (just fought), _fall1.._fall3 (the camera on its way), _a (it lies there), _hover, _b (the next hero), _c (everybody has chosen).
var m: Node
var out := ""
## SHOT_FEW=1: only the two that show a floor with everything on it, _a and _c
func snap(n: String) -> void:
	if OS.get_environment("SHOT_FEW") != "" and not (n.ends_with("_a") or n.ends_with("_c")):
		return
	await process_frame
	await process_frame
	root.get_texture().get_image().save_jpg(out.path_join(n + ".jpg"), 0.93)
	print("saved ", n)
func wait(s: float) -> void:
	await create_timer(s).timeout
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_spoils"
	var a := OS.get_cmdline_user_args()
	out = a[0]
	root.size = Vector2i(1600, 1000)
	if OS.get_environment("SHOT_SIZE") != "":
		var wh := OS.get_environment("SHOT_SIZE").split("x")
		root.size = Vector2i(int(wh[0]), int(wh[1]))
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	for c in a.slice(1):
		if not c.begins_with("--"):          # --all-floors is for the view itself
			await shoot(c)
	quit()
## The crypt's own way out of a fight (scripts/spoils_hall.gd).
func crypt(room: String) -> void:
	m.hub.visible = false
	m.run_ui.visible = false
	m.crypt = true
	m.party = ["bulwark", "hexweaver", "vessel"]
	m.crypt_pos = 0 if room == "crypt_stair" else 2
	m._build_crypt_fight()
	await wait(3.0)
	for e in m.s.enemies.duplicate():
		if m.unit_views.has(e.id):
			m.unit_views[e.id].queue_free()
			m.unit_views.erase(e.id)
	m.s.enemies = []
	m.s.outcome = "victory"
	m._spoils_steps(func(): print("the hall is done: ", m.spoils))
	await wait(3.0)
	await snap(room + "_crypt_a")
	var v = m.overlay
	if not v is SpoilsHall:
		print("no floor for ", room)
		return
	for k in 3:
		(v.page.get_children().filter(func(x): return x is UiCard)[0] as UiCard).reward_cb.call()
		await wait(1.0)
		if k == 0:
			await snap(room + "_crypt_next_a")
	m._clear_overlay()
	m.crypt = false
func shoot(c: String) -> void:
	var f := c.split(":")
	var room: String = f[0]
	var what: String = f[1] if f.size() > 1 else "plain"
	if what == "crypt":
		await crypt(room)
		return
	var tag := room + "_" + what + ("_" + f[3] if f.size() > 3 else "")
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	m.hub.visible = false
	var ui: RunUI = m.run_ui
	ui.visible = true
	ui.hub_world = "drowned"
	ui._begin_run()
	for k in 6:
		await process_frame
	seed(7)
	Run.r.seed = 4242
	var keys: Array = ["bulwark", "hexweaver", "vessel", "billman"] if what == "four" else ["bulwark", "hexweaver", "vessel"]
	if f.size() > 2 and f[2] != "":
		keys = Array(f[2].split(","))
	var names := ["Gunnhild", "Isaut of the Gate", "Bede", "Torvald of No House"]
	while Run.r.heroes.size() < keys.size():
		Run.r.heroes.append(Run.r.heroes[0].duplicate(true))
	Run.r.heroes.resize(keys.size())
	for i in keys.size():
		var h: Dictionary = Run.r.heroes[i]
		h.key = keys[i]
		h.name = names[i]
		h.deck = Data.HEROES[keys[i]].get("deck", []).duplicate()
		h.hp = Run.max_hp(h)
	var n: Dictionary = Run.node(Run.next_nodes()[0])
	Run.move_to(Run.next_nodes()[0])
	n = Run.node(Run.r.at)
	n.type = {"ruler": "boss", "elite": "elite", "four": "elite"}.get(what, "combat")
	n.tier = {"ruler": "boss", "elite": "elite", "four": "elite"}.get(what, "foe")
	for i in Data.ENCOUNTERS.size():
		if f.size() > 3 and not (Data.ENCOUNTERS[i].get("enemies", []) as Array).has(f[3]):
			continue
		if String(Data.ENCOUNTERS[i].get("room", "")) == room and (String(Data.ENCOUNTERS[i].tier) == String(n.tier) or not n.has("room")):
			n.room = i
			if String(Data.ENCOUNTERS[i].tier) == String(n.tier):
				break
	n.room_name = Data.ENCOUNTERS[n.room].name
	ui._fight(n)
	await wait(3.0)
	for k in 30:
		await process_frame
	# won: the foes are down, the company is worn
	var s: Dictionary = m.s
	for e in s.enemies.duplicate():
		if m.unit_views.has(e.id):
			m.unit_views[e.id].queue_free()
			m.unit_views.erase(e.id)
	s.enemies = []
	var worn := [[0.82, 20, false], [0.5, 70, true], [0.3, 104, false], [0.9, 5, false]]
	for i in s.heroes.size():
		s.heroes[i].hp = maxi(1, int(s.heroes[i].max_hp * worn[i][0]))
		s.heroes[i].stress = worn[i][1]
		s.heroes[i]["was_dd"] = worn[i][2]
	s.outcome = "victory"
	m.refresh_all()
	await wait(0.4)
	await snap(tag + "_0")
	Run.r.gold = 118
	Run.r.pending = []
	if what == "talent" or what == "ruler":
		Run.r.heroes[0].level = 4
		Run.r.heroes[0].levels_seen = 4
		Run.r.heroes[0].subclass = "ironwarden"
		Run.r.heroes[0].xp = int(Run.C.xp_levels[4]) - 2
	# what falls is luck: these pictures want to show it
	var sh: Dictionary = Run.shape()
	sh["gear_chance"] = 0.0 if what == "talent" else 1.0
	sh["rune_chance"] = 0.0 if what == "talent" else 1.0
	ui.after_fight(s)
	for k in 3:
		await wait(0.2)
		await snap(tag + "_fall%d" % (k + 1))
	await wait(0.5)
	await snap(tag + "_land")
	await wait(2.2)
	await snap(tag + "_a")
	var v: SpoilsView = ui.spoils
	if v == null:
		print("no floor for ", c)
		return
	var cs := ui.screen.get_children().filter(func(x): return x is UiCard)
	if cs.size() > 1:
		cs[1].notification(Control.NOTIFICATION_MOUSE_ENTER)
		cs[1].mouse_entered.emit()
		await wait(0.4)
		await snap(tag + "_hover")
		cs[1].notification(Control.NOTIFICATION_MOUSE_EXIT)
		cs[1].mouse_exited.emit()
		cs[1].reward_cb.call()
		await wait(0.9)
		await snap(tag + "_b")
	while ui.spoils != null and not Run.r.pending.is_empty() and ["card", "legendary", "talent"].has(String(Run.r.pending[0].kind)):
		var p: Dictionary = Run.r.pending[0]
		if p.kind == "talent":
			var b := ui.screen.get_children().filter(func(x): return x is Button)[0] as Button
			b.pressed.emit()
		else:
			(ui.screen.get_children().filter(func(x): return x is UiCard)[0] as UiCard).reward_cb.call()
		await wait(0.9)
		if ui.spoils != null and not Run.r.pending.is_empty() and Run.r.pending[0].kind == "talent":
			await snap(tag + "_talent")
	await wait(0.6)
	await snap(tag + "_c")
	if ui.spoils != null:
		await ui.spoils._press_on()
		await wait(0.3)
		await snap(tag + "_end")
