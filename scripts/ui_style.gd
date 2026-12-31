class_name UiStyle
extends RefCounted
## Shared palette, fonts and widget helpers for the Living Manuscript look.

# Palette. Static so the light/dark theme can swap it at start-up (see apply_theme).
static var INK := Color("2b1d12")
static var PARCH := Color("ecdfc2")
static var PARCH_L := Color("f3e8cf")
static var PARCH_D := Color("e6d6b0")
static var HI := Color("f7eedb")
static var RED := Color("c4573f")
static var RED_D := Color("9c3d2b")
static var BLUE := Color("5a78a6")
static var GOLD := Color("d6ad52")
static var GOLD_D := Color("a9822f")
static var GREEN := Color("62804f")
static var BROWN := Color("6f5036")
static var VIOLET := Color("8e7aa6")
static var FOE_SLOT := Color("efd9cf")
static var DIM := Color(0.92, 0.87, 0.76, 0.93)
static var PAGE_TINT := Color(1, 1, 1)
static var DISABLED := Color("e2d6bb")
static var DISABLED_INK := Color("9a8a70")
const CREAM := Color("f7eedb")
const VEIL := Color(0.04, 0.026, 0.018, 0.74)   # laid over the game behind a question or a result
static var dark := false
static var settings := {}

const SETTINGS_FILE := "settings.json"

static func load_settings() -> void:
	var v := SaveIO.read_json(SaveIO.path(SETTINGS_FILE))
	if not v.is_empty():
		settings = v
	apply_theme(false)   # one look only: the light parchment theme (the dark option was removed 2026-11-26)

static func save_settings() -> void:
	SaveIO.write_json(SaveIO.path(SETTINGS_FILE), settings)

## Settings, Game page: the screen does not shake, struck figures do not judder and cards in hand do not sway.
static func reduced_motion() -> bool:
	return bool(settings.get("reduced_motion", false))

## Settings, Game page: "large" makes a hovered card and every tooltip a quarter bigger.
static func read_scale() -> float:
	return 1.25 if String(settings.get("read_size", "normal")) == "large" else 1.0

static func apply_theme(is_dark: bool) -> void:
	dark = is_dark
	settings["theme"] = "dark" if is_dark else "light"
	if is_dark:
		INK = Color("e6dbc3"); PARCH = Color("2c2824"); PARCH_L = Color("36312c"); PARCH_D = Color("25211e"); HI = Color("423b34")
		RED = Color("c4573f"); RED_D = Color("e08a70"); BLUE = Color("93b3da"); GOLD = Color("d6ad52"); GOLD_D = Color("d9b25e")
		GREEN = Color("9ab884"); BROWN = Color("bfa284"); VIOLET = Color("bba9d9"); FOE_SLOT = Color("3a2b28")
		DIM = Color(0.08, 0.07, 0.06, 0.93); PAGE_TINT = Color(0.26, 0.24, 0.22); DISABLED = Color("2a2622"); DISABLED_INK = Color("7a6e60")
	else:
		INK = Color("2b1d12"); PARCH = Color("ecdfc2"); PARCH_L = Color("f3e8cf"); PARCH_D = Color("e6d6b0"); HI = Color("f7eedb")
		RED = Color("c4573f"); RED_D = Color("9c3d2b"); BLUE = Color("5a78a6"); GOLD = Color("d6ad52"); GOLD_D = Color("a9822f")
		GREEN = Color("62804f"); BROWN = Color("6f5036"); VIOLET = Color("8e7aa6"); FOE_SLOT = Color("efd9cf")
		DIM = Color(0.92, 0.87, 0.76, 0.93); PAGE_TINT = Color(1, 1, 1); DISABLED = Color("e2d6bb"); DISABLED_INK = Color("9a8a70")

static func rarity_col(r: String) -> Color:
	return {"S": BROWN, "K": BROWN, "C": INK, "U": BLUE, "R": GOLD_D, "X": VIOLET, "F": GREEN, "Curse": RED_D}.get(r, INK)

static var font_rm: FontFile
static var font_it: FontFile
static var font_sc: FontFile
static var font_bl: FontFile
static var font_pen: FontFile        # a scribe's hand, for what is written on writs (Fondamento, SIL Open Font License)
static var font_pen_it: FontFile

