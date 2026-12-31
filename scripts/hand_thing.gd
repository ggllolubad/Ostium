class_name HandThing
extends Button
## What lies before a hero's cards in a fight (Cole, 2026-12-23, in place of the portrait plates and the parchment ribbons): the thing their calling carries.
## It IS their innate skill: pressed, it plays. Beside it their place and name, the skill's name, and Swap: two footprints passing. Prices are coins.
## A state is never told by colour alone: used has no coin and says so, too dear has a dark coin and no light on it, not yours has a pennon and no bright coin.
## A price stands on the line of the word it belongs to, so that one hero's never reads as a pair with the next one's.
## Pointing at anything here, or at the hero's cards, lights the hero on the stage; pointing at the hero lights the thing (main.light_hero).
## The pictures: assets/art/ui/hands (tools/art/items3d/hands.py, tools/art/ui/foot.py).

const DIR := "res://assets/art/ui/hands/"
const GLOW := preload("res://assets/art/ui/shop/light.png")
const CREAM := Color("f3e6c6")
const GOLD := Color("f0cf86")
const DULL := Color("a99f8a")
const TALL := 75.0          # the box a thing is drawn in, stage px
const WIDE := 92.0
const ROW := 956.0          # the middle of the line
const NOTE_TOP := 757.0     # under the vials and their marks
static var _info: Dictionary = {}
static var _tex: Dictionary = {}     # held: a picture loaded in a draw call and let go is gone before it is shown
static var _was: Dictionary = {}     # hero id + part -> [light, lift]: the line is drawn again at every change of the Ordo, and goes on from where it was
static var _figs: FontFile

var main: Control
var hid := -1
var what := ""              # "thing", "swap" or "name"
var pic := ""
var cost := -1
var poor := false
var spent := false
var not_mine := false       # co-op: another player's
var coin_at := Vector2.ZERO
var words := []             # [text, position, size, colour, font]
var lamp := 0.0
var lift := 0.0
var _to := [0.0, 0.0]
var _tw: Tween
var active := false
var pennon := Color(0, 0, 0, 0)
var tip := ""               # what the note says that opens over the hero's own cards: a title, then its lines
var mid := 0.0              # the middle of the column
static var _note: PanelContainer
static var _note_tw: Tween

static func art(n: String) -> Texture2D:
	if not _tex.has(n):
		var p := DIR + n
		_tex[n] = load(p) if ResourceLoader.exists(p) else null
	return _tex[n]

static func thing_of(h: Dictionary) -> String:
	var k := String(h.get("key", ""))
	if k == "elementalist":
		return "elementalist_" + String(Data.ELEMENTS[int(h.get("attuned", 0))])
	return k

