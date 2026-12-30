class_name TableView
extends ShopPanel
## A keeper's own table, seen from over it (Cole, 2026-12-23): instead of a panel laid over the room the camera goes in, over and down, about a second,
## and the trade is done with the things that lie there. This is what every table shares: the way in and out, the things (TablePiece), their taking up and
## putting down, the ostia at your hand and the keeper's till. What lies where, and what a press does, is each shop's own (`_lay`, table_smithy.gd).
## Outside it is a ShopPanel like the others: hub.panel, .shop, .sel, .msg, .refresh(), .act().

const IN_S := 1.0
const OUT_S := 0.6
const FADE_S := 0.15           # "Interface effects: Subtle": no camera, a short fade
const PENCIL := Color("e9d9b4")
const TAG_INK := Color("1c1008")

var kit: TableSet
var still: TextureRect
var mover: TableMove
var shadows: Node2D
var marks: Node2D
var things: Node2D
var words: Control
var hits: Control
var fixed: Control             # what is written once and stays: whose table it is, your ostia, the way back
var stand: Control             # what stands over the table and is not written on it: a card held up to be read
var laid: LaidInk              # lays all of it on the things it is written on
var says_l: Label
var pieces: Array = []         # TablePiece
var u := 1.0                   # where the camera is: 0 the room, 1 the table
var going := 0                 # 1 on the way in, -1 on the way out
var drift := Vector2.ZERO      # how far the room had drifted with the pointer when it was left
var spent := 0                 # paid over this table since it was opened: it lies in the keeper's till
var purse_shown := -1          # the heap as it is drawn: it follows the coins, not the press
var page2 := 0
var away := {}                 # key -> the spot a thing goes to when it leaves the table (else it is lifted off)

static func make(which: String) -> TableView:
	return (load(TableSet.SHOPS[which]) as GDScript).new()

## The way is not travelled: nothing is seen (tests), or the player asked for less movement.
static func still_eye() -> bool:
	return DisplayServer.get_name() == "headless" or not UiFeel.full()

func _ready() -> void:
	size = Vector2(1600, 1000)
	theme = UiStyle.note_theme()   # notes by the pointer: the dark cloth of the camp, not the pale parchment
	mouse_filter = Control.MOUSE_FILTER_STOP
	kit = TableSet.enter(shop)
	var J := kit.J
	L = {"dish": [float(J.dish[0]), float(J.dish[1])], "anvil": [J.get("anvil", J.dish)[0], J.get("anvil", J.dish)[1], 0, 0]}
	mover = TableMove.new().setup(kit)
	mover.visible = false
	add_child(mover)
	still = TextureRect.new()
	still.texture = kit.tex(kit.dir() + "table.webp")
	still.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	Stage.centre(still, Vector2(2400, 1250))
	still.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(still)
	_warmth()
	marks = Node2D.new()
	shadows = Node2D.new()
	things = Node2D.new()
	things.y_sort_enabled = true
	for n in [marks, shadows, things]:
		add_child(n)
	body = Control.new()
	body.size = size
	body.mouse_filter = Control.MOUSE_FILTER_IGNORE
	body.z_index = 2          # what is written lies over a thing that is lifted
	add_child(body)
	fixed = Control.new()
	words = Control.new()
	hits = Control.new()
	for c in [fixed, words, hits]:
		c.size = size
		c.mouse_filter = Control.MOUSE_FILTER_IGNORE
		body.add_child(c)
	var tt: Array = TITLES[shop]
	var t: Array = J.title
	_shadow(_lbl("%s  ·  %s" % [tt[0], tt[1]], Vector2(t[0], t[1]), Vector2(t[2], t[3]), 28, UiStyle.font_bl, Color("e8d4a0"), HORIZONTAL_ALIGNMENT_LEFT, fixed))
	var s: Array = J.says
	says_l = _lbl("", Vector2(s[0], s[1]), Vector2(s[2], s[3]), 19, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER, body)
	line_l = says_l
	_shadow(says_l)
	var c: Array = J.count
	ostia_l = _lbl("", Vector2(c[0], c[1]), Vector2(c[2], c[3]), 20, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_CENTER, fixed)
	_shadow(ostia_l)
	_step_back(J.back)
	laid = LaidInk.new().setup(self, [fixed, words, hits])
	laid.z_index = 2
	add_child(laid)
	stand = Control.new()
	stand.size = size
	stand.mouse_filter = Control.MOUSE_FILTER_IGNORE
	stand.z_index = 3
	add_child(stand)
	if focus >= 0:
		sel_hero = focus
	elif not Run.meta.roster.is_empty():
		sel_hero = int(Run.meta.roster[0].id)
	msg = "“%s”" % Abbey.pick(Abbey.A.keepers[shop].hello)
	refresh()
	_built = true
	UiFeel.shop_shown()
	_go_in()