static func load_fonts() -> void:
	if font_rm != null:
		return
	font_rm = load("res://assets/fonts/IMFeENrm28P.ttf")
	font_it = load("res://assets/fonts/IMFeENit28P.ttf")
	font_sc = load("res://assets/fonts/IMFeENsc28P.ttf")
	font_bl = load("res://assets/fonts/UnifrakturMaguntia-Book.ttf")
	font_pen = load("res://assets/fonts/Fondamento-Regular.ttf")
	font_pen_it = load("res://assets/fonts/Fondamento-Italic.ttf")
	if OS.has_feature("web"):
		add_symbol_fallback()

## None of the game fonts carry arrows or marks such as → ▸ ✓ ✝ −. The desktop game borrows them
## from the system's own fonts (Windows and macOS both have them); a browser has none to lend, so the
## web demo showed boxes with codes in them (2026-12-10). There, and only there, a small DejaVu Sans
## subset goes on the end of every game font's fallbacks.
static func add_symbol_fallback() -> void:
	var sym: FontFile = load("res://assets/fonts/SymbolsFallback-DejaVuSans.ttf")
	for f in [font_rm, font_it, font_sc, font_bl, font_pen, font_pen_it]:
		if not f.fallbacks.has(sym):
			f.fallbacks = f.fallbacks + [sym]

## Notes by the pointer over the physical scenes (tables, floor after a fight, merchant): dark cloth with pale words, no parchment. Laid on
## the scene's root; everything else still comes from the game's theme.
static var _notes: Theme = null
static func note_theme() -> Theme:
	if _notes == null:
		_notes = Theme.new()
		var b := StyleBoxTexture.new()
		b.texture = load("res://assets/art/camp/set/note.webp")
		b.set_texture_margin_all(16)
		b.set_content_margin_all(12)
		_notes.set_stylebox("panel", "TooltipPanel", b)
		_notes.set_color("font_color", "TooltipLabel", CREAM)
	return _notes

static func make_theme() -> Theme:
	load_fonts()
	var t := Theme.new()
	t.default_font = font_rm
	t.default_font_size = 17
	t.set_color("font_color", "Label", INK)
	t.set_color("default_color", "RichTextLabel", INK)
	t.set_font("normal_font", "RichTextLabel", font_rm)
	t.set_font("italics_font", "RichTextLabel", font_it)
	t.set_font("bold_font", "RichTextLabel", font_sc)
	# cut slips of paper (scripts/ink_box.gd), not flat fills
	for st in ["normal", "hover", "pressed", "disabled"]:
		t.set_stylebox(st, "Button", tex_box({"normal": "btn_parch", "hover": "btn_parch_hover", "pressed": "btn_parch_down", "disabled": "btn_parch_off"}[st]))
	var fb := box(PARCH_L, RED, 2)
	fb.draw_center = false
	t.set_stylebox("focus", "Button", fb)
	t.set_color("font_color", "Button", INK)
	t.set_color("font_hover_color", "Button", INK)
	t.set_color("font_pressed_color", "Button", INK)
	t.set_color("font_disabled_color", "Button", DISABLED_INK)
	t.set_font("font", "Button", font_sc)
	t.set_font_size("font_size", "Button", 17)
	# tooltips on the same textured parchment as the buttons (never a flat fill); UiFlair writes their text out
	var tip := tex_box("btn_parch", 14, Vector2(12, 8))
	t.set_stylebox("panel", "TooltipPanel", tip)
	t.set_color("font_color", "TooltipLabel", INK)
	t.set_font("font", "TooltipLabel", font_rm)
	t.set_font_size("font_size", "TooltipLabel", 16)
	# scroll bars: a ruled line down the margin and a leather tab on it
	for sb in ["VScrollBar", "HScrollBar"]:
		var ln := StyleBoxLine.new()
		ln.color = Color(BROWN, 0.45)
		ln.thickness = 1
		ln.vertical = sb == "VScrollBar"
		ln.content_margin_left = 6
		ln.content_margin_right = 6
		ln.content_margin_top = 6
		ln.content_margin_bottom = 6
		for st in ["scroll", "scroll_focus"]:
			t.set_stylebox(st, sb, ln)
		for st in [["grabber", Color(0.52, 0.34, 0.22)], ["grabber_highlight", Color(0.68, 0.40, 0.24)], ["grabber_pressed", Color(0.60, 0.22, 0.15)]]:
			var gb := InkBox.make("slip", Vector2(6, 10))
			gb.tint = st[1]
			t.set_stylebox(st[0], sb, gb)
	return t

