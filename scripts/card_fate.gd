class_name CardFate
extends Node2D
## What becomes of a card (Cole, 2026-12-30): struck from a deck, a knife comes down and pins it, and it burns away from the wound; made better, a hammer falls on it and it is the better card.
## It plays over whatever screen it was asked on, wherever that is (camp, merchant, the floor after a fight, an event): that screen falls into the dark behind it, and when it is over the next
## one is there. Nothing waits for it: the deck has changed already, and any press ends it (UiFeel's large effects). UiFeel.burn and UiFeel.honed call it.
## Its things: art/abbey_mock/ink3/menus_things.py (`fate`), assets/art/ui/fate. One eye for all: the one that leans over the camp's mat.

const DIR := "res://assets/art/ui/fate/"
const STRIKE_S := 3.7                    # the last of them is a fade: the group lives a little longer than it needs, or the page would change with a jerk
const HONE_S := 3.6
const FADE_S := 0.42
const W := 0.36                          # how wide the card lies there, metres
const WAY := Vector3(0.3536, 0.7563, 0.5500)      # where the knife comes from
static var _t := {}
static var _streak_t: Texture2D
static var _now: CardFate                # the one that plays
const LIFT := 4                          # the hammer is drawn every so many degrees, from 0 (on the card) to HIGH
const HIGH := 84

var main: Node
var cam := TableSet.Cam.new()
var mid := Vector3(0, 0.012, 2.87)
var light := {}
var dark: Sprite2D
var ghost_from := Rect2()

## What a blow did is told once it is over (RunUI._toast).
static func plays() -> bool:
	return is_instance_valid(_now) and _now.is_inside_tree() and not _now.is_queued_for_deletion() and not _now.get_parent().is_queued_for_deletion()

## The hammer's pictures are read while the page that asks is looked at, or the first blow would wait for them.
static func warm() -> void:
	if DisplayServer.get_name() == "headless":
		return
	for a in range(0, HIGH + 1, LIFT):
		for e in [".webp", "_s.webp"]:
			ResourceLoader.load_threaded_request(DIR + "hammer_%d%s" % [a, e])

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
	_now = f
	var lid := Control.new()                     # nothing under it answers to the pointer meanwhile (a hint of the merchant's table lay over the card)
	lid.position = Vector2(-1000, -1000)
	lid.size = Vector2(3600, 3000)
	lid.mouse_filter = Control.MOUSE_FILTER_STOP
	f.add_child(lid)
	f._behind()
	if struck:
		f._strike(cid)
	else:
		f._hone(cid)

# ------------------------------------------------------------------ the stage it plays on
## The screen as it last stood, out of focus and in the dark. What the blow takes up from there (the tool, the card itself and what was held up beside it: group "fate_takes") is gone from it: it is drawn once more without
## them, and that picture is never shown by itself.
func _behind() -> void:
	var root := get_tree().root
	var taken := get_tree().get_nodes_in_group("fate_takes").filter(func(q): return q is CanvasItem and q.is_visible_in_tree())
	var still: Image = null if taken.is_empty() else root.get_texture().get_image()      # the screen with them: it stays for the two frames in which the card that plays here has no face yet
	for q in taken:
		q.visible = false
		if q.has_meta("tags"):                       # one of a pile: the others lie there still (CampView._deal), and its tag says one fewer
			for k in 2:
				for l in q.get_meta("tags")[k]:
					if is_instance_valid(l):
						l.modulate.a = float(k)
	if not taken.is_empty():
		RenderingServer.force_draw(false)
	var im := root.get_texture().get_image()
	for q in taken:
		q.visible = true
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
	var at0 := dark.position
	var k0 := dark.scale
	var wide := Vector2(im.get_size()) * k0 if im != null and not im.is_empty() else Vector2.ZERO
	create_tween().tween_method(func(v: float):
		m.set_shader_parameter("deep", v)
		dark.scale = k0 * (1.0 + 0.045 * v)              # it goes back a little way, and its rim stays outside the picture when the blow shakes it
		dark.position = at0 - wide * 0.0225 * v, 0.0, 1.0, 0.28)
	if ghost_from.size.x > 40.0 and taken.is_empty():      # where the card lay there is none now
		var gone := Sprite2D.new()
		gone.texture = load("res://assets/art/ui/shop/light.png")
		gone.position = ghost_from.get_center()
		gone.scale = ghost_from.size * 2.1 / gone.texture.get_size()
		gone.modulate = Color(0.035, 0.018, 0.010, 0.0)
		add_child(gone)
		for i in 2:
			var g2 := gone if i == 0 else gone.duplicate() as Sprite2D
			if i == 1:
				add_child(g2)
			g2.create_tween().tween_property(g2, "modulate:a", 0.96, 0.3)
	if still != null and not still.is_empty():
		var s := Sprite2D.new()
		s.centered = false
		s.texture = ImageTexture.create_from_image(still)
		s.scale = vis / Vector2(still.get_size())
		s.position = at0
		s.z_index = 5
		add_child(s)
		var go := func(): if is_instance_valid(s): s.create_tween().tween_property(s, "modulate:a", 0.0, 0.12).finished.connect(s.queue_free)      # the other card, and the sheet under it, go softly
		get_tree().process_frame.connect(func(): get_tree().process_frame.connect(go, CONNECT_ONE_SHOT), CONNECT_ONE_SHOT)
	light = {"lamp": Vector3(-0.35, 1.45, 3.45), "color": Color(1.0, 0.87, 0.70), "power": 1.42, "reach": 2.3, "fill": 0.34}

