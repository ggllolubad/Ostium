extends SceneTree
## Every tip over the screen it belongs to, step by step (2026-12-30): the other shot tools turn the tips off, so this is
## where to look after a screen has changed. It does not play the crypt (tests/tips_test.gd with SHOTS=<folder> does).
##   godot --path . --rendering-driver opengl3 --script res://tests/tips_shot.gd -- <out dir> [tip or group ...]
## groups: abbey descent fight callings spoils crypt (all when none is named)
var m
var out := ""
var want := []

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_tips_shot"
	var a := OS.get_cmdline_user_args()
	out = a[0]
	want = Array(a.slice(1))
	DirAccess.make_dir_recursive_absolute(out)
	root.size = Vector2i(1600, 1000)
	UiStyle.load_fonts()
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.meta = {}
	Run.meta_load()
	Run.meta.welcomed = true
	Run.meta.crypt_offered = true
	Run.meta.ostia = 340
	Abbey.recruit(0)
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	for g in [["abbey", _abbey], ["descent", _descent], ["spoils", _spoils], ["fight", _fight], ["callings", _callings], ["crypt", _crypt]]:
		if want.is_empty() or want.has(g[0]) or want.any(func(w): return _group(w) == g[0]):
			await (g[1] as Callable).call()
	SaveIO.remove(Run.meta_path())
	print("PASS tips_shot")
	quit()

func _group(id: String) -> String:
	if id.begins_with("room_") or id in ["abbey_garth", "company"]:
		return "abbey"
	if id.begins_with("calling_"):
		return "callings"
	if id.begins_with("combat_"):
		return "fight"
	return "spoils" if id in ["rewards", "talents", "path"] else "descent"

func on(id: String) -> bool:
	return want.is_empty() or want.has(id) or want.has(_group(id))

func snap(n: String, secs := 0.7) -> void:
	await create_timer(secs).timeout
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_jpg("%s/%s.jpg" % [out, n], 0.92)
	print("saved ", n)

## Every step of a tip, from whatever stands on the screen now. The game may have offered it itself: it starts again.
func steps(id: String, ctx := {}, first := 0, secs := 0.7) -> void:
	Tutor.shelve()
	Tutor.inst._start(id, ctx)
	for i in Tutor.lesson_of(id).steps.size():
		if i >= first:
			await snap("%s_%d" % [id, i + 1], secs)
			found(id, i)
		if i < Tutor.lesson_of(id).steps.size() - 1:
			Tutor.inst._advance()
	Tutor.shelve()

func found(id: String, i: int) -> void:
	var st: Dictionary = Tutor.lesson_of(id).steps[i]
	if st.has("target") and Tutor.inst._target().size == Vector2.ZERO:
		print("FAIL %s step %d points at %s, which is not on the screen" % [id, i + 1, st.target])

func _yard() -> void:
	m.run_ui.visible = false
	m.hub.visible = true
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub._set_pan(0.0)
	m.hub.hud.visible = true
	m.hub.input_on = true

func _abbey() -> void:
	_yard()
	m.hub.show_garth()
	if on("abbey_garth"):
		await steps("abbey_garth", {}, 0, 1.5)
	for shop in ["guesthouse", "smithy", "almonry", "infirmarium", "cellarium", "sacristy", "scriptorium", "chapter"]:
		var id := "room_" + String(shop)
		if not on(id):
			continue
		m.hub.show_room(shop)
		Tutor.shelve()
		Tutor.inst._start(id, {})
		await snap(id + "_1", 1.2)
		m.hub.open_panel(shop)          # moves the tip on by itself
		await snap(id + "_2", 3.6)
		found(id, 1)
		Tutor.shelve()
		m.hub.panel.queue_free()
		m.hub.panel = null
		await process_frame
	if on("company"):
		m.hub.show_garth()
		m.hub.open_panel("company")
		await steps("company", {}, 0, 1.2)
		m.hub.panel.queue_free()
		m.hub.panel = null

func _down() -> void:
	m.hub.visible = false
	var ui = m.run_ui
	ui.visible = true
	ui.hub_world = "drowned"
	ui.hub_commission = Data.COMMISSIONS.get("drowned", [{"ruler": ""}])[0].ruler
	ui._begin_run()
	await create_timer(1.0).timeout
	Tutor.shelve()
	Run.r.gold = 240
	Run.r.supplies.tools = 2
	Run.r.heroes[0].hp = int(Run.max_hp(Run.r.heroes[0]) * 0.6)

