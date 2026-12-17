class_name Ink
extends RefCounted
## Controls that are things, not boxes (Cole, 2026-12-17: "just simple rectangular buttons with a word in the middle"
## are not the look). Every Button keeps its text, signals, tooltip and disabled state; only its dress changes:
##   scroll(b)   a vellum banderole with tucked swallow-tail ends: the everyday action
##   banner(b)   the same ribbon dyed crimson with a gilt rule: the action that moves the game on
##   link(b)     words written in the margin, a pen stroke under them on hover; with a scribe's pointing hand
##               (a manicule) when it goes back or out
##   tongue(b)   a leather index tongue, for a set of tabs; open() marks the one in use
##   choice_row  inline words, the chosen one underlined in red ink: for a set of options or filters
## auto(b) dresses a plain themed Button by what it does; UiFlair calls it for every Button added to the tree,
## so the screens need no change of their own. Art: tools/art/ui_controls.py (assets/art/ui/ink/, drawn at 2x).

const DIR := "res://assets/art/ui/ink/"
const RIB := Vector2(200, 54)        # the drawn ribbon, in stage px
const CAP := 34                      # its ends, which keep their shape
const FACE_TOP := 7                  # the face runs from here...
const FACE_BOT := 35                 # ...to here, in the drawn ribbon's stage px
const INK_C := Color("2b1d12")
const RED := Color("8a1a14")
const CREAM := Color("efe0bd")

## Words that take a button back or out of where it is.
static func is_back(text: String) -> bool:
	var t := text.strip_edges().to_lower()
	if t in ["back", "leave", "close", "not now", "go home", "cancel", "step away", "to the title", "return to the abbey"]:
		return true
	for w in ["back to ", "back ", "leave the ", "return to the "]:
		if t.begins_with(w):
			return true
	return false

## Words that move the descent on: the crimson banner.
static func is_onward(text: String) -> bool:
	var t := text.strip_edges().to_lower()
	return t in ["press on", "pass", "onward", "continue", "walk on", "fight", "begin", "descend", "set out"]

## Words that turn an offer down and go on: a margin word with the pointing hand, not a ribbon.
static func is_decline(text: String) -> bool:
	var t := text.strip_edges().to_lower()
	return t in ["take nothing", "leave it", "keep them all", "skip", "no thanks", "take none", "decline", "refuse"]

## A button that holds lines of its own (its text runs to a second line, or the screen put labels in it).
static func _has_lines(b: Button) -> bool:
	if b.text.contains("\n"):
		return true
	for c in b.get_children():
		if (c is Label or c is RichTextLabel) and not c.has_meta("ink_part"):
			return true
	return false

## Dresses a plain Button by what it does; leaves anything already dressed, flat, icon-only or very small.
static func auto(b: Button) -> void:
	if not is_instance_valid(b) or b.has_meta("ink") or b.flat or b.text.strip_edges() == "":
		return
	if b.has_theme_stylebox_override("normal"):
		return            # styled by its own screen (a keeper's plate or tag, a slip, a sign)
	if b.size.x > 0.0 and b.size.x < 70.0:
		return
	if is_back(b.text) or is_decline(b.text):
		link(b, true)
	elif is_onward(b.text):
		banner(b)
	elif b.size.y >= 52.0 and _has_lines(b):
		entry(b)          # a tall choice with its own lines under it: an entry on the page, not a ribbon
	else:
		scroll(b)

# ------------------------------------------------------------------ the ribbons
## The vellum ribbon's ends lie level with its face (nothing hangs below), so ribbons can stand one above another;
## the crimson banner keeps its swallow-tails hanging, the one shape on a screen that says "this moves you on".
static func scroll(b: Button) -> void:
	_ribbon(b, "scroll_s", INK_C, RED, Color("5a4a3a"))

static func banner(b: Button) -> void:
	_ribbon(b, "banner", CREAM, Color("ffe2a8"), Color(CREAM, 0.5))
	b.add_theme_color_override("font_outline_color", Color(0.18, 0.03, 0.02))
	b.add_theme_constant_override("outline_size", 4)

