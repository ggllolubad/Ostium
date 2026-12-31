class_name UiSlot
extends Panel
## A slot on the round timeline. Player slots can be dragged to reorder and right-clicked to remove.

const BURNT_EDGE := preload("res://assets/art/ui/card/burnt_edge.png")   # a charred rim for a chip (tools/art/card_fx.py)

var main: Node
var index := -1
var is_player := true
var reason := ""

func setup(m: Node, i: int, player: bool, title: String, sub: String, badge: String, badge_col: Color, border: Color, why: String, w := 176.0, art := "") -> void:
	## A chip on the Ordo strip. Player chips lead with the card's own art; when the chain is long they shrink to the
	## art and its numeral (the name stays in the tooltip). Foe chips shrink the same way. Textured, never flat.
	main = m
	index = i
	is_player = player
	reason = why
	custom_minimum_size = Vector2(w, 60)
	size = custom_minimum_size
	add_theme_stylebox_override("panel", UiStyle.tex_box("slip_sel" if (why != "" or not player) else "btn_parch", 10, Vector2(4, 4)))
	mouse_filter = Control.MOUSE_FILTER_STOP
	tooltip_text = (title + "\n" + sub + (("\nWill fizzle: " + why) if why != "" else "") + ("\nRight-click to take this card back · drag to reorder\n(%s or %s takes back your last card)" % [Keys.name_of("take_back"), "Cmd+Z" if OS.has_feature("macos") else "Ctrl+Z"] if player else ""))
	var compact := w < 150.0
	var x := 6.0
	if player and art != "" and ResourceLoader.exists(art):
		var aw: float = (w - 12.0) if compact else 70.0
		var tr := TextureRect.new()
		var tex: Texture2D = load(art)
		var at := AtlasTexture.new()
		at.atlas = tex
		var ah := 48.0 if not compact else 33.0   # a short chip keeps its name, under a lower picture
		# cut to the chip's own shape, never pulled to it: a chip wider than the picture takes a band across its middle
		# (its whole height was kept, and a long Ordo drew every picture up to twice as wide; Cole, 2026-12-28)
		var rw: float = min(tex.get_width(), tex.get_height() * aw / ah)
		var rh: float = min(tex.get_height(), tex.get_width() * ah / aw)
		at.region = Rect2((tex.get_width() - rw) / 2.0, (tex.get_height() - rh) * 0.4, rw, rh)
		tr.texture = at
		tr.self_modulate = Color(1.3, 1.3, 1.3)   # small, on pale paper: the pictures need more light here
		tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		tr.stretch_mode = TextureRect.STRETCH_SCALE
		tr.position = Vector2(6, 6)
		tr.size = Vector2(aw, ah)
		tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(tr)
		var fr := ReferenceRect.new()
		fr.border_color = UiStyle.INK
		fr.border_width = 1.5
		fr.editor_only = false
		fr.position = tr.position
		fr.size = tr.size
		fr.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(fr)
		x = 6.0 + aw + 6.0
	# the numeral, in the hero's colour (player) or the intent's (foe), as a small inked disc on the corner
	var bp := PanelContainer.new()
	var bsb := UiStyle.box(badge_col, UiStyle.INK, 2)
	bsb.set_corner_radius_all(13)
	bp.add_theme_stylebox_override("panel", bsb)
	bp.custom_minimum_size = Vector2(26, 26)
	bp.position = Vector2(2, 2) if player else Vector2(6, 17)
	bp.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var bl := UiStyle.label(badge, 14, UiStyle.font_sc if player else UiStyle.font_bl, UiStyle.INK if player else UiStyle.CREAM)
	bl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	bl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	bp.add_child(bl)
	add_child(bp)
	if not player:
		x = 38.0
	if compact and player:
		var cn := UiStyle.label(title, _fit(title, UiStyle.font_sc, 15, 11, w - 8.0), UiStyle.font_sc)
		cn.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		cn.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		cn.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		cn.position = Vector2(4, 39)
		cn.size = Vector2(w - 8.0, 19)
		cn.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(cn)
		return
	var tw: float = w - x - 6.0
	if tw < 30.0:
		return
	# larger than before (2026-12-04: the effect line was 13 px and clipped mid-word); each line steps down a size at a
	# time until it fits the chip, and only then ends in an ellipsis (the tooltip always has the whole of it)
	var t := UiStyle.label(title, _fit(title, UiStyle.font_sc, 17 if not compact else 14, 13, tw), UiStyle.font_sc)
	t.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	t.position = Vector2(x, 5)
	t.size = Vector2(tw, 24)
	add_child(t)
	var st := sub if why == "" else "fizzles: " + why
	var sl := UiStyle.label(st, _fit(st, UiStyle.font_it, 15, 12, tw), UiStyle.font_it, UiStyle.RED_D if why != "" else UiStyle.BROWN)
	sl.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	sl.position = Vector2(x, 31)
	sl.size = Vector2(tw, 22)
	add_child(sl)

