extends SceneTree
## Pictures of the camp (scripts/camp_view.gd), out of a real run:
##   godot --path . --script res://tests/camp_shot.gd -- <out dir> <case> [case ...] --camp
## case: world:state[:party[:n]]     state: field, way, tend, forge, rune, hone, honehover, honesure, strike, rest1 (the night half spent), lean1 (the eye on its way), poor
## party: bulwark,hexweaver/doomsayer,...   SHOT_SIZE=2560x1440 for another window   STAND=5 waits five seconds first (to film the fire: --write-movie)
var m: Node
var out := ""
func snap(n: String) -> void:
	await process_frame
	await process_frame
	root.get_texture().get_image().save_jpg(out.path_join(n + ".jpg"), 0.94)
	print("saved ", n)
func wait(s: float) -> void:
	await create_timer(s).timeout
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_camp_shot"
	var a := OS.get_cmdline_user_args()
	out = a[0]
	DirAccess.make_dir_recursive_absolute(out)
	root.size = Vector2i(1600, 1000)
	if OS.get_environment("SHOT_SIZE") != "":
		var wh := OS.get_environment("SHOT_SIZE").split("x")
		root.size = Vector2i(int(wh[0]), int(wh[1]))
	var film := a.size() > 2 and a[1] == "film"
	if a.size() > 2 and a[1] in ["stills", "film"]:        # art/process/render/film.sh: the window's shape comes as a word, the cases in CASES
		var w2 := String(a[2]).split("x")
		root.size = Vector2i(int(w2[0]), int(w2[1]))
		a = PackedStringArray([out]) + PackedStringArray(OS.get_environment("CASES").split(" "))
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	UiStyle.settings["camp_view"] = true
	if OS.get_environment("STILL") != "":
		UiStyle.settings["ui_effects"] = "subtle"
	if film:
		await play(String(a[1]))
		quit()
		return
	for c in a.slice(1):
		if not c.begins_with("--"):
			await shoot(c)
	quit()

## film.sh film: the fire burns, the eye leans over to the cards and back, the night is spent.
func play(c: String) -> void:
	var f := c.split(":")
	await set_up(f[0], f[2] if f.size() > 2 else "")
	Run.move_to(Run.next_nodes()[0])
	Run.node(Run.r.at).type = "camp"
	Run.r.resolving = Run.r.at
	m.run_ui.show_field_camp()
	await wait(4.5)
	press("Hone")
	await wait(2.2)
	press("Back to the fire")
	await wait(2.0)
	press("Rest")
	await wait(2.2)

func set_up(world: String, party: String) -> void:
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	m.hub.visible = false
	var ui: RunUI = m.run_ui
	ui.visible = true
	ui.hub_world = world
	ui._begin_run()
	for k in 6:
		await process_frame
	Run.r.world = world
	var ps: Array = Array((party if party != "" else "bulwark,hexweaver,vessel").split(","))
	var names := ["Gunnhild", "Isaut of the Gate", "Bede", "Thibault"]
	while Run.r.heroes.size() < ps.size():
		Run.r.heroes.append(Run.r.heroes[0].duplicate(true))
	Run.r.heroes.resize(ps.size())
	var w := {"bulwark": "w_templar_hammer", "hexweaver": "w_coffin_nail", "duelist": "w_notched_rapier"}
	for i in ps.size():
		var h: Dictionary = Run.r.heroes[i]
		h.key = String(ps[i]).get_slice("/", 0)
		h.subclass = String(ps[i]).get_slice("/", 1) if "/" in String(ps[i]) else ""
		h.name = names[i]
		h.deck = Data.HEROES[h.key].get("deck", []).duplicate()
		h.injuries = ["broken_ribs"] if i == 1 else (["broken_ribs", "festering"] if i == 0 and OS.get_environment("HURT") != "" else [])
		h.gear = {"weapon": {"id": w[h.key], "runes": []} if w.has(h.key) else {}, "armor": {"id": ["a_brigandine", "a_pilgrim_robes", "a_shroud", "a_oilskin"][i], "runes": []}, "trinket1": {"id": ["t_rosary", "t_tooth_charm", "t_grave_moss", "t_salt_pouch"][i], "runes": []}, "trinket2": {}}
		for s in h.gear:
			if not h.gear[s].is_empty() and int(Run.C.gear[h.gear[s].id].sockets) > 1:
				h.gear[s].runes = ["r_ward"]
		h.hp = int(Run.max_hp(h) * [0.83, 0.5, 0.3, 0.9][i])
		h.stress = [20, 70, 104, 45][i]
	Run.r.gold = 145
	Run.r.runes = ["r_wrath", "r_iron", "r_iron", "r_haste"]
	Run.r.supplies.food = 5
	Run.r.supplies["tools"] = 3
	Run.r.supplies.medicine = 2
	UiFeel.forget()

