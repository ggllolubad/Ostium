extends SceneTree
## Two trials to judge by their timing (Cole, 2026-12-30): a card struck (a knife comes down, pins it to the mat, and it burns away) and a card made better (a hammer falls on it and it is the better card).
## They run over the camp's own Strike and Hone pages. The things: art/abbey_mock/ink3/menus_things.py.
##   xvfb-run godot --path . --fixed-fps 30 --script res://tests/strike_clip.gd -- <folder of things> <out> knife hammer
var m: Node
var src := ""
var out := ""
var T := {}
var n := 0
var clip := ""
var rolling := false
var mid := Vector3(0, 0.012, 2.87)
var cam: TableSet.Cam
var fx: Node2D
var left: Array = []           # the further copies of a struck card, seen again when the knife is out

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_strike_clip"
	var a := OS.get_cmdline_user_args()
	src = a[0]
	out = a[1]
	T = JSON.parse_string(FileAccess.get_file_as_string(src.path_join("things.json")))
	root.size = Vector2i(1600, 1000)
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	UiStyle.settings["camp_view"] = true
	RenderingServer.frame_post_draw.connect(_shoot)
	for c in Array(a.slice(2)).filter(func(x): return not x.begins_with("--")):
		await play(c)
	quit()

func _shoot() -> void:
	if rolling:
		root.get_texture().get_image().save_jpg("%s/%s_%04d.jpg" % [out, clip, n], 0.93)
		n += 1

func wait(s: float) -> void:
	await create_timer(s).timeout

func press(t: String) -> void:
	for b in m.run_ui.screen.find_children("*", "Button", true, false):
		if String(b.text).begins_with(t) and not b.disabled:
			b.pressed.emit()
			return
	print("no button ", t)

func sprite(id: String, sh := false) -> Sprite2D:
	var s := Sprite2D.new()
	var im := Image.load_from_file(src.path_join(id + ("_s.png" if sh else ".png")))
	im.generate_mipmaps()
	var d: Dictionary = T[id]
	SpoilsThing._sprite(s, ImageTexture.create_from_image(im), d.so if sh else d.o, d.sw if sh else d.w)
	if sh:
		var mt := ShaderMaterial.new()
		mt.shader = CampThing.SHADE
		s.material = mt
	return s

func holder(id: String) -> Node2D:
	var h := Node2D.new()
	h.set_meta("shade", Node2D.new())
	h.get_meta("shade").add_child(sprite(id, true))
	fx.add_child(h.get_meta("shade"))
	h.add_child(sprite(id))
	fx.add_child(h)
	return h

## A thing `p` metres from where it rests, as the eye sees it.
func at(h: Node2D, d: Vector3) -> void:
	h.position = cam.see(mid + d)
	var s := cam.scale_at(mid + d) / cam.scale_at(mid)
	h.scale = Vector2(s, s)
	var g: Node2D = h.get_meta("shade")
	g.position = cam.see(mid + Vector3(d.x, 0, d.z) + Vector3(0.45, 0, -0.55) * maxf(d.y, 0.0))
	g.modulate.a = 1.0 / (1.0 + maxf(d.y, 0.0) * 5.0)

func glow(p: Vector2, d: float, c: Color) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = load("res://assets/art/ui/shop/light.png")
	var mt := CanvasItemMaterial.new()
	mt.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	s.material = mt
	s.position = p
	s.scale = Vector2.ONE * d / s.texture.get_width()
	s.modulate = c
	fx.add_child(s)
	return s

func bits(p: Vector2, amount: int, life: float, v: Vector2, grav: Vector2, sizes: Vector2, cols: Array, spread := 180.0, box := Vector2.ZERO, once := true) -> CPUParticles2D:
	var q := CPUParticles2D.new()
	q.position = p
	q.amount = amount
	q.lifetime = life
	q.one_shot = once
	q.explosiveness = 0.96 if once else 0.0
	q.spread = spread
	q.direction = Vector2(0, -1)
	q.gravity = grav
	q.initial_velocity_min = v.x
	q.initial_velocity_max = v.y
	q.damping_min = 40.0
	q.damping_max = 120.0
	q.texture = Vfx.DOT
	q.scale_amount_min = sizes.x / Vfx.DOT.get_width()
	q.scale_amount_max = sizes.y / Vfx.DOT.get_width()
	if box != Vector2.ZERO:
		q.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
		q.emission_rect_extents = box
	var g := Gradient.new()
	g.set_color(0, cols[0])
	g.set_color(1, cols[-1])
	for i in range(1, cols.size() - 1):
		g.add_point(float(i) / (cols.size() - 1), cols[i])
	q.color_ramp = g
	fx.add_child(q)
	return q

