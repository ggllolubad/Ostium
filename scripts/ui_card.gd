class_name UiCard
extends Panel
## A hand card. Emits through the main controller on click; lifts on hover.
## Presentation (2026-11-28): the card is drawn inside a CanvasGroup (`body`) so the whole card can dim, flip and burn;
## a lit procedural frame (card_frame), a printed-paper overlay (card_paper), and behind it a contact shadow with an
## ink-bleed outline (card_halo). Rarity picks the frame metal, the element tints the rule, wash, outline and embers,
## and an upgraded card ("<id>+") carries a wax seal, a rubric-red name and a second rubric rule.

const W := 186
const H := 252
const FRAME_SH := preload("res://shaders/card_frame.gdshader")
const PAPER_SH := preload("res://shaders/card_paper.gdshader")
const HALO_SH := preload("res://shaders/card_halo.gdshader")
var _rules_fs := 15     # the size its rules are set in
const SOFT_SH := preload("res://shaders/soft_edge.gdshader")
const FX_SH := preload("res://shaders/card_fx.gdshader")
const NOISE := preload("res://assets/art/ui/card/noise.png")
const BACK := preload("res://assets/art/ui/card/back.png")
const RUBRIC := preload("res://assets/art/ui/card/rubric.png")
const HALO_M := 34.0

var main: Node
var hero_id := -1
var hand_index := -1
var card_id := ""
var queued_at := -1
var playable := true
var base_y := 0.0
var _hover := false
var reward_cb: Callable
# fan mode (combat hand): rest pose in the fan, lifted pose on hover
var fanned := false
var rest_pos := Vector2.ZERO
var rest_rot := 0.0
var rest_scale := 1.0
var lift_pos := Vector2.ZERO
var _tw: Tween
var badge := ""
var prime := 0   # the Prime this card would take if it were played next (set before setup); its numbers show raised
var cost_label: Label = null
const RARITY_COL := {"S": Color("6f5036"), "K": Color("6f5036"), "C": Color("2b1d12"), "U": Color("3f6fa0"), "R": Color("a9822f"), "X": Color("6d5a8a"), "F": Color("62804f"), "Curse": Color("9c3d2b")}

## Frame metal per rarity: a (light) and b (dark) tones, specular strength and sharpness, surface grain, plates, sheen.
## Iron for the plain tiers, blackened bronze for uncommon and path cards, silver for rare, a dark ember-inlaid metal for
## legendary, corroded iron for curses and afflictions. Vessel cards are holy, so they alone are gilt.
const METALS := {
	"iron": {"a": Color("7a7d82"), "b": Color("2b2d31"), "spec": 0.9, "exp": 14.0, "grain": 0.16, "plate": 0.0, "sheen": 0.18},
	"bronze": {"a": Color("9a6c3c"), "b": Color("3a2312"), "spec": 1.1, "exp": 16.0, "grain": 0.14, "plate": 12.0, "sheen": 0.3},
	"silver": {"a": Color("c6cacf"), "b": Color("4b4f56"), "spec": 1.4, "exp": 24.0, "grain": 0.1, "plate": 12.0, "sheen": 0.5},
	"legend": {"a": Color("4a3a30"), "b": Color("140d0a"), "spec": 1.6, "exp": 30.0, "grain": 0.15, "plate": 12.0, "sheen": 0.65},
	"rust": {"a": Color("6b4a3a"), "b": Color("241816"), "spec": 0.5, "exp": 10.0, "grain": 0.3, "plate": 0.0, "sheen": 0.0},
	"gilt": {"a": Color("e0bd6a"), "b": Color("7a5a22"), "spec": 1.5, "exp": 26.0, "grain": 0.08, "plate": 12.0, "sheen": 0.6},
}
const RARITY_METAL := {"C": "iron", "S": "iron", "K": "iron", "N": "iron", "T": "iron", "F": "iron",
	"U": "bronze", "W": "bronze", "X": "bronze", "R": "silver", "L": "legend", "Curse": "rust", "A": "rust"}

static var _art_cache := {}
static var _theme: Theme = null

# presentation nodes
var body: CanvasGroup
var inner: Control
var back_face: TextureRect
var frame_mat: ShaderMaterial
var paper_mat: ShaderMaterial
var halo_mat: ShaderMaterial
var fx_mat: ShaderMaterial
var embers: CPUParticles2D
var badge_node: Control
var _vbox: VBoxContainer
var _art_node: TextureRect
var _cost_bg: Control
var _pad: Control
var _elem_col := Color("6f5036")
var _sway_phase := 0.0
var _dealing := false
var _outline := 0.0
var _halo: ColorRect