func _exit_tree() -> void:
	_room_shown(true)

var back_b: Button
func _step_back(r: Array) -> void:
	var b := Button.new()
	back_b = b
	b.text = "Step back"
	b.add_theme_font_size_override("font_size", 24)
	b.focus_mode = Control.FOCUS_NONE
	b.position = Vector2(r[0], r[1])
	b.size = Vector2(r[2], r[3])
	Ink.link(b, true, true)
	b.pressed.connect(func(): hub.close_panel())
	fixed.add_child(b)

## The lamp that lights the table breathes a little; dust goes through its light.
func _warmth() -> void:
	var g: Array = kit.J.get("breath", [])
	if not g.is_empty():
		glow = TextureRect.new()
		glow.texture = load(SHOP_UI + "light.png")
		glow.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		glow.size = Vector2(g[2], g[2]) * 2.0
		glow.position = Vector2(g[0], g[1]) - Vector2(g[2], g[2])
		var m := CanvasItemMaterial.new()
		m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		glow.material = m
		glow.self_modulate = Color(String(g[3]))
		glow_a = float(g[4])
		glow.modulate.a = glow_a
		flick = float(g[5])
		glow.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(glow)
	UiFlair.motes(self, Rect2(120, 40, 1360, 820), 26)

# ================================================================== the way in and out
func _go_in() -> void:
	if still_eye():
		_arrive()
		if DisplayServer.get_name() != "headless":
			modulate.a = 0.0
			create_tween().tween_property(self, "modulate:a", 1.0, FADE_S)
		return
	# the room as it stands at this moment, keeper and all, is the first picture of the way
	visible = false
	await RenderingServer.frame_post_draw
	if not is_inside_tree():
		return
	var img := get_viewport().get_texture().get_image()
	if img != null and not img.is_empty():
		mover.live = ImageTexture.create_from_image(img)
		drift = hub.world.position if hub != null and hub.world != null else Vector2.ZERO
		var w := Stage.window_in(self)
		mover.live_rect = Rect2(w.position - drift, w.size)
	visible = true
	going = 1
	_at(0.0)

## Lets the table go: the camera returns to the room, then the panel is gone. The room is already as it is now.
func leave() -> void:
	mouse_filter = Control.MOUSE_FILTER_STOP
	for p in pieces:
		if p.hit != null:
			p.hit.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if still_eye():
		_room_shown(true)
		if DisplayServer.get_name() == "headless":
			queue_free()
			return
		var tw := create_tween()
		tw.tween_property(self, "modulate:a", 0.0, FADE_S)
		tw.tween_callback(queue_free)
		return
	_room_shown(true)
	drift = Vector2.ZERO if drift == Vector2.ZERO else drift
	going = -1

func _room_shown(on: bool) -> void:
	if hub != null and is_instance_valid(hub) and hub.world != null and is_instance_valid(hub.world):
		hub.world.visible = on

func _arrive() -> void:
	going = 0
	_at(1.0)
	_room_shown(false)      # nothing of it is seen from here

## What is painted on the table's own cloth and wood leans as the table does: its strokes run to the same point far off as the boards' joints.
func _lean() -> void:
	if LaidInk.off() or not leans:
		return
	for top in [words, hits]:
		for l in top.find_children("*", "Label", true, false):
			if not l.get_meta("painted", false) or not l.is_visible_in_tree():
				continue
			var c: Vector2 = body.get_global_transform().affine_inverse() * (l.get_global_transform() * (l.size / 2.0))
			if not laid.nets.is_empty() and laid.seen(c) != c:
				continue
			LaidInk.leant(l, LaidInk.slant(kit.table, c, kit.top))

var leans := true          # the desk that is itself a slope has its own eye