## The last picture of it, whole, gives way to the next screen. (Its parts cannot be faded by themselves: the dark behind and the cards have shaders of their own, which know nothing of `modulate`.)
func _over() -> void:
	var root := get_tree().root
	var im := root.get_texture().get_image()
	if im == null or im.is_empty():
		return
	var s := Sprite2D.new()
	s.centered = false
	s.texture = ImageTexture.create_from_image(im)
	s.scale = root.get_visible_rect().size / Vector2(im.get_size())
	for c in get_children():
		if c is Control:
			c.mouse_filter = Control.MOUSE_FILTER_IGNORE
		elif c is CanvasItem:
			c.visible = false
	position = Vector2.ZERO
	s.position = root.canvas_transform.affine_inverse() * Vector2.ZERO
	add_child(s)
	var tw := s.create_tween()                    # first into the dark, then the next screen out of it: the two were seen through each other
	tw.tween_property(s, "modulate", Color(0.02, 0.012, 0.008, 1.0), FADE_S * 0.45).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN)
	tw.tween_property(s, "modulate:a", 0.0, FADE_S * 0.62).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)

func _pause(s: float) -> bool:
	await get_tree().create_timer(s).timeout
	return is_instance_valid(self) and is_inside_tree() and not is_queued_for_deletion()

func _lay(cid: String, from: Rect2) -> CardLie:
	var c := CardLie.new()
	add_child(c)
	c.lay(main, cid, {"cam": cam, "at": mid, "yaw": -0.03, "w": W, "light": light, "seed": hash(cid), "wear": 0.7})
	if from.size.x > 40.0:
		c._to = from
		(c._shadow.material as ShaderMaterial).set_shader_parameter("held", 1.0)      # its shadow comes as it is laid down: it stood beside it as a black slab
		c.up = 1.0
		c.create_tween().tween_property(c, "up", 0.0, 0.32).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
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

