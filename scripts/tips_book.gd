class_name TipsBook
extends Control
## The Tips book, opened over a fight (Cole, 2026-12-30): what courses do alone and together, how a hit is counted, whole
## turns worked card by card, what this company's own decks can set off, and a page to try a sum on. It grew out of the
## Conjunctions sheet. The numbers come from the fight's rules through TipSums, never written in by hand.

const BOOK := "res://assets/art/ui/tips/book.webp"
const A := "res://assets/art/ui/album/"
const DISC := preload("res://shaders/album_disc.gdshader")
const CANVAS := Rect2(60, 70, 1336, 850)
const COL := [150.0, 790.0]        # where each leaf's column starts, and how wide it is
const W := 508.0
const TOP := 170.0
const FOOT := 806.0
const NOTE_C := Color("5b4632")
const VOL := Color("a3261b")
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

static var last := "why"           # the tab it was left at
static var pick := ["fire", "toxin"]
static var tried := {"on": {"toxin": 8}, "e": "fire", "n": 3, "vol": true, "how": "", "armor": 0, "ward": 0, "first": false}

var host: Node                     # the fight (main.gd), for its company; may be null
var on_close: Callable
var sec := ""
var spread := 0
var tabs_c: Control
var body: Control
var curl_l: TextureButton
var curl_r: TextureButton
var foot_l: Label

static func open(h: Node, close: Callable, at := "") -> TipsBook:
	var b := TipsBook.new()
	b.host = h
	b.on_close = close
	if at != "":
		last = at
	b.z_index = 60
	h.add_child(b)
	return b

## The tabs: id, name on the tongue, its mark, and its spreads as [left title, left page, right title, right page].
func sections() -> Array:
	return [
		["why", "Why so little?", "s_vulnerable", [["When a big turn does little", _why.bind(0), "", _why.bind(1)]]],
		["combat", "Combat", "s_block", [["A round, in order", _round, "What stops what", _stops], ["The sum of a hit", _hit, "Many small hits, or one", _small]]],
		["courses", "Courses", "e_fire", [["Each course alone", _alone.bind(0), "", _alone.bind(1)], ["How many land", _land, "How long they stay", _stay]]],
		["conj", "Conjunctions", "e_lightning", [["When two courses meet", _meet, "How strong it is", _power], ["Pick any two", _wheel, "", _pair], ["The ones that hurt", _list.bind(0), "The ones that hinder", _list.bind(1)]]],
		["turns", "Worked turns", "s_momentum", _turn_spreads()],
		["syn", "Synergies", "s_focus", [["What your company lays", _company, "What it can set off", _can], ["One thing, then another", _then.bind(0), "", _then.bind(1)]]],
		["try", "Try it", "s_might", [["Set the foe and the card", _try, "What happens", _tried]]]]

func _ready() -> void:
	UiStyle.load_fonts()
	size = Stage.SIZE
	mouse_filter = Control.MOUSE_FILTER_STOP
	var dim := ColorRect.new()
	dim.color = UiStyle.VEIL
	dim.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(dim)
	Stage.bleed(dim, Stage.ALL)
	tabs_c = _layer(self)
	var book := TextureRect.new()
	book.texture = load(BOOK)
	book.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	book.position = CANVAS.position
	book.size = CANVAS.size
	book.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(book)
	body = _layer(self)
	curl_l = _curl(false)
	curl_r = _curl(true)
	var t := _text(self, "Tips", Vector2(424, 14), 600, 36, UiStyle.font_bl, UiStyle.CREAM, HORIZONTAL_ALIGNMENT_CENTER)
	t.add_theme_constant_override("outline_size", 6)
	t.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.7))
	foot_l = _text(self, "", Vector2(324, 934), 800, 17, UiStyle.font_it, Color("d9c49a"), HORIZONTAL_ALIGNMENT_CENTER)
	show_tab(last if sections().any(func(s): return s[0] == last) else "why", 0, false)
	UiFlair.appear(self)

func show_tab(id: String, at := 0, sound := true) -> void:
	if sound:
		UiFlair.pass_over(self, 0.2)
		Sfx.play("ui.tab")
	sec = id
	last = id
	spread = at
	_tabs()
	refresh()

func turn(d: int) -> void:
	var n: int = _spreads().size()
	if spread + d < 0 or spread + d >= n:
		return
	UiFlair.pass_over(self, 0.2)
	Sfx.play("ui.tab")
	spread += d
	refresh()

func _spreads() -> Array:
	for s in sections():
		if s[0] == sec:
			return s[3]
	return []

func refresh() -> void:
	for c in body.get_children():
		body.remove_child(c)
		c.queue_free()
	var sp: Array = _spreads()[spread]
	for side in 2:
		var x: float = COL[side]
		if sp[side * 2] != "":
			_text(body, sp[side * 2], Vector2(x, 116), W, 29, UiStyle.font_bl, UiStyle.RED_D)
		(sp[side * 2 + 1] as Callable).call(x)
	var n := _spreads().size()
	curl_l.visible = spread > 0
	curl_r.visible = spread < n - 1
	foot_l.text = "%sClick outside the book, or press %s, to close" % ["" if n < 2 else "Page %d of %d   ·   " % [spread + 1, n], Keys.name_of("glossary")]

func close() -> void:
	if on_close.is_valid():
		on_close.call()

func _gui_input(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.pressed:
		if ev.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			turn(1)
		elif ev.button_index == MOUSE_BUTTON_WHEEL_UP:
			turn(-1)
		elif not CANVAS.has_point(ev.position):
			close()

func _unhandled_key_input(ev: InputEvent) -> void:
	if not (ev is InputEventKey and ev.pressed):
		return
	match ev.keycode:
		KEY_RIGHT, KEY_PAGEDOWN: turn(1)
		KEY_LEFT, KEY_PAGEUP: turn(-1)
		_:
			if ev.keycode == KEY_ESCAPE or Keys.pressed(ev, "glossary"):
				return   # the fight closes the book; no other key reaches the fight under it
	get_viewport().set_input_as_handled()

# ------------------------------------------------------------------ the book's own parts
func _layer(on: Control) -> Control:
	var c := Control.new()
	c.size = Stage.SIZE
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	on.add_child(c)
	return c

func _curl(right: bool) -> TextureButton:
	var b := TextureButton.new()
	b.texture_normal = load(A + ("curl_r.png" if right else "curl_l.png"))
	b.ignore_texture_size = true
	b.stretch_mode = TextureButton.STRETCH_SCALE
	b.size = Vector2(96, 96)
	b.position = Vector2(1248, 774) if right else Vector2(104, 774)
	b.pivot_offset = Vector2(96, 96) if right else Vector2(0, 96)
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	b.tooltip_text = "Next page" if right else "Page before"
	b.mouse_entered.connect(func(): b.create_tween().tween_property(b, "scale", Vector2(1.2, 1.2), 0.14))
	b.mouse_exited.connect(func(): b.create_tween().tween_property(b, "scale", Vector2.ONE, 0.14))
	b.pressed.connect(func(): turn(1 if right else -1))
	add_child(b)
	return b

func _tabs() -> void:
	for c in tabs_c.get_children():
		c.queue_free()
	var all := sections()
	for i in all.size():
		var on: bool = all[i][0] == sec
		var b := TextureButton.new()
		b.texture_normal = load(A + ("tab_on.png" if on else "tab.png"))
		b.ignore_texture_size = true
		b.stretch_mode = TextureButton.STRETCH_SCALE
		b.size = Vector2(108, 88)
		b.position = Vector2(1346.0 + (10.0 if on else 0.0), 116.0 + i * 92.0)
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		b.set_meta("tab", all[i][0])
		tabs_c.add_child(b)
		b.add_child(UiStyle.icon_rect(all[i][2], Vector2(41, 19), 42))
		var l := _text(b, all[i][1], Vector2(108, 24), 108, 18, UiStyle.font_sc, UiStyle.CREAM if on else Color("cdb88f"))
		l.add_theme_constant_override("outline_size", 6)
		l.add_theme_constant_override("line_spacing", -4)
		l.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.75))
		if l.size.y < 34.0:
			l.position.y = 28
		else:
			l.position.y = 18
		if not on:
			var id: String = all[i][0]
			b.pressed.connect(func(): show_tab(id))