func setup(m: Node, hid: int, idx: int, cid: String) -> void:
	main = m
	hero_id = hid
	hand_index = idx
	card_id = cid
	custom_minimum_size = Vector2(W, H)
	size = Vector2(W, H)
	var c: Dictionary = Data.CARDS[cid]
	var col := UiStyle.cat_color(c.cat)
	var upgraded := cid.ends_with("+")
	add_theme_stylebox_override("panel", StyleBoxEmpty.new())
	mouse_filter = Control.MOUSE_FILTER_STOP
	_sway_phase = float(hash(cid) % 628) / 100.0 + float(idx) * 1.7
	# no card-wide tooltip: a keyword's definition shows only while that keyword is hovered (_kw_on)
	# behind the card: contact shadow and ink-bleed outline
	var halo := ColorRect.new()
	halo.position = Vector2(-HALO_M, -HALO_M)
	halo.size = Vector2(W + HALO_M * 2, H + HALO_M * 2)
	halo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	halo.show_behind_parent = true
	halo_mat = ShaderMaterial.new()
	halo_mat.shader = HALO_SH
	halo_mat.set_shader_parameter("noise", NOISE)
	halo_mat.set_shader_parameter("margin", HALO_M)
	halo.material = halo_mat
	_halo = halo
	add_child(halo)
	# the card itself, in one group so it can dim, flip and burn as a whole
	body = CanvasGroup.new()
	body.position = Vector2(W / 2.0, H / 2.0)
	body.fit_margin = 4.0
	body.clear_margin = 4.0
	fx_mat = ShaderMaterial.new()
	fx_mat.shader = FX_SH
	fx_mat.set_shader_parameter("noise", NOISE)
	body.material = fx_mat
	add_child(body)
	inner = Control.new()
	# a Node2D (the group) stops theme inheritance, so the card carries the game theme itself
	if _theme == null:
		_theme = UiStyle.make_theme()
	inner.theme = _theme
	inner.position = Vector2(-W / 2.0, -H / 2.0)
	inner.size = Vector2(W, H)
	inner.mouse_filter = Control.MOUSE_FILTER_IGNORE
	body.add_child(inner)
	var bg := Panel.new()
	var bsb := StyleBoxFlat.new()
	bsb.bg_color = UiStyle.PARCH_L
	bsb.set_corner_radius_all(3)
	bsb.anti_aliasing_size = 1.2
	bg.add_theme_stylebox_override("panel", bsb)
	bg.size = Vector2(W, H)
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bg.set_meta("no_flair", true)   # the card's own paper shader covers it
	inner.add_child(bg)
	# the lit frame, cost orb and (upgraded) wax seal, under the text
	var metal: Dictionary = METALS[_metal_for(c)]
	var fr := ColorRect.new()
	fr.size = Vector2(W, H)
	fr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	frame_mat = ShaderMaterial.new()
	frame_mat.shader = FRAME_SH
	frame_mat.set_shader_parameter("noise", NOISE)
	frame_mat.set_shader_parameter("metal_a", metal.a)
	frame_mat.set_shader_parameter("metal_b", metal.b)
	frame_mat.set_shader_parameter("spec_k", metal.spec)
	frame_mat.set_shader_parameter("spec_exp", metal.exp)
	frame_mat.set_shader_parameter("grain_k", metal.grain)
	frame_mat.set_shader_parameter("plate", metal.plate)
	frame_mat.set_shader_parameter("sheen_amt", metal.sheen)
	frame_mat.set_shader_parameter("inlay", _metal_for(c) == "legend")
	frame_mat.set_shader_parameter("rule_col", col)
	frame_mat.set_shader_parameter("orb_col", UiStyle.GOLD)
	frame_mat.set_shader_parameter("upgraded", upgraded)
	frame_mat.set_shader_parameter("seed", Vector2(fmod(_sway_phase * 0.13, 1.0), fmod(_sway_phase * 0.29, 1.0)))
	frame_mat.set_shader_parameter("light_dir", _light_dir())
	fr.material = frame_mat
	inner.add_child(fr)
	var v := VBoxContainer.new()
	_vbox = v
	v.position = Vector2(9, 8)
	v.size = Vector2(W - 18, H - 16)
	v.add_theme_constant_override("separation", 3)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	inner.add_child(v)
	# Card layout (Cole, 2026-11-25): name, art, description with underlined keywords that explain themselves on
	# hover, then flavour text.
	var top := HBoxContainer.new()
	top.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var cost := UiStyle.label("X" if c.cost < 0 else str(c.cost), 18, UiStyle.font_sc)
	cost_label = cost
	cost.add_theme_color_override("font_shadow_color", Color(1.0, 0.94, 0.8, 0.45))
	cost.add_theme_constant_override("shadow_offset_x", 0)
	cost.add_theme_constant_override("shadow_offset_y", 1)
	var cost_bg := CenterContainer.new()
	_cost_bg = cost_bg
	cost_bg.custom_minimum_size = Vector2(28, 28)
	cost.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	cost_bg.add_child(cost)
	cost_bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	top.add_child(cost_bg)
	var nm := UiStyle.label(c.name, _fit_size(UiStyle.font_sc, c.name, W - 18 - 28 - 22 - 14, 17, 11), UiStyle.font_sc)
	nm.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	nm.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	nm.clip_text = true
	if upgraded:
		nm.add_theme_color_override("font_color", UiStyle.RED_D)
	top.add_child(nm)
	var pad := Control.new()
	_pad = pad
	pad.custom_minimum_size = Vector2(22, 0)
	pad.mouse_filter = Control.MOUSE_FILTER_IGNORE
	top.add_child(pad)
	v.add_child(top)
	var art := TextureRect.new()
	_art_node = art
	# Attuned cards show the element their hero is attuned to now: art "<art>_<element>.jpg" when it exists,
	# else the plain art (drawn in the Elementalist's starting element).
	var elem := _attuned_elem(m, hid) if c.cat == "attuned" else ""
	var art_key: String = c.art
	if elem != "" and ResourceLoader.exists("res://assets/art/cards/%s_%s.jpg" % [c.art, elem]):
		art_key = "%s_%s" % [c.art, elem]
	art.texture = _art(art_key, c.cat)
	art.custom_minimum_size = Vector2(W - 18, 86)
	art.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	art.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	art.mouse_filter = Control.MOUSE_FILTER_IGNORE
	# its ink edge is part of its shader: a frame laid over it broke into dashes when the card lay askew
	var soft := ShaderMaterial.new()
	soft.shader = SOFT_SH
	art.material = soft
	art.resized.connect(func(): soft.set_shader_parameter("box", art.size))
	v.add_child(art)
	var attr: String = c.get("attr", "")
	var cat_name: String = "Physical" if c.cat == "physical" else (("Attuned" + (" (" + elem.capitalize() + ")" if elem != "" else "")) if c.cat == "attuned" else c.cat.capitalize())
	var line := cat_name + ((" · " + ("stable" if attr == "stable" else "volatile")) if attr != "" else "")
	if c.has("sub"):
		line = c.sub.capitalize().replace("_", " ") + " · " + line
	if c.has("use"):
		line += "  ·  " + UiStyle._r(c.use) + (" ▸ " + UiStyle._r(c.hit) if c.has("hit") else "")
	# a long line (a path, a course and its kind, ranks) steps down a size rather than losing both its ends
	var tl := UiStyle.label(line, _fit_size(UiStyle.font_it, line, W - 20, 12, 9), UiStyle.font_it, UiStyle.BROWN)
	tl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	tl.clip_text = true
	if c.has("use"):   # the ranks explain themselves under the pointer, like the underlined words
		tl.mouse_filter = Control.MOUSE_FILTER_PASS
		tl.mouse_entered.connect(func(): _tip_on(ranks_tip(c)))
		tl.mouse_exited.connect(func(): _kw_off(null))
	v.add_child(tl)
	# Fit the rules (and the flavour, which goes first) into the space under the art: shrink the rules text down to
	# 10 rather than let it run off the card.
	var fl: String = c.get("flavour", "")
	var rules_fs := 15
	var room := float(H - 16) - 28.0 - 86.0 - 16.0 - 9.0
	var flav_h := 0.0
	if fl != "" and UiStyle.font_it != null:
		flav_h = UiStyle.font_it.get_multiline_string_size(fl, HORIZONTAL_ALIGNMENT_CENTER, W - 22, 12).y + 3.0
	var primed: int = prime if prime > 0 and Combat.takes_prime(c) else 0
	var shown: String = UiStyle.primed_text(c.text, primed)
	var plain: String = UiStyle.prime_plain(shown)
	if primed > 0:
		plain += "\nPrimed +%d" % primed
	# a card that scales with Scars says how many the hero carries (Cole, 2026-12-09: Scars show nowhere else, and only
	# the cards that read them need the number, so it lives on those cards rather than as another chip over the head)
	var scars_line := ""
	var sh := _scars_of_hero()
	if sh >= 0 and _reads_scars(c):
		scars_line = "carrying %d Scar%s" % [sh, "" if sh == 1 else "s"]
		plain += "\n" + scars_line
	# the path's rider (2026-12-09): one more line on every card of the hero's path, in the path's ink
	var rider := _rider_of_hero()
	if rider[0] != "":
		plain += "\n" + String(rider[0])
	if UiStyle.font_rm != null:
		while rules_fs > 10:
			var need := UiStyle.font_rm.get_multiline_string_size(plain, HORIZONTAL_ALIGNMENT_CENTER, W - 22, rules_fs).y * 1.15
			if need <= room - flav_h:
				break
			if flav_h > 0.0 and rules_fs <= 13:
				flav_h = 0.0
				fl = ""
				continue
			rules_fs -= 1
	_rules_fs = rules_fs
	var rules := UiStyle.rich(rules_fs)
	rules.text = "[center]" + UiStyle.prime_marks(UiStyle.rules_links(shown), rules_fs + 3) \
		+ ("\n[color=#%s]Primed +%d[/color]" % [UiStyle.PRIME_INK, primed] if primed > 0 else "") \
		+ ("\n[i][color=#8a1a14]%s[/color][/i]" % scars_line if scars_line != "" else "") \
		+ ("\n[color=#%s]%s[/color]" % [rider[1], UiStyle.rules_links(String(rider[0]))] if rider[0] != "" else "") + "[/center]"
	rules.size_flags_vertical = Control.SIZE_EXPAND_FILL
	rules.mouse_filter = Control.MOUSE_FILTER_PASS
	rules.meta_underlined = true
	rules.meta_hover_started.connect(_kw_on)
	rules.meta_hover_ended.connect(_kw_off)
	v.add_child(rules)
	if fl != "":
		var fr2 := UiStyle.label(fl, 12, UiStyle.font_it, UiStyle.BROWN)
		fr2.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		fr2.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		fr2.custom_minimum_size = Vector2(W - 22, 0)
		v.add_child(fr2)
	# printed-paper overlay, multiplied over text and art
	var paper := ColorRect.new()
	paper.size = Vector2(W, H)
	paper.mouse_filter = Control.MOUSE_FILTER_IGNORE
	paper_mat = ShaderMaterial.new()
	paper_mat.shader = PAPER_SH
	paper_mat.set_shader_parameter("noise", NOISE)
	paper_mat.set_shader_parameter("wash_col", col)
	paper_mat.set_shader_parameter("seed", Vector2(fmod(_sway_phase * 0.37, 1.0), fmod(_sway_phase * 0.11, 1.0)))
	paper.material = paper_mat
	inner.add_child(paper)
	if upgraded:
		var rub := TextureRect.new()
		rub.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		rub.stretch_mode = TextureRect.STRETCH_SCALE
		rub.texture = RUBRIC
		rub.size = Vector2(W, H)
		rub.mouse_filter = Control.MOUSE_FILTER_IGNORE
		inner.add_child(rub)
	back_face = TextureRect.new()
	back_face.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	back_face.stretch_mode = TextureRect.STRETCH_SCALE
	back_face.texture = BACK
	back_face.size = Vector2(W, H)
	back_face.mouse_filter = Control.MOUSE_FILTER_IGNORE
	back_face.visible = false
	inner.add_child(back_face)
	v.sort_children.connect(_place_features)
	# element motes rising off the card while it is hovered
	_elem_col = Data.ELEMENT_COLOR.get(elem, col) if c.cat == "attuned" else col
	# they rise from behind the card, so they show against the scene around its edges and above it, not over the text
	embers = CPUParticles2D.new()
	embers.show_behind_parent = true
	embers.position = Vector2(W / 2.0, H * 0.45)
	embers.emitting = false
	embers.amount = 22
	embers.lifetime = 1.8
	embers.texture = Vfx.DOT
	embers.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	embers.emission_rect_extents = Vector2(W / 2.0 + 6, H * 0.45)
	embers.direction = Vector2(0, -1)
	embers.spread = 14.0
	embers.gravity = Vector2(0, -26)
	embers.initial_velocity_min = 30.0
	embers.initial_velocity_max = 70.0
	embers.scale_amount_min = 0.12
	embers.scale_amount_max = 0.3
	var ec: Color = Vfx.EL.get(elem if elem != "" else String(c.cat), Vfx.EL.physical)
	var ramp := Gradient.new()
	ramp.set_color(0, Color(ec, 0.0))
	ramp.add_point(0.15, Color(ec, 0.95))
	ramp.set_color(ramp.get_point_count() - 1, Color(ec, 0.0))
	embers.color_ramp = ramp
	var em := CanvasItemMaterial.new()
	em.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD if c.cat != "physical" else CanvasItemMaterial.BLEND_MODE_MIX
	embers.material = em
	add_child(embers)
	# the queued badge sits above everything
	badge_node = Control.new()
	badge_node.size = Vector2(W, H)
	badge_node.mouse_filter = Control.MOUSE_FILTER_IGNORE
	badge_node.draw.connect(_draw_badge)
	add_child(badge_node)

