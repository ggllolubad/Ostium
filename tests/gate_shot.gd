extends SceneTree
# Pictures of co-op's screens as the player meets them (2026-12-26), with made-up companions and no server:
#   godot --path . --rendering-driver opengl3 --script res://tests/gate_shot.gd -- <outdir>        SHOT_SIZE=2560x1080 for another window
class FakeLobby extends RefCounted:
	var a := {}
	var open_slots := 2
	var max_members := 4
	var owner_product_user_id := "x"
	func get_attribute_value(k, d = null): return a.get(k, d)

class FakeLink extends EpicLink:
	func signed_in() -> bool: return true
	func sign_in(_n: String) -> String: return ""
	func figures() -> String: return "4821"
	func leave() -> void: pass
	func browse(_t: Array) -> Dictionary:
		await get_tree().process_frame
		return {"err": "", "mates": {"nell#0412": _lob("Nell#0412", "no", "no", "no", 2), "bram#2207": _lob("Bram#2207", "no", "yes", "no", 1), "sister agnes#7750": _lob("Sister Agnes#7750", "yes", "no", "no", 3), "gwen#5555": _lob("Gwen#5555", "no", "no", "no", 2, "old")},
			"open": [_lob("Hob the Lesser#5521", "yes", "no", "no", 3), _lob("Marrow#0093", "yes", "no", "no", 1), _lob("Tamsin#8840", "yes", "yes", "yes", 2), _lob("Father Gorse of Wick#6612", "yes", "no", "no", 0)]}
	func _lob(tag, op, below, shut, slots, build := "local"):
		var l := FakeLobby.new()
		l.a = {"shown": tag, "host": tag.split("#")[0], "open": op, "below": below, "shut": shut, "build": build, "built": "" if build == "local" else "2026-12-20T00:00:00Z"}
		l.open_slots = slots
		return l

