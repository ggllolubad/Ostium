class_name CardAlbum
extends Control
## The card album (Cole, 2026-12-17; on the table since 2026-12-30): Brother Lucan's album of every card in the game. It lies shut on his desk; taken up, it is laid on the open Codex and its
## cover swings over: the same table, the same lamp, no screen of its own. A leather tongue for each calling (and for the world cards, the common stock and the afflictions) stands
## out of the fore-edge; each leaf holds nine cards laid on the vellum. A card carried home is set down in its place; a card that is open but has never come home leaves Lucan's
## pencil outline and its name; a card still to be earned leaves a sealed note. Pull a leaf's lifted corner (or the wheel, or the arrow keys) to turn; strike a token to see only
## one frame metal; click a card to take it out: it is laid on the left leaf, Lucan's account of it on the right.
## Contents and the record: CardBook. Pictures: art/abbey_mock/ink3/table_scriptorium_album.py (items/album.webp). What is written or laid on the leaves is laid out flat (the L_* rects)
## and put on the bent leaves by LaidInk through the nets `album` and `aslip` of laid.json (table_laid.py).

const A := "res://assets/art/ui/album/"
const INK := Color("2b1d12")
const RUBRIC := Color("8a1a14")
const BROWN := Color("4c3524")
const CREAM := Color("f1e2c0")
const GRAPHITE := Color(0.24, 0.23, 0.25, 0.85)
const DISC := preload("res://shaders/album_disc.gdshader")

const BOOK := {"gutter": 668, "x0": 80, "x1": 1254, "y0": 151, "y1": 879}    # the open leaves as they are seen
const LAID_SHUT := Rect2(664, 141, 606, 750)                                 # the shut album when it is brought up, before its cover swings
const L_PAGE_L := Rect2(20, 110, 612, 760)      # the leaves laid out flat (table_laid.py)
const L_PAGE_R := Rect2(640, 110, 612, 760)
const L_POCKET := Vector2(152, 204)
const L_STEP := Vector2(164, 216)
const L_POCKETS := [Vector2(80, 168), Vector2(712, 168)]
const L_TEXT := [Rect2(76, 110, 488, 760), Rect2(708, 110, 488, 760)]
const PER_PAGE := 9
const CARD_K := 145.0 / 186.0      # a card laid in its place on the leaf
const CARD_AT := Vector2(3.5, 4)
const COINS := [["S", "Starting cards and kit", "Starting"], ["C", "Common", "Common"], ["U", "Uncommon", "Uncommon"], ["R", "Rare", "Rare"], ["X", "Path cards", "Path"], ["L", "Legendary", "Legend"]]
const SHOWS := [["all", "every card"], ["set", "set down"], ["missing", "still to find"]]
const TAB_NAME := {"worlds": "Worlds", "neutral": "Stock", "grim": "Afflictions"}
const GRAPH := Color(0.16, 0.145, 0.125, 0.95)
const OWN := 0.985                 # LaidInk: a picture with this cover keeps its own colours instead of being printed on the ground
const TABS_Y := 170.0
const TABS_D := 56.0

var hub: Node                     # the hub, for the keeper's line; may be null (tests)
var table: TableScriptorium = null   # the desk it lies on; without one (tests) it brings the desk's picture itself
var on_close: Callable
var sec := ""
var spread := 0
var only := ""                    # a frame metal group (COINS key) to show alone, or "" for every card
var show := "all"
var turning := false
var kit: TableSet
var shades: Node2D                # shadows of what lies there
var lying: Node2D                 # the book, its tongues, corners and tokens
var sheet: Control                # everything written or laid flat, for LaidInk
var ink: LaidInk
var leaf: TableLeaf = null
var book: TablePiece
var tab_p: TablePiece = null
var corner_l: TablePiece
var corner_r: TablePiece
var coin_p := {}
var leaf_l: Control
var leaf_r: Control
var tabs_c: Control
var coins_c: Control
var fixed_c: Control
var curl_l: Button
var curl_r: Button
var lift: Control = null
var lift_id := ""
var lift_plus := false
var lift_ink: LaidInk
var lift_words: Control
var lift_card: Control
var swing: Swing = null

func _ready() -> void:
	UiStyle.load_fonts()
	size = Stage.SIZE
	mouse_filter = Control.MOUSE_FILTER_STOP
	kit = TableSet.enter("scriptorium")
	if table == null:
		var desk := TextureRect.new()
		desk.texture = kit.tex(kit.dir() + "table.webp")
		desk.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		Stage.centre(desk, Vector2(2400, 1250))
		desk.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(desk)
	shades = Node2D.new()
	lying = Node2D.new()
	add_child(shades)
	add_child(lying)
	book = _piece("album_open")
	corner_l = _piece("acurl_l")
	corner_r = _piece("acurl_r")
	for c in COINS:
		coin_p[c[0]] = _piece("acoin_" + c[0])
	sheet = Control.new()
	sheet.size = size
	sheet.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(sheet)
	leaf_l = _layer()
	leaf_r = _layer()
	tabs_c = _layer()
	coins_c = _layer()
	fixed_c = _layer()
	curl_l = _curl(false)
	curl_r = _curl(true)
	ink = LaidInk.new().setup(self, [sheet], LaidInk.BIT >> 1)
	ink.nets = kit.nets(["album"])
	ink.z_index = 1
	add_child(ink)
	_shut_link()
	if sec == "":
		sec = _first_section()
	_open_section(sec, false)
	Sfx.play("ui.open")
	_swing_in()

