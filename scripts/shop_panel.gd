class_name ShopPanel
extends Control
## One keeper's object seen close, with the shop laid over it. Every panel shares the frame: the title plate,
## the ostia dish, the iron ring that closes it, and a line along the bottom where the keeper speaks.
## shop: guesthouse, almonry, smithy, infirmarium, cellarium, sacristy, scriptorium, chapter, or company.

var hub: Node
var shop := ""
var focus := -1
var L: Dictionary = {}
var body: Control
var line_l: Label
var ostia_l: Label
var sel_hero := -1
var sel: Dictionary = {}       # the selected thing: {kind: armoury|worn|rune|relic|foe|world|page, ...}
var tab := "bestiary"
var page := 0
var case_tray := 0              # which tray of the relic case is showing (eighteen compartments each)
var msg := ""
var press_at := Vector2.ZERO      # where the last control was pressed (coins fly from or to it)
var ostia_before := -1            # the purse when it was pressed
var glow: TextureRect             # the keeper's lamp over the object, flickering
var glow_a := 0.0
var flick := 0.0
var amb_t := 0.0

const INK := Color("2b1d12")
const RUBRIC := Color("8a1a14")
const GILT := Color("a9822f")
const BROWN := Color("5a4030")
const CREAM := Color("f1e2c0")
const CHALK := Color("dcdcd2")
const UI := "res://assets/art/ui/"
const SHOP_UI := "res://assets/art/ui/shop/"
## Each keeper's controls are made of what they work with (2026-12-02 UI pass): Hild, Ide and Aldric answer with iron
## plates, Fenn, Wenna, Lucan and the Hosteller with parchment tags on twine, Godric with his chalk slate.
const STYLE := {"smithy": "plate", "sacristy": "plate", "chapter": "plate", "almonry": "tag", "infirmarium": "tag",
	"scriptorium": "tag", "guesthouse": "tag", "company": "tag", "cellarium": "slate"}
const STYLE_PAD := {"plate": [21.0, 21.0], "tag": [31.0, 9.0], "slate": [10.0, 10.0]}   # from each end to the words, at full scale
## The light each object is seen by: [x, y, radius, colour, strength], how much it flickers, and what moves in it.
const AMB := {
	"smithy": {"light": [1012, 700, 560, Color(1.0, 0.5, 0.2), 0.3], "flick": 0.3, "embers": [1012, 706]},
	"infirmarium": {"light": [760, 180, 1000, Color(0.85, 0.9, 1.0), 0.14], "flick": 0.03},
	"almonry": {"light": [400, 420, 900, Color(1.0, 0.78, 0.5), 0.22], "flick": 0.14, "candle": [[146, 302]]},
	"cellarium": {"light": [640, 240, 900, Color(1.0, 0.76, 0.48), 0.16], "flick": 0.12},
	"sacristy": {"light": [800, 160, 900, Color(1.0, 0.82, 0.55), 0.2], "flick": 0.1},
	"scriptorium": {"light": [300, 760, 900, Color(1.0, 0.78, 0.5), 0.24], "flick": 0.14, "candle": [[116, 838]]},
	"chapter": {"light": [800, 700, 1000, Color(1.0, 0.8, 0.55), 0.18], "flick": 0.12, "candle": [[120, 844], [1480, 844]]},
	"guesthouse": {"light": [120, 850, 1000, Color(1.0, 0.72, 0.42), 0.3], "flick": 0.18, "candle": [[114, 818]]},
}
const TITLES := {"guesthouse": ["The Hosteller", "The guest book"], "almonry": ["Brother Fenn", "The ledger"], "smithy": ["Mother Hild", "The anvil"],
	"infirmarium": ["Sister Wenna", "The treatment table"], "cellarium": ["Godric", "The tally board"], "sacristy": ["Sister Ide", "The relic case"],
	"scriptorium": ["Brother Lucan", "The Codex"], "chapter": ["Prior Aldric", "The charter"], "company": ["The company", "At the cross"]}
## The size on the shelf of one of each of the goods (cel_*.png, art/party/ink3d/panels/goods.py), whatever its density.
const CEL := {"food": Vector2(112, 84), "light": Vector2(60, 120), "medicine": Vector2(70, 130), "tools": Vector2(150, 110)}
const SLOT_NAMES := {"weapon": "Weapon", "armor": "Armour", "trinket1": "Trinket", "trinket2": "Trinket"}
const ROMAN := ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"]

func _ready() -> void:
	size = Vector2(1600, 1000)
	mouse_filter = Control.MOUSE_FILTER_STOP
	var all: Dictionary = Lighting._json(UI + "panels/layout.json")
	var art := "guesthouse" if shop == "company" else shop
	L = all.get(art, {})
	var bg := TextureRect.new()
	bg.texture = load(UI + "panels/%s.webp" % art)
	Stage.centre(bg, Vector2(2400, 1250))   # painted past the stage: its veil reaches the window's edges
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(bg)
	_ambience(art)
	var tt: Array = TITLES[shop]
	var title := _lbl("%s  ·  %s" % [tt[0], tt[1]], Vector2(L.title[0] - 300, L.title[1] - 24), Vector2(600, 48), 30, _bl("%s %s" % [tt[0], tt[1]]), Color("e8d4a0"), HORIZONTAL_ALIGNMENT_CENTER, self)
	_shadow(title)
	# the dish holds ostia wafers, the same coin every price is shown in (review: the badges read as dice)
	for o in [Vector2(-34, -10), Vector2(-6, -16), Vector2(20, -8), Vector2(-14, 2), Vector2(8, 4)]:
		var w := TextureRect.new()
		w.texture = load(SHOP_UI + "wafer.png")
		w.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		w.size = Vector2(30, 30)
		w.pivot_offset = Vector2(15, 15)
		w.rotation = o.x * 0.05
		w.position = Vector2(L.dish[0], L.dish[1]) + o - Vector2(15, 15)
		w.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(w)
	ostia_l = _lbl("", Vector2(L.dish[0] - 90, L.dish[1] + 22), Vector2(180, 30), 20, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_CENTER, self)
	_shadow(ostia_l)
	var close := Button.new()
	close.flat = true
	close.position = Vector2(L.close[0] - 34, L.close[1] - 34)
	close.size = Vector2(68, 68)
	close.tooltip_text = "Step away (Esc)"
	close.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	close.pressed.connect(func(): hub.close_panel())
	# the iron ring warms when the pointer is on it, so it reads as the way out (review: it did not look clickable)
	var rg := TextureRect.new()
	rg.texture = load(SHOP_UI + "light.png")
	rg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	rg.size = Vector2(120, 120)
	rg.position = Vector2(L.close[0] - 60, L.close[1] - 66)
	var rm := CanvasItemMaterial.new()
	rm.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	rg.material = rm
	rg.modulate = Color(1.0, 0.7, 0.4, 0.0)
	rg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(rg)
	close.mouse_entered.connect(func(): rg.create_tween().tween_property(rg, "modulate:a", 0.55, 0.15))
	close.mouse_exited.connect(func(): rg.create_tween().tween_property(rg, "modulate:a", 0.0, 0.2))
	add_child(close)
	line_l = _lbl("", Vector2(572, 950), Vector2(456, 32), 18, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER, self)
	_shadow(line_l)
	body = Control.new()
	body.size = size
	body.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(body)
	if focus >= 0:
		sel_hero = focus
	elif not Run.meta.roster.is_empty():
		sel_hero = int(Run.meta.roster[0].id)
	var kp: Dictionary = Abbey.A.keepers.get(shop, {})
	msg = ("\"%s\"" % Tale.hello(shop, true)) if not kp.is_empty() else "Click a hero to take them in or leave them behind. Two to four go through the door."
	refresh()
	_built = true
	UiFeel.shop_shown()
	_settle_in()

func _gui_input(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_RIGHT:
		hub.close_panel()

## Draws the panel's contents again. What did not change stays still; what did passes over (UiFlair.pass_over).
var _built := false
func refresh() -> void:
	if _built:
		UiFlair.pass_over(self, 0.2)
	for c in body.get_children():
		c.queue_free()
	UiFeel.count(ostia_l, "ostia", int(Run.meta.ostia), "%d ostia")
	line_l.text = msg
	# the footer sits between two iron studs: shrink long lines to fit rather than run over them
	var fsz := 18
	while fsz > 12 and UiStyle.font_it.get_string_size(msg, HORIZONTAL_ALIGNMENT_LEFT, -1, fsz).x > 450:
		fsz -= 1
	line_l.add_theme_font_size_override("font_size", fsz)
	call("_build_" + shop)

## Runs a shop action, shows its result on the keeper's line and redraws the panel. Ostia spent go from the dish to
## what was bought; ostia taken (a sale) come from it to the dish.
func act(result: String) -> void:
	if result != "":
		msg = result
	var before := ostia_before
	refresh()
	if before >= 0 and before != int(Run.meta.ostia):
		var spent: bool = int(Run.meta.ostia) < before
		var work := String({"smithy": "forge.upgrade", "infirmarium": "infirmary.treat", "chapter": "recruit"}.get(shop, ""))
		if spent and work != "":
			Sfx.play(work)
		UiFeel.money_sound(before - int(Run.meta.ostia), true)
	UiFeel.shop_act(shop, before, Vector2(L.dish[0], L.dish[1]), press_at if press_at != Vector2.ZERO else Vector2(800, 500),
		Vector2(L.anvil[0] + L.anvil[2] / 2.0 + 20.0, 640) if shop == "smithy" else Vector2(-1, -1))
	ostia_before = -1

func _process(delta: float) -> void:
	amb_t += delta
	for w in get_tree().get_nodes_in_group("aching"):
		(w as CanvasItem).modulate.a = 0.775 + 0.225 * cos(amb_t * TAU / 2.2)
	if glow:
		var n := 0.55 * sin(amb_t * 7.3) + 0.3 * sin(amb_t * 13.1 + 1.7) + 0.15 * sin(amb_t * 23.0)
		glow.modulate.a = glow_a * (1.0 + flick * n)

# ================================================================== the object's light, and its coming and going
## The keeper's lamp (or the forge, or the window) over the object, a darkening toward the edges, and what drifts in
## the light: dust everywhere, sparks over the anvil, a live flame on the guest book's candle.
func _ambience(art: String) -> void:
	var a: Dictionary = AMB.get(art, {})
	var vig := TextureRect.new()
	var g := GradientTexture2D.new()
	g.fill = GradientTexture2D.FILL_RADIAL
	g.fill_from = Vector2(0.5, 0.5)
	g.fill_to = Vector2(1.08, 1.08)
	var gr := Gradient.new()
	gr.set_color(0, Color(0, 0, 0, 0))
	gr.set_color(1, Color(0.02, 0.01, 0.0, 0.55))
	gr.add_point(0.55, Color(0, 0, 0, 0.0))
	g.gradient = gr
	g.width = 256
	g.height = 160
	vig.texture = g
	vig.size = size
	Stage.bleed(vig)
	vig.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(vig)
	if a.has("light"):
		var l: Array = a.light
		glow = TextureRect.new()
		glow.texture = load(SHOP_UI + "light.png")
		glow.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		glow.size = Vector2(l[2], l[2]) * 2.0
		glow.position = Vector2(l[0], l[1]) - Vector2(l[2], l[2])
		var m := CanvasItemMaterial.new()
		m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		glow.material = m
		glow.self_modulate = l[3]
		glow_a = float(l[4])
		glow.modulate.a = glow_a
		flick = float(a.get("flick", 0.1))
		glow.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(glow)
	UiFlair.motes(self, Rect2(120, 120, 1360, 760), 34)
	if a.has("embers"):
		var e: Array = a.embers
		var cp := CPUParticles2D.new()
		cp.position = Vector2(e[0], e[1])
		cp.amount = 22
		cp.lifetime = 2.2
		cp.direction = Vector2(0.2, -1)
		cp.spread = 22.0
		cp.initial_velocity_min = 30.0
		cp.initial_velocity_max = 90.0
		cp.gravity = Vector2(6, -18)
		cp.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
		cp.emission_rect_extents = Vector2(30, 6)
		cp.scale_amount_min = 1.2
		cp.scale_amount_max = 2.8
		var gg := Gradient.new()
		gg.set_color(0, Color(1.0, 0.85, 0.5, 1.0))
		gg.set_color(1, Color(1.0, 0.3, 0.05, 0.0))
		cp.color_ramp = gg
		var am := CanvasItemMaterial.new()
		am.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		cp.material = am
		add_child(cp)
	for c in a.get("candle", []):
		var fl := Sprite2D.new()
		fl.texture = load(SHOP_UI + "light.png")
		fl.position = Vector2(c[0], c[1])
		fl.scale = Vector2(0.03, 0.06)
		fl.modulate = Color(1.0, 0.85, 0.5, 0.95)
		var fm := CanvasItemMaterial.new()
		fm.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		fl.material = fm
		add_child(fl)
		var tw := fl.create_tween().set_loops()
		tw.tween_property(fl, "scale", Vector2(0.028, 0.068), 0.21).set_trans(Tween.TRANS_SINE)
		tw.tween_property(fl, "scale", Vector2(0.032, 0.056), 0.17).set_trans(Tween.TRANS_SINE)

## Everything laid on the object arrives a beat after it, row by row, as if set out by hand.
func _settle_in() -> void:
	var i := 0
	for c in body.get_children():
		if not (c is CanvasItem):
			continue
		var ci := c as CanvasItem
		var d := minf(0.012 * i, 0.4)
		var a0 := ci.modulate.a   # what is meant to be faint (an empty niche's Tooth) stays so
		ci.modulate.a = 0.0
		var tw := ci.create_tween()
		tw.tween_interval(0.16 + d)
		tw.tween_property(ci, "modulate:a", a0, 0.22)
		if c is Control:
			var cc := c as Control
			var p := cc.position
			cc.position = p + Vector2(0, 6)
			tw.parallel().tween_property(cc, "position", p, 0.3).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
		i += 1

# ================================================================== widgets
## A slip of paper for a note or a word of the keepers'.
static func sbox(_name: String, m: int) -> StyleBox:
	return UiStyle.tex_box("btn_parch", m, Vector2(m, m * 0.6))

static func make_button(text: String, pos: Vector2, sz: Vector2, cb: Callable, fs := 18) -> Button:
	var b := Button.new()
	b.text = text
	b.position = pos
	b.size = sz
	b.focus_mode = Control.FOCUS_NONE
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	var box := StyleBoxEmpty.new()
	box.content_margin_left = 8
	box.content_margin_right = 8
	for st in ["normal", "hover", "pressed", "disabled"]:
		b.add_theme_stylebox_override(st, box)
	b.set_meta("ink", "slip")
	InkFace.dress(b, "slip")
	b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	b.add_theme_font_override("font", UiStyle.font_sc)
	b.add_theme_font_size_override("font_size", fs)
	for k in ["font_color", "font_hover_color", "font_pressed_color"]:
		b.add_theme_color_override(k, INK)
	b.add_theme_color_override("font_hover_color", RUBRIC)
	b.add_theme_color_override("font_disabled_color", Color("3a2e22"))
	b.clip_text = true
	b.pressed.connect(cb)
	return b

func _turn_tray(d: int) -> void:
	case_tray += d
	refresh()

func _btn(text: String, pos: Vector2, sz: Vector2, cb: Callable, enabled := true, tip := "", fs := 17) -> Button:
	# a price ends the label ("Temper · 45"): it is shown as a number beside an ostia wafer, not as text
	var label := text
	var price := ""
	var m := RegEx.create_from_string("^(.*) · (\\d+)$").search(text)
	if m:
		label = m.get_string(1)
		price = m.get_string(2)
	var b := make_button(label, pos, sz, cb, fs)
	b.disabled = not enabled
	b.tooltip_text = tip
	_theme(b, price, fs)
	b.button_down.connect(func(): _pressed_at(b))
	body.add_child(b)
	return b

func _pressed_at(c: Control) -> void:
	press_at = c.get_global_rect().get_center() - global_position
	ostia_before = int(Run.meta.ostia)

## Dresses a button in its keeper's material, with the price on an ostia wafer at its right end.
func _theme(b: Button, price: String, fs: int) -> void:
	var st: String = STYLE.get(shop, "tag")
	if b.size.x < 70.0 and b.text.strip_edges() in ["‹", "›", "<", ">"]:
		# a page-turn on a book is a mark in the margin, not a tag (review: the arrows read as broken tags)
		Ink._clear(b)
		for k in ["normal", "hover", "pressed", "disabled", "focus"]:
			b.add_theme_stylebox_override(k, StyleBoxEmpty.new())
		b.add_theme_font_override("font", UiStyle.font_sc)
		b.add_theme_font_size_override("font_size", 34)
		b.add_theme_color_override("font_color", RUBRIC)
		b.add_theme_color_override("font_hover_color", Color("c8321e"))
		b.add_theme_color_override("font_pressed_color", RUBRIC)
		b.add_theme_color_override("font_disabled_color", Color(0.55, 0.45, 0.35, 0.5))
		return
	var right_pad := 0.0
	if price != "":
		right_pad = b.size.y * 0.5 + UiStyle.font_sc.get_string_size(price, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x + 12.0
	Ink._clear(b)   # out of its plain slip, into the keeper's own material
	b.set_meta("ink", st)
	InkFace.dress(b, st)
	var fit := InkBox.strip_scale(st, b.size.y)
	var sb := StyleBoxEmpty.new()
	sb.content_margin_left = STYLE_PAD[st][0] * fit if b.size.x > 80 else 4.0
	sb.content_margin_right = STYLE_PAD[st][1] * fit + right_pad if b.size.x > 80 else 4.0
	for name in ["normal", "hover", "pressed", "disabled"]:
		b.add_theme_stylebox_override(name, sb)
	var col: Color = {"plate": Color("eadfc6"), "tag": INK, "slate": Color("e6e6dc")}[st]
	var hov: Color = {"plate": Color("ffcf8a"), "tag": RUBRIC, "slate": Color("ffffff")}[st]
	var off: Color = {"plate": Color("968f83"), "tag": Color("5e5444"), "slate": Color("a9aba5")}[st]
	for k in ["font_color", "font_pressed_color"]:
		b.add_theme_color_override(k, col)
	b.add_theme_color_override("font_hover_color", hov)
	b.add_theme_color_override("font_disabled_color", off)
	if st != "tag":
		b.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.55))
		b.add_theme_constant_override("outline_size", 4)
	if st == "slate":
		b.add_theme_constant_override("outline_size", 2)
	if price != "":
		var d := b.size.y * 0.5
		var w := TextureRect.new()
		w.texture = load(SHOP_UI + "wafer.png")
		w.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		w.size = Vector2(d, d)
		w.position = Vector2(b.size.x - d - (15.0 if st == "plate" else 9.0) * fit, (b.size.y - d) / 2.0)
		w.mouse_filter = Control.MOUSE_FILTER_IGNORE
		if b.disabled:
			w.modulate = Color(0.6, 0.58, 0.55, 0.7)
		b.add_child(w)
		var n := _lbl(price, Vector2(0, 0), Vector2(w.position.x - 5.0, b.size.y), fs, UiStyle.font_sc, off if b.disabled else col, HORIZONTAL_ALIGNMENT_RIGHT, b)
		n.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		if st != "tag":
			n.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.55))
			n.add_theme_constant_override("outline_size", 4)
	# a tag swings on its twine when the pointer touches it
	if st == "tag" and not b.disabled:
		b.mouse_entered.connect(func():
			b.pivot_offset = Vector2(4, b.size.y / 2.0)
			var tw := b.create_tween()
			tw.tween_property(b, "rotation_degrees", -2.2, 0.12).set_trans(Tween.TRANS_SINE)
			tw.tween_property(b, "rotation_degrees", 0.0, 0.6).set_trans(Tween.TRANS_ELASTIC).set_ease(Tween.EASE_OUT))

