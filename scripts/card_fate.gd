class_name CardFate
extends Node2D
## What becomes of a card (Cole, 2026-12-30): struck from a deck, a knife comes down and pins it, and it burns away from the wound; made better, a hammer falls on it and it is the better card.
## It plays over whatever screen it was asked on, wherever that is (camp, merchant, the floor after a fight, an event): that screen falls into the dark behind it, and when it is over the next
## one is there. Nothing waits for it: the deck has changed already, and any press ends it (UiFeel's large effects). UiFeel.burn and UiFeel.honed call it.
## Its things: art/abbey_mock/ink3/menus_things.py (`fate`), assets/art/ui/fate. One eye for all: the one that leans over the camp's mat.

const DIR := "res://assets/art/ui/fate/"
const STRIKE_S := 3.0
const HONE_S := 2.5
const W := 0.36                          # how wide the card lies there, metres
const WAY := Vector3(0.3536, 0.7563, 0.5500)      # where the knife comes from
static var _t := {}
static var _tongue_t: Texture2D
static var _streak_t: Texture2D

var main: Node
var cam := TableSet.Cam.new()
var mid := Vector3(0, 0.012, 2.87)
var light := {}
var dark: Sprite2D
var ghost_from := Rect2()

static func ready_for(m: Node) -> bool:
	return m != null and is_instance_valid(m) and DisplayServer.get_name() != "headless" and ResourceLoader.exists(DIR + "knife.webp")

## `g`: the group it lives in; `from`: where the card was on the screen when it was pressed.
static func play(g: Node2D, m: Node, cid: String, from: Rect2, struck: bool) -> void:
	var f := CardFate.new()
	f.main = m
	f.ghost_from = from
	if _t.is_empty():
		_t = Lighting._json(DIR + "fate.json")
	f.cam.read(CampScene.table().near)
	g.add_child(f)
	f._behind()
	if struck:
		f._strike(cid)
	else:
		f._hone(cid)

# ------------------------------------------------------------------ the stage it plays on
## The screen as it last stood, out of focus and in the dark.
func _behind() -> void:
	var root := get_tree().root
	var im := root.get_texture().get_image()
	var vis := root.get_visible_rect().size
	dark = Sprite2D.new()
	dark.centered = false
	if im != null and not im.is_empty():
		if im.get_width() > 2000:
			im.resize(im.get_width() / 2, im.get_height() / 2, Image.INTERPOLATE_BILINEAR)
		im.generate_mipmaps()
		dark.texture = ImageTexture.create_from_image(im)
		dark.scale = vis / Vector2(im.get_size())
	dark.position = root.canvas_transform.affine_inverse() * Vector2.ZERO
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/fate_behind.gdshader")
	dark.material = m
	add_child(dark)
	create_tween().tween_method(func(v: float): m.set_shader_parameter("deep", v), 0.0, 1.0, 0.28)
	light = {"lamp": Vector3(-0.35, 1.45, 3.45), "color": Color(1.0, 0.87, 0.70), "power": 1.42, "reach": 2.3, "fill": 0.34}

func _over() -> void:
	create_tween().tween_property(self, "modulate:a", 0.0, 0.26)

func _pause(s: float) -> bool:
	await get_tree().create_timer(s).timeout
	return is_instance_valid(self) and is_inside_tree() and not is_queued_for_deletion()

func _lay(cid: String, from: Rect2) -> CardLie:
	var c := CardLie.new()
	add_child(c)
	c.lay(main, cid, {"cam": cam, "at": mid, "yaw": -0.03, "w": W, "light": light, "seed": hash(cid), "wear": 0.7})
	if from.size.x > 40.0:
		c._to = from
		c.up = 1.0
		c.raise(Rect2(), 0.30)
	return c

func _sprite(id: String, sh := false) -> Sprite2D:
	var s := Sprite2D.new()
	var d: Dictionary = _t[id]
	SpoilsThing._sprite(s, load(DIR + id + ("_s.webp" if sh else ".webp")), d.so if sh else d.o, d.sw if sh else d.w)
	if sh:
		var mt := ShaderMaterial.new()
		mt.shader = CampThing.SHADE
		s.material = mt
	return s

func _holder(id: String) -> Node2D:
	var h := Node2D.new()
	var g := Node2D.new()
	g.add_child(_sprite(id, true))
	h.set_meta("shade", g)
	add_child(g)
	h.add_child(_sprite(id))
	add_child(h)
	return h

## A thing `d` metres from where it rests, as the eye sees it.
func _put(h: Node2D, d: Vector3) -> void:
	h.position = cam.see(mid + d)
	var s := cam.scale_at(mid + d) / cam.scale_at(mid)
	h.scale = Vector2(s, s)
	var g: Node2D = h.get_meta("shade")
	g.position = cam.see(mid + Vector3(d.x, 0, d.z) + Vector3(0.45, 0, -0.55) * maxf(d.y, 0.0))
	g.modulate.a = 1.0 / (1.0 + maxf(d.y, 0.0) * 5.0)

