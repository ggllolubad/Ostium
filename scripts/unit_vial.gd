class_name UnitVial
extends Control
## What is read under a fighter (Cole, 2026-12-23: the parchment plates "take up so much space"): a blood vial on the
## floor at the feet, with the health left written in it. The Block shield stands at its shoulder, Armor on its neck, a
## hero's stress is a violet line under it. Under a foe's vial, always, one short row: left of the notch the courses it is
## weak to, right of it those it resists, then those it is immune to (Combat.res_of, so a Confession shows at once). The
## state is told by the shape round the sign (tools/art/ui/courses.py), and the courses keep one order. While a card is
## held or pointed at, the marks it would meet swell and the others step back (main.gd held_courses).
## Names show as a fight opens and all through a player's first fight. The rest is on the slip under the pointer.
##
## It is laid out in stage px, whatever the board's scale; its origin is the middle of the feet line.

const ORDER := ["fire", "frost", "lightning", "water", "toxin", "void", "physical"]
const SHIELD := preload("res://assets/art/ui/mark/shield.png")
const PLATE := preload("res://assets/art/ui/mark/armour.png")   # tools/art/ui/marks.py armour
const LIGHT := preload("res://assets/art/ui/shop/light.png")
const CREAM := Color("fff3da")
const MID := 28.0            # the vial's middle, below the feet line
const BAR_H := 23.0
const ROW := 54.0            # the middle of the row of marks
const NOTCH := 16.0
const NAME_SECS := 2.6       # from the fight's first frame, the ink's draining included

## The signs of the row: a folder of assets/art/ui/signs (tools/art/ui/signs.py) and the height they are shown at. Any of them can take
## another's place; "words" also writes what each group is.
const SETS := {"aim": 30.0, "aimring": 30.0, "butt": 30.0, "burst": 27.0, "numbers": 27.0, "arrows": 25.0, "bodies": 28.0, "words": 23.0, "blood": 26.0}
const GROUP := {"weak": "weak", "resist": "resists", "immune": "immune"}
static var signs := OS.get_environment("OSTIUM_SIGNS") if SETS.has(OS.get_environment("OSTIUM_SIGNS")) else "aim"

var unit: UiUnit
var bar: InkBar
var top: Control
var marks := []              # [course, state]
var armor := 0
var has_armor := false
var span := 1
var u := {}
var _sh := -1.0              # how far the vial has made room for the shield
var _sh_tw: Tween
var _stress := -1.0
var _swell := {}             # course -> 0..1
var _held := 0.0             # 0..1: a card is held
var _held_tw: Tween
var _held_list := []
var _name_a := 1.0
var _glass := StyleBoxFlat.new()
static var _figs: FontFile   # figures all of one height: they stand inside the glass (tools/art/ui/figures.py)
var _slip: PanelContainer
var _slip_tw: Tween

static func make(v: UiUnit, who: Dictionary) -> UnitVial:
	var p := UnitVial.new()
	p.unit = v
	p.span = int(who.get("span", 1)) if who.side != "hero" else 1
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.z_index = 10
	p.scale = Vector2.ONE / v.main.board_scale()
	p.position = Vector2(v.size.x / 2.0, v.feet_y())
	p._glass.bg_color = Color(0.29, 0.245, 0.19, 0.94)   # smoked glass: a number stands as clear on the empty part as on the blood
	p._glass.set_border_width_all(1)
	p._glass.border_color = Color(0.80, 0.72, 0.56, 0.55)   # and a pale edge, so that an empty vial is not lost on dark ground
	p._glass.set_corner_radius_all(10)
	if _figs == null:
		_figs = load("res://assets/fonts/OstiumFigures.ttf")
	p.bar = InkBar.new()
	p.bar.setup("hp")
	p.bar.set_meta("no_flair", true)
	p.add_child(p.bar)
	p.top = Control.new()
	p.top.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.top.draw.connect(p._draw_top)
	p.add_child(p.top)
	v.add_child(p)
	if not v.main.first_fight():
		var tw := p.create_tween()
		tw.tween_interval(NAME_SECS)
		tw.tween_method(func(a: float): p._name_a = a; p.top.queue_redraw(), 1.0, 0.0, 0.5)
	return p