# ------------------------------------------------------------------ writing and drawing on a leaf
func _text(on: Control, t: String, at: Vector2, w: float, fs := 18, font: FontFile = null, col := UiStyle.INK, al := HORIZONTAL_ALIGNMENT_LEFT) -> Label:
	var l := UiStyle.label(t, fs, font, col)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.horizontal_alignment = al
	on.add_child(l)
	l.position = at
	l.size = Vector2(w, 10)
	l.size.y = l.get_minimum_size().y
	return l

func _say(t: String, at: Vector2, w: float, fs := 18) -> float:
	return FightSheets._rich(body, t, at, w, fs).size.y

func _icon(id: String, at: Vector2, px: float, note := "") -> TextureRect:
	var t := UiStyle.icon_rect(id, at, int(px))
	if id.begins_with("sign:"):   # the signs a foe's vial carries
		t.texture = load("res://assets/art/ui/signs/aim/%s.png" % id.trim_prefix("sign:"))
	body.add_child(t)
	if note != "":
		t.mouse_filter = Control.MOUSE_FILTER_PASS
		t.tooltip_text = note
	return t

func _c(e: String, t := "") -> String:
	return "[color=#%s]%s[/color]" % [FightSheets.course_ink(e).to_html(false), t if t != "" else e.capitalize()]

func _v(t := "Volatile") -> String:
	return "[color=#a3261b]%s[/color]" % t

func _b(t) -> String:
	return "[b][color=#7d2417]%s[/color][/b]" % str(t)

## A place drawn on with the pen: fn is called with the Control whenever it is redrawn.
func _ink(r: Rect2, fn: Callable) -> Control:
	var c := Control.new()
	c.position = r.position
	c.size = r.size
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	body.add_child(c)
	c.draw.connect(func(): fn.call(c))
	return c

## A ruled line in ink: never quite straight, heavier in its middle.
static func pen(c: Control, a: Vector2, b: Vector2, w := 1.6, col := UiStyle.INK) -> void:
	var n: int = maxi(2, int(a.distance_to(b) / 16.0))
	var nor := (b - a).normalized().orthogonal()
	var pts := PackedVector2Array()
	for i in n + 1:
		var t := float(i) / n
		var j := sin((a.x + a.y) * 1.7 + i * 2.4) * 0.55 if i > 0 and i < n else 0.0
		pts.append(a.lerp(b, t) + nor * j)
	c.draw_polyline(pts, col, w, true)

static func arrow(c: Control, a: Vector2, b: Vector2, w := 2.0, col := UiStyle.INK) -> void:
	var d := (b - a).normalized()
	pen(c, a, b - d * 7.0, w, col)
	c.draw_colored_polygon(PackedVector2Array([b, b - d * 12.0 + d.orthogonal() * 5.5, b - d * 9.0, b - d * 12.0 - d.orthogonal() * 5.5]), col)

## A bar: a wash of colour under a pen outline and hatching.
static func bar(c: Control, r: Rect2, col: Color, hatch := true) -> void:
	if r.size.x < 1.0 or r.size.y < 1.0:
		return
	c.draw_rect(r, Color(col, 0.62))
	if hatch:
		var y := r.position.y + 5.0
		while y < r.end.y + r.size.x:
			var a := Vector2(r.position.x, y)
			var b := Vector2(r.end.x, y - r.size.x)
			if b.y < r.position.y:
				b = Vector2(r.end.x - (r.position.y - b.y), r.position.y)
			if a.y > r.end.y:
				a = Vector2(r.position.x + (a.y - r.end.y), r.end.y)
			if b.x > a.x:
				c.draw_line(a, b, Color(col.darkened(0.55), 0.5), 1.0, true)
			y += 6.0
	var p := [r.position, Vector2(r.end.x, r.position.y), r.end, Vector2(r.position.x, r.end.y)]
	for i in 4:
		pen(c, p[i], p[(i + 1) % 4], 1.6)

static func word(c: Control, t: String, at: Vector2, fs := 17, col := UiStyle.INK, al := HORIZONTAL_ALIGNMENT_CENTER, font: FontFile = null) -> void:
	var f: Font = font if font != null else UiStyle.font_sc
	var w := f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var x := at.x - (w / 2.0 if al == HORIZONTAL_ALIGNMENT_CENTER else (w if al == HORIZONTAL_ALIGNMENT_RIGHT else 0.0))
	c.draw_string(f, Vector2(x, at.y), t, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, col)

## n stacks of a course, laid out as its mark n times; live ones carry the red glow they have in a fight.
func _stacks(e: String, n: int, at: Vector2, px := 24.0, live := false, row := 8, faint := false) -> void:
	for i in n:
		var p := at + Vector2((i % row) * (px + 3.0), (i / row) * (px + 3.0))
		if live:
			_ink(Rect2(p, Vector2(px, px)), func(c: Control):
				c.draw_circle(c.size / 2.0, px * 0.66, Color(1.0, 0.4, 0.2, 0.28), true, -1.0, true)
				c.draw_arc(c.size / 2.0, px * 0.58, 0, TAU, 28, Color("d8432d"), 2.2, true))
		var t := _icon("e_" + e, p, px)
		if faint:
			t.modulate.a = 0.25

func _rule(at: Vector2, w: float) -> void:
	_ink(Rect2(at, Vector2(w, 2)), func(c: Control): pen(c, Vector2(0, 1), Vector2(w, 1), 1.0, Color(UiStyle.INK, 0.4)))

## A line of words to press that leads elsewhere in the book.
func _go(t: String, at: Vector2, id: String, sp := 0) -> void:
	var b := Button.new()
	b.text = t
	b.add_theme_font_size_override("font_size", 16)
	b.add_theme_font_override("font", UiStyle.font_it)
	body.add_child(b)
	Ink.link(b, false, false)
	for k in ["font_color", "font_focus_color"]:
		b.add_theme_color_override(k, UiStyle.RED_D)
	b.position = at
	b.pressed.connect(func(): show_tab(id, sp))

# ------------------------------------------------------------------ Why so little?
func _why(x: float, half: int) -> void:
	var toxin := {"hp": 200, "on": {"toxin": 8}}
	var one: int = TipSums.run(toxin, [{"lay": ["fire", 1, "volatile"]}]).steps[0].lost
	var four: int = TipSums.run(toxin, [{"lay": ["fire", 4, "volatile"]}]).steps[0].lost
	var res: int = TipSums.run({"hp": 200, "on": {"toxin": 8}, "resist": {"fire": "resist"}}, [{"lay": ["fire", 4, "volatile"]}]).steps[0].lost
	var quiet := CONJ.values().filter(func(c): return c[1] == 0).size()
	var k: int = Combat.RULES.armor_k
	var rows := [
		["e_toxin", "No card was Volatile", "Stable courses only pile up. A Conjunction needs one of the two to be %s." % _v(), "conj", 0],
		["e_fire", "Too few Volatile stacks", "Each %s stack uses up to 2 of the other course. On 8 Toxin, 1 Volatile Fire does %s and 4 do %s." % [_v(), _b(one), _b(four)], "conj", 0],
		["e_water", "It met the wrong course first", "A %s course goes off on the first different course it meets, and is spent there." % _v(), "turns", 2],
		["sign:fire_resist", "The foe resists that course", "Half the stacks land, then the Conjunction is halved too. Those 4 Volatile Fire do %s, not %s." % [_b(res), _b(four)], "turns", 3],
		["s_silence", "That Conjunction does no damage", "%d of the %d hinder the foe and do no damage at once." % [quiet, CONJ.size()], "conj", 2],
		["s_armor", "Armor soaked it", "Each point soaks %d damage from hits, Burn and Conjunctions alike, and refills every round." % k, "combat", 0],
		["s_ward", "Ward took the stacks", "Each Ward stops one stack before it lands. If it stops the Volatile ones, nothing goes off.", "courses", 1],
		["e_frost", "Your hero is Weakened", "Each Frost on a hero takes 1 off every hit. Three small hits lose three times as much as one.", "combat", 1],
		["s_doom", "A ruler changed phase", "No single blow or Conjunction carries a ruler past its next phase. The rest of it is lost.", "", 0],
		["s_mark", "It was a Swarm", "A Swarm takes half from a hit on one target, and half again more from hits on every foe.", "", 0]]
	var y := TOP + 4.0
	for i in range(half * 5, half * 5 + 5):
		var r: Array = rows[i]
		_icon(r[0], Vector2(x, y + 4), 50)
		_text(body, r[1], Vector2(x + 66, y - 2), W - 66, 22, UiStyle.font_sc, UiStyle.RED_D)
		var h := _say(r[2], Vector2(x + 66, y + 28), W - 66, 18)
		if r[3] != "":
			_go("Show me", Vector2(x + 62, y + 26 + h), r[3], r[4])
		y += 127.0