func press(t: String) -> void:
	for b in m.run_ui.screen.find_children("*", "Button", true, false):
		if String(b.text).begins_with(t) and not b.disabled:
			b.pressed.emit()
			return
	print("no button ", t)

## The same circle for the inventory (it is not built here: only the scene, the cloths and some gear): round the lantern in a fight room. world:lantern:party:n:room
func circle(world: String, tag: String, room: String) -> void:
	var c := CampScene.new()
	c.lift = 85.0
	m.run_ui.visible = false
	m.run_ui.add_sibling(c)
	c.pitch_lantern(room if room != "" else String(Data.WORLDS[world].rooms[2]))
	c.sit(Run.living())
	for i in Run.living().size():
		c.spread(i)
		var x := c.place_of(i).x
		var k := 0
		for s in Run.SLOTS:
			var it: Dictionary = Run.r.heroes[i].gear[s]
			if not it.is_empty():
				c.put(it.id, Vector2(x + [-78, 80, -82, 84][k], [524, 522, 654, 654][k]))
			k += 1
	c.put("satchel", Vector2(800, 580), false, 1.3)
	await wait(1.5)
	await snap(world + "_" + tag + "_" + c.room)
	c.queue_free()

func shoot(c: String) -> void:
	var f := c.split(":")
	var state: String = f[1] if f.size() > 1 else "field"
	var ui: RunUI = m.run_ui
	if ui.camp != null:
		ui.camp.leave()
	await set_up(f[0], f[2] if f.size() > 2 else "")
	if state.begins_with("lantern"):
		await circle(f[0], state, "" if f.size() < 5 else f[4])
		return
	var field := state in ["field", "poor", "hone", "honehover", "honesure", "rest1", "lean1"]
	var n: Dictionary = Run.node(Run.next_nodes()[0])
	Run.move_to(Run.next_nodes()[0])
	n = Run.node(Run.r.at)
	n.type = "camp" if field else "waypoint"
	Run.r.resolving = Run.r.at
	if state == "poor":
		Run.r.supplies.food = 1
		Run.r.supplies["tools"] = 0
	if field:
		ui.show_field_camp()
	else:
		ui.show_waypoint()
	await wait(float(OS.get_environment("STAND")) if OS.get_environment("STAND") != "" else 1.6)
	var tag := f[0] + "_" + state + ("_" + f[3] if f.size() > 3 else "")
	match state:
		"hone", "honehover", "honesure", "lean1":
			press("Hone")
			if state == "lean1":
				for k in 5:
					await wait(0.09)
					await snap(tag + "_%d" % k)
			await wait(2.0)
			if state == "honehover":
				var cv: UiCard = ui.screen.get_children().filter(func(x): return x is UiCard)[2]
				cv.mouse_entered.emit()
				await wait(0.5)
			elif state == "honesure":
				(ui.screen.get_children().filter(func(x): return x is UiCard)[2] as UiCard).reward_cb.call()
				await wait(1.0)
		"rest1":
			press("Rest")
			await wait(0.95)
		"tend":
			press("Tend")
			await wait(float(OS.get_environment("STAND")) if OS.get_environment("STAND") != "" else 1.6)
		"forge", "rune":
			press("The Forge")
			await wait(float(OS.get_environment("STAND")) if OS.get_environment("STAND") != "" else 1.6)
			if state == "rune":
				press("Rune of Iron")
				await wait(0.5)
		"strike":
			press("Strike a Card")
			await wait(2.2)
	await snap(tag)
