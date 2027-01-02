class_name SettingOut
extends Control
## The table before an open door (Cole, 2026-12-30: a menu is a place, not a sheet of parchment): "prepare for descent" and "press on". The church stands behind with the chosen world's door open before us,
## the company waits beside it, and everything that is chosen lies on the table: the rulers' likenesses, the five commissions, each hero's pack, the vow, the supplies, and the key on its cushion, which is the way on.
## Every word is written on a thing (LaidInk). RunUI builds it (show_prepare, show_threshold) and says what a press does; nothing here changes the game.
## Drawn by art/abbey_mock/ink3/menus_set.py: halls, the table bare and laid; `J.cut` names the pieces of the laid table that may be there or not.

const DIR := "res://assets/art/ui/setting_out/"
const DRAWN := Vector2(2400, 1250)
const AT := Vector2(-400, -125)
const CREAM := Color("f3e8cb")
const GILT := Color("f0c672")
const INK := Color("2e1c14")
const REDINK := Color("84190f")
const PALE := Color("cdb4e4")
const GLOW := {"drowned": "7ab8c0", "rime": "9ac8f0", "foundry": "ff8a3a", "baths": "f0d8b0", "pits": "e8c040", "pyre": "a070ff", "spire": "f0e0a0", "fleet": "c8e0f0", "barrow": "a8b890", "silence": "f0f4ff",
	"coast": "a8b8c8", "hive": "e8c050", "sky": "b8a0ff", "mire": "9ad050", "garden": "d0a0d8", "great": "8f7dff"}
const COMS := {"hunt": "hunt", "road": "road", "purge": "purge", "delve": "delve", "escort": "escort"}
## Where they stand, metres from the middle: who comes first stands nearest the door.
const STAND := {1: [1], 2: [1, 2], 3: [1, 2, 0], 4: [0, 1, 2, 3]}
const PLACE := [-2.10, -1.10, 1.14, 2.14]       # as they are seen; they stand nearer than the door by DEEP
const DEEP := 12.62                 # how far off, metres: near enough behind the table that it hides their shins (at 13 their soles ended on its far edge: figures on a shelf)
const MIDDLE := -1.94
static var _held := {}
static var J := {}

var ui: RunUI
var world := ""
var kind := "full"              # which laid table: full (setting out), press
var cam := TableSet.Cam.new()
var back: Node2D                # church and company: kept while only the table changes
var table: Node2D
var faces: Node2D                # the rulers' pictures, over the door's light
var glow: Node2D                 # the door's light, over everything on the table
var marks: Node2D               # light on what is chosen or pointed at
var words: Control
var hits: Control
var ink: LaidInk
var nets: Array = []
var _faces := {}

static func has(w: String) -> bool:
	return ResourceLoader.exists(DIR + "hall_%s.webp" % w) and ResourceLoader.exists(DIR + "desk_full.webp")

static func data() -> Dictionary:
	if J.is_empty():
		J = Lighting._json(DIR + "desk.json")
		J.press.cut.home[1] = maxf(J.press.cut.home[1], J.press.cut.hero_3[3] + 6.0)      # the lantern's own bit of table begins under the last name, or it lay over its lower edge as a dark band
		if ResourceLoader.exists(DIR + "desk_homes.webp"):
			var H: Dictionary = Lighting._json(DIR + "desk_home.json")      # coming home: the same table, seen from the same place
			J["home"] = H.home
			if H.has("turned"):                                            # and the slip for what they left below, when they turned back
				J["turned"] = H.turned
	return J

static func tex(n: String) -> Texture2D:
	if not _held.has(n):
		_held[n] = load(DIR + n + ".webp")
	return _held[n]

## Its pictures are let go (another place is entered).
static func let_go() -> void:
	_held.clear()