static func _ribbon(b: Button, kind: String, col: Color, hov: Color, off: Color) -> void:
	_clear(b)
	b.set_meta("ink", kind)
	var e := StyleBoxEmpty.new()
	e.content_margin_left = 30
	e.content_margin_right = 30
	e.content_margin_top = 2
	e.content_margin_bottom = 2
	for st in ["normal", "hover", "pressed", "disabled", "focus", "hover_pressed"]:
		b.add_theme_stylebox_override(st, e)
	UiStyle.load_fonts()
	if not b.has_theme_font_override("font"):
		b.add_theme_font_override("font", UiStyle.font_sc)
	var floor_fs := 20 if kind.begins_with("banner") else 15
	if b.get_theme_font_size("font_size") < floor_fs:
		b.add_theme_font_size_override("font_size", floor_fs)   # the ribbon's words are read across a room: never smaller
	if not b.has_theme_color_override("font_color") or kind == "banner":   # a screen that hides the words (and draws its own) keeps them hidden
		for k in ["font_color", "font_pressed_color", "font_focus_color"]:
			b.add_theme_color_override(k, col)
		b.add_theme_color_override("font_hover_color", hov)
		b.add_theme_color_override("font_hover_pressed_color", hov)
		b.add_theme_color_override("font_disabled_color", off)
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	# the ribbon is drawn at twice the stage's size and shown at half, so it stays sharp on large screens
	var np := NinePatchRect.new()
	np.set_meta("no_flair", true)
	np.set_meta("ink_part", true)
	np.texture = load(DIR + kind + ".png")
	np.patch_margin_left = CAP * 2
	np.patch_margin_right = CAP * 2
	np.patch_margin_top = FACE_TOP * 2           # above the face: fixed
	np.patch_margin_bottom = (int(RIB.y) - FACE_BOT) * 2   # the ends hanging below it: fixed; the face stretches
	np.axis_stretch_horizontal = NinePatchRect.AXIS_STRETCH_MODE_STRETCH
	np.mouse_filter = Control.MOUSE_FILTER_IGNORE
	np.show_behind_parent = true
	np.scale = Vector2(0.5, 0.5)
	b.add_child(np)
	var state := {"hover": false, "down": false}
	var sync := func():
		if not is_instance_valid(b) or not is_instance_valid(np):
			return
		# the face of the ribbon is the button's own box, however tall; its turned ends hang just below it
		# a small button gets a smaller ribbon (its ends and hems scaled down with it), so stacked ones do not overlap
		var k: float = clampf(b.size.y / 40.0, 0.6, 1.0)
		var h: float = b.size.y / k + FACE_TOP + (RIB.y - FACE_BOT)
		np.scale = Vector2(0.5, 0.5) * k
		np.size = Vector2(max(b.size.x / k, CAP * 2.2), h) * 2.0
		np.position = Vector2(0, -FACE_TOP * k)
		var tag := "_off" if b.disabled else ("_down" if state.down else ("_hover" if state.hover else ""))
		var path: String = DIR + kind + tag + ".png"
		if np.texture.resource_path != path:
			np.texture = load(path)
	b.resized.connect(sync)
	b.draw.connect(sync)
	b.mouse_entered.connect(func(): state.hover = true; sync.call())
	b.mouse_exited.connect(func(): state.hover = false; state.down = false; sync.call())
	b.button_down.connect(func(): state.down = true; sync.call())
	b.button_up.connect(func(): state.down = false; sync.call())
	sync.call()

