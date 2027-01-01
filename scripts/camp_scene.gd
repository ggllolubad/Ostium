class_name CampScene
extends Control
## The camp as a place (Cole, 2026-12-23 and 24): the company sits round its fire on the ground of the world they are in, a blanket spread before you. This is the scene alone, for whoever plays in it:
## the camp itself (scripts/camp_view.gd) and the company's belongings (the inventory, art/process/handover/camp.md says how).
##
##     var c := CampScene.new()
##     parent.add_child(c)
##     c.pitch("nave")                          # the ground, the fire, the blanket (assets/art/camp/<room>, tools/art/camp_rooms.py)
##     c.sit(Run.living())                      # who sits where; c.seats[i], c.place_of(i): the stage px where hero i sits
##     c.spread(0)                              # hero 0's own cloth before them, in their colour
##     c.put("w_coffin_nail", Vector2(500, 600))    # a thing on the ground there, seen from where the eye sits; c.put(id, at, true): for the view from above
##     c.lean(1.0, then)                        # the eye leans over the blanket (0.6 s), then `then` is called; lean(0.0): back to the fire
## Between two rooms no fire burns: their lantern stands in the middle, in the room's own light (Cole, 2026-12-24, inv_B5):
##     c.lift = 85.0                            # before pitch: the whole view lies this much higher, for more room below (the inventory's own layout)
##     c.pitch_lantern("belfry")                # any fight room: its own pictures and its measured light (data/rooms/<room>_stage.json)
## Metres: x right, y up, z away; the fire burns at set.json's "fire". Two eyes: `far` and `near`; `eye` is where it is now. Everything lies at its place in metres and is laid anew for each eye.

const DIR := "res://assets/art/camp/set/"
const PLACES := "res://assets/art/camp/"
const GROUND := preload("res://shaders/camp_ground.gdshader")
const CREAM := Color("f3e8cb")
const SOFT := Color("d6c49e")
const GILT := Color("f0c672")
const RED := Color("ef8a74")
const VIOLET := Color("cdb4e4")
const IN_S := 0.6
const OUT_S := 0.5
const WALL := 7.0                       # beyond this many metres the ground's picture stands up: walls, trees, sky
## The four places round the fire: where they touch the ground, stage px as the eye sits. The two inner ones first.
const SEATS := [Vector2(196, 444), Vector2(546, 432), Vector2(1056, 434), Vector2(1404, 444)]
const FILL := [[], [1], [1, 2], [0, 1, 2], [0, 1, 2, 3]]                # which are taken by one to four heroes
## Resting figures that are wider than their place, and those that carry writing: they sit inside, or on the left.
const WIDE := ["bulwark__last_bastion", "pursuivant__arbalester", "billman__breaker", "duelist", "elementalist__accumulator", "alchemist__transmuter"]
const WRITTEN := ["vessel__mouth", "oracle__fatebinder"]
## Each calling's own cloth.
const CLOTH := {"bulwark": Color("4c5a7c"), "duelist": Color("7a2c2a"), "elementalist": Color("2a6078"), "alchemist": Color("6a5a24"), "hexweaver": Color("3c6440"), "oracle": Color("54427c"),
	"vessel": Color("a5987a"), "billman": Color("7a4a26"), "pursuivant": Color("363f52")}

static var _table := {}

var lift := 0.0                         # how much higher everything lies than it is drawn (the inventory: 85), stage px
var lamp := false                       # a lantern, not a fire
var room_light := Color(0.5, 0.5, 0.5)  # the place's own light on a white card
var wide := false                       # the wide mat, from edge to edge of the stage

var far := TableSet.Cam.new()
var near := TableSet.Cam.new()
var eye := TableSet.Cam.new()
var u := 0.0                            # 0 at the fire, 1 over the blanket
var room := ""
var J := {}                             # the place's own numbers
var tone := Color.WHITE                 # the colour its light gives to what is the same in every world
var fire: CampFire
var fire_at := Vector3.ZERO
var seats: Array = []                   # CampSeat, one for each of those who sit there, in their order
var spots: Array = []                   # and which of SEATS each has
var chairs: Array = []                  # other places than SEATS, when something else stands in the middle (StopPage)
var taken: Array = []                   # and which of them are taken, in place of FILL
var laid: Array = []                    # CampThing
var cloths := {}
var ground: Node2D
var blanket: Node2D
var shadows: Node2D
var things: Node2D
var above: Node2D                       # what lies there when the eye is over the blanket
var folk: Node2D
var _flats: Array = []                  # [mesh, points, uvs, faces, material]
var _fire_map: Texture2D
var _going: Tween
var _then := Callable()
var _next_move := 6.0
var _mover := 0