func _process(dt: float) -> void:
	super._process(dt)
	if u >= 1.0:
		_lean()
	if going != 0:
		_at(clampf(u + going * minf(dt, 0.05) / (IN_S if going > 0 else OUT_S), 0.0, 1.0))
		if going > 0 and u >= 1.0:
			_arrive()
		elif going < 0 and u <= 0.0:
			going = 0
			queue_free()

func _at(v: float) -> void:
	u = v
	var on := u < 1.0
	mover.visible = on
	if on:
		mover.show_at(u)
		mover.position = Vector2(-160, -100) + drift * (1.0 - TableSet.ease_in(u))
	var land := smoothstep(0.94, 1.0, u)
	still.modulate.a = land
	marks.modulate.a = land
	if glow != null:
		glow.visible = u >= 1.0
	var c := kit.between(u) if on else null
	var off := drift * (1.0 - TableSet.ease_in(u))
	things.position = off
	shadows.position = off
	for p in pieces:
		p.pose(u, c)
	body.modulate.a = smoothstep(0.84, 1.0, u)
	stand.modulate.a = body.modulate.a

## Any press or key on the way ends it at once.
func _input(ev: InputEvent) -> void:
	if going == 0:
		return
	if (ev is InputEventMouseButton or ev is InputEventKey) and ev.is_pressed() and not ev.is_echo():
		get_viewport().set_input_as_handled()
		if going > 0:
			_arrive()
		else:
			going = 0
			queue_free()

func _gui_input(ev: InputEvent) -> void:
	if going == 0:
		super._gui_input(ev)

# ================================================================== what lies there
## The things of this table as they should be now, from the save: each {key, place, id, at, rect, tip, cb, off, ref}. key: what it is, so that the
## same thing is known again after an act; ref: the item's own record. Written by each shop. `v`: what is chosen, the pages; empty for the room's view.
static func goods(_kit: TableSet, _v := {}) -> Array:
	return []

## Everything that is written, and the marks; laid anew at each refresh. Written by each shop.
func _write() -> void:
	pass

func _view() -> Dictionary:
	return {"sel": sel, "page": page, "page2": page2, "me": self}

## The nets that hold now: which leaves lie open, which slips lie there. Each shop's own.
func _nets() -> Array:
	return kit.nets(["c"])

func refresh() -> void:
	for c in stand.get_children():
		(c as CanvasItem).visible = false
		c.queue_free()
	for c in words.get_children():
		if c is BaseButton:          # it may be the one being pressed
			c.visible = false
			c.queue_free()
		else:
			c.free()
	for c in marks.get_children():
		c.free()
	UiFeel.count(ostia_l, "ostia", int(Run.meta.ostia), "%d ostia")
	says_l.text = msg
	var fs := 19
	while fs > 13 and UiStyle.font_it.get_string_size(msg, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > says_l.size.x * 1.9:
		fs -= 1
	says_l.add_theme_font_size_override("font_size", fs)
	_settle(goods_now())
	laid.nets = _nets()
	_write()
	if u < 1.0:
		_at(u)

func goods_now() -> Array:
	return []

## Words on a table stand there at once: they are laid anew at every act and are not written in each time.
func _lbl(text: String, pos: Vector2, sz: Vector2, fs := 17, font: FontFile = null, col := INK, align := HORIZONTAL_ALIGNMENT_LEFT, parent: Node = null) -> Label:
	var l := super._lbl(text, pos, sz, fs, font, col, align, parent)
	l.set_meta("no_flair", true)
	return l

## Words on wood, cloth and leather are painted or tooled there (LaidInk gives them the ground's light and grain): the ground is a little darker close round each letter, as where a brush or
## an iron has pressed, and no more. What is only spoken (`says_l`) lies on nothing and keeps a full edge.
func _shadow(l: Label) -> void:
	var said: bool = l == says_l
	l.set_meta("painted", not said)
	l.add_theme_color_override("font_outline_color", Color("140d08") if said else Color(0.055, 0.03, 0.02, 0.50))
	l.add_theme_constant_override("outline_size", 7 if said else 4)
	l.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.55 if said else 0.0))
	l.add_theme_constant_override("shadow_offset_x", 1)
	l.add_theme_constant_override("shadow_offset_y", 2 if said else 1)
	l.add_theme_constant_override("shadow_outline_size", 7 if said else 0)