## Everything under hero h's hand. cx: the middle of the hand's column, colw: its width.
static func lay_out(m: Control, h: Dictionary, i: int, cx: float, colw: float, layer: Control) -> void:
	if _info.is_empty():
		_info = JSON.parse_string(FileAccess.get_file_as_string(DIR + "things.json"))
		_figs = load("res://assets/fonts/OstiumFigures.ttf")
	var w := minf(colw, 330.0)
	var small := colw < 320.0
	var x := cx - w / 2.0 + (50.0 if small else 46.0)
	var mine: bool = m.owns_hero(h.id)
	var paying: bool = not m.offering.is_empty() and h.id == int(m.offering.hero)   # an Offer card waits for its price: its button takes this place
	# a pool of dark under the line, so that it reads on snow as on a cellar floor
	var pool := TextureRect.new()
	pool.texture = GLOW
	pool.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	pool.size = Vector2(w + 60.0, 132.0)
	pool.position = Vector2(cx, ROW) - pool.size / 2.0
	pool.modulate = Color(0, 0, 0, 0.66)
	pool.mouse_filter = Control.MOUSE_FILTER_IGNORE
	layer.add_child(pool)
	var tx := x + (45.0 if small else 50.0)
	var room := cx + w / 2.0 - 72.0 - tx
	# the innate
	var kid: String = h.kit[0] if not (h.kit as Array).is_empty() else ""
	var t := HandThing.new()
	t._begin(m, h.id, "thing")
	t.mid = cx
	t.pic = thing_of(h)
	t.position = Vector2(x, ROW) - Vector2(WIDE, TALL) / 2.0
	t.size = Vector2(WIDE, TALL)
	if kid != "":
		var c: Dictionary = Data.CARDS[kid]
		var kp: int = m.prime_next() if Combat.takes_prime(c) else 0
		t.spent = m._kit_queued(h.id, kid) or h.kit_used.get(kid, false)
		t.cost = int(c.cost)
		t.poor = t.cost > m.energy_left()
		t.not_mine = not mine
		t.disabled = m.resolving or t.spent or t.poor or not mine or paying
		t.tip = UiStyle.keyword_tip(c, kp) + "\nKit: once per round." + ("\nUsed this round." if t.spent else "")
		t.set_meta("kit", kid)
		var hid0: int = h.id
		t.pressed.connect(func(): m.on_kit_clicked(hid0, kid))
		if not paying:
			var said := String(c.name) + (" · used" if t.spent else "")
			var up := "  +%d" % kp if kp > 0 else ""
			var fs := _fit(said + up, UiStyle.font_it, 18, room + 4.0 - (0.0 if t.spent else 27.0))
			t.coin_at = Vector2(tx + UiStyle.font_it.get_string_size(said + up, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x + 15.0, ROW + 3.0) - t.position
			t.words.append([said, Vector2(tx, ROW + 9.0) - t.position, fs, DULL if t.spent or t.poor or not mine else GOLD, UiStyle.font_it])
			if kp > 0:
				t.words.append([up, Vector2(tx + UiStyle.font_it.get_string_size(said, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x, ROW + 9.0) - t.position, fs, Color("ffab6b"), UiStyle.font_it])
	else:
		t.disabled = true
	layer.add_child(t)
	t._light(1.0 if not t.disabled or m.resolving and not t.spent and not t.poor and mine else 0.0, 0.0)
	# the name: whose hand this is; pressed, it chooses them, and it says how their cards stand
	var n := HandThing.new()
	n._begin(m, h.id, "name")
	n.mid = cx
	var nm := "%s · %s" % [m._roman(i + 1), h.name]
	var nfs := _fit(nm, UiStyle.font_sc, 19, room)
	n.position = Vector2(tx - 2.0, ROW - 34.0)
	n.size = Vector2(room, 24.0)
	n.active = h.id == m.active_hero
	var ink := CREAM
	n.tip = "%s's hand: %d in hand, %d to draw, %d discarded, %d out of the fight.\nClick to play from this hand.%s" % [h.name, h.hand.size(), h.draw.size(), h.discard.size(), h.exhaust.size(), "\nFrozen: kit only this round." if h.st.freeze > 0 else ""]
	if m.coop_on():   # co-op: the name in the ink of the player who plays this hero, and a pennon of it
		var ps: int = m.coop.owner_of_hero(h)
		ink = Coop.INKS[(ps - 1) % 4]
		while ink.get_luminance() < 0.66:      # their colour, but light enough to read on the dark (7 : 1)
			ink = ink.lerp(Color.WHITE, 0.08)
		t.pennon = Coop.INKS[(ps - 1) % 4]
		n.tip += "\nPlayed by " + m.coop.slot_name(ps)
	n.words.append([nm, Vector2(2.0, 18.0), nfs, ink, UiStyle.font_sc])
	if h.st.freeze > 0:
		n.words.append(["frozen: kit only", Vector2(2.0, 63.0), 15, Color("a8d4f0"), UiStyle.font_it])
	var hid1: int = h.id
	n.pressed.connect(func(): m.set_active(hid1))
	layer.add_child(n)
	if paying:
		return
	# Swap
	var sc: Dictionary = Data.CARDS["swap"]
	var s := HandThing.new()
	s._begin(m, h.id, "swap")
	s.mid = cx
	s.position = Vector2(cx + w / 2.0 - 68.0, ROW - 35.0)
	s.size = Vector2(66.0, 72.0)
	s.not_mine = not mine
	s.pic = "swap"
	s.spent = m._kit_queued(h.id, "swap") or h.kit_used.get("swap", false)
	s.cost = int(sc.cost)
	s.poor = s.cost > m.energy_left()
	s.disabled = m.resolving or s.spent or s.poor or not mine
	s.tip = UiStyle.keyword_tip(sc, 0) + "\nKit: once per round." + ("\nUsed this round." if s.spent else "")
	s.set_meta("kit", "swap")
	s.pressed.connect(func(): m.on_kit_clicked(hid1, "swap"))
	var sw := "Swap · used" if s.spent else "Swap"
	var sfs := 13 if s.spent else 16
	var sl: float = UiStyle.font_it.get_string_size(sw, HORIZONTAL_ALIGNMENT_LEFT, -1, sfs).x
	var sx := (66.0 - sl - (0.0 if s.spent else 25.0)) / 2.0
	s.coin_at = Vector2(sx + sl + 14.0, 60.0)
	s.words.append([sw, Vector2(sx, 65.0), sfs, DULL if s.spent or s.poor or not mine else GOLD, UiStyle.font_it])
	layer.add_child(s)
	s._light(1.0 if not s.disabled else 0.0, 0.0)

static func _fit(t: String, f: Font, fs: int, w: float) -> int:
	while fs > 11 and f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > w:
		fs -= 1
	return fs

func _begin(m: Control, id: int, kind: String) -> void:
	main = m
	hid = id
	what = kind
	flat = true
	focus_mode = Control.FOCUS_NONE
	set_meta("no_flair", true)
	for st in ["normal", "hover", "pressed", "disabled", "focus"]:
		add_theme_stylebox_override(st, StyleBoxEmpty.new())
	mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	mouse_entered.connect(_point.bind(true))
	mouse_exited.connect(_point.bind(false))
	button_down.connect(func(): _light(_to[0], -0.5))
	button_up.connect(func(): _light(_to[0], 1.0 if is_hovered() else 0.0))
	var old: Array = _was.get("%d:%s" % [hid, what], [0.0, 0.0])
	lamp = old[0]
	lift = old[1]

func _point(on: bool) -> void:
	if on and not disabled:
		Sfx.play("card.hover")
	_light(_to[0], 1.0 if on and not disabled else 0.0)
	main.light_hero(hid, on)
	if on:
		_open_note()
	else:
		_close_note()

func _exit_tree() -> void:
	if _note != null and is_instance_valid(_note) and _note.get_meta("of", null) == self:
		_close_note()

## The note: dark, over the cards above the thing. It widens rather than climb: no figure, name or vial is ever under it.
func _open_note() -> void:
	if _note_tw != null and _note_tw.is_valid():
		_note_tw.kill()
	if _note != null and is_instance_valid(_note):
		_note.queue_free()
	var k := UiStyle.read_scale()
	_note = PanelContainer.new()
	var sb := StyleBoxFlat.new()
	sb.bg_color = Color(0.075, 0.055, 0.045, 0.95)
	sb.set_corner_radius_all(4)
	sb.set_border_width_all(1)
	sb.border_color = Color(0.62, 0.50, 0.33, 0.9)
	sb.shadow_color = Color(0, 0, 0, 0.4)
	sb.shadow_size = 5
	sb.set_content_margin_all(11)
	_note.add_theme_stylebox_override("panel", sb)
	_note.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_note.z_index = 45
	_note.modulate.a = 0.0
	_note.set_meta("of", self)
	_note.set_meta("no_flair", true)
	# what it does on the left, the words it uses explained on the right; the right side widens until all of it fits
	var ls := tip.split("\n")
	var left := []
	var right := []
	for i in ls.size():
		(right if what != "name" and i >= 2 and ls[i].contains(": ") and not ls[i].begins_with("Kit") else left).append(ls[i])
	var foot := ROW - 42.0
	var lw := 264.0 * k if what != "name" else 300.0 * k
	for w in [320.0, 380.0, 440.0, 500.0]:
		if _tall(left, lw, k, true) > foot - NOTE_TOP - 22.0:
			lw = w * k
	var rw := 0.0
	if not right.is_empty():
		for w in [240.0, 290.0, 340.0, 400.0, 470.0, 550.0, 640.0, 740.0]:
			rw = w * k
			if _tall(right, rw, k, false) <= foot - NOTE_TOP - 22.0:
				break
	var cols := HBoxContainer.new()
	cols.add_theme_constant_override("separation", 16)
	cols.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_note.add_child(cols)
	for q in [[left, lw, true], [right, rw, false]]:
		if (q[0] as Array).is_empty():
			continue
		var v := VBoxContainer.new()
		v.add_theme_constant_override("separation", 3)
		v.mouse_filter = Control.MOUSE_FILTER_IGNORE
		cols.add_child(v)
		for i in q[0].size():
			var f := _face(i, q[2], k)
			var l := UiStyle.label(q[0][i], f[1], f[0], CREAM if q[2] and i < 2 else Color("cfc09c"))
			l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			l.custom_minimum_size.x = q[1]
			l.size.x = q[1]
			l.mouse_filter = Control.MOUSE_FILTER_IGNORE
			v.add_child(l)
	main.add_child(_note)
	_note.set_meta("note", "hand's note")
	NoteWatch.hold(_note, self)
	var sz := Vector2(lw + 22.0 + (rw + 16.0 if rw > 0.0 else 0.0), 22.0 + maxf(_tall(left, lw, k, true), _tall(right, rw, k, false)))
	_note.size = Vector2.ZERO
	_note.position = Vector2(clampf(mid - sz.x / 2.0, 6.0, 1594.0 - sz.x), foot - sz.y)
	var put := func():      # once its lines have found their places: its foot stands on the line, whatever its height came to
		if _note != null and is_instance_valid(_note):
			_note.size = _note.get_combined_minimum_size()
			_note.position.y = foot - _note.size.y
	put.call_deferred()
	_note_tw = _note.create_tween()
	_note_tw.tween_interval(0.18)
	_note_tw.tween_property(_note, "modulate:a", 1.0, 0.12)

func _face(i: int, main_side: bool, k: float) -> Array:
	if not main_side:
		return [UiStyle.font_rm, int(14 * k)]
	return [UiStyle.font_sc if i == 0 and what != "name" else UiStyle.font_rm, int((19 if i == 0 and what != "name" else (17 if i < 2 else 15)) * k)]

## How high these lines stand at that width.
func _tall(ls: Array, w: float, k: float, main_side: bool) -> float:
	var h := 0.0
	for i in ls.size():
		var f := _face(i, main_side, k)
		h += (f[0] as Font).get_multiline_string_size(ls[i], HORIZONTAL_ALIGNMENT_LEFT, w, f[1]).y * 1.06 + (3.0 if i > 0 else 0.0)
	return h

static func _close_note() -> void:
	if _note == null or not is_instance_valid(_note):
		return
	if _note_tw != null and _note_tw.is_valid():
		_note_tw.kill()
	var n := _note
	_note = null
	_note_tw = null
	# the way out is the old note's own tween, never kept in _note_tw: the next note to open kills that one, and a
	# note left half-way out then stayed over the hand for good (hotfix, 2026-12-27)
	var out := n.create_tween()
	out.tween_property(n, "modulate:a", 0.0, 0.1)
	out.tween_callback(n.queue_free)

## The skill's name belongs to it: a click there plays it too.
func _has_point(p: Vector2) -> bool:
	if Rect2(Vector2.ZERO, size).has_point(p):
		return true
	return what == "thing" and not words.is_empty() and Rect2(words[0][1] + Vector2(0, -18), Vector2(UiStyle.font_it.get_string_size(words[0][0], HORIZONTAL_ALIGNMENT_LEFT, -1, words[0][2]).x + (4.0 if spent else 30.0), 26.0)).has_point(p)

func _light(l: float, up: float) -> void:
	_to = [l, up]
	if _tw != null and _tw.is_valid():
		_tw.kill()
	if not is_inside_tree() or (is_equal_approx(lamp, l) and is_equal_approx(lift, up)):
		queue_redraw()
		return
	_tw = create_tween()
	_tw.tween_method(_put.bind(lamp, l, lift, up), 0.0, 1.0, 0.14).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)

func _put(k: float, a: float, b: float, c: float, d: float) -> void:
	lamp = lerpf(a, b, k)
	lift = lerpf(c, d, k)
	_was["%d:%s" % [hid, what]] = [lamp, lift]
	queue_redraw()

func _write(q: Array) -> void:
	draw_string_outline(q[4], q[1], q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, q[2], 5, Color(0.05, 0.03, 0.02, 0.95))
	draw_string(q[4], q[1], q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, q[2], q[3])

func _coin(at: Vector2) -> void:
	if cost < 0 or spent or words.is_empty():
		return
	var dark := poor or not_mine
	draw_texture_rect(art("coin_poor.png" if dark else "coin.png"), Rect2(at - Vector2(12, 12), Vector2(24, 24)), false)
	var t := str(cost)
	var p := at + Vector2(-_figs.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 16).x / 2.0, 5.3)
	if dark:
		draw_string_outline(_figs, p, t, HORIZONTAL_ALIGNMENT_LEFT, -1, 16, 4, Color(0.05, 0.03, 0.02))
	draw_string(_figs, p, t, HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color("ff9a84") if poor and not not_mine else (Color("d0c6b0") if dark else Color("23150a")))

