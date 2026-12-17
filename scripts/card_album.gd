class_name CardAlbum
extends Control
## The card album (Cole, 2026-12-17): Brother Lucan's horn-pocket album of every card in the game, opened from the
## Scriptorium. A leather index tongue for each calling (and for the world cards, the common stock and the afflictions)
## stands out of the fore-edge; each leaf holds nine cards in sewn horn pockets. A card carried home is set down in its
## pocket; a card that is open but has never come home leaves Lucan's pencil outline and its name; a card still to be
## earned leaves a sealed note. Pull a leaf's lifted corner (or the wheel, or the arrow keys) to turn; strike a token
## to see only one frame metal; click a pocket to lift the card out, with its record on a slip beside it.
## Contents and the record: CardBook. Art: tools/art/card_album.py (the L_* numbers here match its layout).

const A := "res://assets/art/ui/album/"
const INK := Color("2b1d12")
const RUBRIC := Color("8a1a14")
const BROWN := Color("5a4030")
const CREAM := Color("f1e2c0")
const GRAPHITE := Color(0.24, 0.23, 0.25, 0.85)
const DISC := preload("res://shaders/album_disc.gdshader")

const L_CANVAS := Rect2(88, 70, 1336, 850)
const L_PAGE_L := Rect2(132, 110, 612, 760)
const L_PAGE_R := Rect2(760, 110, 612, 760)
const L_POCKET := Vector2(152, 204)
const L_STEP := Vector2(164, 216)
const L_POCKETS := [Vector2(192, 168), Vector2(832, 168)]
const SPINE := 752.0
const PER_PAGE := 9
const CARD_K := 132.0 / 186.0      # a card sits inside the pocket's stitching, its head just above the horn's lip
const CARD_AT := Vector2(10, 6)
const COINS := [["S", "Starting cards and kit"], ["C", "Common"], ["U", "Uncommon"], ["R", "Rare"], ["X", "Path cards"], ["L", "Legendary"]]
const SHOWS := [["all", "every card"], ["set", "set down"], ["missing", "still to find"]]
const TAB_NAME := {"worlds": "World cards", "neutral": "Common stock", "grim": "Afflictions"}
const GRAPH := Color(0.243, 0.22, 0.188, 0.88)

var hub: Node                     # the hub, for the keeper's line; may be null (tests)
var on_close: Callable
var sec := ""
var spread := 0
var only := ""                    # a frame metal group (COINS key) to show alone, or "" for every card
var show := "all"
var turning := false
var leaf_l: Control
var leaf_r: Control
var head_t: Label
var head_n: Label
var tabs_c: Control
var coins_c: Control
var shows_c: Control
var curl_l: TextureButton
var curl_r: TextureButton
var lift: Control = null
var lift_id := ""
var lift_plus := false
var glow: TextureRect
var flick := 0.0
var hint: Label
var tab_name: Label

func _ready() -> void:
	UiStyle.load_fonts()
	size = Stage.SIZE
	mouse_filter = Control.MOUSE_FILTER_STOP
	var desk := TextureRect.new()
	desk.texture = load(A + "desk.jpg")
	Stage.centre(desk)
	desk.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(desk)
	# the candle stands off the album's upper left; its light breathes on the desk and the leaves
	glow = TextureRect.new()
	glow.texture = load("res://assets/art/ui/shop/light.png")
	glow.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	glow.size = Vector2(1500, 1500)
	glow.position = Vector2(-450, -560)
	var gm := CanvasItemMaterial.new()
	gm.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	glow.material = gm
	glow.modulate = Color(1.0, 0.74, 0.45, 0.16)
	glow.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(glow)
	var book := TextureRect.new()
	book.texture = load(A + "album.png")
	book.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	book.position = L_CANVAS.position
	book.size = L_CANVAS.size
	book.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(book)
	tabs_c = _layer()                     # the tongues are glued to the leaves: they come out from under the book
	move_child(tabs_c, book.get_index())
	var edge_sh := TextureRect.new()      # the board's edge shades the tongues where they come out
	edge_sh.texture = _grad(Color(0, 0, 0, 0.55), Color(0, 0, 0, 0))
	edge_sh.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	edge_sh.stretch_mode = TextureRect.STRETCH_SCALE
	edge_sh.position = Vector2(1390, 100)
	edge_sh.size = Vector2(16, 780)
	edge_sh.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(edge_sh)
	move_child(edge_sh, book.get_index())
	tab_name = _lbl("", Vector2(1468, 0), Vector2(128, 40), 15, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_LEFT, self)
	tab_name.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_shadow(tab_name)
	tab_name.visible = false
	leaf_l = _layer()
	leaf_r = _layer()
	head_t = _lbl("", Vector2(SPINE - 420, 14), Vector2(840, 46), 36, UiStyle.font_bl, CREAM, HORIZONTAL_ALIGNMENT_CENTER, self)
	_shadow(head_t)
	head_n = _lbl("", Vector2(SPINE - 300, 56), Vector2(600, 28), 18, UiStyle.font_it, Color("d9c49a"), HORIZONTAL_ALIGNMENT_CENTER, self)
	_shadow(head_n)
	curl_l = _curl(false)
	curl_r = _curl(true)
	coins_c = _layer()
	shows_c = _layer()
	_ring()
	hint = _lbl("click a pocket to lift a card out", Vector2(SPINE - 150, 954), Vector2(300, 24), 15, UiStyle.font_it, Color("b29c7a"), HORIZONTAL_ALIGNMENT_CENTER, self)
	_shadow(hint)
	if sec == "":
		sec = _first_section()
	_build_tabs()
	_build_coins()
	_build_shows()
	_open_section(sec, false)
	# set down on the desk: it comes in a little large and settles, as the keepers' objects do
	modulate.a = 0.0
	pivot_offset = Vector2(800, 520)
	scale = Vector2(1.04, 1.04)
	var tw := create_tween().set_parallel()
	tw.tween_property(self, "modulate:a", 1.0, 0.18)
	tw.tween_property(self, "scale", Vector2.ONE, 0.34).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	Sfx.play("ui.open")

func _process(delta: float) -> void:
	flick += delta
	if glow:
		glow.modulate.a = 0.15 + 0.025 * sin(flick * 5.3) + 0.015 * sin(flick * 13.1 + 1.7)

func _first_section() -> String:
	for s in CardBook.sections():
		if not CardBook.sealed(s):
			return s
	return "neutral"