## The name of a thing under it: as large as goes into two lines of width w, never smaller than `least`.
func _named(t: String, c: float, y: float, w: float, fs: int, col: Color, least := 14) -> Label:
	var f := UiStyle.font_sc
	while fs > least and f.get_multiline_string_size(t, HORIZONTAL_ALIGNMENT_CENTER, w, fs).y > f.get_height(fs) * 2.2:
		fs -= 1
	var l := _lbl(t, Vector2(c - w / 2.0, y), Vector2(w, 64), fs, f, col, HORIZONTAL_ALIGNMENT_CENTER, words)
	l.add_theme_constant_override("line_spacing", -5)
	_shadow(l)
	return l

## The largest letters, from hi down to lo, in which this text (its marks left out) stays inside w x h.
func _fit_rich(t: String, w: float, h: float, hi: int, lo: int) -> int:
	var plain := RegEx.create_from_string("\\[[^\\]]*\\]").sub(t, "", true)
	var fs := hi
	while fs > lo and UiStyle.font_rm.get_multiline_string_size(plain, HORIZONTAL_ALIGNMENT_LEFT, w - 6.0, fs).y * 1.04 > h:
		fs -= 1
	return fs

## A painted likeness keeps its own colours on the page (the mark in its cover tells laid_ink.gdshader so).
func _portrait(key: String, pos: Vector2, sz: Vector2, framed := true, parent: Node = null, dim := false) -> TextureRect:
	var t := super._portrait(key, pos, sz, framed, parent, dim)
	if t != null:
		t.modulate.a = 0.985
	return t

func _lines(l: Label) -> int:
	var fs := l.get_theme_font_size("font_size")
	return 1 if UiStyle.font_sc.get_multiline_string_size(l.text, HORIZONTAL_ALIGNMENT_CENTER, l.size.x, fs).y < UiStyle.font_sc.get_height(fs) * 1.5 else 2

## Brings the table from how it lies to how it should lie: what is the same stays as it is, what has moved goes there, what is new is set down.
func _settle(want: Array) -> void:
	var old := pieces
	pieces = []
	var left := {}
	for w in want:
		var p: TablePiece = null
		for q in old:
			if q.key == w.key and (w.get("ref") == null or is_same(q.ref, w.ref)):
				p = q
				break
		if p == null and w.get("ref") != null:       # the same item in another place
			for q in old:
				if q.ref != null and is_same(q.ref, w.ref):
					p = q
					break
		if p == null and w.has("was"):               # a stone from her row that is now on the tablet
			for q in old:
				if q.id == w.id and String(q.key).begins_with(w.was) and not want.any(func(x): return x.key == q.key):
					p = q
					break
		if p != null:
			old.erase(p)
		if p == null or p.place != w.place or (p.id != w.id) or p.spot.distance_to(w.get("at", p.spot)) > 1.0:
			var n := TablePiece.new()
			things.add_child(n)
			n.setup(kit, w.place, w.id, w.get("at", Vector2.ZERO), shadows)
			if p != null and _built and u >= 1.0:
				if p.baked and p.key == w.key:
					n.lift = p.lift      # a heap that grew: the same dish, another picture
				else:
					n.come(p.position, _size_of(p) / maxf(_size_of(n), 1.0))
			elif _built and u >= 1.0:
				n.come(w.get("from", n.spot))
			if p != null:
				n.hit = p.hit
				p.hit = null
				p.queue_free()
			p = n
		p.key = w.key
		p.ref = w.get("ref")
		_dress(p, w)
		pieces.append(p)
		left[p] = true
	for q in old:
		if u >= 1.0 and _built:
			q.go(away.get(q.key, q.spot))
		else:
			if q.hit != null:
				q.hit.queue_free()
			q.queue_free()
	away.clear()

static func _size_of(p: TablePiece) -> float:
	return float(p._d.w[0]) if p._d.has("w") else 1.0

## What the pointer meets over a thing: a plain button the shape of its place. Its words (a tag's) hang on it.
func _dress(p: TablePiece, w: Dictionary) -> void:
	if not w.has("rect"):
		if p.hit != null:
			p.hit.queue_free()
			p.hit = null
		return
	if p.hit == null:
		var b := _spot_button()
		hits.add_child(b)
		b.mouse_entered.connect(func(): _over(b, true))
		b.mouse_exited.connect(func(): _over(b, false))
		p.hit = b
	_aim(p.hit, w)
	p.hit.set_meta("piece", p)
	p.pic.self_modulate = Color(0.62, 0.6, 0.58) if w.get("dim", false) else Color.WHITE