func setup(u: RunUI, w: String, k: String) -> SettingOut:
	ui = u
	world = w
	kind = k
	size = Vector2(1600, 1000)
	theme = UiStyle.note_theme()
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	cam.read(data().cam)
	for n in _held.keys():
		if String(n).begins_with("hall_") and n != "hall_" + w:
			_held.erase(n)
	back = Node2D.new()
	table = Node2D.new()
	marks = Node2D.new()
	glow = Node2D.new()
	faces = Node2D.new()
	for q in [back, table, glow, faces, marks]:
		add_child(q)
	if w == "great":                              # what turns behind the great door, seen through the clear doorway of the picture
		var r: Array = Lighting._json(DIR + "hall_great.json").swirl
		back.add_child(GreatDoor.swirl(Rect2(r[0], r[1], r[2] - r[0], r[3] - r[1]).grow(4.0), 1.0, Color8(28, 25, 40)))
	_whole(back, "hall_" + w)
	if w == "great":
		var r: Array = GreatDoor.data("hall_great").swirl
		back.add_child(GreatDoor.mist(Rect2(r[0], r[1], r[2] - r[0], r[3] - r[1])))
	return self

func _whole(on: Node, n: String) -> TextureRect:
	var t := TextureRect.new()
	t.texture = tex(n)
	t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.set_meta("no_flair", true)
	Stage.centre(t, DRAWN)
	on.add_child(t)
	return t

# ------------------------------------------------------------------ the table and what lies on it
func lay_table(bare := "desk_bare") -> void:
	_whole(table, bare)
	var d := _whole(glow, "desk_door")           # the door's light along its far edge
	d.material = _add()
	d.self_modulate = Color(String(GLOW.get(world, "808080"))) * 0.85

static func _add() -> CanvasItemMaterial:
	var m := CanvasItemMaterial.new()
	m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	return m

## A piece of a laid table, set down on the bare one.
func piece(name: String, from := "", dye := Color(0, 0, 0, 0)) -> TextureRect:
	var k := from if from != "" else kind
	if not packs and not J[k].cut.has(name):
		k = "full"
	var c: Array = (P if packs else J)[k].cut[name]
	var t := tex(("pack_" if packs else "desk_") + ("homes" if k == "home" else k))
	var px := t.get_width() / DRAWN.x
	var a := AtlasTexture.new()
	a.atlas = t
	a.region = Rect2((Vector2(c[0], c[1]) - AT) * px, Vector2(c[2] - c[0], c[3] - c[1]) * px)
	var r := TextureRect.new()
	r.texture = a
	r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	r.stretch_mode = TextureRect.STRETCH_SCALE
	r.position = Vector2(c[0], c[1])
	r.size = Vector2(c[2] - c[0], c[3] - c[1])
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.set_meta("no_flair", true)
	var m := ShaderMaterial.new()
	m.shader = preload("res://shaders/dyed.gdshader")
	m.set_shader_parameter("dye", Vector3(dye.r, dye.g, dye.b))
	m.set_shader_parameter("dyed", dye.a)
	m.set_shader_parameter("region", Vector4(a.region.position.x / t.get_width(), a.region.position.y / t.get_height(), a.region.size.x / t.get_width(), a.region.size.y / t.get_height()))
	m.set_shader_parameter("melt", 9.0 / DRAWN.y)
	r.material = m
	table.add_child(r)
	return r

func spot(name: String, from := "") -> Rect2:
	var s: Dictionary = P[from if from != "" else "tied"].spots if packs else J[from if from != "" else kind].spots
	if not s.has(name):
		s = P["bare"].spots if packs else J["full"].spots
	var v = s[name]
	if v is Dictionary:
		var r := Rect2(Vector2(v.poly[0][0], v.poly[0][1]), Vector2.ZERO)
		for q in v.poly:
			r = r.expand(Vector2(q[0], q[1]))
		return r
	return Rect2(v[0], v[1], v[2] - v[0], v[3] - v[1])