func _descent() -> void:
	m.hub.visible = false
	var ui = m.run_ui
	ui.visible = true
	if on("church"):
		ui.show_hub()
		await steps("church", {}, 0, 1.6)
	if on("prepare"):
		ui.hub_world = "drowned"
		ui.show_prepare()
		await steps("prepare", {}, 0, 1.6)
	await _down()
	var n: Dictionary = Run.node(Run.next_nodes()[0])
	for t in [["map", func(): ui.show_map()], ["event", func(): ui.show_event(n)], ["merchant", func(): ui.show_merchant()], ["shrine", func(): ui.show_shrine()],
			["cache", func(): ui.show_cache(n)], ["camp", func(): ui.show_field_camp()], ["waypoint", func(): ui.show_waypoint()]]:
		if on(t[0]):
			(t[1] as Callable).call()
			if t[0] == "merchant" and ui.stall != null:   # he is met first: his tip comes at his table
				await create_timer(1.0).timeout
				ui.stall.sit_down(true)
				await create_timer(1.0).timeout
			await steps(t[0], {}, 0, 2.2)

func _spoils() -> void:
	if not (on("rewards") or on("talents") or on("path")):
		return
	await _down()
	var ui = m.run_ui
	for t in [["rewards", {"kind": "card", "hero": 0}], ["talents", {"kind": "talent", "hero": 0, "level": 2}], ["path", {"kind": "subclass", "hero": 0, "level": 4}]]:
		if not on(t[0]):
			continue
		var at := ""
		for id in Run.r.map.nodes:
			if Run.r.map.nodes[id].type == "combat":
				at = id
				break
		Run.r.at = at
		Run.r.pending = [t[1], {"kind": "card", "hero": 1}, {"kind": "gear"}]
		SpoilsView.open(ui, {"won": true, "gold": 24, "xp": 18}, Run.node(at))
		await steps(t[0], {"hero": String(Run.r.heroes[0].name)}, 0, 2.4)
		if ui.spoils != null:
			ui.spoils.leave()
	Run.r.pending = []

## A crypt fight as it is won: no sheet between the fight and the cards on the floor.
func _crypt() -> void:
	m.hub.visible = false
	m.run_ui.visible = false
	m.start_crypt()
	while m.s.is_empty() or m.entering_fight:
		await process_frame
	await create_timer(2.5).timeout
	Tutor.shelve()
	m.s.outcome = "victory"
	Tutor.done_list().erase("rewards")
	m._show_result()
	for i in 6:
		await snap("crypt_won_%d" % i, 0.25)
	await snap("crypt_won_tip", 2.0)
	Tutor.inst._finish(false)
	await snap("crypt_won_cards", 1.0)
	m._clear_overlay()
	m.crypt = false

func _begin(keys: Array, belt := []) -> void:
	m.hub.visible = false
	m.run_ui.visible = false
	m.party = keys
	m._start_encounter(3)
	await create_timer(2.5).timeout
	Tutor.shelve()
	if not belt.is_empty():
		m.s.belt = belt
	m.refresh_all()
	await create_timer(0.4).timeout

func _fight() -> void:
	await _begin(["bulwark", "duelist", "elementalist"], ["fl_heal", "fl_fire"])
	var hero: Dictionary = m.s.heroes[0]
	var foe: Dictionary = m.s.enemies[0]
	var cid := ""
	for c in hero.hand:
		if Data.CARDS[c].target == "enemy":
			cid = c
	if cid == "":
		cid = hero.hand[0]
	foe.elements.fire = 3
	foe.block = 6
	hero.stress = 60
	m.refresh_all()
	var ctx := {"hero": hero.name, "hero_id": hero.id, "foe": foe.name, "foe_id": foe.id, "card": Data.CARDS[cid].name, "card_id": cid, "elem": "Fire", "elem2": "Frost"}
	for id in Tutor.data().order:
		if String(id).begins_with("combat_") and on(id):
			await steps(id, ctx)

func _callings() -> void:
	for keys in [["bulwark", "duelist", "elementalist"], ["billman", "alchemist", "oracle"], ["vessel", "hexweaver", "pursuivant"]]:
		if not keys.any(func(k): return on("calling_" + k)):
			continue
		await _begin(keys)
		for h in m.s.heroes:
			if on("calling_" + String(h.key)):
				await steps("calling_" + String(h.key), {"hero": h.name, "hero_id": h.id})