## The fire that runs over the card `c`, drawn over it: where it stands the shader knows from the card's own corners.
func _flames(c: CardLie) -> Node2D:
	var q := Polygon2D.new()
	var tl := c._stage(0.0, 1.0, c.thick)
	var tr := c._stage(1.0, 1.0, c.thick)
	var bl := c._stage(0.0, 0.0, c.thick)
	var br := c._stage(1.0, 0.0, c.thick)
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/card_flames.gdshader")
	m.set_shader_parameter("seed", Vector2(c._seed % 97, c._seed % 89) / 97.0)
	m.set_shader_parameter("size", Vector2(c._w, c._hh))
	m.set_shader_parameter("corner", tl)
	m.set_shader_parameter("side", ((tr - tl) + (br - bl)) * 0.5)
	m.set_shader_parameter("down", ((bl - tl) + (br - tr)) * 0.5)
	m.set_shader_parameter("taper", ((br - bl).length() - (tr - tl).length()) / ((br - bl).length() + (tr - tl).length()) * 2.0)
	q.material = m
	q.polygon = PackedVector2Array([tl + Vector2(-150, -240), tr + Vector2(150, -240), br + Vector2(150, 90), bl + Vector2(-150, 90)])
	add_child(q)
	q.create_tween().tween_method(func(v: float): m.set_shader_parameter("clock", v), 0.0, 3.0, 3.0)
	return q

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
	h.get_meta("shade").visible = false
	h.visible = false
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
	var cut := Polygon2D.new()                  # the slit, a little longer than the blade is wide, its lower lip pressed down and lit
	cut.polygon = PackedVector2Array([Vector2(-21, 2.2), Vector2(-8, -2.6), Vector2(6, -3.0), Vector2(23, -1.2), Vector2(9, 2.8), Vector2(-7, 3.6)])
	cut.position = wound
	cut.rotation = -0.06
	cut.color = Color(0.035, 0.022, 0.016)
	add_child(cut)
	var lip := Line2D.new()
	lip.points = PackedVector2Array([Vector2(-20, 4.0), Vector2(-7, 5.4), Vector2(9, 4.6), Vector2(21, 1.0)])
	lip.width = 1.5
	lip.default_color = Color(0.98, 0.90, 0.72, 0.75)
	cut.add_child(lip)
	h = _holder("knife")
	_put(h, Vector3.ZERO)
	var deep := _sprite("knife", true)          # it stands close over the card: its shadow there is dark
	h.get_meta("shade").add_child(deep)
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
	var fire := _flames(c)
	# it is drawn out as the fire catches: nothing is left that it could stand in
	var up := h.create_tween()
	up.tween_interval(0.10)
	up.tween_method(func(q_: float): _put(h, WAY * q_ * 0.62), 0.0, 1.0, 0.26).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	up.parallel().tween_property(h, "modulate:a", 0.0, 0.10).set_delay(0.18)
	up.parallel().tween_property(h.get_meta("shade"), "modulate:a", 0.0, 0.16)
	slit.create_tween().tween_property(slit, "modulate:a", 0.0, 0.25)
	move_child(h, -1)
	var ash := _bits(wound, 46, 1.3, Vector2(20, 130), Vector2(14, -150), Vector2(3, 8), [Color(1.0, 0.62, 0.22, 1), Color(0.9, 0.25, 0.05, 1), Color(0.07, 0.05, 0.05, 0.9), Color(0.05, 0.04, 0.04, 0)], 60.0, Vector2(20, 20), false)
	cut.create_tween().tween_property(cut, "modulate", Color(0.1, 0.05, 0.03, 0.0), 0.16).set_delay(0.06)
	var flakes := _ash(c)
	move_child(flakes, c.get_index())
	var mt: ShaderMaterial = c._face.material
	mt.set_shader_parameter("wound", Vector2(0.5, 0.5))
	ash.emission_shape = CPUParticles2D.EMISSION_SHAPE_POINTS
	ash.emission_points = PackedVector2Array([Vector2.ZERO])
	c.create_tween().tween_method(func(x: float):
		mt.set_shader_parameter("burn", x)
		(fire.material as ShaderMaterial).set_shader_parameter("burn", x)
		lt.modulate.a = 0.34 * smoothstep(0.0, 0.3, x) * (1.0 - smoothstep(0.38, 0.80, x))      # the light is the fire's, and goes with it
		for q_ in flakes.get_children():
			if not q_.visible and x > float(q_.get_meta("when")):
				_fly(q_)
		var P := PackedVector2Array()
		for i in 48:
			var an := TAU * i / 48.0
			var e := Vector2(cos(an), sin(an)) * (x * 545.0 + 8.0)
			if absf(e.x) < 156.0 and absf(e.y) < 196.0:
				P.append(e)
		if P.size() > 0:
			ash.emission_points = P
		(c._edge.material as ShaderMaterial).set_shader_parameter("tint", Vector3.ONE * lerpf(1.0, 0.1, smoothstep(0.25, 0.6, x)))
		c._edge.visible = x < 0.40
		(c._shadow.material as ShaderMaterial).set_shader_parameter("burn", x), 0.0, 1.0, 1.05).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN)
	if not await _pause(0.85):
		return
	ash.emitting = false
	if not await _pause(0.36):
		return
	c.visible = false
	fire.visible = false
	if await _pause(0.20):
		_over()