# ------------------------------------------------------------------ Combat
func _round(x: float) -> void:
	var steps := [["s_block", "The round opens", "Your Block is gone and all Armor refills. You draw, and the vigour comes back."],
		["s_focus", "You set the Ordo", "Cards happen from left to right. Moving one can change all that follow it."],
		["s_might", "Your cards play", "A hero carrying Static is hurt by it at each card they play."],
		["e_fire", "The foes' turn opens", "Burn and Bleed hurt every foe now, before any of them acts."],
		["s_mark", "The foes act", "Each in turn. A foe's own Block goes as it acts, and its Static hurts it."],
		["e_water", "The round ends", "Burn and Bleed hurt heroes. Volatile courses settle. Every course falls by 1, but not one laid this round."]]
	_ink(Rect2(x + 18, TOP + 20, 12, 545), func(c: Control): pen(c, Vector2(6, 0), Vector2(6, 535), 2.0, Color(UiStyle.INK, 0.55)))
	var y := TOP + 2.0
	for i in steps.size():
		_ink(Rect2(x, y, 48, 48), func(c: Control):
			c.draw_circle(Vector2(24, 24), 23, Color("d9c79c"), true, -1.0, true)
			c.draw_arc(Vector2(24, 24), 23, 0, TAU, 40, UiStyle.INK, 1.8, true))
		_icon(steps[i][0], Vector2(x + 7, y + 7), 34)
		_text(body, steps[i][1], Vector2(x + 64, y - 5), W - 64, 21, UiStyle.font_sc, UiStyle.RED_D)
		_say(steps[i][2], Vector2(x + 64, y + 22), W - 64, 18)
		y += 106.0

func _stops(x: float) -> void:
	var heads := [["s_block", "Block"], ["s_armor", "Armor"], ["s_ward", "Ward"]]
	var gx := [214.0, 304.0, 394.0]
	for i in 3:
		_icon(heads[i][0], Vector2(x + gx[i] - 19, TOP), 38)
		_text(body, heads[i][1], Vector2(x + gx[i] - 45, TOP + 38), 90, 18, UiStyle.font_sc, UiStyle.INK, HORIZONTAL_ALIGNMENT_CENTER)
	var rows := [["A physical hit", [true, true, false], "HP"], ["A magical hit", [false, true, false], "HP"],
		["Burn, Static, Conjunctions", [false, true, false], "HP"], ["Bleed", [false, false, false], "HP"], ["Course stacks", [false, false, true], "land"]]
	var y := TOP + 72.0
	for r in rows:
		_text(body, r[0], Vector2(x, y + (0.0 if String(r[0]).length() > 18 else 10.0)), 160, 18)
		_ink(Rect2(x + 160, y, W - 160, 48), func(c: Control):
			var from := 0.0
			for i in 3:
				var g: float = gx[i] - 160.0
				if r[1][i]:   # a gate that stops it: the arrow ends on it and goes on thinner, with what is left
					arrow(c, Vector2(from, 24), Vector2(g - 9, 24), 3.4 if from == 0.0 else 2.4, UiStyle.RED_D)
					bar(c, Rect2(g - 7, 4, 14, 40), UiStyle.BROWN)
					from = g + 9.0
				else:
					for d in 4:
						c.draw_line(Vector2(g, 4 + d * 11), Vector2(g, 9 + d * 11), Color(UiStyle.INK, 0.28), 1.4, true)
			arrow(c, Vector2(from, 24), Vector2(296, 24), 3.4 if from == 0.0 else 1.6, UiStyle.RED_D)
			word(c, r[2], Vector2(322, 30), 19))
		y += 58.0
	_rule(Vector2(x, y + 4), W)
	y += 18.0
	var k: int = Combat.RULES.armor_k
	_text(body, "What 4 Armor means", Vector2(x, y), W, 21, UiStyle.font_sc, UiStyle.RED_D)
	_ink(Rect2(x, y + 32, W, 40), func(c: Control):
		for i in 4 * k:
			bar(c, Rect2(i * 36.0 + (i / k) * 10.0, 2, 32, 32), UiStyle.BROWN))
	_say("%d plating: the first %d damage each round is soaked, and it is all back the next round. Spread over three rounds, 36 damage does nothing. In one round, 24 gets through. Toxin on the foe wears its Armor by 1 per stack." % [4 * k, 4 * k], Vector2(x, y + 78), W, 18)

func _hit(x: float) -> void:
	var prep := func(upto: int): return func(s: Dictionary):
		var h: Dictionary = s.heroes[s.heroes.size() - 1]
		h.st.might = 3 if upto >= 1 else 0
		h.elements.frost = 2 if upto >= 2 else 0
		s.enemies[0].st.vulnerable = 1 if upto >= 3 else 0
	var rows := [["A hit for 10", "", "s_might"], ["3 Might", "+3", "s_might"], ["2 Weaken on you", "−2", "e_frost"], ["It is Vulnerable", "+50%", "s_vulnerable"],
		["It resists physical", "−30%", "s_armor"], ["4 Block", "−4", "s_block"], ["1 Armor", "−3", "s_armor"]]
	_say("Counted in this order, top to bottom.", Vector2(x, TOP - 2), W, 18)
	var y := TOP + 34.0
	for i in rows.size():
		var o := {"hp": 200, "prep": prep.call(i), "resist": {"physical": "resist"} if i >= 4 else {}, "block": 4 if i >= 5 else 0, "armor": 1 if i >= 6 else 0}
		var n: int = TipSums.run(o, [{"hit": 10}]).steps[0].lost
		_icon(rows[i][2], Vector2(x, y + 6), 34)
		_text(body, rows[i][0], Vector2(x + 44, y + 9), 160, 18)
		_text(body, rows[i][1], Vector2(x + 200, y + 8), 54, 20, UiStyle.font_sc, UiStyle.RED_D if String(rows[i][1]).begins_with("+") else Color("3d5478"), HORIZONTAL_ALIGNMENT_RIGHT)
		_ink(Rect2(x + 268, y, 240, 46), func(c: Control):
			bar(c, Rect2(2, 6, n * 11.0, 32), UiStyle.RED)
			word(c, str(n), Vector2(n * 11.0 + 20, 31), 24, UiStyle.INK))
		y += 58.0
	_rule(Vector2(x, y + 2), W)
	_say("Might and Weaken are counted before the 50% and 30%, so they are raised and cut with the rest. A magical hit skips the physical resistance and Block.", Vector2(x, y + 14), W, 18)

func _small(x: float) -> void:
	_say("15 damage in one hit, or in three hits of 5.", Vector2(x, TOP - 2), W, 18)
	var on_me := func(st: String, n: int): return func(s: Dictionary): s.heroes[s.heroes.size() - 1].st[st] = n
	var cases := [["Nothing else", {}], ["You have 3 Might", {"prep": on_me.call("might", 3)}],
		["You carry 3 Weaken", {"prep": func(s: Dictionary): s.heroes[s.heroes.size() - 1].elements.frost = 3}],
		["It has 6 Block", {"block": 6}], ["It has 2 Armor", {"armor": 2}]]
	var y := TOP + 34.0
	for cs in cases:
		var o: Dictionary = cs[1].duplicate()
		o.hp = 200
		var one: int = TipSums.run(o, [{"hit": 15}]).foe.hp
		var three: int = TipSums.run(o, [{"hit": 5}, {"hit": 5}, {"hit": 5}]).foe.hp
		var got := [200 - one, 200 - three]
		_text(body, cs[0], Vector2(x, y + 20), 170, 18)
		_ink(Rect2(x + 180, y, 330, 78), func(c: Control):
			for i in 2:
				var n: int = got[i]
				if i == 0:
					bar(c, Rect2(2, 4, n * 10.0, 28), UiStyle.RED)
				else:
					for j in 3:
						bar(c, Rect2(2 + j * n * 10.0 / 3.0, 40, n * 10.0 / 3.0 - 3.0, 28), UiStyle.GOLD_D)
				word(c, str(n), Vector2(n * 10.0 + 18, 26 + i * 36), 21))
		y += 88.0
	_rule(Vector2(x, y + 4), W)
	_say("Might helps many small hits most. Weaken hurts them most: check a hero for Frost before you play a flurry.", Vector2(x, y + 16), W, 18)

