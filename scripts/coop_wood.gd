class_name CoopWood
extends RefCounted
## The boards, planks and irons of co-op's screens (2026-12-26): the hanging company sign (hub.gd), the gate under "Play
## Together" (coop_gate.gd) and the house rules (host_rules.gd). All are solids drawn by art/abbey_mock/ink3/coop_signs.py
## (`parts`), each on clear ground, with its place on the stage in parts.json. Words are written here, by the game.

const DIR := "res://assets/art/coop/"
const CUT := Color("120b06")                 # letters cut into a sign, with the wood's lit lip under them
const LIP := Color(0.93, 0.80, 0.57, 0.47)
const CREAM := Color("f0e2c4")
const CREAM_IT := Color("deccaa")
const GILT := Color("ecd6a0")
const DIM := Color(0.70, 0.63, 0.51, 0.92)
static var _at := {}

static func at(name: String) -> Rect2:
	if _at.is_empty():
		_at = Data._load_json(DIR + "parts.json")
	var r: Array = _at[name]
	return Rect2(r[0], r[1], r[2], r[3])

## A part where it was drawn, or moved by `by`.
static func pic(on: Node, name: String, by := Vector2.ZERO) -> TextureRect:
	var t := TextureRect.new()
	t.texture = load(DIR + name + ".webp")
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_SCALE
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var r := at(name)
	t.position = r.position + by
	t.size = r.size
	on.add_child(t)
	return t

## Words in `r`, made smaller until they fit its width. `how`: "cut" (dark, into the wood), "cream", "it" (cream, quieter),
## "gilt" (what can be pressed), "dim".
static func word(on: Node, text: String, r: Rect2, fs: int, how := "cream", align := HORIZONTAL_ALIGNMENT_CENTER, font: FontFile = null) -> Label:
	if font == null:
		font = UiStyle.font_it if how == "it" else UiStyle.font_sc
	var l := UiStyle.label(text, fs, font, {"cut": CUT, "cream": CREAM, "it": CREAM_IT, "gilt": GILT, "dim": DIM}[how])
	l.set_meta("fs", fs)
	if how == "cut":
		l.add_theme_color_override("font_shadow_color", LIP)
		l.add_theme_constant_override("shadow_offset_x", 1)
		l.add_theme_constant_override("shadow_offset_y", 1)
	else:
		l.add_theme_color_override("font_outline_color", Color(0.05, 0.03, 0.016, 0.85))
		l.add_theme_constant_override("outline_size", 5)
		l.add_theme_color_override("font_shadow_color", Color(0.05, 0.03, 0.016, 0.55))
		l.add_theme_constant_override("shadow_offset_x", 0)
		l.add_theme_constant_override("shadow_offset_y", 2)
	l.horizontal_alignment = align
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.position = r.position
	l.size = r.size
	l.clip_text = true
	l.set_meta("no_flair", true)      # cut and painted long ago, not written in as we look (UiFlair)
	on.add_child(l)
	fit(l, text)
	return l

static func fit(l: Label, text: String) -> void:
	l.text = text
	var f := l.get_theme_font("font")
	var fs := int(l.get_meta("fs", 20))
	while fs > 12 and f.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > l.size.x - 2.0:
		fs -= 1
	l.add_theme_font_size_override("font_size", fs)

## A thing that is pressed: the picture `t` (or none) brightens under the pointer and gives a little when pressed.
static func press(on: Node, r: Rect2, cb: Callable, shown: Array = [], tip := "") -> Button:
	var b := Button.new()
	b.position = r.position
	b.size = r.size
	b.tooltip_text = tip
	b.focus_mode = Control.FOCUS_NONE
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	for st in ["normal", "hover", "pressed", "focus", "disabled", "hover_pressed"]:
		b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
	b.pressed.connect(func(): cb.call(b) if cb.get_argument_count() == 1 else cb.call())
	on.add_child(b)
	var home := shown.map(func(n): return n.position)
	var look := func(lit: float, down: float):
		for i in shown.size():
			if is_instance_valid(shown[i]):
				shown[i].self_modulate = Color(lit, lit, lit)
				shown[i].position = home[i] + Vector2(0, down)
	b.mouse_entered.connect(func(): if not b.disabled: look.call(1.22, 0.0))
	b.mouse_exited.connect(func(): look.call(1.0, 0.0))
	b.button_down.connect(func():
		look.call(0.94, 1.5)
		var h := CoopHang.of(b)
		if h != null:      # what hangs gives under the hand
			h.push(0.05 if b.position.x + b.size.x / 2.0 < h.top.x else -0.05))
	b.button_up.connect(func(): look.call(1.22 if b.is_hovered() else 1.0, 0.0))
	return b

## A part that is pressed, with its word on it.
static func button(on: Node, name: String, text: String, fs: int, cb: Callable, by := Vector2.ZERO, how := "gilt", tip := "", room := Rect2(), tight := 10.0) -> Button:
	var t := pic(on, name, by)
	var r := room if room.size.x > 0.0 else Rect2(t.position, t.size)
	var l := word(on, text, r.grow_individual(-tight, 0, -tight, 0), fs, how)
	var b := press(on, r, cb, [t, l], tip)
	b.text = ""
	b.set_meta("label", l)
	return b

## For what cannot be taken back: the first press asks (`ask` stands on the board a few seconds), the second is a yes.
static func sure(b: Button, ask: String) -> bool:
	if b.has_meta("asked"):
		return Time.get_ticks_msec() - int(b.get_meta("asked")) > 400      # the second press of a double click is no yes
	b.set_meta("asked", Time.get_ticks_msec())
	var l: Label = b.get_meta("label")
	var was := l.text
	fit(l, ask)
	var tw := b.create_tween()
	tw.tween_interval(3.5)
	tw.tween_callback(func():
		b.remove_meta("asked")
		fit(l, was))
	return false

## A hero's likeness in an iron ring about `middle` (the ring's picture has its own dark ground, so it lies under).
static func face(on: Node, h: Dictionary, middle: Vector2, k := 1.0) -> void:
	var ring := pic(on, "sign_ring")
	ring.size *= k
	ring.position = middle - ring.size / 2.0
	var r := 17.0 * k
	var t := TextureRect.new()
	t.texture = UiFlair.hero_face(h)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	t.size = Vector2(r, r) * 2.0
	t.position = middle - Vector2(r, r)
	t.tooltip_text = String(h.get("name", ""))
	t.mouse_filter = Control.MOUSE_FILTER_PASS
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/coop_face.gdshader")
	m.set_shader_parameter("box", t.size)
	t.material = m
	on.add_child(t)