## The ruler painted on their board: head and shoulders, in the light that falls there.
func likeness(i: int, key: String, on: bool) -> void:
	piece("ruler_%d" % i, "full" if on else "press")
	var path := "res://assets/art/rigs_li/%s/full.webp" % key
	if not ResourceLoader.exists(path):
		return
	var b: Dictionary = J["full"].spots["ruler_%d" % i]
	var t: Texture2D = load(path)
	var r := head_of(key, t, float(b.size[0]) / float(b.size[1]))
	var P := PackedVector2Array()
	var U := PackedVector2Array()
	for q in b.poly:
		P.append(Vector2(q[0], q[1]))
	for q in b.arch:
		U.append(r.position + Vector2(q[0], q[1]) * r.size)
	var ground := Polygon2D.new()
	ground.polygon = P
	ground.color = Color(0.115, 0.075, 0.055)
	faces.add_child(ground)
	var p := Polygon2D.new()
	p.polygon = P
	p.uv = U
	p.texture = t
	p.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	p.color = Color(1.08, 0.97, 0.82) if on else Color(0.86, 0.77, 0.67)
	faces.add_child(p)
	var rim := Line2D.new()                       # the frame's own shadow on the picture
	rim.points = P
	rim.closed = true
	rim.width = 9.0
	rim.default_color = Color(0.03, 0.015, 0.01, 0.45)
	rim.joint_mode = Line2D.LINE_JOINT_ROUND
	faces.add_child(rim)
	var edge := rim.duplicate()
	edge.width = 3.0
	edge.default_color = Color(0.03, 0.015, 0.01, 0.9)
	faces.add_child(edge)

## Which part of a figure's whole picture shows its head and shoulders, `wide` times as wide as high: picture px.
const FRAMES := {"drowned_king": [0.22, -0.17, 0.56], "bell_below": [0.05, -0.05, 0.9], "mother_of_brine": [0.12, 0.0, 0.76]}
static func head_of(key: String, t: Texture2D, wide: float) -> Rect2:
	var j: Dictionary = Data._load_json(BoneRig.path_for(key)) if BoneRig.has_rig(key) else {}
	var cw := float(j.canvas[0]) if j.has("canvas") else float(t.get_width())
	var ch := float(j.canvas[1]) if j.has("canvas") else float(t.get_height())
	var fb: Array = j.get("full_box", [0, 0, t.get_width(), t.get_height()])
	var px := t.get_width() / float(fb[2])
	var g: Array = FRAMES.get(key, [])
	var x := cw * 0.12
	var y := ch * 0.02
	var w := cw * 0.76
	if not g.is_empty():
		x = cw * float(g[0])
		y = ch * float(g[1])
		w = cw * float(g[2])
	else:
		for l in j.get("layers", []):
			if String(l.bone) == "head":
				var m := maxf(l.size[0], l.size[1])
				w = clampf(m * 1.75, cw * 0.34, cw * 0.80)
				x = float(l.pos[0]) + float(l.size[0]) * 0.5 - w * 0.5
				y = float(l.pos[1]) + float(l.size[1]) * 0.5 - w / wide * 0.40
				break
	var h := w / wide
	y = minf(y, float(fb[1]) + float(fb[3]) * 0.97 - h)
	return Rect2((x - float(fb[0])) * px, (y - float(fb[1])) * px, w * px, h * px)

# ------------------------------------------------------------------ who stands there
func company(hs: Array) -> void:
	var at: Array = STAND[clampi(hs.size(), 1, 4)]
	for i in mini(hs.size(), 4):
		_stand(hs[i], int(at[i]))

## Where hero `i` of `n` has their place on the table.
static func seat(i: int, n: int) -> int:
	return int(STAND[clampi(n, 1, 4)][i])