## A tongue of flame as the game draws them: a dark line, orange, a yellow heart.
var _tongue: Texture2D
func tongue() -> Texture2D:
	if _tongue == null:
		var im := Image.create(48, 96, false, Image.FORMAT_RGBA8)
		for y in 96:
			for x in 48:
				var v := (y + 0.5) / 96.0
				var w := 0.46 * pow(sin(PI * pow(v, 1.7)), 0.85) * (1.0 if v < 0.98 else 0.0)
				var d := w - absf((x + 0.5) / 48.0 - 0.5 - 0.10 * sin(v * 5.0 + 0.6) * (1.0 - v))
				var c := Color(0.16, 0.04, 0.02).lerp(Color(1.0, 0.44, 0.08), smoothstep(0.045, 0.075, d)).lerp(Color(1.0, 0.84, 0.36), smoothstep(0.17, 0.21, d) * smoothstep(0.30, 0.5, v))
				c.a = smoothstep(0.0, 0.03, d)
				im.set_pixel(x, y, c)
		im.generate_mipmaps()
		_tongue = ImageTexture.create_from_image(im)
	return _tongue

func streak() -> Texture2D:
	var im := Image.create(8, 64, false, Image.FORMAT_RGBA8)
	for y in 64:
		for x in 8:
			im.set_pixel(x, y, Color(1, 1, 1, pow(sin(PI * (y + 0.5) / 64.0), 0.7) * smoothstep(0.5, 0.1, absf((x + 0.5) / 8.0 - 0.5))))
	return ImageTexture.create_from_image(im)

func shake(k: float) -> void:
	var c: Control = m.run_ui.camp
	var tw := c.create_tween()
	for v in [Vector2(-0.4, 1.0), Vector2(0.5, -0.6), Vector2(-0.3, 0.35), Vector2(0.15, -0.15), Vector2.ZERO]:
		tw.tween_property(m.run_ui, "position", v * k, 0.034)

func play(what: String) -> void:
	clip = what
	n = 0
	var ui: RunUI = m.run_ui
	if ui.camp != null:
		ui.camp.leave()
	var s = load("res://tests/camp_shot.gd")
	await _begin("drowned")
	Run.move_to(Run.next_nodes()[0])
	var nd: Dictionary = Run.node(Run.r.at)
	nd.type = "camp" if what == "hammer" else "waypoint"
	Run.r.resolving = Run.r.at
	if what == "hammer":
		ui.show_field_camp()
	else:
		ui.show_waypoint()
	await wait(1.6)
	press("Hone" if what == "hammer" else "Strike a Card")
	await wait(2.4)
	var v: CampView = ui.camp
	cam = v.near
	fx = Node2D.new()
	fx.z_index = 40
	v.above.add_child(fx)
	var cvs := ui.screen.get_children().filter(func(x): return x is UiCard)
	var k := 1 if what == "hammer" else 2
	var c: CardLie = v.cards[k]
	rolling = true
	cvs[k].mouse_entered.emit()
	await wait(0.7)
	# pressed: the others fall into the dark, this one comes to the middle of the mat
	cvs[k].mouse_exited.emit()
	for q in cvs:
		q.queue_free()
	for q in v.cards:
		if q != c:
			q.create_tween().tween_property(q, "modulate", Color(0.34, 0.33, 0.33), 0.25)
	# one of several: the others stay where they lay
	for l in ui.screen.find_children("*", "Label", true, false):
		if String(l.text) == "×3" and what == "knife" and absf(l.global_position.x + 30 - v.near.see(c._p.at).x) < 130.0:
			l.text = "×2"
			l.modulate.a = 0.0
			left.append(l)
			var rest := CardLie.new()
			v.above.add_child(rest)
			rest.lay(m, c.card_id, {"cam": cam, "at": c._p.at, "yaw": 0.02, "w": c._w, "light": c._p.light, "seed": 5, "wear": 0.7})
			rest.modulate = Color(0.34, 0.33, 0.33, 0.0)
			left.append(rest)
	c.z_index = 8
	c.go(mid, -0.03, 0.36, 0.32)
	await (call("_" + what, c))
	await wait(0.5)
	rolling = false
	print("clip ", what, " ", n)

