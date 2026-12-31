class_name SickbedView
extends Control
## The Empty Sickbed (Cole, 2026-12-30: "Do the one that's shown in the video"): an event that is a place. Somebody nursed the wounded here and left in a hurry; what is still of use is pressed where it
## lies, two things of the four, and what was taken is gone from the picture. The words are written on the wall, the mattress, the chest and the flags (LaidInk), a red lozenge before each thing that can
## be pressed; pointed at, a thing is lit and says what it does.
## The pictures and the places of everything: art/abbey_mock/ink3/sickbed_set.py -> assets/art/events/sickbed. The rules: Run.take_thing, the event "empty_sickbed" in data/run.json.
## It is built anew on RunUI's own screen after each thing taken, its buttons are RunUI's (co-op: the host chooses, as at every event).

const DIR := "res://assets/art/events/sickbed/"
const GOLD := Color("f0cc78")
const PALE := Color("f0e6d0")
const INK := Color("2c1a10")
const RED := Color("ff8454")
const RED_INK := Color("be2818")
const VIOLET := Color("b79ae0")
const LEAF := Color("a8dc92")
const FOOT_W := 712.0                    # the company's part of the picture's foot
## where a thing is pressed, stage px; the first that lies there answers
const HITS := {
	"bottle": [Rect2(808, 664, 92, 192), Rect2(720, 890, 300, 84)],
	"salve": [Rect2(932, 730, 330, 140), Rect2(1050, 890, 300, 84)],
	"chest": [Rect2(1088, 498, 460, 306)],
	"bed": [Rect2(154, 456, 760, 214), Rect2(528, 670, 280, 160)]}

var ui: RunUI
var n: Dictionary
var e: Dictionary
var words: Control
var lights := {}                         # id -> the light that comes to it
var does := {}                           # id -> what it does, written when it is pointed at
var vials := []                          # by living hero: [hp label, stress label]
var heroes := []                         # by living hero: his name's label
var _buttons := {}                       # id -> its buttons, for tests

static var _j := {}
static func place_of() -> Dictionary:
	if _j.is_empty():
		_j = Lighting._json(DIR + "place.json")
	return _j

static func there() -> bool:
	return ResourceLoader.exists(DIR + "ground.webp")

## `said`: what the last thing taken was like; `drink`: the bottle is in the hand, and somebody has to be named.
static func open(run_ui: RunUI, node: Dictionary, said := "", drink := false, was := []) -> SickbedView:
	run_ui._next_place = "sickbed"
	run_ui._screen("", "", run_ui.STAGE_GROUND, true)
	for c in run_ui.screen.get_children():      # the picture is the ground here: past its edges (a very wide window) Stage goes on with it
		c.visible = false
	var v := SickbedView.new()
	v.ui = run_ui
	v.n = node
	v.e = Run.event_for(node)
	v.name = "Sickbed"
	v.size = Vector2(1600, 1000)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	run_ui.screen.add_child(v)
	v._build(said, drink, was)
	return v

func left() -> int:
	return Run.things_left(n)

func _build(said: String, drink: bool, was: Array) -> void:
	var J := place_of()
	var got: Array = n.get("taken", [])
	_pic("ground", J.ground)
	if not got.has("chest"):
		_pic("stuff", J.stuff)
	var near := "%d%d" % [int(not got.has("bottle")), int(not got.has("salve"))]
	if near != "00":
		_pic("near_" + near, J.near)
	for id in HITS:
		if not got.has(id):
			var l := _pic("lit_" + id, J.lit[id])
			var m := CanvasItemMaterial.new()
			m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
			l.material = m
			l.modulate.a = 1.0 if drink and id == "bottle" else 0.0
			lights[id] = l
	_dusk()
	_sides()
	words = Control.new()
	words.size = size
	words.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(words)
	var ink := LaidInk.new().setup(self, [words])
	ink.nets = [J.nets.wall, J.nets.bed, J.nets.chest, J.nets.bottle, J.nets.salve]
	ink.fine = 2.2
	ink.grain = 0.4
	ink.deaf = true                      # what is pressed is the thing, not its words
	add_child(ink)
	_write(said, drink, got)
	_company(drink, was)
	_presses(drink, got)

func _pic(f: String, r: Array) -> TextureRect:
	var t := TextureRect.new()
	t.name = f
	t.texture = load(DIR + f + ".webp") if ResourceLoader.exists(DIR + f + ".webp") else null
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	t.position = Vector2(r[0], r[1])
	t.size = Vector2(r[2], r[3])
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.set_meta("no_flair", true)
	add_child(t)
	return t