func _stand(h: Dictionary, s: int) -> void:
	var far := cam.scale_at(Vector3(MIDDLE, 0.0, 13.0)) / cam.scale_at(Vector3(MIDDLE, 0.0, DEEP))      # they come nearer where they stand on the stage, not apart
	var p := Vector3(MIDDLE + PLACE[s] * far, 0.0, DEEP + 0.08 * float(absf(PLACE[s]) > 1.2))
	var foot := cam.see(p)
	var key := String(h.key)
	if String(h.get("subclass", "")) != "" and BoneRig.has_rig("%s__%s" % [h.key, h.subclass]):
		key = "%s__%s" % [h.key, h.subclass]
	var sh := Sprite2D.new()
	sh.texture = load("res://assets/art/ui/shop/light.png")
	sh.position = foot + Vector2(0, -4)
	sh.scale = Vector2(250, 56) / sh.texture.get_size()
	sh.modulate = Color(0.01, 0.01, 0.02, 0.85)
	back.add_child(sh)
	if not BoneRig.has_rig(key) or DisplayServer.get_name() == "headless":
		return
	var left := s >= 2                             # those on the right of the door look back toward it
	var r := figure(ui, back, key, str(h.get("id", h.get("name", key))), cam.scale_at(p) * 1.5 / 325.0, left, int(h.get("attuned", 0)))      # as tall as the drawings were laid out for (menus_mock.hero)
	r.position += foot
	var m := ShaderMaterial.new()
	m.shader = preload("res://shaders/hero_at_door.gdshader")
	var g := Color(String(GLOW.get(world, "7ab8c0")))
	m.set_shader_parameter("door", Vector3(g.r, g.g, g.b) * 0.95)
	m.set_shader_parameter("side", -1.0 if left else 1.0)
	m.set_shader_parameter("feet", float(r.get_meta("feet")))
	r.material = m
	# the candles and the lamp on the table throw them back over the floor, toward the wall
	cast(back, r, foot, clampf(PLACE[s] * 0.30, -0.62, 0.62), 0.34, 0.62)
	back.add_child(r)

## A figure's shadow on the floor: the same figure, lying down behind it and leaning away from the light. `r`: its sprite, in place already; `foot`: where it stands.
static func cast(on: Node, r: Sprite2D, foot: Vector2, lean: float, long: float, deep: float) -> Sprite2D:
	var f := Sprite2D.new()
	f.centered = false
	f.texture = r.texture
	f.flip_h = r.flip_h
	f.offset = Vector2(-(foot.x - r.position.x) / r.scale.x, -float(r.get_meta("feet")) * r.texture.get_size().y)
	f.position = foot
	f.scale = r.scale * Vector2(1.05, long)
	f.skew = lean
	f.modulate = Color(0.012, 0.010, 0.018, deep)
	on.add_child(f)
	return f

## A figure at ease, alive in a picture of its own (`on` holds that): its place is where its feet are. `k`: stage px for one px of its drawing.
static func figure(u: RunUI, on: Node, key: String, id: String, k: float, turned: bool, attuned := 0) -> Sprite2D:
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	var fine := clampf(LaidInk.window_scale(u), 1.0, 2.0)
	var pad := 40.0
	var cv := Vector2(j.canvas[0], j.canvas[1])
	var vp := SubViewport.new()
	vp.transparent_bg = true
	vp.size = Vector2i(((cv + Vector2(pad, pad) * 2.0) * k * fine).ceil())
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var bone := BoneRig.new()
	bone.setup(key, cv * k * fine)
	bone.base_offset = Vector2(pad, pad) * k * fine
	bone.offset = bone.base_offset
	if j.has("variants"):
		bone.set_variant(Data.ELEMENTS[clampi(attuned, 0, Data.ELEMENTS.size() - 1)])
	vp.add_child(bone)
	var fig := HubFigure.new()
	vp.add_child(fig)
	fig.setup(bone, key, id, k * fine)
	on.add_child(vp)
	var r := Sprite2D.new()
	r.centered = false
	r.texture = vp.get_texture()
	r.scale = Vector2.ONE / fine
	r.flip_h = turned
	var box: Array = j.get("ink", [0, 0, cv.x, cv.y])
	var fx := ((float(box[0]) + float(box[2])) * 0.5 + pad) * k
	r.position = -Vector2((cv.x + pad * 2.0) * k - fx if turned else fx, (float(j.ground) + pad) * k)
	r.set_meta("feet", (float(j.ground) + pad) / (cv.y + pad * 2.0))
	return r

# ------------------------------------------------------------------ words
func begin_words() -> void:
	words = Control.new()
	words.size = size
	words.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(words)
	hits = Control.new()
	hits.size = size
	hits.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(hits)
	nets = []