## What is left of it: thin black flakes. Each comes loose as the fire passes over it, is carried up by the heat, turning, and is gone before it comes down; a few stay where the card lay, and they are small.
func _ash(c: CardLie) -> Node2D:
	var g := Node2D.new()
	add_child(g)
	var r := RandomNumberGenerator.new()
	r.seed = c._seed + 5
	for i in 74:
		var a := Vector2(r.randf_range(0.03, 0.97), r.randf_range(0.03, 0.97))
		var k := r.randf_range(2.2, 6.5) * (1.0 if i % 6 else 1.6)
		var n := 7
		var P := PackedVector2Array()
		var long := r.randf_range(0.34, 0.75)
		for j in n:
			var an := TAU * j / n
			P.append(Vector2(cos(an) * k * r.randf_range(0.65, 1.2), sin(an) * k * long * r.randf_range(0.6, 1.15)))
		var f := Polygon2D.new()
		f.polygon = P
		var v := r.randf_range(0.0, 1.0)
		f.color = Color(0.055, 0.047, 0.045).lerp(Color(0.21, 0.195, 0.185), v * v)
		f.position = c._stage(a.x, a.y, 0.0)
		f.rotation = r.randf_range(-0.9, 0.9)
		var rim := Line2D.new()                       # its edge, soft against what is behind it; on some it still glows
		rim.points = P
		rim.closed = true
		rim.width = 1.6
		rim.antialiased = true
		rim.default_color = Color(0.98, 0.42, 0.10) if i % 4 == 0 else f.color
		f.add_child(rim)
		f.set_meta("when", clampf(length_from(a) + 0.13, 0.05, 0.96))
		f.set_meta("stays", i % 7 == 3)
		f.set_meta("way", Vector2(r.randf_range(-46, 62), r.randf_range(-210, -70)))
		f.set_meta("spin", r.randf_range(-3.2, 3.2))
		f.set_meta("dur", r.randf_range(0.55, 0.95))
		f.visible = false
		g.add_child(f)
	return g

## One flake comes loose.
func _fly(f: Polygon2D) -> void:
	f.visible = true
	var rim: Line2D = f.get_child(0)
	rim.create_tween().tween_property(rim, "default_color", f.color, 0.45)
	var stays: bool = f.get_meta("stays")
	if UiStyle.reduced_motion():
		f.create_tween().tween_property(f, "modulate:a", 0.0, 0.6)
		return
	var way: Vector2 = f.get_meta("way")
	var dur: float = f.get_meta("dur")
	var at := f.position
	var t := f.create_tween()
	t.tween_method(func(x: float):
		var sway := Vector2(sin(x * 7.0 + at.x) * 9.0 * x, 0.0)
		if stays:                                    # it lifts, and sinks back beside where it was
			f.position = at + Vector2(way.x * 0.35 * x, -22.0 * sin(x * PI)) + sway * 0.5
		else:
			f.position = at + Vector2(way.x * x, way.y * x * x) + sway
		f.rotation = float(f.get_meta("spin")) * x * (0.3 if stays else 1.0)
		f.scale = Vector2(1.0, 0.55 + 0.45 * absf(cos(x * 6.0 + at.y)))
		f.modulate.a = 1.0 if stays else 1.0 - smoothstep(0.45, 1.0, x), 0.0, 1.0, dur)
	if stays:
		t.tween_property(f, "modulate:a", 0.0, 0.5)

static func length_from(a: Vector2) -> float:
	var s := Vector2(W, W * float(UiCard.H) / UiCard.W)
	return ((a - Vector2(0.5, 0.5)) * s).length() / s.length()