func _piece(id: String) -> TablePiece:
	var p := TablePiece.new()
	lying.add_child(p)
	return p.setup(kit, "album", id, Vector2.ZERO, shades)

func _seen(p: TablePiece, on: bool) -> void:
	if p != null:
		p.visible = on
		p.shade.visible = on

func _layer() -> Control:
	var c := Control.new()
	c.size = size
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	sheet.add_child(c)
	return c

func _first_section() -> String:
	for s in CardBook.sections():
		if not CardBook.sealed(s):
			return s
	return "neutral"

## The way back is where every table has it, on the front of the desk.
func _shut_link() -> void:
	var r: Array = kit.J.back
	var b := Button.new()
	b.text = "Shut the album"
	b.add_theme_font_size_override("font_size", 24)
	b.focus_mode = Control.FOCUS_NONE
	b.position = Vector2(r[0], r[1])
	b.size = Vector2(r[2], r[3])
	Ink.link(b, true, true)
	b.pressed.connect(close)
	fixed_c.add_child(b)

# ================================================================== taken up, opened, shut again
func _still() -> bool:
	return TableView.still_eye()

func _swing_in() -> void:
	if _still():
		if table != null:
			table.album_lies(true)
		if DisplayServer.get_name() != "headless":
			modulate.a = 0.0
			create_tween().tween_property(self, "modulate:a", 1.0, 0.18)
		return
	_shown(false)
	if table != null:
		table.album_gone()
	swing = Swing.new()
	swing.host = self
	add_child(swing)
	swing.over = func():
		if table != null:
			table.tongues_in(true)
	swing.done = func():
		swing = null
		if table != null:
			table.album_lies(true)
		_shown(true)
		ink.modulate.a = 0.0
		create_tween().tween_property(ink, "modulate:a", 1.0, 0.16)

func _shown(on: bool) -> void:
	for n in [shades, lying, sheet, ink]:
		n.visible = on

func close() -> void:
	if is_queued_for_deletion() or mouse_filter == Control.MOUSE_FILTER_IGNORE:
		return
	Sfx.play("ui.close")
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	var gone := func():
		if on_close.is_valid():
			on_close.call()
		queue_free()
	if table != null:
		table.album_gone()
		table.album_lies(false)
	if _still():
		if DisplayServer.get_name() == "headless":
			gone.call()
			return
		var tw := create_tween()
		tw.tween_property(self, "modulate:a", 0.0, 0.18)
		tw.tween_callback(gone)
		return
	if is_instance_valid(leaf):
		leaf.queue_free()
	if swing != null:
		swing.dir = -1
	else:
		_shown(false)
		swing = Swing.new()
		swing.host = self
		swing.dir = -1
		swing.t = 1.0
		add_child(swing)
	swing.done = gone