## This chip's card will take Prime: a small burnt-orange "+N" on its corner, and the raised words in its tooltip.
func mark_primed(p: int, c: Dictionary) -> void:
	if p <= 0:
		return
	var l := UiStyle.label("+%d" % p, 14, UiStyle.font_sc, Color(UiStyle.PRIME_INK))
	l.name = "Primed"
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	l.position = Vector2(size.x - 40, 38)
	l.size = Vector2(36, 18)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	l.add_theme_color_override("font_outline_color", UiStyle.PARCH_L)
	l.add_theme_constant_override("outline_size", 4)
	add_child(l)
	tooltip_text = "Primed +%d: %s\n%s" % [p, UiStyle.prime_plain(UiStyle.primed_text(String(c.get("text", "")), p)), tooltip_text]

## A Kept card's chip ("Exhaust unless ..."): its tooltip says whether its place in this Ordo keeps it in the deck or
## burns it, and why. What shows on the chip is the burnt edge every exhausting card gets (mark_gone).
func mark_kept(kept: bool, cond: String) -> void:
	var want: String = {"first": "first in the Ordo", "last": "last in the Ordo", "handoff": "played straight after another hero's card"}.get(cond, cond)
	tooltip_text = ("Kept: it is %s, so it goes back to the deck." % want if kept else "Exhausts here: it is kept only when %s." % want) + "\n" + tooltip_text

## A card that will exhaust when the Ordo is played: the chip's edges are burnt, the way the cards of the exhausted pile
## are (Cole, 2026-12-11: no words and no icon over the art). A Kept card in its place has no such edge.
func mark_gone() -> void:
	var edge := NinePatchRect.new()
	edge.name = "Burnt"
	edge.texture = BURNT_EDGE
	edge.patch_margin_left = 20
	edge.patch_margin_right = 20
	edge.patch_margin_top = 20
	edge.patch_margin_bottom = 20
	edge.axis_stretch_horizontal = NinePatchRect.AXIS_STRETCH_MODE_TILE_FIT
	edge.axis_stretch_vertical = NinePatchRect.AXIS_STRETCH_MODE_TILE_FIT
	edge.draw_center = false
	edge.position = Vector2(-2, -2)
	edge.size = size + Vector2(4, 4)
	edge.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(edge)
	# no z_index here: a raised edge drew over the screens that cover the fight (the chart, the title) and stayed
	# on them as an empty burnt frame (Cole, 2026-12-27). The +N of Prime is moved back above it instead.
	var primed := get_node_or_null("Primed")
	if primed != null:
		move_child(primed, -1)
	if not tooltip_text.begins_with("Kept") and not tooltip_text.begins_with("Exhausts"):
		tooltip_text = "Exhausts when played.\n" + tooltip_text

## The largest font size from `hi` down to `lo` at which `text` fits in `w` pixels (`lo` if none does).
static func _fit(text: String, font: Font, hi: int, lo: int, w: float) -> int:
	for fs in range(hi, lo - 1, -1):
		if font.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x <= w:
			return fs
	return lo

func _get_drag_data(_pos: Vector2) -> Variant:
	if not is_player or main.resolving:
		return null
	var prev := duplicate(0)
	prev.modulate = Color(1, 1, 1, 0.8)
	set_drag_preview(prev)
	return {"slot": index}

func _can_drop_data(_pos: Vector2, data: Variant) -> bool:
	return is_player and data is Dictionary and data.has("slot")

func _drop_data(_pos: Vector2, data: Variant) -> void:
	main.move_slot(data.slot, index)

func _gui_input(ev: InputEvent) -> void:
	# remove: right-click or Shift + left-click only; a plain left press starts a drag (playtest 2026-12-01)
	if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT and ev.alt_pressed and main.has_method("coop_on") and main.coop_on():
		main.coop.ping("slot", index if is_player else -100 - index)   # co-op: Alt+click marks this Ordo slot
		accept_event()
		return
	if ev is InputEventMouseButton and ev.pressed and is_player and not main.resolving:
		if ev.button_index == MOUSE_BUTTON_RIGHT or (ev.button_index == MOUSE_BUTTON_LEFT and ev.shift_pressed):
			main.remove_slot(index)
			accept_event()

func _notification(what: int) -> void:
	if what == NOTIFICATION_MOUSE_ENTER:
		main.highlight_slot(index if is_player else -100 - index, true)
	elif what == NOTIFICATION_MOUSE_EXIT:
		main.highlight_slot(-1, false)

