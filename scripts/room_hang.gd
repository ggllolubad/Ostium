class_name RoomHang
extends Node2D
## What hangs in a painted fight room and swings (2026-12-31; Cole: whole pieces may swing, no drawing is bent). tools/art/room_hang.py took each thing off its wall as one whole picture and says
## where its peg is; here each is a pendulum: its weight hangs so and so far under the peg, the wind of the room leans on it, a heavy blow in the fight shakes it. It is turned whole, nothing else.
## Space: the painting's own units (1480 x 480), squeezed as the painting itself is on screen.

const SH := preload("res://shaders/room_hang.gdshader")
const DENSE := 3.5            # points of the picture to a unit
static var here: RoomHang
var _p: Array = []            # {n: Node2D, a: angle, v: how fast, l: metres to its weight, ...}
var _t := 0.0
static var _glow: GradientTexture2D

static func of(room: String, list: Array, map: Texture2D) -> RoomHang:
	var path := "res://assets/art/rooms/%s_hang.webp" % room
	if list.is_empty() or not ResourceLoader.exists(path):
		return null
	var h := RoomHang.new()
	h.scale = Vector2(1.0, 470.0 / 480.0)
	var tex: Texture2D = load(path)
	var rng := RandomNumberGenerator.new()
	rng.seed = hash(room)
	var far := list.duplicate()
	far.sort_custom(func(a, b): return float(a.z) > float(b.z))
	for q in far:
		var n := Node2D.new()
		n.position = Vector2(q.peg[0], q.peg[1])
		h.add_child(n)
		var s := Sprite2D.new()
		s.texture = tex
		s.centered = false
		s.region_enabled = true
		s.region_rect = Rect2(q.cut[0], q.cut[1], q.cut[2], q.cut[3])
		s.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		s.scale = Vector2.ONE / DENSE
		s.position = Vector2(q.at[0], q.at[1]) - n.position
		var m := RoomLight.material(SH)
		m.set_shader_parameter("move_map", map)
		m.set_shader_parameter("stands", float(q.z))
		s.material = m
		n.add_child(s)
		var shine: Sprite2D = null
		if q.has("lamp"):      # its light goes with it
			shine = Sprite2D.new()
			shine.texture = _shine()
			var add := CanvasItemMaterial.new()
			add.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
			shine.material = add
			shine.position = Vector2(q.lamp[0], q.lamp[1]) - n.position
			shine.scale = Vector2.ONE * (1.5 / float(q.m)) / 128.0
			n.add_child(shine)
		h._p.append({"n": n, "shine": shine, "a": 0.0, "v": 0.0, "l": maxf(float(q.low) * float(q.m) * 1.08, 0.12), "heavy": float(q.heavy), "wind": float(q.wind), "most": deg_to_rad(float(q.most)),
			"x": (float(q.peg[0]) - 740.0) * float(q.m), "z": float(q.z), "s": rng.randf() * 40.0, "lead": 0.0})
	here = h
	for i in 240:      # it has been hanging there a while
		h._swing(1.0 / 30.0)
	return h

## The same things as pictures of their own, hanging still, for a scene that shows the painting otherwise: [{tex, at: Rect2 in the painting's units}], the farthest first.
static func pieces(room: String) -> Array:
	var path := "res://assets/art/rooms/%s_hang.webp" % room
	var d = JSON.parse_string(FileAccess.get_file_as_string("res://data/rooms/%s_move.json" % room)) if FileAccess.file_exists("res://data/rooms/%s_move.json" % room) else null
	if not d is Dictionary or not d.has("hangs") or not ResourceLoader.exists(path):
		return []
	var im: Image = (load(path) as Texture2D).get_image()
	var list: Array = d.hangs.duplicate()
	list.sort_custom(func(a, b): return float(a.z) > float(b.z))
	var out := []
	for q in list:
		var c := im.get_region(Rect2i(q.cut[0], q.cut[1], q.cut[2], q.cut[3]))
		c.generate_mipmaps()
		out.append({"tex": ImageTexture.create_from_image(c), "at": Rect2(q.at[0], q.at[1], float(q.cut[2]) / DENSE, float(q.cut[3]) / DENSE)})
	return out

static func _shine() -> Texture2D:
	if _glow == null:
		var g := Gradient.new()
		g.set_color(0, Color(1.0, 0.76, 0.40, 0.34))
		g.set_color(1, Color(1.0, 0.6, 0.25, 0.0))
		g.add_point(0.18, Color(1.0, 0.72, 0.36, 0.16))
		g.add_point(0.5, Color(1.0, 0.66, 0.30, 0.04))
		_glow = GradientTexture2D.new()
		_glow.gradient = g
		_glow.fill = GradientTexture2D.FILL_RADIAL
		_glow.fill_from = Vector2(0.5, 0.5)
		_glow.fill_to = Vector2(1.0, 0.5)
		_glow.width = 128
		_glow.height = 128
	return _glow

## The air of the room at a place across it: it comes in breaths, one after another, and reaches what hangs farther along a little later. -1 to 1, mostly from the left.
static func wind(x: float, t: float) -> float:
	var u := t - x / 5.0
	var breath := 0.5 + 0.5 * sin(u * 0.41 + 1.3 * sin(u * 0.17))
	var gust := pow(maxf(0.0, sin(u * 0.63 + 2.0 * sin(u * 0.11 + 2.0))), 3.0)
	return 0.35 * breath + 0.75 * gust - 0.22 + 0.10 * sin(u * 2.9) * breath

## A heavy blow: everything loose in the room feels it.
static func jolt(k: float) -> void:
	if is_instance_valid(here) and here.is_inside_tree():
		for q in here._p:
			q.v += k * randf_range(0.5, 1.0) * (1.0 if randf() < 0.5 else -1.0) / (sqrt(float(q.l)) * float(q.heavy))

func tick(dt: float) -> void:
	_t += dt
	var left := minf(dt, 0.1)
	while left > 0.0:
		_swing(minf(left, 1.0 / 60.0))
		left -= 1.0 / 60.0

func _swing(dt: float) -> void:
	if not is_inside_tree():
		_t += dt
	for q in _p:
		var w2: float = 9.8 / float(q.l)
		var lean: float = wind(q.x, _t + float(q.s) * 0.02) * 0.17 * float(q.wind) / float(q.heavy)
		q.v += (-w2 * (sin(q.a) + lean) - 2.0 * 0.055 * sqrt(w2) * float(q.v)) * dt
		q.a += float(q.v) * dt
		var most: float = q.most
		if absf(q.a) > most * 0.7:      # what holds it gives no farther: it is eased back, never stopped against a wall
			q.v -= signf(q.a) * w2 * (absf(q.a) - most * 0.7) * 2.5 * dt
		(q.n as Node2D).rotation = clampf(q.a, -most, most)
		if q.shine != null:
			(q.shine as Sprite2D).modulate.a = 0.85 + 0.10 * sin(_t * 9.1 + float(q.s)) + 0.07 * sin(_t * 23.0 + float(q.s) * 3.0)