static func table() -> Dictionary:
	if _table.is_empty():
		_table = Lighting._json(DIR + "set.json")
	return _table

static func there(r: String) -> bool:
	return r != "" and ResourceLoader.exists(PLACES + r + "/ground.webp") and ResourceLoader.exists(DIR + "blanket_far.webp")

# ================================================================== the place
func pitch(r: String) -> void:
	_begin(r)
	J = Lighting._json(PLACES + r + "/place.json")
	var a: Array = J.get("amb", [0.5, 0.5, 0.5])
	room_light = Color(a[0], a[1], a[2])
	var g := maxf(maxf(a[0], a[1]), maxf(a[2], 0.01))
	tone = Color.WHITE.lerp(Color(a[0] / g, a[1] / g, a[2] / g), 0.30)
	_fire_map = load(PLACES + r + "/fire.png")
	var gr: Array = J.get("rect", [-400, -125, 2400, 1335])
	_whole = Rect2(gr[0], gr[1], gr[2], gr[3])
	(_flat(ground, load(PLACES + r + "/ground.webp"), _whole, far, _whole, false).material as ShaderMaterial).set_shader_parameter("night", 1.0)
	_furnish()

## Any fight room as it is in the fights, and the company's lantern set down in it.
func pitch_lantern(r: String) -> void:
	lamp = true
	wide = table().has("blanket_wide")
	_begin(r)
	room_light = measured(r)
	var g := maxf(maxf(room_light.r, room_light.g), maxf(room_light.b, 0.01))
	var hue := Color(room_light.r / g, room_light.g / g, room_light.b / g)
	tone = Color(0.86, 1.02, 1.24) * hue.lerp(Color.WHITE, 0.45) * clampf(0.62 + 0.45 * g, 0.66, 0.98)
	tone.a = 1.0
	_whole = Rect2(-400, -125, 2400, 1335)
	# the painting, its foot where the fighters stand under the company's own places; at the sides it goes on turned over, for a wide window
	var lie := lantern_lie(r)
	var z: float = lie.z
	var w := 1480.0 * z
	for l in [["low", 468.0, 156.0], ["far", 0.0, 480.0], ["mid", 0.0, 480.0]]:
		var p := "res://assets/art/rooms/%s_%s.webp" % [r, l[0]]
		if lie.pic != "" and ResourceLoader.exists("%s_%s.webp" % [lie.pic, l[0]]):       # drawn once more for this view (tools/art/lantern_rooms.py)
			p = "%s_%s.webp" % [lie.pic, l[0]]
		if not ResourceLoader.exists(p):
			continue
		for side in [-1, 1, 0]:
			var m := _flat(ground, load(p), Rect2(800.0 + lie.x - w * 0.5 + side * (w - 1.0), 457.0 + (l[1] - lie.foot) * z, w, l[2] * z), far, _whole, false, side != 0)
			m.modulate = Color(0.80, 0.80, 0.82) if side == 0 else Color(0.42, 0.42, 0.44)
	_furnish()
	_pool()