func _draw() -> void:
	var told: float = main.hero_light(hid)     # 0..1: the hero is pointed at, here or on the stage
	var tint: Color = StageLight.dust_colour().lerp(Color.WHITE, 0.62)
	tint.a = 1.0
	var dim := Color(0.40, 0.40, 0.43) if spent else (Color(0.54, 0.54, 0.58) if poor or not_mine or (disabled and lamp < 0.5) else Color.WHITE)
	match what:
		"thing":
			var c0 := size / 2.0
			var a := art(pic + ".webp")
			if a != null and _info.has(pic):
				if lamp > 0.0:
					var g := Vector2(150, 128) * (1.0 + 0.12 * maxf(lift, 0.0))
					draw_texture_rect(GLOW, Rect2(c0 - g / 2.0, g), false, Color(1.0, 0.70, 0.32, (0.40 + 0.26 * maxf(maxf(lift, 0.0), told)) * lamp))
				var i: Dictionary = _info[pic]
				var k := minf(TALL / float(i.w[1]), WIDE / float(i.w[0]))
				var sz := Vector2(i.w[0], i.w[1]) * k
				var up := Vector2(0, -6.0 * lift)
				var b := 1.18 + 0.10 * maxf(maxf(lift, 0.0), told)   # drawn small among pale cards, a thing needs more light than the floor it lies on
				var o := c0 - sz / 2.0
				var sh := art(pic + "_s.webp")
				if sh != null:
					draw_texture_rect(sh, Rect2(o + Vector2(i.so[0], i.so[1]) * k + Vector2(3.0, 3.0) * maxf(lift, 0.0), Vector2(i.sw[0], i.sw[1]) * k), false, Color(1, 1, 1, 1.0 - 0.3 * maxf(lift, 0.0)))
				draw_texture_rect(a, Rect2(o + up, sz), false, tint * dim * Color(b, b, b, 1.0))
			if pennon.a > 0.0:      # whose hero this is: a pennon planted by their thing
				var a1 := Vector2(5.0, 2.0)
				draw_line(a1 + Vector2(0, -1), a1 + Vector2(0, 30), Color(0.05, 0.03, 0.02), 3.6, true)
				draw_line(a1, a1 + Vector2(0, 29), Color("b99a66"), 1.6, true)
				var p := PackedVector2Array([a1, a1 + Vector2(22, 1.5), a1 + Vector2(15, 8), a1 + Vector2(21, 15), a1 + Vector2(0, 14)])
				draw_colored_polygon(p, pennon.lightened(0.12))
				p.append(a1)
				draw_polyline(p, Color(0.05, 0.03, 0.02), 1.8, true)
			_coin(coin_at)
			for q in words:
				_write(q)
		"swap":
			draw_texture_rect(art("swap.png"), Rect2(Vector2(10.0, 0.0 - 3.0 * lift), Vector2(46, 46)), false, tint * dim)
			_coin(coin_at)
			for q in words:
				_write(q)
		"name":
			for q in words:
				_write(q if told < 0.02 else [q[0], q[1], q[2], (q[3] as Color).lerp(Color("fff6dc"), told), q[4]])
			var w: float = UiStyle.font_sc.get_string_size(words[0][0], HORIZONTAL_ALIGNMENT_LEFT, -1, words[0][2]).x
			if active:   # the hero whose turn it is to be planned: a stroke of gold under the name
				for q in [[Color(0.05, 0.03, 0.02, 0.9), 4.0], [Color("d9ab4a"), 1.8]]:
					draw_polyline(PackedVector2Array([Vector2(2, 23.4), Vector2(2.0 + w * 0.45, 22.4), Vector2(2.0 + w, 23.2)]), q[0], q[1], true)
