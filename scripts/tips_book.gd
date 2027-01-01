class_name TipsBook
extends Control
## The Tips book, opened over a fight (Cole, 2026-12-30): how a round, a hit, a course and a Conjunction are counted, whole
## turns worked card by card, what this company's own decks can set off, and a page to try a sum on. It says how things
## work and leaves the reader to draw from it. The numbers come from the fight's rules through TipSums, never by hand.
##
## It is a thing, not a panel: the copy of his Codex that Brother Lucan sends along, open on the lid of the company's chest
## (assets/art/ui/tips/book.webp, drawn by art/abbey_mock/ink3/table_tips.py). The pages are written flat on `body` and
## lie on the leaves through LaidInk. All on them is pen work: marks and small drawings (tools/art/ui/page_marks.py),
## tally strokes for amounts, ruled lines, rubrics. No boxes, bars or lit rings.

const A := "res://assets/art/ui/tips/"
const MINIATURE := preload("res://shaders/codex_miniature.gdshader")
const SEPIA := preload("res://shaders/codex_sepia.gdshader")
const WIDE := Rect2(-400, -125, 2400, 1250)     # what the picture of the book shows, in stage px
const OPEN := Rect2(1300, 120, 240, 727)        # and the picture of its tongues drawn out
const TAB := Vector2(1326, 146)                 # the first tongue, the way to the next, and their size
const TAB_STEP := 101.0
const TAB_SIZE := Vector2(142, 74)
const COL := [156.0, 776.0]                     # where each leaf's column starts, and how wide it is
const W := 508.0
const TOP := 206.0
const FOOT := 836.0
const NOTE_C := Color("48301b")
const RUBRIC := Color("8a2015")
const AZURE := Color("2f4f78")
const VOL := RUBRIC
const PEN := Color("38220f")
const GREY := Color("4e4029")                   # ink that has all but gone: what is not known yet
const CONJ := {   # what each Conjunction does with its power p: [the rule in words, HP lost per power or 0]
	"fire+toxin": ["3 damage per power.", 3], "fire+water": ["2 damage per power, and Vulnerable for 1 round.", 2],
	"fire+lightning": ["2 damage per power. Half the power as Burn on each foe beside it.", 2],
	"lightning+water": ["2 damage per power. Every other Soaked foe takes 1 per power and loses 1 Soak.", 2],
	"lightning+void": ["2 damage per power, and nothing more.", 2],
	"fire+frost": ["Breaks all plating until next round, then 1 damage per power. Armor falls by half the power for the fight.", 1],
	"frost+void": ["1 damage per power. A foe at 2 HP per power or less dies instead; a ruler drops to its next phase.", 1],
	"frost+water": ["It loses its next turn. The first physical hit on it does 2 more per power.", 0],
	"fire+void": ["Adds 1 Burn per power, and its Burn stops fading.", 0],
	"frost+toxin": ["Its max HP falls by 1 per power for the fight. HP above that is lost.", 0],
	"toxin+water": ["A pool in its rank: 1 Toxin a round for 3 rounds to whoever stands there.", 0],
	"lightning+toxin": ["Its next action loses its extra effects.", 0], "frost+lightning": ["It acts last this round.", 0],
	"void+water": ["Its next action is only a basic attack.", 0], "toxin+void": ["No healing and no Block for 2 rounds.", 0]}

static var last := "combat"        # the tab it was left at; the Paths are asked for by their own key and do not count
static var pick := ["fire", "toxin"]
static var tried := {"on": {"toxin": 8}, "e": "fire", "n": 3, "vol": true, "how": "", "armor": 0, "ward": 0}

var art := A                       # the pictures of this book (the Chronicle has its own: scripts/chronicle_book.gd)
var key := "glossary"              # the key that opens and closes it
var start := ""
var host: Node                     # the fight (main.gd), for its company; may be null
var on_close: Callable
var sec := ""
var spread := 0
var tabs_c: Control
var body: Control
var ink: LaidInk
var drawn: TextureRect             # the tongue of the part that lies open, drawn out and dyed
var big: UiCard = null
var _marks := {}

static func open(h: Node, close: Callable, at := "") -> TipsBook:
	var b := TipsBook.new()
	b.host = h
	b.on_close = close
	b.start = at
	b.z_index = 60
	h.add_child(b)
	return b

## The parts: id, the name on the tongue, and its leaves as [left title, left page, right title, right page].
func sections() -> Array:
	return [
		["combat", "Combat", [["The Round", _round, "What Stops What", _stops], ["The Sum of a Hit", _hit, "One Hit or Many", _small], ["What a Foe Resists", _resists, "Foes with Their Own Rules", _own_rules]]],
		["courses", "Courses", [["Each Course Alone", _alone.bind(0), "", _alone.bind(1)], ["How Many Land", _land, "How Long They Stay", _stay]]],
		["conj", "Conjunctions", [["When Two Courses Meet", _meet, "Power", _power], ["The Fifteen", _wheel, "", _pair], ["Those That Harm", _list.bind(0), "Those That Hinder", _list.bind(1)]]],
		["turns", "Worked turns", _turn_spreads()],
		["paths", "Paths", _path_spreads()],
		["syn", "Synergies", [["What Your Company Lays", _company, "What It Can Set Off", _can], ["One Thing, Then Another", _then.bind(0), "", _then.bind(1)]]],
		["try", "Try it", [["Set the Foe and the Card", _try, "What Happens", _tried]]]]

func _ready() -> void:
	UiStyle.load_fonts()
	size = Stage.SIZE
	mouse_filter = Control.MOUSE_FILTER_STOP
	var dark := ColorRect.new()
	dark.color = Color("0d0a08")
	dark.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(dark)
	Stage.bleed(dark, Stage.ALL)
	_pic("book.webp", WIDE)
	drawn = _pic("open.webp", Rect2()) if ResourceLoader.exists(art + "open.webp") else null
	tabs_c = _layer(self)
	body = _layer(self)
	var laid: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(art + "laid.json"))
	ink = LaidInk.new().setup(self, [body, tabs_c], 1 << 19)
	ink.nets = laid.c
	add_child(ink)
	var b := Button.new()
	b.text = "Close the book"
	b.add_theme_font_size_override("font_size", 24)
	b.add_theme_font_override("font", UiStyle.font_it)
	b.tooltip_text = "Esc or %s. A click beside the book closes it too." % Keys.name_of(key)
	add_child(b)
	Ink.link(b, true, true)
	b.position = Vector2(300, 934)
	b.pressed.connect(close)
	_open_at()
	UiFlair.appear(self)
	Sfx.play("ui.open")

func _open_at() -> void:
	var to := start if start != "" else last
	show_tab(to if sections().any(func(s): return s[0] == to) else "combat", 0, false)

func _pic(f: String, r: Rect2) -> TextureRect:
	var t := TextureRect.new()
	t.texture = load(art + f)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	t.position = r.position
	t.size = r.size
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(t)
	return t

func show_tab(id: String, at := 0, sound := true) -> void:
	if sound:
		UiFlair.pass_over(self, 0.2)
		Sfx.play("ui.tab")
	sec = id
	if id != "paths":
		last = id
	spread = at
	_tabs()
	refresh()

func turn(d: int) -> void:
	if spread + d < 0 or spread + d >= _spreads().size():
		return
	UiFlair.pass_over(self, 0.2)
	Sfx.play("ui.tab")
	spread += d
	refresh()

func _spreads() -> Array:
	for s in sections():
		if s[0] == sec:
			return s[2]
	return []