## A wax seal: the order's way of saying yes. Price or word inside, a caption under it.
func _seal(c: Vector2, inner: String, cb: Callable, enabled := true, tip := "", d := 64.0) -> TextureButton:
	var b := TextureButton.new()
	b.texture_normal = load(UI + "seal.png")
	b.texture_disabled = load(UI + "seal_off.png")
	b.ignore_texture_size = true
	b.stretch_mode = TextureButton.STRETCH_SCALE
	b.size = Vector2(d, d)
	b.position = c - Vector2(d, d) / 2
	b.disabled = not enabled
	b.tooltip_text = tip
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND if enabled else Control.CURSOR_FORBIDDEN
	b.button_down.connect(func(): _pressed_at(b))
	b.pressed.connect(cb)
	body.add_child(b)
	_warm(b, UI + "seal_hover.png")
	var l := _lbl(inner, Vector2(0, 0), Vector2(d, d - 6), maxi(16, int(d * 0.34)) if inner.length() <= 3 else maxi(13, int(d * 0.22)), UiStyle.font_sc, Color("f6e6c8") if enabled else Color("a09888"), HORIZONTAL_ALIGNMENT_CENTER, b)
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	return b

## A picture button's look under the pointer, laid over it and faded in and out.
func _warm(b: TextureButton, tex: String) -> void:
	var w := TextureRect.new()
	w.texture = load(tex)
	w.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	w.set_anchors_preset(Control.PRESET_FULL_RECT)
	w.mouse_filter = Control.MOUSE_FILTER_IGNORE
	w.modulate.a = 0.0
	b.add_child(w)
	b.mouse_entered.connect(func():
		if not b.disabled:
			w.create_tween().tween_property(w, "modulate:a", 1.0, 0.11))
	b.mouse_exited.connect(func(): w.create_tween().tween_property(w, "modulate:a", 0.0, 0.14))

## An item slot: dark recess, iron corners, the icon inside.
func _slot(pos: Vector2, d: float, icon: String, cb: Callable, state := "", tip := "", dim := false, bare := false) -> TextureButton:
	var b := TextureButton.new()
	if bare:
		# a thing lying on its cushion (the relic case): no box round it, its shadow under it, a glow when chosen
		var sh := TextureRect.new()
		sh.texture = load(SHOP_UI + "light.png")
		sh.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		sh.modulate = Color(0, 0, 0, 0.55)
		sh.size = Vector2(d * 0.95, d * 0.34)
		sh.position = pos + Vector2(d * 0.03, d * 0.78)
		sh.mouse_filter = Control.MOUSE_FILTER_IGNORE
		body.add_child(sh)
		if state == "sel":
			var gl := TextureRect.new()
			gl.texture = load(SHOP_UI + "light.png")
			gl.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			var gm := CanvasItemMaterial.new()
			gm.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
			gl.material = gm
			gl.modulate = Color(1.0, 0.8, 0.45, 0.55)
			gl.size = Vector2(d, d) * 1.5
			gl.position = pos - Vector2(d, d) * 0.25
			gl.mouse_filter = Control.MOUSE_FILTER_IGNORE
			body.add_child(gl)
	else:
		b.texture_normal = load(UI + ("slot_sel" if state == "sel" else "slot") + ".png")
		if state != "sel":
			_warm(b, UI + "slot_hover.png")
	b.ignore_texture_size = true
	b.stretch_mode = TextureButton.STRETCH_SCALE
	b.position = pos
	b.size = Vector2(d, d)
	b.tooltip_text = tip
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	b.button_down.connect(func(): _pressed_at(b))
	b.pressed.connect(cb)
	body.add_child(b)
	# a thing picked up to look at: it lifts toward the eye
	b.mouse_entered.connect(func():
		b.pivot_offset = b.size / 2.0
		b.z_index = 1
		b.create_tween().tween_property(b, "scale", Vector2(1.08, 1.08), 0.14).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT))
	b.mouse_exited.connect(func():
		b.z_index = 0
		b.create_tween().tween_property(b, "scale", Vector2.ONE, 0.16))
	var word := tip.split(":")[0] if tip.contains(":") else ""
	if icon == "" and word in ["Weapon", "Armour", "Trinket"]:
		# an empty gear slot says what goes in it, faintly, like a chalk mark on the peg
		var g := _lbl(word, Vector2(0, d * 0.34), Vector2(d, d * 0.32), int(d * 0.2), UiStyle.font_sc, Color(0.9, 0.82, 0.68, 0.62), HORIZONTAL_ALIGNMENT_CENTER, b)
		g.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if icon != "":
		var t := _icon(icon, Vector2.ZERO if bare else Vector2(d * 0.1, d * 0.1), Vector2(d, d) if bare else Vector2(d * 0.8, d * 0.8), b)
		if dim:
			t.modulate = Color(0.45, 0.42, 0.4)
	return b

func _icon(id: String, pos: Vector2, sz: Vector2, parent: Node = null) -> TextureRect:
	var t := TextureRect.new()
	var p := UiStyle.icon_path(id)   # a relic not yet drawn shows the sealed bundle
	if p == "":
		p = "res://assets/art/icons/%s.png" % id
	t.texture = Lighting.tex_at(p)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	t.position = pos
	t.size = sz
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	(parent if parent else body).add_child(t)
	return t

func _portrait(key: String, pos: Vector2, sz: Vector2, framed := true, parent: Node = null, dim := false) -> TextureRect:
	var host: Node = parent if parent else body
	if framed:
		var mask := Panel.new()
		var sb := StyleBoxFlat.new()
		sb.bg_color = Color(0.08, 0.06, 0.05)
		sb.set_corner_radius_all(int(min(sz.x, sz.y) / 2))
		sb.corner_detail = 16
		mask.add_theme_stylebox_override("panel", sb)
		mask.clip_children = CanvasItem.CLIP_CHILDREN_AND_DRAW
		mask.position = pos
		mask.size = sz
		mask.mouse_filter = Control.MOUSE_FILTER_IGNORE
		host.add_child(mask)
		parent = mask
		pos = Vector2.ZERO
	var t := TextureRect.new()
	t.texture = Lighting.tex_at(UI + "portraits/%s.png" % key) if key != "" else null
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	t.position = pos
	t.size = sz
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if dim:
		t.modulate = Color(0.55, 0.5, 0.5)
	(parent if parent else body).add_child(t)
	if not framed:
		UiFlair.cameo(t, 1.0, false, false, true, 3.0)   # a lit engraved edge where no frame is painted
	if framed:
		var f := TextureRect.new()
		f.texture = load(UI + "portrait.png")
		f.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		f.position = parent.position - sz * 0.06
		f.size = sz * 1.12
		f.mouse_filter = Control.MOUSE_FILTER_IGNORE
		host.add_child(f)
	return t

func _lbl(text: String, pos: Vector2, sz: Vector2, fs := 17, font: FontFile = null, col := INK, align := HORIZONTAL_ALIGNMENT_LEFT, parent: Node = null) -> Label:
	# the font, wrapping and clipping are set before the text and the box: a label given its box first measured itself
	# in the default font, unwrapped, and widened past its box (text ran off pages and under the tabs; 2026-12-17)
	var l := Label.new()
	l.add_theme_font_override("font", font if font else UiStyle.font_rm)
	l.add_theme_font_size_override("font_size", fs)
	l.add_theme_color_override("font_color", col)
	l.horizontal_alignment = align
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART if (sz.y >= fs * 2.1 or text.contains("\n")) else TextServer.AUTOWRAP_OFF
	l.clip_text = true
	l.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS if l.autowrap_mode == TextServer.AUTOWRAP_OFF else TextServer.OVERRUN_NO_TRIMMING
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	l.text = text
	(parent if parent else body).add_child(l)
	l.position = pos
	l.size = sz
	l.ready.connect(func(): l.size = sz, CONNECT_ONE_SHOT)
	return l

func _rich(text: String, pos: Vector2, sz: Vector2, fs := 16, col := INK) -> RichTextLabel:
	var r := RichTextLabel.new()
	r.bbcode_enabled = true
	r.text = text
	r.position = pos
	r.size = sz
	r.scroll_active = false
	r.add_theme_font_override("normal_font", UiStyle.font_rm)
	r.add_theme_font_override("italics_font", UiStyle.font_it)
	r.add_theme_font_override("bold_font", UiStyle.font_sc)
	for k in ["normal_font_size", "italics_font_size", "bold_font_size"]:
		r.add_theme_font_size_override(k, fs)
	r.add_theme_color_override("default_color", col)
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	body.add_child(r)
	return r

## Soot on the wall behind words that would else lie on lit stones.
func _soot(r: Rect2, a := 0.72) -> void:
	var s := TextureRect.new()
	s.texture = load(SHOP_UI + "light.png")
	s.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	s.modulate = Color(0.03, 0.02, 0.015, a)
	s.position = r.position
	s.size = r.size
	s.mouse_filter = Control.MOUSE_FILTER_IGNORE
	body.add_child(s)

func _shadow(l: Label) -> void:
	l.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.9))
	l.add_theme_constant_override("shadow_offset_x", 2)
	l.add_theme_constant_override("shadow_offset_y", 2)
	l.add_theme_constant_override("shadow_outline_size", 5)

func _head(text: String, pos: Vector2, w: float, col := RUBRIC, fs := 32) -> Label:
	return _lbl(text, pos, Vector2(w, fs + 14), fs, _bl(text), col, HORIZONTAL_ALIGNMENT_CENTER)

## The face of a heading. (Its k and x read as k and x since 2026-12-23, tools/art/ui/blackletter.py; before, titles
## with those letters stood in small capitals.)
static func _bl(_text: String) -> FontFile:
	return UiStyle.font_bl

## A thin bar as liquid in an engraved channel (InkBar): stress in violet ink, hit points in blood.
func _bar(pos: Vector2, w: float, frac: float, col: Color, h := 10.0) -> void:
	body.add_child(InkBar.make("hp" if col.g > col.r else "stress", pos, Vector2(w, h), frac, not _built))   # poured in once, when the panel opens

## A clickable row the size of a line of the book.
func _row(pos: Vector2, sz: Vector2, cb: Callable, selected := false, tip := "") -> Button:
	var b := Button.new()
	b.position = pos
	b.size = sz
	b.flat = true
	b.focus_mode = Control.FOCUS_NONE
	b.tooltip_text = tip
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	b.set_meta("ink", "wash")
	for st in ["normal", "hover", "pressed", "disabled", "focus"]:
		b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
	if selected and sz.y > 90.0:   # round a portrait: the wash alone, without the bar of a line in a list
		var soft := InkBox.strip("wash", "_down")
		soft.tint = Color(1, 1, 1, 0.55)
		InkFace.dress(b, "wash").boxes[""] = soft
	else:
		InkFace.dress(b, "wash_on" if selected else "wash")
	b.pressed.connect(cb)
	body.add_child(b)
	return b

# ================================================================== text helpers
func _hero_line(h: Dictionary) -> String:
	return "%s · level %d · %s" % [Data.HEROES[h.key].name, int(h.level), h.get("reason", "")]

func _status(h: Dictionary) -> Array:
	if not Abbey.can_descend(h):
		return ["Shattered", RUBRIC]
	if Run.meta.party.has(h.id):
		return ["In the company", Color("7a5410")]
	return ["Resting", BROWN]

func _item_tip(it: Dictionary) -> String:
	var g: Dictionary = Run.C.gear[it.id]
	var s := "%s (%s %s)\n%s" % [Abbey.item_name(it), {"C": "common", "U": "uncommon", "R": "rare"}[g.rarity], g.slot, g.text]
	var ts := Abbey.temper_stats(it)
	for k in ts:
		s += "\nTempered: +%d %s" % [ts[k], k.replace("_", " ")]
	if g.cls != null:
		s += "\nOnly the %s can use it." % Data.HEROES[g.cls].name
	var rn: Array = it.get("runes", [])
	s += "\nSockets: %d (%s)" % [Abbey.sockets(it), ", ".join(rn.map(func(r): return Run.C.runes[r].name)) if not rn.is_empty() else "empty"]
	return s

func _rar_col(it: Dictionary) -> Color:
	return {"C": INK, "U": Color("2a4a7a"), "R": Color("8a6a1a")}[Run.C.gear[it.id].rarity]

## `line`: what the second line of a row says for a hero (default: calling, level and reason).
func _hero_rows(pos: Vector2, w: float, rows: int, rh: float, list: Array, pick: Callable, ink := INK, sub := BROWN, line := Callable()) -> void:
	var start := clampi(page, 0, max(0, list.size() - 1)) / rows * rows
	for i in range(start, min(list.size(), start + rows)):
		var h: Dictionary = list[i]
		var y := pos.y + (i - start) * rh
		var id := int(h.id)
		_row(Vector2(pos.x - 6, y - 2), Vector2(w + 12, rh - 4), func(): pick.call(id), id == sel_hero, Abbey.reason_rule(h))
		_portrait(h.key, Vector2(pos.x, y + 2), Vector2(rh * 0.62, rh * 0.76), false, null, not Abbey.can_descend(h))
		_lbl(h.name, Vector2(pos.x + rh * 0.72, y + 4), Vector2(w - rh * 0.72 - 120, 26), 20, UiStyle.font_sc, ink)
		_lbl(String(line.call(h)) if line.is_valid() else _hero_line(h), Vector2(pos.x + rh * 0.72, y + 30), Vector2(w - rh * 0.72, 22), 15, UiStyle.font_it, sub)
		var st := _status(h)
		_lbl(st[0], Vector2(pos.x + w - 170, y + 6), Vector2(150, 22), 14, UiStyle.font_sc, st[1], HORIZONTAL_ALIGNMENT_RIGHT)
	if list.size() > rows:
		var pages := int(ceil(list.size() / float(rows)))
		var cur := start / rows
		_btn("‹", Vector2(pos.x, pos.y + rows * rh + 4), Vector2(44, 34), func(): page = max(0, (cur - 1) * rows); refresh(), cur > 0)
		_lbl("%d / %d" % [cur + 1, pages], Vector2(pos.x + 50, pos.y + rows * rh + 8), Vector2(80, 26), 16, UiStyle.font_sc, sub, HORIZONTAL_ALIGNMENT_CENTER)
		_btn("›", Vector2(pos.x + 136, pos.y + rows * rh + 4), Vector2(44, 34), func(): page = (cur + 1) * rows; refresh(), cur < pages - 1)

func _pick_hero(id: int) -> void:
	sel_hero = id
	refresh()