## In a wide window the room goes on to both sides and is lost in the dark, without a seam, and so does its floor beside the mat.
func _into_the_dark(down := 0.0) -> void:
	for c in ground.get_children():
		if c is MeshInstance2D and c.modulate.r < 0.5:
			c.modulate = Color(0.80, 0.80, 0.82)
	# at the sides the lantern's light is soon lost: what lies there is the same painting turned over, and is not to be recognised
	for q in [[Rect2(1540, -130, 480, 1260), Vector2(0, 0), Vector2(1, 0), 0.985, 0.80, ground], [Rect2(-420, -130, 480, 1260), Vector2(1, 0), Vector2(0, 0), 0.985, 0.80, ground], [Rect2(-420, 440 + down, 2440, 150), Vector2(0, 0), Vector2(0, 0.84), 1.0, 0.0, ground],
			[Rect2(1620, 440, 400, 700), Vector2(0, 0), Vector2(1, 0), 0.94, 0.62, blanket], [Rect2(-420, 440, 400, 700), Vector2(1, 0), Vector2(0, 0), 0.94, 0.62, blanket]]:
		var gr := Gradient.new()
		gr.set_color(0, Color(0.02, 0.018, 0.02, 0.0))
		gr.set_color(1, Color(0.02, 0.018, 0.02, q[3]))
		if q[4] > 0.0:
			gr.add_point(0.42, Color(0.02, 0.018, 0.02, q[4]))
		var gt := GradientTexture2D.new()
		gt.gradient = gr
		gt.fill_from = q[1]
		gt.fill_to = q[2]
		var t := TextureRect.new()
		t.texture = gt
		t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		t.position = q[0].position
		t.size = q[0].size
		t.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.set_meta("no_flair", true)
		if q[5] == blanket:                          # it comes in from above softly: where it began there was a ruled line across the ground
			var sh := Shader.new()
			sh.code = "shader_type canvas_item; void fragment() { COLOR.a *= smoothstep(0.0, 0.34, UV.y); }"
			var mt := ShaderMaterial.new()
			mt.shader = sh
			t.material = mt
		q[5].add_child(t)

## How this room lies under them: {z, foot, x, floor} (data/lantern_rooms.json, only the few that need their own).
static func lantern_lie(r: String) -> Dictionary:
	var d: Dictionary = Lighting._json("res://data/lantern_rooms.json").get(r, {})
	return {"z": float(d.get("z", 1.10)), "foot": float(d.get("foot", 446.0)), "x": float(d.get("x", 0.0)), "floor": d.get("floor", []), "pic": String(d.get("pic", ""))}

## The room's light where the company sits, as it was measured for the fighters.
static func measured(r: String) -> Color:
	var d: Dictionary = Lighting._json("res://data/rooms/%s_stage.json" % r)
	if not d.has("tex"):
		return Color(0.5, 0.52, 0.56)
	var t := StageLight._half(d.tex)
	if t == null:
		return Color(0.5, 0.52, 0.56)
	var im := t.get_image()
	var c := Color(0, 0, 0)
	var n := 0.0
	for tile in [0, 1, 2, 4]:                 # from the right, the left, above and before them
		for k in 6:
			c += im.get_pixel(int((0.15 + 0.14 * k) * im.get_width()), int((tile + 0.7) * im.get_height() / 8.0))
			n += 1.0
	return Color(c.r / n, c.g / n, c.b / n)

## The ground close to the lantern is lit by it, and the room falls away into its own dark.
func _pool() -> void:
	for q in [[Vector2(800, 452), Vector2(980, 330), Color(1.0, 0.62, 0.28, 0.30), true], [Vector2(-60, 560), Vector2(900, 900), Color(0.02, 0.02, 0.03, 0.72), false], [Vector2(1660, 560), Vector2(900, 900), Color(0.02, 0.02, 0.03, 0.72), false]]:
		var t := TextureRect.new()
		t.texture = load("res://assets/art/ui/shop/light.png")
		t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		t.size = q[1]
		t.position = q[0] - q[1] * 0.5 - Vector2(0, lift)
		t.self_modulate = q[2]
		t.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.set_meta("no_flair", true)
		if q[3]:
			var m := CanvasItemMaterial.new()
			m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
			t.material = m
		ground.add_child(t)

var _whole := Rect2()

func _begin(r: String) -> void:
	room = r
	size = Vector2(1600, 1000)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	var T := table()
	far.read(T.far)
	near.read(T.near)
	_sit = TableSet.Cam.new()
	_sit.read(T.far)
	_sit.hz -= lift
	eye = _sit
	fire_at = Vector3(T.fire[0], T.fire[1], T.fire[2])
	var dark := ColorRect.new()
	dark.color = Color(0.02, 0.018, 0.02)
	dark.size = size
	dark.mouse_filter = Control.MOUSE_FILTER_IGNORE
	dark.set_meta("no_flair", true)
	Stage.bleed(dark)
	add_child(dark)
	for n in 6:
		add_child(Node2D.new())
	ground = get_child(1)
	folk = get_child(2)
	blanket = get_child(3)
	shadows = get_child(4)
	things = get_child(5)
	above = get_child(6)
	things.y_sort_enabled = true
	folk.y_sort_enabled = true