# ------------------------------------------------------------------ Courses
func _alone(x: float, half: int) -> void:
	var left := TipSums.alone("frost", 4, 5)
	var from := func(n: int): return left.map(func(v): return maxi(0, n - int(v)))
	var k: int = Combat.RULES.armor_k
	var es := [["fire", "Burn", "Damage as its turn opens. Goes past Block. Armor soaks it.", "Burn damage", TipSums.alone("fire", 4, 5), true],
		["frost", "Weaken", "Takes 1 off each of its hits, for each stack.", "Its hit of 8 does", from.call(8), false],
		["lightning", "Static", "Damage each time it acts. A hero is hurt at every card played.", "Damage per action", TipSums.alone("lightning", 4, 5), false],
		["water", "Soak", "Takes 1 off its Burn for each stack. Alone it does nothing else.", "Burn put out", TipSums.alone("water", 4, 5), false],
		["toxin", "Toxin", "Wears its Armor by 1 a stack, and cuts healing by 1 a stack.", "4 Armor soaks", left.map(func(v): return maxi(0, 4 - int(v)) * k), false],
		["void", "Erode", "Cuts Block and Ward it gains by 1 a stack.", "8 Block becomes", from.call(8), false]]
	var y := TOP + 2.0
	for i in range(half * 3, half * 3 + 3):
		var r: Array = es[i]
		_icon("e_" + r[0], Vector2(x, y), 58)
		_text(body, "%s: %s" % [String(r[0]).capitalize(), r[1]], Vector2(x + 72, y - 4), W - 72, 23, UiStyle.font_sc, FightSheets.course_ink(r[0]))
		_say(r[2], Vector2(x + 72, y + 26), W - 72, 18)
		_text(body, "Lay 4 once.\n%s:" % r[3], Vector2(x, y + 104), 150, 18, UiStyle.font_it, NOTE_C)
		var vals: Array = r[4]
		var top_v: int = maxi(1, vals.max())
		var col: Color = Data.ELEMENT_COLOR[r[0]]
		_ink(Rect2(x + 150, y + 76, 356, 112), func(c: Control):
			for j in 5:
				var h: float = 58.0 * int(vals[j]) / top_v
				bar(c, Rect2(8 + j * 56, 88 - h, 40, h), col)
				word(c, str(vals[j]), Vector2(28 + j * 56, 82 - h), 20)
				word(c, ["I", "II", "III", "IV", "V"][j], Vector2(28 + j * 56, 107), 15, NOTE_C)
			pen(c, Vector2(0, 89), Vector2(284, 89), 1.6)
			if r[5]:
				word(c, "%d in all" % vals.reduce(func(a, b): return a + b, 0), Vector2(324, 62), 19, UiStyle.RED_D))
		y += 212.0

func _land(x: float) -> void:
	_say("You lay 4 Fire. How many reach the foe:", Vector2(x, TOP - 2), W, 18)
	var rows := [["An ordinary foe", {}], ["A foe weak to Fire", {"resist": {"fire": "weak"}}], ["A foe that resists Fire", {"resist": {"fire": "resist"}}],
		["A foe immune to Fire", {"resist": {"fire": "immune"}}], ["A foe with 3 Ward", {"ward": 3}],
		["Your hero has 2 Focus", {"prep": func(s: Dictionary): s.heroes[0].st.focus = 2}]]
	var y := TOP + 38.0
	for r in rows:
		var n: int = TipSums.run(r[1], [{"lay": ["fire", 4, "stable"]}]).steps[0].on.fire
		_text(body, r[0], Vector2(x, y + 10), 200, 18)
		_stacks("fire", maxi(n, 4), Vector2(x + 206, y + 8), 30, false, 8, true)
		_stacks("fire", n, Vector2(x + 206, y + 8), 30)
		_text(body, str(n), Vector2(x + W - 50, y + 4), 50, 28, UiStyle.font_sc, UiStyle.RED_D, HORIZONTAL_ALIGNMENT_RIGHT)
		_rule(Vector2(x, y + 56), W)
		y += 68.0
	_say("Resisting rounds down, so 1 stack on a foe that resists it is lost whole. Weak rounds up. Ward is used up as it works. Focus is spent on the next course laid.", Vector2(x, y + 6), W, 18)

func _stay(x: float) -> void:
	var y := TOP - 2.0
	y += _say("A course falls by 1 as each round ends, but not in the round it was laid. Laying more of it keeps it whole that round.", Vector2(x, y), W, 18) + 14
	for row in [["3 Stable Fire", "stable"], ["3 Volatile Fire", "volatile"]]:
		var steps := [{"lay": ["fire", 3, row[1]]}, {"round": true}, {"round": true}, {"round": true}]
		var r := TipSums.run({"hp": 300}, steps)
		_text(body, row[0], Vector2(x, y), W, 21, UiStyle.font_sc, UiStyle.RED_D if row[1] == "volatile" else UiStyle.INK)
		for i in 4:
			var cx := x + i * 128.0
			var n: int = r.steps[i].on.fire
			_ink(Rect2(cx, y + 34, 118, 92), func(c: Control):
				c.draw_rect(Rect2(1, 1, 112, 88), Color("d9c79c", 0.5))
				for q in [[Vector2(0, 0), Vector2(114, 0)], [Vector2(114, 0), Vector2(114, 90)], [Vector2(114, 90), Vector2(0, 90)], [Vector2(0, 90), Vector2(0, 0)]]:
					pen(c, q[0], q[1], 1.4))
			_text(body, "Round %d" % (i + 1), Vector2(cx, y + 38), 114, 17, UiStyle.font_it, NOTE_C, HORIZONTAL_ALIGNMENT_CENTER)
			_stacks("fire", n, Vector2(cx + 57 - (n * 33 - 3) / 2.0, y + 72), 30, not r.steps[i].live.is_empty())
		y += 142.0
	y += _say("%s means live. While it glows, the next different course to land sets it off. When the round ends the glow is gone, and it is Stable like any other: it still burns, but it will not go off unless a new Volatile course meets it." % _v(), Vector2(x, y), W, 18) + 16
	_rule(Vector2(x, y), W)
	_say("So a Volatile card and its partner belong in the [b]same round[/b]. Stable stacks can be laid rounds ahead.", Vector2(x, y + 12), W, 19)

# ------------------------------------------------------------------ Conjunctions
static func key_of(a: String, b: String) -> String:
	return Combat.reaction_key(a, b)

func _meet(x: float) -> void:
	_say("One has to be %s. Stable can wait for rounds; Volatile cannot." % _v(), Vector2(x, TOP - 2), W, 18)
	var rows := [["Stable, then Stable", [["toxin", 4, "stable"], ["fire", 2, "stable"]], "Both sit there and wait."],
		["Stable, then Volatile", [["toxin", 4, "stable"], ["fire", 2, "volatile"]], "It goes off as the second lands."],
		["Volatile, then Stable", [["fire", 2, "volatile"], ["toxin", 4, "stable"]], "The same power, either way round."],
		["Volatile, and Stable a round later", [["fire", 2, "volatile"], [], ["toxin", 4, "stable"]], "It settled when the round ended."],
		["Volatile onto two others", [["toxin", 2, "stable"], ["water", 2, "stable"], ["fire", 2, "volatile"]], "Each pair goes off, at full power."]]
	var y := TOP + 32.0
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
		_text(body, r[0], Vector2(x, y), 330, 20, UiStyle.font_sc, UiStyle.INK)
		var cx := x + 2.0
		for i in steps.size():
			if steps[i].has("lay"):
				var l: Array = steps[i].lay
				_stacks(l[0], l[1], Vector2(cx, y + 32), 26, l[2] == "volatile", 4)
				cx += int(l[1]) * 29.0 + 4.0
				if i < steps.size() - 1:
					var at := cx
					_ink(Rect2(at, y + 32, 30, 26), func(c: Control): arrow(c, Vector2(0, 13), Vector2(24, 13), 1.8))
					cx += 34.0
			else:
				_text(body, "round\nends", Vector2(cx - 4, y + 22), 50, 15, UiStyle.font_it, NOTE_C, HORIZONTAL_ALIGNMENT_CENTER)
				cx += 50.0
				var at2 := cx
				_ink(Rect2(at2, y + 32, 30, 26), func(c: Control): arrow(c, Vector2(0, 13), Vector2(24, 13), 1.8))
				cx += 34.0
		_text(body, " and ".join(words) if not words.is_empty() else "Nothing", Vector2(x + 316, y + 2), W - 316, 20, UiStyle.font_sc, UiStyle.RED_D if not words.is_empty() else NOTE_C, HORIZONTAL_ALIGNMENT_RIGHT)
		_text(body, "%d damage" % hurt, Vector2(x + 316, y + 28), W - 316, 21, UiStyle.font_sc, UiStyle.RED_D if hurt > 0 else NOTE_C, HORIZONTAL_ALIGNMENT_RIGHT)
		_text(body, r[2], Vector2(x, y + 66), W, 17, UiStyle.font_it, NOTE_C)
		_rule(Vector2(x, y + 96), W)
		y += 109.0
	_say("A course never goes off with itself.", Vector2(x, y - 4), W, 18)