# ================================================================== Guesthouse: the guest book
func _build_guesthouse() -> void:
	var lp: Array = L.left
	var rp: Array = L.right
	_head("The Book of Guests", Vector2(lp[0], lp[1] + 12), lp[2])
	_lbl("Beds taken: %d of %d" % [Run.meta.roster.size(), Abbey.beds()], Vector2(lp[0], lp[1] + 58), Vector2(lp[2], 24), 16, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	_hero_rows(Vector2(lp[0] + 10, lp[1] + 94), lp[2] - 20, 7, 68, Run.meta.roster, _pick_hero)
	var free: int = int(Abbey.beds()) - Run.meta.roster.size()
	var ey: float = lp[1] + 94 + min(7, Run.meta.roster.size()) * 68 + 16
	for i in min(free, 7 - min(7, Run.meta.roster.size())):
		_lbl("·  an empty bed, aired  ·", Vector2(lp[0] + 10, ey + i * 44), Vector2(lp[2] - 20, 30), 16, UiStyle.font_it, Color(0.35, 0.25, 0.19, 0.55), HORIZONTAL_ALIGNMENT_CENTER)
	_hero_sheet(rp, 330)
	# strangers at the gate
	var y0: float = rp[1] + 360
	_lbl("Strangers at the gate", Vector2(rp[0], y0), Vector2(rp[2], 30), 22, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
	var rec: Array = Run.meta.recruits
	if rec.is_empty():
		_lbl("No one waits at the gate. Come back after the next descent.", Vector2(rp[0] + 20, y0 + 60), Vector2(rp[2] - 40, 60), 17, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	for i in rec.size():
		var c: Dictionary = rec[i]
		var h: Dictionary = c.hero
		var x: float = rp[0] + 6 + i * (rp[2] / 3.0)
		var cw: float = rp[2] / 3.0 - 12
		var ok := Run.class_unlocked(h.key)
		_portrait(h.key, Vector2(x + cw / 2 - 40, y0 + 40), Vector2(80, 96), true, null, not ok)
		_lbl(h.name, Vector2(x, y0 + 146), Vector2(cw, 24), 16, UiStyle.font_sc, INK, HORIZONTAL_ALIGNMENT_CENTER)
		_lbl("%s · L%d\nReason: %s" % [Data.HEROES[h.key].name, int(h.level), h.reason], Vector2(x, y0 + 168), Vector2(cw, 44), 14, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		var idx := i
		var tip := "%s\n%s\n%s" % [Data.HEROES[h.key].blurb, Abbey.A.reasons[h.reason].text, Abbey.reason_rule(h)]
		if not ok:
			tip += "\nThe Chapter has not sanctioned this calling yet."
		_seal(Vector2(x + cw / 2, y0 + 240), str(c.price), func(): act(Abbey.recruit(idx)), ok and int(Run.meta.ostia) >= int(c.price) and Run.meta.roster.size() < Abbey.beds(), "Sign them into the book for %d ostia.\n%s" % [c.price, tip], 58)

## The right page of the guest book and the company screen: one hero, whole.
func _hero_sheet(rp: Array, hgt: float) -> void:
	var h := Abbey.hero(sel_hero)
	if h.is_empty() and Abbey.lent() and not Abbey.warden(sel_hero).is_empty():
		_warden_sheet(rp, Abbey.warden(sel_hero))
		return
	if h.is_empty():
		_lbl("Choose a name in the book.", Vector2(rp[0], rp[1] + 120), Vector2(rp[2], 30), 18, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		return
	var x: float = rp[0]
	var y: float = rp[1]
	_portrait(h.key, Vector2(x + 18, y + 18), Vector2(140, 168), true, null, not Abbey.can_descend(h))
	_lbl(h.name, Vector2(x + 180, y + 10), Vector2(rp[2] - 180, 40), 30, _bl(h.name), RUBRIC)
	_lbl("%s, level %d · %d descents" % [Data.HEROES[h.key].name, int(h.level), int(h.get("descents", 0))], Vector2(x + 180, y + 52), Vector2(rp[2] - 180, 24), 17, UiStyle.font_sc, INK)
	_rich("[i]Reason:[/i] [b]%s[/b]. %s [color=#5a4030]%s[/color]" % [h.reason, Abbey.A.reasons[h.reason].text, Abbey.reason_rule(h)], Vector2(x + 180, y + 78), Vector2(rp[2] - 180, 64), 15)
	var mh := Run.max_hp(h)
	_lbl("Health %d · Armour %d · Grit %d" % [mh, max(0, int(Data.HEROES[h.key].armor) + int(Run.stats(h).get("armor", 0))), Run.grit(h)], Vector2(x + 180, y + 140), Vector2(rp[2] - 180, 22), 15, UiStyle.font_sc, BROWN)
	_lbl("Stress %d" % int(h.stress), Vector2(x + 180, y + 164), Vector2(100, 20), 15, UiStyle.font_sc, RUBRIC)
	_bar(Vector2(x + 270, y + 170), rp[2] - 290, int(h.stress) / 200.0, Color("8a1a14"))
	var notes := []
	for inj in h.injuries:
		notes.append(Run.C.injuries[inj].name)
	var dr: int = Run.dread_count(h.deck)
	if dr > 0:
		notes.append("%d Dread" % dr)
	if not Abbey.can_descend(h):
		notes.append("Shattered: %d descent%s to recover, or Wenna's mending" % [int(h.shattered), "" if int(h.shattered) == 1 else "s"])
	_lbl(("Wounds: " + ", ".join(notes)) if not notes.is_empty() else "No wounds that show.", Vector2(x + 18, y + 198), Vector2(rp[2] - 30, 44), 15, UiStyle.font_it, RUBRIC if not notes.is_empty() else BROWN)
	# gear worn
	var gx: float = x + 18
	for slot in Run.SLOTS:
		var it: Dictionary = h.gear[slot]
		_slot(Vector2(gx, y + 244), 64, it.id if not it.is_empty() else "", func(): pass, "", _item_tip(it) if not it.is_empty() else "%s: empty. Mother Hild fits gear at the anvil." % SLOT_NAMES[slot])
		gx += 72
	var worn := 0
	for slot in Run.SLOTS:
		if not h.gear[slot].is_empty():
			worn += 1
	_lbl("Gear worn: %d of 4\n%d cards in the deck%s" % [worn, h.deck.size(), (" · " + Run.C.subclass_text.get(h.subclass, [""])[0]) if h.subclass != "" else ""], Vector2(x + 316, y + 248), Vector2(rp[2] - 330, 56), 15, UiStyle.font_it, BROWN)
	var inp: bool = Run.meta.party.has(h.id)
	var id := int(h.id)
	_btn("Leave behind" if inp else "Take into the company", Vector2(x + 18, y + hgt - 18), Vector2(250, 42), func(): act(Abbey.toggle_party(id)), inp or Abbey.can_descend(h), "The company: %d of %d." % [Run.meta.party.size(), int(Abbey.A.party_max)])
	if shop == "guesthouse":
		_btn("Send away", Vector2(x + 284, y + hgt - 18), Vector2(170, 42), func(): act(Abbey.dismiss(id)), Run.meta.roster.size() > int(Abbey.A.party_min), "They leave by the gate. Their gear stays in the armoury.")

# ================================================================== the company, at the cross
func _build_company() -> void:
	var lp: Array = L.left
	var rp: Array = L.right
	_head("The Company", Vector2(lp[0], lp[1] + 12), lp[2])
	# the four places at the cross, laid out as the company stands in a fight (playtest 2026-12-01): rank I, the front,
	# on the right facing the foes, rank IV on the left. Drag a hero onto another place to change ranks.
	var party := Abbey.party_heroes()
	var lent := Abbey.lent()
	if lent and not _lent_seen and not party.is_empty():
		_lent_seen = true
		sel_hero = int(party[0].id)   # the sheet opens on the warden at the front, who says what is lent and what is kept
	elif Abbey.member(sel_hero).is_empty() and not party.is_empty():
		sel_hero = int(party[0].id)   # the wardens have gone (a guest was mended): back to one of the company's own
	var pmax := int(Abbey.A.party_max)
	for i in pmax:
		var x: float = lp[0] + 18 + (pmax - 1 - i) * 124
		var rk := _lbl("Rank %s%s" % [ROMAN[i], " · front" if i == 0 else ""], Vector2(x - 12, lp[1] + 44), Vector2(124, 22), 15, UiStyle.font_sc, RUBRIC if i == 0 else BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		rk.mouse_filter = Control.MOUSE_FILTER_IGNORE
		if i < party.size():
			var h: Dictionary = party[i]
			var id := int(h.id)
			_portrait(h.key, Vector2(x, lp[1] + 70), Vector2(100, 120))
			var row := _row(Vector2(x - 8, lp[1] + 62), Vector2(116, 170), func(): _pick_hero(id), id == sel_hero, "%s\n%s\nRank %s. Drag onto another place to change ranks." % [h.name,
				("%s · level 1 · lent by the Prior for one descent" % Data.HEROES[h.key].name) if h.get("lent", false) else _hero_line(h), ROMAN[i]])
			var dz := _RankDrop.new()
			dz.panel = self
			dz.rank = i
			dz.hero_id = id
			dz.position = row.position
			dz.size = row.size
			dz.tooltip_text = row.tooltip_text
			body.add_child(dz)
			if h.get("lent", false):
				_lent_tag(Vector2(x - 2, lp[1] + 168))
			_lbl(String(Data.HEROES[h.key].name) if h.get("lent", false) else h.name.split(" ")[0], Vector2(x - 10, lp[1] + 198), Vector2(120, 24), 16, UiStyle.font_sc, INK, HORIZONTAL_ALIGNMENT_CENTER)
			if _co() != null:
				_player_tag(h, Vector2(x - 8, lp[1] + 226))
		else:
			# an empty place: the same oval, dark, waiting
			var m := _portrait("", Vector2(x, lp[1] + 70), Vector2(100, 120))
			m.visible = false
			_lbl("a place\nat the cross", Vector2(x - 10, lp[1] + 104), Vector2(120, 50), 14, UiStyle.font_it, Color("d8c8a0"), HORIZONTAL_ALIGNMENT_CENTER)
	var dy := 34.0 if _co() != null else 0.0   # co-op: room for the players' names under the heroes
	if lent:
		_lent_page(lp, party, dy)
	else:
		if _co() != null:
			pass   # co-op: the players' names sit under the heroes where this line was
		elif party.size() > 1:
			_lbl("Drag a hero onto another place to change ranks. Foes strike rank I most.", Vector2(lp[0], lp[1] + 222), Vector2(lp[2], 20), 13, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		_lbl("The rest of the guests", Vector2(lp[0], lp[1] + 240 + dy), Vector2(lp[2], 26), 20, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
		var rest: Array = Run.meta.roster.filter(func(h): return not Run.meta.party.has(h.id))
		_hero_rows(Vector2(lp[0] + 10, lp[1] + 274 + dy), lp[2] - 20, 5, 66, rest, _pick_hero)
		if rest.is_empty():
			_lbl("Every guest stands at the cross.", Vector2(lp[0], lp[1] + 290 + dy), Vector2(lp[2], 30), 16, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	_hero_sheet(rp, 330)
	# what the company carries
	var y0: float = rp[1] + 370
	_lbl("They will carry", Vector2(rp[0], y0), Vector2(rp[2], 28), 21, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
	var prov: Dictionary = Run.meta.provisions
	var belt: Array = prov.belt
	for i in int(Run.meta.belt_max):
		_slot(Vector2(rp[0] + 20 + i * 64, y0 + 40), 56, belt[i] if i < belt.size() else "", func(): pass, "", Data.CARDS[belt[i]].text if i < belt.size() else "An empty loop on the belt. Brother Fenn sells flasks.")
	var c: Array = Run.meta.carried
	for i in c.size():
		_slot(Vector2(rp[0] + 40 + (int(Run.meta.belt_max) + i) * 64, y0 + 40), 56, c[i], func(): pass, "", "%s\n%s" % [Run.C.relics[c[i]].name, Run.C.relics[c[i]].text])
	_lbl("Bread %d · candles %d · tinctures %d · tools %d  (Godric's count, on top of the usual)" % [int(prov.food), int(prov.light), int(prov.medicine), int(prov.tools)], Vector2(rp[0], y0 + 108), Vector2(rp[2], 44), 15, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	var vows: Array = Run.meta.vows
	_lbl(("Vows: " + ", ".join(vows.map(func(v): return _vow_name(v)))) if not vows.is_empty() else "No vows taken. The Prior keeps the charter.", Vector2(rp[0], y0 + 154), Vector2(rp[2], 44), 15, UiStyle.font_it, RUBRIC if not vows.is_empty() else BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	var lead := _co() == null or _co().is_host   # co-op: the host leads the company through the doors
	_btn("To the church and the doors", Vector2(rp[0] + rp[2] / 2 - 170, y0 + 206), Vector2(340, 46), func(): var hb := hub; hb.close_panel(); hb._go(hb.go_church), party.size() >= int(Abbey.A.party_min) and lead,
		"The doors are in the side chapels of the church." if lead else "%s leads the company through the doors." % _co().slot_name(1), 19)

# ------------------------------------------------------------------ the Prior's wardens at the cross (2026-12-21)
var _lent_seen := false   # the panel has opened its sheet on a warden once
## A small parchment tag hung on a lent warden's portrait, over its lower rim.
func _lent_tag(pos: Vector2) -> void:
	var tag := TextureRect.new()
	tag.texture = load(SHOP_UI + "tag.png")
	tag.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tag.stretch_mode = TextureRect.STRETCH_SCALE
	tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tag.position = pos
	tag.size = Vector2(104, 22.4)   # the tag's own shape (260 x 56), small
	tag.pivot_offset = tag.size / 2.0
	tag.rotation = deg_to_rad(-3.0)
	body.add_child(tag)
	var t := _lbl("Lent", Vector2(16, 0), Vector2(86, 22), 14, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER, tag)
	t.vertical_alignment = VERTICAL_ALIGNMENT_CENTER

## The left page under the places while the wardens stand in: the Prior's slip saying what is lent and what is kept,
## then the player's own guests with the rest each still needs.
func _lent_page(lp: Array, party: Array, dy: float) -> void:
	var y0: float = lp[1] + 230 + dy
	var slip := Panel.new()
	var sb := UiStyle.tex_box("btn_parch")
	slip.add_theme_stylebox_override("panel", sb)
	slip.set_meta("no_flair", true)
	slip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	slip.position = Vector2(lp[0] + 10, y0)
	slip.size = Vector2(lp[2] - 20, 104)
	slip.pivot_offset = slip.size / 2.0
	slip.rotation = deg_to_rad(-0.6)
	var under := Panel.new()   # the slip's own shape again, dark, a little down and right: it lies on the page
	under.add_theme_stylebox_override("panel", sb)
	under.set_meta("no_flair", true)
	under.mouse_filter = Control.MOUSE_FILTER_IGNORE
	under.modulate = Color(0.12, 0.07, 0.03, 0.3)
	under.position = slip.position + Vector2(3, 5)
	under.size = slip.size
	under.pivot_offset = slip.pivot_offset
	under.rotation = slip.rotation
	body.add_child(under)
	body.add_child(slip)
	_lbl("Too few of your own can go down. I lend you three of the abbey's wardens for this one descent. What they win is yours. They leave when it ends.",
		Vector2(20, 9), Vector2(lp[2] - 20 - 118, 68), 15, UiStyle.font_rm, INK, HORIZONTAL_ALIGNMENT_LEFT, slip)
	_lbl("Aldric, Prior", Vector2(20, 77), Vector2(240, 20), 14, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_LEFT, slip)
	var seal := TextureRect.new()
	seal.texture = load(UI + "seal_door.png")
	seal.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	seal.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	seal.mouse_filter = Control.MOUSE_FILTER_IGNORE
	seal.position = Vector2(lp[2] - 20 - 92, 15)
	seal.size = Vector2(74, 74)
	seal.pivot_offset = seal.size / 2.0
	seal.rotation = deg_to_rad(9.0)
	slip.add_child(seal)
	_lbl("Your own company", Vector2(lp[0], y0 + 116), Vector2(lp[2], 26), 20, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
	var at := party.map(func(h): return int(h.id))
	var own: Array = Run.meta.roster.filter(func(h): return not at.has(int(h.id)))
	var rest_line := func(h: Dictionary) -> String:
		if Abbey.can_descend(h):
			return "%s · fit to descend. Take them into the company." % _hero_line(h)
		return "Shattered. %d descent%s of rest, or mending." % [int(h.shattered), "" if int(h.shattered) == 1 else "s"]
	_hero_rows(Vector2(lp[0] + 10, y0 + 150), lp[2] - 20, 3, 62, own, _pick_hero, BROWN, RUBRIC, rest_line)
	var note := "Each descent the wardens make counts toward your company's rest."
	if own.size() > 3:
		_lbl(note, Vector2(lp[0] + 196, y0 + 150 + 3 * 62 + 4), Vector2(lp[2] - 200, 36), 13, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_LEFT)
	else:
		_lbl(note, Vector2(lp[0], y0 + 150 + 3 * 62 + 8), Vector2(lp[2], 20), 13, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)

## The right page for one of the wardens: who they are, what the descent keeps and what it does not.
func _warden_sheet(rp: Array, h: Dictionary) -> void:
	var x: float = rp[0]
	var y: float = rp[1]
	var rank := Abbey.party_heroes().map(func(m): return int(m.id)).find(int(h.id))
	_portrait(h.key, Vector2(x + 18, y + 18), Vector2(140, 168))
	_lbl("A warden of the abbey", Vector2(x + 180, y + 10), Vector2(rp[2] - 180, 40), 28, _bl("A warden of the abbey"), RUBRIC)
	_lbl("%s · %s, level 1%s" % [String(h.name).split(" ")[0], Data.HEROES[h.key].name, (" · rank %s" % ROMAN[rank]) if rank >= 0 else ""], Vector2(x + 180, y + 52), Vector2(rp[2] - 180, 24), 17, UiStyle.font_sc, INK)
	_lbl("Lent by the Prior for one descent. Carries the abbey's own plain deck and arms, and cannot be kept, levelled or rearmed.",
		Vector2(x + 180, y + 80), Vector2(rp[2] - 190, 84), 15, UiStyle.font_it, BROWN)
	_lbl("Health %d · Armour %d · Grit %d" % [Run.max_hp(h), max(0, int(Data.HEROES[h.key].armor) + int(Run.stats(h).get("armor", 0))), Run.grit(h)], Vector2(x + 180, y + 140), Vector2(rp[2] - 180, 22), 15, UiStyle.font_sc, BROWN)
	_lbl("Yours to keep from this descent: every ostia, relic and find, and all progress toward locked cards.",
		Vector2(x + 18, y + 204), Vector2(rp[2] - 36, 56), 16, UiStyle.font_rm, INK)
	_lbl("Not kept: the wardens themselves, and anything they learn below.",
		Vector2(x + 18, y + 266), Vector2(rp[2] - 36, 56), 16, UiStyle.font_rm, INK)

## Co-op: the session, or null when playing alone.
func _co() -> Coop:
	var c: Coop = hub.main.coop if hub != null and hub.main != null else null
	return c if c != null and c.session() else null

## Co-op: who plays this hero, in their ink on a small slip under the hero at the cross. The host clicks it to give
## the hero to the next player (Cole, 2026-12-02: heroes are given out with the abbey's own roster, not a lobby).
func _player_tag(h: Dictionary, pos: Vector2) -> void:
	var co := _co()
	var tag := Coop.tag_of(h)
	var sl := co.owner_of_hero(h)
	var b := make_button(co.slot_name(sl), pos, Vector2(116, 34), func(): co.cycle_owner(tag), 17)
	for k in ["font_color", "font_hover_color", "font_pressed_color", "font_disabled_color"]:
		b.add_theme_color_override(k, co.slot_ink(sl))
	b.disabled = not co.is_host
	b.tooltip_text = ("Played by %s. Click to give this hero to the next player." if co.is_host else "Played by %s. The host gives out the heroes.") % co.slot_name(sl)
	body.add_child(b)

## A company place at the cross that can be dragged onto another one; a click still opens the hero's sheet.
class _RankDrop extends Control:
	var panel: Node
	var rank := 0
	var hero_id := -1
	var _press := Vector2.INF
	func _ready() -> void:
		mouse_filter = Control.MOUSE_FILTER_STOP
		mouse_default_cursor_shape = Control.CURSOR_DRAG
	func _gui_input(ev: InputEvent) -> void:
		if ev is InputEventMouseButton and ev.button_index == MOUSE_BUTTON_LEFT:
			if ev.pressed:
				_press = ev.position
			elif _press != Vector2.INF and ev.position.distance_to(_press) < 6.0:
				panel._pick_hero(hero_id)
				_press = Vector2.INF
	func _get_drag_data(_p: Vector2) -> Variant:
		_press = Vector2.INF
		var h := Abbey.member(hero_id)
		var tr := TextureRect.new()
		tr.texture = load("res://assets/art/ui/portraits/%s_oval.png" % h.get("key", "bulwark"))
		tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		tr.size = Vector2(90, 108)
		tr.modulate = Color(1, 1, 1, 0.85)
		set_drag_preview(tr)
		return {"rank_hero": hero_id}
	func _can_drop_data(_p: Vector2, data: Variant) -> bool:
		return data is Dictionary and data.has("rank_hero") and int(data.rank_hero) != hero_id
	func _drop_data(_p: Vector2, data: Variant) -> void:
		panel.act(Abbey.move_party(int(data.rank_hero), rank))

func _vow_name(id: String) -> String:
	for a in Run.C.ascension:
		if a.id == id:
			return a.name
	return id

# ================================================================== Almonry: Fenn's ledger
func _build_almonry() -> void:
	var lp: Array = L.left
	var rp: Array = L.right
	_head("Goods for the Road", Vector2(lp[0], lp[1] - 6), lp[2])
	var y: float = lp[1] + 52
	var stock: Array = Run.meta.stock.get("gear", [])
	for i in stock.size():
		var g: Dictionary = stock[i]
		var it: Dictionary = g.item
		var gd: Dictionary = Run.C.gear[it.id]
		_slot(Vector2(lp[0] + 4, y), 60, it.id, func(): pass, "", _item_tip(it))
		_lbl(Abbey.item_name(it), Vector2(lp[0] + 76, y + 2), Vector2(lp[2] - 200, 24), 19, UiStyle.font_sc, _rar_col(it))
		var who := (" For the %s." % Data.HEROES[gd.cls].name) if gd.cls != null else ""
		_lbl(gd.text + who, Vector2(lp[0] + 76, y + 28), Vector2(lp[2] - 200, 36), 14, UiStyle.font_it, BROWN)
		var idx := i
		_seal(Vector2(lp[0] + lp[2] - 52, y + 30), str(g.price), func(): act(Abbey.buy_gear(idx)), int(Run.meta.ostia) >= int(g.price), "Buy %s for %d ostia. It waits in the armoury." % [Abbey.item_name(it), g.price], 54)
		y += 72
	if stock.is_empty():
		_lbl("Fenn's shelves are bare until the next descent.", Vector2(lp[0], y + 10), Vector2(lp[2], 30), 17, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		y += 60
	_lbl("Flasks, brewed by the Alchemists · %d each" % int(Abbey.A.almonry.flask_price), Vector2(lp[0], y + 8), Vector2(lp[2], 24), 17, UiStyle.font_sc, RUBRIC)
	var fl: Array = Run.meta.stock.get("flasks", [])
	var full: bool = Run.meta.provisions.belt.size() >= int(Run.meta.belt_max)
	for i in fl.size():
		var idx := i
		var id: String = fl[i]
		var b := _slot(Vector2(lp[0] + 4 + i * 74, y + 40), 64, id, func(): act(Abbey.buy_flask(idx)), "", "%s\n%s\nBuy for %d ostia%s" % [Data.CARDS[id].name, Data.CARDS[id].text, int(Abbey.A.almonry.flask_price), " (the belt is full)" if full else ""], full)
	if full and not fl.is_empty():
		_lbl("The belt is full: widen it, or the flasks wait on the shelf.", Vector2(lp[0], y + 112), Vector2(lp[2], 24), 15, UiStyle.font_it, BROWN)
	# what the left page holds in its foot: Fenn's alms note, so the page is a page and not a gap
	_rich("[i][color=#5a4030]Alms given at the gate this season: bread to the road-folk, salt to the drowned villages. The goods above are what is left over, and they are not free.[/color][/i]", Vector2(lp[0] + 10, y + 160), Vector2(lp[2] - 20, 80), 15)
	var bp := Abbey.belt_price()
	var can_widen := int(Run.meta.belt_max) < int(Abbey.A.almonry.belt.max)
	_btn(("A wider belt · %d" % bp) if can_widen else "The widest belt", Vector2(lp[0] + lp[2] - 210, y + 50), Vector2(206, 44), func(): act(Abbey.widen_belt()), can_widen and int(Run.meta.ostia) >= bp, "One more flask loop for every descent.")
	# right page: the belt, then the armoury and what Fenn pays for it
	_head("The Belt", Vector2(rp[0], rp[1] - 6), rp[2], RUBRIC, 28)
	var belt: Array = Run.meta.provisions.belt
	for i in int(Run.meta.belt_max):
		_slot(Vector2(rp[0] + rp[2] / 2 - int(Run.meta.belt_max) * 38 + i * 76, rp[1] + 44), 68, belt[i] if i < belt.size() else "", func(): pass, "", Data.CARDS[belt[i]].text if i < belt.size() else "An empty loop. A Wineskin is given free if the belt goes out bare.")
	_head("The Armoury", Vector2(rp[0], rp[1] + 128), rp[2], RUBRIC, 28)
	_lbl("Fenn buys back at %d in the hundred." % int(round(float(Abbey.A.almonry.sell_rate) * 100)), Vector2(rp[0], rp[1] + 170), Vector2(rp[2], 22), 15, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	var arm: Array = Run.meta.armoury
	var rows := 6
	var start := clampi(page, 0, max(0, arm.size() - 1)) / rows * rows
	for i in range(start, min(arm.size(), start + rows)):
		var it: Dictionary = arm[i]
		var yy: float = rp[1] + 204 + (i - start) * 62
		_slot(Vector2(rp[0] + 4, yy), 54, it.id, func(): pass, "", _item_tip(it))
		_lbl(Abbey.item_name(it), Vector2(rp[0] + 70, yy + 4), Vector2(rp[2] - 200, 24), 18, UiStyle.font_sc, _rar_col(it))
		_lbl(Run.C.gear[it.id].text, Vector2(rp[0] + 70, yy + 28), Vector2(rp[2] - 200, 22), 14, UiStyle.font_it, BROWN)
		var v := Abbey.sell_value(it)
		var ref := it
		var tip := "Fenn pays %d ostia." % v
		if not it.get("runes", []).is_empty():
			tip += " Its runes go back to your pouch."
		if it.has("paid_gold"):
			tip += " Bought with gold on the road: he pays no more than the gold was worth."
		_btn("Sell · %d" % v, Vector2(rp[0] + rp[2] - 118, yy + 8), Vector2(114, 38), func(): act(Abbey.sell(ref)), true, tip, 15)
	if arm.is_empty():
		_lbl("Nothing hangs in the armoury. Gear found on the road comes home here.", Vector2(rp[0] + 20, rp[1] + 220), Vector2(rp[2] - 40, 60), 16, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	if arm.size() > rows:
		var cur := start / rows
		_btn("‹", Vector2(rp[0], rp[1] + 204 + rows * 62), Vector2(44, 34), func(): page = max(0, (cur - 1) * rows); refresh(), cur > 0)
		_btn("›", Vector2(rp[0] + 52, rp[1] + 204 + rows * 62), Vector2(44, 34), func(): page = (cur + 1) * rows; refresh(), start + rows < arm.size())

# ================================================================== Smithy: the anvil
func _build_smithy() -> void:
	var hr: Array = L.heroes
	_lbl("The company's gear", Vector2(hr[0], hr[1] - 16), Vector2(hr[2], 28), 21, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_CENTER)
	_shadow(body.get_child(body.get_child_count() - 1))
	var list: Array = Run.meta.roster.duplicate()
	list.sort_custom(func(a, b): return int(Run.meta.party.has(a.id)) > int(Run.meta.party.has(b.id)))
	var rows := 4
	var start := clampi(page, 0, max(0, list.size() - 1)) / rows * rows
	var rh: float = 184.0
	for i in range(start, min(list.size(), start + rows)):
		var h: Dictionary = list[i]
		var y: float = hr[1] + 22 + (i - start) * rh
		var id := int(h.id)
		_portrait(h.key, Vector2(hr[0] + 6, y), Vector2(70, 84), true, null, not Abbey.can_descend(h))
		var hb := _row(Vector2(hr[0], y - 6), Vector2(hr[2], 96), func(): _pick_hero(id), id == sel_hero, "Choose %s to give gear to." % h.name)
		var nl := _lbl(h.name, Vector2(hr[0] + 92, y), Vector2(hr[2] - 96, 26), 19, UiStyle.font_sc, CREAM)
		_shadow(nl)
		var sl := _lbl(_hero_line(h), Vector2(hr[0] + 92, y + 28), Vector2(hr[2] - 96, 22), 14, UiStyle.font_it, Color("d8c4a0"))
		_shadow(sl)
		for j in Run.SLOTS.size():
			var slot: String = Run.SLOTS[j]
			var it: Dictionary = h.gear[slot]
			var is_sel: bool = sel.get("kind", "") == "worn" and int(sel.get("hero", -1)) == id and sel.get("slot", "") == slot
			_slot(Vector2(hr[0] + 6 + j * 86, y + 96), 74, it.id if not it.is_empty() else "", func(): sel = {"kind": "worn", "hero": id, "slot": slot}; sel_hero = id; refresh(), "sel" if is_sel else "",
				_item_tip(it) if not it.is_empty() else "%s: empty" % SLOT_NAMES[slot])
	if list.size() > rows:
		var cur := start / rows
		_btn("‹", Vector2(hr[0] + 80, hr[1] + hr[3] - 30), Vector2(44, 34), func(): page = max(0, (cur - 1) * rows); refresh(), cur > 0)
		_btn("›", Vector2(hr[0] + 236, hr[1] + hr[3] - 30), Vector2(44, 34), func(): page = (cur + 1) * rows; refresh(), start + rows < list.size())
	# the armoury rack: four hooks on each of four bars
	var rk: Array = L.rack
	var arm: Array = Run.meta.armoury
	_lbl("The armoury", Vector2(rk[0], rk[1] - 32), Vector2(rk[2], 28), 21, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_CENTER)
	_shadow(body.get_child(body.get_child_count() - 1))
	for i in min(arm.size(), 16):
		var it: Dictionary = arm[i]
		var bx: float = rk[0] + 38 + (i % 4) * ((rk[2] - 140) / 3.0) - 6
		var by: float = rk[1] + 64 + int(i / 4) * ((rk[3] - 80) / 3.0) - 6
		var ref := it
		var is_sel: bool = sel.get("kind", "") == "armoury" and sel.get("item") == it
		_slot(Vector2(bx, by), 80, it.id, func(): sel = {"kind": "armoury", "item": ref}; refresh(), "sel" if is_sel else "", _item_tip(it))
	if arm.is_empty():
		var e := _lbl("The rack is bare. Brother Fenn sells gear; the road gives it.", Vector2(rk[0] + 30, rk[1] + 300), Vector2(rk[2] - 60, 80), 17, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER)
		_shadow(e)
	# the rune tablet: runes waiting to be cut, then Hild's own stock
	var tr: Array = L.tray
	var runes: Array = Run.meta.runes
	for i in 6:
		var cx: float = tr[0] + 44 + i * (tr[2] - 88) / 5.0 - 30
		var cy: float = tr[1] + tr[3] / 2.0 - 30
		if i < runes.size():
			var rn: String = runes[i]
			var is_sel: bool = sel.get("kind", "") == "rune" and sel.get("index", -1) == i
			var idx := i
			var b := _slot(Vector2(cx, cy), 60, rn, func(): sel = {"kind": "rune", "index": idx}; refresh(), "sel" if is_sel else "", "%s\n%s\nChoose it, then choose a piece with a free socket." % [Run.C.runes[rn].name, Run.C.runes[rn].text])
			b.modulate.a = 0.98
	var stock: Array = Run.meta.stock.get("runes", [])
	var sx: float = tr[0]
	var lb := _lbl("Hild will cut:", Vector2(sx - 10, tr[1] + tr[3] + 4), Vector2(130, 26), 16, UiStyle.font_it, CREAM)
	_shadow(lb)
	for i in stock.size():
		var idx := i
		var rn: String = stock[i]
		_btn("%s · %d" % [Run.C.runes[rn].name.replace("Rune of ", ""), int(Abbey.A.smithy.rune_price)], Vector2(sx + 120 + i * 128, tr[1] + tr[3] + 2), Vector2(122, 34), func(): act(Abbey.buy_rune(idx)), int(Run.meta.ostia) >= int(Abbey.A.smithy.rune_price), "%s: %s\nBuy it for the tablet." % [Run.C.runes[rn].name, Run.C.runes[rn].text], 14)
	# the anvil: whatever is chosen lies on it
	var an: Array = L.anvil
	var it: Dictionary = {}
	var owner: Dictionary = {}
	if sel.get("kind", "") == "armoury":
		it = sel.item
	elif sel.get("kind", "") == "worn":
		owner = Abbey.hero(int(sel.hero))
		it = owner.gear[sel.slot] if not owner.is_empty() else {}
	var cx: float = an[0] + an[2] / 2.0
	if it.is_empty():
		var t := _lbl("Choose a piece from the rack or from a hero, and lay it on the anvil.", Vector2(an[0], an[1] + 60), Vector2(an[2], 70), 20, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER)
		_shadow(t)
		return
	# the piece lies on the anvil face; its name and what Hild can do with it stand above
	# the piece lies on the anvil's face, its shadow under it (review: it floated between the buttons)
	var sh := TextureRect.new()
	sh.texture = load(SHOP_UI + "light.png")
	sh.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	sh.modulate = Color(0, 0, 0, 0.6)
	sh.size = Vector2(150, 30)
	sh.position = Vector2(cx - 75, 632)
	sh.mouse_filter = Control.MOUSE_FILTER_IGNORE
	body.add_child(sh)
	var ic := _icon(it.id, Vector2(cx - 62, 530), Vector2(124, 124))
	ic.pivot_offset = Vector2(62, 62)
	ic.rotation_degrees = -14.0
	_soot(Rect2(an[0] - 90, an[1] - 34, an[2] + 180, 190))
	var nm := _lbl(Abbey.item_name(it), Vector2(an[0] - 40, an[1] + 6), Vector2(an[2] + 80, 44), 30, _bl(Abbey.item_name(it)), Color("f0d8a8"), HORIZONTAL_ALIGNMENT_CENTER)
	_shadow(nm)
	var g: Dictionary = Run.C.gear[it.id]
	var ts := Abbey.temper_stats(it)
	var extra := ""
	for k in ts:
		extra += "  ·  tempered +%d %s" % [ts[k], k.replace("_", " ")]
	var rn: Array = it.get("runes", [])
	var info := _lbl("%s%s\nSockets %d: %s%s" % [g.text, extra, Abbey.sockets(it), ", ".join(rn.map(func(r): return Run.C.runes[r].name)) if not rn.is_empty() else "none set", ("  ·  worn by " + owner.name) if not owner.is_empty() else ""], Vector2(an[0] - 40, an[1] + 50), Vector2(an[2] + 80, 56), 16, UiStyle.font_it, Color("e8d8b8"), HORIZONTAL_ALIGNMENT_CENTER)
	_shadow(info)
	# left of the anvil: Hild's work on the steel
	var lx: float = an[0] - 30
	var y0: float = an[1] + 120
	var tp := Abbey.temper_price(it)
	var can_t := int(it.get("temper", 0)) < int(Abbey.A.smithy.temper.max)
	_btn(("Temper · %d" % tp) if can_t else "Fully tempered", Vector2(lx, y0), Vector2(200, 42), func(): act(Abbey.temper(it)), can_t and int(Run.meta.ostia) >= tp, "Fold the steel again: +1 to its main stat.")
	var can_s := Abbey.sockets(it) < int(Abbey.A.smithy.socket.max)
	_btn(("Cut a socket · %d" % int(Abbey.A.smithy.socket.price)) if can_s else "No room for more", Vector2(lx, y0 + 50), Vector2(200, 42), func(): act(Abbey.cut_socket(it)), can_s and int(Run.meta.ostia) >= int(Abbey.A.smithy.socket.price), "A new socket for a rune.")
	_btn("Strip a rune", Vector2(lx, y0 + 100), Vector2(200, 42), func(): act(Abbey.strip_rune(it, it.runes.size() - 1)), not it.get("runes", []).is_empty(), "Prise out the last rune set; it goes back on the tablet.")
	# right of the anvil: runes from the tablet, and who it belongs to
	var rx: float = an[0] + an[2] - 170
	var free: bool = it.get("runes", []).size() < Abbey.sockets(it)
	if free and runes.size() > 0:
		var rl := _lbl("Cut in a rune from the pouch", Vector2(rx, y0 - 30), Vector2(200, 26), 16, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER)
		_shadow(rl)
		var seen := []
		for r in runes:
			if seen.has(r) or seen.size() >= 3:
				continue
			var rr: String = r
			_btn("%s · %d" % [Run.C.runes[r].name.replace("Rune of ", ""), int(Abbey.A.smithy.set.price)], Vector2(rx, y0 + seen.size() * 50), Vector2(200, 42), func(): act(Abbey.set_rune(it, rr)), int(Run.meta.ostia) >= int(Abbey.A.smithy.set.price), Run.C.runes[r].text, 16)
			seen.append(r)
	var gy: float = y0 + 150
	if sel.get("kind", "") == "armoury":
		var h := Abbey.hero(sel_hero)
		if not h.is_empty():
			var ok: bool = g.cls == null or g.cls == h.key
			_btn("Give to %s" % h.name.split(" ")[0], Vector2(lx, gy), Vector2(200, 42), func(): sel = {}; act(Abbey.equip(h, it)), ok, ("%s takes it up." % h.name) if ok else "Only the %s can use that." % Data.HEROES[g.cls].name, 19)
	elif not owner.is_empty():
		var oid := int(owner.id)
		var slot: String = sel.slot
		_btn("Back on the rack", Vector2(lx, gy), Vector2(200, 42), func(): sel = {}; act(Abbey.unequip(Abbey.hero(oid), slot)), true, "", 18)

# ================================================================== Infirmarium: the treatment table
func _build_infirmarium() -> void:
	# clear of the shelf over them and of the frame beside them
	var pa := [L.patients[0] + 8.0, L.patients[1] + 24.0, L.patients[2] - 8.0]
	_lbl("Patients", Vector2(pa[0], pa[1] - 40), Vector2(pa[2], 40), 28, UiStyle.font_bl, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
	var list: Array = Run.meta.roster.duplicate()
	list.sort_custom(func(a, b): return _need(a) > _need(b))
	var rows := 7
	var start := clampi(page, 0, max(0, list.size() - 1)) / rows * rows
	for i in range(start, min(list.size(), start + rows)):
		var h: Dictionary = list[i]
		var y: float = pa[1] + (i - start) * 64
		var id := int(h.id)
		_row(Vector2(pa[0] - 6, y - 2), Vector2(pa[2] + 12, 62), func(): _pick_hero(id), id == sel_hero)
		_portrait(h.key, Vector2(pa[0], y + 2), Vector2(44, 54), false, null, not Abbey.can_descend(h))
		_lbl(h.name, Vector2(pa[0] + 54, y + 2), Vector2(pa[2] - 60, 24), 18, UiStyle.font_sc, INK)
		var marks := ["stress %d" % int(h.stress)]
		if not h.injuries.is_empty(): marks.append("%d injur%s" % [h.injuries.size(), "y" if h.injuries.size() == 1 else "ies"])
		if Run.dread_count(h.deck) > 0: marks.append("%d Dread" % Run.dread_count(h.deck))
		if not Abbey.can_descend(h): marks.append("Shattered")
		_lbl(" · ".join(marks), Vector2(pa[0] + 54, y + 28), Vector2(pa[2] - 60, 22), 15, UiStyle.font_it, RUBRIC if _need(h) > 0 else BROWN)
	# Wenna's daybook under the list: the state of the house in her words
	var hurt := list.filter(func(h): return not h.injuries.is_empty()).size()
	var shat := list.filter(func(h): return not Abbey.can_descend(h)).size()
	var strained := list.filter(func(h): return int(h.stress) >= 100).size()
	var dy: float = pa[1] + min(list.size(), rows) * 64 + 24
	if list.size() < rows:
		_rich("[i][color=#5a4030]Daybook.[/color]\n%s\n%s\n%s[/i]" % [
			("%d nursing wounds." % hurt) if hurt > 0 else "No open wounds.",
			("%d in Shattered rest." % shat) if shat > 0 else "None lying broken.",
			("%d near the edge of their nerve." % strained) if strained > 0 else "Nerves holding, for now."], Vector2(pa[0], dy), Vector2(pa[2], 100), 16, RUBRIC)
	if list.size() > rows:
		var cur := start / rows
		_btn("‹", Vector2(pa[0], pa[1] + rows * 64), Vector2(44, 34), func(): page = max(0, (cur - 1) * rows); refresh(), cur > 0)
		_btn("›", Vector2(pa[0] + 52, pa[1] + rows * 64), Vector2(44, 34), func(): page = (cur + 1) * rows; refresh(), start + rows < list.size())
	# the chart
	var ch: Array = L.chart
	var h := Abbey.hero(sel_hero)
	if h.is_empty():
		return
	var washes := _anatomy(h)
	_lbl(h.name, Vector2(ch[0], ch[1] - 50), Vector2(ch[2], 40), 30, _bl(h.name), RUBRIC)
	_lbl(_hero_line(h), Vector2(ch[0], ch[1] - 10), Vector2(ch[2], 22), 16, UiStyle.font_it, BROWN)
	_lbl("Stress  %d / 200" % int(h.stress), Vector2(ch[0], ch[1] + 22), Vector2(ch[2], 24), 18, UiStyle.font_sc, INK)
	_bar(Vector2(ch[0], ch[1] + 50), ch[2] - 20, int(h.stress) / 200.0, Color("8a1a14"), 12)
	var y: float = ch[1] + 78
	_lbl("Injuries", Vector2(ch[0], y), Vector2(ch[2], 24), 18, UiStyle.font_sc, INK)
	y += 28
	if h.injuries.is_empty():
		_lbl("None. The body is whole, for now.", Vector2(ch[0], y), Vector2(ch[2], 24), 16, UiStyle.font_it, BROWN)
		y += 30
	var tight: bool = h.injuries.size() > 2     # many hurts: one line each and the Treat close under it
	for inj in h.injuries:
		var d: Dictionary = Run.C.injuries[inj]
		var il := _lbl("%s: %s" % [d.name, d.text], Vector2(ch[0], y), Vector2(ch[2], 22 if tight else 44), 14 if tight else 15, UiStyle.font_it, RUBRIC)
		if tight:
			il.autowrap_mode = TextServer.AUTOWRAP_OFF
			il.clip_text = true
			il.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
			il.tooltip_text = d.text
			il.mouse_filter = Control.MOUSE_FILTER_PASS
		var ij: String = inj
		var tp := int(Abbey.A.infirmarium.treat.price)
		var thid := int(h.id)
		var tb := _btn("Treat · %d" % tp, Vector2(ch[0], y + (24 if tight else 46)), Vector2(180, 32 if tight else 36), func(): act(Abbey.treat(Abbey.hero(thid), ij)), int(Run.meta.ostia) >= tp, Abbey.A.infirmarium.treat.text, 15)
		if washes.has(inj):               # hovering Treat lights the part it treats on the chart
			var wn: Control = washes[inj]
			tb.mouse_entered.connect(func(): wn.self_modulate = Color(1.6, 1.25, 1.2))
			tb.mouse_exited.connect(func(): wn.self_modulate = Color.WHITE)
		y += 62 if tight else 92
	var dr: int = Run.dread_count(h.deck)
	_lbl("Dread and afflictions in the deck: %d" % dr, Vector2(ch[0], y + 6), Vector2(ch[2], 24), 17, UiStyle.font_sc, RUBRIC if dr > 0 else INK)
	_lbl(("Shattered. %d descent%s of rest, or mending." % [int(h.shattered), "" if int(h.shattered) == 1 else "s"]) if not Abbey.can_descend(h) else "Fit to descend.", Vector2(ch[0], y + 36), Vector2(ch[2], 24), 17, UiStyle.font_sc, RUBRIC if not Abbey.can_descend(h) else Color("3a5a2a"))
	# Wenna's services
	var sv: Array = L.services
	var I: Dictionary = Abbey.A.infirmarium
	var sy: float = sv[1]
	for k in ["ease", "dread", "mend"]:
		var s: Dictionary = I[k]
		var ok: bool = int(Run.meta.ostia) >= int(s.price)
		if k == "ease": ok = ok and int(h.stress) > 0
		if k == "dread": ok = ok and dr > 0
		if k == "mend": ok = ok and not Abbey.can_descend(h)
		var key: String = k
		var hid := int(h.id)
		# look the hero up when clicked, never through the dictionary captured at build time: a save reload between
		# build and click left the old copy behind, so the ostia went but the stress stayed (playtest 2026-12-01)
		_btn("%s · %d" % [s.name, int(s.price)], Vector2(sv[0], sy), Vector2(sv[2], 48), func(): act(_infirm(key, Abbey.hero(hid))), ok, s.text, 18)
		_lbl(s.text, Vector2(sv[0] + 40, sy + 54), Vector2(sv[2] - 60, 56), 15, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		sy += 118

## Wenna marks each injury the patient carries on the Wound Man in her chart (grim/props_ink.js woundMan, drawn into
## the panel): the hurt part itself washed red and outlined (the bones of a broken arm, the ribs of one side, the
## shin and foot of a torn tendon, the skull of the shaken, the belly of a festering wound), the mark of the hurt on
## it (a crack, the weeping, the lines of the shaking), a ring round it and its name out in the margin. The wash
## breathes, so the chart reads as this patient's (Cole, 2026-12-02). Regions come from layout.json body.
const INJURY_AT := {"broken_ribs": "ribs", "festering": "gut", "torn_tendon": "leg", "shaken": "head", "broken_arm": "arm"}
const HURT_RED := Color(0.52, 0.06, 0.03)

func _anatomy(h: Dictionary) -> Dictionary:
	var regions: Dictionary = L.get("body", {})
	var inj: Array = h.get("injuries", []).filter(func(n): return regions.has(INJURY_AT.get(n, "gut")))
	if inj.is_empty():
		return {}
	var washes := {}
	for n in inj:                            # the red over each hurt part, breathing; brighter while its Treat is hovered
		var wash := Control.new()
		wash.size = size
		wash.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var shapes: Array = regions[INJURY_AT.get(n, "gut")].s
		wash.draw.connect(func():
			for sh in shapes:
				var p := _pts(sh.p)
				if sh.z:
					wash.draw_colored_polygon(p, Color(0.78, 0.1, 0.05, 0.42))
					p.append(p[0])
					wash.draw_polyline(p, Color(HURT_RED, 0.95), 1.7, true)
				else:
					wash.draw_polyline(p, Color(0.78, 0.1, 0.05, 0.55), 5.0, true)
					wash.draw_polyline(p, Color(HURT_RED, 0.95), 1.6, true))
		body.add_child(wash)
		wash.add_to_group("aching")   # it throbs by the clock (_process), so a redrawn panel does not start it again
		washes[n] = wash
	var c := Control.new()                  # the marks in her hand: steady
	c.size = size
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.draw.connect(func():
		var used := []
		for n in inj:
			var reg: Dictionary = regions[INJURY_AT.get(n, "gut")]
			var at := Vector2(reg.c[0], reg.c[1])
			var red := Color(HURT_RED, 0.92)
			var rng := RandomNumberGenerator.new()
			rng.seed = hash(n)
			var bb := Rect2(at, Vector2.ZERO)
			for sh in reg.s:
				for q in _pts(sh.p):
					bb = bb.expand(q)
			match n:
				"broken_ribs", "broken_arm":        # the break: a jagged crack across the bone, its ends splayed
					var dirn := Vector2(1, -0.35).normalized() if n == "broken_arm" else Vector2(0.3, 1).normalized()
					var nrm := Vector2(-dirn.y, dirn.x)
					var crack := PackedVector2Array()
					for q in 7:
						crack.append(at + dirn * (-13 + q * 4.3) + nrm * (3.2 if q % 2 else -3.2))
					c.draw_polyline(crack, Color(0.16, 0.03, 0.02), 2.6, true)
					c.draw_polyline(crack, red, 1.2, true)
				"festering":                        # the weeping: stipple and a few runs down
					for q in 26:
						var o := Vector2(rng.randf_range(-7, 7), rng.randf_range(-10, 10))
						c.draw_circle(at + o, rng.randf_range(0.8, 1.8), Color(0.28, 0.24, 0.06, 0.85) if q % 3 == 0 else red)
					for q in 3:
						var x0 := at.x - 4 + q * 4
						c.draw_line(Vector2(x0, at.y + 8), Vector2(x0 + rng.randf_range(-1, 1), at.y + 16 + rng.randf() * 8), red, 1.2)
				"shaken":                           # the lines of the shaking, out from the skull
					for q in 9:
						var th := -PI + 0.15 + q * (PI - 0.3) / 8.0
						var d := Vector2(cos(th), sin(th))
						c.draw_line(at + d * Vector2(24, 30), at + d * Vector2(33, 40), red, 1.5)
				_:                                  # the torn cord: a frayed break behind the ankle
					for q in 5:
						var y0 := at.y - 14 + q * 2.2
						c.draw_line(Vector2(at.x - 9, y0), Vector2(at.x - 3, y0 + rng.randf_range(-2, 2)), red, 1.2)
						c.draw_line(Vector2(at.x + 1, y0 + 1), Vector2(at.x + 7, y0 + rng.randf_range(-1, 3)), red, 1.2)
			var rx: float = max(16.0, bb.size.x * 0.5 + 9)
			var ry: float = max(16.0, bb.size.y * 0.5 + 9)
			var mid := bb.get_center()
			var ring := PackedVector2Array()                       # a ring drawn by hand, its ends overrunning
			for q in 30:
				var th := q / 26.0 * TAU
				ring.append(mid + Vector2(cos(th) * (rx + rng.randf_range(-1.6, 1.6)), sin(th) * (ry + rng.randf_range(-1.6, 1.6))))
			c.draw_polyline(ring, red, 1.8, true)
			var ly := mid.y - 8                                    # the leader to its name, out in the margin, clear of the others
			for u in used:
				if absf(ly - u) < 34:
					ly = u + 34
			used.append(ly)
			# in the paper's own margin, a word to a line, so nothing is written across its edge
			var lx := 716.0
			var words: PackedStringArray = String(Run.C.injuries[n].name).split(" ")
			c.draw_line(Vector2(mid.x - rx, mid.y), Vector2(lx, ly), red, 1.4)
			for wi in words.size():
				var w := UiStyle.font_it.get_string_size(words[wi], HORIZONTAL_ALIGNMENT_LEFT, -1, 15).x
				c.draw_string(UiStyle.font_it, Vector2(maxf(668.0, lx - 4 - w), ly + 5 + (wi - (words.size() - 1) / 2.0) * 15.0), words[wi], HORIZONTAL_ALIGNMENT_LEFT, -1, 15, red))
	body.add_child(c)
	return washes

static func _pts(flat: Array) -> PackedVector2Array:
	var p := PackedVector2Array()
	for i in range(0, flat.size() - 1, 2):
		p.append(Vector2(flat[i], flat[i + 1]))
	return p

func _need(h: Dictionary) -> int:
	return int(h.stress) + 50 * h.injuries.size() + 40 * Run.dread_count(h.deck) + (200 if not Abbey.can_descend(h) else 0)

func _infirm(k: String, h: Dictionary) -> String:
	match k:
		"ease": return Abbey.ease(h)
		"dread": return Abbey.lift_dread(h)
		"mend": return Abbey.mend(h)
	return ""

# ================================================================== Cellarium: the tally board
func _build_cellarium() -> void:
	var la: Array = L.lanes
	var lw: float = (1440 - 380) / 4.0
	var base := {"food": 8, "light": 6, "medicine": 2, "tools": 2}
	var bonus := {"food": 2 if Run.meta.unlocked.has("provisioner") else 0, "light": 2 if Run.meta.unlocked.has("lamplighter") else 0, "medicine": 1 if Run.meta.unlocked.has("surgeon") else 0, "tools": 0}
	var keys := ["food", "light", "medicine", "tools"]
	var spent := 0
	for k in 4:
		var key: String = keys[k]
		var c: Dictionary = Abbey.A.cellarium[key]
		var x0: float = 120 + k * lw
		var sx: float = x0 + lw / 2
		var have := int(Run.meta.provisions[key])
		spent += have * int(c.price)
		var t := _lbl(c.name, Vector2(x0 + 8, 104), Vector2(lw - 16, 30), 22, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_CENTER)
		_shadow(t)
		# what the company takes, set out on the lane's three shelves: one for every one counted, the ones bought
		# today chalked with a cross (2026-12-02, Cole: the tally sticks did not say what you are bringing)
		var total: int = base[key] + bonus[key] + have
		var nb: int = base[key] + bonus[key]
		var tex: Texture2D = load(SHOP_UI + "cel_%s.png" % key)
		var isz: Vector2 = CEL[key]
		var per := maxi(1, ceili(total / 3.0))
		var inner: float = lw - 64.0
		var stp: float = minf(isz.x * 0.95, (inner - isz.x) / maxf(1.0, per - 1)) if per > 1 else 0.0
		for q in total:
			var shelf := q / per
			var col := q % per
			var row_n := mini(per, total - shelf * per)
			var x0i: float = sx - (stp * (row_n - 1) + isz.x) / 2.0
			var it := TextureRect.new()
			it.texture = tex
			it.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			it.size = isz
			it.position = Vector2(x0i + col * stp, 96.0 + [330.0, 470.0, 610.0][mini(shelf, 2)] - isz.y + 4.0)
			it.mouse_filter = Control.MOUSE_FILTER_IGNORE
			if q >= nb:
				it.modulate = Color(1.1, 1.06, 0.98)
			body.add_child(it)
			if q >= nb:
				# chalked on the shelf's lip under what was bought this time, not floating over it
				var ch := _lbl("+", Vector2(it.position.x + (minf(stp, isz.x) if stp > 0.0 else isz.x) / 2.0 - 10, it.position.y + isz.y - 6), Vector2(20, 18), 17, UiStyle.font_sc, Color("f0ead8"), HORIZONTAL_ALIGNMENT_CENTER)
				ch.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.7))
				ch.add_theme_constant_override("outline_size", 4)
		var n1 := _lbl("%d" % total, Vector2(sx - 60, 96 + 178), Vector2(120, 50), 40, UiStyle.font_bl, Color("f4e2b4"), HORIZONTAL_ALIGNMENT_CENTER)
		_shadow(n1)
		var n2 := _lbl("%d usual%s · +%d bought" % [base[key], (" · +%d works" % bonus[key]) if bonus[key] > 0 else "", have], Vector2(x0 + 8, 96 + 720), Vector2(lw - 16, 28), 16, UiStyle.font_it, Color("f6e8c8"), HORIZONTAL_ALIGNMENT_CENTER)
		_shadow(n2)
		_btn("−", Vector2(sx - 112, 96 + 744), Vector2(66, 56), func(): act(Abbey.provision(key, -1)), have > 0, "Put one back on the shelf (refunded).", 30)
		_btn("Buy · %d" % int(c.price), Vector2(sx - 40, 96 + 744), Vector2(152, 56), func(): act(Abbey.provision(key, 1)), have < int(c.cap) and int(Run.meta.ostia) >= int(c.price), "%s\nUp to %d more." % [c.text, int(c.cap)], 24)
	# the slate: Godric's count for the next descent
	var sl: Array = L.slate
	var p: Dictionary = Run.meta.provisions
	var lines := ["For the next descent", ""]
	for key in keys:
		lines.append("%s  %d" % [Abbey.A.cellarium[key].name, base[key] + bonus[key] + int(p[key])])
	lines.append("")
	lines.append("Flasks on the belt  %d of %d" % [p.belt.size(), int(Run.meta.belt_max)])
	lines.append("Relics carried  %d of %d" % [Run.meta.carried.size(), Abbey.carry_cap()])
	lines.append("")
	lines.append("Chalked against the order:")
	lines.append("%d ostia" % spent)
	var r := _lbl("\n".join(lines), Vector2(sl[0] + 26, sl[1] + 30), Vector2(sl[2] - 52, sl[3] - 60), 19, UiStyle.font_it, CHALK, HORIZONTAL_ALIGNMENT_CENTER)
	r.add_theme_constant_override("line_spacing", 6)

# ================================================================== Sacristy: the relic case
func _build_sacristy() -> void:
	var te: Array = L.teeth
	var order: Array = Data.STORY.order
	var cl: Array = Run.meta.get("cleared", [])
	for i in 15:
		var wk: String = order[i]
		var nx: float = 150 + i * (1300 / 15.0)
		var have := cl.has(wk)
		var t := TextureRect.new()
		t.texture = Lighting.tex_at("res://assets/art/icons/t_tooth_charm.png")
		t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		t.position = Vector2(nx + 6, 96 + 66)
		t.size = Vector2(62, 70)
		t.modulate = Color(1.1, 1.0, 0.85) if have else Color(1, 1, 1, 0)   # an empty niche is empty: its number shows, and its hint
		if not have:
			# an empty niche shows the world's number cut in its back, not fifteen copies of the same dark tooth
			var nl := _lbl(ROMAN[i], Vector2(nx + 6, 96 + 82), Vector2(62, 36), 20, UiStyle.font_sc, Color(0.86, 0.72, 0.54, 0.75), HORIZONTAL_ALIGNMENT_CENTER)
			nl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.tooltip_text = ("The Tooth of %s. It is warm." % Data.WORLDS[wk].name) if have else "%s · %s\nIts Tooth is still in its ruler's keeping." % [ROMAN[i], Data.WORLDS[wk].name]
		t.mouse_filter = Control.MOUSE_FILTER_PASS
		body.add_child(t)
	# the case: owned relics first, then what Ide has to sell
	var cs: Array = L.case
	var cells := []
	for id in Run.meta.relics:
		cells.append({"id": id, "state": Run.meta.relics[id]})
	var stock: Array = Run.meta.stock.get("relics", [])
	for i in stock.size():
		cells.append({"id": stock[i].id, "state": "sale", "price": stock[i].price, "i": i})
	# the case's eighteen compartments are drawn into its art, so a case holding more (24 relics since 2026-12-10) turns
	# to a second tray of eighteen rather than squeezing the cushions
	var cols := 6
	var slots := 18
	var cw: float = cs[2] / float(cols)
	var chh: float = cs[3] / 3.0
	var trays: int = max(1, ceili(cells.size() / float(slots)))
	case_tray = clampi(case_tray, 0, trays - 1)
	cells = cells.slice(case_tray * slots, case_tray * slots + slots)
	if trays > 1:
		var lab: String = ROMAN[case_tray] + " of " + ROMAN[trays - 1]
		_btn("<", Vector2(cs[0] - 52, cs[1] + cs[3] / 2 - 24), Vector2(44, 48), _turn_tray.bind(-1), case_tray > 0, "The tray before.", 22)
		_btn(">", Vector2(cs[0] + cs[2] + 8, cs[1] + cs[3] / 2 - 24), Vector2(44, 48), _turn_tray.bind(1), case_tray < trays - 1, "The next tray.", 22)
		var tl := _lbl("Tray " + lab, Vector2(cs[0] + cs[2] - 200, cs[1] - 30), Vector2(200, 26), 17, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_RIGHT)
		_shadow(tl)
	for i in min(cells.size(), slots):
		var c: Dictionary = cells[i]
		var x: float = cs[0] + (i % cols) * cw
		var y: float = cs[1] + int(i / cols) * chh
		var id: String = c.id
		var rl: Dictionary = Run.C.relics[id]
		var carried: bool = Run.meta.carried.has(id)
		if c.state == "veiled":
			_slot(Vector2(x + cw / 2 - 44, y + 12), 88, "", func(): pass, "", "A veiled relic. Sister Ide must handle it before anyone carries it.")
			var v := _lbl("?", Vector2(x + cw / 2 - 44, y + 18), Vector2(88, 76), 56, UiStyle.font_bl, Color("8a7a6a"), HORIZONTAL_ALIGNMENT_CENTER)
			_shadow(v)
			var vl := _lbl("Veiled", Vector2(x, y + 102), Vector2(cw, 22), 17, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_CENTER)
			_shadow(vl)
			_btn("Identify · %d" % int(Abbey.A.sacristy.identify), Vector2(x + cw / 2 - 74, y + chh - 54), Vector2(148, 32), func(): act(Abbey.identify(id)), int(Run.meta.ostia) >= int(Abbey.A.sacristy.identify), "Ide will tell you what it is.", 14)
			continue
		var tip := "%s\n%s" % [rl.name, rl.text]
		if c.state == "sale":
			var idx: int = c.i
			_slot(Vector2(x + cw / 2 - 44, y + 8), 88, id, func(): pass, "", tip + "\nIde will part with it for %d ostia." % int(c.price), false, true)
			_seal(Vector2(x + cw - 34, y + 30), str(c.price), func(): act(Abbey.buy_relic(idx)), int(Run.meta.ostia) >= int(c.price), "Buy %s for %d ostia." % [rl.name, c.price], 50)
		else:
			_slot(Vector2(x + cw / 2 - 44, y + 8), 88, id, func(): act(Abbey.toggle_carry(id)), "sel" if carried else "", tip + ("\nCarried into the next descent. Click to leave it in the case." if carried else "\nClick to carry it into the next descent."), false, true)
		var nfs := 16
		while nfs > 12 and UiStyle.font_sc.get_string_size(rl.name, HORIZONTAL_ALIGNMENT_LEFT, -1, nfs).x > cw - 10:
			nfs -= 1   # a long name in a narrow compartment steps down rather than losing its end to an ellipsis
		var nl := _lbl(rl.name, Vector2(x + 4, y + 102), Vector2(cw - 8, 24), nfs, UiStyle.font_sc, Color("f4d890") if carried else CREAM, HORIZONTAL_ALIGNMENT_CENTER)
		_shadow(nl)
		var sub := "for sale" if c.state == "sale" else ("carried" if carried else "in the case")
		var sl := _lbl(sub, Vector2(x + 4, y + 124), Vector2(cw - 8, 24), 16, UiStyle.font_it, Color("f0e2c4") if carried else Color("e0d2b6"), HORIZONTAL_ALIGNMENT_CENTER)
		_shadow(sl)
	# the empty compartments lie under a dust sheet, so what is in the case is what the eye finds (review: 13 bare cushions)
	for i in range(min(cells.size(), slots), slots):
		var ex: float = cs[0] + (i % cols) * cw
		var ey: float = cs[1] + int(i / cols) * chh
		var dust := ColorRect.new()
		dust.color = Color(0.07, 0.03, 0.04, 0.55)
		dust.position = Vector2(ex + 6, ey + 6)
		dust.size = Vector2(cw - 12, chh - 12)
		dust.mouse_filter = Control.MOUSE_FILTER_IGNORE
		body.add_child(dust)
	if cells.is_empty():
		var e := _lbl("The case is empty. Relics come home from the worlds, veiled.", Vector2(cs[0], cs[1] + cs[3] / 2 - 20), Vector2(cs[2], 40), 20, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER)
		_shadow(e)
	# the altar cloth
	var cl2: Array = L.cloth
	_lbl("Carried into the next descent: %d of %d" % [Run.meta.carried.size(), Abbey.carry_cap()], Vector2(cl2[0], cl2[1] + 22), Vector2(cl2[2], 26), 19, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
	var names: Array = Run.meta.carried.map(func(i): return Run.C.relics[i].name)
	_lbl(", ".join(names) if not names.is_empty() else "Nothing. Click a relic in the case to lay it on the cloth.", Vector2(cl2[0] + 40, cl2[1] + 52), Vector2(cl2[2] - 80, 44), 17, UiStyle.font_it, INK, HORIZONTAL_ALIGNMENT_CENTER)

# ================================================================== Scriptorium: the Codex
func _build_scriptorium() -> void:
	var tabs := [["bestiary", "Bestiary"], ["ledger", "Ledger"], ["worlds", "The Worlds"], ["story", "The Story"], ["chronicle", "Chronicle"], ["lessons", "Tips"]]
	var tb: Array = L.tabs
	_tongues(tabs, tab, func(k): tab = k; page = 0; sel = {}; refresh())
	_album_book(Vector2(tb[0] + 70, tb[1] + tabs.size() * 70 + 8))
	call("_codex_" + tab)

## The album lies shut beside the Codex (2026-12-17): every card of the game, leaf by leaf (CardAlbum).
var album: CardAlbum = null

func _album_book(at: Vector2) -> void:
	var b := TextureButton.new()
	b.texture_normal = load("res://assets/art/ui/album/closed.png")
	b.ignore_texture_size = true
	b.stretch_mode = TextureButton.STRETCH_SCALE
	b.size = Vector2(90, 112)
	b.position = at
	b.pivot_offset = Vector2(45, 56)
	b.rotation_degrees = -4.0
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	b.tooltip_text = "The Album: every card of the order, set down leaf by leaf"
	b.mouse_entered.connect(func():
		Sfx.play("ui.hover")
		var tw := b.create_tween().set_parallel()
		tw.tween_property(b, "scale", Vector2(1.08, 1.08), 0.16).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		tw.tween_property(b, "rotation_degrees", -1.0, 0.16))
	b.mouse_exited.connect(func():
		var tw := b.create_tween().set_parallel()
		tw.tween_property(b, "scale", Vector2.ONE, 0.14)
		tw.tween_property(b, "rotation_degrees", -4.0, 0.14))
	b.pressed.connect(open_album)
	body.add_child(b)
	# its name on a parchment tag tied on with twine, as Lucan labels everything on his desk
	var tag := TextureRect.new()
	tag.texture = load(SHOP_UI + "tag.png")
	tag.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tag.size = Vector2(118, 30)
	tag.position = Vector2(at.x - 20, at.y + 112)
	tag.rotation_degrees = 3.0
	tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
	body.add_child(tag)
	var tl := _lbl("The Album", Vector2(14, 2), Vector2(100, 26), 16, UiStyle.font_sc, INK, HORIZONTAL_ALIGNMENT_CENTER, tag)
	tl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER

func open_album(section := "") -> void:
	if album != null:
		return
	album = CardAlbum.new()
	album.hub = hub
	album.sec = section
	album.on_close = func(): album = null
	add_child(album)

## The book's index: a leather tongue per section out of the fore-edge, the open one pulled out further and tooled
## in gilt, each stamped with its name (2026-12-17: was a column of red word-tags).
## edge: the page's fore-edge, where the tongues are glued; tw: how wide each tongue stands out.
func _tongues(tabs: Array, current: String, pick: Callable, edge := -1.0, tw := 160.0) -> void:
	var tb: Array = L.get("tabs", [1360, 170, 140, 640])
	if edge < 0.0:
		edge = float(tb[0])
	var tfs := 18   # one size for the set: the longest label decides it
	for t in tabs:
		tfs = min(tfs, _fit_fs(String(t[1]), tw - 38, 18, 13))
	for i in tabs.size():
		var t: Array = tabs[i]
		var on: bool = current == t[0]
		var b := TextureButton.new()
		Ink.tongue(b, on)
		# glued under the page's fore-edge, so only the tongue stands out past it and nothing of it lies on the text
		var rest := Vector2(edge + 4 + (10.0 if on else 0.0), tb[1] + i * 66)
		b.position = rest
		b.size = Vector2(tw, 58)
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		var key: String = t[0]
		b.pressed.connect(func():
			if key != current:
				Sfx.play("ui.tab")
				pick.call(key))
		b.mouse_entered.connect(func():
			if not on:
				b.create_tween().tween_property(b, "position:x", rest.x + 6, 0.12))
		b.mouse_exited.connect(func(): b.create_tween().tween_property(b, "position:x", rest.x, 0.12))
		body.add_child(b)
		var l := _lbl(t[1], Vector2(22, 0), Vector2(tw - 38, 54), tfs, UiStyle.font_sc, Color("ffe6b0") if on else Color("dcc8a2"), HORIZONTAL_ALIGNMENT_CENTER, b)
		l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		l.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.7))
		l.add_theme_constant_override("shadow_offset_y", 1)

static func _fit_fs(text: String, width: float, hi: int, lo: int) -> int:
	var fs := hi
	while fs > lo and UiStyle.font_sc.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > width:
		fs -= 1
	return fs

## A row of callings to choose from, each a portrait set in a cast ring (gilt for the one chosen), and "all" as a
## word at the head of the row (2026-12-17: was a grid of word buttons).
func _calling_row(pos: Vector2, w: float, keys: Array, current: String, pick: Callable) -> void:
	var all_w := 44.0
	Ink.choice_row(body, Vector2(pos.x, pos.y + 10), [["", "all", "Every calling"]], current, func(v): pick.call(v), 19)
	var n := keys.size()
	var step: float = min(58.0, (w - all_w - 24.0) / max(1, n))   # the last ring clears the page's ruled margin
	var d := step - 6.0
	for i in n:
		var k: String = keys[i]
		var on: bool = current == k
		var c := Vector2(pos.x + all_w + i * step + step / 2.0, pos.y + 22)
		var b := TextureButton.new()
		b.ignore_texture_size = true
		b.stretch_mode = TextureButton.STRETCH_SCALE
		b.texture_normal = load("res://assets/art/ui/ink/ring_gilt.png" if on else "res://assets/art/ui/ink/ring_iron.png")
		var dd: float = d + (6.0 if on else 0.0)
		b.size = Vector2(dd, dd)
		b.position = c - b.size / 2.0
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		b.tooltip_text = String(Data.HEROES[k].name)
		var disc := TextureRect.new()
		var at := AtlasTexture.new()
		at.atlas = load("res://assets/art/ui/portraits/%s.png" % k)
		var u: float = at.atlas.get_width() / 200.0   # the face, in the portrait's 200 x 240
		at.region = Rect2(28 * u, 4 * u, 150 * u, 150 * u)
		disc.texture = at
		disc.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		disc.size = b.size * 0.84
		disc.position = b.size * 0.08
		disc.show_behind_parent = true
		disc.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var m := ShaderMaterial.new()
		m.shader = CardAlbum.DISC
		m.set_shader_parameter("box", disc.size)
		m.set_shader_parameter("dim", 1.0 if on or current == "" else 0.62)
		disc.material = m
		b.add_child(disc)
		b.pressed.connect(func(): if not on: Sfx.play("ui.toggle"); pick.call(k))
		b.mouse_entered.connect(func(): m.set_shader_parameter("dim", 1.08))
		b.mouse_exited.connect(func(): m.set_shader_parameter("dim", 1.0 if on or current == "" else 0.62))
		body.add_child(b)

func _list_page(lp: Array, items: Array, label: Callable, pick: Callable, is_sel: Callable, rows := 14) -> void:
	var start := clampi(page, 0, max(0, items.size() - 1)) / rows * rows
	for i in range(start, min(items.size(), start + rows)):
		var it = items[i]
		var y: float = lp[1] + 52 + (i - start) * 40
		var r := _row(Vector2(lp[0] - 6, y - 2), Vector2(lp[2] + 12, 38), func(): pick.call(it), is_sel.call(it))
		var lab: Array = label.call(it)
		_lbl(lab[0], Vector2(lp[0] + 4, y + 4), Vector2(lp[2] - 200, 28), 18, UiStyle.font_sc, lab[1])
		_lbl(lab[2], Vector2(lp[0] + lp[2] - 190, y + 6), Vector2(160, 26), 14, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_RIGHT)
	if items.size() > rows:
		var cur := start / rows
		_btn("‹", Vector2(lp[0], lp[1] + 52 + rows * 40 + 4), Vector2(54, 38), func(): page = max(0, (cur - 1) * rows); refresh(), cur > 0, "Previous page", 28)
		_lbl("%d / %d" % [cur + 1, int(ceil(items.size() / float(rows)))], Vector2(lp[0] + 50, lp[1] + 56 + rows * 40), Vector2(80, 26), 16, UiStyle.font_sc, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		_btn("›", Vector2(lp[0] + 136, lp[1] + 52 + rows * 40 + 4), Vector2(54, 38), func(): page = (cur + 1) * rows; refresh(), start + rows < items.size(), "Next page", 28)

func _codex_bestiary() -> void:
	var lp: Array = L.left
	var rp: Array = L.right
	_head("Bestiary", Vector2(lp[0], lp[1] - 6), lp[2], RUBRIC, 30)
	var foes := []
	var opened: Array = Run.meta.get("doors", ["drowned"])
	for wk in Data.STORY.order:
		if not (opened.has(wk) or Run.all_cleared()):
			continue
		var w: Dictionary = Data.WORLDS[wk]
		for k in w.foes + w.elites + w.bosses:
			if not foes.has(k):
				foes.append(k)
	var seen := foes.filter(func(k): return Abbey.codex_depth(k) > 0).size()
	_lbl("%d of %d entries begun" % [seen, foes.size()], Vector2(lp[0], lp[1] + 26), Vector2(lp[2], 22), 15, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	_list_page(lp, foes, func(k): var d: int = Abbey.codex_depth(k); return [Data.ENEMIES[k].name if d > 0 else "· unrecorded ·", INK if d > 0 else BROWN, ("%s · met %d" % [{"foe": "foe", "elite": "elite", "boss": "ruler"}.get(Data.ENEMIES[k].get("tier", "foe"), "foe"), int(Abbey.codex_foe(k)[0])]) if d > 0 else ""],
		func(k): sel = {"kind": "foe", "key": k}; refresh(), func(k): return sel.get("key", "") == k)
	if sel.get("kind", "") != "foe":
		_lbl("Brother Lucan writes down every thing the company meets. Choose an entry.", Vector2(rp[0] + 20, rp[1] + 200), Vector2(rp[2] - 40, 80), 19, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		return
	var k: String = sel.key
	var e: Dictionary = Data.ENEMIES[k]
	var d := Abbey.codex_depth(k)
	var fk: Array = Abbey.codex_foe(k)
	if d == 0:
		_lbl("No one has come back from meeting this.", Vector2(rp[0] + 20, rp[1] + 200), Vector2(rp[2] - 40, 80), 20, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		return
	_head(e.name, Vector2(rp[0], rp[1] - 4), rp[2], RUBRIC, 34)
	_lbl("%s · %s · met %d, slain %d" % [Data.WORLDS[e.world].name, {"foe": "foe", "elite": "elite", "boss": "ruler"}.get(e.get("tier", "foe"), "foe"), int(fk[0]), int(fk[1])], Vector2(rp[0], rp[1] + 44), Vector2(rp[2], 24), 16, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	_lbl("Health %d · Armour %d%s" % [int(e.hp), int(e.armor), (" · Ward %d" % int(e.ward)) if int(e.get("ward", 0)) > 0 else ""], Vector2(rp[0], rp[1] + 76), Vector2(rp[2], 24), 19, UiStyle.font_sc, INK, HORIZONTAL_ALIGNMENT_CENTER)
	# Lucan's drawing of it, in sepia ink
	# the living-ink drawing the fight shows, falling back to the older one where a foe has no living-ink rig
	var fp := "res://assets/art/rigs_li/%s/full.webp" % k
	if not ResourceLoader.exists(fp):
		fp = "res://assets/art/rigs/%s/full.png" % k
	if ResourceLoader.exists(fp):
		var dr := TextureRect.new()
		dr.texture = load(fp)
		dr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		dr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		dr.position = Vector2(rp[0] + rp[2] / 2 - 170, rp[1] + 100)
		dr.size = Vector2(340, 200)
		dr.self_modulate = Color(0.62, 0.48, 0.34, 0.9) if d >= 2 else Color(0.2, 0.15, 0.1, 0.55)
		dr.mouse_filter = Control.MOUSE_FILTER_IGNORE
		body.add_child(dr)
	if d >= 2:
		_rich("[center][i]%s[/i][/center]" % e.get("lore", ""), Vector2(rp[0] + 20, rp[1] + 304), Vector2(rp[2] - 40, 46), 15)
	else:
		_lbl("Slay one, and Lucan can write what it is and what it does.", Vector2(rp[0] + 20, rp[1] + 306), Vector2(rp[2] - 40, 40), 16, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	# what it does: move names once met (the Ordo shows them), every move written out once slain, its traits too,
	# and a ruler's phases once fully known (slain 3 or studied)
	var mv := _rich(_codex_moves(e, d), Vector2(rp[0] + 20, rp[1] + 354), Vector2(rp[2] - 40, 186), 15)
	mv.scroll_active = true
	mv.mouse_filter = Control.MOUSE_FILTER_STOP
	var res: Dictionary = e.get("resist", {})
	if d >= 3:
		var parts := []
		for el in res:
			parts.append("%s %s" % [str(el).capitalize(), ("resists" if float(res[el]) < 1.0 else "suffers") if res[el] is float or res[el] is int else str(res[el])])
		_lbl("Courses: " + (", ".join(parts) if not parts.is_empty() else "no element troubles it more than another."), Vector2(rp[0] + 20, rp[1] + 548), Vector2(rp[2] - 40, 60), 16, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
	else:
		_lbl("Its courses%s are unknown (slay %d, or commission a study)." % [" and phases" if not e.get("phases", []).is_empty() else "", int(Abbey.A.scriptorium.reveal_kills)], Vector2(rp[0] + 20, rp[1] + 546), Vector2(rp[2] - 40, 40), 15, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		_btn("Commission a study · %d" % int(Abbey.A.scriptorium.study), Vector2(rp[0] + rp[2] / 2 - 150, rp[1] + 588), Vector2(300, 44), func(): act(Abbey.study(k)), int(Run.meta.ostia) >= int(Abbey.A.scriptorium.study), "Lucan writes out everything the order knows of it.")

## The Codex's account of a foe's moves, traits and phases, as much as the order has learned (depth 1-3).
func _codex_moves(e: Dictionary, d: int) -> String:
	var ints: Dictionary = e.get("intents", {})
	var lines := []
	if d < 2:
		var names := []
		for k in ints:
			names.append(String(ints[k].name))
		lines.append("[b]Moves seen:[/b] " + ", ".join(names))
		lines.append("[i][color=#7a5a3a]Slay one to learn what each does.[/color][/i]")
		return "\n".join(lines)
	lines.append("[b]Moves[/b]")
	for k in ints:
		var it: Dictionary = ints[k]
		lines.append("[b]%s[/b] (%s): %s" % [it.name, it.get("kind", "attack"), it.get("text", "")])
	var traits: Array = e.get("traits", [])
	if not traits.is_empty():
		lines.append("")
		lines.append("[b]Traits[/b]")
		for t in traits:
			var tt: String = t.get("text", "")
			if t.get("on", "") == "hit":
				# every on-hit trait shares the engine's cap (Combat.TRIGGER_LIMIT), so the Codex states it for all of them
				tt = tt.trim_suffix(".") + " (at most %d times a round)." % Combat.TRIGGER_LIMIT
			lines.append("[b]%s[/b]: %s" % [t.get("name", ""), tt])
	var phases: Array = e.get("phases", [])
	if not phases.is_empty():
		lines.append("")
		if d >= 3:
			lines.append("[b]Phases[/b]")
			for ph in phases:
				lines.append("[b]At %d%% health[/b]: %s" % [int(ph.at), ph.get("text", "")])
		else:
			lines.append("[i][color=#7a5a3a]It changes as it weakens. Lucan needs more to say how.[/color][/i]")
	return "\n".join(lines)

var ledger_cls := ""

## Every lesson, to read again or play again the next time its moment comes; lessons can be turned off or on here.
func _codex_lessons() -> void:
	var lp: Array = L.left
	var rp: Array = L.right
	_head("Tips", Vector2(lp[0], lp[1] - 6), lp[2], RUBRIC, 30)
	var ids: Array = Tutor.data().get("order", [])
	var heard := ids.filter(func(id): return Tutor.is_done(id)).size()
	_lbl("%d of %d seen" % [heard, ids.size()], Vector2(lp[0], lp[1] + 26), Vector2(lp[2], 22), 15, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	var on := Tutor.enabled()
	var lw: float = UiStyle.font_sc.get_string_size("Tips:", HORIZONTAL_ALIGNMENT_LEFT, -1, 20).x
	var ow: float = UiStyle.font_it.get_string_size("on  ·  off", HORIZONTAL_ALIGNMENT_LEFT, -1, 20).x + 30.0
	var lx: float = lp[0] + (lp[2] - lw - 12.0 - ow) / 2.0
	_lbl("Tips:", Vector2(lx, lp[1] + 50), Vector2(lw + 4, 30), 20, UiStyle.font_sc, BROWN)
	Ink.choice_row(body, Vector2(lx + lw + 12.0, lp[1] + 46), [[true, "on", "Each tip plays once, when its moment comes."], [false, "off", "When off, no tip plays."]], on, func(v): Tutor.set_enabled(v); refresh(), 20, false, "·")
	var lp2: Array = [lp[0], lp[1] + 38, lp[2], lp[3]]
	_list_page(lp2, ids, func(id):
		var l := Tutor.lesson_of(id)
		return [l.get("title", id), INK if Tutor.is_done(id) else BROWN, l.get("group", "")],
		func(id): sel = {"kind": "lesson", "id": id}; refresh(), func(id): return sel.get("id", "") == id, 13)
	if sel.get("kind", "") != "lesson":
		_lbl("Every tip, at more length. Choose one.", Vector2(rp[0] + 20, rp[1] + 200), Vector2(rp[2] - 40, 80), 19, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		return
	var id: String = sel.id
	var l := Tutor.lesson_of(id)
	_head(l.get("title", id), Vector2(rp[0], rp[1] - 4), rp[2], RUBRIC, 34)
	_lbl("%s · %s" % [Tutor.speaker(String(l.get("speaker", ""))), l.get("group", "")], Vector2(rp[0], rp[1] + 44), Vector2(rp[2], 24), 16, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	var parts := []
	var generic := {"{card}": "a card", "{card_id}": "", "{foe}": "The foe", "{foe_id}": "", "{elem}": "a course", "{elem2}": "another course", "{hero}": "A hero", "{hero_id}": ""}
	for m in l.get("more", []):   # the long form: the tip on screen says less
		var t := Tutor.keys_in(String(m))
		for k in generic:
			t = t.replace(k, generic[k])
		parts.append(t)
	var r := _rich("\n\n".join(parts), Vector2(rp[0] + 24, rp[1] + 84), Vector2(rp[2] - 48, 470), 16)
	r.scroll_active = true
	r.mouse_filter = Control.MOUSE_FILTER_STOP
	_btn("Play it again", Vector2(rp[0] + rp[2] / 2.0 - 120, rp[1] + 570), Vector2(240, 42), func(): Tutor.replay(id); act("It will play again the next time its moment comes."), true, "Plays the next time you reach it (a room, a screen, or a moment in a fight).")

## Lucan's Ledger: the cards still to be earned, each with its task and how far along it is (mysteries show a hint).
func _codex_ledger() -> void:
	var lp: Array = L.left
	var rp: Array = L.right
	_head("Ledger", Vector2(lp[0], lp[1] - 6), lp[2], RUBRIC, 30)
	var all := Unlocks.ledger(ledger_cls)
	var earned := all.filter(func(id): return not Unlocks.is_locked(id)).size()
	_lbl("%d of %d cards earned" % [earned, all.size()], Vector2(lp[0], lp[1] + 26), Vector2(lp[2], 22), 15, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	_calling_row(Vector2(lp[0], lp[1] + 46), lp[2], Data.CLASS_ORDER.filter(func(k): return Unlocks.ledger(k).size() > 0), ledger_cls, func(k): ledger_cls = k; page = 0; sel = {}; refresh())
	var lp2: Array = [lp[0], lp[1] + 72, lp[2], lp[3]]
	_list_page(lp2, all, func(id):
		var t: Dictionary = Unlocks.tasks()[id]
		var locked := Unlocks.is_locked(id)
		var right := "earned"
		if locked:
			right = "?" if t.get("mystery", false) else ("best %d / %d" if String(t.kind) == "fight" else "%d / %d") % [min(Unlocks.progress(t), int(t.need)), int(t.need)]
		return [Data.CARDS[id].name, BROWN if locked else INK, right],
		func(id): sel = {"kind": "card", "id": id}; refresh(), func(id): return sel.get("id", "") == id, 11)
	if sel.get("kind", "") != "card":
		_lbl("Every deed of the order is written here, and what it earns. Choose a card.", Vector2(rp[0] + 20, rp[1] + 200), Vector2(rp[2] - 40, 80), 19, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		return
	var id: String = sel.id
	var t: Dictionary = Unlocks.tasks()[id]
	var locked := Unlocks.is_locked(id)
	var mystery: bool = locked and t.get("mystery", false)
	_head(Data.CARDS[id].name, Vector2(rp[0], rp[1] - 4), rp[2], RUBRIC, 34)
	var tier: String = {"early": "Early", "progress": "Steady", "hard": "Hard"}.get(String(t.get("tier", "")), "")
	_lbl("%s · %s%s" % [Data.HEROES[t.cls].name, (tier + " task · ") if tier != "" else "", "earned" if not locked else "not yet earned"], Vector2(rp[0], rp[1] + 44), Vector2(rp[2], 24), 16, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	var cv := UiCard.new()
	cv.setup(self, -1, -1, id)
	cv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var k := 1.15
	cv.scale = Vector2(k, k)
	cv.position = Vector2(rp[0] + rp[2] / 2.0 - UiCard.W * k / 2.0, rp[1] + 80)
	if locked:
		cv.modulate = Color(0.55, 0.5, 0.45, 0.9)   # still in Lucan's locked press
	body.add_child(cv)
	var ty: float = rp[1] + 96 + UiCard.H * k
	if mystery:
		_rich("[center][i]\"%s\"[/i][/center]" % t.get("hint", ""), Vector2(rp[0] + 20, ty), Vector2(rp[2] - 40, 50), 18)
		_lbl("A mystery: Lucan has only rumour of what earns it.", Vector2(rp[0] + 20, ty + 52), Vector2(rp[2] - 40, 26), 15, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	else:
		_rich("[center]%s[/center]" % t.text, Vector2(rp[0] + 20, ty), Vector2(rp[2] - 40, 50), 19)
		var p: int = min(Unlocks.progress(t), int(t.need))
		var line := "Earned." if not locked else ("Done once: not yet." if int(t.need) == 1 else "%d of %d · %d to go" % [p, int(t.need), int(t.need) - p])
		if locked and String(t.kind) == "fight":
			line = "Best in one fight so far: %d of %d" % [p, int(t.need)]   # the record to beat, not a running total
		_lbl(line, Vector2(rp[0] + 20, ty + 52), Vector2(rp[2] - 40, 26), 17, UiStyle.font_sc, RUBRIC if locked else INK, HORIZONTAL_ALIGNMENT_CENTER)

func _codex_worlds() -> void:
	var lp: Array = L.left
	var rp: Array = L.right
	_head("The Worlds", Vector2(lp[0], lp[1] - 6), lp[2], RUBRIC, 30)
	var ws: Array = Data.STORY.order
	_list_page(lp, ws, func(wk): var i: int = ws.find(wk); var open: bool = Run.door_open(wk); return ["%s · %s" % [ROMAN[i], Data.WORLDS[wk].name if open else "Sealed"], INK if open else BROWN, "cleared" if Run.meta.cleared.has(wk) else ("open" if open else "")],
		func(wk): sel = {"kind": "world", "key": wk}; refresh(), func(wk): return sel.get("key", "") == wk, 15)
	if sel.get("kind", "") != "world":
		_lbl("Fifteen doors, one road. Choose a world.", Vector2(rp[0] + 20, rp[1] + 200), Vector2(rp[2] - 40, 60), 19, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		return
	var wk: String = sel.key
	var w: Dictionary = Data.WORLDS[wk]
	if not Run.door_open(wk):
		_head("Sealed", Vector2(rp[0], rp[1]), rp[2], RUBRIC, 34)
		_lbl("Clear %s to open it." % Data.WORLDS[Run.prev_on_road(wk)].name, Vector2(rp[0] + 20, rp[1] + 70), Vector2(rp[2] - 40, 60), 18, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		return
	_head(w.name, Vector2(rp[0], rp[1] - 4), rp[2], RUBRIC, 34)
	_lbl("Act %s, %s · %s and %s · %s" % [ROMAN[int(w.act) - 1], w.act_name, str(w.pair[0]).capitalize(), str(w.pair[1]).capitalize(), w.conjunction], Vector2(rp[0], rp[1] + 44), Vector2(rp[2], 24), 16, UiStyle.font_sc, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	_rich("%s\n\n[color=#7a2a1a][i]Why the company came: %s[/i][/color]" % [w.blurb, w.lead], Vector2(rp[0] + 20, rp[1] + 84), Vector2(rp[2] - 40, 300), 18)
	var rulers: Array = w.bosses.map(func(k): return Data.ENEMIES[k].name if Abbey.codex_depth(k) > 0 else "unrecorded")
	_lbl(("Rulers: " if rulers.size() > 1 else "Ruler: ") + ", ".join(rulers), Vector2(rp[0] + 20, rp[1] + 420), Vector2(rp[2] - 40, 50), 18, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)

## The story so far (Cole, 2026-12-24): each world as the company met it, what it found there and what it learned, with
## the sentence Lucan wrote. A world is written as far as it has been told.
func _codex_story() -> void:
	var lp: Array = L.left
	var rp: Array = L.right
	_head("The Story", Vector2(lp[0], lp[1] - 6), lp[2], RUBRIC, 30)
	var ws: Array = Data.STORY.order
	var cl: Array = Run.meta.get("cleared", [])
	if sel.get("kind", "") != "page":
		# opened at the newest world there is something to read of
		var at := String(ws[0])
		for wk in ws:
			if cl.has(wk) or Tale.told("arrive:" + wk):
				at = wk
		sel = {"kind": "page", "key": at}
	_list_page(lp, ws, func(wk): var i: int = ws.find(wk); var known: bool = cl.has(wk) or Tale.told("arrive:" + wk); return ["%s \u00b7 %s" % [ROMAN[i], Data.WORLDS[wk].name if known else "Not yet written"], INK if known else BROWN, "learned" if cl.has(wk) else ("begun" if known else "")],
		func(wk): sel = {"kind": "page", "key": wk}; refresh(), func(wk): return sel.get("key", "") == wk, 15)
	var wk: String = sel.key
	var t: Dictionary = Tale.world(wk)
	var done: bool = cl.has(wk)
	if not done and not Tale.told("arrive:" + wk):
		_head("Not Yet Written", Vector2(rp[0], rp[1]), rp[2], RUBRIC, 34)
		_lbl("Lucan writes what the company learns, world by world. This page is ruled and waiting.", Vector2(rp[0] + 20, rp[1] + 100), Vector2(rp[2] - 40, 60), 18, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		return
	_head(Data.WORLDS[wk].name, Vector2(rp[0], rp[1] - 4), rp[2], RUBRIC, 34)
	_lbl(Tale.question(wk), Vector2(rp[0], rp[1] + 44), Vector2(rp[2], 26), 17, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	var parts := [String(t.arrive)]
	if done or Tale.told("found:" + wk):
		parts.append(String(t.found))
	if done:
		parts.append(String(t.won))
		parts.append("[color=#7a2a1a][i]%s[/i][/color]" % Abbey.A.pages[wk])
	_rich("\n\n".join(parts), Vector2(rp[0] + 20, rp[1] + 84), Vector2(rp[2] - 40, rp[3] - 96), 17)

func _codex_chronicle() -> void:
	var lp: Array = L.left
	var rp: Array = L.right
	_head("The Chronicle", Vector2(lp[0], lp[1] - 6), lp[2], RUBRIC, 30)
	var m: Dictionary = Run.meta
	var lines := [
		"Descents begun: %d" % int(m.get("runs", 0)),
		"Worlds cleared: %d of 15" % m.get("cleared", []).size(),
		"Deepest step: %d" % int(m.get("best_depth", 0)),
		"Victories: %d" % int(m.get("wins", 0)),
		"Cards set down by Lucan: %d" % m.codex.cards.size(),
		"Foes recorded: %d" % m.codex.foes.size(),
	]
	_lbl("\n".join(lines), Vector2(lp[0] + 20, lp[1] + 60), Vector2(lp[2] - 40, 300), 20, UiStyle.font_sc, INK)
	_head("The Guests", Vector2(rp[0], rp[1] - 6), rp[2], RUBRIC, 30)
	var y: float = rp[1] + 56
	for h in m.roster.slice(0, 10):
		_lbl("%s, %s" % [h.name, _hero_line(h)], Vector2(rp[0] + 10, y), Vector2(rp[2] - 20, 24), 16, UiStyle.font_rm, INK)
		_lbl("%d descents" % int(h.get("descents", 0)), Vector2(rp[0] + 10, y + 22), Vector2(rp[2] - 20, 20), 14, UiStyle.font_it, BROWN)
		y += 52

# ================================================================== Chapter House: the charter
var chapter_tab := "charter"
var deck_cls := ""

## Two tabs beside the book, as the Codex has: the charter (works, callings and vows) and the starting decks.
func _chapter_tabs() -> void:
	var tb: Array = L.get("tabs", [1360, 170, 140, 640])
	var tabs := [["charter", "The Charter"], ["callings", "The Callings"], ["decks", "Starting Decks"]]
	# the charter's sheet runs wider than the Codex's book: its tongues stand past its own edge (x 1436)
	_tongues(tabs, chapter_tab, func(k): chapter_tab = k; page = 0; sel = {}; refresh(), 1412.0, 152.0)

func _build_chapter() -> void:
	_chapter_tabs()
	if chapter_tab == "decks":
		_chapter_decks()
		return
	if chapter_tab == "callings":
		_chapter_callings()
		return
	var lp: Array = L.left
	var rp: Array = L.right
	_head("Works of the Abbey", Vector2(lp[0], lp[1] - 10), lp[2], RUBRIC, 30)
	var us := Abbey.all_unlocks()
	var y: float = lp[1] + 40
	for id in us:
		var u: Dictionary = us[id]
		var have: bool = Run.meta.unlocked.has(id)
		_lbl(u.name, Vector2(lp[0] + 10, y), Vector2(lp[2] - 100, 24), 18, UiStyle.font_sc, INK if not have else Color("6a4a0c"))
		_lbl(u.get("text", ""), Vector2(lp[0] + 10, y + 22), Vector2(lp[2] - 100, 22), 14, UiStyle.font_it, BROWN)
		var key: String = id
		if have:
			_lbl("signed", Vector2(lp[0] + lp[2] - 90, y + 10), Vector2(86, 24), 16, UiStyle.font_it, Color("6a4a0c"), HORIZONTAL_ALIGNMENT_CENTER)
		else:
			_seal(Vector2(lp[0] + lp[2] - 44, y + 20), str(u.cost), func(): act(Abbey.buy_unlock(key)), int(Run.meta.ostia) >= int(u.cost), "Have Aldric sign it into the charter for %d ostia." % u.cost, 42)
		y += 47
	_head("The Vows", Vector2(rp[0], rp[1] - 10), rp[2], RUBRIC, 30)
	var nv: int = Run.meta.vows.filter(func(v): return Abbey._vow_index(v) < Run.asc_max()).size()
	_lbl("Taken here, they bind every descent. %d of 15 may be sworn." % Run.asc_max(), Vector2(rp[0], rp[1] + 30), Vector2(rp[2], 22), 15, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	# what the vows pay, and the cards only a sworn company can earn (playtest 2026-12-01)
	var pay := "%d sworn: +%d%% Ostia and +%d%% experience from every descent." % [nv, int(round((Run.vow_mult("ostia", nv) - 1.0) * 100)), int(round((Run.vow_mult("xp", nv) - 1.0) * 100))] if nv > 0 else "Each vow adds 10% Ostia and 6% experience. Some cards are earned only under vows."
	_lbl(pay, Vector2(rp[0], rp[1] + 569), Vector2(rp[2], 20), 15, UiStyle.font_it, RUBRIC if nv > 0 else BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	y = rp[1] + 58
	for i in Run.C.ascension.size():
		var a: Dictionary = Run.C.ascension[i]
		var sworn: bool = Run.meta.vows.has(a.id)
		var open: bool = i < Run.asc_max()
		var vid: String = a.id
		var r := _row(Vector2(rp[0] - 4, y - 2), Vector2(rp[2] + 8, 33), func(): act(Abbey.toggle_vow(vid)), sworn, a.text if open else "Win a descent to be trusted with this vow.")
		r.disabled = not open
		if sworn:
			var mark := TextureRect.new()
			mark.texture = load(UI + "seal_door.png")
			mark.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			mark.position = Vector2(rp[0] + 2, y + 2)
			mark.size = Vector2(28, 28)
			mark.mouse_filter = Control.MOUSE_FILTER_IGNORE
			body.add_child(mark)
		else:
			# an unsworn vow is an empty ring ruled in ink, waiting for its seal (review: grey blobs)
			var ring := Control.new()
			ring.position = Vector2(rp[0] + 2, y + 2)
			ring.size = Vector2(28, 28)
			ring.mouse_filter = Control.MOUSE_FILTER_IGNORE
			var oa := 1.0 if open else 0.3
			ring.draw.connect(func(): ring.draw_arc(Vector2(14, 14), 10.5, 0, TAU, 32, Color(0.16, 0.09, 0.05, oa), 2.6, true); ring.draw_arc(Vector2(14, 14), 6.5, 0, TAU, 24, Color(0.54, 0.1, 0.08, oa * 0.7), 1.4, true))
			body.add_child(ring)
		_lbl("%s · %s" % [ROMAN[i], a.name], Vector2(rp[0] + 40, y + 4), Vector2(250, 26), 17, UiStyle.font_sc, (RUBRIC if sworn else INK) if open else BROWN)
		_lbl(a.text, Vector2(rp[0] + 280, y + 6), Vector2(rp[2] - 300, 26), 14, UiStyle.font_it, BROWN if open else Color(0.36, 0.28, 0.21, 0.85))
		y += 33   # fifteen vows end above the ruled line, and what they pay stands between it and the turned-up foot

## The Callings (Cole, 2026-12-17): every calling of the order, open or not, can be looked at before it is earned, so
## a new player knows what a name in the book means. Callings are no longer bought: each is earned by a deed (heroes.json
## "unlock"). The left page lists them with how far each deed has come; the right page shows the chosen one whole.
func _chapter_callings() -> void:
	var lp: Array = L.left
	var rp: Array = L.right
	_head("The Callings", Vector2(lp[0], lp[1] - 10), lp[2], RUBRIC, 30)
	var keys: Array = Data.CLASS_ORDER.duplicate()
	var open := keys.filter(func(k): return Run.class_unlocked(k)).size()
	_lbl("%d of %d have come to the abbey" % [open, keys.size()], Vector2(lp[0], lp[1] + 26), Vector2(lp[2], 22), 15, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	_list_page(lp, keys, func(k):
		var t := Run.calling_task(k)
		var hidden := _calling_hidden(k)
		var right := "in the order" if Run.class_unlocked(k) else ("not yet known" if hidden else "%d / %d" % [min(Unlocks.progress(t), int(t.need)), int(t.need)])
		return ["· a calling not yet known ·" if hidden else String(Data.HEROES[k].name), INK if Run.class_unlocked(k) else BROWN, right],
		func(k): sel = {"kind": "calling", "key": k}; refresh(), func(k): return sel.get("key", "") == k)
	if sel.get("kind", "") != "calling":
		var l := _lbl("Every calling of the order is written here, with what it brings and the deed that brings it to the abbey. Choose a calling.", Vector2(rp[0] + 20, rp[1] + 200), Vector2(rp[2] - 40, 110), 19, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		return
	_calling_sheet(String(sel.key), rp)

## A secret calling stays a blank line until it comes.
func _calling_hidden(k: String) -> bool:
	return String(Run.calling_task(k).get("kind", "")) == "secret" and not Run.class_unlocked(k)

## One calling, whole: portrait, blurb, body, ranks, kit, paths with their riders, the starting deck as cards, and the
## deed that brings it with its progress.
func _calling_sheet(k: String, rp: Array) -> void:
	var hd: Dictionary = Data.HEROES[k]
	var t := Run.calling_task(k)
	var have := Run.class_unlocked(k)
	if _calling_hidden(k):
		_head("· not yet known ·", Vector2(rp[0], rp[1] - 4), rp[2], RUBRIC, 34)
		_rich("[center][i]%s[/i][/center]" % String(t.get("text", "")), Vector2(rp[0] + 30, rp[1] + 180), Vector2(rp[2] - 150, 120), 20, BROWN)
		return
	var x: float = rp[0]
	var y: float = rp[1]
	_head(String(hd.name), Vector2(x, y - 4), rp[2], RUBRIC, 34)
	var tw: float = rp[2] - 90   # text stops short of the tabs that stand over the page's right edge
	_rich("[center][i]%s[/i][/center]" % String(hd.blurb), Vector2(x + 10, y + 44), Vector2(tw, 50), 15, BROWN)
	# portrait: the painted one, or the hero's figure until the portrait is drawn
	var pp := UI + "portraits/%s.png" % k
	if ResourceLoader.exists(pp) or FileAccess.file_exists(pp):
		_portrait(k, Vector2(x + 14, y + 98), Vector2(112, 134), true, null, not have)
	elif ResourceLoader.exists(String(hd.get("art", ""))):
		var tr := TextureRect.new()
		tr.texture = load(String(hd.art))
		tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		tr.position = Vector2(x + 14, y + 98)
		tr.size = Vector2(112, 134)
		tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
		if not have:
			tr.modulate = Color(0.55, 0.5, 0.5)
		body.add_child(tr)
	# body, ranks and kit
	var ranks := {}
	for cid in hd.deck:
		for r in Data.CARDS[cid].get("use", [1, 2, 3, 4]):
			ranks[int(r)] = true
	var rk: Array = ranks.keys()
	rk.sort()
	var rtxt := "rank %d" % rk[0] if rk.size() == 1 else "ranks %d to %d" % [rk[0], rk[-1]]
	var kit := []
	for cid in hd.get("kit", []):
		if Data.CARDS.has(cid):
			kit.append("[b]%s[/b]: %s" % [Data.CARDS[cid].name, UiStyle.rules_links(String(Data.CARDS[cid].text))])
	var info := "[b]Health[/b] %d   [b]Armour[/b] %d   [b]Grit[/b] %d\nFights from %s.\n[b]Kit[/b], always in hand: %s" % [int(hd.hp), int(hd.armor), int(hd.grit), rtxt, ", ".join(kit) if not kit.is_empty() else "none"]
	_rich(info, Vector2(x + 144, y + 104), Vector2(tw - 134, 130), 15)
	# the three paths and their riders
	var pl := []
	for sk in hd.subclasses:
		var pd := Paths.path(sk)
		pl.append("[b]%s[/b]: [color=#%s]%s[/color]" % [hd.subclasses[sk], pd.get("ink", "5a3a2a"), UiStyle.rules_links(String(pd.get("rider", {}).get("text", "")))])
	_lbl("Paths, chosen at level 4", Vector2(x, y + 240), Vector2(rp[2], 22), 15, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
	_rich("\n".join(pl), Vector2(x + 14, y + 262), Vector2(tw, 70), 14)
	# the starting deck, one card of each with its count
	_lbl("Starting deck", Vector2(x, y + 334), Vector2(rp[2], 22), 15, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
	var uniq := []
	var count := {}
	for c in hd.deck:
		if not count.has(c):
			uniq.append(c)
			count[c] = 0
		count[c] += 1
	var gap := 8.0
	var kk: float = min(0.42, (rp[2] - gap * (uniq.size() - 1)) / (uniq.size() * UiCard.W))
	var x0: float = x + (rp[2] - (uniq.size() * UiCard.W * kk + (uniq.size() - 1) * gap)) / 2.0
	for i in uniq.size():
		var cv := UiCard.new()
		cv.setup(self, -1, -1, String(uniq[i]))
		cv.scale = Vector2(kk, kk)
		cv.position = Vector2(x0 + i * (UiCard.W * kk + gap), y + 380)
		cv.tooltip_text = "%s%s: %s" % [("%d copies. " % count[uniq[i]]) if count[uniq[i]] > 1 else "", Data.CARDS[uniq[i]].name, Data.CARDS[uniq[i]].text]
		body.add_child(cv)
		if int(count[uniq[i]]) > 1:
			_lbl("\u00d7%d" % count[uniq[i]], cv.position + Vector2(UiCard.W * kk - 40, -22), Vector2(40, 20), 17, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_RIGHT)
	# the deed
	var dy: float = y + 380 + UiCard.H * kk + 14
	if t.is_empty():
		_lbl("One of the three callings the order began with.", Vector2(x, dy + 10), Vector2(rp[2], 24), 17, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		return
	var need := int(t.need)
	var got: int = min(Unlocks.progress(t), need) if not have else need
	_rich("[center][b]To bring them to the abbey:[/b] %s[/center]" % String(t.text), Vector2(x + 20, dy), Vector2(tw - 20, 50), 17)
	if have:
		_lbl("Come to the abbey. Recruits of this calling can wait at the Guesthouse gate.", Vector2(x, dy + 52), Vector2(rp[2], 24), 16, UiStyle.font_it, Color("6a4a0c"), HORIZONTAL_ALIGNMENT_CENTER)
	elif need > 1:
		_bar(Vector2(x + 120, dy + 54), rp[2] - 240, got / float(need), Color(0.7, 0.4, 0.2), 12)
		_lbl("%d of %d" % [got, need], Vector2(x, dy + 70), Vector2(rp[2], 22), 15, UiStyle.font_sc, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	else:
		_lbl("Not yet done. It is counted at the end of a descent.", Vector2(x, dy + 52), Vector2(rp[2], 24), 16, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)

## Starting decks (Cole, 2026-12-08): a deck for each path. The left page lists them by calling with how far each
## one's task has come; the right page shows the chosen deck's ten cards, its task, and Aldric's seal to buy it once
## the task is done (StarterDecks). Bought decks are chosen per hero on the Prepare screen.
func _chapter_decks() -> void:
	var lp: Array = L.left
	var rp: Array = L.right
	_head("Starting Decks", Vector2(lp[0], lp[1] - 10), lp[2], RUBRIC, 30)
	var ids := []
	for k in Data.CLASS_ORDER:
		if deck_cls == "" or deck_cls == k:
			ids += StarterDecks.for_calling(k)
	var have := ids.filter(func(id): return StarterDecks.owned(id)).size()
	_lbl("%d of %d in the charter" % [have, ids.size()], Vector2(lp[0], lp[1] + 26), Vector2(lp[2], 22), 15, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	_calling_row(Vector2(lp[0], lp[1] + 46), lp[2], Data.CLASS_ORDER.filter(func(k): return not StarterDecks.for_calling(k).is_empty()), deck_cls, func(k): deck_cls = k; page = 0; sel = {}; refresh())
	var lp2: Array = [lp[0], lp[1] + 72, lp[2], lp[3]]
	_list_page(lp2, ids, func(id):
		var d := StarterDecks.deck(id)
		var t := StarterDecks.task(id)
		var right := "in the charter" if StarterDecks.owned(id) else ("%d ostia" % int(d.cost) if StarterDecks.task_done(id) else "%d / %d" % [min(Unlocks.progress(t), int(t.need)), int(t.need)])
		var who: String = String(Data.HEROES[d.cls].name).trim_prefix("The ")
		return ["%s · %s" % [who, StarterDecks.name_of(id)], INK if StarterDecks.owned(id) or StarterDecks.task_done(id) else BROWN, right],
		func(id): sel = {"kind": "deck", "id": id}; refresh(), func(id): return sel.get("id", "") == id, 11)
	if sel.get("kind", "") != "deck":
		_lbl("Each path has its own way into the deep. Earn a deck by the deed written against it, then have Aldric sign it into the charter. Choose a deck.", Vector2(rp[0] + 20, rp[1] + 200), Vector2(rp[2] - 40, 110), 19, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER).autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		return
	var id: String = sel.id
	var d := StarterDecks.deck(id)
	var t := StarterDecks.task(id)
	var owned := StarterDecks.owned(id)
	var done := StarterDecks.task_done(id)
	_head(StarterDecks.name_of(id), Vector2(rp[0], rp[1] - 4), rp[2], RUBRIC, 34)
	_lbl("%s · starting deck of ten" % Data.HEROES[d.cls].name, Vector2(rp[0], rp[1] + 44), Vector2(rp[2], 24), 16, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	# the deck's cards, one of each with its count, in two rows
	var uniq := []
	var count := {}
	for c in d.cards:
		if not count.has(c):
			uniq.append(c)
			count[c] = 0
		count[c] += 1
	var per := int(ceil(uniq.size() / 2.0))
	var gap := 10.0
	var k: float = min(0.62, (rp[2] - gap * (per - 1)) / (per * UiCard.W))
	for i in uniq.size():
		var row := i / per
		var col := i % per
		var in_row: int = per if row == 0 else uniq.size() - per
		var x0: float = rp[0] + (rp[2] - (in_row * UiCard.W * k + (in_row - 1) * gap)) / 2.0
		var cv := UiCard.new()
		cv.setup(self, -1, -1, String(uniq[i]))
		cv.scale = Vector2(k, k)
		cv.position = Vector2(x0 + col * (UiCard.W * k + gap), rp[1] + 92 + row * (UiCard.H * k + 28))
		cv.tooltip_text = "%s%s" % [("%d copies. " % count[uniq[i]]) if count[uniq[i]] > 1 else "", Data.CARDS[uniq[i]].text]
		body.add_child(cv)
		if int(count[uniq[i]]) > 1:   # copies: the count in rubric just above the card's corner
			_lbl("\u00d7%d" % count[uniq[i]], cv.position + Vector2(UiCard.W * k - 44, -24), Vector2(44, 22), 19, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_RIGHT)
	var ty: float = rp[1] + 92 + 2 * (UiCard.H * k + 28) - 10
	_rich("[center]%s[/center]" % String(t.get("text", "")), Vector2(rp[0] + 20, ty), Vector2(rp[2] - 40, 30), 19)
	var p: int = min(Unlocks.progress(t), int(t.need))
	var line := "In the charter: any %s may bring it, chosen on the Prepare screen." % String(Data.HEROES[d.cls].name).trim_prefix("The ") if owned else \
		("Earned. Aldric will sign it in for %d ostia." % int(d.cost) if done else ("Done once: not yet." if int(t.need) == 1 else "%d of %d · %d to go" % [p, int(t.need), int(t.need) - p]))
	_lbl(line, Vector2(rp[0] + 20, ty + 34), Vector2(rp[2] - 40, 26), 16, UiStyle.font_sc, INK if owned else RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
	if not owned and done:
		_seal(Vector2(rp[0] + rp[2] / 2.0, ty + 104), str(int(d.cost)), func(): _buy_deck(id),
			int(Run.meta.ostia) >= int(d.cost), "Have Aldric sign it into the charter for %d ostia." % int(d.cost), 60)

func _buy_deck(id: String) -> void:
	var why := StarterDecks.buy(id)
	act(why if why != "" else "Aldric signs the %s deck into the charter." % StarterDecks.name_of(id))