# ------------------------------------------------------------------ the list on the leaves
func _list() -> Array:
	if CardBook.sealed(sec):
		return []
	var o: Array = []
	for id in CardBook.cards(sec):
		if only != "":
			var g := CardBook.group_of(id)
			var want: Array = ["S", "K", "F"] if only == "S" else [only]
			if not want.has(g):
				continue
		if show != "all":
			var st := CardBook.state(id)
			if show == "set" and st != "set":
				continue
			if show == "missing" and st == "set":
				continue
		o.append(id)
	return o

func _spreads(n: int) -> int:
	return max(1, int(ceil(n / float(PER_PAGE * 2))))

func _open_section(s: String, sound := true) -> void:
	sec = s
	spread = 0
	if not CardBook.is_calling(sec):
		only = ""
	if sound:
		Sfx.play("ui.tab")
	_build_tabs()
	_build_coins()
	_build_shows()
	_headline()
	_fill(leaf_l, 0)
	_fill(leaf_r, 1)
	_curls()
	for lf in [leaf_l, leaf_r]:
		lf.modulate.a = 0.0
		lf.create_tween().tween_property(lf, "modulate:a", 1.0, 0.22)

func _headline() -> void:
	head_t.text = CardBook.title(sec) if not CardBook.sealed(sec) else "A Calling Not Yet Come"
	hint.visible = not CardBook.sealed(sec) and lift == null and CardBook.is_calling(sec)
	if CardBook.sealed(sec):
		head_n.text = "sewn shut"
		return
	var t := CardBook.tally(sec)
	head_n.text = "%d of %d set down" % [int(t[0]), int(t[1])]
	if only != "" or show != "all":
		head_n.text += "  ·  showing %d" % _list().size()

## Builds one leaf (side 0 left, 1 right) of the current spread.
func _fill(lf: Control, side: int, at_spread := -1) -> void:
	_clear(lf)
	var sp := spread if at_spread < 0 else at_spread
	var list := _list()
	var page := sp * 2 + side
	var ids: Array = list.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE)
	var pr: Rect2 = L_PAGE_L if side == 0 else L_PAGE_R
	# the page's heading: the groups its cards belong to, in Lucan's rubric
	var groups: Array = []
	for id in ids:
		var g := CardBook.group_name(id)
		if not groups.has(g):
			groups.append(g)
	var head := " · ".join(groups) if groups.size() <= 2 else "%s to %s" % [groups[0], groups[groups.size() - 1]]
	var tx0 := pr.position.x + (48.0 if side == 0 else 60.0)
	var tw := pr.size.x - 108.0
	_lbl(head, Vector2(tx0, 122), Vector2(tw, 30), _fit(UiStyle.font_sc, head, tw, 21, 15), UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER, lf)
	if not CardBook.sealed(sec):
		_lbl(str(page + 1), Vector2(tx0, 824), Vector2(tw, 28), 19, UiStyle.font_sc, BROWN, HORIZONTAL_ALIGNMENT_CENTER, lf)
	var o: Vector2 = L_POCKETS[side]
	if CardBook.sealed(sec):
		_sewn(lf, side)
		return
	if ids.is_empty() and page == 0 and side == 0:
		_pinned_note(lf, Vector2(pr.position.x + pr.size.x / 2.0, 470), "No card of this section answers to what you are looking for. Strike the token again, or choose every card.")
	elif ids.is_empty():
		_pinned_note(lf, Vector2(pr.position.x + pr.size.x / 2.0, 470), "Nothing more of this kind on these leaves.", 2.5)
	for i in PER_PAGE:
		var at := o + Vector2((i % 3) * L_STEP.x, (i / 3) * L_STEP.y)
		if i < ids.size():
			lf.add_child(_slot(ids[i], at))
		else:
			lf.add_child(_empty_pocket(at))

## A note pinned over the leaf, in Lucan's hand.
func _pinned_note(lf: Control, centre: Vector2, text: String, rot := -2.0) -> void:
	var n := Control.new()
	n.size = Vector2(372, 276)
	n.position = centre - n.size / 2.0
	n.pivot_offset = n.size / 2.0
	n.rotation_degrees = rot
	n.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lf.add_child(n)
	_tex(A + "note.png", Vector2.ZERO, n.size, n)
	_para(text, Vector2(34, 40), Vector2(240, 190), 20, UiStyle.font_it, INK, n)

## The leaves of a calling not yet come: its pockets empty and a cord sewn through the leaf's edge.
func _sewn(lf: Control, side: int) -> void:
	var pr: Rect2 = L_PAGE_L if side == 0 else L_PAGE_R
	for i in PER_PAGE:
		var o: Vector2 = L_POCKETS[side]
		lf.add_child(_empty_pocket(o + Vector2((i % 3) * L_STEP.x, (i / 3) * L_STEP.y)))
	# a linen cord through holes punched along the leaf, over its edge and back, knotted at the head
	var x := pr.end.x - 26.0 if side == 1 else pr.position.x + 26.0
	var out := pr.end.x + 2.0 if side == 1 else pr.position.x - 2.0
	var y := 176.0
	var pts: Array = []
	while y < 820.0:
		pts.append(Vector2(x, y))
		pts.append(Vector2(out, y + 20.0))
		y += 40.0
	for p in pts.slice(0, pts.size(), 2):
		var hole := ColorRect.new()   # a punched hole, dark, with the vellum's torn rim round it
		hole.color = Color(0.1, 0.06, 0.03)
		hole.size = Vector2(5, 5)
		hole.position = p - Vector2(2.5, 2.5)
		hole.mouse_filter = Control.MOUSE_FILTER_IGNORE
		lf.add_child(hole)
	var layers := [[5.0, Color(0.16, 0.1, 0.05, 0.75), Vector2(1.2, 1.6)], [4.0, Color(0.62, 0.52, 0.36), Vector2.ZERO], [1.6, Color(0.86, 0.78, 0.6), Vector2(-0.6, -0.8)]]
	for L in layers:
		var cord := Line2D.new()
		cord.width = L[0]
		cord.default_color = L[1]
		cord.antialiased = true
		cord.joint_mode = Line2D.LINE_JOINT_ROUND
		cord.begin_cap_mode = Line2D.LINE_CAP_ROUND
		cord.end_cap_mode = Line2D.LINE_CAP_ROUND
		for p in pts:
			cord.add_point(p + L[2])
		lf.add_child(cord)
	for k in 9:   # the lay of the twist: short slanted strokes along the cord
		var i := k * 3 % (pts.size() - 1)
		var m: Vector2 = (pts[i] + pts[i + 1]) / 2.0
		var tw := Line2D.new()
		tw.width = 1.2
		tw.default_color = Color(0.3, 0.22, 0.12, 0.8)
		tw.add_point(m + Vector2(-2, -2))
		tw.add_point(m + Vector2(2, 1))
		lf.add_child(tw)
	var kn := Line2D.new()
	kn.width = 6.0
	kn.default_color = Color(0.55, 0.45, 0.3)
	kn.antialiased = true
	for j in 7:
		var a := j / 6.0 * TAU
		kn.add_point(Vector2(x, 160) + Vector2(cos(a) * 5.0, sin(a) * 4.0))
	lf.add_child(kn)
	if side == 0:
		_pinned_note(lf, Vector2(pr.position.x + pr.size.x / 2.0, 470), "These leaves are sewn shut. Lucan will cut the thread when this calling's first keeper comes to the abbey.", -3.0)