static func box(bg: Color, border: Color, w: int, shadow := false) -> StyleBoxFlat:
	var b := StyleBoxFlat.new()
	b.bg_color = bg
	b.border_color = border
	b.set_border_width_all(w)
	# a wider feather so edges stay smooth when a card is rotated and scaled down in the hand fan
	b.anti_aliasing = true
	b.anti_aliasing_size = 1.6
	b.content_margin_left = 6
	b.content_margin_right = 6
	b.content_margin_top = 4
	b.content_margin_bottom = 4
	if shadow:
		b.shadow_color = INK
		b.shadow_size = 0
		b.shadow_offset = Vector2(4, 5)
	return b

static var _icons := {}
## Engraved icon for an item, status, element, node or supply (res://assets/art/icons/<id>.png); null if none.
static func icon(id: String) -> Texture2D:
	if not _icons.has(id):
		_icons[id] = load(icon_path(id)) if icon_path(id) != "" else null
	return _icons[id]

## Where an icon's picture is. A relic whose art has not been drawn yet shows the sealed bundle (rl_placeholder);
## "" when there is no picture.
static func icon_path(id: String) -> String:
	var p := "res://assets/art/icons/%s.png" % id
	if ResourceLoader.exists(p):
		return p
	if id.begins_with("rl_"):
		return "res://assets/art/icons/rl_placeholder.png"
	return ""

## BBCode image tag for an icon, or "" when the icon does not exist.
static func icon_tag(id: String, px := 22) -> String:
	return "[img=%dx%d]%s[/img]" % [px, px, icon_path(id)] if icon(id) != null else ""

## A TextureRect showing an icon, for panels.
static func icon_rect(id: String, pos: Vector2, px := 64) -> TextureRect:
	var t := TextureRect.new()
	t.texture = icon(id)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	t.position = pos
	t.size = Vector2(px, px)
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return t

## The paper a panel, chip or note is on (scripts/ink_box.gd): `name` is btn_parch (a large panel is a torn sheet, a small
## one a cut slip), btn_parch_hover, _down, _off, slip_sel (picked: ruled in red) or field (a place to write in).
static func tex_box(name: String, _margin := 14, pad := Vector2(12, 6)) -> StyleBox:
	return InkBox.make({"btn_parch": "paper", "btn_parch_hover": "slip_hover", "btn_parch_down": "slip_down", "btn_parch_off": "slip_off"}.get(name, name), pad)

## The red lacquered style for a main action (Descend, Play the Ordo).
## (2026-11-28) a slab of sealing wax that warms on hover and cracks when pressed (UiFlair.wax).
static func red_button(b: Button) -> void:
	# the action that moves the game on: a crimson banderole with a gilt rule (2026-12-17; was a wax plate)
	Ink.banner(b)

static func label(text: String, size := 17, font: FontFile = null, color := INK) -> Label:
	load_fonts()
	var l := Label.new()
	l.text = text
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_font_override("font", font if font != null else font_rm)
	l.add_theme_color_override("font_color", color)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return l

static func rich(size := 16) -> RichTextLabel:
	var r := RichTextLabel.new()
	r.bbcode_enabled = true
	r.fit_content = true
	r.scroll_active = false
	r.add_theme_font_size_override("normal_font_size", size)
	r.add_theme_font_size_override("italics_font_size", size)
	r.add_theme_font_size_override("bold_font_size", size)
	r.mouse_filter = Control.MOUSE_FILTER_PASS
	return r

static func cat_color(cat: String) -> Color:
	if cat == "attuned":
		return VIOLET
	return Data.ELEMENT_COLOR.get(cat, BROWN)

## Colours known keywords in card text and adds hover hints.
static func rules_bbcode(text: String) -> String:
	var out := text
	var words := {"Water": "water", "Fire": "fire", "Frost": "frost", "Lightning": "lightning", "Toxin": "toxin", "Void": "void"}
	for w in words:
		out = out.replace(w, "[color=#%s]%s[/color]" % [Data.ELEMENT_COLOR[words[w]].to_html(false), w])
	for k in ["Block", "Bleed", "Stun", "Mark", "Taunt", "Guard", "Riposte", "Momentum", "Focus", "Ward", "Armor", "Prime", "Echo", "Retain", "Exhaust", "Vulnerable"]:
		out = out.replace(k, "[b]%s[/b]" % k)
	return out

