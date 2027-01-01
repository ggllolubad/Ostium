class_name WrittenOn
extends RefCounted
## Lines of words on a thing that is drawn in a scene, and the things of the pages that were parchment (assets/art/ui/page, art/abbey_mock/ink3/menus_things.py).
## `lay` puts labels on a flat sheet and gives LaidInk the net through which they lie on that thing's face.

const DIR := "res://assets/art/ui/page/"
const STOP := "res://assets/art/ui/stop/"
const NX := 8
const NY := 6
static var T := {}

## The places on the stage of a face's net, from its four corners in metres (far left, far right, near right, near left as they are read).
static func net(face: Array, cam: TableSet.Cam, move := Vector2.ZERO, about := Vector2.ZERO, k := 1.0) -> Array:
	var P: Array = face.map(func(q): return Vector3(q[0], q[1], q[2]))
	var out := []
	if P.size() > 4:                                       # a curled sheet brings rows of its own, nine points in each
		for q in P:
			out.append(about + (cam.see(q) - about) * k + move)
		return out
	for j in NY + 1:
		for i in NX + 1:
			var a := i / float(NX)
			out.append(about + (cam.see((P[0] as Vector3).lerp(P[1], a).lerp((P[3] as Vector3).lerp(P[2], a), j / float(NY))) - about) * k + move)
	return out

## A part of the clear sheet for one face, and its net: whatever is laid out in this rectangle is seen on that face. `tall`: how much longer it is drawn, to be read lying down.
static func leaf(nets: Array, S: Array, tall := 1.25) -> Rect2:
	var ny: int = S.size() / (NX + 1) - 1
	var at := func(i: int, j: int) -> Vector2: return S[j * (NX + 1) + i]
	var w: float = ((at.call(NX, 0) - at.call(0, 0)).length() + (at.call(NX, ny) - at.call(0, ny)).length()) * 0.5
	var h := 0.0
	for j in ny:
		h += ((at.call(0, j + 1) - at.call(0, j)).length() + (at.call(NX, j + 1) - at.call(NX, j)).length()) * 0.5 * tall
	var c: Vector2 = (at.call(0, 0) + at.call(NX, 0) + at.call(0, ny) + at.call(NX, ny)) * 0.25
	var r := Rect2(c - Vector2(w, h) * 0.5, Vector2(w, h))
	while nets.any(func(q): return Rect2(q.flat[0], q.flat[1], q.flat[2], q.flat[3]).intersects(r)):     # each is written on its own part of the clear sheet
		r.position.y += 7.0
	var pts := []
	for q in S:
		pts.append_array([q.x, q.y])
	nets.append({"flat": [r.position.x, r.position.y, r.size.x, r.size.y], "n": [NX, ny], "p": pts})
	return r