func _glow(p: Vector2, d: float, c: Color) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = load("res://assets/art/ui/shop/light.png")
	s.material = _add()
	s.position = p
	s.scale = Vector2.ONE * d / s.texture.get_width()
	s.modulate = c
	add_child(s)
	return s

static func _add() -> CanvasItemMaterial:
	var m := CanvasItemMaterial.new()
	m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	return m

func _bits(p: Vector2, amount: int, life: float, v: Vector2, grav: Vector2, sizes: Vector2, cols: Array, spread := 180.0, box := Vector2.ZERO, once := true) -> CPUParticles2D:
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
	add_child(q)
	return q

## A tongue of flame as the game draws them: a dark line, orange, a yellow heart.
static func _tongue() -> Texture2D:
	if _tongue_t == null:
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
		_tongue_t = ImageTexture.create_from_image(im)
	return _tongue_t

static func _streak() -> Texture2D:
	if _streak_t == null:
		var im := Image.create(8, 64, false, Image.FORMAT_RGBA8)
		for y in 64:
			for x in 8:
				im.set_pixel(x, y, Color(1, 1, 1, pow(sin(PI * (y + 0.5) / 64.0), 0.7) * smoothstep(0.5, 0.1, absf((x + 0.5) / 8.0 - 0.5))))
		_streak_t = ImageTexture.create_from_image(im)
	return _streak_t

func _shake(k: float) -> void:
	var tw := create_tween()
	for v in [Vector2(-0.4, 1.0), Vector2(0.5, -0.6), Vector2(-0.3, 0.35), Vector2(0.15, -0.15), Vector2.ZERO]:
		tw.tween_property(self, "position", v * k, 0.034)

# ------------------------------------------------------------------ struck
func _strike(cid: String) -> void:
	var c := _lay(cid, ghost_from)
	if not await _pause(0.34):
		return
	var wound := cam.see(mid)
	var h := _holder("knife_up")
	_put(h, WAY * 0.62)
	h.modulate.a = 0.0
	var tw := h.create_tween()
	tw.tween_property(h, "modulate:a", 1.0, 0.10)
	tw.parallel().tween_method(func(t: float): _put(h, WAY * lerpf(0.62, 0.72, t)), 0.0, 1.0, 0.30).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)
	tw.tween_method(func(t: float): _put(h, WAY * lerpf(0.72, 0.0, t)), 0.0, 1.0, 0.10).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	if not await _pause(0.40):
		return
	h.get_meta("shade").queue_free()
	h.queue_free()
	Sfx.play("hit.blade", {"vol_db": -5.0, "pitch": 0.8})
	# it stands in the card, and in what lies under it
	var slit := Sprite2D.new()
	slit.texture = load("res://assets/art/ui/shop/light.png")
	slit.position = wound
	slit.scale = Vector2(74, 34) / slit.texture.get_size()
	slit.modulate = Color(0.03, 0.02, 0.02, 0.95)
	add_child(slit)
	var lips: Array = []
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
		add_child(lip)
		lips.append(lip)
	h = _holder("knife")
	_put(h, Vector3.ZERO)
	_shake(9.0)
	_bits(wound, 16, 0.5, Vector2(60, 220), Vector2(0, 260), Vector2(5, 14), [Color(0.82, 0.74, 0.58, 1), Color(0.62, 0.54, 0.40, 0)])
	var q := h.create_tween()
	for r in [0.055, -0.040, 0.024, -0.012, 0.0]:
		q.tween_property(h, "rotation", r, 0.045)
	c.create_tween().tween_method(func(x: float): c.hop = x; c._build(), 0.018, 0.0, 0.10)
	if not await _pause(0.42):
		return
	# and the fire goes out from the wound
	Sfx.play("camp.rest", {"vol_db": -6.0, "pitch": 1.25})
	var lt := _glow(wound, 620.0, Color(1.0, 0.52, 0.18, 0.0))
	lt.create_tween().tween_property(lt, "modulate:a", 0.55, 0.35)
	var fire := _bits(wound, 84, 0.15, Vector2(0, 30), Vector2(0, -60), Vector2(10, 24), [Color(1, 1, 1, 1), Color(1, 1, 1, 1), Color(1, 0.8, 0.7, 0.0)], 20.0, Vector2(6, 4), false)
	fire.texture = _tongue()
	fire.scale_amount_min = 0.34
	fire.scale_amount_max = 0.86
	var ks := Curve.new()
	for kp in [[0.0, 0.3], [0.3, 1.0], [1.0, 0.25]]:
		ks.add_point(Vector2(kp[0], kp[1]))
	fire.scale_amount_curve = ks
	fire.angle_min = -20.0
	fire.angle_max = 20.0
	move_child(h, -1)
	var ash := _bits(wound, 46, 1.3, Vector2(20, 130), Vector2(14, -150), Vector2(3, 8), [Color(1.0, 0.62, 0.22, 1), Color(0.9, 0.25, 0.05, 1), Color(0.07, 0.05, 0.05, 0.9), Color(0.05, 0.04, 0.04, 0)], 60.0, Vector2(20, 20), false)
	for l in lips:
		l.create_tween().tween_property(l, "modulate", Color(0.1, 0.05, 0.03, 0.0), 0.16).set_delay(0.06)
	var mt: ShaderMaterial = c._face.material
	mt.set_shader_parameter("wound", Vector2(0.5, 0.5))
	for pt in [fire, ash]:
		pt.emission_shape = CPUParticles2D.EMISSION_SHAPE_POINTS
		pt.emission_points = PackedVector2Array([Vector2.ZERO])
	c.create_tween().tween_method(func(x: float):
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
		(c._edge.material as ShaderMaterial).set_shader_parameter("tint", Vector3.ONE * lerpf(1.0, 0.1, smoothstep(0.25, 0.6, x)))
		c._edge.visible = x < 0.40
		(c._shadow.material as ShaderMaterial).set_shader_parameter("burn", x), 0.0, 1.0, 1.05).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN)
	if not await _pause(0.85):
		return
	fire.emitting = false
	ash.emitting = false
	lt.create_tween().tween_property(lt, "modulate:a", 0.0, 0.5)
	if not await _pause(0.36):
		return
	c.visible = false
	var up := h.create_tween()
	up.tween_method(func(t: float): _put(h, WAY * t * 0.5), 0.0, 1.0, 0.24).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	up.parallel().tween_property(h, "modulate:a", 0.0, 0.10).set_delay(0.16)
	up.parallel().tween_property(h.get_meta("shade"), "modulate:a", 0.0, 0.2)
	up.parallel().tween_property(slit, "modulate:a", 0.0, 0.3)
	if await _pause(0.20):
		_over()