## The Scars of the hero holding this card in a fight, or -1 (not in a hand, or no fight).
func _scars_of_hero() -> int:
	if hero_id < 0 or main == null or not ("s" in main):
		return -1
	var st = main.get("s")
	if typeof(st) != TYPE_DICTIONARY or st.is_empty() or not st.has("heroes"):
		return -1
	var h := Combat.find(st, hero_id)
	return int(h.get("scars", 0)) if not h.is_empty() and h.get("side", "") == "hero" else -1

## The rider this card carries for its hero in the fight: [text, ink], or ["", ""].
func _rider_of_hero() -> Array:
	if hero_id < 0 or main == null or not ("s" in main) or card_id == "":
		return ["", ""]
	var st = main.get("s")
	if typeof(st) != TYPE_DICTIONARY or st.is_empty() or not st.has("heroes"):
		return ["", ""]
	var h := Combat.find(st, hero_id)
	if h.is_empty() or h.get("side", "") != "hero":
		return ["", ""]
	var rd := Paths.rider_of(h, card_id)
	if rd.is_empty():
		return ["", ""]
	return [String(rd.get("text", "")), String(Paths.path(String(h.path)).get("ink", "5a3a2a"))]

## Whether a card's numbers read Scars.
static func _reads_scars(c: Dictionary) -> bool:
	if str(c.get("cost_less", {})).contains("scars"):
		return true
	for f in c.get("fx", []):
		if String(f.get("per", "")).contains("scars") or String(f.get("if", "")).contains("scars"):
			return true
	return false