func _power(x: float) -> void:
	var cap: int = Combat.MAX_REACTION_POWER
	var y := TOP - 2.0
	y += _say("[b]Power[/b] = the %s stacks + the other course, up to twice as many. %d at most. What each Conjunction does is counted from its power." % [_v(), cap], Vector2(x, y), W, 18) + 10
	for r in [[1, 8, ""], [4, 2, ""], [4, 8, ""]]:
		var v: int = r[0]
		var o: int = r[1]
		var used: int = mini(o, v * 2)
		var hurt: int = TipSums.run({"hp": 300, "on": {"toxin": o}}, [{"lay": ["fire", v, "volatile"]}]).steps[0].lost
		_stacks("fire", v, Vector2(x, y + 8), 27, true, 4)
		_text(body, "+", Vector2(x + 122, y + 4), 20, 24, UiStyle.font_sc)
		_stacks("toxin", used, Vector2(x + 146, y + 8), 27, false, 8)
		for i in range(used, o):
			_icon("e_toxin", Vector2(x + 146 + i * 30.0, y + 8), 27).modulate.a = 0.28
		_text(body, "%d + %d = power %d" % [v, used, mini(cap, v + used)], Vector2(x, y + 44), 220, 20, UiStyle.font_sc, UiStyle.INK)
		_text(body, "Combust: %d damage" % hurt, Vector2(x + 220, y + 44), W - 220, 20, UiStyle.font_sc, UiStyle.RED_D, HORIZONTAL_ALIGNMENT_RIGHT)
		_rule(Vector2(x, y + 76), W)
		y += 88.0
	y += _say("The faint ones were left over and stay on the foe. [b]More Volatile stacks[/b] is what makes it large.", Vector2(x, y - 2), W, 18) + 10
	_text(body, "What the foe is made of", Vector2(x, y), W, 21, UiStyle.font_sc, UiStyle.RED_D)
	y += 32.0
	for r in [["Weak to Fire", "weak"], ["Ordinary", ""], ["Resists Fire", "resist"]]:
		var o := {"hp": 300, "on": {"toxin": 8}}
		if r[1] != "":
			o.resist = {"fire": r[1]}
		var n: int = TipSums.run(o, [{"lay": ["fire", 4, "volatile"]}]).steps[0].lost
		_text(body, r[0], Vector2(x, y + 4), 130, 18)
		_ink(Rect2(x + 136, y, W - 136, 34), func(c: Control):
			bar(c, Rect2(2, 3, n * 6.0, 26), UiStyle.RED)
			word(c, str(n), Vector2(n * 6.0 + 20, 24), 21))
		y += 38.0
	_say("4 Volatile Fire on 8 Toxin. The resistance bites twice: on the stacks as they land, then on the power.", Vector2(x, y + 4), W, 18)

func _wheel(x: float) -> void:
	_say("Press two courses to see what they make. [color=#7d2417]Solid lines[/color] do damage at once. Broken lines hinder.", Vector2(x, TOP - 2), W, 18)
	var mid := Vector2(x + W / 2.0, TOP + 332)
	var rad := 208.0
	var at := {}
	for i in 6:
		at[Data.ELEMENTS[i]] = mid + Vector2(0, -rad).rotated(TAU * i / 6.0)
	_ink(Rect2(Vector2.ZERO, Stage.SIZE), func(c: Control):
		for key in CONJ:
			var p: PackedStringArray = String(key).split("+")
			var a: Vector2 = at[p[0]]
			var b: Vector2 = at[p[1]]
			var d := (b - a).normalized()
			a += d * 48.0
			b -= d * 48.0
			var on: bool = key == key_of(pick[0], pick[1])
			var hurts: bool = CONJ[key][1] > 0
			var col := UiStyle.RED_D if on else Color(UiStyle.INK, 0.75 if hurts else 0.45)
			if hurts:
				pen(c, a, b, 5.0 if on else 1.9, col)
			else:
				c.draw_dashed_line(a, b, col, 5.0 if on else 1.5, 9.0, true, true))
	for e in at:
		var on: bool = pick.has(e)
		var b := Button.new()
		b.flat = true
		b.size = Vector2(88, 88)
		b.position = at[e] - Vector2(44, 44)
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		b.set_meta("course", e)
		for st in ["normal", "hover", "pressed", "focus", "hover_pressed"]:
			b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
		b.draw.connect(func():
			b.draw_circle(Vector2(44, 44), 41, Color("ddcca2"), true, -1.0, true)
			b.draw_arc(Vector2(44, 44), 41, 0, TAU, 48, UiStyle.RED_D if on else UiStyle.INK, 4.0 if on else 1.8, true))
		body.add_child(b)
		b.add_child(UiStyle.icon_rect("e_" + e, Vector2(16, 10), 56))
		_text(b, String(e).capitalize(), Vector2(-20, 88 if at[e].y > mid.y else -25), 128, 18, UiStyle.font_sc, FightSheets.course_ink(e), HORIZONTAL_ALIGNMENT_CENTER)
		b.pressed.connect(func():
			if not pick.has(e):
				pick = [pick[1], e]
				Sfx.play("ui.press")
				refresh())

func _pair(x: float) -> void:
	var key := key_of(pick[0], pick[1])
	var info: Array = CONJ[key]
	var name := String(Data.REACTIONS[key].name)
	_icon("e_" + pick[0], Vector2(x, TOP - 58), 42)
	_icon("e_" + pick[1], Vector2(x + 44, TOP - 58), 42)
	_text(body, name, Vector2(x + 100, 116), W - 100, 29, UiStyle.font_bl, UiStyle.RED_D)
	var y := TOP + 4.0
	y += _say(info[0], Vector2(x, y), W, 20) + 14
	var hero: String = {"void+water": "On a hero: 3 stress per power, 20 at most.", "frost+lightning": "On a hero: all their cards play last, for 2 rounds.",
		"frost+void": "On a hero: 2 damage per power, past Block.", "frost+water": "On a hero: they lose their next turn, unless a physical hit breaks the ice first.",
		"toxin+void": "On a hero: no healing for 2 rounds.", "lightning+toxin": "On a hero: the same, for their next card."}.get(key, "On a hero: the same.")
	y += _say("[i]%s[/i]" % hero, Vector2(x, y), W, 18) + 16
	_rule(Vector2(x, y), W)
	y += 14.0
	if info[1] > 0:
		_text(body, "Power, times %d, is the damage" % info[1], Vector2(x, y), W, 21, UiStyle.font_sc, UiStyle.RED_D)
		y += 36.0
		for r in [[1, 2], [2, 4], [3, 6], [4, 8]]:
			var got := TipSums.run({"hp": 300, "on": {pick[1]: r[1]}}, [{"lay": [pick[0], r[0], "volatile"]}])
			var n: int = got.steps[0].lost
			_stacks(pick[0], r[0], Vector2(x, y + 6), 21, true, 4)
			_stacks(pick[1], r[1], Vector2(x + 106, y + 6), 21, false, 8)
			_ink(Rect2(x + 304, y, 206, 36), func(c: Control):
				bar(c, Rect2(2, 4, n * 2.6, 26), Data.ELEMENT_COLOR[pick[0]])
				word(c, "%d × %d = %d" % [got.power[0][1], info[1], n], Vector2(n * 2.6 + 12, 25), 20, UiStyle.INK, HORIZONTAL_ALIGNMENT_LEFT))
			y += 44.0
	else:
		var grows: bool = key in ["frost+water", "fire+void", "frost+toxin"]
		_text(body, "Power raises it" if grows else "Power does not change it", Vector2(x, y), W, 21, UiStyle.font_sc, UiStyle.RED_D)
		y += 34.0
		if grows:
			for r in [[1, 2], [2, 4], [4, 8]]:
				var p := TipSums.power(r[0], r[1])
				_stacks(pick[0], r[0], Vector2(x, y + 6), 21, true, 4)
				_stacks(pick[1], r[1], Vector2(x + 106, y + 6), 21, false, 8)
				_text(body, {"frost+water": "+%d on that hit" % (p * 2), "fire+void": "+%d Burn" % p, "frost+toxin": "−%d max HP" % p}[key], Vector2(x + 310, y + 3), W - 310, 21, UiStyle.font_sc, UiStyle.RED_D, HORIZONTAL_ALIGNMENT_RIGHT)
				y += 44.0
		else:
			y += _say("1 Volatile stack does as much as 6. Use a small one here and keep the big ones for a Conjunction that hurts.", Vector2(x, y), W, 18) + 8
	y += 12.0
	_rule(Vector2(x, y), W)
	_say("%s glow. Either course may be the Volatile one. %s" % [_v("Volatile stacks"), "Armor soaks the damage; Block does not." if info[1] > 0 else "A foe with Tenacity turns this away." if key in ["frost+water", "void+water"] else ""], Vector2(x, y + 12), W, 18)