func end_words() -> void:
	ink = LaidInk.new().setup(self, [words])
	ink.fine = 1.6
	ink.anew = true
	ink.nets = nets
	add_child(ink)
	move_child(hits, -1)

## Lines on a thing of the picture: [words, stage px, colour, italic]. A line too long for what it is written on is written smaller, then narrower. `tall`: how much longer the letters are drawn, to be read lying down.
func write(name: String, lines: Array, tall := 1.0, al := HORIZONTAL_ALIGNMENT_CENTER, from := "") -> void:
	var f: Array = P["tied"].face.get(name, []) if packs else J[from if from != "" else kind].face.get(name, J["full"].face.get(name, []))
	if f.is_empty() or lines.is_empty():
		return
	WrittenOn.lay(words, nets, WrittenOn.net(f, cam), lines, tall, al, name)

## A little inked hand at the left of what is written on a card that can be pressed: the same hand every way on has in this game. Cards without it only tell.
func point_to(name: String) -> void:
	var r := spot(name)
	var h := Sprite2D.new()
	h.texture = load("res://assets/art/ui/ink/hand_l.png")
	h.scale = Vector2.ONE * 32.0 / h.texture.get_width()
	h.position = Vector2(r.position.x - 26.0, r.get_center().y + 2.0)        # on the wood before the card, as before every other way out
	h.modulate = CREAM
	hits.add_child(h)

## Painted straight on the wood: a few words beside a thing.
func paint(t: String, at: Vector2, fs: int, col := CREAM, al := HORIZONTAL_ALIGNMENT_LEFT, it := false, wide := 220.0) -> Label:
	var l := UiStyle.label(t, fs, UiStyle.font_it if it else UiStyle.font_sc, col)
	l.horizontal_alignment = al
	l.size = Vector2(wide, fs + 8)
	l.position = at - Vector2({HORIZONTAL_ALIGNMENT_LEFT: 0.0, HORIZONTAL_ALIGNMENT_CENTER: wide * 0.5, HORIZONTAL_ALIGNMENT_RIGHT: wide}[al], 0)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	l.set_meta("no_flair", true)
	hits.add_child(l)
	var e := cam
	return LaidInk.paint(l, func(): return e, 0.8, 0.8)

## A glass of blood or of black bile lying under a hero's slip, with its figure.
func glass(k: String, at: Vector2, frac: float, t: String) -> void:
	var g := Panel.new()                         # pale behind the glass, as at the camp: on the dark wood it could not be seen
	var sb := StyleBoxFlat.new()
	sb.bg_color = Color(0.74, 0.68, 0.55, 0.42)
	sb.set_corner_radius_all(9)
	g.add_theme_stylebox_override("panel", sb)
	g.position = at + Vector2(4, 5)
	g.size = Vector2(63, 13)
	g.mouse_filter = Control.MOUSE_FILTER_IGNORE
	g.set_meta("no_flair", true)
	var sh := Sprite2D.new()                       # it lies on the wood: its shadow under it
	sh.texture = load("res://assets/art/ui/shop/light.png")
	sh.position = at + Vector2(54, 19)
	sh.scale = Vector2(190, 34) / sh.texture.get_size()
	sh.modulate = Color(0.02, 0.01, 0.008, 0.85)
	hits.add_child(sh)
	hits.add_child(g)
	hits.add_child(InkBar.make(k, at, Vector2(100, 23), frac, false, false))
	paint(t if t != "0" else "none", at + Vector2(106, -4), 21 if t != "0" else 18, Color("fff3d8") if k == "hp" else Color("e2cdf6"))

# ------------------------------------------------------------------ light and hands
static func glow_at(r: Rect2) -> Sprite2D:
	var g := Sprite2D.new()
	g.texture = load("res://assets/art/ui/shop/light.png")
	g.material = _add()
	g.position = r.get_center()
	g.scale = r.size * Vector2(1.9, 2.1) / g.texture.get_size()
	g.modulate = Color(1.0, 0.70, 0.34, 1.0)
	return g