# ------------------------------------------------------------------ what it shows
func refresh(who: Dictionary, ready: bool) -> void:
	u = who
	armor = int(u.get("plate", 0))
	has_armor = u.armor > 0 or armor > 0
	marks = []
	if u.side != "hero":
		for st in ["weak", "resist", "immune"]:
			for k in ORDER:
				if Combat.res_of(u, k) == st:
					marks.append([k, st])
	var pf := -1.0
	if unit.pred_hp >= 0 and unit.pred_hp < unit.hp:
		pf = float(unit.pred_hp) / maxi(1, unit.max_hp)
	bar.set_value(float(unit.hp) / maxi(1, unit.max_hp), pf, ready)
	if u.side == "hero":
		bar.set_broken(unit.dd, ready)
		var to := clampf(unit.stress / 100.0, 0.0, 1.0)
		if _stress < 0.0 or not ready or not is_inside_tree():
			_stress = to
		elif not is_equal_approx(_stress, to):
			create_tween().tween_method(func(k: float): _stress = k; top.queue_redraw(), _stress, to, 0.4)
	var sh := 1.0 if unit.block > 0 else 0.0
	if _sh < 0.0 or not is_inside_tree():
		_sh = sh
	elif not is_equal_approx(_sh, sh) and (_sh_tw == null or not _sh_tw.is_valid() or _sh_tw.get_meta("to", -1.0) != sh):
		if _sh_tw != null and _sh_tw.is_valid():
			_sh_tw.kill()
		_sh_tw = create_tween()
		_sh_tw.set_meta("to", sh)
		_sh_tw.tween_method(func(k: float): _sh = k; lay(), _sh, sh, 0.15)
	lay()
	if _slip != null and is_instance_valid(_slip):
		_fill_slip()

## The width this fighter may use on the stage (its room, or a generous share when it stands alone).
func _gap() -> float:
	return unit.room * unit.main.board_scale() if unit.room > 0.0 else 260.0

## A larger pool stands in a longer vial, in three steps, so that a brute and a rat do not look alike.
func _length() -> float:
	var most: int = unit.max_hp
	return (112.0 if most <= 40 else (136.0 if most <= 80 else 160.0)) + (50.0 if span > 1 else 0.0)

## The vial's own box, by what stands beside it.
func vial_rect() -> Rect2:
	var left := 26.0 * maxf(_sh, 0.0)
	var ex := left + (12.0 if has_armor else 0.0)
	var w := clampf(_gap() - 14.0 - ex, 56.0, _length())
	return Rect2(-(w + ex) / 2.0 + left, MID - BAR_H / 2.0, w, BAR_H)

## The row: [what, x, width] from the middle of it, "notch" and words between the marks; drawn smaller where it would not fit.
func _row() -> Array:
	var out := []
	var x := 0.0
	for i in marks.size():
		var st: String = marks[i][1]
		if i > 0 and st != marks[i - 1][1] and signs != "words" and (st == "resist" or marks[i - 1][1] == "weak"):
			out.append(["notch", x, NOTCH])
			x += NOTCH
		if signs == "words" and (i == 0 or st != marks[i - 1][1]):
			var ww := UiStyle.font_it.get_string_size(GROUP[st], HORIZONTAL_ALIGNMENT_LEFT, -1, 15).x + 3.0
			x += 6.0 if i > 0 else 0.0
			out.append([GROUP[st], x, ww])
			x += ww
		var t := _mark_tex(marks[i])
		var w: float = SETS[signs] * t.get_width() / t.get_height()
		out.append([marks[i], x, w * 0.93])
		x += w * 0.93
	for o in out:
		o[1] -= x / 2.0
	return out

func row_width() -> float:
	var l := _row()
	return 0.0 if l.is_empty() else -2.0 * float(l[0][1])

func row_scale() -> float:
	return minf(1.0, (_gap() - 4.0) / maxf(1.0, row_width()))

## Everything it draws, in its own px (the stage's).
func box() -> Rect2:
	var r := vial_rect()
	var b := Rect2(r.position - Vector2(26.0 * maxf(_sh, 0.0), 8.0), r.size + Vector2(26.0 * maxf(_sh, 0.0) + (24.0 if has_armor else 0.0), 16.0))
	if not marks.is_empty():
		var rw := row_width() * row_scale()
		b = b.merge(Rect2(-rw / 2.0, ROW - 13.0, rw, SETS[signs] / 2.0 + 13.0))
	return b