# ------------------------------------------------------------------ made better
## `cid`: the better card. What lies under the hammer is the card it was.
func _hone(cid: String) -> void:
	var c := _lay(cid.trim_suffix("+"), ghost_from)
	var better := _lay(cid, Rect2())
	better.visible = false
	if not await _pause(0.34):
		return
	var hit := cam.see(mid)
	var under := get_child_count()               # what lights up under the blow lies under the hammer
	var H := {}
	for a in range(0, HIGH + 1, LIFT):
		H[a] = _holder("hammer_%d" % a)
		_put(H[a], Vector3.ZERO)
		H[a].visible = false
		H[a].get_meta("shade").visible = false
	var home: Vector2 = H[0].position
	# `an`: how high it is raised, degrees; `off`: how far aside on the stage
	var show := func(an: float, off := Vector2.ZERO):
		var k := clampi(roundi(an / LIFT) * LIFT, 0, HIGH)
		for q in H:
			var on: bool = q == k
			H[q].visible = on
			var g: Node2D = H[q].get_meta("shade")
			g.visible = on
			if on:
				H[q].position = home + off
				H[q].rotation = deg_to_rad(an - k) * 0.6
				g.position = home + off
				g.modulate.a = (1.0 - smoothstep(60.0, 420.0, off.length())) / (1.0 + an * 0.022)
	var far := Vector2(860, 430)
	# it is swung up from beyond the edge, hangs there a breath, and falls, faster and faster
	var tw := create_tween()
	tw.tween_method(func(t: float): show.call(lerpf(44.0, 78.0, t), far * (1.0 - t)), 0.0, 1.0, 0.28).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tw.tween_method(func(t: float): show.call(78.0 + 6.0 * t), 0.0, 1.0, 0.16).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	tw.tween_method(func(t: float): show.call(84.0 * (1.0 - t * t)), 0.0, 1.0, 0.20)
	await tw.finished
	if not (is_instance_valid(self) and is_inside_tree() and not is_queued_for_deletion()):
		return
	show.call(0.0)
	var face := hit + Vector2(-12, 30)             # where its face meets the card
	var press := Sprite2D.new()                    # and the dark line where it does
	press.texture = load("res://assets/art/ui/shop/light.png")
	press.position = face + Vector2(6, 2)
	press.scale = Vector2(176, 62) / press.texture.get_size()
	press.rotation = 0.24
	press.modulate = Color(0.03, 0.015, 0.01, 0.95)
	add_child(press)
	move_child(press, under)
	press.create_tween().tween_property(press, "modulate:a", 0.0, 0.12).set_delay(0.12)
	c.visible = false
	better.visible = true
	Sfx.play("forge.upgrade", {"vol_db": -2.0})
	_shake(15.0)
	var fl := _glow(hit, 1100.0, Color(1.0, 0.74, 0.40, 0.55))
	fl.create_tween().tween_property(fl, "modulate:a", 0.0, 0.55).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	var puff := _bits(hit, 20, 0.7, Vector2(160, 380), Vector2(0, -30), Vector2(60, 150), [Color(0.56, 0.44, 0.30, 0.0), Color(0.50, 0.40, 0.29, 0.20), Color(0.40, 0.33, 0.27, 0.0)], 180.0, Vector2(150, 60))
	move_child(puff, c.get_index())
	var hot := _glow(face, 250.0, Color(1.0, 0.86, 0.52, 1.0))
	move_child(hot, under)
	hot.create_tween().tween_property(hot, "modulate:a", 0.0, 0.22)
	var sp := _bits(face, 96, 0.75, Vector2(300, 900), Vector2(0, 900), Vector2(5, 15), [Color(1.0, 0.80, 0.36, 1), Color(1.0, 0.60, 0.18, 1), Color(0.8, 0.2, 0.03, 0)])
	sp.material = _add()
	sp.texture = _streak()
	sp.particle_flag_align_y = true
	sp.scale_amount_min = 0.35
	sp.scale_amount_max = 1.0
	sp.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE      # from under its face, all round, and the hammer stands before them
	sp.emission_rect_extents = Vector2(46, 10)
	move_child(sp, under)
	var mt: ShaderMaterial = better._face.material
	better.create_tween().tween_method(func(x: float): mt.set_shader_parameter("tint", Vector3(1, 1, 1).lerp(Vector3(1.36, 1.06, 0.74), x)), 1.0, 0.0, 0.95).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	better.create_tween().tween_method(func(x: float): better.hop = x; better._build(), 0.035, 0.0, 0.16).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	# it springs back a little, settles, and is lifted away
	var up_ := create_tween()
	up_.tween_method(func(t: float): show.call(9.0 * sin(t * PI)), 0.0, 1.0, 0.20)
	up_.tween_method(func(t: float): show.call(70.0 * t * t, far * pow(maxf(0.0, t - 0.25) / 0.75, 2.4)), 0.0, 1.0, 0.46)
	up_.tween_callback(func():
		for q in H:
			H[q].visible = false
			H[q].get_meta("shade").visible = false)
	if not await _pause(0.60):
		return
	better.raise(Rect2(800 - UiCard.W * 1.1, 215, UiCard.W * 2.2, UiCard.H * 2.2), 0.24)
	if not await _pause(0.70):
		return
	better.raise(Rect2(), 0.22)                # and is laid down again
	if await _pause(0.20):
		_over()