var out := ""
var m

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_gateshot"
	out = OS.get_cmdline_user_args()[0]
	DirAccess.make_dir_recursive_absolute(out)
	root.size = Vector2i(1600, 1000)
	if OS.get_environment("SHOT_SIZE") != "":
		var wh := OS.get_environment("SHOT_SIZE").split("x")
		root.size = Vector2i(int(wh[0]), int(wh[1]))
	UiStyle.load_fonts()
	Tutor.quiet = true
	EpicLink.test_there = OS.get_environment("NO_EPIC") == ""
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	if EpicLink.test_there:
		var l := FakeLink.new()
		m.coop.add_child(l)
		m.coop.link = l
	UiStyle.settings["coop_name"] = "Cole"
	UiStyle.settings["coop_friend"] = ""
	UiStyle.settings["coop_open"] = false
	UiStyle.settings["coop_companions"] = ["Nell#0412", "Odo#9913", "Bram#2207", "Sister Agnes#7750", "Gwen#5555", "Wat#3086", "Ysolde#1174"].map(func(t): return {"tag": t})
	var hub: Hub = m.hub
	if hub.title_ui == null:
		hub.show_title()
	await create_timer(3.0).timeout
	await _shot("title")
	var g := CoopGate.open(m)
	for i in 4:
		await create_timer(0.7).timeout
		await _shot("way_%d" % i)
	await create_timer(1.5).timeout
	await _shot("gate")
	g._choose(true)
	g.page[0] = 1
	g._list()
	g._on_status("You have knocked. Waiting for Nell to let you in...")
	await create_timer(0.8).timeout
	await _shot("gate_open_page2")
	g._choose(false)
	g.page[0] = 0
	g._list()
	# someone who has never played with anyone; and Epic out of reach
	var mates: Array = UiStyle.settings["coop_companions"]
	UiStyle.settings["coop_companions"] = []
	var found: Dictionary = g._found
	g._found = {"err": "", "mates": {}, "open": []}
	g.name_e.text = ""
	g._show_tag()
	g._list()
	g._say("Write your name first: companions find you by it.")
	await create_timer(0.8).timeout
	await _shot("gate_first_time")
	g._found = {}
	UiStyle.settings["coop_companions"] = mates
	g._list()
	g._say("Epic's servers cannot be reached. Press again to open by address, for one network or a VPN.")
	await create_timer(0.8).timeout
	await _shot("gate_no_answer")
	g._found = found
	g.name_e.text = "Cole"
	g._show_tag()
	g._list()
	g._say("")
	var hr := HostRules.open(g, m.coop, false, g._choose)
	g.aside(0.8)
	hr.position.x = 2400.0 * 0.8
	hr.set_process(false)
	await _shot("rules_sliding")
	await create_timer(1.2).timeout
	await _shot("rules")
	hr._close()
	await create_timer(1.0).timeout
	# in: stepped by hand, so that a slow machine shows the same frames
	m.coop.host("Cole")
	m.coop.online = true
	m.coop.my_tag = "Cole#4821"
	m.coop.rules = Coop.rules_for(false)
	m.coop.players.append_array([{"peer": 2, "slot": 2, "name": "Nell"}, {"peer": 3, "slot": 3, "name": "Brother Odo of Wick"}])
	m.coop.places = {1: "the church", 2: "the Smithy", 3: "the garth"}
	var party: Array = Abbey.party_heroes()
	if party.size() > 1:
		m.coop.owners[Coop.tag_of(party[1])] = 2
	if party.size() > 2:
		m.coop.owners[Coop.tag_of(party[2])] = 3
	hub.title_ui.visible = false
	hub.hud.visible = false
	CoopGate._far(hub)
	g._say("Nell opens the gate.")
	g.bar.position.x -= 250.0
	await _shot("in_0_bar")
	g.bar.position.x -= 250.0
	g.notice.visible = false
	for k in [0.25, 0.6, 1.0]:
		g._swing(k)
		await _shot("in_1_leaves_%d" % int(k * 100))
	for k in [0.2, 0.4, 0.55, 0.7, 0.85]:
		g._step(k)
		await _shot("in_2_walk_%d" % int(k * 100))
	hub.title_ui.queue_free()
	hub.title_ui = null
	g.queue_free()
	CoopGate._near(hub)
	await create_timer(2.5).timeout
	await _shot("yard_sign")
	# the sign lags as the view turns, and swings on after
	var top: CoopHang = hub.presence.get_meta("swing")
	var said := []
	for i in 90:
		if i < 40:
			hub.ring.set_heading(hub.ring.heading + 0.016)
		await process_frame
		said.append(snappedf(top.a, 0.001))
		if i == 38:
			await _shot("sway_turning")
	print("sway ", said)
	hub.ring.set_heading(0.0)
	await create_timer(1.5).timeout
	m.coop_knock({"peer": 7, "name": "Bram", "tag": "Bram#2207"})
	await create_timer(1.2).timeout
	await _shot("yard_knock")
	# the board opened after the knock: the plank is still the one that is pressed
	hr = HostRules.open(m, m.coop, false)
	await create_timer(1.0).timeout
	var tag: Control = m._gate_slips[7].find_children("*", "Button", true, false)[0]
	root.warp_mouse(tag.get_global_rect().get_center())
	var mv := InputEventMouseMotion.new()
	mv.position = tag.get_global_transform_with_canvas() * (tag.size / 2.0)
	root.push_input(mv)
	await process_frame
	print("sway over the knock's tag lies: ", root.gui_get_hovered_control() == tag)
	hr.queue_free()
	m._gate_slip_away(7)
	var esc := InputEventKey.new()
	esc.keycode = KEY_ESCAPE
	esc.pressed = true
	Input.parse_input_event(esc)
	await create_timer(0.8).timeout
	await _shot("yard_settings")
	print("sway esc: settings open ", is_instance_valid(m.settings_sheet), ", company together ", m.coop.session())
	var up := esc.duplicate()
	up.pressed = false
	Input.parse_input_event(up)
	await create_timer(0.2).timeout
	Input.parse_input_event(esc)
	await create_timer(0.4).timeout
	print("sway esc again: settings open ", is_instance_valid(m.settings_sheet), ", company together ", m.coop.session())
	hr = HostRules.open(m, m.coop, false)
	await create_timer(1.2).timeout
	await _shot("rules_live")
	Input.parse_input_event(up)
	await process_frame
	Input.parse_input_event(esc)
	await create_timer(1.2).timeout
	print("sway esc on the rules: board open ", is_instance_valid(hr), ", settings open ", is_instance_valid(m.settings_sheet), ", company together ", m.coop.session())
	for h in party:      # every hero with the one of the long name
		m.coop.owners[Coop.tag_of(h)] = 3
	hub._presence()
	await create_timer(0.3).timeout
	await _shot("yard_sign_long")
	m.coop.players.append({"peer": 4, "slot": 4, "name": "Agnes"})
	hub._presence()
	await create_timer(0.3).timeout
	await _shot("yard_sign_4")
	m.coop.is_host = false
	m.coop.my_slot = 2
	m.coop.players.resize(2)
	hub._presence()
	await create_timer(0.3).timeout
	await _shot("yard_sign_guest")
	quit()

func _shot(n: String) -> void:
	await process_frame
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png("%s/%s.png" % [out, n])