func _knife(c: CardLie) -> void:
	await wait(0.34)
	var wound := cam.see(mid)
	var h := holder("knife_up")
	var way := Vector3(0.36, 0.77, 0.56).normalized()
	at(h, way * 1.1)
	var ghosts: Array = []
	for i in 2:
		var g := sprite("knife_up")
		g.modulate = Color(1, 1, 1, 0.0)
		h.add_child(g)
		g.position += Vector2(22, -34) * (i + 1)
		ghosts.append(g)
	h.modulate.a = 0.0
	var tw := h.create_tween()
	tw.tween_property(h, "modulate:a", 1.0, 0.10)
	tw.parallel().tween_method(func(t: float): at(h, way * lerpf(0.62, 0.72, t)), 0.0, 1.0, 0.30).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)
	tw.tween_callback(func(): ghosts[0].modulate.a = 0.35; ghosts[1].modulate.a = 0.15)
	tw.tween_method(func(t: float): at(h, way * lerpf(0.72, 0.0, t)), 0.0, 1.0, 0.10).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	await tw.finished
	h.get_meta("shade").queue_free()
	h.queue_free()
	# it stands in the card, and in the mat under it
	var lips: Array = []
	var slit := Sprite2D.new()
	slit.texture = load("res://assets/art/ui/shop/light.png")
	slit.position = wound
	slit.scale = Vector2(74, 34) / slit.texture.get_size()
	slit.modulate = Color(0.03, 0.02, 0.02, 0.95)
	fx.add_child(slit)
	for s in [-1.0, 1.0]:                       # the card's torn lips round the blade
		var lip := Polygon2D.new()
		lip.polygon = PackedVector2Array([Vector2(-20, 3), Vector2(-7, -8 * s - 3), Vector2(4, -13 * s), Vector2(11, -6 * s), Vector2(22, -2)])
		lip.position = wound
		lip.rotation = -0.35
		lip.color = Color(0.93, 0.86, 0.70) if s > 0 else Color(0.62, 0.54, 0.40)
		var ln := Line2D.new()
		ln.points = lip.polygon
		ln.width = 1.6
		ln.default_color = Color(0.10, 0.06, 0.04)
		lip.add_child(ln)
		fx.add_child(lip)
		lips.append(lip)
	h = holder("knife")
	at(h, Vector3.ZERO)
	shake(9.0)
	bits(wound, 16, 0.5, Vector2(60, 220), Vector2(0, 260), Vector2(5, 14), [Color(0.82, 0.74, 0.58, 1), Color(0.62, 0.54, 0.40, 0)])
	var q := h.create_tween()
	for r in [0.055, -0.040, 0.024, -0.012, 0.0]:
		q.tween_property(h, "rotation", r, 0.045)
	var hp := c.create_tween()
	hp.tween_method(func(x: float): c.hop = x; c._build(), 0.018, 0.0, 0.10)
	await wait(0.42)
	# and the fire goes out from the wound
	var lt := glow(wound, 620.0, Color(1.0, 0.52, 0.18, 0.0))
	lt.create_tween().tween_property(lt, "modulate:a", 0.55, 0.35)
	var fire := bits(wound, 84, 0.15, Vector2(0, 30), Vector2(0, -60), Vector2(10, 24), [Color(1, 1, 1, 1), Color(1, 1, 1, 1), Color(1, 0.8, 0.7, 0.0)], 20.0, Vector2(6, 4), false)
	fire.texture = tongue()
	fire.scale_amount_min = 0.34
	fire.scale_amount_max = 0.86
	var ks := Curve.new()
	for kp in [[0.0, 0.3], [0.3, 1.0], [1.0, 0.25]]:
		ks.add_point(Vector2(kp[0], kp[1]))
	fire.scale_amount_curve = ks
	fire.angle_min = -20.0
	fire.angle_max = 20.0
	fire.z_index = -1
	var ash := bits(wound, 46, 1.3, Vector2(20, 130), Vector2(14, -150), Vector2(3, 8), [Color(1.0, 0.62, 0.22, 1), Color(0.9, 0.25, 0.05, 1), Color(0.07, 0.05, 0.05, 0.9), Color(0.05, 0.04, 0.04, 0)], 60.0, Vector2(20, 20), false)
	for l in lips:
		l.create_tween().tween_property(l, "modulate", Color(0.1, 0.05, 0.03, 0.0), 0.16).set_delay(0.06)
	var mt: ShaderMaterial = c._face.material
	mt.set_shader_parameter("wound", Vector2(0.5, 0.5))
	for pt in [fire, ash]:
		pt.emission_shape = CPUParticles2D.EMISSION_SHAPE_POINTS
		pt.emission_points = PackedVector2Array([Vector2.ZERO])
	var b := c.create_tween()
	b.tween_method(func(x: float):
		mt.set_shader_parameter("burn", x)
		var P := PackedVector2Array()
		for i in 48:
			var an := TAU * i / 48.0
			var e := Vector2(cos(an), sin(an)) * (x * 545.0 + 8.0)
			if absf(e.x) < 156.0 and absf(e.y) < 196.0:
				P.append(e)
		fire.emitting = x < 0.33
		if P.size() > 0:
			fire.emission_points = P
			ash.emission_points = P
		c._edge.modulate.a = 1.0
		(c._edge.material as ShaderMaterial).set_shader_parameter("tint", Vector3.ONE * lerpf(1.0, 0.1, smoothstep(0.25, 0.6, x)))
		c._edge.visible = x < 0.40
		(c._shadow.material as ShaderMaterial).set_shader_parameter("burn", x), 0.0, 1.0, 1.05).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN)
	await wait(0.85)
	fire.emitting = false
	ash.emitting = false
	lt.create_tween().tween_property(lt, "modulate:a", 0.0, 0.5)
	await wait(0.38)
	c.visible = false
	for q2 in left:
		q2.create_tween().tween_property(q2, "modulate:a", 1.0, 0.22).set_delay(0.16)
	var up := h.create_tween()
	up.tween_method(func(t: float): at(h, way * t * 0.5), 0.0, 1.0, 0.24).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	up.parallel().tween_property(h, "modulate:a", 0.0, 0.10).set_delay(0.16)
	up.parallel().tween_property(h.get_meta("shade"), "modulate:a", 0.0, 0.2)
	up.parallel().tween_property(slit, "modulate:a", 0.0, 0.3)
	await wait(0.6)