## Which frame metal a card wears.
static func _metal_for(c: Dictionary) -> String:
	if String(c.get("cls", "")) == "vessel" and not c.get("rarity", "C") in ["Curse", "A"]:
		return "gilt"
	return RARITY_METAL.get(c.get("rarity", "C"), "iron")

## The game's key light (data/lighting.json key_dir) in card space: x right, y down, z toward the viewer.
static func _light_dir() -> Vector3:
	if Lighting.look.is_empty():
		Lighting.look = Lighting._json("res://data/lighting.json")
	var k: Array = Lighting.look.get("key_dir", [-0.55, 0.62, -0.56])
	return Vector3(k[0], -k[1], -k[2]).normalized()

## Hands the art rectangle, cost orb and seal positions to the shaders once the layout has settled.
func _place_features() -> void:
	if _art_node == null:
		return
	var ap := _vbox.position + _art_node.position
	paper_mat.set_shader_parameter("art_rect", Vector4(ap.x, ap.y, _art_node.size.x, _art_node.size.y))
	var top := _cost_bg.get_parent() as Control
	var oc := _vbox.position + top.position + _cost_bg.position + _cost_bg.size / 2.0
	frame_mat.set_shader_parameter("orb_c", oc)
	paper_mat.set_shader_parameter("orb_c", oc)
	var sc := _vbox.position + top.position + _pad.position + Vector2(_pad.size.x / 2.0, _cost_bg.size.y / 2.0 + 1.0)
	frame_mat.set_shader_parameter("seal_c", sc)