static func _spot_button() -> Button:
	var b := Button.new()
	b.flat = true
	b.focus_mode = Control.FOCUS_NONE
	b.set_meta("no_flair", true)
	b.set_meta("ink", "link")
	for st in ["normal", "hover", "pressed", "disabled", "focus"]:
		b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
	return b

func _aim(b: Button, w: Dictionary) -> void:
	var r: Rect2 = w.rect
	b.position = r.position
	b.size = r.size
	b.tooltip_text = w.get("tip", "")
	b.disabled = w.get("off", false)
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND if w.has("cb") and not b.disabled else Control.CURSOR_ARROW
	for c in b.pressed.get_connections():
		b.pressed.disconnect(c.callable)
	for c in b.button_down.get_connections():
		b.button_down.disconnect(c.callable)
	b.button_down.connect(func(): _pressed_at(b))
	if w.has("cb"):
		b.pressed.connect(w.cb)
	for c in b.get_children():
		c.queue_free()
		(c as CanvasItem).visible = false
	if w.has("tag"):
		_tag_words(b, w)

## The words on a paper tag that lies under the button: a name, and a price beside an ostia wafer.
func _tag_words(b: Button, w: Dictionary) -> void:
	var r: Rect2 = w.tag
	r.position -= b.position
	var col := Color("5c4b34") if b.disabled else (RUBRIC if b.is_hovered() else TAG_INK)
	var x1 := r.end.x - 9.0
	var fs := int(w.get("fs", 19))
	var h: Control = Control.new()
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.name = "Tag"
	b.add_child(h)
	if w.get("price", 0) > 0:
		var d := 19.0
		var wf := TextureRect.new()
		wf.texture = load(SHOP_UI + "wafer.png")
		wf.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		wf.size = Vector2(d, d)
		wf.position = Vector2(x1 - d, r.get_center().y - d / 2.0)
		wf.mouse_filter = Control.MOUSE_FILTER_IGNORE
		wf.modulate = Color(0.7, 0.66, 0.58, 0.7) if b.disabled else Color(0.96, 0.9, 0.78)
		h.add_child(wf)
		x1 -= d + 4.0
		var pt := "%d" % int(w.price)
		var pw := UiStyle.font_sc.get_string_size(pt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x + 2.0
		var pl := _lbl(pt, Vector2(x1 - pw, r.position.y), Vector2(pw, r.size.y), fs, UiStyle.font_sc, col, HORIZONTAL_ALIGNMENT_RIGHT, b)
		pl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		x1 -= pw + 6.0
	var x0 := r.position.x + 25.0
	while fs > 13 and UiStyle.font_sc.get_string_size(w.name, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > x1 - x0:
		fs -= 1
	var l := _lbl(w.name, Vector2(x0, r.position.y), Vector2(x1 - x0, r.size.y), fs, UiStyle.font_sc, col, HORIZONTAL_ALIGNMENT_CENTER, h)
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER

func _over(b: Button, on: bool) -> void:
	if b == null or not b.has_meta("piece") or not is_instance_valid(b.get_meta("piece")):
		return
	var p: TablePiece = b.get_meta("piece")
	if on and going == 0 and not b.disabled and b.mouse_default_cursor_shape == Control.CURSOR_POINTING_HAND:
		p.raise(true)
	elif not on:
		p.raise(false)
	for l in b.find_children("*", "Label", true, false):
		if not b.disabled:
			(l as Label).add_theme_color_override("font_color", RUBRIC if on else TAG_INK)

# ================================================================== money
## What the heap and the till show: they follow the coins.
func _heap(n: int) -> String:
	var k := 0
	for v in [1, 5, 13, 31, 61, 121, 221, 401]:
		if n >= v:
			k += 1
	return "dish_%d" % k

func _till() -> String:
	var k := 0
	for v in [1, 12, 30, 52, 80, 112, 150, 200]:
		if spent >= v:
			k += 1
	return "till_%d" % k

func act(result: String) -> void:
	if result != "":
		msg = result
	var before := ostia_before
	ostia_before = -1
	var now := int(Run.meta.ostia)
	var paid := before - now if before >= 0 else 0
	var dish := Vector2(kit.J.dish[0], kit.J.dish[1])
	var till := Vector2(kit.J.till[0], kit.J.till[1])
	if paid != 0:
		UiFeel.hush()
	refresh()
	if paid > 0:
		var work := String({"smithy": "forge.upgrade", "infirmarium": "infirmary.treat", "chapter": "recruit"}.get(shop, ""))
		if work != "":
			Sfx.play(work)
		UiFeel.money_sound(paid, true, 0.26)      # the wafers are seen to land in the till, so they are heard too
		UiFeel.send(dish + Vector2(0, -8), till + Vector2(0, 14), paid, {"ostia": true, "spread": Vector2(16, 6), "size": 24, "landed": _landed.bind(paid)})
		_worked()
	elif paid < 0:
		UiFeel.money_sound(-paid, true, 0.26)
		UiFeel.send(till, dish, -paid, {"ostia": true, "spread": Vector2(18, 8), "size": 24, "landed": _landed.bind(paid)})
	else:
		UiFeel.shop_shown()

## After a paid piece of work: sparks at the anvil, a stitch, a seal. Each shop's own.
func _worked() -> void:
	pass

func _landed(paid: int) -> void:
	spent = maxi(0, spent + paid)
	_coins_moved()

## The heap and the till as they are once the coins have crossed.
func _coins_moved() -> void:
	purse_shown = int(Run.meta.ostia)
	_settle(goods_now())

# ================================================================== what several tables write
## A sum and a wafer beside it.
func _price(c: Vector2, n: int, lit: bool) -> void:
	var l := _lbl("%d" % n, c + Vector2(-32, -11), Vector2(28, 22), 17, UiStyle.font_sc, CREAM if lit else Color("b9b2a2"), HORIZONTAL_ALIGNMENT_RIGHT, words)
	_shadow(l)
	UiFeel.price(l)
	var w := TextureRect.new()
	w.texture = load(SHOP_UI + "wafer.png")
	w.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	w.size = Vector2(18, 18)
	w.position = c + Vector2(1, -8)
	w.modulate = Color(0.95, 0.9, 0.8) if lit else Color(0.62, 0.6, 0.56)
	w.mouse_filter = Control.MOUSE_FILTER_IGNORE
	words.add_child(w)

## How a line of a list stands, told by its form and not only by a number (Cole, 2026-12-30: "you go from one number to another number, and it's hard to spot that difference ... this is no
## longer needing work, this is ready to be purchased"). Written at the right end of the row r, on `words`; gives back how much of the row it takes.
##   todo   still to be earned: how far it has come, and a ruled line that fills
##   ready  it waits only for a press: a hand points at it, its price in red beside a wafer (o.can false: earned, but the dish does not hold so much: no hand, brown ink)
##   done   the order's seal
const TODO_INK := Color("4c3524")
func _stands(how: String, r: Rect2, o := {}) -> float:
	match how:
		"done":
			var d: float = minf(r.size.y - 4.0, 31.0)
			_small_seal(Vector2(r.end.x - d / 2.0 - 2.0, r.get_center().y), d, hash(r.position) % 3)
			return d + 8.0
		"ready":
			var can: bool = o.get("can", true)
			if can:
				_pointing(Vector2(r.position.x, r.get_center().y + 1.0))
			var t := "%d" % int(o.cost)
			var w: float = UiStyle.font_sc.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 21).x + 2.0
			var wf := TextureRect.new()
			wf.texture = load(SHOP_UI + "wafer.png")
			wf.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			wf.size = Vector2(21, 21)
			wf.position = Vector2(r.end.x - 23.0, r.get_center().y - 10.5)
			wf.modulate = Color(0.97, 0.92, 0.82)
			wf.mouse_filter = Control.MOUSE_FILTER_IGNORE
			words.add_child(wf)
			var l := _lbl(t, Vector2(r.end.x - 26.0 - w, r.position.y), Vector2(w, r.size.y), 21, UiStyle.font_sc, RUBRIC if can else TODO_INK, HORIZONTAL_ALIGNMENT_RIGHT, words)
			l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
			var e := _lbl("ready" if can else "earned", Vector2(r.end.x - 32.0 - w - 52.0, r.position.y + 1), Vector2(50, r.size.y), 17, UiStyle.font_it, RUBRIC if can else TODO_INK, HORIZONTAL_ALIGNMENT_RIGHT, words)
			e.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
			return w + 88.0
		_:
			var t: String = o.get("text", "")
			if int(o.get("need", 2)) == 1:          # one deed: there is nothing to measure
				t = "not yet"
				o.erase("of")
			var w: float = maxf(UiStyle.font_it.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 16).x + 2.0, 74.0)
			var l := _lbl(t, Vector2(r.end.x - w, r.position.y - (4.0 if o.has("of") else 0.0)), Vector2(w, r.size.y), 16, UiStyle.font_it, TODO_INK, HORIZONTAL_ALIGNMENT_RIGHT, words)
			l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
			if o.has("of"):
				_ruled(Vector2(r.end.x - 74.0, r.get_center().y + 11.0), 74.0, clampf(float(o.of), 0.0, 1.0))
			return w + 8.0

