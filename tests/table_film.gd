extends SceneTree
# A keeper's table in the running game: stills of every state, or a film of coming in, working and leaving (scripts/table_view.gd).
# stills: xvfb-run -a -s "-screen 0 1920x1200x24" godot --path . --rendering-driver opengl3 --script res://tests/table_film.gd -- <outdir> stills [WxH]
# film:   the same with  --write-movie /tmp/x.avi --fixed-fps 60  before --script, and "film" for "stills"
var out := ""
var m
var hub: Hub

func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	out = a[0]
	DirAccess.make_dir_recursive_absolute(out)
	SaveIO.dir = "user://test_saves_film_%d" % OS.get_process_id()
	var sz := (a[2] if a.size() > 2 else "1920x1200").split("x")
	root.size = Vector2i(int(sz[0]), int(sz[1]))
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.meta_load()
	_seed()
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await fr(5)
	Tutor.quiet = true
	hub = m.hub
	if hub.title_ui != null:
		hub.title_ui.queue_free()
		hub.title_ui = null
	hub.enter()
	hub._set_pan(1.0) if hub.has_method("_set_pan") else null
	hub.show_room("smithy")
	await fr(20)
	if a.size() > 1 and a[1] == "film":
		await _film()
	else:
		await _stills()
	SaveIO.remove(Run.meta_path())
	print("PASS film")
	quit()

func _seed() -> void:
	var d: Dictionary = Run.meta
	d.tutor_off = true
	d.crypt_offered = true
	d.panels_seen = ["smithy"]
	d.ostia = 186
	d.armoury = []
	for id in ["w_templar_hammer", "a_hauberk", "t_kings_ring", "w_stormglass_blade", "a_thorned_mail", "t_grave_moss", "w_brass_alembic", "t_pearl_of_ysolde", "a_shroud", "w_witch_skull", "w_widowmaker", "a_saints_plate", "t_hangmans_knot", "w_drowned_sceptre"]:
		d.armoury.append({"id": id, "runes": []})
	d.armoury[4].temper = 1
	d.armoury[7].temper = 2      # the longest names there are
	d.armoury[8].temper = 2
	d.runes = ["r_iron", "r_blood", "r_blood", "r_wrath"]
	d.stock.runes = ["r_thorn", "r_eye", "r_ward"]
	while d.roster.size() < 4:
		var c: Dictionary = d.roster[0].duplicate(true)
		c.id = 900 + d.roster.size()
		d.roster.append(c)
	var keys := ["bulwark", "duelist", "elementalist", "alchemist"]
	var g := [["w_rusted_mace", "a_brigandine", "t_rosary", ""], ["w_notched_rapier", "", "t_eel_tooth", "t_salt_pouch"], ["w_ash_staff", "a_pilgrim_robes", "", ""], ["w_cracked_retort", "", "t_candle_stub", ""]]
	for i in 4:
		d.roster[i].key = keys[i]
		for j in 4:
			d.roster[i].gear[Run.SLOTS[j]] = {"id": g[i][j], "runes": []} if g[i][j] != "" else {}
	d.party = [d.roster[0].id, d.roster[1].id]
	Abbey.save()

func fr(n := 3) -> void:
	for i in n:
		await process_frame

func snap(name: String, n := 40) -> void:
	await fr(n)
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png("%s/%s.png" % [out, name])
	print("saved ", name)

func hold(p: Vector2, n := 10) -> void:      # the pointer goes there, over n frames
	var a := hand
	for i in n:
		hand = a.lerp(p, ease((i + 1.0) / n, -1.8))
		var e := InputEventMouseMotion.new()
		e.position = root.canvas_transform * hand * _k()
		e.global_position = e.position
		Input.parse_input_event(e)
		await process_frame
var hand := Vector2(800, 900):
	set(v):
		hand = v
		if arrow != null:
			arrow.position = v
var arrow: Polygon2D = null
func _pointer() -> void:      # a film has no pointer of its own
	var l := CanvasLayer.new()
	l.layer = 120
	root.add_child(l)
	arrow = Polygon2D.new()
	arrow.polygon = PackedVector2Array([Vector2(0, 0), Vector2(0, 25), Vector2(6, 19.5), Vector2(10.5, 29), Vector2(14.5, 27), Vector2(10, 18), Vector2(18, 17.5)])
	arrow.color = Color("f2ead6")
	var rim := Line2D.new()
	rim.points = arrow.polygon
	rim.closed = true
	rim.width = 2.0
	rim.default_color = Color("14100c")
	arrow.add_child(rim)
	arrow.position = hand
	l.add_child(arrow)

func _k() -> float:      # window px a stage px
	return root.size.y / root.get_visible_rect().size.y

func click() -> void:
	for d in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.pressed = d
		e.position = root.canvas_transform * hand * _k()
		e.global_position = e.position
		Input.parse_input_event(e)
		await fr(2)

func at(key: String, i := 0) -> Vector2:
	var l: Array = hub.panel.pieces.filter(func(p): return p.key == key)
	return (l[i].hit as Control).get_global_rect().get_center()

func open_now() -> void:
	hub.open_panel("smithy")
	await fr(5)
	while hub.panel.going != 0 or not hub.panel.visible:
		await process_frame

func _stills() -> void:
	await snap("01_room")
	hub.open_panel("smithy")
	await fr(4)
	for u in [0.25, 0.45, 0.6, 0.66, 0.8, 0.95]:
		hub.panel.going = 0
		hub.panel._at(u)
		await snap("02_way_%02d" % int(u * 100), 4)
	hub.panel._arrive()
	await snap("03_table")
	await hold(at("rack", 4))
	await snap("04_hover")
	await click()
	await hold(Vector2(800, 985))
	await snap("05_chosen")
	await hold(at("tool:temper"))
	await snap("06_tool")
	await click()
	await snap("07_paying", 14)
	await hold(Vector2(800, 985))
	await snap("08_paid", 80)
	hub.panel.sel = {"kind": "worn", "hero": int(Run.meta.roster[0].id), "slot": "armor"}
	hub.panel.refresh()
	await snap("09_worn", 40)
	hub.close_panel()
	await fr(70)
	await snap("10_room_after", 30)

func _film() -> void:
	await fr(50)
	_pointer()
	await hold(Vector2(770, 560), 26)
	await fr(14)
	await click()
	await fr(100)
	if hub.panel == null:
		print("FAIL the click did not reach the keeper")
		return
	await hold(at("rack", 1), 26)
	await fr(18)
	await hold(at("rack", 4), 18)
	await fr(22)
	await click()
	await fr(44)
	await hold(at("tool:temper"), 26)
	await fr(26)
	await click()
	await fr(95)
	await hold(at("stock:r_ward:0"), 34)
	await fr(20)
	await click()
	await fr(95)
	await hold(at("tool:give"), 30)
	await fr(16)
	await click()
	await fr(60)
	await hold(Vector2(800, 962), 24)
	await fr(16)
	await click()
	await fr(90)