## Card text with every keyword underlined as a link (its definition shows on hover) and courses in their colours.
static var _kw_re: RegEx = null
static func rules_links(text: String) -> String:
	if _kw_re == null:
		var keys: Array = Data.KEYWORDS.keys()
		keys.sort_custom(func(a, b): return String(a).length() > String(b).length())
		_kw_re = RegEx.create_from_string("\\b(" + "|".join(keys) + ")\\b")
	var out := text
	var words := {"Water": "water", "Fire": "fire", "Frost": "frost", "Lightning": "lightning", "Toxin": "toxin", "Void": "void"}
	for w in words:
		out = out.replace(w, "[color=#%s]%s[/color]" % [Data.ELEMENT_COLOR[words[w]].to_html(false), w])
	out = _kw_re.sub(out, "[url=$1]$1[/url]", true)
	# Volatile reads apart from Stable at a glance (playtest 2026-12-01): rubric red with a spark, Stable in quiet ink
	out = out.replace("[url=Volatile]Volatile[/url]", "[url=Volatile][color=#a3261b]Volatile[/color][/url]")
	out = out.replace("[url=Stable]Stable[/url]", "[url=Stable][color=#4d5a66]Stable[/color][/url]")
	return out

## ---- Prime on a card (Cole, 2026-12-11) ----
## A card about to take Prime shows the numbers it raises, raised, in PRIME_INK: burnt orange, apart from the rubric's
## red (blood, doom) and from gold (holy things). The numbers are found in the card's own words: the base of a hit,
## Block, healing, course stacks, a Conjoin and an Execute. "N more" clauses and "N per ..." rates are left as they
## are (Prime adds once to the part, not to its rate), and nothing after "Rite:" changes (a Rite firing takes no Prime).
const PRIME_INK := "c2560f"
const PRIME_OPEN := "\u0001"
const PRIME_CLOSE := "\u0002"
const _COURSE_RE := "(?:Fire|Frost|Lightning|Water|Toxin|Void)"
static var _prime_res: Array = []
static var _prime_alt: RegEx = null

static func _prime_patterns() -> Array:
	if _prime_res.is_empty():
		for p in [
			"\\b[Dd]eals? (\\d+)\\b(?! (?:more|per|for each|for every|times)\\b)(?! to (?:every|each) foe per\\b)",
			"\\btakes? (\\d+)\\b(?! (?:more|per|for each|for every|times|stacks?|stress|of)\\b)(?=[ ,.])",
			"(?<!per )\\b(\\d+) Block\\b(?! (?:per|for each|for every)\\b)",
			"\\b[Hh]eals? (\\d+)\\b(?! (?:more|per|for each)\\b)",
			"\\b(?:[Aa]pply|[Hh]old) (\\d+) (?:Volatile |Stable )?(?:" + _COURSE_RE + "\\b|of your attuned course|of a course|of each course|of another course|of the one|stack)",
			"\\b(?:and|then) (\\d+) (?:Volatile |Stable )?(?:" + _COURSE_RE + "\\b|of another course|of it\\b)",
			_COURSE_RE + "\\b[^.\\d]{0,40}?\\band (\\d+) to (?:the|each) foes? (?:beside|behind)\\b",
			"\\bExecute (\\d+)\\b(?! times)",
			"\\bConjoin (\\d+)\\b",
		]:
			_prime_res.append(RegEx.create_from_string(p))
		# "Deal 3, or 8 if ...": the other value of the same part, in the same sentence
		_prime_alt = RegEx.create_from_string(PRIME_CLOSE + "[^.\\d" + PRIME_OPEN + "]{0,60}?, or (\\d+)\\b")
	return _prime_res