func _list(x: float, half: int) -> void:
	var keys := CONJ.keys().filter(func(k): return (CONJ[k][1] > 0) == (half == 0))
	var y := TOP + 2.0
	var step := 628.0 / keys.size()
	for key in keys:
		var p := String(key).split("+")
		_icon("e_" + p[0], Vector2(x, y), 34)
		_icon("e_" + p[1], Vector2(x + 36, y), 34)
		_text(body, String(Data.REACTIONS[key].name), Vector2(x + 84, y - 4), W - 84, 20, UiStyle.font_sc, UiStyle.RED_D)
		_say(CONJ[key][0], Vector2(x + 84, y + 21), W - 84, 17)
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
	var o := {"hp": 60, "party": TURN_PARTY, "attuned": "fire"}
	var weak := o.merged({"resist": {"fire": "resist"}})
	var plate := {"hp": 60, "party": ["bulwark", "elementalist"], "attuned": "fire", "armor": 4}
	var flask := {"card": "al_plague_flask", "hero": "alchemist"}
	var lime := {"card": "al_quicklime", "hero": "alchemist"}
	var eight := {"hp": 90, "party": ["elementalist", "bulwark", "alchemist", "hexweaver"], "attuned": "fire", "armor": 3}
	return [
		["Eight cards, badly placed", _worked.bind(eight, [palm, lime, rime, mace, salt, mace, flask, rot], "Both Volatile cards come first. They are spent on 1 Frost, and the Water and Toxin after them pile up with nothing to set them off."),
			"The same eight, reordered", _worked.bind(eight, [rot, salt, rime, palm, flask, mace, mace, lime], "Stable courses first. The first Volatile card sets off all three, breaks the Armor and leaves the foe Vulnerable for the maces. The second waits for the Toxin.")],
		["All Stable", _worked.bind(o, [rot, salt, pitch, pitch], "Four cards, three courses, and nothing meets. The stacks are still there, waiting for a Volatile card."),
			"One Volatile card", _worked.bind(o, [rot, salt, pitch, palm], "Only the last card changed. Its 3 Volatile Fire meets the Water and the Toxin, and both go off.")],
		["Volatile first", _worked.bind(o, [palm, brine, rot], "The live Fire goes off on the Water and is spent. When the Toxin lands there is nothing left to meet. Scald left the foe Vulnerable, so Rotting Word hits for 3."),
			"Volatile last", _worked.bind(o, [brine, rot, palm], "The same three cards. The Fire lands on both courses at once and goes off with each.")],
		["The foe resists Fire", _worked.bind(weak, [rot, rot, palm], "Only 1 of the 3 Fire lands. It uses 2 Toxin for power 3, and that is halved to 1. Bring another course to this foe."),
			"An ordinary foe", _worked.bind(o, [rot, rot, palm], "All 3 land, and use 6 of the 8 Toxin.")],
		["Hits, then the shock", _worked.bind(plate, [rime, mace, mace, palm], "The foe has 4 Armor, so it soaks 12. The hits are eaten before Thermal Shock breaks what is left."),
			"The shock, then hits", _worked.bind(plate, [rime, palm, mace, mace], "Break the plating early and every hit after it goes through.")]]