var _sit := TableSet.Cam.new()          # the eye at the fire: `far`, or the same a little lower in the picture (lift)
var _near_light: Array = []
var _from_above: TextureRect
var _mats: Array = []                   # the blanket's two pictures

## The mat and what burns in the middle.
func _furnish() -> void:
	var T := table()
	var mat := "blanket_wide" if wide else "blanket_far"
	_soft_shadow(mat)
	for v in [mat, "blanket_near"]:
		if T.has(v):
			var b: Array = T[v]
			_mats.append(_flat(blanket, load(DIR + v + ".webp"), Rect2(b[0], b[1], b[2], b[3]), near if v == "blanket_near" else far, _whole, true))
	fire = CampFire.new()
	folk.add_child(fire)
	fire.setup(T, lamp)
	# leaned over, the fire itself is above the picture: its light still falls in from there, and moves
	for q in [[Vector2(800, -40), Vector2(1900, 900), Color(1.0, 0.55, 0.20, 0.34 if not lamp else 0.16), true], [Vector2(-40, 960), Vector2(1100, 1100), Color(0.03, 0.02, 0.02, 0.62), false], [Vector2(1640, 960), Vector2(1100, 1100), Color(0.03, 0.02, 0.02, 0.62), false]]:
		var t := TextureRect.new()
		t.texture = load("res://assets/art/ui/shop/light.png")
		t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		t.size = q[1]
		t.position = q[0] - q[1] * 0.5
		t.self_modulate = q[2]
		t.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.set_meta("no_flair", true)
		if q[3]:
			var m := CanvasItemMaterial.new()
			m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
			t.material = m
			_from_above = t
		blanket.add_child(t)
		_near_light.append(t)
	see(0.0)

func _flat(on: Node2D, tex: Texture2D, r: Rect2, c: TableSet.Cam, whole: Rect2, lit: bool, over := false) -> MeshInstance2D:
	var m := MeshInstance2D.new()
	m.texture = tex
	m.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	var s := ShaderMaterial.new()
	s.shader = GROUND
	if _fire_map != null:
		s.set_shader_parameter("fire_map", _fire_map)
	s.set_shader_parameter("share", Vector4((r.position.x - whole.position.x) / whole.size.x, (r.position.y - whole.position.y) / whole.size.y, r.size.x / whole.size.x, r.size.y / whole.size.y) if c == far else Vector4(0.5, 0.62, 0.0, 0.0))
	s.set_shader_parameter("tone", Vector3(tone.r, tone.g, tone.b) if lit else Vector3.ONE)
	m.material = s
	on.add_child(m)
	var P := PackedVector3Array()
	var U := PackedVector2Array()
	var I := PackedInt32Array()
	var nx := 20
	var ny := 32
	for y in ny + 1:
		for x in nx + 1:
			var q := Vector2(float(x) / nx, float(y) / ny)
			P.append(place(r.position + q * r.size, c))
			U.append(Vector2(1.0 - q.x, q.y) if over else q)
			if x < nx and y < ny:
				var k := y * (nx + 1) + x
				I.append_array([k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1])
	_flats.append([m, P, U, I, s])
	return m

## What the eye `c` sees at the stage px `s`: a point of the ground, or, too far away for that, of what stands behind it.
func place(s: Vector2, c: TableSet.Cam = null) -> Vector3:
	c = far if c == null else c
	var d := c._r * ((s.x - 800.0) / c.fl) + c._u * (-(s.y - c.hz) / c.fl) + c._f
	if d.y < -0.001:
		var p := c.eye + d * (-c.eye.y / d.y)
		if p.z <= WALL:
			return p
	return c.eye + d * ((WALL - c.eye.z) / maxf(d.z, 0.01))