## The card's words with every number Prime raises replaced by the raised number between two marks (see prime_marks).
static func primed_text(text: String, prime: int) -> String:
	if prime <= 0:
		return text
	var cut := text.find("Rite:")
	var head := text if cut < 0 else text.substr(0, cut)
	var tail := "" if cut < 0 else text.substr(cut)
	var spans := []
	for re in _prime_patterns():
		for m in (re as RegEx).search_all(head):
			spans.append([m.get_start(1), m.get_end(1)])
	spans.sort_custom(func(a, b): return a[0] < b[0])
	var out := ""
	var last := 0
	for sp in spans:
		if sp[0] < last:
			continue
		out += head.substr(last, sp[0] - last) + PRIME_OPEN + str(int(head.substr(sp[0], sp[1] - sp[0])) + prime) + PRIME_CLOSE
		last = sp[1]
	out += head.substr(last)
	var out2 := ""
	last = 0
	for m in _prime_alt.search_all(out):
		out2 += out.substr(last, m.get_start(1) - last) + PRIME_OPEN + str(int(m.get_string(1)) + prime) + PRIME_CLOSE
		last = m.get_end(1)
	out2 += out.substr(last)
	return out2 + tail

## For a RichTextLabel: the marked numbers in PRIME_INK, and a size larger when `big` (a font size) is given, so a
## raised number stands out of its line at hand size.
static func prime_marks(bb: String, big := 0) -> String:
	if big > 0:
		return bb.replace(PRIME_OPEN, "[color=#%s][font_size=%d]" % [PRIME_INK, big]).replace(PRIME_CLOSE, "[/font_size][/color]")
	return bb.replace(PRIME_OPEN, "[color=#%s]" % PRIME_INK).replace(PRIME_CLOSE, "[/color]")

## For a plain tooltip: the marks dropped.
static func prime_plain(text: String) -> String:
	return text.replace(PRIME_OPEN, "").replace(PRIME_CLOSE, "")

static func keyword_tip(card: Dictionary, prime := 0) -> String:
	var lines := [card.name + (" · cost X" if card.cost < 0 else " · cost %d" % card.cost), card.text]
	if prime > 0:
		lines[1] = prime_plain(primed_text(card.text, prime))
		lines.insert(2, "Primed +%d: every number it raises is shown raised." % prime)
	var seen := {}
	var probe: String = card.text + " " + " ".join(card.get("kw", []))
	if card.get("attr", "") == "stable":
		probe += " Stable"
	if card.get("attr", "") == "volatile":
		probe += " Volatile"
	if card.has("keep"):
		lines.append("Kept: this card goes back to your deck when it is played in the place it names. Played anywhere else, it exhausts.")
	if int(card.get("pay", 0)) > 0:
		lines.append("Pay: the card takes that much of your HP. Your own cards never take you below 1 HP, so if you cannot pay in full the card fizzles and nothing after the colon happens.")
	for k in Data.KEYWORDS:
		if probe.find(k) >= 0 and not seen.has(k):
			seen[k] = true
			lines.append("%s: %s" % [k, Data.KEYWORDS[k]])
	for e in Data.ELEMENT_STATUS:
		var nm: String = e.capitalize()
		if probe.find(nm) >= 0:
			var st: String = Data.ELEMENT_STATUS[e]
			if Data.KEYWORDS.has(st) and not seen.has(st):
				seen[st] = true
				lines.append("%s (%s): %s" % [nm, st, Data.KEYWORDS[st]])
	if card.has("use"):
		lines.append("Use from rank %s%s" % [_r(card.use), (" · hits rank %s" % _r(card.hit)) if card.has("hit") else ""])
	return "\n".join(lines)

static func _r(a: Array) -> String:
	var p := []
	for x in a:
		p.append(str(x))
	return "-".join(p) if p.size() > 1 else (p[0] if p.size() == 1 else "-")

## Puts a hover panel beside an anchor rect, flipping to the other side or upward near a screen edge so it never
## runs off the screen. Runs again next frame, once rich text inside it knows its height.
static func keep_on_screen(c: Control, anchor: Rect2, gap := 6.0, drop := 40.0) -> void:
	var place := func():
		if not is_instance_valid(c) or not c.is_inside_tree():
			return
		c.reset_size()
		var vs := Vector2(1600, 1000)   # the stage (scripts/stage.gd), not the window
		var sz: Vector2 = c.size
		var x: float = anchor.end.x + gap
		if x + sz.x > vs.x - 4.0:
			x = anchor.position.x - gap - sz.x
		var y: float = anchor.position.y + drop
		if y + sz.y > vs.y - 4.0:
			y = anchor.end.y - sz.y - drop
		c.global_position = Vector2(clamp(x, 4.0, max(4.0, vs.x - sz.x - 4.0)), clamp(y, 4.0, max(4.0, vs.y - sz.y - 4.0)))
	place.call()
	place.call_deferred()