## The largest font size from hi down to lo at which text fits in width on one line.
static func _fit_size(font: Font, text: String, width: float, hi: int, lo: int) -> int:
	if font == null:
		return hi
	for fs in range(hi, lo - 1, -1):
		if font.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x <= width:
			return fs
	return lo

var _kw_tip: PanelContainer = null

## Hovering an underlined keyword shows its definition beside the card.
func _kw_on(meta: Variant) -> void:
	_kw_off(meta)
	var k := String(meta)
	var d: String = Data.KEYWORDS.get(k, "")
	if d != "":
		_tip_on("[b]%s[/b]: %s" % [k, d])

## What the numbers under the picture say: where the hero must stand, and which places the card reaches.
static func ranks_tip(c: Dictionary) -> String:
	var said := func(a: Array, all := false) -> String:
		if a.size() >= 4:
			return "every rank" if all else "any rank"
		var w := a.map(func(x): return str(x))
		return ("ranks " if all and w.size() > 1 else "rank ") + (", ".join(w.slice(0, -1)) + (" and " if all else " or ") + w[-1] if w.size() > 1 else String(w[0] if w.size() == 1 else "-"))
	var t := "[b]%s[/b]: played by a hero in %s." % [UiStyle._r(c.use), said.call(c.use)]
	if c.has("hit"):
		var many := String(c.get("target", "enemy")) == "all_enemies"
		t = "[b]%s[/b] \u25b8 [b]%s[/b]: played by a hero in %s, on %s in %s." % [UiStyle._r(c.use), UiStyle._r(c.hit), said.call(c.use), ("the foes" if many else "a foe"), said.call(c.hit, many)]
	return t + " Rank 1 is the front."

## A slip beside the card with a word explained on it.
func _tip_on(text: String) -> void:
	_kw_off(null)
	_kw_tip = PanelContainer.new()
	_kw_tip.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14, Vector2(12, 8)))
	_kw_tip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var r := UiStyle.rich(17)
	r.text = text
	r.fit_content = true
	r.custom_minimum_size = Vector2(300, 0)
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_kw_tip.add_child(r)
	_kw_tip.top_level = true
	_kw_tip.z_index = 100
	add_child(_kw_tip)
	_kw_tip.set_meta("note", "word on a card")
	NoteWatch.hold(_kw_tip, self)
	# the definition unrolls rather than popping in
	_kw_tip.pivot_offset = Vector2(0, 0)
	_kw_tip.scale = Vector2(1.0, 0.05)
	_kw_tip.create_tween().tween_property(_kw_tip, "scale", Vector2.ONE, 0.16).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	UiStyle.keep_on_screen(_kw_tip, get_global_rect())

func _kw_off(_meta: Variant) -> void:
	if _kw_tip != null and is_instance_valid(_kw_tip):
		_kw_tip.queue_free()
	_kw_tip = null

## The element a hero is attuned to in the current fight ("" outside a fight or for no hero).
static func _attuned_elem(m: Node, hid: int) -> String:
	if m == null or hid < 0 or not ("s" in m):
		return ""
	var st: Dictionary = m.s
	if st.is_empty():
		return ""
	var u := Combat.find(st, hid)
	# while planning, cards show the course the hero will hold once the queued Ordo has played: queue an Attune to
	# Frost and the hand's attuned cards turn Frost at once (playtest 2026-11-30)
	if "preview" in m and "resolving" in m and not m.resolving and not (m.preview as Dictionary).is_empty():
		var pu := Combat.find(m.preview.state, hid)
		if not pu.is_empty():
			u = pu
	if u.is_empty():
		return ""
	return Data.ELEMENTS[int(u.get("attuned", 0)) % Data.ELEMENTS.size()]