## A card for a pocket: drawn at full size into its own buffer (once), then shown at the pocket's size, so the
## card's thin strokes (keyword underlines, rules) are averaged down instead of dropped between pixels.
const PAD := 34.0
func _pocket_card(id: String) -> Control:
	var holder := Control.new()
	holder.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var vp := SubViewport.new()
	vp.size = Vector2i(int(UiCard.W + PAD * 2), int(UiCard.H + PAD * 2))
	vp.transparent_bg = true
	vp.render_target_update_mode = SubViewport.UPDATE_ONCE
	vp.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_LINEAR
	var cv := UiCard.new()
	cv.setup(self, -1, -1, id)
	cv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	cv.position = Vector2(PAD, PAD)
	cv.set_process(false)          # a still card: no sway in a pocket
	vp.add_child(cv)
	holder.add_child(vp)
	var tr := TextureRect.new()
	tr.texture = vp.get_texture()
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.stretch_mode = TextureRect.STRETCH_SCALE
	tr.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	tr.size = Vector2(vp.size) * CARD_K
	tr.position = CARD_AT - Vector2(PAD, PAD) * CARD_K
	tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	holder.add_child(tr)
	return holder

func _empty_pocket(at: Vector2) -> Control:
	var r := Control.new()
	r.position = at
	r.size = L_POCKET
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var h := _tex(A + "horn.png", Vector2.ZERO, L_POCKET, r)
	h.modulate.a = 0.85
	return r

## One pocket: the card set down in it, Lucan's pencil outline, or his sealed note; then the horn pane over it.
func _slot(id: String, at: Vector2) -> Control:
	var st := CardBook.state(id)
	var c: Dictionary = Data.CARDS[id]
	var r := Control.new()
	r.position = at
	r.size = L_POCKET
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.set_meta("id", id)
	var content := Control.new()
	content.size = L_POCKET
	content.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.add_child(content)
	if st == "set":
		content.add_child(_pocket_card(id))
	else:
		var p := _tex(A + "pencil.png", Vector2.ZERO, L_POCKET, content)
		p.modulate.a = 1.0 if st == "missing" else 0.5
		_pencilled(String(c.name), Rect2(18, 12, 116, 30), 16, content)
		if st == "missing":
			_pencilled(CardBook.group_name(id), Rect2(20, 152, 112, 30), 14, content)
		else:
			var note := Control.new()
			note.position = Vector2(14, 26)
			note.size = Vector2(124, 92)
			note.pivot_offset = Vector2(62, 46)
			note.rotation_degrees = float(hash(id) % 5) - 2.0     # tucked in a little askew, inside the stitching
			note.mouse_filter = Control.MOUSE_FILTER_IGNORE
			content.add_child(note)
			_tex(A + "note.png", Vector2.ZERO, Vector2(124, 92), note)
			var t: Dictionary = Unlocks.tasks().get(id, {})
			var tier: String = {"early": "an early task", "progress": "a steady task", "hard": "a hard task"}.get(String(t.get("tier", "")), "a task")
			_lbl("To be earned", Vector2(8, 16), Vector2(90, 20), 15, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER, note)
			_para("a mystery" if t.get("mystery", false) else tier, Vector2(8, 38), Vector2(90, 34), 14, UiStyle.font_it, INK, note)
	var horn := _tex(A + "horn.png", Vector2.ZERO, L_POCKET, r)
	horn.flip_h = hash(id) % 2 == 0      # no two neighbouring panes catch the light the same way
	horn.modulate.a = 0.92
	# the catch over it all: hover lifts the card a little out of its pocket, a click lifts it out
	var hit := Control.new()
	hit.size = L_POCKET
	hit.mouse_filter = Control.MOUSE_FILTER_STOP
	hit.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	hit.tooltip_text = _tip(id, st)
	r.add_child(hit)
	hit.mouse_entered.connect(func():
		if turning:
			return
		Sfx.play("ui.hover")
		var tw := content.create_tween().set_parallel()
		tw.tween_property(content, "position:y", -10.0, 0.16).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
		tw.tween_property(horn, "modulate", Color(1.12, 1.08, 1.0, 1.0), 0.16))
	hit.mouse_exited.connect(func():
		var tw := content.create_tween().set_parallel()
		tw.tween_property(content, "position:y", 0.0, 0.14)
		tw.tween_property(horn, "modulate", Color(1, 1, 1, 0.92), 0.14))
	hit.gui_input.connect(func(ev: InputEvent):
		if ev is InputEventMouseButton and ev.pressed and not turning:
			if ev.button_index == MOUSE_BUTTON_LEFT:
				_lift_open(id, r.global_position + CARD_AT)
			elif ev.button_index == MOUSE_BUTTON_WHEEL_DOWN:
				turn(1)
			elif ev.button_index == MOUSE_BUTTON_WHEEL_UP:
				turn(-1))
	return r

func _tip(id: String, st: String) -> String:
	var c: Dictionary = Data.CARDS[id]
	match st:
		"set":
			var row := CardBook.row(id)
			return "%s\nPlayed %d times" % [c.name, int(row.get("p", 0))]
		"missing":
			return "%s\nOpen, but never yet carried home" % c.name
	var t: Dictionary = Unlocks.tasks().get(id, {})
	if t.get("mystery", false):
		return "%s\nTo be earned: \"%s\"" % [c.name, t.get("hint", "")]
	return "%s\nTo be earned: %s" % [c.name, t.get("text", "")]