## A line ruled in brown, gone over in red as far as the deed has come.
func _ruled(p: Vector2, w: float, f: float) -> void:
	var g := Control.new()
	g.position = p - Vector2(0, 4)
	g.size = Vector2(w, 8)
	g.mouse_filter = Control.MOUSE_FILTER_IGNORE
	g.draw.connect(func():
		g.draw_line(Vector2(0, 4), Vector2(w, 4), Color(0.30, 0.20, 0.13, 0.55), 1.3, true)
		for x in [0.0, w]:
			g.draw_line(Vector2(x, 1), Vector2(x, 7), Color(0.30, 0.20, 0.13, 0.7), 1.3, true)
		if f > 0.0:
			g.draw_line(Vector2(0, 4), Vector2(maxf(w * f, 3.0), 4), Color(0.56, 0.12, 0.09, 0.95), 3.6, true))
	words.add_child(g)

## The scribe's hand at the head of a line that waits only for a press; the line's words stand HAND_W farther in, so it is out of the row as well.
const HAND_W := 27.0
func _pointing(p: Vector2) -> void:
	var h := TextureRect.new()
	h.texture = load("res://assets/art/ui/ink/hand_r.png")
	h.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	h.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	h.size = Vector2(29, 20)
	h.position = p - Vector2(5, 10)
	h.modulate = Color(0.60, 0.12, 0.09)
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	words.add_child(h)