static func _art(key: String, cat := "physical") -> Texture2D:
	if not _art_cache.has(key):
		var p := "res://assets/art/cards/%s.jpg" % key
		if not ResourceLoader.exists(p):
			var fb: String = {"physical": "blade", "attuned": "void"}.get(cat, cat)
			p = "res://assets/art/card_%s.png" % fb
		_art_cache[key] = load(p) if ResourceLoader.exists(p) else null
	return _art_cache[key]

## Places the card in a hand fan: rest pose (position, rotation, scale) and where it rises to when hovered.
func fan(pos: Vector2, rot: float, sc: float, lift: Vector2) -> void:
	fanned = true
	rest_pos = pos
	rest_rot = rot
	rest_scale = sc
	lift_pos = lift
	position = pos
	rotation = rot
	scale = Vector2(sc, sc)
	set_process(true)

## The card's place in its fan has changed (its hand opened, drew in, or made room for a neighbour): it glides there
## unless it is lifted or still being dealt.
func repose(pos: Vector2, rot: float, sc: float, lift: Vector2) -> void:
	rest_pos = pos
	rest_rot = rot
	rest_scale = sc
	lift_pos = lift
	if not _hover and not _dealing:
		_go(pos, rot, sc)

## How far this card is darkened as one that cannot be played, 0..1.
func dimmed() -> float:
	return float(fx_mat.get_shader_parameter("dim")) if fx_mat != null and fx_mat.get_shader_parameter("dim") != null else 0.0

## A hand drawn again in place: the card lies where its old self lay ([position, rotation, scale, how dim]) and glides to
## its new place; one that was not there (taken back from the Ordo) comes up into it.
func come_from(old: Array) -> void:
	var dim := dimmed()
	if old.is_empty():
		show_by(0.0)
		position = rest_pos + Vector2(0, 46)
		create_tween().tween_method(show_by, 0.0, 1.0, 0.16)
	else:
		position = old[0]
		rotation = old[1]
		scale = old[2]
		if absf(float(old[3]) - dim) > 0.01:
			fx_mat.set_shader_parameter("dim", old[3])
			create_tween().tween_method(func(v: float): fx_mat.set_shader_parameter("dim", v), float(old[3]), dim, 0.18)
	_go(rest_pos, rest_rot, rest_scale)

## Spring-eased moves: the lift overshoots a touch and settles, the drop back is quick and soft.
func _go(pos: Vector2, rot: float, sc: float, up := false) -> void:
	if _tw != null and _tw.is_valid():
		_tw.kill()
	_tw = create_tween().set_parallel(true)
	if up:
		_tw.set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	else:
		_tw.set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	var d := 0.26 if up else 0.18
	_tw.tween_property(self, "position", pos, d)
	_tw.tween_property(self, "rotation", rot, d)
	_tw.tween_property(self, "scale", Vector2(sc, sc), d)

## Co-op: a partner's mouse is on this card in their hand; lift it (or let it down) in our greyed copy of that hand.
func remote_hover(on: bool, col: Color) -> void:
	if on:
		_hover = true
		z_index = 40
		_go(_lift_at(), 0.0, lift_scale(), true)
		self_modulate = Color(1, 1, 1, 1)
		modulate = Color(0.85, 0.83, 0.8, 1.0).lerp(col, 0.12)   # a touch of the player's ink
	else:
		modulate = Color(0.62, 0.6, 0.57, 0.92)
		unlift()