## The blanket's own soft shadow on the ground round it.
func _soft_shadow(mat: String) -> void:
	if not table().has(mat):
		return
	var b: Array = table()[mat]
	var t := TextureRect.new()
	t.texture = load("res://assets/art/ui/shop/light.png")
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.position = Vector2(b[0] - 60.0, b[1] - 60.0 - lift)
	t.size = Vector2(b[2] + 120.0, b[3] + 160.0)
	t.self_modulate = Color(0.015, 0.012, 0.015, 0.55)
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.set_meta("no_flair", true)
	t.name = "shade"
	ground.add_child(t)

# ================================================================== who sits there
## The company takes its places. `hs`: heroes of the run (Run.living()). Whoever is wide sits inside, whoever carries writing on the left; else in their own order.
func sit(hs: Array) -> void:
	for s in seats:
		if is_instance_valid(s.shade):
			s.shade.queue_free()
		s.queue_free()
	seats = []
	spots = places_for(hs, taken)
	for i in hs.size():
		var at: Vector2 = chair(spots[i])
		var s := CampSeat.new()
		folk.add_child(s)
		var f := far.see(fire_at)
		s.setup(hs[i], spots[i] < 2, f - at, room_light, lamp)
		s.set_meta("at", place(at))
		s.position = at
		seats.append(s)
		_cast(s, at, f)
	see(u)

func chair(k: int) -> Vector2:
	return chairs[k] if k < chairs.size() else SEATS[k]

## The soft shadow someone throws on the ground, away from the light.
func _cast(s: CampSeat, at: Vector2, light: Vector2) -> void:
	var t := Sprite2D.new()
	t.texture = load("res://assets/art/ui/shop/light.png")
	var mid := at + Vector2((s.wide.y - s.wide.x) * 0.5, -6.0)
	var away := (mid - light).normalized()
	var w := s.wide.x + s.wide.y
	t.position = mid + Vector2(away.x * 74.0, 2.0) - Vector2(0, lift)
	t.scale = Vector2(w * 1.55 + 60.0, 92.0) / t.texture.get_size()
	t.self_modulate = Color(0.02, 0.015, 0.02, 0.62 if lamp else 0.72)
	s.shade = t
	ground.add_child(t)

static func places_for(hs: Array, only := []) -> Array:
	var n := mini(hs.size(), 4)
	var open: Array = FILL[n] if only.is_empty() else only
	var best: Array = open.duplicate()
	var low := 1e9
	for p in _orders(open):
		var c := 0.0
		for i in n:
			var id := CampSeat.rig_of(hs[i]).trim_prefix("rest_")
			if WRITTEN.has(id) and p[i] >= 2:
				c += 10.0
			if WIDE.has(id):
				c += 2.0 if p[i] == 0 or p[i] == 3 else 0.0
				for q in n:
					if q != i and WIDE.has(CampSeat.rig_of(hs[q]).trim_prefix("rest_")) and int(p[i]) / 2 == int(p[q]) / 2:
						c += 5.0
			c += 0.1 * absf(float(p[i]) - float(open[i]))
		if c < low - 0.001:
			low = c
			best = p
	return best

static func _orders(a: Array) -> Array:
	if a.size() <= 1:
		return [a.duplicate()]
	var out := []
	for i in a.size():
		var rest := a.duplicate()
		var x = rest.pop_at(i)
		for q in _orders(rest):
			out.append([x] + q)
	return out

## The middle of someone as they sit there (their place is where the figure's own canvas has its middle).
func middle_of(i: int) -> float:
	return chair(spots[i]).x + (seats[i].wide.y - seats[i].wide.x) * 0.5

func place_of(i: int) -> Vector2:
	return chair(spots[i]) - Vector2(0, lift)

## The hero's own cloth before them, in their calling's colour; `over`: the one the eye leans over (cloth_near).
func spread(i: int, over := false, wide_ := false) -> void:            # wide_: spread out for a whole deck to lie on
	var id := ("cloth_deck" if wide_ else "cloth_near") if over else "cloth_%d" % spots[i]
	clear_cloth(id)
	if not table().has(id):
		return
	var b: Array = table()[id]
	var m := _flat(blanket, load(DIR + id + ".webp"), Rect2(b[0], b[1], b[2], b[3]), near if over else far, _whole, true)
	var c: Color = CLOTH.get(String(seats[i].hero.key), Color("6a5c48"))
	if lamp:                              # without a fire's red over them the dyes are duller, and darker
		var g := c.get_luminance()
		c = c.lerp(Color(g, g, g), 0.30) * 0.80
	var hi := 1.55 if not wide_ else 1.22                  # under so many cards it stays back
	m.self_modulate = Color(c.r * hi, c.g * hi, c.b * hi)
	m.set_meta("over", over)
	cloths[id] = m
	_light_on_top()
	see(u)