## The empty head of the ampoule: shorter on a short vial, so that the number always has glass to stand in.
func _neck(r: Rect2) -> float:
	return clampf(r.size.x * 0.24, 13.0, 42.0)

func lay() -> void:
	var r := vial_rect()
	bar.position = r.position
	bar.size = r.size
	bar.mat.set_shader_parameter("neck_px", _neck(r))
	queue_redraw()
	top.queue_redraw()

# ------------------------------------------------------------------ drawing
func _wash(r: Rect2, a: float) -> void:
	draw_texture_rect(LIGHT, r, false, Color(0, 0, 0, a))

func _draw() -> void:
	if u.is_empty():
		return
	var b := box()
	_wash(Rect2(b.position.x - 26.0, 2.0, b.size.x + 52.0, 78.0 if not marks.is_empty() else 52.0), 0.8)
	if not unit.dd:
		var r := vial_rect()
		draw_style_box(_glass, Rect2(r.position + Vector2(1.5, 1.5), Vector2(r.size.x - _neck(r) - 2.0, r.size.y - 3.0)))

func _ink(t: String, at: Vector2, fs: int, col: Color, ol := 6, f: Font = null) -> void:
	if f == null:
		f = UiStyle.font_sc
	top.draw_string_outline(f, at, t, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, ol, Color(0.05, 0.03, 0.02, 0.95 * col.a))
	top.draw_string(f, at, t, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, col)

static func _wide(t: String, fs: int, f: Font = null) -> float:
	return (f if f != null else UiStyle.font_sc).get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x

## What is written in the vial, and in what colour.
func words() -> Array:
	var p: int = unit.pred_hp
	var t := str(unit.hp)
	var col := CREAM
	if unit.dd:
		t = "Death's Door · %d" % unit.grit
		col = Color("ff9a84")
	if p == 0 and unit.hp > 0:
		return [t + "→✝", Color("ff9a84")]
	if p > 0 and p != unit.hp:
		return [t + "→%d" % p, Color("ffc6b4") if p < unit.hp else Color("cfeab4")]
	return [t, col]

## The size the health is written in: the vial's height sets it, a long forecast on a short vial makes it smaller.
func number_size(t: String) -> int:
	var r := vial_rect()
	var fs := 20
	while fs > 11 and _wide(t, fs, _figs) > r.size.x - _neck(r) - 9.0:
		fs -= 1
	return fs

func _draw_top() -> void:
	if u.is_empty():
		return
	var r := vial_rect()
	if u.side == "hero":
		# as long as the glass above it, in a thin iron rim; the first drop already shows, and a red tick marks where they break
		var s := Rect2(r.position.x + 5.0, r.end.y + 4.0, r.size.x - _neck(r) - 8.0, 3.0)
		top.draw_rect(s.grow(1.6), Color(0.05, 0.035, 0.03, 0.95))
		top.draw_rect(s.grow(1.0), Color(0.42, 0.42, 0.46, 0.9), false, 0.8)
		top.draw_rect(s, Color(0.12, 0.10, 0.12, 1.0))
		if _stress > 0.0:
			top.draw_rect(Rect2(s.position, Vector2(clampf(s.size.x * _stress, 6.0, s.size.x), s.size.y)), Color("b48cf0"))
		top.draw_rect(Rect2(s.end.x - 2.0, s.position.y - 2.0, 2.0, s.size.y + 4.0), Color("d8452f"))
	_draw_marks()
	if unit.block > 0:
		var c := Vector2(r.position.x - 14.0, MID)
		top.draw_texture_rect(SHIELD, Rect2(c - Vector2(15.5, 17.0), Vector2(31, 34)), false, Color(1, 1, 1, maxf(_sh, 0.0)))
		var bt := str(unit.block)
		var bfs := 17 if unit.block < 100 else 12
		_ink(bt, c + Vector2(-_wide(bt, bfs, _figs) / 2.0, bfs * 0.30), bfs, CREAM, 4, _figs)
	if has_armor:
		var dim := Color(1, 1, 1) if armor > 0 else Color(0.55, 0.55, 0.55)
		top.draw_texture_rect(PLATE, Rect2(r.end.x - 29.0, MID - 11.0, 18, 21), false, dim)
		_ink(str(armor), Vector2(r.end.x - 9.0, MID + 5.5), 17, CREAM if armor > 0 else Color("b8ab94"), 4, _figs)
	var w := words()
	if unit.dd:   # no glass left to stand in
		var ds := 18
		while ds > 13 and _wide(w[0], ds) > r.size.x + 4.0:
			ds -= 1
		_ink(w[0], Vector2(r.position.x + (r.size.x - 38.0 - _wide(w[0], ds)) / 2.0, MID + ds * 0.29), ds, w[1], 5)
	else:         # painted on the glass: a fine edge, air above and below, and the vial's own gleam runs over it
		var body := r.size.x - _neck(r)
		var fs := number_size(w[0])
		var tw := _wide(w[0], fs, _figs)
		_ink(w[0], Vector2(r.position.x + (body - tw) / 2.0, MID + fs * 0.327), fs, w[1], 4, _figs)
		top.draw_line(r.position + Vector2(9.0, 6.0), r.position + Vector2(body - 6.0, 6.0), Color(1, 0.96, 0.88, 0.2), 1.6, true)
	if _name_a > 0.0:
		var nm := String(u.name)
		var nfs := 18
		while nfs > 12 and _wide(nm, nfs) > _gap() - 6.0:
			nfs -= 1
		_ink(nm, Vector2(-_wide(nm, nfs) / 2.0, 13.0), nfs, Color(CREAM, _name_a))