# ------------------------------------------------------------------ words in the margin
## light: cream words for a dark ground (a room, the fight); otherwise ink on parchment.
static func link(b: Button, hand := false, light := false, right := false) -> void:
	_clear(b)
	b.set_meta("ink", "link")
	UiStyle.load_fonts()
	var e := StyleBoxEmpty.new()
	e.content_margin_left = 40 if hand and not right else 4
	e.content_margin_right = 40 if hand and right else 4
	for st in ["normal", "hover", "pressed", "disabled", "focus", "hover_pressed"]:
		b.add_theme_stylebox_override(st, e)
	b.add_theme_font_override("font", UiStyle.font_it)
	var fs := b.get_theme_font_size("font_size")
	b.add_theme_font_size_override("font_size", max(fs + 2, 17))
	var col := Color("e6d6b0") if light else INK_C
	var hov := Color("ffd890") if light else RED
	for k in ["font_color", "font_pressed_color", "font_focus_color"]:
		b.add_theme_color_override(k, col)
	b.add_theme_color_override("font_hover_color", hov)
	b.add_theme_color_override("font_hover_pressed_color", hov)
	b.add_theme_color_override("font_disabled_color", Color(col, 0.4))
	if light:
		b.add_theme_color_override("font_outline_color", Color(0.04, 0.02, 0.01, 0.9))
		b.add_theme_constant_override("outline_size", 5)
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	var hand_r: TextureRect = null
	if hand:
		hand_r = TextureRect.new()
		hand_r.set_meta("no_flair", true)
		hand_r.set_meta("ink_part", true)
		hand_r.texture = load(DIR + ("hand_r.png" if right else "hand_l.png"))
		hand_r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		hand_r.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT
		hand_r.size = Vector2(34, 18)
		hand_r.mouse_filter = Control.MOUSE_FILTER_IGNORE
		if light:
			hand_r.modulate = Color(1.0, 0.97, 0.9)
		b.add_child(hand_r)
	# the pen stroke under the words while the pointer is on them
	var stroke := Line2D.new()
	stroke.set_meta("ink_part", true)
	stroke.width = 2.0
	stroke.antialiased = true
	stroke.default_color = Color(hov, 0.9)
	stroke.visible = false
	b.add_child(stroke)
	var sync := func():
		if not is_instance_valid(b):
			return
		var f: Font = b.get_theme_font("font")
		var w: float = f.get_string_size(b.text, HORIZONTAL_ALIGNMENT_LEFT, -1, b.get_theme_font_size("font_size")).x
		var pad_l: float = e.content_margin_left
		var pad_r: float = e.content_margin_right
		var inner: float = b.size.x - pad_l - pad_r
		var x0: float = pad_l
		if b.alignment == HORIZONTAL_ALIGNMENT_CENTER:
			x0 = pad_l + max(0.0, (inner - w) / 2.0)
		elif b.alignment == HORIZONTAL_ALIGNMENT_RIGHT:
			x0 = pad_l + max(0.0, inner - w)
		if hand_r != null:
			hand_r.position = Vector2(x0 - 38, b.size.y / 2.0 - 9) if not right else Vector2(x0 + w + 4, b.size.y / 2.0 - 9)
			hand_r.modulate.a = 0.45 if b.disabled else 1.0
		stroke.clear_points()
		var y: float = b.size.y / 2.0 + f.get_height(b.get_theme_font_size("font_size")) * 0.42
		for i in 9:
			var t := i / 8.0
			stroke.add_point(Vector2(x0 + t * w, y + sin(t * 5.0) * 1.2 - t * 1.4))
	b.resized.connect(sync)
	b.draw.connect(sync)
	b.mouse_entered.connect(func():
		if b.disabled:
			return
		stroke.visible = true
		if hand_r != null:
			var tw := hand_r.create_tween()
			tw.tween_property(hand_r, "position:x", hand_r.position.x + (-4.0 if not right else 4.0), 0.12))
	b.mouse_exited.connect(func():
		stroke.visible = false
		sync.call())
	sync.call()