## Lines: [words, stage px, colour, italic or a font of its own]. One too long for what it is written on is written smaller, then narrower.
static func lay(words: Control, nets: Array, S: Array, lines: Array, tall := 1.25, al := HORIZONTAL_ALIGNMENT_CENTER, name := "") -> void:
	if S.is_empty() or lines.is_empty():
		return
	var r := leaf(nets, S, tall)
	words = frame(words, r)
	r.position = Vector2.ZERO
	var w := r.size.x
	var tot := 0.0
	for l in lines:
		tot += float(l[1]) * 1.10
	var fit := minf(1.0, r.size.y * 1.04 / maxf(tot, 1.0))          # as many lines as there are, none cut off
	if fit < 1.0:
		lines = lines.map(func(l): return [l[0], float(l[1]) * fit] + l.slice(2))
		tot *= fit
	var y := r.position.y + (r.size.y - tot) * 0.5
	for i in lines.size():
		var l: Array = lines[i]
		var font: Font = l[3] if l.size() > 3 and l[3] is Font else (UiStyle.font_it if l.size() > 3 and l[3] else UiStyle.font_sc)
		var fs := int(l[1])
		while fs > int(l[1] * 0.80) and font.get_string_size(l[0], HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > w * 0.90:
			fs -= 1
		var wide := font.get_string_size(l[0], HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x + 2.0
		var b := pen(words, String(l[0]), fs, font, l[2])
		if name != "":
			b.name = "%s_%d" % [name, i]
		b.horizontal_alignment = al
		var nar := minf(1.0, w * 0.92 / wide)
		b.scale = Vector2(nar, 1.0)
		b.size = Vector2(w / nar, fs * 1.3)
		b.position = Vector2(r.position.x, y - fs * 0.02 + (float(l[1]) - fs) * 0.5)      # a line's capitals stand low in its height: a little higher and the first one touched the card's upper edge
		y += float(l[1]) * 1.10

## What is written inside this never runs out over the rim of its thing.
static func frame(on: Control, r: Rect2) -> Control:
	var c := Control.new()
	c.clip_contents = true
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.set_meta("no_flair", true)
	on.add_child(c)
	c.position = r.position
	c.size = r.size
	return c

## One label with no margins, in the tree already: out of it a label is as wide as the plain font would make it.
static func pen(on: Control, t: String, fs: int, font: Font, col: Color) -> Label:
	var b := UiStyle.label(t, fs, font, col)
	b.add_theme_stylebox_override("normal", StyleBoxEmpty.new())
	b.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.set_meta("no_flair", true)
	on.add_child(b)
	return b

static func sheet(on: Control) -> Control:
	var c := Control.new()
	c.size = Vector2(1600, 1000)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	on.add_child(c)
	return c

# ------------------------------------------------------------------ the things
static func things() -> Dictionary:
	if T.is_empty() and FileAccess.file_exists(DIR + "things.json") or T.is_empty() and ResourceLoader.exists(DIR + "sign.webp"):
		T = Lighting._json(DIR + "things.json")
		if FileAccess.file_exists(STOP + "things.json") or ResourceLoader.exists(STOP + "shrine.webp"):      # the shrine, the strongbox and what is offered there (stop_things.py)
			var S: Dictionary = Lighting._json(STOP + "things.json")
			for k in S:
				T[k] = S[k]
				T[k]["dir"] = STOP
	return T

static func file(id: String) -> String:
	return String(things()[id].get("dir", DIR)) + id

static func known(id: String) -> bool:
	return things().has(id) and ResourceLoader.exists(file(id) + ".webp")

## A thing at its own place (its scale 1 is the size it was drawn for), its shadow under it.
static func thing(id: String, tint := Color.WHITE, shaded := true, dye := Color(0, 0, 0, 0)) -> Node2D:
	var d: Dictionary = things()[id]
	var g := Node2D.new()
	g.position = Vector2(d.at[0], d.at[1])
	if shaded:
		var s := Sprite2D.new()
		SpoilsThing._sprite(s, load(file(id) + "_s.webp"), d.so, d.sw)
		var mt := ShaderMaterial.new()
		mt.shader = CampThing.SHADE
		s.material = mt
		s.name = "shade"
		g.add_child(s)
	var p := Sprite2D.new()
	SpoilsThing._sprite(p, load(file(id) + ".webp"), d.o, d.w)
	p.modulate = tint
	p.name = "pic"
	if dye.a > 0.0:
		var m := ShaderMaterial.new()
		m.shader = preload("res://shaders/dyed.gdshader")
		m.set_shader_parameter("dye", Vector3(dye.r, dye.g, dye.b))
		m.set_shader_parameter("dyed", dye.a)
		p.material = m
	g.add_child(p)
	return g

static func box(id: String, at: Vector2, k := 1.0) -> Rect2:
	var d: Dictionary = things()[id]
	return Rect2(at + Vector2(d.o[0], d.o[1]) * k, Vector2(d.w[0], d.w[1]) * k)

## A card that stands or leans in a scene: its face is drawn once into a picture and laid on these four corners (metres).
static func card(on: Node, main: Node, cid: String, corners: Array, cam: TableSet.Cam, tint := Color.WHITE, small := false) -> void:
	if DisplayServer.get_name() == "headless":
		return
	var vp := SubViewport.new()
	vp.transparent_bg = true
	vp.disable_3d = true
	vp.size = Vector2i(Vector2(UiCard.W, UiCard.H) * 3.0)
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	vp.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	on.add_child(vp)
	var u := UiCard.new()
	u.small = small                       # larger words, and no flavour: it is only to be recognised here
	u.setup(main, -1, -1, cid)
	u.scale = Vector2(3, 3)
	vp.add_child(u)
	u.base_y = 0.0
	if u._halo != null:
		u._halo.visible = false
	var S := net(corners, cam)
	var pts := []
	for q in S:
		pts.append_array([q.x, q.y])
	var mi := MeshInstance2D.new()
	mi.mesh = LaidInk._mesh([{"flat": [LaidInk.SHEET.position.x, LaidInk.SHEET.position.y, LaidInk.SHEET.size.x, LaidInk.SHEET.size.y], "n": [NX, NY], "p": pts}])
	mi.texture = vp.get_texture()
	mi.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	mi.modulate = tint
	on.add_child(mi)

## A strip of paper pinned along the head of a floor or a blanket: what is done here, and a line about it. `at`: its middle; `k`: its size.
static func heading(on: Control, t: String, sub: String, at := Vector2(800, 88), k := 0.86) -> void:
	var d: Dictionary = things().heading
	var g := thing("heading", Color(0.94, 0.91, 0.86))
	g.position = at
	g.scale = Vector2(k, k)
	on.add_child(g)
	var near := TableSet.Cam.new()
	near.read(CampScene.table().near)
	var q := shared(on)
	lay(q[0], q[1], net(d.face, near, at - Vector2(d.at[0], d.at[1]), Vector2(d.at[0], d.at[1]), k), [[t, 45.0 * k, Color("84190f")], [sub, 29.0 * k, Color("2e1c14"), true]], 1.0)

## One sheet of words for everything that is written on things of a screen, and one ink for it: [sheet, nets]. Two inks over one another would write each word twice.
static func shared(on: Control) -> Array:
	if on.has_meta("written"):
		return on.get_meta("written")
	var q := [sheet(on), []]
	on.set_meta("written", q)
	(func():
		if not is_instance_valid(on) or not is_instance_valid(q[0]):
			return
		var ink := LaidInk.new().setup(on, [q[0]])
		ink.fine = 1.5
		ink.anew = true
		ink.nets = q[1]
		on.add_child(ink)).call_deferred()
	return q

## A button that is a slip of paper: its words are ink on it, and turn red under the pointer.
static func order(b: Button, tint := Color(0.92, 0.88, 0.82)) -> void:
	if not known("tag") or b.get_parent() == null:
		return
	b.size.x += 26.0
	b.position.x -= 13.0
	var g := thing("tag", tint)
	var d: Dictionary = things().tag
	g.scale = Vector2((b.size.x + 30.0) / float(d.w[0]), (b.size.y + 20.0) / float(d.w[1]))
	g.position = b.position + b.size * 0.5 - (Vector2(d.o[0], d.o[1]) + Vector2(d.w[0], d.w[1]) * Vector2(0.5, 0.56)) * g.scale
	b.get_parent().add_child(g)
	b.get_parent().move_child(g, b.get_index())
	b.add_theme_color_override("font_color", Color("2e1c14"))
	b.add_theme_color_override("font_hover_color", Color("9c2114"))
	b.add_theme_color_override("font_pressed_color", Color("6a1008"))
	b.add_theme_color_override("font_disabled_color", Color("2e1c14", 0.45))
	b.add_theme_constant_override("outline_size", 0)
	b.add_theme_stylebox_override("hover", StyleBoxEmpty.new())
	var in_ := StyleBoxEmpty.new()                 # the pointing hand says that it is pressed: a paper without one only tells
	in_.content_margin_left = 24
	for st in ["normal", "hover", "pressed", "disabled", "focus"]:
		b.add_theme_stylebox_override(st, in_)
	var hand := TextureRect.new()
	hand.texture = load("res://assets/art/ui/ink/hand_l.png")
	hand.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	hand.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	hand.size = Vector2(25, 14)
	hand.position = Vector2(2, b.size.y * 0.5 - 7.0)
	hand.modulate = Color("5a1710") if not b.disabled else Color("2e1c14", 0.4)
	hand.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hand.set_meta("no_flair", true)
	b.add_child(hand)
	b.mouse_entered.connect(func(): if not b.disabled and is_instance_valid(g): g.modulate = Color(1.14, 1.10, 1.02))
	b.mouse_exited.connect(func(): if is_instance_valid(g): g.modulate = Color.WHITE)

## The way on, on a page that lies on the company's blanket: RunUI's button becomes the red ribbon of the church's table, its words sewn on it in pale thread. `mid`: the middle of it on the stage.
static func ribbon(b: Button, mid: Vector2, on: Node, words: Control, nets: Array, cam: TableSet.Cam, k := 0.82, fs := 30.0) -> Node2D:
	var d: Dictionary = things().go
	var home := Vector2(d.at[0], d.at[1])
	var g := thing("go", Color(0.84, 0.80, 0.80) if not b.disabled else Color(0.50, 0.46, 0.46))
	g.position = mid
	g.scale = Vector2(k, k)
	on.add_child(g)
	lay(words, nets, net(d.face, cam, mid - home, home, k), [[b.text, fs, Color("f6e7c4") if not b.disabled else Color("b3a68e")]], 1.0, HORIZONTAL_ALIGNMENT_CENTER, "go")
	CampView._clear(b)
	b.position = mid + Vector2(d.o[0], d.o[1]) * k - Vector2(0, 6)
	b.size = Vector2(d.w[0], d.w[1]) * k + Vector2(0, 12)
	if b.disabled:
		b.mouse_default_cursor_shape = Control.CURSOR_ARROW
	b.mouse_entered.connect(func(): if not b.disabled and is_instance_valid(g): g.modulate = Color(1.24, 1.18, 1.12))
	b.mouse_exited.connect(func(): if is_instance_valid(g): g.modulate = Color.WHITE)
	return g

## The same ribbon on any page whose words are on the shared sheet (heading, set_down).
static func red(b: Button, mid: Vector2, on: Control, k := 0.72, fs := 28.0) -> void:
	if not known("go"):
		return
	var far := TableSet.Cam.new()
	far.read(CampScene.table().far)
	var q := shared(on)
	ribbon(b, mid, on, q[0], q[1], far, k, fs)
	b.move_to_front()

## How many there are of a card, or something else said of it: a scrap of paper on its corner.
static func count(on: Node, n: int, at: Vector2, k := 1.0, says := "") -> Array:
	var tag: Node2D = null
	if known("count"):
		var g := thing("count", Color(0.98, 0.95, 0.90))
		g.position = at
		g.scale = Vector2(k, k)
		on.add_child(g)
		tag = g
	var l := UiStyle.label(says if says != "" else "\u00d7%d" % n, int((29 if says == "" else 22) * k), UiStyle.font_sc, Color("7c1a10"))
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	l.set_meta("no_flair", true)
	on.add_child(l)
	l.size = Vector2(70, 40) * k
	l.position = at - l.size * Vector2(0.5, 0.54)
	return [tag, l]

## A thing of the pages laid on a floor or a blanket seen from above.
static func set_down(on: Node, id: String, at: Vector2, k := 1.0, turn := 0.0, tint := Color(0.92, 0.88, 0.82)) -> void:
	if not known(id):
		return
	var g := thing(id, tint)
	g.position = at
	g.scale = Vector2(k, k)
	g.rotation = deg_to_rad(turn)
	if id in ["knife_lie", "hammer_lie"]:
		g.add_to_group("fate_takes")          # when it falls, it does not lie here too
	on.add_child(g)