## The Prior's seal, small, on a line that is done: the same wax that is pressed on the works.
func _small_seal(c: Vector2, d: float, k := 0) -> void:
	var m: Dictionary = Lighting._json(TableSet.DIR + "chapter/items/seal.json")
	var q: Dictionary = m.get("wax_%d" % k, {})
	if q.is_empty() or DisplayServer.get_name() == "headless":
		return
	var a := AtlasTexture.new()
	a.atlas = load(TableSet.DIR + "chapter/items/seal.webp")
	a.region = Rect2(q.r[0], q.r[1], q.r[2], q.r[3])
	var t := TextureRect.new()
	t.texture = a
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	t.size = Vector2(d, d)
	t.position = c - t.size / 2.0
	t.modulate = Color(1.5, 1.4, 1.35)
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	words.add_child(t)

## A heading, and the way to its other pages.
func _pager(r: Array, t: String, n: int, at: int, turn: Callable) -> void:
	var tw: float = UiStyle.font_sc.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 20).x
	_shadow(_lbl(t, Vector2(r[0], r[1]), Vector2(r[2], r[3]), 20, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_CENTER, words))
	if n <= 1:
		return
	var c: float = r[0] + r[2] / 2.0
	_shadow(_lbl("%d of %d" % [at + 1, n], Vector2(c + tw / 2.0 + 32, r[1] + 3), Vector2(64, 24), 15, UiStyle.font_it, PENCIL, HORIZONTAL_ALIGNMENT_LEFT, words))
	for d in [-1, 1]:
		var b := _spot_button()
		b.text = "‹" if d < 0 else "›"
		b.add_theme_font_override("font", UiStyle.font_sc)
		b.add_theme_font_size_override("font_size", 34)
		for k in ["font_color", "font_pressed_color"]:
			b.add_theme_color_override(k, CREAM)
		b.add_theme_color_override("font_hover_color", Color("ffd890"))
		b.add_theme_color_override("font_disabled_color", Color(CREAM, 0.25))
		b.position = Vector2(c - tw / 2.0 - 42 if d < 0 else c + tw / 2.0 + 6, r[1] - 10)
		b.size = Vector2(34, 44)
		b.disabled = at + d < 0 or at + d >= n
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		b.tooltip_text = "The page before." if d < 0 else "The next page."
		b.pressed.connect(turn.bind(d))
		words.add_child(b)