func shine(r: Rect2, a: float, on: Node = null) -> Sprite2D:
	var g := glow_at(r)
	g.modulate.a = a
	(on if on != null else marks).add_child(g)
	return g

## `b`, one of RunUI's own buttons, becomes the thing itself: nothing of it is seen but the light that falls there when it is pointed at.
func hand(b: Button, r: Rect2, lit := 0.30) -> Button:
	for s in ["normal", "hover", "pressed", "focus", "disabled", "hover_pressed"]:
		b.add_theme_stylebox_override(s, StyleBoxEmpty.new())
	for c in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color", "font_disabled_color", "font_hover_pressed_color"]:
		b.add_theme_color_override(c, Color(0, 0, 0, 0))
	b.clip_text = true
	b.set_meta("no_flair", true)
	b.position = r.position
	b.size = r.size
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	if lit > 0.0:
		var g := shine(r, 0.0)
		b.mouse_entered.connect(func(): if not b.disabled: g.create_tween().tween_property(g, "modulate:a", lit, 0.12))
		b.mouse_exited.connect(func(): g.create_tween().tween_property(g, "modulate:a", 0.0, 0.2))
	return b

static func join(a: Rect2, b: Rect2, by := 4.0) -> Rect2:
	return a.merge(b).grow(by)

# ------------------------------------------------------------------ pressing on: what was won, the way home
## So many Ostia, in stacks: the nearest of the drawn heaps.
func heap(n: int, of := "heap") -> void:
	if n <= 0:
		return
	var all: Dictionary = Lighting._json(DIR + of + "s.json")
	var best := ""
	for k in all:
		if best == "" or absf(log(float(k)) - log(float(n))) < absf(log(float(best)) - log(float(n))):
			best = k
	if best == "":
		return
	var b: Array = all[best]
	var t := TextureRect.new()
	t.texture = tex(of + "_" + best)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_SCALE
	var full := Vector2(b[2] - b[0], b[3] - b[1])
	var z := 0.76 if of == "heap" else 0.74
	var right := (spot("won").position.x if of == "heapc" else 0.0) - 4.0                    # coming home it stands beside its slip, and never on what is written there
	if of == "heapc":
		z = minf(z, 168.0 / full.x)
	t.size = full * z                             # it stands clear of the names behind it
	t.position = Vector2(b[0] + full.x * (1.0 - z) * 0.5 if of == "heap" else right - t.size.x, b[3] - t.size.y - (14.0 if of == "heap" else 20.0))
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.set_meta("no_flair", true)
	table.add_child(t)

func lantern() -> void:
	var h := spot("home")
	shine(Rect2(h.get_center() - Vector2(210, 120), Vector2(420, 300)), 0.42, glow)      # it lights the wood about it, and the names there, all alike
	var l := CampFire.new()
	table.add_child(l)
	l.setup(CampScene.table(), true)
	l.position = Vector2(h.get_center().x, h.end.y - 24)
	l.scale = Vector2.ONE * 1.08

# ------------------------------------------------------------------ the decks, seen from over the table
static var P := {}
func J_packs() -> Dictionary:
	return P

func setup_packs(u: RunUI) -> SettingOut:
	ui = u
	if P.is_empty():
		P = Lighting._json(DIR + "pack.json")
	size = Vector2(1600, 1000)
	theme = UiStyle.note_theme()
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	cam.read(P.cam)
	packs = true
	back = Node2D.new()
	table = Node2D.new()
	marks = Node2D.new()
	for q in [back, table, marks]:
		add_child(q)
	return self

var packs := false
var tags_in := false             # how many there are of a card stands on its own corner, not beside it: its neighbour would lie on it
func dyed_ground(c: Color) -> void:
	var t := _whole(table, "pack_bare")
	var m := ShaderMaterial.new()
	m.shader = preload("res://shaders/dyed.gdshader")
	m.set_shader_parameter("dye", Vector3(c.r, c.g, c.b) * 0.40)
	m.set_shader_parameter("dyed", 1.0)
	t.material = m