# ------------------------------------------------------------------ turning the leaves
func _curls() -> void:
	var n := _spreads(_list().size())
	curl_l.visible = spread > 0
	curl_r.visible = spread < n - 1

func _curl(right: bool) -> TextureButton:
	var b := TextureButton.new()
	b.texture_normal = load(A + ("curl_r.png" if right else "curl_l.png"))
	b.ignore_texture_size = true
	b.stretch_mode = TextureButton.STRETCH_SCALE
	b.size = Vector2(104, 104)
	b.position = Vector2(L_PAGE_R.end.x - 104, L_PAGE_R.end.y - 102) if right else Vector2(L_PAGE_L.position.x, L_PAGE_L.end.y - 102)
	b.pivot_offset = Vector2(104, 104) if right else Vector2(0, 104)
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	b.tooltip_text = "Turn the leaf" if right else "Turn back"
	b.mouse_entered.connect(func(): b.create_tween().tween_property(b, "scale", Vector2(1.22, 1.22), 0.16).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT))
	b.mouse_exited.connect(func(): b.create_tween().tween_property(b, "scale", Vector2.ONE, 0.14))
	b.pressed.connect(func(): turn(1 if right else -1))
	add_child(b)
	return b

## Turns the leaf: the page lifts at the spine and swings over, its back becoming the new facing page.
func turn(d: int) -> void:
	var n := _spreads(_list().size())
	var to := spread + d
	if turning or to < 0 or to >= n or lift != null:
		return
	turning = true
	Sfx.play("ui.tab")
	var from_side := 1 if d > 0 else 0
	var moving: Control = leaf_r if d > 0 else leaf_l       # the leaf that swings over, with what is on it
	var under: Control = leaf_r if d > 0 else leaf_l
	var other: Control = leaf_l if d > 0 else leaf_r
	# a copy of the swinging leaf's vellum, carrying its pockets
	var pr: Rect2 = L_PAGE_R if d > 0 else L_PAGE_L
	var sheet := _leaf_sheet(pr, from_side)
	add_child(sheet)
	move_child(sheet, under.get_index() + 1)
	for ch in moving.get_children():
		ch.reparent(sheet.get_child(1))
	spread = to
	_fill(under, from_side)                       # what lies beneath is already the next spread's
	var back_side := 0 if d > 0 else 1
	var back_pr: Rect2 = L_PAGE_L if d > 0 else L_PAGE_R
	var back := _leaf_sheet(back_pr, back_side)
	var back_leaf: Control = back.get_child(1)
	_fill(back_leaf, back_side)
	back.scale = Vector2(0, 1)
	add_child(back)
	# as a leaf rises it turns its face from the candle and darkens toward its free edge; the leaf beneath takes its
	# shadow, widest when the leaf stands upright at the spine
	var sh_a := _shade_on(sheet, from_side)
	var sh_b := _shade_on(back, back_side)
	var cast := TextureRect.new()
	cast.texture = _grad(Color(0, 0, 0, 0.5), Color(0, 0, 0, 0.0))
	cast.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	cast.stretch_mode = TextureRect.STRETCH_SCALE
	cast.mouse_filter = Control.MOUSE_FILTER_IGNORE
	cast.position = Vector2(SPINE, pr.position.y)
	cast.size = Vector2(1, pr.size.y)
	add_child(cast)
	move_child(cast, sheet.get_index())
	var full: float = pr.size.x
	var tw := create_tween()
	tw.tween_method(func(t: float):
		var up := sin(t * PI)
		if t < 0.5:
			sheet.scale.x = max(0.0, cos(t * PI))
			sh_a.modulate.a = up * 0.85
			back.visible = false
			var wv: float = full * sheet.scale.x * 0.55 + 30.0 * up
			cast.flip_h = d < 0
			cast.size.x = wv
			cast.position.x = SPINE if d > 0 else SPINE - wv
		else:
			sheet.visible = false
			back.visible = true
			back.scale.x = max(0.0, -cos(t * PI))
			sh_b.modulate.a = up * 0.85
			var wv2: float = full * back.scale.x * 0.55 + 30.0 * up
			cast.flip_h = d > 0
			cast.size.x = wv2
			cast.position.x = SPINE - wv2 if d > 0 else SPINE
		cast.modulate.a = up, 0.0, 1.0, 0.46)
	tw.tween_callback(func():
		for ch in other.get_children():
			ch.queue_free()
		for ch in back_leaf.get_children():
			ch.reparent(other)
		sheet.queue_free()
		back.queue_free()
		cast.queue_free()
		turning = false
		_curls())

## The darkening over a turning leaf: none at the spine, deepest at its free edge.
func _shade_on(sheet: Control, side: int) -> TextureRect:
	var rim := ColorRect.new()   # the leaf's free edge catches the candle as it lifts
	rim.color = Color("f3e6c4")
	rim.size = Vector2(2, sheet.size.y - 8)
	rim.position = Vector2(0.0 if side == 0 else sheet.size.x - 2.0, 4)
	rim.mouse_filter = Control.MOUSE_FILTER_IGNORE
	sheet.add_child(rim)
	var t := TextureRect.new()
	t.texture = _grad(Color(0.08, 0.05, 0.03, 0.0), Color(0.08, 0.05, 0.03, 0.7))
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_SCALE
	t.flip_h = side == 0
	t.size = sheet.size
	t.modulate.a = 0.0
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	sheet.add_child(t)
	return t

var _grads := {}

func _grad(a: Color, b: Color) -> GradientTexture2D:
	var key := "%s%s" % [a, b]
	if not _grads.has(key):
		var g := Gradient.new()
		g.set_color(0, a)
		g.set_color(1, b)
		var gt := GradientTexture2D.new()
		gt.gradient = g
		gt.width = 128
		gt.height = 4
		_grads[key] = gt
	return _grads[key]

## A leaf of vellum cut from the album's own picture, hinged at the spine, with a layer for what it carries.
func _leaf_sheet(pr: Rect2, side: int) -> Control:
	var s := Control.new()
	s.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var x0 := pr.position.x if side == 0 else SPINE
	var x1 := SPINE if side == 0 else pr.end.x
	s.position = Vector2(x0, pr.position.y - 4)
	s.size = Vector2(x1 - x0, pr.size.y + 8)
	s.pivot_offset = Vector2(s.size.x if side == 0 else 0.0, s.size.y / 2)
	var at := AtlasTexture.new()
	at.atlas = load(A + "album.png")
	at.region = Rect2((s.position - L_CANVAS.position) * 2.0, s.size * 2.0)
	var t := TextureRect.new()
	t.texture = at
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.size = s.size
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	s.add_child(t)
	var carry := Control.new()
	carry.position = -s.position        # children keep the album's coordinates
	carry.size = size
	carry.mouse_filter = Control.MOUSE_FILTER_IGNORE
	s.add_child(carry)
	s.clip_contents = true
	return s