## The album on its way: it comes up from where it lay, over the Codex, and its cover swings on the back; or all of it the other way about.
class Swing:
	extends Node2D
	const T := 0.78
	const UP := 0.42              # this much of the way it is still shut
	const N := 18
	var host: CardAlbum
	var dir := 1
	var t := 0.0
	var done: Callable
	var over := Callable()       # called once, when it lies over the Codex
	var tx: Texture2D
	var S: Dictionary
	var O: Dictionary
	var from: Rect2

	func _ready() -> void:
		var sh: Dictionary = host.kit.sheet("album")
		tx = sh.tex
		S = sh.map.album_shut
		O = sh.map.album_open
		var a: Array = host.kit.J.album.rect
		from = Rect2(a[0], a[1], a[2], a[3])
		texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS

	func _process(dt: float) -> void:
		t += dir * minf(dt, 0.04) / (T if dir > 0 else T * 0.72)
		if (dir > 0 and t >= 1.0) or (dir < 0 and t <= 0.0):
			set_process(false)
			var f := done
			f.call()
			queue_free()
			return
		if over.is_valid() and t > UP:
			over.call()
			over = Callable()
		queue_redraw()

	static func _e(x: float) -> float:
		var q := clampf(x, 0.0, 1.0)
		return q * q * (3.0 - 2.0 * q)

	func _rect(d: Dictionary) -> Rect2:       # where the thing of the sheet lies
		return Rect2(Vector2(d.at[0], d.at[1]) + Vector2(d.o[0], d.o[1]), Vector2(d.w[0], d.w[1]))

	func _part(d: Dictionary, r: Rect2, to: Rect2, c := Color.WHITE) -> void:       # the part r of it (stage px), drawn into `to`
		var all := _rect(d)
		var k := Vector2(d.r[2], d.r[3]) / all.size
		draw_texture_rect_region(tx, to, Rect2(Vector2(d.r[0], d.r[1]) + (r.position - all.position) * k, r.size * k), c)

	func _dark(r: Rect2, soft: float, a: float) -> void:
		for i in 7:
			var g := soft * (i + 1) / 7.0
			draw_rect(r.grow(g), Color(0.04, 0.02, 0.01, a / 7.0))

	func _draw() -> void:
		var whole := _rect(S)
		var open := _rect(O)
		var g := float(BOOK.gutter)
		if t < UP:
			var e := _e(t / UP)
			var hop := sin(e * PI)
			var r := Rect2(from.position.lerp(LAID_SHUT.position, e), from.size.lerp(LAID_SHUT.size, e))
			var k := r.size / LAID_SHUT.size
			var q := Rect2(r.position + (whole.position - LAID_SHUT.position) * k - Vector2(0, 26.0 * hop), whole.size * k)
			_dark(Rect2(r.position + Vector2(8, 10) * (0.4 + hop * 2.0), r.size), 10.0 + 26.0 * hop, 0.5)
			_part(S, whole, q)
			return
		var a := PI * _e((t - UP) / (1.0 - UP))
		var c := cos(a)
		var s := sin(a)
		_dark(Rect2(g, LAID_SHUT.position.y + 6, LAID_SHUT.size.x + 4, LAID_SHUT.size.y), 12.0, 0.5)
		var right := Rect2(g, open.position.y, open.end.x - g, open.size.y)
		_part(O, right, right)
		_tongues()
		var side := Rect2(g, whole.position.y, whole.end.x - g, whole.size.y) if c > 0.0 else Rect2(open.position, Vector2(g - open.position.x, open.size.y))
		var w := side.size.x
		# what the cover throws on both sides
		var x := g + c * w
		var far := g + (w if c > 0.0 else -w)
		draw_polygon(PackedVector2Array([Vector2(x, side.position.y), Vector2(lerpf(x, far, 0.5), side.position.y), Vector2(lerpf(x, far, 0.5), side.end.y), Vector2(x, side.end.y)]),
			PackedColorArray([Color(0.05, 0.03, 0.02, 0.5 * s), Color(0.05, 0.03, 0.02, 0), Color(0.05, 0.03, 0.02, 0), Color(0.05, 0.03, 0.02, 0.5 * s)]))
		var d := S if c > 0.0 else O
		var all := _rect(d)
		var u0 := Vector2(d.r[0], d.r[1])
		var uk := Vector2(d.r[2], d.r[3]) / all.size
		var ts := tx.get_size()
		var lit := lerpf(0.45, 1.0, absf(c))
		var col := Color(lit, lit * 0.985, lit * 0.96)
		for i in N:
			var p0 := float(i) / N
			var p1 := float(i + 1) / N
			var P := PackedVector2Array()
			var U := PackedVector2Array()
			for v in [Vector2(p0, 0), Vector2(p1, 0), Vector2(p1, 1), Vector2(p0, 1)]:
				var yy: float = lerpf(side.position.y, side.end.y, v.y)
				var h: float = v.x * w * s
				var k := 1800.0 / (1800.0 - h)
				P.append(Vector2(800.0 + (g + c * v.x * w - 800.0) * k, 500.0 + (yy - 500.0) * k))
				var sx: float = g + v.x * w * (1.0 if c > 0.0 else -1.0)
				U.append((u0 + (Vector2(sx, yy) - all.position) * uk) / ts)
			draw_primitive(P, PackedColorArray([col, col, col, col]), U, tx)
		# the board's own thickness at its free edge
		var hh := w * s
		var kk := 1800.0 / (1800.0 - hh)
		var e0 := Vector2(800.0 + (g + c * w - 800.0) * kk, 500.0 + (side.position.y + 6.0 - 500.0) * kk)
		var e1 := Vector2(e0.x, 500.0 + (side.end.y - 6.0 - 500.0) * kk)
		var th := 3.0 + 9.0 * s
		var ex := th / 2.0 - 2.0
		draw_line(e0 + Vector2(ex, 0), e1 + Vector2(ex, 0), Color("17100b"), th + 3.0, true)
		draw_line(e0 + Vector2(ex, 2), e1 + Vector2(ex, -2), Color("4a2018"), th - 1.0, true)
		draw_line(e0 + Vector2(ex - th * 0.25, 4), e1 + Vector2(ex - th * 0.25, -4), Color("74382a"), 1.2, true)

	## The names on the tongues are there from the first moment.
	func _tongues() -> void:
		var i0 := CardBook.sections().find(host.sec)
		var m: Dictionary = host.kit.sheet("album").map
		if m.has("atab_%d" % i0):
			var r := _rect(m["atab_%d" % i0])
			_part(m["atab_%d" % i0], r, r)
		for l in host.tabs_c.get_children():
			if l is Label:
				var f: Font = l.get_theme_font("font")
				var fs: int = l.get_theme_font_size("font_size")
				var b: Vector2 = l.position + Vector2(0, (l.size.y + f.get_ascent(fs) - f.get_descent(fs)) / 2.0)
				draw_string_outline(f, b, l.text, HORIZONTAL_ALIGNMENT_CENTER, l.size.x, fs, 4, Color("1c0d08"))
				draw_string(f, b, l.text, HORIZONTAL_ALIGNMENT_CENTER, l.size.x, fs, l.get_theme_color("font_color"))