## The deck's cards lie on the cloth, one of each, with how many there are of it.
## out: how many of a card are out of this fight. leaf: one leaf of a long deck, always three rows of six (DeckTable.LEAF), so that a card keeps its size and place.
func cards(order: Array, count: Dictionary, out := {}, leaf := false) -> void:
	var rows := 3 if leaf or order.size() > 12 else 2
	var cols := 6 if leaf else 3 if order.size() in [5, 6] else maxi(4, ceili(order.size() / float(rows)))
	var gap := 262.0 if cols <= 4 else 176.0 if leaf else 1090.0 / cols
	var wide := minf(gap - 26.0, 184.0) if rows == 2 else minf(gap - 20.0, 124.0)      # the last row ends above the sewn border (y 800)
	var step := 262.0 if rows == 2 else 184.0
	var first := 386.0 if rows == 2 else 336.0
	var light := {"lamp": Vector3(MIDDLE, 1.95, 10.75), "color": Color(1.0, 0.88, 0.72), "power": 1.25, "reach": 2.0, "fill": 0.34}
	for i in order.size():
		var at := Vector2((948.0 if leaf else 960.0) + (i % cols - (cols - 1) * 0.5) * gap, first + int(i / cols) * step)
		var p := cam.at(at, 0.812)
		var c := CardLie.new()
		add_child(c)
		c.lay(ui.main, order[i], {"cam": cam, "at": p, "yaw": [0.03, -0.04, 0.02, -0.02, 0.05, -0.03, 0.02, 0.04][i % 8], "w": wide / cam.scale_at(p), "light": light, "seed": i, "wear": 0.6, "small": rows == 3})
		var sc := 1.75
		var r := Rect2(at - Vector2(UiCard.W, UiCard.H) * sc * 0.5, Vector2(UiCard.W, UiCard.H) * sc)
		r.position.x = clampf(r.position.x, 330.0, 1590.0 - r.size.x)
		r.position.y = clampf(r.position.y, 20.0, 985.0 - r.size.y)
		var tag := clampf(wide / 200.0, 0.62, 0.95)
		if int(count[order[i]]) > 1:
			WrittenOn.count(self, int(count[order[i]]), at + (Vector2(wide * 0.5 - 8.0, -wide * 0.68 + 19.0) if tags_in else Vector2(wide * 0.5 + 31.0 * tag, -wide * 0.52)), tag)      # both tags hang outside the card's right edge, one under the other
		var gone := int(out.get(order[i], 0))
		if gone > 0:                                  # exhausted: the card lies darkened, or says how many of it are out
			if gone >= int(count[order[i]]):
				c.modulate = Color(0.42, 0.38, 0.36)
			WrittenOn.count(self, gone, at + Vector2(wide * 0.5 + 31.0 * tag, -wide * 0.52 + 46.0 * tag), tag, "out" if gone >= int(count[order[i]]) else "%d out" % gone)
		_held_up(order[i], c, r, sc, Rect2(at - Vector2(wide, wide * 1.36) * 0.5, Vector2(wide, wide * 1.36)))

## Pointed at, a card comes up to be read; once it is there its real face stands in its place and answers for its words.
func _held_up(cid: String, c: CardLie, up: Rect2, sc: float, rest: Rect2) -> void:
	var b := Control.new()
	b.position = rest.position
	b.size = rest.size
	hits.add_child(b)
	var cv: UiCard = ui._card(cid, up.position, sc, Callable(), self)
	cv.z_index = 31
	cv.modulate = CardLie.HELD
	cv.visible = false
	cv.set_meta("no_flair", true)
	var down := func():
		cv.visible = false
		c.z_index = 0
		c.raise(Rect2(), 0.16)
	b.mouse_entered.connect(func():
		c.z_index = 30
		c.raise(up, 0.14).tween_callback(func(): cv.visible = b.get_global_rect().has_point(b.get_global_mouse_position())))
	b.mouse_exited.connect(func(): if not cv.visible: down.call())
	cv.mouse_exited.connect(down)