func clear_cloth(id := "") -> void:
	for k in cloths.keys():
		if id == "" or k == id:
			for f in _flats.duplicate():
				if f[0] == cloths[k]:
					_flats.erase(f)
			cloths[k].queue_free()
			cloths.erase(k)

## The cloth lies under the light that falls in from the fire.
func _light_on_top() -> void:
	for t in _near_light:
		blanket.move_child(t, -1)

# ================================================================== what lies there
## A thing at the stage px `at` of the view it is meant for. Returns the CampThing.
func put(id: String, at: Vector2, over := false, k := 1.0, turn := 0.0) -> CampThing:
	var t := CampThing.new()
	(above if over else things).add_child(t)
	t.lay(id, over, place(at if over else at + Vector2(0, lift), near if over else far), near if over else far, k, turn, shadows)
	t.set_meta("over", over)
	t.home = near if over else _sit
	laid.append(t)
	t.see(eye)
	_show(t)
	return t

func take(t: CampThing) -> void:
	laid.erase(t)
	t.gone()

func take_all(over: bool) -> void:
	for t in laid.duplicate():
		if bool(t.get_meta("over")) == over:
			take(t)

# ================================================================== the eye
## Everything as it is seen from `v` of the way between the fire's side and over the blanket.
func see(v: float) -> void:
	u = v
	eye = _sit if v <= 0.0 else (near if v >= 1.0 else TableSet.Cam.mix(_sit, near, v))
	for f in _flats:
		var V := PackedVector2Array()
		for p in f[1]:
			V.append(eye.see(p))
		var a := []
		a.resize(Mesh.ARRAY_MAX)
		a[Mesh.ARRAY_VERTEX] = V
		a[Mesh.ARRAY_TEX_UV] = f[2]
		a[Mesh.ARRAY_INDEX] = f[3]
		var m := ArrayMesh.new()
		m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
		f[0].mesh = m
	if _mats.size() > 1:                  # the blanket's two pictures pass into one another on the way
		_mats[1].modulate.a = smoothstep(0.30, 0.72, v)
		_mats[1].visible = v > 0.30
		_mats[0].visible = v < 0.99
	for t in _near_light:
		t.modulate.a = smoothstep(0.45, 0.95, v)
		t.visible = v > 0.45
	for k in cloths:
		cloths[k].modulate.a = smoothstep(0.55, 0.95, v) if cloths[k].get_meta("over") else 1.0 - smoothstep(0.05, 0.5, v)
	var sh := ground.get_node_or_null("shade") as CanvasItem
	if sh != null:
		sh.modulate.a = 1.0 - smoothstep(0.0, 0.3, v)
	if fire != null:
		fire.position = eye.see(fire_at)
		var s := eye.scale_at(fire_at) / far.scale_at(fire_at)
		fire.scale = Vector2(s, s)
	for i in seats.size():
		var p: Vector3 = seats[i].get_meta("at")
		seats[i].position = eye.see(p)
		var s2 := eye.scale_at(p) / far.scale_at(p)
		seats[i].scale = Vector2(s2, s2)
		seats[i].visible = v < 0.9
		if is_instance_valid(seats[i].shade):
			seats[i].shade.modulate.a = 1.0 - smoothstep(0.0, 0.25, v)
		seats[i].rest(v >= 0.9)
	for t in laid:
		t.see(eye)
		_show(t)

func _show(t: CampThing) -> void:
	t.alpha(smoothstep(0.62, 0.96, u) if t.get_meta("over") else 1.0 - smoothstep(0.04, 0.42, u))
	t.visible = t.modulate.a > 0.01
	t.shade.visible = t.visible

func going() -> bool:
	return _going != null and _going.is_valid() and _going.is_running()