# ================================================================== the list on the leaves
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
	_refresh()

func _refresh() -> void:
	_build_coins()
	_fill(leaf_l, 0)
	_fill(leaf_r, 1)
	_curls()

## Builds one leaf (side 0 left, 1 right) of the current spread.
func _fill(lf: Control, side: int) -> void:
	_clear(lf)
	var list := _list()
	var at_page := spread * 2 + side
	var ids: Array = list.slice(at_page * PER_PAGE, at_page * PER_PAGE + PER_PAGE)
	var r: Rect2 = L_TEXT[side]
	var mid := Vector2(r.get_center().x, 470)
	if side == 0:
		var t := CardBook.title(sec) if not CardBook.sealed(sec) else "A Calling Not Yet Come"
		_lbl(t, Vector2(r.position.x, 113), Vector2(r.size.x, 48), _fit(UiStyle.font_bl, t, r.size.x, 38, 24), UiStyle.font_bl, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER, lf)
	elif not CardBook.sealed(sec):
		_tally_line(lf, r)
		_shows(lf, r)
	if CardBook.sealed(sec):
		_sewn(lf, side)
		return
	# the foot: the groups its cards belong to, and the leaf's number toward the back
	var groups: Array = []
	for id in ids:
		var g := CardBook.group_name(id)
		if not groups.has(g):
			groups.append(g)
	var foot := "" if groups.is_empty() else (" · ".join(groups) if groups.size() <= 2 else "%s to %s" % [groups[0], groups[groups.size() - 1]])
	_lbl(foot, Vector2(r.position.x + 60, 822), Vector2(r.size.x - 120, 30), _fit(UiStyle.font_sc, foot, r.size.x - 120, 22, 16), UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER, lf)
	_lbl(str(at_page + 1), Vector2(r.end.x - 50 if side == 0 else r.position.x, 822), Vector2(50, 30), 20, UiStyle.font_sc, BROWN, HORIZONTAL_ALIGNMENT_RIGHT if side == 0 else HORIZONTAL_ALIGNMENT_LEFT, lf)
	if ids.is_empty() and at_page == 0:
		_pinned_note(lf, mid, "No card of this section answers to what you are looking for. Strike the token again, or choose every card.")
	elif ids.is_empty() and side == 1:
		_pinned_note(lf, mid, "Nothing more of this kind on these leaves.", 2.5)
	for i in ids.size():
		lf.add_child(_slot(ids[i], (L_POCKETS[side] as Vector2) + Vector2((i % 3) * L_STEP.x, (i / 3) * L_STEP.y)))

## How many are set down: in brown while some are missing, in red with Lucan's tick once all are.
func _tally_line(lf: Control, r: Rect2) -> void:
	var t := CardBook.tally(sec)
	var full := int(t[0]) >= int(t[1])
	var s := "all %d set down" % int(t[1]) if full else "%d of %d set down" % [int(t[0]), int(t[1])]
	if only != "" or show != "all":
		s += "  ·  %d shown" % _list().size()
	_lbl(s, Vector2(r.position.x, 110), Vector2(r.size.x, 30), 22, UiStyle.font_sc, RUBRIC if full else INK, HORIZONTAL_ALIGNMENT_CENTER, lf)