func _worked(x: float, o: Dictionary, steps: Array, why: String) -> void:
	var got := TipSums.run(o, steps)
	var n := steps.size()
	var many := n > 4   # two rows, each card with less under it
	var k := 0.5 if many else 0.62
	var cw := UiCard.W * k
	var per := 4 if many else n
	var gap: float = minf(24.0, (W - per * cw) / maxf(1.0, per - 1)) if not many else (W - per * cw) / (per - 1)
	var x0 := x + (W - per * cw - (per - 1) * gap) / 2.0
	var y := TOP + 2.0
	var tall := UiCard.H * k + (92.0 if many else 158.0)
	for i in n:
		var cx := x0 + (i % per) * (cw + gap)
		var cy := y + (i / per) * tall
		var cv := UiCard.new()
		cv.setup(host, -1, -1, String(steps[i].card))
		cv.scale = Vector2(k, k)
		cv.position = Vector2(cx, cy)
		cv.base_y = cy
		cv.reward_cb = func(): pass
		cv.set_meta("walk_skip", true)
		body.add_child(cv)
		FightSheets._beside(self, cv)
		var st: Dictionary = got.steps[i]
		var ty := cy + UiCard.H * k + (2.0 if many else 10.0)
		_text(body, str(int(st.lost)), Vector2(cx, ty), cw, 28 if many else 34, UiStyle.font_sc, UiStyle.RED_D if int(st.lost) > 0 else NOTE_C, HORIZONTAL_ALIGNMENT_CENTER)
		var said: String = (", " if many else " and ").join(st.words)
		if said == "" and int(st.stopped) > 0:
			said = "%d soaked" % int(st.stopped)
		_text(body, said, Vector2(cx - 18, ty + (32 if many else 40)), cw + 36, 15 if many else 17, UiStyle.font_it, UiStyle.INK, HORIZONTAL_ALIGNMENT_CENTER)
		if many:
			continue
		# what lies on the foe after it
		var held := []
		for e in Data.ELEMENTS:
			if int(st.on[e]) > 0:
				held.append(e)
		var hx := cx + cw / 2.0 - held.size() * 18.0 + 3.0
		for e in held:
			var at := Vector2(hx, ty + 90)
			_stacks(e, 1, at, 30, st.live.has(e))
			_text(body, str(int(st.on[e])), at + Vector2(0, 28), 30, 17, UiStyle.font_sc, UiStyle.INK, HORIZONTAL_ALIGNMENT_CENTER)
			hx += 36.0
	y += tall * (2 if many else 1)
	if not many:
		_text(body, "Above: the damage of each card, and what lies on the foe after it.", Vector2(x, y), W, 16, UiStyle.font_it, NOTE_C, HORIZONTAL_ALIGNMENT_CENTER)
		y += 34.0
	var hp := float(o.hp)
	var total: int = int(hp) - int(got.foe.hp)
	_ink(Rect2(x, y, W, 74), func(c: Control):
		var wide := W - 4.0
		var px := 2.0
		for i in n:
			var w: float = wide * int(got.steps[i].lost) / hp
			if w > 0.0:
				bar(c, Rect2(px, 6, w, 32), UiStyle.RED if i % 2 == 0 else UiStyle.GOLD_D)
				px += w
		c.draw_rect(Rect2(px, 6, wide - px, 32), Color("8d2a1d", 0.16))
		for q in [[Vector2(2, 6), Vector2(wide, 6)], [Vector2(2, 38), Vector2(wide, 38)], [Vector2(wide, 6), Vector2(wide, 38)], [Vector2(2, 6), Vector2(2, 38)]]:
			pen(c, q[0], q[1], 1.6)
		word(c, "%d damage" % total, Vector2(2, 68), 26, UiStyle.RED_D, HORIZONTAL_ALIGNMENT_LEFT)
		word(c, "to a foe with %d HP%s" % [int(hp), " and %d Armor" % int(o.armor) if int(o.get("armor", 0)) > 0 else ""], Vector2(wide, 66), 18, NOTE_C, HORIZONTAL_ALIGNMENT_RIGHT, UiStyle.font_it))
	y += 84.0
	if not many and not got.power.is_empty():
		y += _say("  ·  ".join(got.power.map(func(p): return "%s: power %d × %d = %s" % [p[0], p[1], _per(p[0]), _b(int(p[1]) * _per(p[0]))])), Vector2(x, y), W, 19) + 8
	_say(why, Vector2(x, y), W, 19)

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
			seen["%s:%d" % [e, 1 if String(fx.get("attr", "")) == "volatile" else 0]] = [e, 1 if String(fx.get("attr", "")) == "volatile" else 0]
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
	_say("Cards in each deck that lay a course on a foe. %s ones glow." % _v(), Vector2(x, TOP - 2), W, 18)
	var decks := _decks()
	var y := TOP + 38.0
	var step: float = minf(148.0, 590.0 / decks.size())
	for d in decks:
		var ov := "res://assets/art/ui/portraits/%s_oval.png" % d[0]
		if ResourceLoader.exists(ov):
			var tr := TextureRect.new()
			tr.texture = load(ov)
			tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			tr.position = Vector2(x, y)
			tr.size = Vector2(88, 106)
			tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
			body.add_child(tr)
		_text(body, d[1], Vector2(x + 104, y), W - 104, 21, UiStyle.font_sc, UiStyle.RED_D)
		var got := lays(d[2])
		var cx := x + 106.0
		if got.is_empty():
			_say("Lays none." if d[0] != "vessel" else "Holds courses rather than laying them. Its cards give back what it holds.", Vector2(cx, y + 34), W - 106, 18)
		for e in Data.ELEMENTS + ["any"]:
			for v in 2:
				if not got.has(e) or int(got[e][v]) == 0:
					continue
				if e == "any":
					var l := _text(body, "any course%s" % (", Volatile" if v else ""), Vector2(cx, y + 34), 96, 17, UiStyle.font_it, VOL if v else UiStyle.INK, HORIZONTAL_ALIGNMENT_CENTER)
					_text(body, "×%d" % int(got[e][v]), Vector2(cx, y + 34 + l.size.y), 96, 19, UiStyle.font_sc, UiStyle.INK, HORIZONTAL_ALIGNMENT_CENTER)
					cx += 104.0
				else:
					_stacks(e, 1, Vector2(cx + 6, y + 36), 38, v == 1)
					_text(body, "×%d" % int(got[e][v]), Vector2(cx, y + 78), 50, 19, UiStyle.font_sc, UiStyle.INK, HORIZONTAL_ALIGNMENT_CENTER)
					cx += 56.0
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
	var y := TOP - 2.0
	if can.is_empty():
		_say("None yet. The company has no Volatile card with a second course to meet." if vo.is_empty() else "None yet. Its Volatile courses have no second course to meet.", Vector2(x, y), W, 18)
	else:
		_say("%d of the %d, with the decks as they are now. Press one to read it." % [can.size(), CONJ.size()], Vector2(x, y), W, 18)
	y += 40.0
	var i := 0
	for key in CONJ:
		var p := String(key).split("+")
		var on: bool = can.has(key)
		var b := Button.new()
		b.flat = true
		b.size = Vector2(162, 112)
		b.position = Vector2(x + (i % 3) * 172.0, y + (i / 3) * 118.0)
		for s in ["normal", "hover", "pressed", "focus", "hover_pressed"]:
			b.add_theme_stylebox_override(s, StyleBoxEmpty.new())
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		body.add_child(b)
		b.draw.connect(func():
			if on:
				b.draw_rect(Rect2(2, 2, 158, 106), Color("d9b46a", 0.38))
			for q in [[Vector2(1, 1), Vector2(161, 1)], [Vector2(161, 1), Vector2(161, 109)], [Vector2(161, 109), Vector2(1, 109)], [Vector2(1, 109), Vector2(1, 1)]]:
				pen(b, q[0], q[1], 1.8 if on else 1.0, UiStyle.INK if on else Color(UiStyle.INK, 0.35)))
		b.add_child(UiStyle.icon_rect("e_" + p[0], Vector2(34, 10), 44))
		b.add_child(UiStyle.icon_rect("e_" + p[1], Vector2(84, 10), 44))
		_text(b, String(Data.REACTIONS[key].name), Vector2(2, 58), 158, 18, UiStyle.font_sc, UiStyle.RED_D if on else UiStyle.INK, HORIZONTAL_ALIGNMENT_CENTER)
		_text(b, "%d a power" % int(CONJ[key][1]) if int(CONJ[key][1]) > 0 else "hinders", Vector2(2, 82), 158, 16, UiStyle.font_it, NOTE_C, HORIZONTAL_ALIGNMENT_CENTER)
		if not on:
			b.modulate.a = 0.42
		b.pressed.connect(func():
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
	var chained := func(o: Dictionary) -> int:
		var r := TipSums.run(o, [{"lay": ["lightning", 2, "volatile"]}])
		return r.s.enemies.reduce(func(a, e): return a + int(e.max_hp) - int(e.hp), 0)
	var bare := {"hp": 300, "foes": 3, "prep": func(s: Dictionary): s.enemies[0].elements.water = 4}
	var sum5 := func(a: Array) -> int: return a.reduce(func(p, q): return p + q, 0)
	var hollow := TipSums.run({"hp": 300, "on": {"fire": 4}, "prep": func(s: Dictionary): s.enemies[0].hollow = true}, [{"round": true}, {"round": true}, {"round": true}, {"round": true}, {"round": true}])
	var rows := [
		["s_focus", "e_fire", "Focus, then a Volatile course", "2 Focus turns 2 Volatile Fire into 4. On 8 Toxin:", lost.call(tox, [v2]), lost.call(tox.merged({"prep": func(s: Dictionary): s.heroes[0].st.focus = 2}), [v2])],
		["s_freeze", "s_might", "Freeze, then a physical hit", "The first one shatters the ice. A hit for 6, after 2 Volatile Frost on 4 Water:", lost.call({"hp": 300}, [hit]), lost.call({"hp": 300, "on": {"water": 4}}, [{"lay": ["frost", 2, "volatile"]}, hit], 1)],
		["e_frost", "s_might", "Thermal Shock, then hits", "Three hits for 6 on a foe with 4 Armor:", lost.call(plate, [hit, hit, hit]), lost.call(plate.merged({"on": {"frost": 2}}), [{"lay": ["fire", 1, "volatile"]}, hit, hit, hit], 1)],
		["e_toxin", "s_might", "Toxin, then hits", "The same three hits, with 3 Toxin on it first:", lost.call(plate, [hit, hit, hit]), lost.call(plate.merged({"on": {"toxin": 3}}), [hit, hit, hit])],
		["s_vulnerable", "s_might", "Vulnerable, then hits", "Hits do half again more. Conjunctions and Burn do not. Three hits for 6:", lost.call({"hp": 300}, [hit, hit, hit]), lost.call({"hp": 300, "prep": func(s: Dictionary): s.enemies[0].st.vulnerable = 1}, [hit, hit, hit])],
		["e_water", "e_lightning", "Soak them all, then Electrocute", "2 Volatile Lightning, with Water on one foe or on all three. Damage to the line:", chained.call(bare), chained.call(chain)],
		["e_void", "e_fire", "Hollow Flame, then more Fire", "Burn on a Hollow foe never fades. 4 Fire over five rounds:", sum5.call(TipSums.alone("fire", 4, 5)), sum5.call(hollow.steps.map(func(q): return int(q.lost)))],
		["e_water", "e_fire", "Water on your own Burn", "Soak puts out a hero's Burn. 5 Burn with 4 Soak, that round:", 5, _burnt()]]
	var y := TOP + 4.0
	for i in range(half * 4, half * 4 + 4):
		var r: Array = rows[i]
		_icon(r[0], Vector2(x, y + 2), 46)
		_ink(Rect2(x + 48, y + 14, 28, 24), func(c: Control): arrow(c, Vector2(0, 12), Vector2(26, 12), 2.0))
		_icon(r[1], Vector2(x + 78, y + 2), 46)
		_text(body, r[2], Vector2(x + 138, y - 3), W - 138, 21, UiStyle.font_sc, UiStyle.RED_D)
		_say(r[3], Vector2(x + 138, y + 24), W - 138, 18)
		var big: float = maxf(1.0, maxf(r[4], r[5]))
		_ink(Rect2(x + 138, y + 74, W - 138, 66), func(c: Control):
			for j in 2:
				var n: int = r[4 + j]
				var w: float = 270.0 * n / big
				bar(c, Rect2(2, 2 + j * 31, w, 25), UiStyle.GOLD_D if j == 0 else UiStyle.RED)
				word(c, "%d %s" % [n, "without" if j == 0 else "with"], Vector2(w + 12, 22 + j * 31), 19, UiStyle.INK, HORIZONTAL_ALIGNMENT_LEFT))
		y += 158.0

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
		b.size = Vector2(34, 40)
		b.position = at + Vector2(0 if d < 0 else 70, 0)
		b.disabled = n + d < lo or n + d > hi
		b.add_theme_font_override("font", UiStyle.font_sc)
		b.add_theme_font_size_override("font_size", 30)
		for st in ["normal", "hover", "pressed", "focus", "hover_pressed", "disabled"]:
			b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
		b.add_theme_color_override("font_color", UiStyle.RED_D)
		b.add_theme_color_override("font_hover_color", UiStyle.RED)
		b.add_theme_color_override("font_pressed_color", UiStyle.INK)
		b.add_theme_color_override("font_disabled_color", Color(UiStyle.INK, 0.2))
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		body.add_child(b)
		b.pressed.connect(func():
			set_n.call(n + d)
			Sfx.play("ui.press")
			refresh())
	_text(body, str(n), at + Vector2(34, 4), 36, 25, UiStyle.font_sc, UiStyle.INK, HORIZONTAL_ALIGNMENT_CENTER)

func _choose(at: Vector2, opts: Array, now, set_v: Callable) -> void:
	Ink.choice_row(body, at, opts, now, func(v):
		set_v.call(v)
		Sfx.play("ui.press")
		refresh(), 20)

func _try(x: float) -> void:
	var y := TOP - 2.0
	_text(body, "Already on the foe, Stable", Vector2(x, y), W, 21, UiStyle.font_sc, UiStyle.RED_D)
	y += 36.0
	for i in 6:
		var e: String = Data.ELEMENTS[i]
		var at := Vector2(x + (i % 3) * 172.0, y + (i / 3) * 60.0)
		_icon("e_" + e, at, 46, e.capitalize()).modulate.a = 1.0 if int(tried.on.get(e, 0)) > 0 else 0.45
		_step(at + Vector2(50, 2), int(tried.on.get(e, 0)), 0, 12, func(n): tried.on[e] = n)
	y += 134.0
	_rule(Vector2(x, y), W)
	y += 12.0
	_text(body, "You lay", Vector2(x, y), W, 21, UiStyle.font_sc, UiStyle.RED_D)
	y += 36.0
	for i in 6:
		var e: String = Data.ELEMENTS[i]
		var on: bool = tried.e == e
		var b := Button.new()
		b.flat = true
		b.size = Vector2(58, 58)
		b.position = Vector2(x + i * 64.0, y)
		b.tooltip_text = e.capitalize()
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		for st in ["normal", "hover", "pressed", "focus", "hover_pressed"]:
			b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
		body.add_child(b)
		b.draw.connect(func():
			if on:
				b.draw_arc(Vector2(29, 29), 27, 0, TAU, 40, UiStyle.RED_D, 3.0, true))
		var ic := UiStyle.icon_rect("e_" + e, Vector2(7, 7), 44)
		ic.modulate.a = 1.0 if on else 0.55
		b.add_child(ic)
		b.pressed.connect(func():
			tried.e = e
			Sfx.play("ui.press")
			refresh())
	_step(Vector2(x + 398, y + 8), int(tried.n), 1, 12, func(n): tried.n = n)
	y += 70.0
	_choose(Vector2(x, y), [[true, "Volatile"], [false, "Stable"]], tried.vol, func(v): tried.vol = v)
	y += 48.0
	_rule(Vector2(x, y), W)
	y += 12.0
	_text(body, "The foe", Vector2(x, y), W, 21, UiStyle.font_sc, UiStyle.RED_D)
	y += 34.0
	_text(body, "To %s it is" % String(tried.e).capitalize(), Vector2(x, y + 6), 160, 18)
	_choose(Vector2(x + 156, y), [["", "ordinary"], ["weak", "weak"], ["resist", "resistant"], ["immune", "immune"]], tried.how, func(v): tried.how = v)
	y += 52.0
	_icon("s_armor", Vector2(x, y), 40)
	_text(body, "Armor", Vector2(x + 48, y + 8), 70, 19)
	_step(Vector2(x + 112, y), int(tried.armor), 0, 9, func(n): tried.armor = n)
	_icon("s_ward", Vector2(x + 262, y), 40)
	_text(body, "Ward", Vector2(x + 310, y + 8), 70, 19)
	_step(Vector2(x + 372, y), int(tried.ward), 0, 9, func(n): tried.ward = n)

func _tried(x: float) -> void:
	var on := {}
	for e in tried.on:
		if int(tried.on[e]) > 0:
			on[e] = int(tried.on[e])
	var o := {"hp": 200, "on": on, "armor": int(tried.armor), "ward": int(tried.ward)}
	if tried.how != "":
		o.resist = {tried.e: tried.how}
	var lay := [{"lay": [tried.e, int(tried.n), "volatile" if tried.vol else "stable"]}]
	var got := TipSums.run(o, lay)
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
			lines.append("It resists %s: half, rounded down. %s land." % [El, _b(n)])
		"weak":
			n = int(ceil(n * 1.5))
			lines.append("It is weak to %s: half again more. %s land." % [El, _b(n)])
	if int(tried.ward) > 0 and n > 0:
		var w: int = mini(n, int(tried.ward))
		n -= w
		lines.append("Ward stops %s. %s are left." % [_b(w), _b(n)])
	if n > 0 and st.words.is_empty():
		var other := on.keys().any(func(e): return e != tried.e)
		if tried.vol:
			lines.append("No other course is there. It stays %s until the round ends." % _v("live"))
		elif other:
			lines.append("The others are Stable and so is this. Nothing goes off.")
		else:
			lines.append("It lies there, Stable.")
	var met := Data.ELEMENTS.filter(func(e): return e != tried.e and on.has(e)) if tried.vol else []
	for i in mini(met.size(), got.power.size()):   # the powers are the fight's own, read from its Chronicle
		var e: String = met[i]
		var used: int = mini(n * 2, on[e])
		var raw: int = mini(Combat.MAX_REACTION_POWER, n + used)
		var t := "%s: %d + %d of its %d %s" % ["[b]%s[/b]" % got.power[i][0], n, used, on[e], _c(e)]
		t += " = power %d" % (n + used)
		if n + used > raw:
			t += ", held to %d" % raw
		if int(got.power[i][1]) != raw:
			t += (", halved to %d" if tried.how == "resist" else ", raised to %d") % int(got.power[i][1])
		var per := _per(got.power[i][0])
		t += ". %d × %d = %s damage." % [got.power[i][1], per, _b(int(got.power[i][1]) * per)] if per > 0 else ". %s" % CONJ[key_of(tried.e, e)][0]
		lines.append(t)
	if int(st.stopped) > 0:
		lines.append("Armor soaks %s." % _b(int(st.stopped)))
	if int(tried.armor) > 0 and int(on.get("toxin", 0)) > 0 and not got.power.is_empty():
		lines.append("The %s on it wears its Armor down, so less is soaked, or none." % _c("toxin"))
	var y := TOP + 2.0
	for i in lines.size():
		_ink(Rect2(x, y - 1, 32, 32), func(c: Control):
			c.draw_arc(Vector2(16, 16), 14, 0, TAU, 32, UiStyle.INK, 1.6, true)
			word(c, str(i + 1), Vector2(16, 22), 18))
		y += maxf(38.0, _say(lines[i], Vector2(x + 44, y + 2), W - 44, 19) + 12.0)
	y += 6.0
	_rule(Vector2(x, y), W)
	y += 12.0
	_text(body, "%d damage at once" % int(st.lost), Vector2(x, y), W, 34, UiStyle.font_sc, UiStyle.RED_D if int(st.lost) > 0 else NOTE_C)
	y += 50.0
	_ink(Rect2(x, y, W, 34), func(c: Control): bar(c, Rect2(2, 2, minf(W - 4, int(st.lost) * 7.0), 28), UiStyle.RED))
	y += 44.0
	_text(body, "Left on the foe", Vector2(x, y), W, 19, UiStyle.font_sc, UiStyle.INK)
	y += 32.0
	var hx := x
	for e in Data.ELEMENTS:
		if int(st.on[e]) > 0:
			_stacks(e, 1, Vector2(hx + 4, y), 38, st.live.has(e))
			_text(body, "×%d" % int(st.on[e]), Vector2(hx, y + 42), 48, 19, UiStyle.font_sc, UiStyle.INK, HORIZONTAL_ALIGNMENT_CENTER)
			hx += 66.0
	if hx == x:
		_text(body, "Nothing", Vector2(x, y + 6), W, 18, UiStyle.font_it, NOTE_C)