## The eye goes to the fire's side (0) or over the blanket (1); `then` is called when it is there. At once where nothing should move.
func lean(to: float, then := Callable(), now := false) -> void:
	if _going != null and _going.is_valid():
		_going.kill()
	_then = then
	if now or is_equal_approx(u, to) or TableView.still_eye():
		see(to)
		_there()
		return
	var a := u
	_going = create_tween()
	_going.tween_method(func(t: float): see(lerpf(a, to, t)), 0.0, 1.0, (IN_S if to > a else OUT_S) * absf(to - a)).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	_going.tween_callback(func(): see(to); _there())
	set_meta("to", to)

func _there() -> void:
	var f := _then
	_then = Callable()
	if f.is_valid():
		f.call()

## Any press on the way ends it at once.
func _input(ev: InputEvent) -> void:
	if going() and (ev is InputEventMouseButton or ev is InputEventKey or ev is InputEventJoypadButton) and ev.is_pressed() and not ev.is_echo():
		get_viewport().set_input_as_handled()
		_going.kill()
		see(float(get_meta("to")))
		_there()

func _process(dt: float) -> void:
	if fire == null:
		return
	for f in _flats:
		f[4].set_shader_parameter("power", fire.power)
	for s in seats:
		s.light(fire.power)
	if _from_above != null and _from_above.visible:
		_from_above.self_modulate.a = (0.34 if not lamp else 0.16) * clampf(1.0 + (fire.power - 1.0) * 1.8, 0.0, 1.4)
	for t in laid:
		t.toward(fire.position, (0.55 if u < 0.5 else 0.30) * (0.6 if lamp else 1.0))
		t.light(tone * 1.12, fire.power, bool(t.get_meta("dull", false)))
	# one of them stirs, never two at once
	_next_move -= dt
	if _next_move <= 0.0 and not seats.is_empty() and u < 0.5 and UiFeel.full():
		_mover = (_mover + 1 + randi() % maxi(1, seats.size() - 1)) % seats.size()
		seats[_mover].gesture()
		_next_move = randf_range(6.0, 11.0)

# ================================================================== what is written there
func say(t: String, at: Vector2, fs: int, f: FontFile, col := CREAM, al := HORIZONTAL_ALIGNMENT_CENTER, on: Control = null, w := 360.0) -> Label:
	var l := UiStyle.label(t, fs, f, col)
	l.add_theme_color_override("font_outline_color", Color(0.03, 0.02, 0.02, 0.88))
	l.add_theme_constant_override("outline_size", 7)
	l.horizontal_alignment = al
	l.set_meta("no_flair", true)
	(on if on != null else self).add_child(l)
	l.size = Vector2(w, fs + 8)
	l.position = at - Vector2(w * 0.5 if al == HORIZONTAL_ALIGNMENT_CENTER else (w if al == HORIZONTAL_ALIGNMENT_RIGHT else 0.0), 0)
	return l

## A hero's two glass ampoules, blood over stress, with their figures: [hp label, stress label].
func ampoules(h: Dictionary, at: Vector2, on: Control, seep := false) -> Array:
	var most := Run.max_hp(h)
	var out := []
	for b in [["hp", 0.0, float(h.hp) / most, "%d/%d" % [int(h.hp), most]], ["stress", 24.0, float(h.stress) / 200.0, str(int(h.stress))]]:
		var g := Panel.new()
		var sb := StyleBoxFlat.new()
		sb.bg_color = Color(0.74, 0.68, 0.55, 0.42)
		sb.set_corner_radius_all(9)
		g.add_theme_stylebox_override("panel", sb)
		g.position = at + Vector2(4, b[1] + 5)
		g.size = Vector2(66, 14)
		g.mouse_filter = Control.MOUSE_FILTER_IGNORE
		g.set_meta("no_flair", true)
		on.add_child(g)
		var bar := InkBar.make(b[0], at + Vector2(0, b[1]), Vector2(104, 24), b[2], seep, b[0] == "hp" and int(h.hp) <= 0)
		on.add_child(bar)
		var l := say(b[3], at + Vector2(109, b[1]), 18, UiStyle.font_sc, CREAM if b[0] == "hp" else VIOLET, HORIZONTAL_ALIGNMENT_LEFT, on, 110.0)
		l.set_meta("bar", bar)
		out.append(l)
	return out