# ------------------------------------------------------------------ the index tongues
func _build_tabs() -> void:
	_clear(tabs_c)
	var secs := CardBook.sections()
	var step: float = min(84.0, 668.0 / secs.size())   # the fore-edge above the lifted corner
	var k: float = min(1.0, step / 84.0)
	var on_i := secs.find(sec)
	var order: Array = range(secs.size())
	if on_i >= 0:
		order.erase(on_i)
		order.append(on_i)                # the open tongue lies over its neighbours
	for i in order:
		var s: String = secs[i]
		var on: bool = s == sec
		var b := TextureButton.new()
		b.texture_normal = load(A + ("tab_on.png" if on else "tab.png"))
		b.ignore_texture_size = true
		b.stretch_mode = TextureButton.STRETCH_SCALE
		b.size = Vector2(108, 88) * k
		var rest := Vector2(L_PAGE_R.end.x + 2 + (10.0 if on else 0.0), 112 + i * step)
		b.position = rest
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		b.tooltip_text = CardBook.title(s) if not CardBook.sealed(s) else "Sewn shut"
		if not CardBook.sealed(s):
			var t := CardBook.tally(s)
			b.tooltip_text += "\n%d of %d set down" % [int(t[0]), int(t[1])]
		tabs_c.add_child(b)
		var disc := TextureRect.new()
		disc.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		disc.mouse_filter = Control.MOUSE_FILTER_IGNORE
		disc.size = Vector2(47, 47) * k
		disc.position = Vector2(62 - 23.5, 40 - 23.5) * k
		var dm := ShaderMaterial.new()
		dm.shader = DISC
		disc.material = dm
		if CardBook.sealed(s):
			disc.texture = load("res://assets/art/ui/seal.png")
			dm.set_shader_parameter("warm", 0.0)
		elif CardBook.is_calling(s):
			var at := AtlasTexture.new()
			at.atlas = load("res://assets/art/ui/portraits/%s.png" % s)
			at.region = Rect2(28, 4, 150, 150)
			disc.texture = at
		else:
			for e in CardBook.EXTRA:
				if e[0] == s:
					disc.texture = load(A + "%s.png" % e[2])
			dm.set_shader_parameter("warm", 0.0)
		dm.set_shader_parameter("dim", 1.0 if on else 0.82)
		b.add_child(disc)
		var key := s
		var nm_s: String = TAB_NAME.get(s, CardBook.title(s)) if not CardBook.sealed(s) else "Sewn shut"
		b.mouse_entered.connect(func():
			tab_name.text = nm_s
			tab_name.position.y = rest.y + 44 * k - 20
			tab_name.visible = true
			if key != sec:
				Sfx.play("ui.hover")
				b.create_tween().tween_property(b, "position:x", rest.x + 6, 0.12))
		b.mouse_exited.connect(func():
			tab_name.visible = false
			b.create_tween().tween_property(b, "position:x", rest.x, 0.12))
		b.pressed.connect(func():
			if key != sec and not turning and lift == null:
				_open_section(key))

# ------------------------------------------------------------------ the tokens and Lucan's choice of what to show
func _build_coins() -> void:
	_clear(coins_c)
	if not CardBook.is_calling(sec) or CardBook.sealed(sec):
		return
	var x0 := 190.0
	var cap := _lbl("show one frame's metal", Vector2(x0, 892), Vector2(432, 22), 16, UiStyle.font_it, Color("c2ad86"), HORIZONTAL_ALIGNMENT_CENTER, coins_c)
	_shadow(cap)
	for i in COINS.size():
		var k: String = COINS[i][0]
		var on := only == k
		var b := TextureButton.new()
		b.texture_normal = load(A + "coin_%s.png" % k)
		b.ignore_texture_size = true
		b.stretch_mode = TextureButton.STRETCH_SCALE
		var d := 66.0 if on else 58.0
		b.size = Vector2(d, d)
		b.position = Vector2(x0 + i * 72.0 + (72.0 - d) / 2.0, 938.0 - d / 2.0 + (3.0 if on else 0.0))
		var short: String = ["Starting", "Common", "Uncommon", "Rare", "Path", "Legend"][i]
		var nl := _lbl(short, Vector2(x0 + i * 72.0 - 4, 962), Vector2(80, 22), 14, UiStyle.font_sc, Color("e2c48a") if on else Color("b39d78"), HORIZONTAL_ALIGNMENT_CENTER, coins_c)
		_shadow(nl)
		b.modulate = Color(1.1, 1.05, 0.98) if on else (Color(1, 1, 1) if only == "" else Color(0.6, 0.56, 0.52))
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		b.tooltip_text = ("%s: showing only these. Strike it again to show every card." if on else "%s: show only these") % COINS[i][1]
		b.pressed.connect(func():
			only = "" if only == k else k
			spread = 0
			Sfx.play("ui.toggle")
			_refresh())
		coins_c.add_child(b)