# ------------------------------------------------------------------ an entry on the page
## A tall choice (an event's option with its cost written under it, a camp's service with its picture): no box at
## all; the words sit on the page, a pen stroke runs under its first line and a pointing hand comes to its margin
## while the pointer is on it. Whatever the screen drew inside the button stays where it is.
static func entry(b: Button) -> void:
	_clear(b)
	b.set_meta("ink", "entry")
	var e := StyleBoxEmpty.new()
	e.content_margin_left = 12
	e.content_margin_right = 8
	for st in ["normal", "hover", "pressed", "disabled", "focus", "hover_pressed"]:
		b.add_theme_stylebox_override(st, e)
	UiStyle.load_fonts()
	if not b.has_theme_font_override("font"):
		b.add_theme_font_override("font", UiStyle.font_sc)
	if not b.has_theme_color_override("font_color"):
		for k in ["font_color", "font_pressed_color", "font_focus_color"]:
			b.add_theme_color_override(k, INK_C)
		b.add_theme_color_override("font_hover_color", RED)
		b.add_theme_color_override("font_hover_pressed_color", RED)
		b.add_theme_color_override("font_disabled_color", Color(INK_C, 0.4))
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	var hand := TextureRect.new()
	hand.set_meta("no_flair", true)
	hand.set_meta("ink_part", true)
	hand.texture = load(DIR + "hand_r.png")
	hand.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	hand.size = Vector2(38, 20)
	hand.modulate.a = 0.0   # the screen's own red lozenge marks an entry at rest; the hand comes only to the pointer
	hand.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(hand)
	# a thin ruled line under the entry, as Lucan rules between items: the page still says where one choice ends
	var rule := Line2D.new()
	rule.set_meta("ink_part", true)
	rule.width = 1.0
	rule.default_color = Color(0.55, 0.12, 0.09, 0.35)
	b.add_child(rule)
	var stroke := Line2D.new()
	stroke.set_meta("ink_part", true)
	stroke.width = 2.2
	stroke.antialiased = true
	stroke.default_color = Color(0.62, 0.14, 0.1, 0.9)
	stroke.visible = false
	b.add_child(stroke)
	var sync := func():
		if not is_instance_valid(b):
			return
		hand.position = Vector2(-44, min(b.size.y / 2.0, 26.0) - 10)
		rule.clear_points()
		rule.add_point(Vector2(8, b.size.y - 1))
		rule.add_point(Vector2(b.size.x - 8, b.size.y - 1))
		stroke.clear_points()
		var f: Font = b.get_theme_font("font")
		var fs := b.get_theme_font_size("font_size")
		var first := b.text.split("\n")[0]
		var w: float = min(b.size.x - 24.0, f.get_string_size(first, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x)
		var x0: float = 12.0 + (b.get_theme_constant("icon_max_width") + 6.0 if b.icon != null else 0.0)
		if b.alignment == HORIZONTAL_ALIGNMENT_CENTER:
			x0 = (b.size.x - w) / 2.0
		var y: float = min(b.size.y / 2.0, 26.0) + fs * 0.62
		for i in 9:
			var t := i / 8.0
			stroke.add_point(Vector2(x0 + t * w, y + sin(t * 5.0) * 1.2 - t * 1.4))
	b.resized.connect(sync)
	b.mouse_entered.connect(func():
		if b.disabled:
			return
		stroke.visible = true
		var tw := hand.create_tween().set_parallel()
		tw.tween_property(hand, "modulate:a", 1.0, 0.12)
		tw.tween_property(hand, "position:x", -38.0, 0.14).from(-48.0))
	b.mouse_exited.connect(func():
		stroke.visible = false
		hand.create_tween().tween_property(hand, "modulate:a", 0.0, 0.12))
	sync.call()

# ------------------------------------------------------------------ a line of a list
## A row of a list the screen fills itself (a commission, a shape of descent): no plate; a rule under it, a breath of
## red wash under the pointer, and for the chosen one a red bar in the margin and a warmer wash.
static func row(b: Button, on: bool) -> void:
	_clear(b)
	b.set_meta("ink", "row")
	var e := StyleBoxEmpty.new()
	var hv := StyleBoxFlat.new()
	hv.bg_color = Color(0.55, 0.12, 0.09, 0.07)
	var sel := StyleBoxFlat.new()
	sel.bg_color = Color(0.62, 0.36, 0.12, 0.12)
	for st in ["normal", "disabled", "focus"]:
		b.add_theme_stylebox_override(st, sel if on and st == "normal" else e)
	b.add_theme_stylebox_override("hover", sel if on else hv)
	b.add_theme_stylebox_override("pressed", sel)
	b.add_theme_stylebox_override("hover_pressed", sel)
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	var rule := Line2D.new()
	rule.set_meta("ink_part", true)
	rule.width = 1.0
	rule.default_color = Color(0.55, 0.12, 0.09, 0.35)
	b.add_child(rule)
	var bar := Line2D.new()
	bar.set_meta("ink_part", true)
	bar.width = 3.0
	bar.default_color = Color(0.6, 0.1, 0.07, 0.9)
	bar.visible = on
	b.add_child(bar)
	var sync := func():
		if not is_instance_valid(b):
			return
		rule.points = PackedVector2Array([Vector2(6, b.size.y + 2), Vector2(b.size.x - 6, b.size.y + 2)])
		bar.points = PackedVector2Array([Vector2(-6, 4), Vector2(-6.5, b.size.y / 2.0), Vector2(-6, b.size.y - 4)])
	b.resized.connect(sync)
	sync.call()

# ------------------------------------------------------------------ index tongues
static func tongue(b: BaseButton, on: bool) -> void:
	if b is TextureButton:
		var t := b as TextureButton
		t.texture_normal = load(DIR + ("tongue_on.png" if on else "tongue.png"))
		t.texture_hover = load(DIR + ("tongue_on.png" if on else "tongue_hover.png"))
		t.texture_pressed = load(DIR + "tongue_on.png")
		t.ignore_texture_size = true
		t.stretch_mode = TextureButton.STRETCH_SCALE
		t.set_meta("ink", "tongue")

# ------------------------------------------------------------------ a set of words to choose from
## Lays out options as words on one line, the chosen one in red ink with a pen stroke under it, the rest in ink;
## returns the row's width. opts: [[value, label, tip?], ...]. light: cream on a dark ground.
static func choice_row(parent: Node, pos: Vector2, opts: Array, now, pick: Callable, fs := 19, light := false, sep := "·", center_w := 0.0) -> float:
	UiStyle.load_fonts()
	var f: FontFile = UiStyle.font_it
	var total := 0.0
	var widths := []
	for o in opts:
		var w: float = f.get_string_size(String(o[1]), HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x + 8.0
		widths.append(w)
		total += w
	var sw: float = f.get_string_size(" %s " % sep, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	total += sw * (opts.size() - 1)
	var x: float = pos.x + (max(0.0, (center_w - total) / 2.0) if center_w > 0.0 else 0.0)
	var base := Color("b8a68a") if light else Color("5a4030")
	var hot := Color("f2d29a") if light else RED
	for i in opts.size():
		var o: Array = opts[i]
		var chosen: bool = typeof(o[0]) == typeof(now) and o[0] == now
		var b := Button.new()
		b.set_meta("ink", "choice")
		b.text = String(o[1])
		b.flat = true
		b.focus_mode = Control.FOCUS_NONE
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		b.position = Vector2(x, pos.y)
		b.size = Vector2(widths[i], fs + 14)
		for st in ["normal", "hover", "pressed", "disabled", "focus", "hover_pressed"]:
			var e := StyleBoxEmpty.new()
			b.add_theme_stylebox_override(st, e)
		b.add_theme_font_override("font", f)
		b.add_theme_font_size_override("font_size", fs)
		var c: Color = hot if chosen else base
		for k in ["font_color", "font_pressed_color", "font_focus_color"]:
			b.add_theme_color_override(k, c)
		b.add_theme_color_override("font_hover_color", hot)
		if light:
			b.add_theme_color_override("font_outline_color", Color(0.04, 0.02, 0.01, 0.9))
			b.add_theme_constant_override("outline_size", 4)
		if o.size() > 2:
			b.tooltip_text = String(o[2])
		var val = o[0]
		b.pressed.connect(func(): pick.call(val))
		parent.add_child(b)
		if chosen:
			var ln := Line2D.new()
			ln.width = 2.2
			ln.antialiased = true
			ln.default_color = Color(0.62, 0.14, 0.1, 0.95) if not light else Color(0.86, 0.6, 0.3, 0.95)
			for j in 9:
				var t := j / 8.0
				ln.add_point(Vector2(x + 4 + t * (widths[i] - 8), pos.y + fs + 8 + sin(t * 5.0 + i) * 1.3 - t * 1.5))
			parent.add_child(ln)
		x += widths[i]
		if i < opts.size() - 1:
			var l := Label.new()
			l.text = sep
			l.add_theme_font_override("font", f)
			l.add_theme_font_size_override("font_size", fs)
			l.add_theme_color_override("font_color", Color(base, 0.7))
			l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			l.mouse_filter = Control.MOUSE_FILTER_IGNORE
			parent.add_child(l)
			l.position = Vector2(x, pos.y + 4)
			l.size = Vector2(sw, fs + 6)
			x += sw
	return total

static func _clear(b: Node) -> void:
	for ch in b.get_children():
		if ch.has_meta("ink_part"):
			b.remove_child(ch)
			ch.queue_free()