## Toward the picture's foot the light falls off, so that the company's names read there.
func _dusk() -> void:
	var gr := Gradient.new()
	gr.set_color(0, Color(0.03, 0.022, 0.02, 0.0))
	gr.set_color(1, Color(0.03, 0.022, 0.02, 0.72))
	var gt := GradientTexture2D.new()
	gt.gradient = gr
	gt.fill_from = Vector2(0, 0)
	gt.fill_to = Vector2(0, 1)
	var t := TextureRect.new()
	t.texture = gt
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.position = Vector2(0, 850)
	t.size = Vector2(1600, 150)
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.set_meta("no_flair", true)
	add_child(t)
	Stage.bleed(t, Stage.SIDES | Stage.BOTTOM)

## A window wider than the picture: it goes over into the dark at its sides, not to a cut edge.
func _sides() -> void:
	var r: Array = place_of().ground
	if Stage.vs.x <= float(r[2]) + 1.0:
		return
	for left_ in [true, false]:
		var gr := Gradient.new()
		gr.set_color(0, Color(0.045, 0.035, 0.03, 1.0))
		gr.set_color(1, Color(0.045, 0.035, 0.03, 0.0))
		var gt := GradientTexture2D.new()
		gt.gradient = gr
		gt.fill_from = Vector2(0 if left_ else 1, 0)
		gt.fill_to = Vector2(1 if left_ else 0, 0)
		var t := TextureRect.new()
		t.texture = gt
		t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		t.size = Vector2(170, r[3])
		t.position = Vector2(r[0] - 1.0 if left_ else r[0] + r[2] - 169.0, r[1])
		t.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.set_meta("no_flair", true)
		add_child(t)
		var past := ColorRect.new()              # and past it the same dark
		past.color = Color(0.045, 0.035, 0.03)
		past.size = Vector2((Stage.vs.x - r[2]) * 0.5 + 40.0, r[3])
		past.position = Vector2(r[0] - past.size.x if left_ else r[0] + r[2], r[1])
		past.mouse_filter = Control.MOUSE_FILTER_IGNORE
		past.set_meta("no_flair", true)
		add_child(past)

# ================================================================== words
static var _wide: FontVariation
## The small capitals with more room between the words: seen at a slant they run together.
static func wide() -> FontVariation:
	if _wide == null:
		_wide = FontVariation.new()
		_wide.base_font = UiStyle.font_sc
		_wide.spacing_space = 5
		_wide.spacing_glyph = 1
	return _wide

func _lozenge(on: Control, at: Vector2, k: float, col: Color) -> void:
	var z := Polygon2D.new()
	z.polygon = PackedVector2Array([Vector2(-k, 0), Vector2(0, -k), Vector2(k, 0), Vector2(0, k)])
	z.color = col
	z.antialiased = true
	z.position = at
	on.add_child(z)

func _say(t: String, mid: Vector2, fs: int, f: FontFile, col: Color, w: float, on: Control = null) -> Label:
	var l := UiStyle.label(t, fs, f, col)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	if col != INK:
		l.add_theme_color_override("font_outline_color", Color(0.055, 0.03, 0.02, 0.6))
		l.add_theme_constant_override("outline_size", 5)
	l.set_meta("no_flair", true)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	(on if on != null else words).add_child(l)
	l.size = Vector2(w, fs + 8)
	l.position = mid - Vector2(w / 2.0, 0)
	return l