## Another player's hover on a card that is not in a hand (a reward, an upgrade, a card for sale): lifted as if hovered
## here; the colour of the player's ink is shown by the ring and name the screen puts round it.
func remote_lift(on: bool) -> void:
	if fanned:
		return
	_set_hover_fx(on)
	var tw := create_tween().set_trans(Tween.TRANS_BACK if on else Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tw.tween_property(self, "position:y", base_y - 18 if on else base_y, 0.22 if on else 0.16)
	z_index = 5 if on else 0

## How large a card of a hand comes up: at least the reading size, and in a small window until its rules stand READ_PX of
## the screen high (long rules are set small), but never past LIFT_MAX.
const READ_PX := 12.0
const LIFT_MAX := 1.55
func lift_scale() -> float:
	var win := 1.0 if not is_inside_tree() else get_tree().root.get_final_transform().get_scale().x
	return clampf(READ_PX / (_rules_fs * maxf(win, 0.1)), UiStyle.read_scale(), LIFT_MAX)

## Where the lifted card stands. Where it comes up larger than itself it is kept clear of the window's side edges (it
## grows from the middle of its bottom edge).
func _lift_at() -> Vector2:
	var k := lift_scale()
	if k <= 1.0:
		return lift_pos
	var over := W * (k - 1.0) / 2.0
	return Vector2(clamp(lift_pos.x, 4.0 + over, 1596.0 - W - over), lift_pos.y)

func unlift() -> void:
	_hover = false
	z_index = 0
	_set_hover_fx(false)
	_go(rest_pos, rest_rot, rest_scale)

## Idle sway in the fan: a slow breath of rotation and height, each card on its own phase.
func _process(_dt: float) -> void:
	if not fanned or _hover or _dealing or (_tw != null and _tw.is_valid() and _tw.is_running()):
		return
	if UiStyle.reduced_motion():   # Settings: cards in hand hold still
		rotation = rest_rot
		position = rest_pos
		return
	var t := Time.get_ticks_msec() / 1000.0
	rotation = rest_rot + sin(t * 0.85 + _sway_phase) * 0.011
	position = rest_pos + Vector2(0, sin(t * 0.65 + _sway_phase * 1.3) * 1.6)

var _fx := 0.0
var _line := 0.0
var _fx_tw: Tween
func _fx_put(v: float, line: float) -> void:
	_fx = v
	_line = line
	frame_mat.set_shader_parameter("sheen", v)
	halo_mat.set_shader_parameter("lift", v)
	halo_mat.set_shader_parameter("outline", line)

func _set_hover_fx(on: bool) -> void:
	if frame_mat == null:
		return
	# the light comes over the card and its shadow falls away in a tenth of a second, not in one frame
	var to := 1.0 if on else 0.0
	var line := (1.0 if on else 0.55) if _outline > 0.0 else 0.0
	if _fx_tw != null and _fx_tw.is_valid():
		_fx_tw.kill()
	if is_inside_tree() and not is_equal_approx(_fx, to):
		var from := _fx
		var line0: float = _line
		_fx_tw = create_tween()
		_fx_tw.tween_method(func(k: float): _fx_put(lerpf(from, to, k), lerpf(line0, line, k)), 0.0, 1.0, 0.12)
	else:
		_fx_put(to, line)
	if embers != null:
		embers.emitting = on and queued_at < 0 and playable

## Shows a cost other than the printed one (Thrift); green when cheaper.
func set_cost(n: int) -> void:
	var c: Dictionary = Data.CARDS.get(card_id, {})
	if cost_label == null or c.is_empty() or c.cost < 0 or n == int(c.cost):
		return
	cost_label.text = str(n)
	cost_label.add_theme_color_override("font_color", Color("3d6b35"))

func set_state(q: int, can_play: bool) -> void:
	queued_at = q
	playable = can_play
	modulate = Color(1, 1, 1, 0.45) if q >= 0 else Color(1, 1, 1, 1)
	# unplayable: darkened and drained of colour; playable hand cards carry the faint ink-bleed outline
	if fx_mat != null:
		fx_mat.set_shader_parameter("dim", 1.0 if (q < 0 and not can_play) else 0.0)
		_outline = 1.0 if (q < 0 and can_play and fanned) else 0.0
		halo_mat.set_shader_parameter("outline_col", _elem_col)
		_set_hover_fx(_hover)
	if badge_node != null:
		badge_node.queue_redraw()

func _draw_badge() -> void:
	if queued_at >= 0:
		var f := UiStyle.font_sc
		var r := Rect2(W - 104, 104, 112, 30)
		badge_node.draw_rect(r, UiStyle.PARCH_L)
		badge_node.draw_rect(r, UiStyle.RED, false, 3)
		badge_node.draw_string(f, Vector2(r.position.x + 10, r.position.y + 22), (badge if badge != "" else "queued · %d" % (queued_at + 1)), HORIZONTAL_ALIGNMENT_LEFT, -1, 18, UiStyle.RED)

func _gui_input(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.pressed:
		if ev.button_index == MOUSE_BUTTON_LEFT and ev.alt_pressed and hand_index >= 0 and main.has_method("coop_on") and main.coop_on():
			main.coop.ping("card", hero_id * 100 + hand_index)   # co-op: Alt+click marks this card
			return
		if ev.button_index == MOUSE_BUTTON_LEFT and ev.shift_pressed and queued_at >= 0:
			main.remove_slot(queued_at)
		elif ev.button_index == MOUSE_BUTTON_LEFT:
			if reward_cb.is_valid():
				reward_cb.call()
				return
			main.on_card_clicked(hero_id, hand_index)
		elif ev.button_index == MOUSE_BUTTON_RIGHT and queued_at >= 0:
			main.remove_slot(queued_at)

func _notification(what: int) -> void:
	if fanned:
		if what == NOTIFICATION_MOUSE_ENTER:
			if _dealing:
				return
			_hover = true
			z_index = 40
			if main.has_method("card_hovered"):
				main.card_hovered(self, true)
			_set_hover_fx(true)
			_go(_lift_at(), 0.0, lift_scale(), true)
		elif what == NOTIFICATION_MOUSE_EXIT:
			if not _hover:
				return
			if main.has_method("card_hovered"):
				main.card_hovered(self, false)
			unlift()
		return
	if what == NOTIFICATION_MOUSE_ENTER:
		_hover = true
		_set_hover_fx(true)
		var tw := create_tween().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		tw.tween_property(self, "position:y", base_y - 18, 0.22)
		z_index = 5
	elif what == NOTIFICATION_MOUSE_EXIT:
		_hover = false
		_set_hover_fx(false)
		var tw := create_tween().set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
		tw.tween_property(self, "position:y", base_y, 0.16)
		z_index = 0

# ------------------------------------------------------------------ dealing, playing and burning

## The card there by so much, 0 to 1, as one picture. Its shadow is there only with a whole card: seen through a half-faded one it turned the paper grey for a frame or two (2026-12-31).
func show_by(x: float) -> void:
	body.self_modulate.a = x
	_halo.self_modulate.a = smoothstep(0.88, 1.0, x)

## Turned about its upright middle, as a stiff sheet of paper: 0 facing us, 1 edge on (shaders/card_fx.gdshader).
func turned(x: float) -> void:
	fx_mat.set_shader_parameter("turn", x)
	body.visible = x < 0.995

## Dealt into the hand: rises from below face down, turns over, then settles into its place in the fan.
func deal_in(delay: float) -> void:
	_dealing = true
	var to := position
	var to_rot := rotation
	position = to + Vector2(0, 150)
	rotation = to_rot - 0.12
	body.scale = Vector2(1, 1)
	back_face.visible = true
	modulate.a = 0.0
	var tw := create_tween()
	tw.tween_interval(delay)
	tw.tween_callback(func(): show_by(0.0); modulate.a = 1.0)
	tw.tween_method(show_by, 0.0, 1.0, 0.08)
	tw.parallel().tween_property(self, "position", to, 0.32).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tw.parallel().tween_property(self, "rotation", to_rot, 0.32).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tw.tween_property(body, "scale:x", 0.02, 0.1).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN)
	tw.tween_callback(func(): back_face.visible = false)
	tw.tween_property(body, "scale:x", 1.0, 0.13).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_callback(func():
		_dealing = false
		# its hand may have opened or drawn in while it was being dealt
		if fanned and (position.distance_to(rest_pos) > 2.0 or absf(scale.x - rest_scale) > 0.01):
			_go(rest_pos, rest_rot, rest_scale))

## Played: a short thrust up with an ink splatter, element motes and a flare.
func play_burst(layer: Node) -> void:
	var cg := get_global_transform() * Vector2(W / 2.0, H / 2.0)
	var lp: Vector2 = (layer as CanvasItem).get_global_transform().affine_inverse() * cg
	ink_splatter(layer, lp, 1.0, _elem_col)
	Vfx.burst(layer, lp, _elem_col.lightened(0.25), {"amount": 26, "vmax": 260.0, "life": 0.6, "gravity": Vector2(0, -60), "smin": 0.15, "smax": 0.4})
	var tw := create_tween()
	tw.tween_property(self, "scale", scale * 1.1, 0.12).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_property(self, "scale", scale, 0.2)

## Burnt edges that stay: this card will exhaust when the Ordo is played (the dropped-down Ordo).
func singe(on := true) -> void:
	if fx_mat != null:
		fx_mat.set_shader_parameter("singe", 1.0 if on else 0.0)

## Exhausted: burns away from the edges inward with a charred band and an ember edge, then frees itself.
func burn_away(dur := 0.75) -> void:
	embers.emitting = true
	var tw := create_tween()
	tw.tween_method(func(x: float): fx_mat.set_shader_parameter("burn", x), 0.0, 1.0, dur).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN)
	tw.parallel().tween_property(_halo, "modulate:a", 0.0, dur * 0.25)
	tw.tween_callback(func(): embers.emitting = false)
	tw.tween_interval(0.5)
	tw.tween_callback(queue_free)