func refresh() -> void:
	_put_down()
	for c in body.get_children():
		body.remove_child(c)
		c.queue_free()
	var n := _spreads().size()
	var sp: Array = _spreads()[spread]
	_ruling()
	for side in 2:
		var x: float = COL[side]
		if sp[side * 2] != "":
			_text(body, sp[side * 2], Vector2(x, TOP - 63), W, 33, UiStyle.font_bl, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
		(sp[side * 2 + 1] as Callable).call(x)
	if n > 1:
		_text(body, "leaf %d of %d" % [spread + 1, n], Vector2(COL[0], FOOT + 3), W, 20, UiStyle.font_it, PEN, HORIZONTAL_ALIGNMENT_CENTER)
	if spread > 0:
		_leaf("turn back", false)
	if spread < n - 1:
		_leaf("it goes on", true)

## The lines ruled for the hand that writes: red, drawn past one another at the corners.
func _ruling() -> void:
	_ink(Rect2(Vector2.ZERO, Stage.SIZE), func(c: Control):
		var red := Color(RUBRIC, 0.42)
		for x in COL:
			for v in [x - 16.0, x + W + 16.0]:
				pen(c, Vector2(v, 124), Vector2(v, 868), 1.1, red)
			for h in [130.0, FOOT]:
				pen(c, Vector2(x - 34, h), Vector2(x + W + 30, h), 1.1, red)
		var y := 118.0   # the leaves go down into the sewing: shade laid in strokes, each running out to a point
		var i := 0
		while y < 866.0:
			var l := 9.0 + 16.0 * pow(absf(sin(i * 0.83 + 1.9 * sin(i * 0.29))), 1.3)
			var t := 1.4 * sin(i * 1.7)
			var g := 4.5 * absf(sin(i * 1.13 + 0.7))
			c.draw_colored_polygon(PackedVector2Array([Vector2(715.8 - g, y - 0.9), Vector2(715.8 - g - l * 0.3, y + 1.2 + t * 0.3), Vector2(715.8 - g - l, y + t), Vector2(715.8 - g - l * 0.3, y - 0.9 + t * 0.3)]), Color(PEN, 0.6))   # from the very edge of each leaf: past it the net has no page. The other leaf faces the lantern
			if i % 7 in [0, 1, 3]:
				c.draw_colored_polygon(PackedVector2Array([Vector2(728.4 + g, y), Vector2(728.4 + g + l * 0.2, y + 0.9), Vector2(728.4 + g + l * 0.6, y + t), Vector2(728.4 + g + l * 0.2, y - 0.6)]), Color(PEN, 0.38))
			y += 5.2 + 2.6 * absf(sin(i * 2.3))
			i += 1)

func _leaf(t: String, on: bool) -> void:
	var b := Button.new()
	b.text = t
	b.add_theme_font_size_override("font_size", 19)
	b.add_theme_font_override("font", UiStyle.font_it)
	b.set_meta("leaf", 1 if on else -1)
	body.add_child(b)
	Ink.link(b, true, false, on)
	b.position = Vector2(COL[1] + W - 150, FOOT + 1) if on else Vector2(COL[0] - 10, FOOT + 1)
	b.pressed.connect(func(): turn(1 if on else -1))

func close() -> void:
	if on_close.is_valid():
		on_close.call()

func _gui_input(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.pressed:
		if ev.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			turn(1)
		elif ev.button_index == MOUSE_BUTTON_WHEEL_UP:
			turn(-1)
		elif not Rect2(80, 96, 1400, 800).has_point(ev.position):
			close()

func _unhandled_key_input(ev: InputEvent) -> void:
	if not (ev is InputEventKey and ev.pressed):
		return
	match ev.keycode:
		KEY_RIGHT, KEY_PAGEDOWN: turn(1)
		KEY_LEFT, KEY_PAGEUP: turn(-1)
		_:
			if ev.keycode == KEY_ESCAPE or Keys.pressed(ev, key) or _lets(ev):
				return   # the fight closes the book; no other key reaches the fight under it
	get_viewport().set_input_as_handled()

## The key of the Paths turns to them, and closes the book when they lie open (main.gd _toggle_paths).
func _lets(ev: InputEvent) -> bool:
	return Keys.pressed(ev, "paths")

# ------------------------------------------------------------------ the book's own parts
func _layer(on: Control) -> Control:
	var c := Control.new()
	c.size = Stage.SIZE
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	on.add_child(c)
	return c

## The tongues: their names are lettered on the leather; the open part's is drawn out of the book and dyed red.
func _tabs() -> void:
	for c in tabs_c.get_children():
		tabs_c.remove_child(c)
		c.queue_free()
	var all := sections()
	for i in all.size():
		var on: bool = all[i][0] == sec
		var at := TAB + Vector2(0, i * TAB_STEP)
		if on:
			var r := Rect2(TAB.x - 8, at.y - 10, 186, 98)
			var tx: Texture2D = load(A + "open.webp")
			var a := AtlasTexture.new()
			var k := tx.get_size() / OPEN.size
			a.atlas = tx
			a.region = Rect2((r.position - OPEN.position) * k, r.size * k)
			drawn.texture = a
			drawn.position = r.position
			drawn.size = r.size
		var b := Button.new()
		b.flat = true
		b.position = at
		b.size = TAB_SIZE + Vector2(16 if on else 0, 0)
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		b.set_meta("tab", all[i][0])
		for st in ["normal", "hover", "pressed", "focus", "hover_pressed"]:
			b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
		tabs_c.add_child(b)
		var l := _text(b, all[i][1], Vector2(12, 0), b.size.x - 34.0, 17, UiStyle.font_sc, Color("ecd3a0") if on else Color("d6b684"), HORIZONTAL_ALIGNMENT_CENTER)
		l.add_theme_constant_override("line_spacing", -5)
		l.size.y = l.get_minimum_size().y
		l.position.y = (TAB_SIZE.y - l.size.y) / 2.0 - 1.0
		if not on:
			var id: String = all[i][0]
			b.mouse_entered.connect(func(): l.add_theme_color_override("font_color", Color("ffe9bd")))
			b.mouse_exited.connect(func(): l.add_theme_color_override("font_color", Color("d6b684")))
			b.pressed.connect(func(): show_tab(id))

# ------------------------------------------------------------------ writing and drawing on a leaf
func _text(on: Control, t: String, at: Vector2, w: float, fs := 18, font: FontFile = null, col := PEN, al := HORIZONTAL_ALIGNMENT_LEFT) -> Label:
	var l := UiStyle.label(t, fs, font, col)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.horizontal_alignment = al
	on.add_child(l)
	l.position = at
	l.size = Vector2(w, 10)
	l.size.y = l.get_minimum_size().y
	return l

func _say(t: String, at: Vector2, w: float, fs := 18) -> float:
	var r := FightSheets._rich(body, t, at, w, fs)
	r.add_theme_color_override("default_color", PEN)
	return r.size.y

## A page's first words, with a pen-flourished initial two lines deep. Plain words only. Returns the height.
func _begin(t: String, at: Vector2, w: float, col := RUBRIC) -> float:
	var f: Font = UiStyle.font_rm
	var ini := t.left(1)
	var l := _text(body, ini, at + Vector2(0, -13), 60, 60, UiStyle.font_bl, col)
	l.autowrap_mode = TextServer.AUTOWRAP_OFF
	var iw: float = maxf(34.0, UiStyle.font_bl.get_string_size(ini, HORIZONTAL_ALIGNMENT_LEFT, -1, 60).x) + 8.0
	var other := AZURE if col == RUBRIC else RUBRIC
	_ink(Rect2(at + Vector2(-42, -14), Vector2(46, 190)), func(c: Control):   # a vine grows out of it and hangs down outside the rule
		var ink := Color(other, 0.86)
		var sw := 2.4 * sin(ini.unicode_at(0) * 1.9)   # no two alike
		var p := smooth([Vector2(46, 33), Vector2(33, 24 + sw), Vector2(20, 27), Vector2(12, 42), Vector2(16 + sw * 0.5, 66), Vector2(11 - sw * 0.5, 92 + sw * 2.0), Vector2(15 + sw * 0.5, 118), Vector2(11, 142), Vector2(14, 160), Vector2(19, 163), Vector2(19, 157), Vector2(15, 157)])
		for i in p.size() - 1:
			c.draw_line(p[i], p[i + 1], ink, (0.7 + 2.1 * minf(1.0, i / 12.0)) * (1.0 - 0.62 * i / p.size()), true)
		for f_ in [[Vector2(13, 38), -2.5, 13.0], [Vector2(15, 54), 0.35, 12.0], [Vector2(14, 78), 2.6, 12.0], [Vector2(11, 98), 0.45, 11.0], [Vector2(15, 122), 2.6, 11.0], [Vector2(11, 140), 0.5, 9.0]]:
			leaf(c, f_[0] + Vector2(0, sw), f_[1] + sw * 0.06, f_[2] + sw * 0.7, ink)
		for q in [Vector2(24, 17), Vector2(29, 14)]:
			c.draw_circle(q, 2.2, ink, true, -1.0, true))
	var lines := ["", ""]
	var words := t.substr(1).split(" ")
	var k := 0
	for n in 2:
		while k < words.size():
			var trial: String = words[k] if lines[n] == "" else lines[n] + " " + words[k]
			if f.get_string_size(trial, HORIZONTAL_ALIGNMENT_LEFT, -1, 19).x > w - iw:
				break
			lines[n] = trial
			k += 1
	for n in 2:
		_text(body, lines[n], at + Vector2(iw, n * 25.0), w - iw + 6.0, 19)
	if k < words.size():
		return 50.0 + _say(" ".join(words.slice(k)), at + Vector2(0, 50), w, 19)
	return 52.0

func _icon(id: String, at: Vector2, px: float, note := "") -> TextureRect:
	var t := _mark_rect(id, at, px)
	body.add_child(t)
	if note != "":
		t.mouse_filter = Control.MOUSE_FILTER_PASS
		t.tooltip_text = note
	return t

func _mark_rect(id: String, at: Vector2, px: float) -> TextureRect:
	if not _marks.has(id):
		_marks[id] = load(A + "marks/%s.png" % id)
	var t := TextureRect.new()
	t.texture = _marks[id]
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	t.position = at
	t.size = Vector2(px, px)
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return t

func _c(e: String, t := "") -> String:
	return "[color=#%s]%s[/color]" % [FightSheets.course_ink(e).to_html(false), t if t != "" else e.capitalize()]

func _v(t := "Volatile") -> String:
	return "[color=#%s]%s[/color]" % [RUBRIC.to_html(false), t]

func _b(t) -> String:
	return "[b][color=#%s]%s[/color][/b]" % [RUBRIC.to_html(false), str(t)]

## A place drawn on with the pen: fn is called with the Control whenever it is redrawn.
func _ink(r: Rect2, fn: Callable) -> Control:
	var c := Control.new()
	c.position = r.position
	c.size = r.size
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	body.add_child(c)
	c.draw.connect(func(): fn.call(c))
	return c

## A line ruled by hand: never quite straight, a little heavier in its middle.
static func pen(c: Control, a: Vector2, b: Vector2, w := 1.6, col := PEN) -> void:
	var n: int = maxi(3, int(a.distance_to(b) / 14.0))
	var nor := (b - a).normalized().orthogonal()
	var pts := PackedVector2Array()
	for i in n + 1:
		var t := float(i) / n
		var j := (sin((a.x + a.y) * 1.7 + i * 2.4) * 0.45 + sin((a.x - b.y) + i * 0.7) * 0.5) if i > 0 and i < n else 0.0
		pts.append(a.lerp(b, t) + nor * j)
	c.draw_polyline(pts, col, w, true)

static func dashes(c: Control, a: Vector2, b: Vector2, w := 1.6, col := PEN, on := 9.0, off := 7.0) -> void:
	var L := a.distance_to(b)
	var d := (b - a) / L
	var s := 0.0
	while s < L:
		var e := minf(L, s + on * (0.85 + 0.3 * absf(sin(s))))
		c.draw_line(a + d * s, a + d * e, col, w, true)
		s = e + off

## An arrow as archers know it: head, shaft and three feathers.
static func arrow(c: Control, a: Vector2, b: Vector2, w := 2.0, col := PEN, feathers := true, whole := true) -> void:
	var d := (b - a).normalized()
	var o := d.orthogonal()
	if whole:
		pen(c, a, b - d * 6.0, w, col)
	else:
		dashes(c, a, b - d * 8.0, w * 0.8, col, 7.0, 5.0)
	c.draw_colored_polygon(PackedVector2Array([b, b - d * 11.0 + o * 4.6, b - d * 7.5, b - d * 11.0 - o * 4.6]), col)
	if feathers and a.distance_to(b) > 34.0:
		for i in 4:
			var q := a + d * (2.0 + i * 4.2)
			for s in [-1.0, 1.0]:
				c.draw_line(q + d * 5.0, q + o * 5.4 * s - d * 2.0, col, 1.2, true)

## An amount, told in strokes: four and one across, as on any tally. Returns how wide it came out. `parts` breaks it
## into hits of their own.
static func tally(c: Control, at: Vector2, n: int, col := RUBRIC, h := 22.0, room := 0.0, seed := 0) -> float:
	var step := 5.6
	var gap := 9.0
	var wide := func(s: float, g: float) -> float: return float(n) * s + float(maxi(0, (n - 1) / 5)) * g
	if room > 0.0 and wide.call(step, gap) > room:
		var k: float = room / float(wide.call(step, gap))
		step *= k
		gap *= k
	var x := at.x
	for i in n:
		var r := sin(i * 12.9898 + seed * 7.1 + at.y) * 1.0
		var r2 := sin(i * 78.233 + seed * 3.3 + at.x) * 1.0
		var in5 := i % 5
		if in5 == 4:
			var a := Vector2(x - step * 4.5, at.y + h * 0.78 + r)
			var b := Vector2(x - step * 0.1, at.y + h * 0.20 + r2)
			c.draw_line(a, b, col, 1.9, true)
			x += step * 0.6 + gap
			continue
		var p := Vector2(x + r2 * 0.6, at.y + 1.5 + r)
		var q := Vector2(x + r * 0.9, at.y + h - 1.0 + r2 * 1.4)
		c.draw_line(p, p.lerp(q, 0.55), col, 2.3, true)
		c.draw_line(p.lerp(q, 0.45), q, col, 1.6, true)
		x += step
	return x - at.x - (step if n % 5 != 0 else gap)

static func word(c: Control, t: String, at: Vector2, fs := 17, col := PEN, al := HORIZONTAL_ALIGNMENT_CENTER, font: FontFile = null) -> void:
	var f: Font = font if font != null else UiStyle.font_sc
	var w := f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var x := at.x - (w / 2.0 if al == HORIZONTAL_ALIGNMENT_CENTER else (w if al == HORIZONTAL_ALIGNMENT_RIGHT else 0.0))
	c.draw_string(f, Vector2(x, at.y), t, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, col)

## Words set round a circle, their feet to its middle (or to its rim, at the foot of the wheel).
static func round_word(c: Control, t: String, mid: Vector2, r: float, ang: float, fs := 18, col := PEN, under := false) -> void:
	var f: Font = UiStyle.font_sc
	var L := f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var s := -L / 2.0
	for ch in t:
		var w := f.get_string_size(ch, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
		var a := ang + (s + w / 2.0) / r * (-1.0 if under else 1.0)
		c.draw_set_transform(mid + Vector2(0, -r).rotated(a), a + (PI if under else 0.0), Vector2.ONE)
		c.draw_string(f, Vector2(-w / 2.0, 0), ch, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, col)
		s += w
	c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

## n stacks of a course, its mark n times over; a live one throws sparks in red ink.
func _stacks(e: String, n: int, at: Vector2, px := 24.0, live := false, row := 8, faint := false) -> void:
	if live and n > 0:
		_ink(Rect2(at, Vector2(mini(n, row) * (px + 4.0) - 4.0, px)), func(c: Control): sparks(c, c.size, n))
	for i in n:
		var p := at + Vector2((i % row) * (px + 4.0), (i / row) * (px + 4.0))
		var t := _icon("e_" + e, p, px)
		if live:
			t.scale = Vector2(0.88, 0.88)
			t.position += Vector2(px, px) * 0.06
		if faint:
			t.modulate.a = 0.26

## A line drawn through points without a corner.
static func smooth(q: Array) -> PackedVector2Array:
	var o := PackedVector2Array()
	for i in q.size() - 1:
		for k in 8:
			o.append(q[i].cubic_interpolate(q[i + 1], q[maxi(i - 1, 0)], q[mini(i + 2, q.size() - 1)], k / 8.0))
	o.append(q[q.size() - 1])
	return o

## One pointed leaf, laid in with the pen and its rib left bare.
static func leaf(c: Control, at: Vector2, ang: float, l: float, col: Color) -> void:
	var x := Vector2.from_angle(ang)
	var y := x.orthogonal()
	for side in [-1.0, 1.0]:
		var p := PackedVector2Array([at + x * l * 0.12 + y * side * 0.5, at + x * l * 0.32 + y * side * l * 0.27, at + x * l * 0.6 + y * side * l * 0.25, at + x * l, at + x * l * 0.6 + y * side * 0.6])
		c.draw_colored_polygon(p, col)
	c.draw_line(at, at + x * l * 0.2, col, 1.4, true)

## Sparks struck off all round a place `sz` large.
static func sparks(c: Control, sz: Vector2, seed := 0) -> void:
	var r := sz.y * 0.5 + 0.5
	var flat := maxf(0.0, sz.x - sz.y)
	var around := TAU * r + flat * 2.0
	var n := maxi(10, int(around / 8.5))
	for i in n:
		var s := around * i / n
		var p: Vector2
		var d: Vector2
		if s < flat:
			p = Vector2(r + s, 0)
			d = Vector2(0, -1)
		elif s < flat + PI * r:
			d = Vector2(0, -1).rotated((s - flat) / r)
			p = Vector2(r + flat, r) + d * r
		elif s < flat * 2.0 + PI * r:
			p = Vector2(r + flat - (s - flat - PI * r), sz.y)
			d = Vector2(0, 1)
		else:
			d = Vector2(0, 1).rotated((s - flat * 2.0 - PI * r) / r)
			p = Vector2(r, r) + d * r
		d = d.rotated(0.22 * sin(i * 3.0 + seed))
		c.draw_line(p + d * 0.5, p + d * (4.6 + 2.0 * sin(i * 5.0 + seed)), RUBRIC, 1.5, true)

func _rule(at: Vector2, w: float) -> void:
	_ink(Rect2(at, Vector2(w, 2)), func(c: Control): pen(c, Vector2(0, 1), Vector2(w, 1), 1.0, Color(PEN, 0.38)))

func _amount(n: int, at: Vector2, room: float, col := RUBRIC, t := "") -> void:
	_ink(Rect2(at, Vector2(room + 70, 26)), func(c: Control):
		var w := tally(c, Vector2(2, 2), n, col, 22.0, room)
		word(c, t if t != "" else str(n), Vector2((w + 12.0) if n > 0 else 2.0, 21), 21, PEN, HORIZONTAL_ALIGNMENT_LEFT))

## A figure drawn on the leaf in brown ink, as Brother Lucan draws them in his Codex: standing on `foot`, `h` high.
func _figure(k: String, foot: Vector2, h: float) -> void:
	var fp := "res://assets/art/rigs_li/%s/full.webp" % k
	if not ResourceLoader.exists(fp):
		return
	var tx: Texture2D = load(fp)
	var at := AtlasTexture.new()
	at.atlas = tx
	at.region = Rect2(Vector2.ZERO, tx.get_size())
	var J: Dictionary = Lighting._json("res://data/rigs_li/%s.json" % k)   # how much of its sheet the drawing fills
	if J.has("ink") and J.has("canvas"):
		var q := tx.get_size() / Vector2(J.canvas[0], J.canvas[1])
		at.region = Rect2(J.ink[0] * q.x, J.ink[1] * q.y, (J.ink[2] - J.ink[0]) * q.x, (J.ink[3] - J.ink[1]) * q.y).grow(4)
	var t := TextureRect.new()
	t.texture = at
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	var w := h * at.region.size.x / at.region.size.y
	t.position = foot - Vector2(w / 2.0, h)
	t.size = Vector2(w, h)
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var m := ShaderMaterial.new()
	m.shader = SEPIA
	t.material = m
	body.add_child(t)

## The ground a drawn figure stands on: a few strokes of the pen under the feet, closer on the side away from the light.
func _ground(foot: Vector2, wide: float) -> void:
	_ink(Rect2(foot - Vector2(wide, 16), Vector2(wide * 2.0, 24)), func(c: Control):
		for i in 15:
			var a := fposmod(sin(i * 12.9898) * 43758.5453, 1.0)
			var b := fposmod(sin(i * 78.233) * 12543.123, 1.0)
			var l := wide * (0.16 + 0.34 * a)
			var m := Vector2(wide * (1.06 + 0.52 * (b - 0.5) * 2.0 * (1.0 - 0.3 * a)), 7.0 + 9.0 * fposmod(i * 0.618, 1.0))
			c.draw_polyline(PackedVector2Array([m - Vector2(l * 0.5, 0), m + Vector2(-l * 0.1, 0.9), m + Vector2(l * 0.5, -0.5)]), Color(PEN, 0.34 + 0.36 * a), 1.3, true))

## A small picture painted on the leaf, thinned until the vellum shows.
func _painted(on: Control, tx: Texture2D, r: Rect2, part := Rect2(0, 0, 1, 1)) -> TextureRect:
	var at := AtlasTexture.new()
	at.atlas = tx
	at.region = Rect2(part.position * tx.get_size(), part.size * tx.get_size())
	var t := TextureRect.new()
	t.texture = at
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.position = r.position
	t.size = r.size
	t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var m := ShaderMaterial.new()
	m.shader = MINIATURE
	m.set_shader_parameter("noise", UiFlair.NOISE)
	m.set_shader_parameter("part", Vector4(part.position.x, part.position.y, part.size.x, part.size.y))
	m.set_shader_parameter("size", r.size)
	t.material = m
	on.add_child(t)
	return t

func _put_down() -> void:
	if big != null and is_instance_valid(big):
		big.queue_free()
	big = null

# ------------------------------------------------------------------ Paths
## A spread for each calling in the fight (Cole, 2026-12-09; in the book since 2026-12-31): its three paths with what each writes on its cards and what the
## tenth level brings, and across from them its six hybrids: those walked once are written out, the rest stand in grey.
func _path_spreads() -> Array:
	var out := []
	for h in _callings():
		out.append(["Paths of the " + String(Data.HEROES[h.key].name), _paths.bind(h), "Hybrids", _hybrids.bind(h)])
	return out if not out.is_empty() else [["Paths", func(_x): pass, "", func(_x): pass]]

func _callings() -> Array:
	var out := []
	var had := {}
	for h in (host.s.get("heroes", []) if host != null and "s" in host else []):
		if Data.HEROES.has(String(h.get("key", ""))) and not had.has(h.key):
			had[h.key] = true
			out.append(h)
	return out

## Whose leaves these are, along the head: press a name to turn to it.
func _names(x: float, h: Dictionary) -> void:
	var all := _callings()
	if all.size() < 2:
		return
	var wide := W / all.size()
	for i in all.size():
		var on: bool = all[i].key == h.key
		var t := String(Data.HEROES[all[i].key].name)
		if on:
			_text(body, t, Vector2(x + i * wide, TOP - 12), wide, 20, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
			var w := UiStyle.font_sc.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 20).x
			_rule(Vector2(x + (i + 0.5) * wide - w / 2.0, TOP + 15), w)
			continue
		var b := Button.new()
		b.text = t
		b.add_theme_font_size_override("font_size", 20)
		b.add_theme_font_override("font", UiStyle.font_sc)
		b.set_meta("calling", i)
		body.add_child(b)
		Ink.link(b, true, false, i > spread)         # the hand points the way the leaves turn
		b.position = Vector2(x + (i + 0.5) * wide - b.get_combined_minimum_size().x / 2.0, TOP - 16)
		b.tooltip_text = "The paths of the %s." % t
		b.pressed.connect(func(): turn(i - spread))

func _paths(x: float, h: Dictionary) -> void:
	_names(x, h)
	var hd: Dictionary = Data.HEROES[h.key]
	var walks := String(h.get("sub", ""))
	var all := []
	for sk in hd.subclasses:
		var pd := Paths.path(sk)
		var md: Dictionary = pd.get("mastery", {})
		all.append([String(hd.subclasses[sk]), FightSheets._upper(String(pd.get("rider", {}).get("text", ""))), "[i]%s[/i] %s" % [_red("At the tenth, %s:" % md.get("name", "")), FightSheets._upper(String(md.get("text", "")))], sk == walks])
	var top := TOP + 36.0
	var fs := 20
	var tall := func(f: int) -> float: return all.reduce(func(t, q): return t + 40.0 + _high(q[1], W, f) + _high(q[2], W - 24.0, f - 1) + 22.0, 0.0)
	while fs > 15 and top + float(tall.call(fs)) > FOOT - 6.0:
		fs -= 1
	var y := top
	for q in all:
		_text(body, q[0], Vector2(x, y), W, 28, UiStyle.font_bl, RUBRIC)
		if q[3]:
			_text(body, "walked now", Vector2(x + UiStyle.font_bl.get_string_size(q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, 28).x + 18.0, y + 1), 200.0, 24, UiStyle.font_it, RUBRIC)
		y += 38.0
		y += _say(q[1], Vector2(x, y), W, fs) + 2.0
		y += _say(q[2], Vector2(x + 24, y), W - 24.0, fs - 1) + 22.0

func _hybrids(x: float, h: Dictionary) -> void:
	var hd: Dictionary = Data.HEROES[h.key]
	var seen: Array = Run.meta.get("hybrids_seen", []) if not Run.meta.is_empty() else []
	var y := TOP - 8.0
	y += _say("[i]A deck of one path, walked as another, gives a hybrid. Each is written here once you have walked it.[/i]", Vector2(x, y), W, 19) + 14.0
	var all := []
	for a in hd.subclasses:
		for b in hd.subclasses:
			if a != b:
				var hk := "%s>%s" % [a, b]
				all.append(["%s deck, %s path" % [hd.subclasses[a], hd.subclasses[b]], Paths.hybrid_text(hk) if seen.has(hk) else ""])
	var fs := 19
	var tall := func(f: int) -> float: return all.reduce(func(t, q): return t + 28.0 + (_high(q[1], W - 24.0, f) if q[1] != "" else 24.0) + 12.0, 0.0)
	while fs > 14 and y + float(tall.call(fs)) > FOOT - 6.0:
		fs -= 1
	for q in all:
		var known: bool = q[1] != ""
		_text(body, q[0], Vector2(x, y), W, 21, UiStyle.font_sc, RUBRIC if known else GREY)
		y += 28.0
		if known:
			y += _say(q[1], Vector2(x + 24, y), W - 24.0, fs) + 12.0
		else:
			_text(body, "not yet walked", Vector2(x + 24, y), W - 24.0, 20, UiStyle.font_it, GREY)
			y += 36.0
	var left := FOOT - 14.0 - y                      # and who walks them, drawn at the foot where there is room
	if left > 96.0:
		_figure(String(h.key), Vector2(x + W * 0.5, FOOT - 14.0), minf(left - 2.0, 230.0))
		_ground(Vector2(x + W * 0.5, FOOT - 14.0), 120.0)

func _red(t: String) -> String:
	return "[color=#%s]%s[/color]" % [RUBRIC.to_html(false), t]

## How tall these words will stand.
func _high(t: String, w: float, fs: int) -> float:
	var r := FightSheets._rich(body, t, Vector2.ZERO, w, fs)
	var h := r.size.y
	body.remove_child(r)
	r.free()
	return h

# ------------------------------------------------------------------ Combat
const NUM := ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii"]

func _round(x: float) -> void:
	var steps := [["s_block", "The round opens.", "Heroes' Block is gone, all Armor refills, cards are drawn and vigour returns."],
		["s_focus", "The Ordo is set.", "Cards happen from left to right, and each acts on what the ones before it left."],
		["s_might", "The cards play.", "Static hurts a hero at every card they play."],
		["e_fire", "The foes' turn opens.", "Burn and Bleed hurt every foe before any of them acts."],
		["blade", "The foes act in turn.", "As each acts its own Block goes, and its Static hurts it."],
		["s_doom", "The round ends.", "Burn and Bleed hurt heroes. Volatile courses settle. Courses not laid this round fall by 1."]]
	var mid := Vector2(x + W / 2.0, TOP + 132)
	_ink(Rect2(Vector2.ZERO, Stage.SIZE), func(c: Control):
		for r in [[134.0, 2.0], [129.0, 1.0], [52.0, 1.0], [48.0, 1.8]]:
			circle(c, mid, r[0], r[1])
		for i in 6:
			var d := Vector2(0, -1).rotated(TAU * (i - 0.5) / 6.0)
			pen(c, mid + d * 52.0, mid + d * 129.0, 1.4)
			word(c, NUM[i], mid + Vector2(0, -67).rotated(TAU * i / 6.0) + Vector2(0, 6), 17, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER, UiStyle.font_it)
		for i in 26:   # the way it turns
			var a := -2.2 + i * 0.13
			c.draw_line(mid + Vector2(0, -38).rotated(a), mid + Vector2(0, -38).rotated(a + 0.13), RUBRIC, 1.0 + i * 0.05, true)
		var e := mid + Vector2(0, -38).rotated(-2.2 + 26 * 0.13)
		var t := Vector2(1, 0).rotated(-2.2 + 26 * 0.13)
		c.draw_colored_polygon(PackedVector2Array([e + t * 11.0, e + t.orthogonal() * 5.5, e - t * 2.0, e - t.orthogonal() * 5.5]), RUBRIC)
		word(c, "one", mid + Vector2(0, -2), 17, PEN, HORIZONTAL_ALIGNMENT_CENTER, UiStyle.font_it)
		word(c, "round", mid + Vector2(0, 15), 17, PEN, HORIZONTAL_ALIGNMENT_CENTER, UiStyle.font_it))
	for i in 6:
		var at := mid + Vector2(0, -101).rotated(TAU * i / 6.0)
		_icon(steps[i][0], at - Vector2(23, 23), 46)
	var y := TOP + 284.0
	for i in 6:
		_text(body, NUM[i] + ".", Vector2(x - 4, y), 32, 19, UiStyle.font_it, RUBRIC, HORIZONTAL_ALIGNMENT_RIGHT)
		y += _say("%s %s" % [_b(steps[i][1]), steps[i][2]], Vector2(x + 38, y), W - 38, 18) + 6.0

static func circle(c: Control, m: Vector2, r: float, w := 1.6, col := PEN) -> void:
	var p := PackedVector2Array()
	for i in 97:
		var a := TAU * i / 96.0
		p.append(m + Vector2(cos(a), sin(a)) * (r + 0.6 * sin(a * 3.0 + r) + 0.35 * sin(a * 11.0)))
	c.draw_polyline(p, col, w, true)

func _stops(x: float) -> void:
	var gx := [228.0, 318.0, 408.0]
	var heads := [["s_block", "Block"], ["s_armor", "Armor"], ["s_ward", "Ward"]]
	for i in 3:
		_text(body, heads[i][1], Vector2(x + gx[i] - 45, TOP - 4), 90, 19, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
	var rows := [["A physical hit", [true, true, false], "HP"], ["A magical hit", [false, true, false], "HP"],
		["Burn, Static, Conjunctions", [false, true, false], "HP"], ["Bleed", [false, false, false], "HP"], ["Course stacks", [false, false, true], "they land"]]
	var y := TOP + 26.0
	for r in rows:
		_text(body, r[0], Vector2(x, y + (2.0 if String(r[0]).length() > 18 else 14.0)), 160, 19)
		_ink(Rect2(x + 164, y, W - 164, 56), func(c: Control):
			var from := 0.0
			var first := true
			for i in 3:
				if r[1][i]:   # it strikes the thing that stops it; what is left goes on, broken
					arrow(c, Vector2(from, 28), Vector2(gx[i] - 164.0 - 21.0, 28), 2.4, PEN, first, first)
					from = gx[i] - 164.0 + 25.0
					first = false
			arrow(c, Vector2(from, 28), Vector2(300 if r[2] == "HP" else 282, 28), 2.4, PEN, first, first)
			word(c, r[2], Vector2(325, 34), 20) if r[2] == "HP" else word(c, r[2], Vector2(319, 34), 18, PEN, HORIZONTAL_ALIGNMENT_CENTER, UiStyle.font_rm))
		for i in 3:
			if r[1][i]:
				_icon(heads[i][0], Vector2(x + gx[i] - 25, y + 3), 50)
		y += 59.0
	_rule(Vector2(x, y + 6), W)
	y += 20.0
	var k: int = Combat.RULES.armor_k
	for i in 4:
		_icon("s_armor", Vector2(x + 34 + i * 116.0, y), 50)
		_ink(Rect2(x + 86 + i * 116.0, y + 14, 40, 26), func(c: Control): tally(c, Vector2(2, 2), k, PEN, 22.0, 0.0, i))
	y += 58.0
	_say("Each point of Armor soaks %d, so 4 Armor soaks the first %d damage of the round. Next round it soaks %d again. Block is used up as it stops hits and is gone when the next round opens. Ward is used up a stack at a time and stops no damage. Toxin wears Armor by 1 a stack." % [k, 4 * k, 4 * k], Vector2(x, y), W, 18)
	_figure("bulwark", Vector2(x + W / 2.0, FOOT - 8.0), 118.0)
	_ground(Vector2(x + W / 2.0, FOOT - 8.0), 100.0)

func _hit(x: float) -> void:
	var y := TOP + 8.0
	y += _begin("A hit is reckoned in this order, from the top line to the last. Each line works on the sum above it, and what is left at the foot is what the foe loses.", Vector2(x, y), W) + 14.0
	var prep := func(upto: int): return func(s: Dictionary):
		var h: Dictionary = s.heroes[s.heroes.size() - 1]
		h.st.might = 3 if upto >= 1 else 0
		h.elements.frost = 2 if upto >= 2 else 0
		s.enemies[0].st.vulnerable = 1 if upto >= 3 else 0
	var rows := [["A hit for 10", "", ""], ["The hero has 3 Might", "+3", "s_might"], ["and carries 2 Weaken", "−2", "e_frost"], ["The foe is Vulnerable", "× 1.5", "s_vulnerable"],
		["It resists physical", "× 0.7", "sign_physical_resist"], ["It has 4 Block", "−4", "s_block"], ["and 1 Armor", "−3", "s_armor"]]
	for i in rows.size():
		var o := {"hp": 200, "prep": prep.call(i), "resist": {"physical": "resist"} if i >= 4 else {}, "block": 4 if i >= 5 else 0, "armor": 1 if i >= 6 else 0}
		var n: int = TipSums.run(o, [{"hit": 10}]).steps[0].lost
		if rows[i][2] != "":
			_icon(rows[i][2], Vector2(x, y), 40)
		_text(body, rows[i][0], Vector2(x + 48, y + 8), 200, 19)
		_text(body, rows[i][1], Vector2(x + 232, y + 9), 104, 18, UiStyle.font_it, RUBRIC, HORIZONTAL_ALIGNMENT_RIGHT)
		_amount(n, Vector2(x + 352, y + 8), 130, RUBRIC if i == rows.size() - 1 else PEN)
		y += 46.0
	_rule(Vector2(x, y + 4), W)
	_say("Might and Weaken come before the × 1.5 and the × 0.7, so they are raised and cut along with the hit. A magical hit skips the lines for physical resistance and Block. Vulnerable rounds up, resistance rounds down.", Vector2(x, y + 14), W, 18)

func _small(x: float) -> void:
	var y := TOP + 4.0
	y += _say("15 damage, as [color=#%s]one hit[/color] or as [color=#%s]three hits of 5[/color]. What is added or taken for each hit counts once for the one and three times for the three." % [RUBRIC.to_html(false), AZURE.to_html(false)], Vector2(x, y), W, 19) + 16.0
	var on_me := func(st: String, n: int): return func(s: Dictionary): s.heroes[s.heroes.size() - 1].st[st] = n
	var cases := [["", "Nothing else in play", {}], ["s_might", "The hero has 3 Might", {"prep": on_me.call("might", 3)}],
		["e_frost", "The hero carries 3 Weaken", {"prep": func(s: Dictionary): s.heroes[s.heroes.size() - 1].elements.frost = 3}],
		["s_block", "The foe has 6 Block", {"block": 6}], ["s_armor", "The foe has 2 Armor", {"armor": 2}]]
	for cs in cases:
		var o: Dictionary = cs[2].duplicate()
		o.hp = 200
		var one: int = 200 - int(TipSums.run(o, [{"hit": 15}]).foe.hp)
		var r := TipSums.run(o, [{"hit": 5}, {"hit": 5}, {"hit": 5}])
		if cs[0] != "":
			_icon(cs[0], Vector2(x, y + 12), 46)
		_text(body, cs[1], Vector2(x + 56, y + 22), 200, 19)
		_ink(Rect2(x + 268, y, 250, 72), func(c: Control):
			var w := tally(c, Vector2(2, 4), one, RUBRIC, 23.0)
			word(c, str(one), Vector2(w + 14, 25), 22, PEN, HORIZONTAL_ALIGNMENT_LEFT)
			var at := 2.0
			for st in r.steps:
				if int(st.lost) > 0:
					at += tally(c, Vector2(at, 38), int(st.lost), AZURE, 23.0) + 17.0
			word(c, str(200 - int(r.foe.hp)), Vector2(at - 3, 59), 22, PEN, HORIZONTAL_ALIGNMENT_LEFT))
		y += 84.0
		_rule(Vector2(x, y - 8), W)
	_say("Block and Armor take the same from both, because they are used up as they stop damage.", Vector2(x, y + 2), W, 18)

func _resists(x: float) -> void:
	var y := TOP + 4.0
	y += _say("The signs under a foe say how it takes each course, and physical hits.", Vector2(x, y), W, 19) + 14.0
	var rows := [["weak", "Weak", "Half again as many stacks land (× 1.5, rounded up), and the power of a Conjunction with that course is × 1.5 too. Physical hits do 30% more."],
		["resist", "Resistant", "Half the stacks land, rounded down, and the power of a Conjunction with that course is halved too. Physical hits do 30% less."],
		["immune", "Immune", "None land. Physical hits do nothing."]]
	for r in rows:
		_icon("sign_fire_%s" % r[0], Vector2(x + 4, y + 6), 56)
		_icon("sign_physical_%s" % r[0], Vector2(x + 66, y + 6), 56)
		_text(body, r[1], Vector2(x + 140, y - 2), W - 140, 23, UiStyle.font_sc, RUBRIC)
		var h := _say(r[2], Vector2(x + 140, y + 28), W - 140, 18)
		y += maxf(82.0, 28.0 + h) + 16.0
	_rule(Vector2(x, y), W)
	y += 14.0
	_text(body, "4 Volatile Fire on 8 Toxin", Vector2(x, y), W, 21, UiStyle.font_sc, RUBRIC)
	y += 34.0
	for r in [["Weak to Fire", "weak"], ["Ordinary", ""], ["Resists Fire", "resist"]]:
		var o := {"hp": 300, "on": {"toxin": 8}}
		if r[1] != "":
			o.resist = {"fire": r[1]}
		_text(body, r[0], Vector2(x, y + 2), 130, 18)
		_amount(TipSums.run(o, [{"lay": ["fire", 4, "volatile"]}]).steps[0].lost, Vector2(x + 126, y), 330)
		y += 36.0

func _own_rules(x: float) -> void:
	var y := TOP + 4.0
	var rows := [["s_mark", "Swarms", "A hit on one target does half damage to a Swarm. A hit on every foe does 50% more."],
		["s_doom", "Rulers and their phases", "No single hit or Conjunction carries a ruler past the start of its next phase. What was left over is lost, and the phase begins."],
		["s_freeze", "Tenacity", "A foe that has just lost or put off a turn cannot be Stunned, Frozen, Drowned or Delayed until the end of its next round."],
		["s_ward", "Warded foes", "Some elites and rulers begin with Ward. Stacks laid on them wear it away before any land."],
		["s_might", "Long fights", "From round %d every foe gains %d Might as each round opens. Against a midpoint guardian or a ruler it starts at round %d." % [Combat.RULES.enrage_from, Combat.RULES.enrage_might, Combat.RULES.enrage_from_ruler]]]
	for r in rows:
		_icon(r[0], Vector2(x + 2, y + 6), 66)
		_text(body, r[1], Vector2(x + 86, y - 2), W - 86, 23, UiStyle.font_sc, RUBRIC)
		var h := _say(r[2], Vector2(x + 86, y + 28), W - 86, 19)
		y += maxf(78.0, 28.0 + h) + 22.0

# ------------------------------------------------------------------ Courses
func _alone(x: float, half: int) -> void:
	var left := TipSums.alone("frost", 4, 5)
	var from := func(n: int): return left.map(func(v): return maxi(0, n - int(v)))
	var k: int = Combat.RULES.armor_k
	var es := [["fire", "Burn", "Damage as its turn opens, 1 a stack. Block does not stop it. Armor does.", "Burn does", TipSums.alone("fire", 4, 5), true],
		["frost", "Weaken", "Takes 1 off every hit it makes, for each stack.", "a hit of 8 does", from.call(8), false],
		["lightning", "Static", "Damage each time it acts, 1 a stack. For a hero that is every card.", "each act hurts", TipSums.alone("lightning", 4, 5), false],
		["water", "Soak", "Takes 1 off its Burn for each stack, and nothing else by itself.", "Burn put out", TipSums.alone("water", 4, 5), false],
		["toxin", "Toxin", "Wears its Armor by 1 a stack, and healing by 1 a stack.", "4 Armor soaks", left.map(func(v): return maxi(0, 4 - int(v)) * k), false],
		["void", "Erode", "Takes 1 a stack off any Block or Ward it gains.", "8 Block becomes", from.call(8), false]]
	var y := TOP + 2.0
	for i in range(half * 3, half * 3 + 3):
		var r: Array = es[i]
		var col := FightSheets.course_ink(r[0])
		_icon("e_" + r[0], Vector2(x - 4, y - 2), 74)
		_text(body, String(r[0]).capitalize() if r[0] == "toxin" else "%s, called %s" % [String(r[0]).capitalize(), r[1]], Vector2(x + 82, y - 4), W - 82, 24, UiStyle.font_sc, col)
		_say(r[2], Vector2(x + 82, y + 27), W - 82, 18)
		var ty := y + 82.0
		_text(body, "round", Vector2(x, ty - 6), 116, 17, UiStyle.font_it, NOTE_C)
		_text(body, "4 laid once", Vector2(x, ty + 26), 116, 18, UiStyle.font_it, NOTE_C)
		_text(body, r[3], Vector2(x, ty + 82), 124, 18, UiStyle.font_it, NOTE_C)
		for j in 5:
			var cx := x + 130.0 + j * 66.0
			_text(body, NUM[j] + ".", Vector2(cx, ty - 6), 58, 17, UiStyle.font_it, NOTE_C, HORIZONTAL_ALIGNMENT_CENTER)
			var n := int(left[j])
			for q in n:   # what is left on it, two by two
				_icon("e_" + r[0], Vector2(cx + (17.0 if n == 1 else 5.0 + (q % 2) * 24.0) + (12.0 if n == 3 and q == 2 else 0.0), ty + (40.0 if n <= 2 else 28.0 + (q / 2) * 24.0) - (0.0 if n <= 2 else 8.0)), 23)
			_text(body, str(int(r[4][j])), Vector2(cx, ty + 78), 58, 25, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
		if r[5]:
			_text(body, "%d in all" % r[4].reduce(func(a, b): return a + b, 0), Vector2(x + 456, ty + 82), 72, 18, UiStyle.font_it, RUBRIC)
		_ink(Rect2(x + 128, ty + 16, 330, 4), func(c: Control): pen(c, Vector2(0, 2), Vector2(328, 2), 1.0, Color(PEN, 0.5)))
		y += 212.0

func _land(x: float) -> void:
	var y := TOP + 8.0
	y += _begin("Four Fire are laid by one card. How many of them land depends on the foe, on its Ward and on the hero who lays them.", Vector2(x, y), W) + 12.0
	var rows := [["On most foes", {}], ["Weak to Fire", {"resist": {"fire": "weak"}}], ["Resists Fire", {"resist": {"fire": "resist"}}],
		["Immune to Fire", {"resist": {"fire": "immune"}}], ["It has 3 Ward", {"ward": 3}],
		["The hero has 2 Focus", {"prep": func(s: Dictionary): s.heroes[0].st.focus = 2}]]
	for r in rows:
		var n: int = TipSums.run(r[1], [{"lay": ["fire", 4, "stable"]}]).steps[0].on.fire
		_text(body, r[0], Vector2(x, y + 10), 190, 19)
		for i in maxi(n, 4):
			_icon("e_fire", Vector2(x + 196 + i * 40.0, y + 2), 36).modulate.a = 1.0 if i < n else 0.22
		_text(body, str(n), Vector2(x + W - 50, y + 4), 50, 28, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_RIGHT)
		_rule(Vector2(x, y + 48), W)
		y += 60.0
	_say("Resistance rounds down, so a single stack is lost whole. Weakness rounds up. Ward is spent as it works. Focus adds to the next course laid, and is then gone.", Vector2(x, y + 6), W, 18)

func _stay(x: float) -> void:
	var y := TOP + 4.0
	y += _say("Each course falls by 1 as a round ends, but not in the round it was laid. Laying more of it spares all of it that round.", Vector2(x, y), W, 19) + 18
	for row in [["Three Stable Fire", "stable"], ["Three Volatile Fire", "volatile"]]:
		var r := TipSums.run({"hp": 300}, [{"lay": ["fire", 3, row[1]]}, {"round": true}, {"round": true}, {"round": true}])
		_text(body, row[0], Vector2(x, y), W, 22, UiStyle.font_sc, RUBRIC if row[1] == "volatile" else PEN)
		for i in 4:
			var cx := x + i * 127.0
			var n: int = r.steps[i].on.fire
			_text(body, "round " + NUM[i], Vector2(cx, y + 34), 127, 17, UiStyle.font_it, NOTE_C, HORIZONTAL_ALIGNMENT_CENTER)
			_stacks("fire", n, Vector2(cx + 63 - (n * 36 - 4) / 2.0, y + 64), 32, not r.steps[i].live.is_empty())
			if i > 0:
				_ink(Rect2(cx - 3, y + 38, 6, 66), func(c: Control): pen(c, Vector2(3, 0), Vector2(3, 64), 1.0, Color(PEN, 0.5)))
		_rule(Vector2(x, y + 112), W)
		y += 128.0
	y += _say("%s means live, and is marked with sparks. While it is live, the next different course to land there sets it off. When the round ends it settles: it burns on like any Stable course, and goes off only if a new Volatile course meets it." % _v(), Vector2(x, y), W, 19) + 12
	_say("Stable stacks keep from round to round, less the 1 that falls away.", Vector2(x, y), W, 19)
	_figure("alchemist", Vector2(x + W / 2.0, FOOT - 10.0), 124.0)

# ------------------------------------------------------------------ Conjunctions
static func key_of(a: String, b: String) -> String:
	return Combat.reaction_key(a, b)

func _meet(x: float) -> void:
	var y := TOP + 8.0
	y += _begin("Two courses on one foe make a Conjunction if one of them is Volatile when they meet. Each pair makes its own.", Vector2(x, y), W) + 12.0
	var rows := [["Stable, then Stable", [["toxin", 4, "stable"], ["fire", 2, "stable"]], "Both stay where they are."],
		["Stable, then Volatile", [["toxin", 4, "stable"], ["fire", 2, "volatile"]], "It goes off as the second lands."],
		["Volatile, then Stable", [["fire", 2, "volatile"], ["toxin", 4, "stable"]], "The same power, either way round."],
		["Volatile, then Stable a round later", [["fire", 2, "volatile"], [], ["toxin", 4, "stable"]], "The Fire had settled."],
		["Volatile on two others", [["toxin", 2, "stable"], ["water", 2, "stable"], ["fire", 2, "volatile"]], "It goes off with each, at full power."]]
	for r in rows:
		var steps := []
		for l in r[1]:
			steps.append({"round": true} if l.is_empty() else {"lay": l})
		var got := TipSums.run({"hp": 300}, steps)
		var words := []
		var hurt := 0
		for i in steps.size():
			words.append_array(got.steps[i].words)
			if steps[i].has("lay"):
				hurt += int(got.steps[i].lost)
		_text(body, r[0], Vector2(x, y), 350, 20, UiStyle.font_sc)
		var cx := x + 8.0
		for i in steps.size():
			if steps[i].has("lay"):
				var l: Array = steps[i].lay
				_stacks(l[0], l[1], Vector2(cx, y + 32), 27, l[2] == "volatile", 4)
				cx += int(l[1]) * 31.0 + 9.0 + (6.0 if l[2] == "volatile" else 0.0)
			else:
				_text(body, "the round\nends", Vector2(cx, y + 24), 64, 15, UiStyle.font_it, NOTE_C, HORIZONTAL_ALIGNMENT_CENTER)
				cx += 68.0
			if i < steps.size() - 1:
				_ink(Rect2(cx, y + 32, 30, 28), func(c: Control): arrow(c, Vector2(0, 14), Vector2(19, 14), 1.6, PEN, false))
				cx += 36.0
		_text(body, " and ".join(words) if not words.is_empty() else "nothing", Vector2(x + 306, y), W - 306, 21, UiStyle.font_sc if not words.is_empty() else UiStyle.font_it, RUBRIC if not words.is_empty() else NOTE_C, HORIZONTAL_ALIGNMENT_RIGHT)
		_text(body, "%d damage" % hurt if hurt > 0 else "", Vector2(x + 306, y + 28), W - 306, 20, UiStyle.font_rm, PEN, HORIZONTAL_ALIGNMENT_RIGHT)
		_text(body, r[2], Vector2(x + 200, y + 62), W - 200, 17, UiStyle.font_it, NOTE_C, HORIZONTAL_ALIGNMENT_RIGHT)
		_rule(Vector2(x, y + 86), W)
		y += 98.0
	_say("A course does not go off with itself.", Vector2(x, y - 6), W, 18)

func _power(x: float) -> void:
	var cap: int = Combat.MAX_REACTION_POWER
	var y := TOP + 4.0
	y += _say("Every Conjunction has a [b]power[/b], and does so much for each point of it. Power is the %s stacks and, added to them, up to twice as many of the other course. It is never more than %d." % [_v(), cap], Vector2(x, y), W, 19) + 18
	for r in [[1, 8], [4, 2], [2, 8], [4, 8]]:
		var v: int = r[0]
		var o: int = r[1]
		var used: int = mini(o, v * 2)
		var hurt: int = TipSums.run({"hp": 300, "on": {"toxin": o}}, [{"lay": ["fire", v, "volatile"]}]).steps[0].lost
		_stacks("fire", v, Vector2(x + 7, y + 4), 30, true, 4)
		_text(body, "and", Vector2(x + 146, y + 6), 34, 18, UiStyle.font_it, NOTE_C, HORIZONTAL_ALIGNMENT_CENTER)
		_stacks("toxin", used, Vector2(x + 186, y + 4), 30)
		for i in range(used, o):
			_icon("e_toxin", Vector2(x + 186 + i * 34.0, y + 4), 30).modulate.a = 0.24
		_say("%d and %d: power %s. Combust does 3 for each: %s damage." % [v, used, _b(mini(cap, v + used)), _b(hurt)], Vector2(x + 4, y + 44), W, 19)
		_rule(Vector2(x, y + 76), W)
		y += 90.0
	y += _say("The faint ones are not used and stay on the foe.", Vector2(x, y), W, 18) + 14.0
	_say("If the foe resists either course, the power is halved. If it is weak to either, it is × 1.5, and may then pass %d." % cap, Vector2(x, y), W, 19)

func _wheel(x: float) -> void:
	_say("Press two courses. [color=#%s]Whole lines[/color] do damage at once; broken lines hinder." % RUBRIC.to_html(false), Vector2(x, TOP + 2), W, 18)
	var mid := Vector2(x + W / 2.0, TOP + 330)
	var rad := 172.0
	var at := {}
	for i in 6:
		at[Data.ELEMENTS[i]] = mid + Vector2(0, -rad).rotated(TAU * i / 6.0)
	_ink(Rect2(Vector2.ZERO, Stage.SIZE), func(c: Control):
		for r in [[252.0, 2.2], [247.0, 1.0], [220.0, 1.0]]:
			circle(c, mid, r[0], r[1])
		for i in 72:   # the compass's own divisions
			var d := Vector2(0, -1).rotated(TAU * i / 72.0)
			c.draw_line(mid + d * 252.0, mid + d * (247.0 if i % 6 else 241.0), Color(PEN, 0.7), 1.0, true)
		for i in 6:
			var e: String = Data.ELEMENTS[i]
			var a := TAU * i / 6.0
			var low: bool = i in [2, 3, 4]
			round_word(c, "%s, %s" % [e.capitalize(), Data.ELEMENT_STATUS[e]] if e != "toxin" else "Toxin", mid, 236.0 if low else 225.0, a, 19, FightSheets.course_ink(e) if not pick.has(e) else RUBRIC, low)
		for key in CONJ:
			var p: PackedStringArray = String(key).split("+")
			var a: Vector2 = at[p[0]]
			var b: Vector2 = at[p[1]]
			var d := (b - a).normalized()
			a += d * 40.0
			b -= d * 40.0
			var on: bool = key == key_of(pick[0], pick[1])
			var hurts: bool = CONJ[key][1] > 0
			var col := RUBRIC if on else Color(PEN, 0.72 if hurts else 0.5)
			if hurts:
				pen(c, a, b, 4.2 if on else 1.5, col)
			else:
				dashes(c, a, b, 4.2 if on else 1.3, col)
		for e in at:
			circle(c, at[e], 37.0, 3.2 if pick.has(e) else 1.4, RUBRIC if pick.has(e) else PEN))
	for e in at:
		_press(Rect2(at[e] - Vector2(38, 38), Vector2(76, 76)), e, func():
			if not pick.has(e):
				pick = [pick[1], e]
				refresh())
		_icon("e_" + e, at[e] - Vector2(26, 26), 52)

## A place on the page that can be pressed, with nothing of its own to see.
func _press(r: Rect2, id: String, fn: Callable) -> Button:
	var b := Button.new()
	b.flat = true
	b.position = r.position
	b.size = r.size
	b.set_meta("press", id)
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	for st in ["normal", "hover", "pressed", "focus", "hover_pressed"]:
		b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
	body.add_child(b)
	b.pressed.connect(func():
		Sfx.play("ui.press")
		fn.call())
	return b

func _pair(x: float) -> void:
	var key := key_of(pick[0], pick[1])
	var info: Array = CONJ[key]
	_text(body, String(Data.REACTIONS[key].name), Vector2(x, TOP - 63), W, 33, UiStyle.font_bl, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
	_icon("e_" + pick[0], Vector2(x + W / 2.0 - 96, TOP + 2), 82)
	_text(body, "and", Vector2(x + W / 2.0 - 20, TOP + 30), 40, 20, UiStyle.font_it, NOTE_C, HORIZONTAL_ALIGNMENT_CENTER)
	_icon("e_" + pick[1], Vector2(x + W / 2.0 + 14, TOP + 2), 82)
	var y := TOP + 100.0
	y += _say("[center]%s[/center]" % info[0], Vector2(x, y), W, 20) + 8
	var hero: String = {"void+water": "On a hero: 3 stress for each point of power, 20 at most.", "frost+lightning": "On a hero: all their cards play last, for 2 rounds.",
		"frost+void": "On a hero: 2 damage for each point of power.", "frost+water": "On a hero: they lose their next turn, unless a physical hit breaks the ice first.",
		"toxin+void": "On a hero: no healing for 2 rounds.", "lightning+toxin": "On a hero: the same, for their next card."}.get(key, "On a hero it does the same.")
	y += _say("[center][i]%s[/i][/center]" % hero, Vector2(x, y), W, 18) + 16
	_rule(Vector2(x, y), W)
	y += 16.0
	var grows: bool = info[1] > 0 or key in ["frost+water", "fire+void", "frost+toxin"]
	if grows:
		for r in [[1, 2], [2, 4], [3, 6], [4, 8]]:
			var p := TipSums.power(r[0], r[1])
			_stacks(pick[0], r[0], Vector2(x + 7, y + 6), 23, true, 4)
			_stacks(pick[1], r[1], Vector2(x + 128, y + 6), 23, false, 8)
			_text(body, "power %d" % p, Vector2(x + 352, y + 5), 84, 19, UiStyle.font_it, NOTE_C)
			var got: String = str(p * int(info[1])) if info[1] > 0 else {"frost+water": "+%d" % (p * 2), "fire+void": "+%d" % p, "frost+toxin": "−%d" % p}[key]
			_text(body, got, Vector2(x + 430, y), 78, 26, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_RIGHT)
			y += 46.0
		_text(body, {"frost+water": "to that hit", "fire+void": "Burn", "frost+toxin": "max HP"}.get(key, "damage"), Vector2(x + 360, y - 4), 148, 18, UiStyle.font_it, NOTE_C, HORIZONTAL_ALIGNMENT_RIGHT)
		y += 30.0
	else:
		y += _say("Power does not change this one. A single Volatile stack does as much as six.", Vector2(x, y), W, 19) + 14
	_rule(Vector2(x, y), W)
	_say("Either course may be the Volatile one. %s" % ("Armor soaks the damage. Block does not." if info[1] > 0 else "A foe with Tenacity turns this away." if key in ["frost+water", "void+water"] else ""), Vector2(x, y + 12), W, 18)
	_figure("keeper_lucan", Vector2(x + W / 2.0, FOOT - 10.0), minf(168.0, FOOT - y - 78.0))

func _list(x: float, half: int) -> void:
	var keys := CONJ.keys().filter(func(k): return (CONJ[k][1] > 0) == (half == 0))
	var y := TOP + 2.0
	var step := 632.0 / keys.size()
	for key in keys:
		var p := String(key).split("+")
		_icon("e_" + p[0], Vector2(x - 4, y), 44)
		_icon("e_" + p[1], Vector2(x + 38, y), 44)
		_text(body, String(Data.REACTIONS[key].name), Vector2(x + 94, y - 5), W - 94, 22, UiStyle.font_sc, RUBRIC)
		_say(CONJ[key][0], Vector2(x + 94, y + 22), W - 94, 18)
		y += step

# ------------------------------------------------------------------ Worked turns
const TURN_PARTY := ["elementalist", "alchemist", "hexweaver"]

func _turn_spreads() -> Array:
	var rot := {"card": "rotting_word", "hero": "hexweaver"}
	var salt := {"card": "al_salt_spray", "hero": "alchemist"}
	var pitch := {"card": "al_hurled_pitch", "hero": "alchemist"}
	var palm := {"card": "el_open_palm", "hero": "elementalist"}
	var brine := {"card": "al_brine_splash", "hero": "alchemist"}
	var rime := {"card": "bw_hoarfrost_blow", "hero": "bulwark"}
	var mace := {"card": "bw_mace_blow", "hero": "bulwark"}
	var flask := {"card": "al_plague_flask", "hero": "alchemist"}
	var lime := {"card": "al_quicklime", "hero": "alchemist"}
	var o := {"hp": 60, "party": TURN_PARTY, "attuned": "fire"}
	var hard := o.merged({"resist": {"fire": "resist"}})
	var plate := {"hp": 60, "party": ["bulwark", "elementalist"], "attuned": "fire", "armor": 4}
	var eight := {"hp": 90, "party": ["elementalist", "bulwark", "alchemist", "hexweaver"], "attuned": "fire", "armor": 3}
	return [
		["All Stable", _worked.bind(o, [rot, salt, pitch, pitch], "Three courses lie on the foe and none is Volatile. They stay for the next round, less what falls away.", "hexweaver"),
			"One Volatile", _worked.bind(o, [rot, salt, pitch, palm], "The last card is changed. Its 3 Volatile Fire meets the Water and the Toxin, and goes off with each.")],
		["Volatile First", _worked.bind(o, [palm, brine, rot], "The live Fire goes off with the Water and is spent, so the Toxin meets nothing. Scald leaves the foe Vulnerable: Rotting Word hits for 3."),
			"Volatile Last", _worked.bind(o, [brine, rot, palm], "The same three cards. The Fire finds two courses there and goes off with both.", "hexweaver")],
		["A Foe That Resists Fire", _worked.bind(hard, [rot, rot, palm], "1 of the 3 Fire lands and uses 2 Toxin: power 3, halved to 1.", "pyre_knight"),
			"A Foe That Does Not", _worked.bind(o, [rot, rot, palm], "All 3 land and use 6 of the 8 Toxin.", "rat_catcher")],
		["Hits, Then the Shock", _worked.bind(plate, [rime, mace, mace, palm], "4 Armor soaks 12. The hits have worn it away by the time Thermal Shock lands."),
			"The Shock, Then Hits", _worked.bind(plate, [rime, palm, mace, mace], "Thermal Shock breaks the plating, and the hits after it land whole.", "anchor_brute")],
		["Eight Cards", _worked.bind(eight, [palm, lime, rime, mace, salt, mace, flask, rot], "The 5 Volatile Fire is laid first, and all of it goes off with the first Frost; the mace's own hit was soaked. The Water and Toxin come after, and stay."),
			"The Same Eight, Another Order", _worked.bind(eight, [rot, salt, rime, palm, flask, mace, mace, lime], "The Toxin has worn the Armor away, so the mace lands whole. Handprint finds three courses, the foe is Vulnerable for both maces, and Quicklime finds the Toxin laid since.")]]

## What a card did in this turn, in few words: `fired` holds the effects of it whose conditions were met (TipSums).
static func gloss(id: String, attuned: String, fired: Dictionary) -> String:
	var hit := []
	var laid := {}
	var fxs: Array = Data.CARDS[id].fx
	for i in fxs.size():
		var fx: Dictionary = fxs[i]
		if fx.has("to") or not fired.has(i):
			continue
		if fx.t == "dmg":
			hit.append(str(fired[i]))
		elif fx.t in ["apply", "apply_attuned"]:
			var e := ("Volatile " if String(fx.get("attr", "")) == "volatile" else "") + String(fx.get("e", attuned)).capitalize()
			laid[e] = int(laid.get(e, 0)) + int(fired[i])
	var out := laid.keys().map(func(e): return "%d %s" % [laid[e], e])
	if not hit.is_empty():
		out.push_front("hit " + " and ".join(hit))
	return ", ".join(out)

func _worked(x: float, o: Dictionary, steps: Array, why: String, who := "") -> void:
	var got := TipSums.run(o, steps)
	var n := steps.size()
	var many := n > 4   # two rows
	var per := 4 if many else n
	var cw := 118.0
	var ch := 66.0
	var gap := (W - per * cw) / maxf(1.0, per - 1) if per == 4 else 40.0
	var x0 := x + (W - per * cw - (per - 1) * gap) / 2.0
	var y := TOP + 4.0
	var tall := 196.0 if many else 250.0
	for i in n:
		var cx := x0 + (i % per) * (cw + gap)
		var cy := y + (i / per) * tall
		var id := String(steps[i].card)
		var st: Dictionary = got.steps[i]
		var p := _painted(body, load("res://assets/art/cards/%s.jpg" % Data.CARDS[id].art), Rect2(cx, cy, cw, ch), Rect2(0.02, 0, 0.96, 1))
		p.mouse_filter = Control.MOUSE_FILTER_PASS
		p.mouse_entered.connect(func(): _show_card(id, p))
		p.mouse_exited.connect(_put_down)
		_text(body, Data.CARDS[id].name, Vector2(cx - 8, cy + ch + 2), cw + 16, 18, UiStyle.font_sc, PEN, HORIZONTAL_ALIGNMENT_CENTER)
		var g := _text(body, gloss(id, String(o.get("attuned", "")), st.fired), Vector2(cx - 8, cy + ch + 24), cw + 16, 16, UiStyle.font_it, NOTE_C, HORIZONTAL_ALIGNMENT_CENTER)
		g.add_theme_constant_override("line_spacing", -3)
		var ty := cy + ch + 60.0
		_text(body, str(int(st.lost)), Vector2(cx, ty - 2), cw, 31, UiStyle.font_sc, RUBRIC if int(st.lost) > 0 else NOTE_C, HORIZONTAL_ALIGNMENT_CENTER)
		var said: String = ", ".join(st.words)
		if said == "" and int(st.stopped) > 0:
			said = "%d soaked" % int(st.stopped)
		var sl := _text(body, said, Vector2(cx - 12, ty + 32), cw + 24, 16, UiStyle.font_it, RUBRIC if not st.words.is_empty() else NOTE_C, HORIZONTAL_ALIGNMENT_CENTER)
		sl.add_theme_constant_override("line_spacing", -4)
		if many:
			continue
		var held := []   # what lies on the foe after it
		for e in Data.ELEMENTS:
			if int(st.on[e]) > 0:
				held.append(e)
		var hx := cx + cw / 2.0 - held.size() * 19.0 + 2.0
		for e in held:
			_stacks(e, 1, Vector2(hx, ty + 72), 33, st.live.has(e))
			_text(body, str(int(st.on[e])), Vector2(hx, ty + 109), 33, 17, UiStyle.font_rm, PEN, HORIZONTAL_ALIGNMENT_CENTER)
			hx += 38.0
	y += tall * (2 if many else 1) + (0.0 if many else 6.0)
	if not many:
		_text(body, "Under each card: its damage, and what lies on the foe after it.", Vector2(x, y + 7), W, 16, UiStyle.font_it, NOTE_C, HORIZONTAL_ALIGNMENT_CENTER)
		y += 34.0
	_rule(Vector2(x, y), W)
	y += 12.0
	var total: int = int(o.hp) - int(got.foe.hp)
	_ink(Rect2(x, y, W, 28), func(c: Control):
		var px := 2.0
		var room: float = W - 40.0
		var k: float = minf(1.0, room / (total * 7.6 + 15.0 * n))
		for i in n:   # each card's part of it, set apart
			if int(got.steps[i].lost) > 0:
				px += tally(c, Vector2(px, 2), int(got.steps[i].lost), RUBRIC, 23.0, int(got.steps[i].lost) * 7.6 * k) + 17.0)
	_say("%s damage in all, to a foe with %d HP%s." % [_b(total), int(o.hp), " and %d Armor" % int(o.armor) if int(o.get("armor", 0)) > 0 else ""], Vector2(x, y + 32), W, 20)
	y += 66.0
	if not got.power.is_empty():
		y += _say(" ".join(got.power.map(func(p): return "%s: power %d, %d for each, %s." % [p[0], p[1], _per(p[0]), _b(int(p[1]) * _per(p[0]))])), Vector2(x, y), W, 18) + 6
	y += _say(why, Vector2(x, y), W, 19) + 14.0
	if FOOT - 14.0 - y > 90.0:   # one of those who played it, or the kind of foe it was, stands at the foot of the page
		_figure(who if who != "" else String(steps[1 if x < 700.0 else n - 1].hero), Vector2(x + W / 2.0, FOOT - 12.0), minf(178.0, FOOT - 14.0 - y))

## The card itself, held over the page while its picture is pointed at.
func _show_card(id: String, at: Control) -> void:
	_put_down()
	big = UiCard.new()
	big.setup(host, -1, -1, id)
	big.scale = Vector2(1.25, 1.25)
	var p := ink.seen(at.position)
	var x := p.x + at.size.x + 14.0
	if x + UiCard.W * 1.25 > 1310.0:
		x = p.x - UiCard.W * 1.25 - 14.0
	big.position = Vector2(x, clampf(p.y - 40.0, 90.0, 560.0))
	big.base_y = big.position.y
	add_child(big)
	RunUI._no_mouse(big)
	RunUI._no_mouse.call_deferred(big)

## The damage a Conjunction does for each point of power, by its name.
static func _per(named: String) -> int:
	for key in CONJ:
		if String(Data.REACTIONS[key].name) == named:
			return int(CONJ[key][1])
	return 0

# ------------------------------------------------------------------ Synergies
## Which courses a deck can lay on a foe: {course: [Stable cards, Volatile cards]}, with "any" for the ones it chooses.
static func lays(deck: Array) -> Dictionary:
	var got := {}
	for id in deck:
		if not Data.CARDS.has(id):
			continue
		var c: Dictionary = Data.CARDS[id]
		var seen := {}
		for fx in c.get("fx", []):
			if not String(fx.t) in ["apply", "apply_attuned", "apply_next", "apply_missing"] or String(fx.get("to", "")) in ["self", "ally", "all_allies", "party", "heroes"]:
				continue
			if String(c.get("target", "")) in ["self", "ally", "all_allies"] and String(fx.get("to", "")) == "":
				continue
			var e: String = String(fx.get("e", "any")) if fx.t == "apply" else "any"
			if e != "any" and not Data.ELEMENTS.has(e):
				e = "any"
			var v := 1 if String(fx.get("attr", "")) == "volatile" else 0
			seen["%s:%d" % [e, v]] = [e, v]
		for v in seen.values():
			if not got.has(v[0]):
				got[v[0]] = [0, 0]
			got[v[0]][v[1]] += 1
	return got

func _decks() -> Array:
	var out := []
	var s = host.get("s") if host != null and is_instance_valid(host) else null
	if s is Dictionary and s.has("heroes") and not s.heroes.is_empty():
		for h in s.heroes:
			out.append([String(h.key), String(h.name), h.draw + h.hand + h.discard + h.exhaust])
	else:
		for k in TURN_PARTY:
			out.append([k, String(Data.HEROES[k].name), Data.HEROES[k].deck])
	return out

func _company(x: float) -> void:
	_say("How many cards in each deck lay which course on a foe. Those with sparks are %s." % _v(), Vector2(x, TOP + 2), W, 18)
	var decks := _decks()
	var y := TOP + 62.0
	var step: float = minf(142.0, 570.0 / decks.size())
	for d in decks:
		_figure(d[0], Vector2(x + 48, y + minf(step - 12.0, 128.0)), minf(step - 12.0, 128.0))
		_text(body, d[1], Vector2(x + 106, y), W - 106, 23, UiStyle.font_sc, RUBRIC)
		var got := lays(d[2])
		var cx := x + 108.0
		if got.is_empty():
			_say("None." if d[0] != "vessel" else "Holds courses rather than laying them. Its cards give back what it holds.", Vector2(cx, y + 34), W - 108, 18)
		for e in Data.ELEMENTS + ["any"]:
			for v in 2:
				if not got.has(e) or int(got[e][v]) == 0:
					continue
				if e == "any":
					_text(body, "any course,\n%s" % ("Volatile" if v else "Stable"), Vector2(cx, y + 34), 92, 17, UiStyle.font_it, VOL if v else PEN, HORIZONTAL_ALIGNMENT_CENTER)
					_text(body, "%d" % int(got[e][v]), Vector2(cx, y + 80), 92, 21, UiStyle.font_sc, PEN, HORIZONTAL_ALIGNMENT_CENTER)
					cx += 100.0
				else:
					_stacks(e, 1, Vector2(cx + 5, y + 36), 42, v == 1)
					_text(body, "%d" % int(got[e][v]), Vector2(cx, y + 80), 52, 21, UiStyle.font_sc, PEN, HORIZONTAL_ALIGNMENT_CENTER)
					cx += 58.0
		y += step

func _can(x: float) -> void:
	var st := {}
	var vo := {}
	for d in _decks():
		var got := lays(d[2])
		for e in got:
			for t in (Data.ELEMENTS if e == "any" else [e]):
				if int(got[e][0]) > 0:
					st[t] = true
				if int(got[e][1]) > 0:
					vo[t] = true
	var can := CONJ.keys().filter(func(k):
		var p := String(k).split("+")
		return (vo.has(p[0]) and (st.has(p[1]) or vo.has(p[1]))) or (vo.has(p[1]) and (st.has(p[0]) or vo.has(p[0]))))
	_say("With the decks as they are now, %s. Press one to turn to it." % ("all of them" if can.size() == CONJ.size() else "none" if can.is_empty() else "%d of the %d" % [can.size(), CONJ.size()]), Vector2(x, TOP + 2), W, 18)
	var i := 0
	for key in CONJ:
		var p := String(key).split("+")
		var on: bool = can.has(key)
		var at := Vector2(x + (i % 3) * 170.0, TOP + 62.0 + (i / 3) * 114.0)
		var a := 1.0 if on else 0.30
		_icon("e_" + p[0], at + Vector2(32, 0), 50).modulate.a = a
		_icon("e_" + p[1], at + Vector2(86, 0), 50).modulate.a = a
		var l := _text(body, String(Data.REACTIONS[key].name), at + Vector2(0, 52), 168, 19, UiStyle.font_sc, RUBRIC if on else NOTE_C, HORIZONTAL_ALIGNMENT_CENTER)
		l.modulate.a = 1.0 if on else 0.55
		_text(body, "%d a power" % int(CONJ[key][1]) if int(CONJ[key][1]) > 0 else "hinders", at + Vector2(0, 75), 168, 16, UiStyle.font_it, NOTE_C, HORIZONTAL_ALIGNMENT_CENTER).modulate.a = 1.0 if on else 0.55
		_press(Rect2(at, Vector2(168, 100)), key, func():
			pick = [p[0], p[1]]
			show_tab("conj", 1))
		i += 1

func _then(x: float, half: int) -> void:
	var tox := {"hp": 300, "on": {"toxin": 8}}
	var lost := func(o: Dictionary, st: Array, from := 0) -> int:
		var r := TipSums.run(o, st)
		var n := 0
		for i in range(from, st.size()):
			n += int(r.steps[i].lost)
		return n
	var v2 := {"lay": ["fire", 2, "volatile"]}
	var hit := {"hit": 6}
	var plate := {"hp": 300, "armor": 4}
	var chain := {"hp": 300, "foes": 3, "prep": func(s: Dictionary):
		for e in s.enemies: e.elements.water = 4}
	var bare := {"hp": 300, "foes": 3, "prep": func(s: Dictionary): s.enemies[0].elements.water = 4}
	var chained := func(o: Dictionary) -> int:
		var r := TipSums.run(o, [{"lay": ["lightning", 2, "volatile"]}])
		return r.s.enemies.reduce(func(a, e): return a + int(e.max_hp) - int(e.hp), 0)
	var sum5 := func(a: Array) -> int: return a.reduce(func(p, q): return p + q, 0)
	var hollow := TipSums.run({"hp": 300, "on": {"fire": 4}, "prep": func(s: Dictionary): s.enemies[0].hollow = true}, [{"round": true}, {"round": true}, {"round": true}, {"round": true}, {"round": true}])
	var rows := [
		["s_focus", "e_fire", "Focus, then a course", "2 Volatile Fire on 8 Toxin. 2 Focus makes it 4.", lost.call(tox, [v2]), lost.call(tox.merged({"prep": func(s: Dictionary): s.heroes[0].st.focus = 2}), [v2])],
		["s_freeze", "s_might", "Freeze, then a physical hit", "The first one breaks the ice. A hit for 6, after 2 Volatile Frost on 4 Water.", lost.call({"hp": 300}, [hit]), lost.call({"hp": 300, "on": {"water": 4}}, [{"lay": ["frost", 2, "volatile"]}, hit], 1)],
		["e_fire+e_frost", "s_might", "Thermal Shock, then hits", "Three hits for 6 on a foe with 4 Armor.", lost.call(plate, [hit, hit, hit]), lost.call(plate.merged({"on": {"frost": 2}}), [{"lay": ["fire", 1, "volatile"]}, hit, hit, hit], 1)],
		["e_toxin", "s_might", "Toxin, then hits", "Three hits for 6 on a foe with 4 Armor, and the same on 3 Toxin.", lost.call(plate, [hit, hit, hit]), lost.call(plate.merged({"on": {"toxin": 3}}), [hit, hit, hit])],
		["s_vulnerable", "s_might", "Vulnerable, then hits", "Three hits for 6. It raises hits only, not Conjunctions or Burn.", lost.call({"hp": 300}, [hit, hit, hit]), lost.call({"hp": 300, "prep": func(s: Dictionary): s.enemies[0].st.vulnerable = 1}, [hit, hit, hit])],
		["e_water", "e_lightning", "Water on all, then Electrocute", "2 Volatile Lightning, with Water on one foe or on all three. The whole line's loss.", chained.call(bare), chained.call(chain)],
		["e_fire+e_void", "e_fire", "Hollow Flame, then Fire", "Burn on a Hollow foe does not fade. 4 Fire over five rounds.", sum5.call(TipSums.alone("fire", 4, 5)), sum5.call(hollow.steps.map(func(q): return int(q.lost)))],
		["e_water", "e_fire", "Water on a burning hero", "5 Burn, met by 4 Soak. What the hero loses that round.", 5, _burnt()]]
	var y := TOP + 6.0
	for i in range(half * 4, half * 4 + 4):
		var r: Array = rows[i]
		var from: PackedStringArray = String(r[0]).split("+")
		for q in from.size():
			_icon(from[q], Vector2(x - 4, y) if from.size() == 1 else Vector2(x - 16 + q * 28.0, y + 2 + q * 14.0), 56 if from.size() == 1 else 36)
		_ink(Rect2(x + 54, y + 16, 26, 24), func(c: Control): arrow(c, Vector2(0, 12), Vector2(23, 12), 1.7, PEN, false))
		_icon(r[1], Vector2(x + 80, y), 56)
		_text(body, r[2], Vector2(x + 150, y - 5), W - 150, 22, UiStyle.font_sc, RUBRIC)
		_say(r[3], Vector2(x + 150, y + 23), W - 150, 18)
		for j in 2:
			_text(body, "without" if j == 0 else "with", Vector2(x + 74, y + 76 + j * 31), 66, 18, UiStyle.font_it, NOTE_C, HORIZONTAL_ALIGNMENT_RIGHT)
			_amount(r[4 + j], Vector2(x + 150, y + 74 + j * 31), 290, PEN if j == 0 else RUBRIC)
		y += 157.0

## A hero with 5 Burn and 4 Soak, by the round's own tick.
func _burnt() -> int:
	var s := Combat.new_state(["bulwark"], [], 7)
	s.sim = true
	var h: Dictionary = s.heroes[0]
	h.armor = 0
	h.plate = 0
	h.elements.fire = 5
	h.elements.water = 4
	var hp := int(h.hp)
	Combat._tick_dots(s, [h], false)
	return hp - int(h.hp)

# ------------------------------------------------------------------ Try it
func _step(at: Vector2, n: int, lo: int, hi: int, set_n: Callable) -> void:
	for d in [-1, 1]:
		var b := Button.new()
		b.text = "−" if d < 0 else "+"
		b.flat = true
		b.size = Vector2(36, 42)
		b.position = at + Vector2(0 if d < 0 else 70, 0)
		b.disabled = n + d < lo or n + d > hi
		b.add_theme_font_override("font", UiStyle.font_rm)
		b.add_theme_font_size_override("font_size", 34)
		for st in ["normal", "hover", "pressed", "focus", "hover_pressed", "disabled"]:
			b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
		b.add_theme_color_override("font_color", RUBRIC)
		b.add_theme_color_override("font_hover_color", Color("c2321f"))
		b.add_theme_color_override("font_pressed_color", PEN)
		b.add_theme_color_override("font_disabled_color", Color(PEN, 0.18))
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		body.add_child(b)
		b.pressed.connect(func():
			set_n.call(n + d)
			Sfx.play("ui.press")
			refresh())
	_text(body, str(n), at + Vector2(35, 5), 36, 26, UiStyle.font_sc, PEN, HORIZONTAL_ALIGNMENT_CENTER)

func _choose(at: Vector2, opts: Array, now, set_v: Callable) -> void:
	Ink.choice_row(body, at, opts, now, func(v):
		set_v.call(v)
		Sfx.play("ui.press")
		refresh(), 21)

func _try(x: float) -> void:
	var y := TOP + 2.0
	_text(body, "Lying on the foe, Stable", Vector2(x, y), W, 22, UiStyle.font_sc, RUBRIC)
	y += 38.0
	for i in 6:
		var e: String = Data.ELEMENTS[i]
		var at := Vector2(x + (i % 3) * 172.0, y + (i / 3) * 62.0)
		_icon("e_" + e, at - Vector2(4, 4), 54, e.capitalize()).modulate.a = 1.0 if int(tried.on.get(e, 0)) > 0 else 0.42
		_step(at + Vector2(50, 2), int(tried.on.get(e, 0)), 0, 12, func(n): tried.on[e] = n)
	y += 134.0
	_rule(Vector2(x, y), W)
	y += 14.0
	_text(body, "You lay", Vector2(x, y), W, 22, UiStyle.font_sc, RUBRIC)
	y += 38.0
	for i in 6:
		var e: String = Data.ELEMENTS[i]
		var on: bool = tried.e == e
		var r := Rect2(x + i * 65.0, y, 60, 60)
		if on:
			_ink(r, func(c: Control): circle(c, Vector2(30, 30), 30.0, 2.4, RUBRIC))
		_icon("e_" + e, r.position + Vector2(6, 6), 48).modulate.a = 1.0 if on else 0.5
		_press(r, "lay_" + e, func():
			tried.e = e
			refresh()).tooltip_text = e.capitalize()
	_step(Vector2(x + 402, y + 9), int(tried.n), 1, 12, func(n): tried.n = n)
	y += 72.0
	_choose(Vector2(x, y), [[true, "Volatile"], [false, "Stable"]], tried.vol, func(v): tried.vol = v)
	y += 50.0
	_rule(Vector2(x, y), W)
	y += 14.0
	_text(body, "The foe", Vector2(x, y), W, 22, UiStyle.font_sc, RUBRIC)
	y += 36.0
	_text(body, "To %s it is" % String(tried.e).capitalize(), Vector2(x, y + 6), 160, 19)
	_choose(Vector2(x + 152, y), [["", "ordinary"], ["weak", "weak"], ["resist", "resistant"], ["immune", "immune"]], tried.how, func(v): tried.how = v)
	y += 54.0
	_icon("s_armor", Vector2(x - 4, y - 4), 52)
	_text(body, "Armor", Vector2(x + 52, y + 9), 70, 19)
	_step(Vector2(x + 114, y), int(tried.armor), 0, 9, func(n): tried.armor = n)
	_icon("s_ward", Vector2(x + 262, y - 4), 52)
	_text(body, "Ward", Vector2(x + 318, y + 9), 70, 19)
	_step(Vector2(x + 376, y), int(tried.ward), 0, 9, func(n): tried.ward = n)

func _tried(x: float) -> void:
	var on := {}
	for e in tried.on:
		if int(tried.on[e]) > 0:
			on[e] = int(tried.on[e])
	var o := {"hp": 300, "on": on, "armor": int(tried.armor), "ward": int(tried.ward)}
	if tried.how != "":
		o.resist = {tried.e: tried.how}
	var got := TipSums.run(o, [{"lay": [tried.e, int(tried.n), "volatile" if tried.vol else "stable"]}])
	var st: Dictionary = got.steps[0]
	var lines := []
	var n := int(tried.n)
	var El := String(tried.e).capitalize()
	lines.append("You lay %s %s." % [_b(n), (_v() + " " if tried.vol else "") + _c(tried.e)])
	match tried.how:
		"immune":
			n = 0
			lines.append("It is immune. None land.")
		"resist":
			n = n / 2
			lines.append("It resists %s. Half land, rounded down: %s." % [El, _b(n)])
		"weak":
			n = int(ceil(n * 1.5))
			lines.append("It is weak to %s. Half again as many land: %s." % [El, _b(n)])
	if int(tried.ward) > 0 and n > 0:
		var w: int = mini(n, int(tried.ward))
		n -= w
		lines.append("Ward stops %s. %s left." % [_b(w), _b(n)])
	if n > 0 and st.words.is_empty():
		var other := on.keys().any(func(e): return e != tried.e)
		if tried.vol:
			lines.append("No other course is there. It stays %s until the round ends." % _v("live"))
		elif other:
			lines.append("The others are Stable, and so is this. Nothing goes off.")
		else:
			lines.append("It lies there, Stable.")
	var met := Data.ELEMENTS.filter(func(e): return e != tried.e and on.has(e)) if tried.vol else []
	for i in mini(met.size(), got.power.size()):   # the powers are the fight's own, read from its Chronicle
		var e: String = met[i]
		var used: int = mini(n * 2, on[e])
		var raw: int = mini(Combat.MAX_REACTION_POWER, n + used)
		var t := "%s: %d %s and %d of its %d %s make power %d" % [_b(got.power[i][0]), n, _c(tried.e), used, on[e], _c(e), n + used]
		if n + used > raw:
			t += ", held to %d" % raw
		if int(got.power[i][1]) != raw:
			t += (", halved to %d" if tried.how == "resist" else ", raised to %d") % int(got.power[i][1])
		var per := _per(got.power[i][0])
		t += ". At %d for each, %s damage." % [per, _b(int(got.power[i][1]) * per)] if per > 0 else ". %s" % CONJ[key_of(tried.e, e)][0]
		lines.append(t)
	if int(st.stopped) > 0:
		lines.append("Armor soaks %s." % _b(int(st.stopped)))
	if int(tried.armor) > 0 and int(on.get("toxin", 0)) > 0 and not got.power.is_empty():
		lines.append("The %s on it wears its Armor, so less is soaked, or none." % _c("toxin"))
	var y := TOP + 4.0
	var fs := 19 if lines.size() < 7 else 17
	for i in lines.size():
		_text(body, NUM[i] + ".", Vector2(x - 4, y), 34, fs, UiStyle.font_it, RUBRIC, HORIZONTAL_ALIGNMENT_RIGHT)
		y += _say(lines[i], Vector2(x + 40, y), W - 40, fs) + (9.0 if fs == 19 else 4.0)
	y += 6.0
	_rule(Vector2(x, y), W)
	y += 12.0
	_ink(Rect2(x, y, W, 30), func(c: Control): tally(c, Vector2(2, 2), int(st.lost), RUBRIC, 25.0, W - 10.0))
	y += 34.0 if int(st.lost) > 0 else 0.0
	_text(body, "%d damage at once" % int(st.lost) if int(st.lost) > 0 else "No damage at once", Vector2(x, y), W, 30, UiStyle.font_sc, RUBRIC if int(st.lost) > 0 else NOTE_C)
	y += 48.0
	var hx := x + 150.0
	_text(body, "Left on the foe:", Vector2(x, y + 10), 150, 19, UiStyle.font_it, NOTE_C)
	for e in Data.ELEMENTS:
		if int(st.on[e]) > 0:
			_stacks(e, 1, Vector2(hx, y), 42, st.live.has(e))
			_text(body, "%d" % int(st.on[e]), Vector2(hx, y + 42), 42, 20, UiStyle.font_sc, PEN, HORIZONTAL_ALIGNMENT_CENTER)
			hx += 56.0
	if hx == x + 150.0:
		_text(body, "nothing", Vector2(hx, y + 10), W, 19, UiStyle.font_it, PEN)
	if FOOT - y > 200.0:
		_figure("hexweaver", Vector2(x + W / 2.0, FOOT - 10.0), minf(190.0, FOOT - y - 84.0))