## A thing's name with the lozenge before it, and under it, once it is pointed at, what it does.
func _name(id: String, mid: Vector2, fs: int, col: Color, w: float, gap: float, mark := true) -> void:
	var o := _option(id)
	var l := _say(String(o.label), mid, fs, UiStyle.font_sc, col, w)
	l.add_theme_font_override("font", wide())
	var half := wide().get_string_size(String(o.label), HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x / 2.0
	if mark:
		_lozenge(l, Vector2(w / 2.0 - half - fs * 0.50, l.size.y * 0.56), fs * 0.20, RED_INK if col == INK else RED)
	var d := _say(String(o.does), mid + Vector2(0, gap), int(fs * 0.86), UiStyle.font_it, col if col == INK else PALE, w)
	d.modulate.a = 1.0 if left() > 0 and id == "bottle" and lights.has(id) and lights[id].modulate.a > 0.5 else 0.0
	does[id] = d

func _option(id: String) -> Dictionary:
	for o in e.options:
		if o.id == id:
			return o
	return {}

func _write(said: String, drink: bool, got: Array) -> void:
	_say(String(e.title), Vector2(860, 22), 42, UiStyle.font_sc, GOLD, 520.0)
	var time: String = ["Nothing else here is worth the time.", "There is time for one thing more.", "There is time to take two things."][mini(left(), 2)]
	var tx := (said if said != "" else String(e.text)) if got.is_empty() or said != "" else ""
	var l := _say("", Vector2(860, 78), 26, UiStyle.font_it, PALE, 430.0)
	l.name = "Said"
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART      # before it has words, or it stays as wide as they are on one line
	l.size = Vector2(430, 120)
	l.text = "Who drinks it?" if drink else (tx + "\n" + time).strip_edges()
	var can := left() > 0
	for q in [["bed", Vector2(310, 482), 31, INK, 376.0, 33.0], ["chest", Vector2(1326, 507), 25, GOLD, 296.0, 28.0], ["bottle", Vector2(870, 892), 31, GOLD, 296.0, 35.0], ["salve", Vector2(1200, 892), 31, GOLD, 296.0, 35.0]]:
		if can and not got.has(q[0]) and (not drink or q[0] == "bottle"):
			_name(q[0], q[1], q[2], q[3], q[4], q[5], not drink)

# ================================================================== the company at the foot
func _company(drink: bool, was: Array) -> void:
	var hs := Run.living()
	var many := hs.size() > 3              # four stand closer
	var step := FOOT_W / maxf(3.0, hs.size())
	for i in hs.size():
		var h: Dictionary = hs[i]
		var x := 10.0 + step * i
		var c := Control.new()
		c.name = "Hero%d" % i
		c.position = Vector2(x, 886)
		c.scale = Vector2.ONE * (0.76 if many else 0.88)
		c.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(c)
		var tx := 74.0 if many else 100.0
		var o := TextureRect.new()
		o.texture = load("res://assets/art/ui/portraits/%s.png" % h.key)
		o.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		o.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		o.size = Vector2(84, 101) if many else Vector2(108, 130)
		o.position = Vector2(-10, 0)
		var fm := ShaderMaterial.new()
		fm.shader = load("res://shaders/foot_fade.gdshader")
		fm.set_shader_parameter("side", 0.84)
		o.material = fm
		o.mouse_filter = Control.MOUSE_FILTER_IGNORE
		o.set_meta("no_flair", true)
		c.add_child(o)
		var nm := _line(String(h.name).get_slice(" ", 0), Vector2(tx, 9), 23, UiStyle.font_sc, GOLD if drink else PALE, c, step / c.scale.x - tx - 14.0)
		if drink:                              # these are pressed now, and nothing else
			_lozenge(c, Vector2(tx - 9.0, 27), 6.0, RED)
		else:
			nm.clip_text = true
		heroes.append(nm)
		vials.append(_ampoules(h, Vector2(tx - 2.0, 38), c, was[i] if i < was.size() else []))
		if i < was.size():
			_risen(c, tx, h, was[i])

func _line(t: String, at: Vector2, fs: int, f: FontFile, col: Color, on: Control, w: float) -> Label:
	var l := _say(t, at + Vector2(w / 2.0, 0), fs, f, col, w, on)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_LEFT
	l.add_theme_color_override("font_outline_color", Color(0.03, 0.02, 0.02, 0.88))
	return l

## Blood over stress, with their figures; `old`: [hp, stress] before the last thing taken, from which they move.
func _ampoules(h: Dictionary, at: Vector2, on: Control, old: Array) -> Array:
	var most := float(Run.max_hp(h))
	var out := []
	for b in [["hp", 0.0, h.hp / most, "%d/%d" % [int(h.hp), int(most)], (old[0] / most) if not old.is_empty() else -1.0], ["stress", 24.0, h.stress / 200.0, str(int(h.stress)), (old[1] / 200.0) if not old.is_empty() else -1.0]]:
		var bar := InkBar.make(b[0], at + Vector2(0, b[1]), Vector2(104, 24), clampf(b[4] if b[4] >= 0.0 else b[2], 0.0, 1.0), false, false)
		on.add_child(bar)
		if b[4] >= 0.0:
			bar.seep_to(clampf(b[2], 0.0, 1.0))
		var l := _line(b[3], at + Vector2(109, b[1]), 18, UiStyle.font_sc, PALE if b[0] == "hp" else VIOLET, on, 80.0)
		l.set_meta("bar", bar)
		out.append(l)
	return out

## What the last thing did for a hero, over his figures, for a moment.
func _risen(c: Control, tx: float, h: Dictionary, old: Array) -> void:
	for q in [[int(h.hp) - int(old[0]), "%+d", LEAF], [int(h.stress) - int(old[1]), "%+d stress", VIOLET]]:
		if q[0] == 0:
			continue
		var l := _line(q[1] % q[0], Vector2(tx + 104, -22), 24, UiStyle.font_it, q[2], c, 120.0)
		l.name = "Risen"
		if DisplayServer.get_name() == "headless":
			return
		var tw := l.create_tween()
		tw.tween_property(l, "position:y", -34.0, 0.5).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
		tw.tween_interval(1.6)
		tw.tween_property(l, "modulate:a", 0.0, 0.5)
		return

# ================================================================== what is pressed
func _presses(drink: bool, got: Array) -> void:
	if drink:
		var hs := Run.living()
		var step := FOOT_W / maxf(3.0, hs.size())
		for i in hs.size():
			var h: Dictionary = hs[i]
			var gain := mini(Run.max_hp(h), int(h.hp) + Run.heal_of(h, 30))
			var b := ui._btn(String(h.name), Vector2(8 + step * i, 886), Vector2(step - 6.0, 112), func(): _take("bottle", h), null, "")
			CampView._clear(b)
			var k := i
			b.mouse_entered.connect(func():
				vials[k][0].text = "%d → %d" % [int(h.hp), gain]
				vials[k][0].add_theme_color_override("font_color", LEAF))
			b.mouse_exited.connect(func():
				vials[k][0].text = "%d/%d" % [int(h.hp), Run.max_hp(h)]
				vials[k][0].add_theme_color_override("font_color", PALE))
		_link("Put it back", func(): SickbedView.open(ui, n, _last()))
		return
	if left() > 0:
		for id in ["bed", "chest", "salve", "bottle"]:
			if got.has(id):
				continue
			_buttons[id] = []
			for r in HITS[id]:
				var i: String = id
				var b := ui._btn(String(_option(id).label), r.position, r.size, func(): _pressed(i), null, "")
				CampView._clear(b)
				b.mouse_entered.connect(point.bind(i, true))
				b.mouse_exited.connect(point.bind(i, false))
				if not _buttons[id].is_empty():      # its written name is pressed too, but to the keys the thing is one stop
					b.set_meta("walk_skip", true)
				_buttons[id].append(b)
	_link("Walk on", func(): ui._done_node(""))

func _last() -> String:
	var got: Array = n.get("taken", [])
	return String(_option(got[-1]).after) if not got.is_empty() else ""

## The light goes to a thing, and what it does is written under its name.
func point(id: String, on: bool) -> void:
	if not lights.has(id):
		return
	if on:
		Sfx.play("ui.hover", {"vol_db": -8.0})
	for q in [lights[id], does.get(id)]:
		if q == null or not is_instance_valid(q):
			continue
		if TableView.still_eye():
			q.modulate.a = 1.0 if on else 0.0
		else:
			q.create_tween().tween_property(q, "modulate:a", 1.0 if on else 0.0, 0.16)

func _pressed(id: String) -> void:
	if id == "bottle" and Run.living().size() > 1:
		Sfx.play("ui.toggle")
		SickbedView.open(ui, n, "", true)
		return
	_take(id)

func _take(id: String, h := {}) -> void:
	var was := Run.living().map(func(q): return [int(q.hp), int(q.stress)])
	var res := Run.take_thing(n, id, h)
	if res.is_empty():
		return
	Sfx.play({"salve": "infirmary.treat", "bottle": "heal", "bed": "camp.rest", "chest": "card.pick"}.get(id, "ui.toggle"))
	Telemetry.event("sickbed", id)
	SickbedView.open(ui, n, String(res.text), false, was)

func _link(t: String, cb: Callable) -> Button:
	var b := ui._btn(t, Vector2(1368, 926), Vector2(210, 44), cb)
	CampView._clear(b)
	b.add_theme_font_override("font", UiStyle.font_it)
	b.add_theme_font_size_override("font_size", 30)
	b.add_theme_color_override("font_color", GOLD if left() == 0 else PALE)
	b.add_theme_color_override("font_hover_color", GOLD)
	b.add_theme_color_override("font_disabled_color", Color(PALE, 0.45))
	b.add_theme_color_override("font_outline_color", Color(0.03, 0.02, 0.02, 0.88))
	b.add_theme_constant_override("outline_size", 7)
	b.alignment = HORIZONTAL_ALIGNMENT_LEFT
	b.icon = load("res://assets/art/ui/ink/hand_r.png")
	b.add_theme_constant_override("icon_max_width", 38)
	b.add_theme_color_override("icon_normal_color", PALE)
	b.add_theme_color_override("icon_hover_color", GOLD)
	return b