func _build_shows() -> void:
	_clear(shows_c)
	if CardBook.sealed(sec):
		return
	var total := 0.0
	for e in SHOWS:
		total += UiStyle.font_it.get_string_size(e[1], HORIZONTAL_ALIGNMENT_LEFT, -1, 20).x + 6
	total += 26 * (SHOWS.size() - 1)
	var x: float = 1000.0 if CardBook.is_calling(sec) else roundf(SPINE - total / 2.0)
	for i in SHOWS.size():
		var key: String = SHOWS[i][0]
		var on: bool = show == key
		var f: FontFile = UiStyle.font_it
		var fs := 20
		var w := f.get_string_size(SHOWS[i][1], HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x + 6
		var l := _lbl(SHOWS[i][1], Vector2(x, 930), Vector2(w, 30), fs, f, Color("e2c48a") if on else Color("a8957a"), HORIZONTAL_ALIGNMENT_CENTER, shows_c)
		_shadow(l)
		l.mouse_filter = Control.MOUSE_FILTER_STOP
		l.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		l.tooltip_text = {"all": "Every card of the section, set down or not", "set": "Only the cards set down in the album", "missing": "Only the cards still to find or to earn"}[key]
		if on:   # Lucan's pen stroke under the choice, not a box round it
			var ln := Line2D.new()
			ln.width = 2.2
			ln.default_color = Color(0.62, 0.14, 0.1, 0.95)
			ln.antialiased = true
			for j in 9:
				var t := j / 8.0
				ln.add_point(Vector2(x + 4 + t * (w - 8), 961 + sin(t * 5.0 + i) * 1.3 - t * 1.5))
			shows_c.add_child(ln)
		l.gui_input.connect(func(ev: InputEvent):
			if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT and show != key:
				show = key
				spread = 0
				Sfx.play("ui.toggle")
				_refresh())
		if not on:
			l.mouse_entered.connect(func(): l.add_theme_color_override("font_color", Color("d8c09a")))
			l.mouse_exited.connect(func(): l.add_theme_color_override("font_color", Color("a8957a")))
		x += w
		if i < SHOWS.size() - 1:
			var dot := _lbl("·", Vector2(x, 930), Vector2(26, 30), 20, f, Color("8a7a62"), HORIZONTAL_ALIGNMENT_CENTER, shows_c)
			_shadow(dot)
			x += 26

func _refresh() -> void:
	_build_coins()
	_build_shows()
	_headline()
	_fill(leaf_l, 0)
	_fill(leaf_r, 1)
	_curls()

# ------------------------------------------------------------------ a card lifted out, with its record
func _lift_open(id: String, from: Vector2) -> void:
	if lift != null:
		return
	Sfx.play("ui.press")
	lift_id = id
	lift_plus = false
	hint.visible = false
	coins_c.visible = false
	shows_c.visible = false
	lift = Control.new()
	lift.size = size
	lift.mouse_filter = Control.MOUSE_FILTER_STOP
	add_child(lift)
	var veil := ColorRect.new()
	veil.color = Color(0.02, 0.012, 0.006, 0.0)
	veil.size = size
	Stage.bleed(veil)
	veil.mouse_filter = Control.MOUSE_FILTER_STOP
	veil.gui_input.connect(func(ev: InputEvent):
		if ev is InputEventMouseButton and ev.pressed and (ev.button_index == MOUSE_BUTTON_LEFT or ev.button_index == MOUSE_BUTTON_RIGHT):
			_lift_close())
	lift.add_child(veil)
	veil.create_tween().tween_property(veil, "color:a", 0.74, 0.2)
	_lift_fill(from)

const LIFT_K := 1.9
const LIFT_AT := Vector2(352, 214)
const SLIP_AT := Vector2(792, 186)

func _lift_fill(from := Vector2(-1, -1)) -> void:
	for i in range(lift.get_child_count() - 1, 0, -1):
		lift.get_child(i).queue_free()
	var id := lift_id
	var st := CardBook.state(id)
	var shown := id + ("+" if lift_plus and Data.CARDS.has(id + "+") else "")
	var cv := UiCard.new()
	cv.setup(self, -1, -1, shown)
	cv.reward_cb = func(): pass
	cv.mouse_filter = Control.MOUSE_FILTER_PASS
	cv.scale = Vector2(LIFT_K, LIFT_K)
	cv.position = LIFT_AT
	cv.base_y = LIFT_AT.y
	if st == "locked":
		cv.modulate = Color(0.6, 0.55, 0.5, 0.95)   # still in Lucan's locked press
	lift.add_child(cv)
	if st == "missing":
		cv.fx_mat.set_shader_parameter("dim", 0.85)   # only Lucan's sketch of it so far: drained to graphite
	if from.x >= 0:
		cv.position = from - global_position
		cv.scale = Vector2(CARD_K, CARD_K)
		var tw := cv.create_tween().set_parallel()
		tw.tween_property(cv, "position", LIFT_AT, 0.28).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		tw.tween_property(cv, "scale", Vector2(LIFT_K, LIFT_K), 0.28).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	# the seal that shows the card upgraded
	if Data.CARDS.has(id + "+"):
		var sb := TextureButton.new()
		sb.texture_normal = load("res://assets/art/ui/seal.png")
		sb.texture_hover = load("res://assets/art/ui/seal_hover.png")
		sb.ignore_texture_size = true
		sb.stretch_mode = TextureButton.STRETCH_SCALE
		sb.size = Vector2(76, 76)
		sb.position = LIFT_AT + Vector2(UiCard.W * LIFT_K / 2.0 - 38, UiCard.H * LIFT_K + 22)
		sb.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		sb.tooltip_text = "Show it plain" if lift_plus else "Show it upgraded"
		sb.pressed.connect(func(): lift_plus = not lift_plus; Sfx.play("ui.toggle"); _lift_fill())
		lift.add_child(sb)
		var pl := _lbl("+", Vector2(0, 8), Vector2(76, 56), 34, UiStyle.font_bl, CREAM, HORIZONTAL_ALIGNMENT_CENTER, sb)
		pl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var cap := _lbl("show it plain" if lift_plus else "show it upgraded", Vector2(sb.position.x - 40, sb.position.y + 74), Vector2(156, 24), 15, UiStyle.font_it, Color("d8c39a"), HORIZONTAL_ALIGNMENT_CENTER, lift)
		_shadow(cap)
	var slip := _tex(A + "slip.png", SLIP_AT, Vector2(440, 620), lift)
	slip.mouse_filter = Control.MOUSE_FILTER_STOP
	if from.x >= 0:
		slip.modulate.a = 0.0
		slip.position.x += 30
		var tw2 := slip.create_tween().set_parallel()
		tw2.tween_property(slip, "modulate:a", 1.0, 0.24).set_delay(0.08)
		tw2.tween_property(slip, "position:x", SLIP_AT.x, 0.28).set_delay(0.08).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	var c: Dictionary = Data.CARDS[id]
	var nm_s := String(c.name)
	_lbl(nm_s, Vector2(30, 52), Vector2(380, 40), _fit(UiStyle.font_bl, nm_s, 370, 32, 22), UiStyle.font_bl, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER, slip)
	_lbl("%s  ·  %s" % [CardBook.title(CardBook.section_of(id)), CardBook.group_name(id)], Vector2(30, 104), Vector2(380, 24), 16, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER, slip)
	var y := 138.0
	if st == "locked":
		var t: Dictionary = Unlocks.tasks().get(id, {})
		_lbl("Still to be earned", Vector2(40, y), Vector2(360, 30), 22, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER, slip)
		var tier: String = {"early": "An early task", "progress": "A steady task", "hard": "A hard task"}.get(String(t.get("tier", "")), "")
		if tier != "":
			_lbl(tier, Vector2(40, y + 32), Vector2(360, 22), 15, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER, slip)
		var mystery: bool = t.get("mystery", false)
		var body := ("\"%s\"" % t.get("hint", "")) if mystery else String(t.get("text", ""))
		_para(body, Vector2(52, y + 66), Vector2(336, 110), 22, UiStyle.font_rm if not mystery else UiStyle.font_it, INK, slip)
		if mystery:
			_para("Lucan has only rumour of what earns it.", Vector2(52, y + 180), Vector2(336, 40), 15, UiStyle.font_it, BROWN, slip)
		elif t.has("need"):
			var need := int(t.need)
			var p: int = min(Unlocks.progress(t), need)
			var line := ("best in one fight so far: %d of %d" if String(t.get("kind", "")) == "fight" else "%d of %d done") % [p, need]
			if need == 1:
				line = "not yet done" if p < 1 else "done"
			_tally(slip, Vector2(220, y + 228), p, need)
			_lbl(line, Vector2(40, y + 286), Vector2(360, 26), 18, UiStyle.font_sc, INK, HORIZONTAL_ALIGNMENT_CENTER, slip)
	else:
		var row := CardBook.row(id)
		var any := false
		for k in row:
			if k != "first" and int(row[k]) > 0:
				any = true
		if st == "missing":
			var my := y if any else 230.0
			_lbl("Not yet set down", Vector2(40, my), Vector2(360, 30), 22, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER, slip)
			_para("Open to every company, but never yet carried home. Take it into a deck and bring it back through the door, and Lucan will set it down in its pocket.", Vector2(52, my + 38), Vector2(336, 100), 17, UiStyle.font_it, BROWN, slip)
			y += 150
		if st == "set" or any:
			var stats := [
				["Played", int(row.get("p", 0))], ["Drawn", int(row.get("d", 0))],
				["Taken into a deck", int(row.get("t", 0))], ["Came home", int(row.get("c", 0))],
				["Won with it", int(row.get("w", 0))], ["Foes finished", int(row.get("k", 0))],
				["Damage dealt", int(row.get("dm", 0))], ["Heaviest blow", int(row.get("hit", 0))],
				["Block raised", int(row.get("bl", 0))],
			]
			var rows := int(ceil(stats.size() / 2.0))
			var rh: float = min(64.0, (520.0 - y - 30.0) / rows)
			for i in stats.size():
				var cx := 52.0 + (i % 2) * 178.0
				var cy := y + (i / 2) * rh
				if i == stats.size() - 1 and stats.size() % 2 == 1:
					cx = 141.0
				var v := int(stats[i][1])
				_lbl(str(v), Vector2(cx, cy), Vector2(158, 34), 30 if rh >= 56 else 24, UiStyle.font_rm, INK if v > 0 else Color(0.35, 0.28, 0.22, 0.55), HORIZONTAL_ALIGNMENT_CENTER, slip)
				_lbl(String(stats[i][0]), Vector2(cx, cy + (32 if rh >= 56 else 26)), Vector2(158, 20), 14, UiStyle.font_sc, BROWN, HORIZONTAL_ALIGNMENT_CENTER, slip)
			y += rows * rh
			if row.has("first"):
				_lbl("First set down on descent %d" % int(row.first), Vector2(40, y + 2), Vector2(360, 22), 15, UiStyle.font_it, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER, slip)
	var fl := String(c.get("flavour", ""))
	if fl != "":
		_para(fl, Vector2(50, 488), Vector2(340, 64), 15, UiStyle.font_it, Color("4a3424"), slip)
	var list := _list()
	var i0 := list.find(id)
	var hint := _lbl("%d of %d   ·   the arrow keys bring the next card   ·   click away or Esc to set it back" % [i0 + 1, list.size()] if i0 >= 0 else "click away or Esc to set it back", Vector2(240, 952), Vector2(1120, 26), 16, UiStyle.font_it, Color("d8c8a0"), HORIZONTAL_ALIGNMENT_CENTER, lift)
	_shadow(hint)

func _lift_step(d: int) -> void:
	var list := _list()
	var i := list.find(lift_id)
	if i < 0 or list.is_empty():
		return
	lift_id = list[(i + d + list.size()) % list.size()]
	lift_plus = false
	Sfx.play("ui.hover")
	_lift_fill()

func _lift_close() -> void:
	if lift == null:
		return
	var l := lift
	lift = null
	coins_c.visible = true
	shows_c.visible = true
	hint.visible = not CardBook.sealed(sec) and CardBook.is_calling(sec)
	Sfx.play("ui.back")
	var tw := l.create_tween()
	tw.tween_property(l, "modulate:a", 0.0, 0.14)
	tw.tween_callback(l.queue_free)

# ------------------------------------------------------------------ input and closing
func _gui_input(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.pressed and lift == null:
		if ev.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			turn(1)
		elif ev.button_index == MOUSE_BUTTON_WHEEL_UP:
			turn(-1)

func _unhandled_key_input(ev: InputEvent) -> void:
	if not (ev is InputEventKey and ev.pressed):
		return
	match ev.keycode:
		KEY_ESCAPE:
			if lift != null:
				_lift_close()
			else:
				close()
		KEY_RIGHT, KEY_D, KEY_PAGEDOWN:
			if lift != null:
				_lift_step(1)
			else:
				turn(1)
		KEY_LEFT, KEY_A, KEY_PAGEUP:
			if lift != null:
				_lift_step(-1)
			else:
				turn(-1)
		_:
			return
	get_viewport().set_input_as_handled()

func close() -> void:
	if is_queued_for_deletion():
		return
	Sfx.play("ui.close")
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	var tw := create_tween().set_parallel()
	tw.tween_property(self, "modulate:a", 0.0, 0.18)
	tw.tween_property(self, "scale", Vector2(0.97, 0.97), 0.2)
	tw.chain().tween_callback(func():
		if on_close.is_valid():
			on_close.call()
		queue_free())

func _ring() -> void:
	var rg := TextureRect.new()
	rg.texture = load("res://assets/art/ui/shop/light.png")
	rg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	rg.size = Vector2(130, 130)
	rg.position = Vector2(1448, -8)
	var rm := CanvasItemMaterial.new()
	rm.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	rg.material = rm
	rg.modulate = Color(1.0, 0.7, 0.4, 0.0)
	rg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(rg)
	var b := TextureButton.new()
	b.texture_normal = load(A + "ring.png")
	b.ignore_texture_size = true
	b.stretch_mode = TextureButton.STRETCH_SCALE
	b.size = Vector2(80, 80)
	b.position = Vector2(1474, 10)
	b.tooltip_text = "Shut the album (Esc)"
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	b.mouse_entered.connect(func(): rg.create_tween().tween_property(rg, "modulate:a", 0.55, 0.15))
	b.mouse_exited.connect(func(): rg.create_tween().tween_property(rg, "modulate:a", 0.0, 0.2))
	b.pressed.connect(close)
	add_child(b)

# ------------------------------------------------------------------ small helpers
## Takes a layer's children out at once (freed later), so an old leaf never shows under a new one for a frame.
func _clear(c: Node) -> void:
	for ch in c.get_children():
		c.remove_child(ch)
		ch.queue_free()

## Lucan's pencilled words in a pocket: one line, as large as fits from hi down to 12px, else two lines.
func _pencilled(text: String, r: Rect2, hi: int, parent: Node) -> void:
	var fs := _fit(UiStyle.font_it, text, r.size.x, hi, 12)
	if UiStyle.font_it.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x <= r.size.x:
		var l := _lbl(text, r.position, Vector2(r.size.x, r.size.y), fs, UiStyle.font_it, GRAPH, HORIZONTAL_ALIGNMENT_CENTER, parent)
		l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	else:
		_para(text, r.position - Vector2(0, 4), Vector2(r.size.x, r.size.y + 8), 12, UiStyle.font_it, GRAPH, parent)

## The largest size from hi down to lo at which text fits in width.
static func _fit(font: Font, text: String, width: float, hi: int, lo: int) -> int:
	var fs := hi
	while fs > lo and font.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > width:
		fs -= 1
	return fs
func _layer() -> Control:
	var c := Control.new()
	c.size = size
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(c)
	return c

func _tex(path: String, pos: Vector2, sz: Vector2, parent: Node) -> TextureRect:
	var t := TextureRect.new()
	t.texture = load(path)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_SCALE
	t.position = pos
	t.size = sz
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(t)
	return t

func _lbl(text: String, pos: Vector2, sz: Vector2, fs: int, font: FontFile, col: Color, align: int, parent: Node) -> Label:
	var l := Label.new()
	l.add_theme_font_override("font", font)       # the font first: the size is then measured in it
	l.add_theme_font_size_override("font_size", fs)
	l.add_theme_color_override("font_color", col)
	l.text = text
	l.horizontal_alignment = align
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(l)
	l.position = pos
	l.size = sz
	# a label built before its parent is in the tree measures itself in the default font and widens; it is set to
	# its box again once it is in the tree with its own font
	l.ready.connect(func(): l.size = sz, CONNECT_ONE_SHOT)
	return l

## Lucan's tally of a task: strokes in fives, the ones done in ink, the rest ruled faint (twenty at most;
## a longer task shows a ruled line filled in ink to its share).
func _tally(parent: Control, centre: Vector2, done: int, need: int) -> void:
	if need <= 20:
		var groups := int(ceil(need / 5.0))
		var gw := 44.0
		var x0 := centre.x - groups * gw / 2.0
		for i in need:
			var g := i / 5
			var j := i % 5
			var ln := Line2D.new()
			ln.width = 2.6
			ln.antialiased = true
			ln.default_color = Color(0.17, 0.11, 0.07, 0.95) if i < done else Color(0.42, 0.33, 0.24, 0.42)
			var gx := x0 + g * gw
			if j < 4:
				var x := gx + 6 + j * 8.0
				ln.add_point(Vector2(x + 1, centre.y - 16))
				ln.add_point(Vector2(x - 1, centre.y + 16))
			else:
				ln.add_point(Vector2(gx + 1, centre.y + 12))
				ln.add_point(Vector2(gx + 36, centre.y - 12))
			parent.add_child(ln)
		return
	for k in 2:
		var ln := Line2D.new()
		ln.width = 5.0 if k == 0 else 4.0
		ln.antialiased = true
		ln.begin_cap_mode = Line2D.LINE_CAP_ROUND
		ln.end_cap_mode = Line2D.LINE_CAP_ROUND
		ln.default_color = Color(0.42, 0.33, 0.24, 0.3) if k == 0 else Color(0.55, 0.1, 0.07, 0.95)
		var frac: float = 1.0 if k == 0 else clampf(done / float(need), 0.0, 1.0)
		if frac <= 0.0:
			continue
		for t in 12:
			var u: float = t / 11.0 * frac
			ln.add_point(Vector2(centre.x - 130 + u * 260, centre.y + sin(u * 9.0) * 1.2))
		parent.add_child(ln)

## A wrapped paragraph: wrapping is set before the text, so the label keeps its width.
func _para(text: String, pos: Vector2, sz: Vector2, fs: int, font: FontFile, col: Color, parent: Node) -> Label:
	var l := Label.new()
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.custom_minimum_size = Vector2(sz.x, 0)
	l.add_theme_font_override("font", font)
	l.add_theme_font_size_override("font_size", fs)
	l.add_theme_color_override("font_color", col)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	l.text = text
	parent.add_child(l)
	l.position = pos
	l.size = sz
	l.ready.connect(func(): l.size = sz, CONNECT_ONE_SHOT)
	return l

func _rich(text: String, pos: Vector2, sz: Vector2, fs: int, parent: Node) -> RichTextLabel:
	var r := RichTextLabel.new()
	r.bbcode_enabled = true
	r.fit_content = false
	r.scroll_active = false
	r.position = pos
	r.size = sz
	r.add_theme_font_override("normal_font", UiStyle.font_rm)
	r.add_theme_font_override("italics_font", UiStyle.font_it)
	r.add_theme_font_size_override("normal_font_size", fs)
	r.add_theme_font_size_override("italics_font_size", fs)
	r.add_theme_color_override("default_color", INK)
	r.text = text
	parent.add_child(r)
	return r

func _shadow(l: Label) -> void:
	l.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.85))
	l.add_theme_constant_override("shadow_offset_x", 1)
	l.add_theme_constant_override("shadow_offset_y", 2)
	l.add_theme_constant_override("shadow_outline_size", 4)