static var _blots: Array = []

## Ink blots flung out from a point, in ink with a few in the element's colour.
static func ink_splatter(layer: Node, at: Vector2, k := 1.0, tint := Color(0, 0, 0, 0)) -> void:
	if _blots.is_empty():
		for i in 4:
			_blots.append(load("res://assets/art/ui/card/blot_%d.png" % i))
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	for i in 9:
		var s := Sprite2D.new()
		s.texture = _blots[i % _blots.size()]
		var col: Color = UiStyle.INK if (i % 3 != 0 or tint.a == 0.0) else tint
		s.modulate = Color(col, 0.92)
		s.position = at
		s.rotation = rng.randf() * TAU
		s.scale = Vector2.ONE * 0.05 * k
		layer.add_child(s)
		var a := PI + rng.randf() * PI      # up and to the sides: never over whoever plays it
		var dist := rng.randf_range(50.0, 120.0) * k
		var sz := rng.randf_range(0.18, 0.42) * k
		var tw := s.create_tween().set_parallel(true)
		tw.tween_property(s, "position", at + Vector2(cos(a), sin(a)) * dist, 0.45).set_trans(Tween.TRANS_EXPO).set_ease(Tween.EASE_OUT)
		tw.tween_property(s, "scale", Vector2.ONE * sz, 0.3).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		tw.chain().tween_interval(0.05)
		tw.chain().tween_property(s, "modulate:a", 0.0, 0.25)
		tw.chain().tween_callback(s.queue_free)