# ------------------------------------------------------------------ made better
## `cid`: the better card. What lies under the hammer is the card it was.
func _hone(cid: String) -> void:
	var c := _lay(cid.trim_suffix("+"), ghost_from)
	var better := _lay(cid, Rect2())
	better.visible = false
	if not await _pause(0.34):
		return
	var hit := cam.see(mid)
	var H := {}
	for a in [72, 54, 36, 20, 8, 0]:
		H[a] = _holder("hammer_%d" % a)
		_put(H[a], Vector3.ZERO)
	var show := func(a: int):
		for q in H:
			H[q].visible = q == a
			H[q].get_meta("shade").visible = q == a
			H[q].get_meta("shade").modulate.a = 1.0 / (1.0 + q * 0.03)
	# it is swung up from beyond the edge, hangs a moment, and falls
	show.call(54)
	var home: Vector2 = H[54].position
	var far := Vector2(820, 480)
	H[54].position = home + far
	H[54].get_meta("shade").visible = false
	H[54].create_tween().tween_property(H[54], "position", home, 0.20).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	if not await _pause(0.20):
		return
	show.call(72)
	if not await _pause(0.20):
		return
	for a in [54, 36, 20, 8]:
		show.call(a)
		if not await _pause(0.030):
			return
	show.call(0)
	c.visible = false
	better.visible = true
	Sfx.play("forge.upgrade", {"vol_db": -2.0})
	_shake(15.0)
	var fl := _glow(hit, 1100.0, Color(1.0, 0.74, 0.40, 0.55))
	fl.create_tween().tween_property(fl, "modulate:a", 0.0, 0.55).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	var sp := _bits(hit, 90, 0.75, Vector2(260, 860), Vector2(0, 900), Vector2(5, 15), [Color(1.0, 0.95, 0.75, 1), Color(1.0, 0.66, 0.22, 1), Color(0.8, 0.2, 0.03, 0)])
	sp.material = _add()
	sp.texture = _streak()
	sp.particle_flag_align_y = true
	sp.scale_amount_min = 0.35
	sp.scale_amount_max = 1.0
	_bits(hit, 26, 0.7, Vector2(80, 300), Vector2(0, -30), Vector2(60, 170), [Color(0.50, 0.42, 0.33, 0.30), Color(0.40, 0.33, 0.27, 0.0)], 180.0, Vector2(80, 40))
	var mt: ShaderMaterial = better._face.material
	better.create_tween().tween_method(func(x: float): mt.set_shader_parameter("tint", Vector3(1, 1, 1).lerp(Vector3(1.55, 1.08, 0.62), x)), 1.0, 0.0, 0.95).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	better.create_tween().tween_method(func(x: float): better.hop = x; better._build(), 0.035, 0.0, 0.16).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	if not await _pause(0.13):
		return
	for a in [8, 20, 36, 54]:
		show.call(a)
		if not await _pause(0.045):
			return
	H[54].get_meta("shade").visible = false
	H[54].create_tween().tween_property(H[54], "position", home + far, 0.20).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	if not await _pause(0.30):
		return
	better.raise(Rect2(800 - UiCard.W * 1.1, 215, UiCard.W * 2.2, UiCard.H * 2.2), 0.24)
	if await _pause(0.62):
		_over()
