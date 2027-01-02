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
var front: Node2D             # what hangs nearer than the fighters: RoomAlive lays it over them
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
		if q.has("fore"):
			if h.front == null:
				h.front = Node2D.new()
				h.front.scale = h.scale
			h.front.add_child(n)
		else:
			h.add_child(n)
		var s := Sprite2D.new()
		s.texture = tex
		s.centered = false
		s.region_enabled = true
		s.region_rect = Rect2(q.cut[0], q.cut[1], q.cut[2], q.cut[3])
		s.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		s.scale = Vector2.ONE / DENSE
		s.position = Vector2(q.at[0], q.at[1]) - n.position
		var parts := []
		var m := RoomLight.material(SH)
		m.set_shader_parameter("move_map", map)
		m.set_shader_parameter("stands", 0.0 if q.has("fore") else float(q.z))
		s.material = m
		n.add_child(s)
		if q.has("hook"):
			var wire := Line2D.new()
			wire.points = PackedVector2Array([Vector2(0.0, -float(q.hook)), Vector2(0.0, 3.0)])
			wire.width = 0.026 / float(q.m)
			wire.default_color = Color(0.13, 0.12, 0.12)
			wire.antialiased = true
			n.add_child(wire)
		if q.has("thread"):      # what it hangs by, up into the dark (the painting's units): a hair of silk, which goes the other way above the peg, as little as one sees
			var silk := Line2D.new()
			silk.points = PackedVector2Array([Vector2(0.0, -float(q.thread)), Vector2(0.0, 4.0)])
			silk.width = 0.55
			silk.default_color = Color(0.62, 0.58, 0.47, 0.75)
			silk.gradient = Elements.ramp([Color(0.62, 0.58, 0.47, 0.0), Color(0.62, 0.58, 0.47, 0.8)])
			silk.antialiased = true
			n.add_child(silk)
		if q.has("links"):      # a chain: so many lengths of it, each a whole piece hung from the one above
			var k := int(q.links)
			var hi := float(q.cut[3]) / k
			var on: Node2D = n
			for i in k:
				var pt := s if i == 0 else s.duplicate() as Sprite2D
				pt.region_rect = Rect2(float(q.cut[0]), float(q.cut[1]) + hi * i, float(q.cut[2]), hi + (2.0 if i < k - 1 else 0.0))
				if i > 0:
					var j := Node2D.new()
					j.position = Vector2(0.0, (float(q.at[1]) - n.position.y if i == 1 else 0.0) + hi / DENSE)
					on.add_child(j)
					on = j
					pt.position = Vector2(float(q.at[0]) - n.position.x, 0.0)
					j.add_child(pt)
					parts.append(j)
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
			"x": (float(q.peg[0]) - 740.0) * float(q.m), "z": float(q.z), "kin": q.has("kin"), "s": 0.0 if q.has("kin") else rng.randf() * 40.0, "next": rng.randf() * 2.0, "parts": parts, "past": []})
	here = h
	for i in 240:      # it has been hanging there a while
		h._swing(1.0 / 30.0)
	return h

## The same things as pictures of their own, hanging still, for a scene that shows the painting otherwise: [{tex, at: Rect2 in the painting's units}], the farthest first.
static func pieces(room: String) -> Array:
	var path := "res://assets/art/rooms/%s_hang.webp" % room
	var d = JSON.parse_string(FileAccess.get_file_as_string("res://data/rooms/%s_move.json" % room)) if FileAccess.file_exists("res://data/rooms/%s_move.json" % room) else null
	if not d is Dictionary:
		return []
	var out := []
	var sheet := "res://assets/art/rooms/%s_cloth.webp" % room
	if d.has("cloth") and ResourceLoader.exists(sheet):      # cloth that ripples in a fight (room_cloth.py): its first picture, as far off as the wall
		var all := (load(sheet) as Texture2D).get_image()
		for k in d.cloth:
			var c := all.get_region(Rect2i(0, 0, all.get_width() / int(k.sheet[0]), all.get_height() / int(k.sheet[1])))
			c.generate_mipmaps()
			out.append({"tex": ImageTexture.create_from_image(c), "at": Rect2(k.at[0], k.at[1], k.at[2], k.at[3])})
	if not d.has("hangs") or not ResourceLoader.exists(path):
		return out
	var im: Image = (load(path) as Texture2D).get_image()
	var list: Array = d.hangs.duplicate()
	list.sort_custom(func(a, b): return float(a.z) > float(b.z))
	for q in list:
		if q.has("fore"):      # (not in the painting behind them, and not in the camp)
			continue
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
		# (the wind alone never leans it past six tenths of the way it can go: what was leant on harder stood at its limit, slanted and dead still, for seconds)
		var lean: float = wind(q.x, _t + float(q.s) * 0.02) * minf(0.30 * float(q.wind) / float(q.heavy), float(q.most) * 0.6)
		q.next -= dt
		if q.next <= 0.0 and not q.kin:      # and a stray breath of its own now and then: no two swing together
			q.next = randf_range(0.9, 3.2)
			q.v += randf_range(-1.0, 1.0) * sqrt(w2) * minf(0.25 * sqrt(float(q.wind)) / float(q.heavy), float(q.most) * 0.6)
		q.v += (-w2 * (sin(q.a) + lean) - 2.0 * 0.055 * sqrt(w2) * float(q.v)) * dt
		q.a += float(q.v) * dt
		var most: float = q.most
		if absf(q.a) > most * 0.7:      # what holds it gives no farther: it is eased back, never stopped against a wall
			q.v -= signf(q.a) * w2 * (absf(q.a) - most * 0.7) * 2.5 * dt
		var now := most * tanh(float(q.a) / most)      # and however far a blow throws it, it is never held at a limit: it only gets there more and more slowly
		(q.n as Node2D).rotation = now
		if not q.parts.is_empty():      # each length follows the one above a little later
			q.past.push_front(now)
			if q.past.size() > 64:
				q.past.pop_back()
			var above := now
			for i in q.parts.size():
				var a: float = q.past[mini(q.past.size() - 1, 5 * (i + 1))] * (1.0 + 0.10 * (i + 1))
				(q.parts[i] as Node2D).rotation = a - above
				above = a
		if q.shine != null:
			(q.shine as Sprite2D).modulate.a = 0.85 + 0.10 * sin(_t * 9.1 + float(q.s)) + 0.07 * sin(_t * 23.0 + float(q.s) * 3.0)