func _hammer(c: CardLie) -> void:
	await wait(0.34)
	var hit := cam.see(mid)
	var H := {}
	for a in [72, 54, 36, 20, 8, 0]:
		H[a] = holder("hammer_%d" % a)
		at(H[a], Vector3.ZERO)
		H[a].visible = false
		H[a].get_meta("shade").visible = false
	var show := func(a: int):
		for q in H:
			H[q].visible = q == a
			H[q].get_meta("shade").visible = q == a
			H[q].get_meta("shade").modulate.a = 1.0 / (1.0 + q * 0.03)
	# the better card waits under the blow
	var better := CardLie.new()
	c.get_parent().add_child(better)
	better.lay(m, String(c.card_id).trim_suffix("+") + "+", {"cam": cam, "at": mid, "yaw": -0.03, "w": 0.36, "light": c._p.light, "seed": int(c._p.seed), "wear": 0.7})
	better.z_index = 8
	better.visible = false
	# it is swung up from beyond the edge, hangs a moment, and falls
	show.call(54)
	var home: Vector2 = H[54].position
	for q in 6:
		H[54].position = home + Vector2(760, 420) * pow(1.0 - (q + 1) / 6.0, 1.6)
		H[54].get_meta("shade").visible = q > 3
		await process_frame
	show.call(72)
	await wait(0.20)
	for a in [54, 36, 20, 8]:
		show.call(a)
		await process_frame
	show.call(0)
	c.visible = false
	better.visible = true
	shake(15.0)
	var fl := glow(hit, 1100.0, Color(1.0, 0.74, 0.40, 0.55))
	fl.create_tween().tween_property(fl, "modulate:a", 0.0, 0.55).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	var add_m := CanvasItemMaterial.new()
	add_m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	var sp := bits(hit, 90, 0.75, Vector2(260, 860), Vector2(0, 900), Vector2(5, 15), [Color(1.0, 0.95, 0.75, 1), Color(1.0, 0.66, 0.22, 1), Color(0.8, 0.2, 0.03, 0)])
	sp.material = add_m
	sp.texture = streak()
	sp.particle_flag_align_y = true
	fx.move_child(sp, 0)
	sp.scale_amount_min = 0.35
	sp.scale_amount_max = 1.0
	bits(hit, 26, 0.7, Vector2(80, 300), Vector2(0, -30), Vector2(60, 170), [Color(0.50, 0.42, 0.33, 0.30), Color(0.40, 0.33, 0.27, 0.0)], 180.0, Vector2(80, 40))
	var mt: ShaderMaterial = better._face.material
	better.create_tween().tween_method(func(x: float): mt.set_shader_parameter("tint", Vector3(1, 1, 1).lerp(Vector3(1.55, 1.08, 0.62), x)), 1.0, 0.0, 0.95).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	better.create_tween().tween_method(func(x: float): better.hop = x; better._build(), 0.035, 0.0, 0.16).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	await wait(0.13)
	for a in [8, 20, 36, 54]:
		show.call(a)
		await wait(0.045)
	H[54].get_meta("shade").visible = false
	H[54].create_tween().tween_property(H[54], "position", home + Vector2(820, 480), 0.20).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	await wait(0.35)
	better.raise(Rect2(800 - UiCard.W * 1.1, 215, UiCard.W * 2.2, UiCard.H * 2.2), 0.24)
	await wait(1.1)

func _begin(world: String) -> void:
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	m.hub.visible = false
	var ui: RunUI = m.run_ui
	ui.visible = true
	ui.hub_world = world
	ui._begin_run()
	for k in 6:
		await process_frame
	Run.r.gold = 145
	Run.r.supplies.food = 5
	Run.r.supplies["tools"] = 3
	UiFeel.forget()