func _draw_marks() -> void:
	if marks.is_empty():
		return
	var z := row_scale()
	var y: float = ROW + (float(SETS[signs]) - 26.0) / 2.0
	var swollen := []
	for o in _row():
		var x: float = o[1] * z
		if o[0] is String and o[0] == "notch":
			for q in [[Color(0.05, 0.03, 0.02, 0.8), 3.4], [Color("cdb98c"), 1.4]]:
				top.draw_line(Vector2(x + o[2] * z / 2.0, ROW - 9.0), Vector2(x + o[2] * z / 2.0, ROW + 9.0), q[0], q[1], true)
		elif o[0] is String:
			_ink(o[0], Vector2(x, y + 5.0 * z), int(15 * z), CREAM, 5, UiStyle.font_it)
		else:
			var k: float = _swell.get(o[0][0], 0.0)
			var h: float = SETS[signs] * z * (1.0 + 0.24 * k)
			# it swells upwards from its foot: what is written over the piles stands close below
			var item := [o[0], Vector2(x + o[2] * z / 2.0, y - (h - SETS[signs] * z) / 2.0), Vector2(h * o[2] / 0.93 / SETS[signs], h), k]
			if k > 0.01:
				swollen.append(item)
			else:
				_draw_mark(item)
	for item in swollen:   # over their neighbours
		_draw_mark(item)

static var _tex := {}   # held: a picture loaded inside a draw call and let go is gone before it is shown
static func _mark_tex(q: Array) -> Texture2D:
	var k := "%s/%s_%s" % [signs, q[0], q[1]]
	if not _tex.has(k):
		_tex[k] = load("res://assets/art/ui/signs/%s.png" % k)
	return _tex[k]

func _draw_mark(it: Array) -> void:
	var back := _held * (1.0 - float(it[3]))
	var c := Color.WHITE.lerp(Color(0.62, 0.62, 0.62, 0.8), back)
	top.draw_texture_rect(_mark_tex(it[0]), Rect2(it[1] - it[2] / 2.0, it[2]), false, c)

## A card is held or pointed at that brings these courses ([] when none is).
func hold(list: Array) -> void:
	if list == _held_list:
		return
	_held_list = list.duplicate()
	if marks.is_empty():
		return
	var from := _swell.duplicate()
	var from_h := _held
	var to_h := 0.0 if list.is_empty() else 1.0
	if _held_tw != null and _held_tw.is_valid():
		_held_tw.kill()
	_held_tw = create_tween()
	_held_tw.tween_method(func(k: float):
		_held = lerpf(from_h, to_h, k)
		for c in ORDER:
			_swell[c] = lerpf(from.get(c, 0.0), 1.0 if list.has(c) else 0.0, k)
		top.queue_redraw(), 0.0, 1.0, 0.12).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)