## Lucan's choice of what to show, written under the count; his pen stroke marks the one that holds.
func _shows(lf: Control, r: Rect2) -> void:
	var f: FontFile = UiStyle.font_it
	var fs := 19
	var total := 26.0 * (SHOWS.size() - 1)
	for e in SHOWS:
		total += f.get_string_size(e[1], HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x + 6
	var x := roundf(r.get_center().x - total / 2.0)
	for i in SHOWS.size():
		var key: String = SHOWS[i][0]
		var on: bool = show == key
		var w := f.get_string_size(SHOWS[i][1], HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x + 6
		var l := _lbl(SHOWS[i][1], Vector2(x, 138), Vector2(w, 26), fs, f, RUBRIC if on else BROWN, HORIZONTAL_ALIGNMENT_CENTER, lf)
		l.mouse_filter = Control.MOUSE_FILTER_STOP
		l.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		l.tooltip_text = {"all": "Every card of the section, set down or not", "set": "Only the cards set down in the album", "missing": "Only the cards still to find or to earn"}[key]
		if on:
			var ln := Line2D.new()
			ln.width = 2.2
			ln.default_color = Color(0.45, 0.08, 0.06)
			ln.antialiased = true
			for j in 9:
				var t := j / 8.0
				ln.add_point(Vector2(x + 4 + t * (w - 8), 163 + sin(t * 5.0 + i) * 1.1 - t * 1.2))
			lf.add_child(ln)
		l.gui_input.connect(func(ev: InputEvent):
			if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT and show != key and not turning:
				show = key
				spread = 0
				Sfx.play("ui.toggle")
				_refresh.call_deferred())
		if not on:
			l.mouse_entered.connect(func(): l.add_theme_color_override("font_color", RUBRIC))
			l.mouse_exited.connect(func(): l.add_theme_color_override("font_color", BROWN))
		x += w
		if i < SHOWS.size() - 1:
			_lbl("·", Vector2(x, 138), Vector2(26, 26), fs, f, BROWN, HORIZONTAL_ALIGNMENT_CENTER, lf)
			x += 26

## A thing of the album's own sheet as a picture on the flat leaf, with the shadow it throws there. OWN: it keeps its colours.
func _laid_pic(id: String, r: Rect2, parent: Node) -> TextureRect:
	_under(r.grow_individual(-5, -5, -6, -7), 5, 0.26, parent)
	var S := kit.sheet("album")
	var d: Dictionary = S.map.get(id, {})
	var t := TextureRect.new()
	if not d.is_empty():
		var a := AtlasTexture.new()
		a.atlas = S.tex
		a.region = Rect2(d.r[0], d.r[1], d.r[2], d.r[3])
		t.texture = a
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_SCALE
	t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	t.position = r.position
	t.size = r.size
	t.modulate.a = OWN
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(t)
	return t

func _under(r: Rect2, soft: int, a: float, parent: Node, off := Vector2(2, 3)) -> void:
	var p := Panel.new()
	var b := StyleBoxFlat.new()
	b.bg_color = Color(0.05, 0.03, 0.02, a)
	b.set_corner_radius_all(6)
	b.shadow_color = Color(0.05, 0.03, 0.02, a)
	b.shadow_size = soft
	p.add_theme_stylebox_override("panel", b)
	p.position = r.position + off
	p.size = r.size
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(p)

## A note laid over the leaf, in Lucan's hand.
func _pinned_note(lf: Control, centre: Vector2, text: String, rot := -2.0) -> void:
	var n := Control.new()
	n.size = Vector2(382, 262)
	n.position = centre - n.size / 2.0
	n.pivot_offset = n.size / 2.0
	n.rotation_degrees = rot
	n.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lf.add_child(n)
	_laid_pic("anote_2", Rect2(Vector2.ZERO, n.size), n)
	_para(text, Vector2(34, 34), Vector2(286, 194), 21, UiStyle.font_it, INK, n)

## The leaves of a calling not yet come: its pockets empty and a cord sewn through the leaf's edge.
func _sewn(lf: Control, side: int) -> void:
	var pr: Rect2 = L_PAGE_L if side == 0 else L_PAGE_R
	# a linen cord through holes punched along the leaf, over its edge and back, knotted at the head
	var x := pr.end.x - 32.0 if side == 1 else pr.position.x + 32.0
	var out := pr.end.x - 4.0 if side == 1 else pr.position.x + 4.0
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
	var fine: float = clampf(ceilf(LaidInk.window_scale(self) * CARD_K * 1.15), 1.0, 3.0)      # drawn as large as this window will show it
	var full := Vector2(UiCard.W + PAD * 2, UiCard.H + PAD * 2)
	vp.size = Vector2i(full * fine)
	vp.transparent_bg = true
	vp.render_target_update_mode = SubViewport.UPDATE_ONCE
	vp.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_LINEAR
	var cv := UiCard.new()
	cv.setup(self, -1, -1, id)
	cv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	cv.position = Vector2(PAD, PAD)
	cv.set_process(false)          # a still card: no sway in a pocket
	var big := Node2D.new()
	big.scale = Vector2(fine, fine)
	big.add_child(cv)
	vp.add_child(big)
	holder.add_child(vp)
	_under(Rect2(CARD_AT, Vector2(UiCard.W, UiCard.H) * CARD_K), 5, 0.40, holder)
	var tr := TextureRect.new()
	tr.texture = vp.get_texture()
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.stretch_mode = TextureRect.STRETCH_SCALE
	tr.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	tr.size = full * CARD_K
	tr.modulate.a = OWN
	tr.position = CARD_AT - Vector2(PAD, PAD) * CARD_K
	tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	holder.add_child(tr)
	return holder

## One place on a leaf: the card laid there, Lucan's pencil sketch of it, or his sealed note. (Cole, 2026-12-17: no
## sleeves or panes over the cards; nothing like plastic belongs in the 1500s, so the card simply lies on the vellum.)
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
		_pencilled(String(c.name), Rect2(16, 12, 120, 30), 18, content)
		if st == "missing":
			_pencilled(CardBook.group_name(id), Rect2(16, 152, 120, 30), 16, content)
		else:
			var note := Control.new()
			note.position = Vector2(12, 56)
			note.size = Vector2(130, 90)
			note.pivot_offset = Vector2(65, 45)
			note.rotation_degrees = float(hash(id) % 5) - 2.0     # laid on the sketch a little askew
			note.mouse_filter = Control.MOUSE_FILTER_IGNORE
			content.add_child(note)
			_laid_pic("anote_%d" % (hash(id) % 2), Rect2(Vector2.ZERO, note.size), note)
			var t: Dictionary = Unlocks.tasks().get(id, {})
			var tier: String = {"early": "an early task", "progress": "a steady task", "hard": "a hard task"}.get(String(t.get("tier", "")), "a task")
			_lbl("To be earned", Vector2(9, 14), Vector2(88, 22), 15, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER, note)
			_para("a mystery" if t.get("mystery", false) else tier, Vector2(11, 38), Vector2(84, 36), 15, UiStyle.font_it, INK, note)
	# the catch over it all: hover lifts the card a little off the leaf, a click lifts it out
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
		var tw := content.create_tween()
		tw.tween_property(content, "position:y", -8.0, 0.16).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT))
	hit.mouse_exited.connect(func():
		var tw := content.create_tween()
		tw.tween_property(content, "position:y", 0.0, 0.14))
	hit.gui_input.connect(func(ev: InputEvent):
		if ev is InputEventMouseButton and ev.pressed and not turning:
			if ev.button_index == MOUSE_BUTTON_LEFT:
				_lift_open.call_deferred(id, ink.seen(r.position + CARD_AT))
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

# ================================================================== turning the leaves
func _curls() -> void:
	var n := _spreads(_list().size())
	curl_l.visible = spread > 0
	curl_r.visible = spread < n - 1
	_seen(corner_l, curl_l.visible)
	_seen(corner_r, curl_r.visible)

func _spot(r: Rect2, tip: String, cb: Callable, parent: Node, over := Callable()) -> Button:
	var b := Button.new()
	for st in ["normal", "hover", "pressed", "focus", "disabled", "hover_pressed"]:
		b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
	b.set_meta("no_flair", true)
	b.focus_mode = Control.FOCUS_NONE
	b.position = r.position
	b.size = r.size
	b.tooltip_text = tip
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	b.pressed.connect(cb)
	if over.is_valid():
		b.mouse_entered.connect(func(): over.call(true))
		b.mouse_exited.connect(func(): over.call(false))
	parent.add_child(b)
	return b

func _curl(right: bool) -> Button:
	var r := Rect2(L_PAGE_R.end - Vector2(92, 92), Vector2(92, 92)) if right else Rect2(Vector2(L_PAGE_L.position.x, L_PAGE_L.end.y - 92), Vector2(92, 92))
	var p := corner_r if right else corner_l
	return _spot(r, "Turn the leaf" if right else "Turn back", func(): turn(1 if right else -1), fixed_c, func(on: bool): p.raise(on))

## Turns the leaf: the page as it was is lifted at the back and laid over; under it the book is already at its new place.
func turn(d: int) -> void:
	var to := spread + d
	if turning or to < 0 or to >= _spreads(_list().size()) or lift != null or swing != null:
		return
	Sfx.play("ui.tab")
	_over_to(func():
		spread = to
		_refresh(), d)

func _over_to(what: Callable, d: int) -> void:
	if _still():
		what.call()
		return
	turning = true
	var was := TableLeaf.taken(self, d, BOOK, kit.sheet("album").tex)
	what.call()
	if was == null:
		turning = false
		return
	var o: Dictionary = kit.sheet("album").map.album_open
	was.pic = Rect2(Vector2(o.at[0], o.at[1]) + Vector2(o.o[0], o.o[1]), Vector2(o.w[0], o.w[1]))
	var ts := was.vellum.get_size()
	was.src = Rect2(Vector2(o.r[0], o.r[1]) / ts, Vector2(o.r[2], o.r[3]) / ts)
	was.z_index = 2
	leaf = was
	add_child(was)
	was.tree_exited.connect(func(): turning = false)

# ================================================================== the tongues
func _build_tabs() -> void:
	_clear(tabs_c)
	if tab_p != null:
		tab_p.queue_free()
		tab_p = null
	var secs := CardBook.sections()
	for i in secs.size():
		var s: String = secs[i]
		var on: bool = s == sec
		if on and i < 12:
			tab_p = _piece("atab_%d" % i)      # it stands out further, red and gilt, over its neighbours
		var r := Rect2(1260, TABS_Y + i * TABS_D, 108 if on else 98, 46)
		var shut := CardBook.sealed(s)
		var t := "sewn shut" if shut else String(TAB_NAME.get(s, CardBook.title(s))).trim_prefix("The ")
		var f: FontFile = UiStyle.font_it if shut else UiStyle.font_sc
		var l := _lbl(t, r.position + Vector2(-2, 1), r.size - Vector2(4, 4), 16, f, Color("ffe9b8") if on else (Color("cbb08a") if shut else Color("f3d9a0")), HORIZONTAL_ALIGNMENT_CENTER, tabs_c)
		l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		l.autowrap_mode = TextServer.AUTOWRAP_OFF
		l.add_theme_color_override("font_outline_color", Color("1c0d08"))
		l.add_theme_constant_override("outline_size", 4)
		var tip := CardBook.title(s) if not shut else "Sewn shut until this calling comes to the abbey"
		if not shut:
			var n := CardBook.tally(s)
			tip += "\n%d of %d set down" % [int(n[0]), int(n[1])]
		var key := s
		var from := secs.find(sec)
		_spot(r, tip, func():
			if key != sec and not turning and lift == null and swing == null:
				_over_to(func(): _open_section(key), 1 if i > from else -1), tabs_c, func(o: bool):
			if key != sec:
				if o:
					Sfx.play("ui.hover")
				l.add_theme_color_override("font_color", Color("fff3d0") if o else (Color("cbb08a") if shut else Color("f3d9a0"))))

# ================================================================== the tokens
func _build_coins() -> void:
	_clear(coins_c)
	var there: bool = CardBook.is_calling(sec) and not CardBook.sealed(sec)
	for i in COINS.size():
		var k: String = COINS[i][0]
		var p: TablePiece = coin_p[k]
		_seen(p, there)
		if not there:
			continue
		var on := only == k
		p.raise(on)
		p.modulate = Color.WHITE if only == "" or on else Color(0.62, 0.58, 0.55)
		var pd: Dictionary = kit.sheet("album").map["acoin_" + k]
		var c := p.spot + Vector2(pd.o[0], pd.o[1]) + Vector2(pd.w[0], pd.w[1]) / 2.0
		var l := _lbl(COINS[i][2], c + Vector2(-46, 29), Vector2(92, 26), 18, UiStyle.font_sc, Color("ffe2a0") if on else Color("d9c096"), HORIZONTAL_ALIGNMENT_CENTER, coins_c)
		l.add_theme_color_override("font_outline_color", Color("1c0d08"))
		l.add_theme_constant_override("outline_size", 4)
		_spot(Rect2(c - Vector2(40, 34), Vector2(80, 86)), ("%s: showing only these. Strike it again to show every card." if on else "%s: show only these") % COINS[i][1], func():
			if turning:
				return
			only = "" if only == k else k
			spread = 0
			Sfx.play("ui.toggle")
			_refresh.call_deferred(), coins_c, func(o: bool): p.raise(o or only == k))
	if there:
		var cap := _lbl("show one metal alone", Vector2(1376, 590), Vector2(190, 26), 18, UiStyle.font_it, Color("d9c096"), HORIZONTAL_ALIGNMENT_CENTER, coins_c)
		cap.add_theme_color_override("font_outline_color", Color("1c0d08"))
		cap.add_theme_constant_override("outline_size", 4)

# ================================================================== a card taken out, with its record
func _lift_open(id: String, from: Vector2) -> void:
	if lift != null or swing != null:
		return
	Sfx.play("ui.press")
	lift_id = id
	lift_plus = false
	ink.deaf = true
	lift = Control.new()
	lift.size = size
	lift.mouse_filter = Control.MOUSE_FILTER_STOP
	lift.z_index = 2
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
	veil.create_tween().tween_property(veil, "color:a", 0.42, 0.2)
	var sh := Node2D.new()
	var th := Node2D.new()
	lift.add_child(sh)
	lift.add_child(th)
	var slip_p := TablePiece.new()
	th.add_child(slip_p)
	slip_p.setup(kit, "album", "album_slip", Vector2.ZERO, sh)
	lift_words = Control.new()
	lift_words.size = size
	lift_words.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lift.add_child(lift_words)
	lift_ink = LaidInk.new().setup(lift, [lift_words], LaidInk.BIT >> 2)
	lift_ink.nets = kit.nets(["aslip"])
	lift.add_child(lift_ink)
	lift_card = Control.new()
	lift_card.size = size
	lift_card.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lift.add_child(lift_card)
	if not _still():
		for n in [sh, th, lift_ink]:
			n.modulate.a = 0.0
			n.create_tween().tween_property(n, "modulate:a", 1.0, 0.22).set_delay(0.06)
	_lift_fill(from)

const LIFT_K := 1.95
const LIFT_AT := Vector2(192, 268)      # on the left leaf
const SLIP_AT := Vector2(745, 184)

func _lift_fill(from := Vector2(-1, -1)) -> void:
	_clear(lift_words)
	_clear(lift_card)
	var id := lift_id
	var st := CardBook.state(id)
	var shown := id + ("+" if lift_plus and Data.CARDS.has(id + "+") else "")
	_under(Rect2(LIFT_AT, Vector2(UiCard.W, UiCard.H) * LIFT_K).grow(-3), 14, 0.34, lift_card, Vector2(7, 9))
	var cv := UiCard.new()
	cv.setup(self, -1, -1, shown)
	cv.reward_cb = func(): pass
	cv.mouse_filter = Control.MOUSE_FILTER_PASS
	cv.scale = Vector2(LIFT_K, LIFT_K)
	cv.position = LIFT_AT
	cv.base_y = LIFT_AT.y
	if st == "locked":
		cv.modulate = Color(0.80, 0.75, 0.69)   # still in Lucan's locked press
	lift_card.add_child(cv)
	if st == "missing":
		cv.fx_mat.set_shader_parameter("dim", 0.85)   # only Lucan's sketch of it so far: drained to graphite
	if from.x >= 0:
		cv.position = from
		cv.scale = Vector2(CARD_K, CARD_K) * 0.92
		var tw := cv.create_tween().set_parallel()
		tw.tween_property(cv, "position", LIFT_AT, 0.28).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		tw.tween_property(cv, "scale", Vector2(LIFT_K, LIFT_K), 0.28).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	var slip := Control.new()
	slip.position = SLIP_AT
	slip.size = Vector2(440, 650)
	slip.mouse_filter = Control.MOUSE_FILTER_STOP
	lift_words.add_child(slip)
	if Data.CARDS.has(id + "+"):
		var ub := Button.new()
		ub.text = "Show it plain" if lift_plus else "Show it upgraded"
		ub.add_theme_font_size_override("font_size", 21)
		ub.focus_mode = Control.FOCUS_NONE
		ub.position = Vector2(104, 596)
		ub.size = Vector2(232, 36)
		Ink.link(ub, true)
		ub.pressed.connect(func():
			lift_plus = not lift_plus
			Sfx.play("ui.toggle")
			_lift_fill.call_deferred())
		slip.add_child(ub)
	var c: Dictionary = Data.CARDS[id]
	var nm_s := String(c.name)
	_lbl(nm_s, Vector2(30, 52), Vector2(380, 40), _fit(UiStyle.font_bl, nm_s, 370, 32, 22), UiStyle.font_bl, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER, slip)
	_lbl("%s  ·  %s" % [CardBook.title(CardBook.section_of(id)), CardBook.group_name(id)], Vector2(30, 104), Vector2(380, 26), 18, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER, slip)
	var y := 138.0
	if st == "locked":
		var t: Dictionary = Unlocks.tasks().get(id, {})
		_lbl("Still to be earned", Vector2(40, y), Vector2(360, 30), 22, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER, slip)
		var tier: String = {"early": "An early task", "progress": "A steady task", "hard": "A hard task"}.get(String(t.get("tier", "")), "")
		if tier != "":
			_lbl(tier, Vector2(40, y + 32), Vector2(360, 24), 17, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER, slip)
		var mystery: bool = t.get("mystery", false)
		var body := ("\"%s\"" % t.get("hint", "")) if mystery else String(t.get("text", ""))
		_para(body, Vector2(52, y + 66), Vector2(336, 110), 22, UiStyle.font_rm if not mystery else UiStyle.font_it, INK, slip)
		if mystery:
			_para("Lucan has only rumour of what earns it.", Vector2(52, y + 180), Vector2(336, 44), 17, UiStyle.font_it, BROWN, slip)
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
			_para("Open to every company, but never yet carried home. Take it into a deck and bring it back through the door, and Lucan will set it down on its leaf.", Vector2(52, my + 38), Vector2(336, 100), 17, UiStyle.font_it, BROWN, slip)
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
				_lbl(str(v) if v > 0 else "none", Vector2(cx, cy), Vector2(158, 34), (30 if rh >= 56 else 24) if v > 0 else 20, UiStyle.font_rm if v > 0 else UiStyle.font_it, INK if v > 0 else Color(0.35, 0.28, 0.22, 0.9), HORIZONTAL_ALIGNMENT_CENTER, slip)
				_lbl(String(stats[i][0]), Vector2(cx, cy + (32 if rh >= 56 else 26)), Vector2(158, 20), 16, UiStyle.font_sc, BROWN, HORIZONTAL_ALIGNMENT_CENTER, slip)
			y += rows * rh
			if row.has("first"):
				_lbl("First set down on descent %d" % int(row.first), Vector2(40, y + 2), Vector2(360, 24), 17, UiStyle.font_it, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER, slip)
	var fl := String(c.get("flavour", ""))
	if fl != "":
		_para(fl, Vector2(50, 500), Vector2(340, 80), 17, UiStyle.font_it, Color("4a3424"), slip)
	var list := _list()
	var i0 := list.find(id)
	var hint := _lbl("%d of %d   ·   the arrow keys bring the next card   ·   click away or Esc to put it back" % [i0 + 1, list.size()] if i0 >= 0 else "click away or Esc to put it back", Vector2(240, 901), Vector2(860, 28), 18, UiStyle.font_it, Color("e8d4a0"), HORIZONTAL_ALIGNMENT_CENTER, lift_words)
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
	ink.deaf = false
	Sfx.play("ui.back")
	if _still():
		l.queue_free()
		return
	var tw := l.create_tween()
	for n in [l, lift_ink]:
		tw.parallel().tween_property(n, "modulate:a", 0.0, 0.14)
	tw.tween_callback(l.queue_free)

# ================================================================== input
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