# ------------------------------------------------------------------ the slip under the pointer
func point(on: bool) -> void:
	if _slip_tw != null and _slip_tw.is_valid():
		_slip_tw.kill()
	if on:
		if _slip == null or not is_instance_valid(_slip):
			_slip = PanelContainer.new()
			_slip.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 10, Vector2(14, 9)))
			_slip.mouse_filter = Control.MOUSE_FILTER_IGNORE
			_slip.z_index = 45      # over a lifted card
			_slip.modulate.a = 0.0
			unit.main.add_child(_slip)
		_fill_slip()
		_slip_tw = _slip.create_tween()
		_slip_tw.tween_interval(0.12)   # passing over a fighter on the way to another opens nothing
		_slip_tw.tween_property(_slip, "modulate:a", 1.0, 0.12)
	elif _slip != null and is_instance_valid(_slip):
		_slip_tw = _slip.create_tween()
		_slip_tw.tween_property(_slip, "modulate:a", 0.0, 0.1)
		_slip_tw.tween_callback(_slip.queue_free)

func _exit_tree() -> void:
	if _slip != null and is_instance_valid(_slip):
		_slip.queue_free()

const STATE_WORDS := {"weak": ["Weak to", "#4d6b38"], "resist": ["Resists", "#9c3d2b"], "immune": ["Immune to", "#9c3d2b"]}
## The slip's lines, as BBCode.
func lines() -> Array:
	var out := []
	var by := {}
	for q in marks:
		by.get_or_add(q[1], []).append(("" if q[0] == "physical" else UiStyle.icon_tag("e_" + q[0], 18) + " ") + String(q[0]))
	for st in by:
		out.append("[color=%s]%s %s[/color]" % [STATE_WORDS[st][1], STATE_WORDS[st][0], ", ".join(by[st])])
	if has_armor:
		out.append("Armor %d of %d" % [armor, Combat.armor_cap(u)])
	if u.side == "hero":
		if unit.dd:
			out.append("At Death's Door: %d Grit left" % unit.grit)
		out.append("Stress %d of 100" % unit.stress)
		if u.key == "elementalist":
			var e: String = Data.ELEMENTS[u.attuned]
			out.append("[color=#%s]Attuned to %s[/color]" % [Data.ELEMENT_COLOR[e].to_html(false), e])
	else:
		var it := Combat.intent_of(u)
		if not it.is_empty():
			out.append("[i]%s: %s[/i]" % [it.name, it.text])
		for t in Data.ENEMIES.get(String(u.get("key", "")), {}).get("traits", []):
			var tt: String = t.get("text", "")
			if t.get("on", "") == "hit":
				tt = tt.trim_suffix(".") + " (at most %d times a round)." % Combat.TRIGGER_LIMIT
			out.append("[b]%s[/b]: %s" % [t.get("name", ""), tt])
	return out

func _fill_slip() -> void:
	for c in _slip.get_children():
		_slip.remove_child(c)
		c.queue_free()
	var k := UiStyle.read_scale()
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 1)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_slip.add_child(v)
	v.add_child(UiStyle.label("%s   %d of %d" % [u.name, unit.hp, unit.max_hp], int(19 * k), UiStyle.font_sc))
	for l in lines():
		var t := UiStyle.rich(int(16 * k))
		t.custom_minimum_size = Vector2(290.0 * k, 0)
		t.text = l
		t.mouse_filter = Control.MOUSE_FILTER_IGNORE
		v.add_child(t)
	_place_slip()
	_place_slip.call_deferred()   # once its text knows its height

func _place_slip() -> void:
	if _slip == null or not is_instance_valid(_slip) or not is_inside_tree():
		return
	_slip.reset_size()
	# beside the figure, its foot level with the feet: never over a hand, a vial or the fighter itself
	var at := get_global_transform() * Vector2(0, -10.0)
	var half: float = unit.sprite_size.x * 0.40 * unit.main.board_scale() + 10.0
	var out := 1.0 if at.x > 800.0 else -1.0        # towards the edge of the stage where it fits, else towards the middle
	var x: float = at.x + half if out > 0.0 else at.x - half - _slip.size.x
	if x < 6.0 or x + _slip.size.x > 1594.0:
		x = at.x - half - _slip.size.x if out > 0.0 else at.x + half
	_slip.global_position = Vector2(clampf(x, 6.0, 1594.0 - _slip.size.x), maxf(at.y - _slip.size.y, 122.0))
