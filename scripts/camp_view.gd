class_name CampView
extends CampScene
## The camp (Cole, 2026-12-23: the company round a blanket by the fire): the field camp on the road and the camp behind the guardian. The things on the blanket are pressed. Bedroll and kettle spend the night
## at once; whetstone and tool roll lay a hero's cards out; linen, anvil and sickle are the midpoint's services. For all of these the eye leans over the blanket, and "Back to the fire" leans it out again.
##
## It stands under RunUI's own screens and lives until another screen is shown. RunUI asks it first (show_field_camp, show_waypoint, show_forge, _pick_upgrade, _confirm_upgrade, _strike_pick, _pick_removal);
## its buttons are RunUI's own, so co-op, telemetry and the save are as they were, and what is done is done by the same calls of Run.
## Off: the setting "camp_view" false, --old-camp, or a world whose place is not drawn: then the old sheets.

const READY := true                     # passed by the reviewer 2026-12-24; off again: "camp_view": false in settings.json, or --old-camp
const THINGS_Y := 704.0
const THINGS_K := 1.14
const FIELD := [
	["rest", "bedroll", 402.0, "Rest"], ["talk", "rl_field_kettle", 672.0, "Talk"], ["hone", "whetstone", 934.0, "Hone"], ["mend", "tools_3", 1204.0, "Mend the Kit"]]
const WAY := [
	["company", "satchel", 250.0, "The Company"], ["forge", "anvil", 524.0, "The Forge"], ["tend", "medicine_3", 800.0, "Tend the Wounded"],
	["strike", "cull", 1082.0, "Strike a Card"], ["market", "lamp", 1352.0, "The Market"]]
const CARD_TOP := 190.0                  # inside the cloth's inner seam (x 108 to 1492, y 180 to 800), clear of it all round
const CARD_FOOT := 796.0
const AREA := Rect2(146, CARD_TOP, 1308, CARD_FOOT - CARD_TOP)
const SLOT_NAMES := {"weapon": "weapon", "armor": "armor", "trinket1": "trinket", "trinket2": "trinket"}

var ui: RunUI
var kind := ""                           # "field" or "way"
var building := false
var beside_words := ["as it is", "as it will be"]
var loose := false                       # no camp: the company only spreads its blanket here, to lay a deck out (spread_out)
var sel := 0                             # whom the eye is on: a place in Run.living()
var rune := ""                           # the rune taken up at the forge
var over := {}                           # what lies there leaned over: key -> CampThing
var cards: Array = []                    # CardLie
var vials := []                          # by living hero: [hp label, stress label] at the fire
var _night := false
var _light := {}

static func places() -> Dictionary:
	return Lighting._json("res://data/camp.json")

static func on(which: String) -> bool:
	var a := OS.get_cmdline_user_args()
	if a.has("--old-camp") or not (bool(UiStyle.settings.get("camp_view", READY)) or a.has("--camp")) or Run.r.is_empty():
		return false
	var p: Dictionary = places().get(String(Run.r.get("world", "drowned")), {})
	return p.has(which) and CampScene.there(String(p[which].room))

## The view for this camp: the one that stands there already, or a new one.
static func at(run_ui: RunUI, which: String) -> CampView:
	if run_ui.camp != null and is_instance_valid(run_ui.camp) and run_ui.camp.kind == which and not run_ui.camp.loose and not run_ui.camp.is_queued_for_deletion():
		return run_ui.camp
	if run_ui.camp != null and is_instance_valid(run_ui.camp):
		run_ui.camp.leave()
	var v := CampView.new()
	v.ui = run_ui
	v.kind = which
	run_ui.add_child(v)
	run_ui.move_child(v, 0)
	run_ui.camp = v
	run_ui.visible = true
	v.pitch(String(places()[String(Run.r.world)][which].room))
	v.sit(Run.living())
	_dusk(v)
	if DisplayServer.get_name() != "headless":
		v.modulate.a = 0.0
		v.create_tween().tween_property(v, "modulate:a", 1.0, 0.15 if TableView.still_eye() else 0.45)
	return v

## Where a deck is to be laid out and no camp stands (the floor after a fight, the merchant's, an event, the Purge): the company spreads its blanket, and the eye is over it already. Null where no camp is drawn.
static func spread_out(run_ui: RunUI) -> CampView:
	if run_ui.camp != null and is_instance_valid(run_ui.camp) and not run_ui.camp.is_queued_for_deletion():
		return run_ui.camp
	if Run.r.is_empty() or Run.living().is_empty():
		return null
	var which := "field" if on("field") else ("way" if on("way") else "")
	if which == "":
		return null
	var v := at(run_ui, which)
	v.loose = true
	v.lean(1.0, Callable(), true)
	if run_ui.spoils != null and is_instance_valid(run_ui.spoils):       # over the floor, which waits under it
		run_ui.move_child(v, run_ui.spoils.get_index() + 1)
	return v

## Toward the picture's foot the light falls off, so that what is written there reads on any ground.
static func _dusk(v: CampView) -> void:
	var t := TextureRect.new()
	var gr := Gradient.new()
	gr.set_color(0, Color(0.03, 0.025, 0.03, 0.0))
	gr.set_color(1, Color(0.03, 0.025, 0.03, 0.80))
	var gt := GradientTexture2D.new()
	gt.gradient = gr
	gt.fill_from = Vector2(0, 0)
	gt.fill_to = Vector2(0, 1)
	t.texture = gt
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.position = Vector2(0, 780)
	t.size = Vector2(1600, 220)
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.set_meta("no_flair", true)
	v.add_child(t)
	v.move_child(t, v.shadows.get_index())        # over the cloth, under what lies on it
	Stage.bleed(t, Stage.LEFT | Stage.RIGHT | Stage.BOTTOM)

func stays() -> bool:
	return building

func leave() -> void:
	if ui != null and ui.camp == self:
		ui.camp = null
	queue_free()

## A new step: RunUI's screen over this scene, and nothing of the last step left.
func _step(who := 1) -> void:
	building = true
	ui.next_who = who
	ui._screen("", "", "res://assets/art/paper.png", true)
	building = false
	beside_words = ["as it is", "as it will be"]
	ui.screen.theme = _note_theme()
	for c in cards:
		if is_instance_valid(c):
			c.queue_free()
	cards = []

## The notes that stand by the pointer: dark cloth with pale words, as everything written at the camp; no parchment here.
static var _notes: Theme = null
static func _note_theme() -> Theme:
	if _notes == null:
		_notes = Theme.new()
		var b := StyleBoxTexture.new()
		b.texture = load(DIR + "note.webp")
		b.set_texture_margin_all(16)
		b.set_content_margin_all(12)
		_notes.set_stylebox("panel", "TooltipPanel", b)
		_notes.set_color("font_color", "TooltipLabel", CREAM)
	return _notes

## The screen's words and buttons are there when the eye is.
func _go(to: float) -> void:
	var s := ui.screen
	var now := ui._lock()
	if to > 0.5:
		_painted(s)
	if is_equal_approx(u, to) or now or TableView.still_eye():
		lean(to, Callable(), true)
		return
	Sfx.play("hub.hero.select")
	s.modulate.a = 0.0
	s.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lean(to, func():
		if is_instance_valid(s):
			s.create_tween().tween_property(s, "modulate:a", 1.0, 0.16))

# ================================================================== words and buttons
func _w(t: String, at: Vector2, fs: int, f: FontFile, col := CREAM, al := HORIZONTAL_ALIGNMENT_CENTER, w := 360.0) -> Label:
	return _on_cloth(say(t, at, fs, f, col, al, ui.screen, w), at)

## What is written over the blanket is painted on it; what stands over the fire, and a number on a card, is not. A page over the blanket is written before the eye is there: `_painted` does the rest of it.
func _on_cloth(l: Label, at: Vector2) -> Label:
	if l.text.begins_with("×"):
		return l
	if at.y < _cloth_top() and u < 0.5:
		l.set_meta("high", true)
		return l
	return LaidInk.paint(l, func(): return eye)

## Where the blanket begins, stage px.
func _cloth_top() -> float:
	return 505.0

func _painted(on: Node) -> void:
	for l in on.find_children("*", "Label", true, false):
		if l.get_meta("high", false):
			l.remove_meta("high")
			LaidInk.paint(l, func(): return eye)

func _gloom(c: Vector2, sz: Vector2, a := 0.7) -> void:
	var g := TextureRect.new()
	g.texture = load("res://assets/art/ui/shop/light.png")
	g.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	g.size = sz
	g.position = c - sz * 0.5
	g.self_modulate = Color(0.02, 0.018, 0.022, a)
	g.mouse_filter = Control.MOUSE_FILTER_IGNORE
	g.set_meta("no_flair", true)
	ui.screen.add_child(g)

static func _clear(b: Button) -> void:
	b.flat = true
	for st in ["normal", "hover", "pressed", "focus", "disabled", "hover_pressed"]:
		b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
	for k in ["font_color", "font_hover_color", "font_pressed_color", "font_disabled_color", "font_focus_color", "font_hover_pressed_color"]:
		b.add_theme_color_override(k, Color(0, 0, 0, 0))
	b.set_meta("no_flair", true)
	b.set_meta("ink", "link")
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND

func _word_button(b: Button, fs: int, col := CREAM, f: FontFile = null) -> void:
	_clear(b)
	b.add_theme_font_override("font", f if f != null else UiStyle.font_it)
	b.add_theme_font_size_override("font_size", fs)
	b.add_theme_color_override("font_color", col)
	b.add_theme_color_override("font_hover_color", GILT if col != GILT else Color("ffe6a8"))
	b.add_theme_color_override("font_pressed_color", Color("c9973f"))
	b.add_theme_color_override("font_disabled_color", Color(SOFT, 0.45))
	b.add_theme_color_override("font_outline_color", Color(0.03, 0.02, 0.02, 0.88))
	b.add_theme_constant_override("outline_size", 7)
	b.add_theme_stylebox_override("hover", SpoilsView._under())

## "Back to the fire", "Pass": a pointing hand and a word, at the lower right.
func _link(t: String, at: Vector2, cb: Callable, tip := "") -> Button:
	var b := ui._btn(t, at, Vector2(maxf(250.0, UiStyle.font_it.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 26).x + 58.0), 40), cb, null, tip)
	_word_button(b, 26)
	b.alignment = HORIZONTAL_ALIGNMENT_LEFT
	b.icon = load("res://assets/art/ui/ink/hand_l.png")
	b.add_theme_constant_override("icon_max_width", 34)
	b.add_theme_color_override("icon_normal_color", CREAM)
	b.add_theme_color_override("icon_hover_color", GILT)
	b.add_theme_color_override("icon_disabled_color", Color(SOFT, 0.4))
	return b

## A thing that is pressed: RunUI's button lies unseen over its picture; pointed at, it leaves the cloth a little.
func _press(t: CampThing, name: String, cb: Callable, tip: String, can := true, grow := 10.0, most := 0.0) -> Button:
	var r := t.rect().grow(grow)
	if most > 0.0:                           # never into its neighbour's place
		r = r.intersection(Rect2(near.see(t.at).x - most * 0.5, r.position.y, most, r.size.y))
	var b := ui._btn(name, r.position, r.size, cb, null, tip)
	_clear(b)
	b.disabled = b.disabled or not can
	t.set_meta("dull", not can)
	if not b.disabled:
		b.mouse_entered.connect(t.raise.bind(true))
		b.mouse_exited.connect(t.raise.bind(false))
	return b

func _title(t: String, sub: String, sub2 := "") -> void:
	_gloom(Vector2(260, 44), Vector2(1200, 230), 0.60)
	_w(t, Vector2(26, 14), 27, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_LEFT, 900.0)
	_w(sub, Vector2(26, 49), 20, UiStyle.font_it, SOFT, HORIZONTAL_ALIGNMENT_LEFT, 900.0)
	if sub2 != "":
		_w(sub2, Vector2(26, 76), 20, UiStyle.font_it, RED, HORIZONTAL_ALIGNMENT_LEFT, 900.0)

## A hero's wounds in the room there is beside the ampoules: one by its name, more by their number.
static func wounds(h: Dictionary) -> String:
	var n: int = h.injuries.size()
	return "" if n == 0 else (String(Run.C.injuries[h.injuries[0]].name) if n == 1 else "%d wounds" % n)

## Names and ampoules under those who sit there.
func _under_them() -> void:
	vials = []
	var hs := Run.living()
	for i in hs.size():
		var h: Dictionary = hs[i]
		var at := place_of(i)
		# name and ampoules are one block, under the middle of the person: the name ends where the glass begins
		var said := String(h.name).get_slice(" ", 0)
		var hurt := wounds(h)
		var w := minf(146.0, maxf(UiStyle.font_sc.get_string_size(said, HORIZONTAL_ALIGNMENT_LEFT, -1, 24).x, UiStyle.font_it.get_string_size(hurt, HORIZONTAL_ALIGNMENT_LEFT, -1, 17).x) + 4.0)
		var all := w + 12.0 + 164.0
		var x := clampf(middle_of(i) - all * 0.5, 10.0, 1590.0 - all)
		if absf(x + all * 0.5 - 800.0) < all * 0.5 + 132.0:          # never into the fire's stones
			x = 668.0 - all if at.x < 800.0 else 932.0
		_gloom(Vector2(x + all * 0.5, 472), Vector2(all * 1.7, 112), 0.80)
		var nm := _w(said, Vector2(x + w, 447), 24, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_RIGHT, w)
		nm.clip_text = true
		vials.append(ampoules(h, Vector2(x + w + 8.0, 444), ui.screen))
		if hurt != "":
			_w(hurt, Vector2(x + w, 472), 17, UiStyle.font_it, RED, HORIZONTAL_ALIGNMENT_RIGHT, w).clip_text = true
			var note := Control.new()          # pointed at: which they are and what they do
			note.position = Vector2(x, 445)
			note.size = Vector2(all, 48)
			note.mouse_filter = Control.MOUSE_FILTER_PASS
			note.tooltip_text = "\n".join(h.injuries.map(func(k): return "%s: %s" % [Run.C.injuries[k].name, Run.C.injuries[k].text]))
			ui.screen.add_child(note)

## While `b` is pointed at, the ampoules' figures say what it would make of them.
func _foresee(b: Button, ahead: Array) -> void:
	if b.disabled:
		return
	var was := vials.map(func(v): return v.map(func(l): return l.text))
	var vs := vials
	b.mouse_entered.connect(func():
		for i in ahead.size():
			for k in 2:
				if ahead[i][k] != "" and is_instance_valid(vs[i][k]):
					vs[i][k].text = ahead[i][k]
					vs[i][k].add_theme_color_override("font_color", GILT))
	b.mouse_exited.connect(func():
		for i in ahead.size():
			for k in 2:
				if is_instance_valid(vs[i][k]):
					vs[i][k].text = was[i][k]
					vs[i][k].add_theme_color_override("font_color", CREAM if k == 0 else VIOLET))

## What a night at rest or in talk would make of everybody, by Run.field_camp's own rules (tests/camp_test.gd holds the two together).
static func ahead(choice: String) -> Array:
	var mult := 0.5 if Run.has_asc("a_heal") else 1.0
	var rest := 0.4 if Run.has_relic("rl_field_kettle") else 0.3
	var calm := 0.0 if Run.has_relic("rl_hair_shirt") else 1.0
	return Run.living().map(func(h):
		var most := Run.max_hp(h)
		var hp: int = mini(most, int(h.hp) + int(most * rest * mult)) if choice == "rest" else int(h.hp)
		return [hp, maxi(0, int(h.stress) - int((10 if choice == "rest" else 25) * mult * calm))])

func _ahead_words(choice: String) -> Array:
	var a := ahead(choice)
	var hs := Run.living()
	var out := []
	for i in hs.size():
		out.append(["%d → %d" % [int(hs[i].hp), a[i][0]] if a[i][0] != int(hs[i].hp) else "", "%d → %d" % [int(hs[i].stress), a[i][1]] if a[i][1] != int(hs[i].stress) else ""])
	return out

# ================================================================== the field camp
func field() -> void:
	_step(1)
	take_all(false)
	clear_cloth()
	var food := int(Run.r.supplies.food)
	var tools := int(Run.r.supplies.get("tools", 0))
	var can := food >= 2
	_title(String(places()[String(Run.r.world)].field.name), "Two food make a camp. How is the night spent?", "" if can else "There is not enough food left for a camp.")
	_under_them()
	var mult := 0.5 if Run.has_asc("a_heal") else 1.0
	var calm := 0.0 if Run.has_relic("rl_hair_shirt") else 1.0
	var pc := int(round((40 if Run.has_relic("rl_field_kettle") else 30) * mult))
	var strike := Run.living().any(func(h): return Run.can_strike(h))
	var hone := Run.living().any(func(h): return h.deck.any(func(c): return ui._upgradable(String(c))))
	var said := {
		"rest": ["heal %d%%, shed %d stress" % [pc, int(10 * mult * calm)] if calm > 0.0 else "heal %d%%" % pc, "Everyone sleeps: %d%% of their max HP back and %d stress shed.\nThe night is spent at once." % [pc, int(10 * mult * calm)]],
		"talk": ["everybody sheds %d stress" % int(25 * mult * calm), "The company talks through the night: %d stress shed by everyone.\nThe night is spent at once." % int(25 * mult * calm)],
		"hone": ["each hero upgrades a card", "Each hero in turn upgrades one card, or passes."],
		"mend": ["each strikes a card  ·  1 of %d tools" % tools if tools > 0 else "each strikes a card  ·  1 tools, none left", "Each hero in turn strikes one card from their deck, or passes. Costs 1 tools as well."]}
	var acts := {
		"rest": func(): _spend("rest"),
		"talk": func(): _spend("talk"),
		"hone": func():
			if Run.r.supplies.food < 2:
				ui._toast("Not enough food to make camp (2 needed).")
				return
			Run.r.supplies.food -= 2
			var back := func():
				Run.r.supplies.food += 2      # nothing honed yet: the food goes back in the pack
				ui.show_field_camp()
			ui._upgrade_each(Run.living().duplicate(), func(): ui._done_node("The company hones its craft by the fire."), back),
		"mend": func():
			var why := Run.camp_strike()
			if why != "":
				ui._toast(why)
				return
			ui._strike_each(Run.living().duplicate(), func(): ui._done_node("By the fire the company mends its kit and leaves the dead weight behind."))}
	var ok := {"rest": can, "talk": can, "hone": can and hone, "mend": can and tools >= 1 and strike}
	for f in FIELD:
		var t := put(f[1], Vector2(f[2], THINGS_Y), false, THINGS_K)
		var why := ""
		if not ok[f[0]]:
			why = "\nNot enough food: a camp takes 2." if not can else ("\nNo tools left to mend it with." if f[0] == "mend" and tools < 1 else ("\nNo deck can spare a card." if f[0] == "mend" else "\nEvery card is honed already."))
		var b := _press(t, f[3], acts[f[0]], "%s\n%s%s" % [f[3], said[f[0]][1], why], ok[f[0]])
		_caption(b, f[2], f[3], said[f[0]][0], ok[f[0]])
		if f[0] == "rest" or f[0] == "talk":
			_foresee(b, _ahead_words(f[0]))
	if food > 0:
		put("food" if food == 1 else ("food_2" if food < 5 else "food_3"), Vector2(150, 858))
	_w("%d food" % food if food > 0 else "no food left", Vector2(150, 930), 22, UiStyle.font_sc, CREAM if can else RED, HORIZONTAL_ALIGNMENT_CENTER, 220.0)
	_on("Press on", func(): ui._done_node(""))
	_go(0.0)

func _caption(b: Button, x: float, name: String, sub: String, can := true) -> void:
	var n := _w(name, Vector2(x, 770), 28, UiStyle.font_sc, GILT if can else Color(SOFT, 0.6))
	_w(sub, Vector2(x, 805), 19, UiStyle.font_it, CREAM if can else Color(SOFT, 0.6), HORIZONTAL_ALIGNMENT_CENTER, 300.0)
	if can and not b.disabled:
		b.mouse_entered.connect(func(): if is_instance_valid(n): n.add_theme_color_override("font_color", Color("ffe6a8")))
		b.mouse_exited.connect(func(): if is_instance_valid(n): n.add_theme_color_override("font_color", GILT))
	b.size.y = maxf(b.size.y, 832.0 - b.position.y)      # its name presses it too

func _on(t: String, cb: Callable) -> void:
	var was: int = ui.who
	ui.who = 1
	var go := ui._go(t, Vector2(1246, 926), Vector2(318, 56), cb)
	go.add_theme_font_size_override("font_size", 26)
	ui.who = was

## Bedroll or kettle: the night is spent. It is done and saved at once; then the ampoules fill, the fire burns low, and the company goes on.
func _spend(choice: String) -> void:
	if _night:
		return
	UiFeel.hush()
	Sfx.play("camp.rest")
	if TableView.still_eye() or ui._lock():        # in co-op every machine goes on at the same moment
		ui._done_node(Run.field_camp(choice))
		return
	_night = true
	var note := Run.field_camp(choice)
	Run.r.resolving = ""
	Run.save()
	for b in ui.screen.find_children("*", "Button", true, false):
		b.disabled = true
	var hs := Run.living()
	for i in mini(hs.size(), vials.size()):
		vials[i][0].get_meta("bar").seep_to(float(hs[i].hp) / Run.max_hp(hs[i]))
		vials[i][1].get_meta("bar").seep_to(float(hs[i].stress) / 200.0)
		vials[i][0].text = "%d/%d" % [int(hs[i].hp), Run.max_hp(hs[i])]
		vials[i][1].text = str(int(hs[i].stress))
		seats[i].gesture()
	var tw := create_tween()
	tw.tween_property(fire, "level", 0.34, 1.25).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN)
	tw.parallel().tween_property(self, "modulate", Color(0.42, 0.42, 0.52), 0.55).set_delay(0.7)
	tw.tween_interval(0.1)
	tw.tween_callback(func(): if ui.camp == self: ui._done_node(note))

# ================================================================== the camp behind the guardian
func way() -> void:
	_step(1)
	take_all(false)
	clear_cloth()
	rune = ""
	var hs := Run.living()
	var gold := int(Run.r.gold)
	_title("The Camp", String(places()[String(Run.r.world)].way.line))
	_under_them()
	var ill := hs.filter(func(h): return _needs(h))
	var said := {
		"tend": "heal  ·  respite  ·  treat an injury" if not ill.is_empty() else "nobody needs it",
		"forge": "%d rune%s to set" % [Run.r.runes.size(), "" if Run.r.runes.size() == 1 else "s"] if not Run.r.runes.is_empty() else "runes into gear; none in the pack",
		"strike": "one card out of a deck  ·  %d gold" % Run.price(50),
		"market": "cards, wares and supplies",
		"company": "decks, gear and talents"}
	var tips := {
		"tend": "Heal a hero in full, ease their mind, or treat an injury. One at a time; each has its price.",
		"forge": "Runes are hammered into a piece of gear here, and stay in it for the run.",
		"strike": "Remove one card from a deck, for %d gold." % Run.price(50),
		"market": "The merchant has set up nearby.",
		"company": "Everyone's gear, deck, talents and injuries."}
	var acts := {
		"tend": func(): sel = _first_ill(); tend(),
		"forge": func(): sel = _first_smith(); ui.show_forge(),
		"strike": func(): ui._pick_removal(Run.price(50), ui.show_waypoint),
		"market": func(): ui.show_merchant(),
		"company": func(): ui.show_roster()}
	for f in WAY:
		var id: String = f[1]
		var t := put(id, Vector2(f[2], THINGS_Y), false, THINGS_K)
		ui.who = 0 if f[0] == "tend" else 1          # in co-op each player heals their own: anyone may turn to it
		var b := _press(t, f[3], acts[f[0]], "%s\n%s" % [f[3], tips[f[0]]])
		_caption(b, f[2], f[3], said[f[0]])
	var rs: Array = Run.r.runes.slice(0, 2)
	for i in rs.size():
		put(rs[i], Vector2(616 + 26 * i, 690 + 30 * i), false, 1.0, -8.0 + 20.0 * i)
	if gold > 0:
		put("purse_open", Vector2(104, 884), false, 0.98).tint = Color(1.75, 1.6, 1.5)
	var gl := _w("", Vector2(116, 930), 24, UiStyle.font_sc, GILT, HORIZONTAL_ALIGNMENT_CENTER, 220.0)
	UiFeel.count(gl, "gold", gold, "%d gold")
	_on("Leave the Camp", func(): ui._done_node(""))
	_go(0.0)

static func _needs(h: Dictionary) -> bool:
	return int(h.hp) < Run.max_hp(h) or int(h.stress) > 0 or not h.injuries.is_empty() or Run.dread_count(h.deck) > 0

## Who is worst off comes first.
func _first_ill() -> int:
	var hs := Run.living()
	var best := 0
	var most := -1.0
	for i in hs.size():
		var h: Dictionary = hs[i]
		var n: float = (1.0 - float(h.hp) / Run.max_hp(h)) + float(h.stress) / 200.0 + 0.5 * h.injuries.size()
		if n > most + 0.001:
			most = n
			best = i
	return best

func _first_smith() -> int:
	var hs := Run.living()
	for i in hs.size():
		if Run.SLOTS.any(func(s): return _open(hs[i].gear[s]) > 0):
			return i
	return 0

static func _open(it: Dictionary) -> int:
	return 0 if it.is_empty() else maxi(0, int(Run.C.gear[it.id].sockets) - it.runes.size())

# ------------------------------------------------------------------ leaning over
## The company at the picture's foot while the eye is over the blanket: press one to turn to them. `pick`: what a press does (none: only shown).
var area := AREA                          # where the cards are dealt

## A slip of paper with a few words, on the blanket.
func _slip(t: String, at: Vector2, k := 0.82, fs := 28, ink := Color("2e1c14")) -> void:
	var note: Dictionary = WrittenOn.things().note
	WrittenOn.set_down(ui.screen, "note", at, k)
	var q := WrittenOn.shared(ui.screen)
	WrittenOn.lay(q[0], q[1], WrittenOn.net(note.face, near, at - Vector2(note.at[0], note.at[1]), Vector2(note.at[0], note.at[1]), k), [[t, fs, ink]], 1.0)

func _company_foot(pick := Callable(), tip := "", faces := true) -> void:
	vials = []
	var hs := Run.living()
	var step := 268.0
	for i in hs.size():
		var h: Dictionary = hs[i]
		var x := 14.0 + step * i
		var mine := i == sel
		var o := TextureRect.new()
		o.texture = load("res://assets/art/ui/portraits/%s.png" % h.key)
		o.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		o.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		o.size = Vector2(110, 132)
		o.position = Vector2(x, 874)
		o.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var fm := ShaderMaterial.new()
		fm.shader = load("res://shaders/foot_fade.gdshader")
		o.material = fm
		o.set_meta("no_flair", true)
		o.modulate = Color.WHITE if mine else Color(0.58, 0.56, 0.56)
		ui.screen.add_child(o)
		if not faces:                          # with a deck laid out: names and ampoules only
			o.visible = false
			x -= 88.0
		var nm := _w(SpoilsView.said(String(h.name), 21, 150.0), Vector2(x + 112, 890), 21, UiStyle.font_sc, GILT if mine else CREAM, HORIZONTAL_ALIGNMENT_LEFT, 150.0)
		nm.clip_text = true
		vials.append(ampoules(h, Vector2(x + 110, 919), ui.screen))
		if not h.injuries.is_empty():
			_w(wounds(h), Vector2(x + 112, 971), 16, UiStyle.font_it, RED, HORIZONTAL_ALIGNMENT_LEFT, 160.0).clip_text = true
		if pick.is_valid() and not mine:
			var k := i
			var was: int = ui.who
			ui.who = 0
			var b := ui._btn(String(h.name), Vector2(x, 880), Vector2(step - 14.0, 116), func(): pick.call(k), null, "%s%s" % [h.name, "\n" + tip if tip != "" else ""])
			ui.who = was
			_clear(b)
			b.mouse_entered.connect(func(): if is_instance_valid(o): o.modulate = Color(0.86, 0.84, 0.82); nm.add_theme_color_override("font_color", GILT))
			b.mouse_exited.connect(func(): if is_instance_valid(o): o.modulate = Color(0.58, 0.56, 0.56); nm.add_theme_color_override("font_color", CREAM))

func _head(t: String, sub: String, y := 58.0, tool := "") -> void:
	if y < 50.0 and WrittenOn.known("heading"):       # over the blanket: a strip of paper along its head, and the tool of this work beside it
		WrittenOn.heading(ui.screen, t, sub.strip_edges(), Vector2(800 if tool == "" else 730, 92))
		if tool != "":
			WrittenOn.set_down(ui.screen, tool, Vector2(1398 if tool == "knife_lie" else 1352, 92), 0.80 if tool == "knife_lie" else 0.42, 0.0)
		return
	_gloom(Vector2(800, y + 40), Vector2(1700, 260), 0.30)
	_w(t, Vector2(800, y), 34, UiStyle.font_sc, GILT, HORIZONTAL_ALIGNMENT_CENTER, 900.0)
	_w(sub, Vector2(800, y + 44), 21, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER, 1200.0)

func _to_fire(cb: Callable = Callable()) -> void:
	var was: int = ui.who
	ui.who = 0
	_link("Back" if loose else "Back to the fire", Vector2(1310, 924), cb if cb.is_valid() else ui.show_waypoint)
	ui.who = was

func _purse_near() -> void:
	put("purse_open", Vector2(118, 700), true, 0.86)
	var gl := _w("", Vector2(124, 806), 26, UiStyle.font_sc, GILT, HORIZONTAL_ALIGNMENT_CENTER, 260.0)
	UiFeel.count(gl, "gold", int(Run.r.gold), "%d gold")

## Linen, salts, splint: one hero at a time, whoever is picked at the foot.
func tend() -> void:
	var hs := Run.living()
	sel = clampi(sel, 0, hs.size() - 1)
	var h: Dictionary = hs[sel]
	_step(ui._owner(h))
	take_all(true)
	clear_cloth("cloth_near")
	var most := Run.max_hp(h)
	var gold := int(Run.r.gold)
	var med := int(Run.r.supplies.medicine)
	var dread := Run.dread_count(h.deck)
	var hurt := []
	for k in h.injuries:
		hurt.append("%s (%s)" % [Run.C.injuries[k].name, String(Run.C.injuries[k].text).trim_suffix(".")])
	_head("Tend the Wounded", "%s:  %d of %d health,  %d stress%s" % [h.name, int(h.hp), most, int(h.stress), ",  " + ", ".join(hurt) if not hurt.is_empty() else ""])
	_company_foot(func(i): sel = i; tend(), "Turn to them")
	_purse_near()
	var xs := [470.0, 812.0, 1154.0]
	var ids := ["medicine", "fl_salts", "splint"]
	var names := ["Clean Linen", "Salts and Quiet", "Splint and Stitch"]
	var need := [int(h.hp) < most, int(h.stress) > 0 or dread > 0, not h.injuries.is_empty()]
	var cost := [Run.price(20), Run.price(15), Run.price(35)]
	var does: Array = ["healed in full:  %d → %d" % [int(h.hp), most] if need[0] else "not a scratch",
		("sheds 40 stress:  %d → %d" % [int(h.stress), maxi(0, int(h.stress) - 40)] if int(h.stress) > 0 else "") + ((",  and Dread" if int(h.stress) > 0 else "lifts a Dread from the deck") if dread > 0 else "") if need[1] else "quite calm",
		"mends the %s" % Run.C.injuries[h.injuries[-1]].name if need[2] else "nothing broken"]
	var acts := [func(): return Run.infirmary_heal(h), func(): return Run.respite(h), func(): return Run.treat_injury(h, false)]
	for i in 3:
		var t := put(ids[i], Vector2(xs[i], 446), true, [1.15, 1.35, 1.12][i])
		var can: bool = need[i] and gold >= cost[i]
		var cb: Callable = acts[i]
		var b := _press(t, "%s, %d gold" % [names[i], cost[i]], func(): _tended(gold, cb.call()), "" if gold >= cost[i] or not need[i] else "%d gold, and you have %d." % [cost[i], gold], can, 10.0, 320.0)
		t.set_meta("dull", not need[i])
		_w(names[i], Vector2(xs[i], 624), 29, UiStyle.font_sc, GILT if need[i] else Color(SOFT, 0.7))
		_w(does[i], Vector2(xs[i], 662), 21, UiStyle.font_it, CREAM if need[i] else Color(SOFT, 0.7), HORIZONTAL_ALIGNMENT_CENTER, 330.0)
		if need[i]:
			_w("%d gold" % cost[i], Vector2(xs[i], 696), 25, UiStyle.font_sc, GILT if gold >= cost[i] else RED)
		b.size.y = maxf(b.size.y, 728.0 - b.position.y)
		var a := []
		for q in hs.size():
			a.append(["", ""])
		if i == 0:
			a[sel][0] = "%d → %d" % [int(h.hp), most]
		elif i == 1:
			a[sel][1] = "%d → %d" % [int(h.stress), maxi(0, int(h.stress) - 40)]
		if i < 2:
			_foresee(b, a)
	if need[2]:
		var m := ui._btn("or 1 medicine of %d" % med if med > 0 else "or 1 medicine: none left", Vector2(xs[2] - 150, 732), Vector2(300, 32), func(): _tended(gold, Run.treat_injury(h, true)), null,
			"One injury of %s's is treated, with a tincture from the pack." % h.name)
		_word_button(m, 21)
		m.disabled = m.disabled or med <= 0
	_to_fire()
	_go(1.0)

func _tended(gold0: int, what: String) -> void:
	Sfx.play("infirmary.treat")
	if int(Run.r.gold) < gold0:
		UiFeel.paid()
	ui._toast(what)
	tend()

## The forge: a hero's gear on their own cloth, the runes from the pack before it. Take a rune up, then press what it is hammered into.
func forge() -> void:
	var hs := Run.living()
	sel = clampi(sel, 0, hs.size() - 1)
	var h: Dictionary = hs[sel]
	_step(1)
	take_all(true)
	spread(sel, true)
	var held := {}
	for rn in Run.r.runes:
		held[rn] = int(held.get(rn, 0)) + 1
	if rune != "" and not held.has(rune):
		rune = ""
	var open := 0
	for q in hs:
		for s in Run.SLOTS:
			open += _open(q.gear[s])
	var line := "Take up a rune, then press the piece it is hammered into. It stays there for the run."
	if held.is_empty():
		line = "No runes in the pack. They come from spoils and the Market."
	elif open == 0:
		line = "No open socket: only gear with a socket takes a rune."
	elif rune != "":
		line = "%s:  %s  Press the piece it goes into." % [Run.C.runes[rune].name, Run.C.runes[rune].text]
	_head("The Forge", line, 40.0)
	_company_foot(func(i): sel = i; ui.show_forge(), "Their gear")
	for i in Run.SLOTS.size():
		_gear_piece(h, String(Run.SLOTS[i]), 332.0 + 312.0 * i, not held.is_empty())
	var kinds := held.keys()
	var many := kinds.size() > 4             # more kinds than fit side by side: two rows, what each does beside it
	var step := 285.0 if many else 224.0
	for i in kinds.size():
		var rn: String = kinds[i]
		var x := 190.0 + (i % 4) * step if many else 800.0 + (i - (kinds.size() - 1) / 2.0) * step
		var y := 590.0 + 94.0 * int(i / 4.0) if many else 606.0
		var t := put(rn, Vector2(x, y), true, 0.86 if many else 1.0, [-6.0, 5.0, -3.0, 8.0][i % 4])
		if rune == rn:
			t.lift = 1.0
			_ring(t)
		var b := _press(t, String(Run.C.runes[rn].name), func(): rune = "" if rune == rn else rn; Sfx.play("ui.toggle"); ui.show_forge(), "%s\n%s\n%s" % [Run.C.runes[rn].name, Run.C.runes[rn].text, "Press the gear it goes into." if rune == rn else "Press to take it up."], open > 0, 8.0 if many else 16.0)
		if many:                              # its words press it too
			b.position = Vector2(x - 46.0, y - 46.0)
			b.size = Vector2(step - 20.0, 88.0)
		if rune == rn:
			for c in b.mouse_exited.get_connections():
				b.mouse_exited.disconnect(c.callable)
		var al := HORIZONTAL_ALIGNMENT_LEFT if many else HORIZONTAL_ALIGNMENT_CENTER
		_w(String(Run.C.runes[rn].name).trim_prefix("Rune of ").trim_prefix("the ") + ("  ×%d" % held[rn] if held[rn] > 1 else ""), Vector2(x + 42.0, y - 32.0) if many else Vector2(x, 654), 22, UiStyle.font_sc, GILT if rune == rn else CREAM, al, step - 50.0 if many else step - 6.0)
		var does := _w(String(Run.C.runes[rn].text).trim_suffix(".").replace("at the start of each fight", "each fight"), Vector2(x + 42.0, y - 6.0) if many else Vector2(x, 681), 17, UiStyle.font_it, SOFT, al, 196.0 if many else step - 8.0)
		does.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		does.add_theme_constant_override("line_spacing", -4)
		does.size.x = 196.0 if many else step - 8.0
	put("anvil", Vector2(1452 if many else 1406, 662), true, 0.9).tint = Color(0.66, 0.66, 0.72)
	_to_fire()
	_go(1.0)

## Where a rune sits on each piece that can take one: across and down its picture, 0..1; and how it is turned, degrees, where the piece lies aslant.
const SOCKET_AT := {
	"w_templar_hammer": [[0.795, 0.31, 40.0]], "w_gatebreaker": [[0.80, 0.42], [0.50, 0.44]], "w_stormglass_blade": [[0.36, 0.62]], "w_widowmaker": [[0.26, 0.60], [0.50, 0.42]], "w_drowned_sceptre": [[0.44, 0.60]],
	"w_prism_rod": [[0.58, 0.48], [0.36, 0.68]], "w_brass_alembic": [[0.30, 0.64]], "w_philosophers_still": [[0.27, 0.62], [0.27, 0.91]], "w_seers_lens": [[0.47, 0.57]], "w_astrolabe": [[0.62, 0.58], [0.62, 0.82]],
	"w_coffin_nail": [[0.33, 0.48]], "w_witch_skull": [[0.50, 0.25], [0.76, 0.36]], "a_hauberk": [[0.42, 0.62]], "a_pilgrim_robes": [[0.745, 0.775]], "a_thorned_mail": [[0.50, 0.47]], "a_saints_plate": [[0.50, 0.52], [0.50, 0.78]],
	"a_shroud": [[0.32, 0.72], [0.68, 0.72]], "t_eel_tooth": [[0.25, 0.36]], "t_candle_stub": [[0.55, 0.86]], "t_grave_moss": [[0.76, 0.62]], "t_hangmans_knot": [[0.56, 0.34]], "t_pearl_of_ysolde": [[0.48, 0.36], [0.52, 0.86]],
	"t_kings_ring": [[0.30, 0.80], [0.80, 0.80]],
	"w_long_bill": [[0.489, 0.493, -36.0, 0.72]], "w_gate_hook": [[0.32, 0.579, -38.0, 0.68], [0.432, 0.448, -38.0, 0.68]], "w_horn_bow": [[0.369, 0.62, -36.0, 0.85]],
	"w_witch_finders_bow": [[0.271, 0.699, -36.0, 0.85], [0.447, 0.541, -36.0, 0.85]], "w_chrism_jar": [[0.76, 0.66, -6.0]], "w_empty_monstrance": [[0.265, 0.565, 0.0, 0.5], [0.76, 0.565, 0.0, 0.5]]}

## One piece of a hero's gear, large, its sockets on it: a rune is hammered into the thing itself.
func _gear_piece(h: Dictionary, slot: String, x: float, any: bool) -> void:
	var it: Dictionary = h.gear[slot]
	_w(SLOT_NAMES[slot], Vector2(x, 160), 18, UiStyle.font_sc, SOFT)
	if it.is_empty():
		put("nothing", Vector2(x, 316), true, 0.9)
		_w("bare hands" if slot == "weapon" else "nothing worn", Vector2(x, 304), 20, UiStyle.font_it, Color(SOFT, 0.75))
		return
	var g: Dictionary = Run.C.gear[it.id]
	var e := SpoilsThing.extent(it.id)
	var id: String = "brigandine_open" if it.id == "a_brigandine" and CampThing.known("brigandine_open", true) else String(it.id)
	var size_ := minf(minf(276.0 / e.x, 250.0 / e.y), 1.35)
	var tall := clampf(-SpoilsThing.mid(it.id) * size_ - 14.0, 0.0, 70.0)        # what stands is seen above its foot: moved down, or it covers the word over it
	var t := put(id, Vector2(x, 322 + tall), true, size_, [5.0, -3.0, 4.0, -4.0][Run.SLOTS.find(slot)])
	var free := _open(it)
	var held := rune != ""
	if held and free == 0:
		t.tint = Color(0.78, 0.78, 0.82)               # steps back: nothing can be set there
	var name := _w(String(g.name), Vector2(x, 462), 23, UiStyle.font_sc, (GILT if free > 0 else Color(SOFT, 0.7)) if held else CREAM, HORIZONTAL_ALIGNMENT_CENTER, 306.0)
	name.clip_text = true
	_w(String(g.text).trim_suffix("."), Vector2(x, 491), 17, UiStyle.font_it, SOFT, HORIZONTAL_ALIGNMENT_CENTER, 304.0).clip_text = true
	var spots: Array = SOCKET_AT.get(it.id, [])
	for i in int(g.sockets):
		var q: Array = spots[i] if i < spots.size() else [0.35 + 0.3 * i, 0.6]
		var c := t.spot(Vector2(q[0], q[1]))
		var turn: float = q[2] if q.size() > 2 else rad_to_deg(t.rotation)
		var big: float = q[3] if q.size() > 3 else 1.0        # on a slim thing the setting is smaller
		var sock := put("socket", c, true, 0.84 * big, turn)
		if i < it.runes.size():
			put(String(it.runes[i]), c, true, 0.46 * big, turn)
		elif held:
			sock.tint = Color(1.30, 1.08, 0.74)
			_ring(sock, 0.15)
	var set_in: Array = it.runes.map(func(q): return "%s: %s" % [Run.C.runes[q].name, Run.C.runes[q].text])
	var tip := "%s\n%s%s" % [g.name, g.text, "\n" + "\n".join(set_in) if not set_in.is_empty() else ""]
	if int(g.sockets) == 0:
		tip += "\nIt has no socket."
	if held:
		var rn := rune
		var b := _press(t, "%s, %s" % [g.name, slot], func():
			UiFeel.struck(rn)
			ui._toast(Run.socket_rune(h, slot, rn))
			ui.show_forge(), tip + ("\nHammer the %s into it." % Run.C.runes[rn].name if free > 0 else ("\nIt has no open socket." if int(g.sockets) > 0 else "")), free > 0, 10.0, 300.0)
		t.set_meta("dull", free == 0)
		b.size.y = maxf(b.size.y, 516.0 - b.position.y)
	else:
		var hint := Control.new()          # nothing to press yet: only its tip
		var r := t.rect()
		hint.position = r.position
		hint.size = Vector2(r.size.x, 516.0 - r.position.y)
		hint.tooltip_text = tip + ("\n%d open socket%s." % [free, "" if free == 1 else "s"] if free > 0 and any else "")
		hint.mouse_filter = Control.MOUSE_FILTER_PASS
		ui.screen.add_child(hint)

## A warm light round what is held.
func _ring(t: CampThing, a := 0.24) -> void:
	var g := TextureRect.new()
	g.texture = load("res://assets/art/ui/shop/light.png")
	g.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	var r := t.rect().grow(60.0)
	g.position = r.position
	g.size = r.size
	g.self_modulate = Color(1.0, 0.72, 0.32, a)
	var m := CanvasItemMaterial.new()
	m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	g.material = m
	g.mouse_filter = Control.MOUSE_FILTER_IGNORE
	g.set_meta("no_flair", true)
	ui.screen.add_child(g)

# ------------------------------------------------------------------ the cards laid out
var _flat_eye: TableSet.Cam
## The eye that sees the cards of a deck: the same one, as if from three times as far with a glass three times as long. So near over the mat the outermost cards of a row lean like a fan while the cloth under them lies straight.
func _above() -> TableSet.Cam:
	if _flat_eye == null:
		_flat_eye = TableSet.Cam.new()
		_flat_eye.fl = near.fl * 3.0
		_flat_eye.hz = near.hz
		_flat_eye.th = near.th
		_flat_eye.ph = near.ph
		_flat_eye._turn()
		_flat_eye.eye = near.eye - near._f * 2.0 * (near.at(Vector2(800, 500), 0.0) - near.eye).dot(near._f)
	return _flat_eye

## Where n cards lie: as large as they go, in rows as even as can be. [[stage px], width in stage px]
static func grid(n: int, area: Rect2) -> Array:
	var best := 0.0
	var rows := 1
	for r in range(1, 6):
		var cols := ceili(float(n) / r)
		var w := minf(minf(area.size.x / cols - 16.0, (area.size.y / r - (20.0 if r < 3 else 14.0)) * UiCard.W / UiCard.H), 250.0)
		if w > best + 0.5:
			best = w
			rows = r
	var per := ceili(float(n) / rows)
	var out := []
	var h := best * UiCard.H / UiCard.W
	var gx := minf(best + 34.0, area.size.x / per)
	var gy := minf(h + 34.0, area.size.y / rows)
	for i in n:
		var row := int(i / float(per))
		var here := mini(per, n - row * per)
		out.append(Vector2(area.get_center().x + (i % per - (here - 1) / 2.0) * gx, area.get_center().y + (row - (rows - 1) / 2.0) * gy))
	return [out, best]

## Lays a hero's cards out. `ids`: what they are; `take`: called with the place in `ids` of the one pressed; `can`: which may be; `beside`: the card shown next to the one pointed at ("" none); `n`: how many of each.
func _deal(ids: Array, take: Callable, can: Callable, beside: Callable, count := {}, why := Callable()) -> void:
	var g := grid(ids.size(), area)
	var ps: Array = g[0]
	var w: float = g[1]
	var up := 1.56
	if _light.is_empty():
		_light = {"lamp": fire_at + Vector3(0, 1.0, -0.1), "color": Color(1.0, 0.88, 0.72).lerp(tone, 0.25), "power": 1.55, "reach": 2.3, "fill": 0.40}
	for i in ids.size():
		var cid: String = ids[i]
		var r := RandomNumberGenerator.new()
		r.seed = hash(cid) + i * 7
		var at: Vector2 = ps[i] + Vector2(r.randf_range(-4, 4), r.randf_range(-4, 4))
		var spot := _above().at(at, 0.016)
		var c := CardLie.new()
		for j in mini(2, int(count.get(cid, 1)) - 1):             # a pile is a pile: the others lie under it, each a little aside, and when one is struck they are still there
			var t := CardLie.new()
			above.add_child(t)
			var off := Vector2(7.0, 6.0) * (2 - j) * (1.0 if i % 2 == 0 else -1.0) if int(count[cid]) > 2 else Vector2(8.0, 7.0)
			t.lay(ui.main, "", {"cam": _above(), "at": _above().at(at + Vector2(off.x, absf(off.y)), 0.006 + 0.005 * j), "yaw": r.randf_range(-0.045, 0.045), "w": w / _above().scale_at(spot), "light": _light, "seed": hash(cid) + i + 31 * (j + 1), "wear": 0.3, "twin": c})
			cards.append(t)
		above.add_child(c)
		c.lay(ui.main, cid, {"cam": _above(), "at": spot, "yaw": r.randf_range(-0.05, 0.05), "w": w / _above().scale_at(spot), "light": _light, "seed": hash(cid) + i, "wear": 0.7, "late": 0 if DisplayServer.get_name() == "headless" else 1 + i})
		cards.append(c)
		var ok: bool = can.call(cid)
		if not ok:
			c.modulate = Color(0.52, 0.50, 0.50)
		var sz := Vector2(UiCard.W, UiCard.H) * up
		var rr := Rect2(at - sz * 0.5, sz)
		var next: String = beside.call(cid) if beside.is_valid() else ""
		var span := sz.x * (2.0 if next != "" else 1.0) + (26.0 if next != "" else 0.0)
		rr.position.y = clampf(rr.position.y, 150.0, 866.0 - sz.y)
		rr.position.x = clampf(rr.position.x, 24.0, 1576.0 - span)
		if next != "" and at.x > 800.0:                 # its other face on the side where there is room
			rr.position.x = clampf(at.x - sz.x * 0.5, 24.0 + sz.x + 26.0, 1576.0 - sz.x)
		var k := i
		var cv := ui._card(cid, at - Vector2(UiCard.W, UiCard.H) * (w / UiCard.W) * 0.5, w / UiCard.W, (func():
			c.add_to_group("fate_takes")             # struck or honed, it is no longer seen lying there (CardFate._behind)
			take.call(k)) if ok else Callable())
		cv.modulate.a = 0.0
		cv.set_meta("no_flair", true)
		cv.set_meta("keys_reach", true)
		if not ok and why.is_valid():
			cv.tooltip_text = why.call(cid)
		_lift_card(cv, c, rr, next, at.x > 800.0)
		var many := int(count.get(cid, 1))
		if many > 1:
			var tag_at := at + Vector2(w * 0.5 - 12.0, -w * UiCard.H / UiCard.W * 0.5 + 6.0)
			var tag := WrittenOn.count(ui.screen, many, tag_at, 0.95)
			var less := WrittenOn.count(ui.screen, many - 1, tag_at, 0.95)          # what it says when one of them has been struck (CardFate._behind)
			for q in less:
				if q != null:
					q.modulate.a = 0.0
			c.set_meta("tags", [tag, less if many > 2 else []])

## Pointed at, the card that lies there comes up to the eye, and beside it what it would become.
func _lift_card(cv: UiCard, c: CardLie, up: Rect2, next: String, to_left: bool) -> void:
	var other: Array = [null]
	var down := func():
		if other[0] != null and is_instance_valid(other[0]):
			other[0].queue_free()
		other[0] = null
	cv.mouse_entered.connect(func():
		if not is_instance_valid(c):
			return
		c.z_index = 6
		c.modulate = Color.WHITE
		c.raise(up, 0.13)
		for q in cards:
			if is_instance_valid(q) and q != c:
				q.create_tween().tween_property(q, "self_modulate", Color(0.6, 0.6, 0.6), 0.1)
		down.call()
		var box := Control.new()
		box.mouse_filter = Control.MOUSE_FILTER_IGNORE
		box.z_index = 60
		box.modulate.a = 0.0
		box.add_to_group("fate_takes")
		ui.screen.add_child(box)
		other[0] = box
		var sc := up.size.x / UiCard.W
		var put_card := func(cid: String, x: float):
			var m := UiCard.new()
			m.setup(ui.main, -1, -1, cid)
			m.scale = Vector2(sc, sc)
			m.position = Vector2(x, up.position.y)
			m.base_y = m.position.y
			m.modulate = Color(1.0, 0.95, 0.865)         # in the lamp's own light, as it lay
			box.add_child(m)
			RunUI._no_mouse(m)
			RunUI._no_mouse.call_deferred(m)
		put_card.call(cv.card_id, up.position.x)
		if next != "":
			var x := up.position.x - up.size.x - 26.0 if to_left else up.end.x + 26.0
			put_card.call(next, x)
			say(beside_words[1], Vector2(x + up.size.x * 0.5, up.position.y - 32.0), 20, UiStyle.font_it, GILT, HORIZONTAL_ALIGNMENT_CENTER, box)
			say(beside_words[0], Vector2(up.get_center().x, up.position.y - 32.0), 20, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER, box)
		box.create_tween().tween_property(box, "modulate:a", 1.0, 0.10).set_delay(0.07))
	cv.mouse_exited.connect(func():
		if is_instance_valid(c):
			c.z_index = 0
			if not cv.reward_cb.is_valid() or cv.has_meta("walk_skip"):
				c.modulate = Color(0.52, 0.50, 0.50)
			c.raise(Rect2(), 0.16)
		down.call())
	cv.tree_exiting.connect(down)

func _turn_to(h: Dictionary) -> void:
	sel = maxi(0, Run.living().find(h))

## Their own cloth, spread wide for the deck to lie on.
func _deck_cloth() -> void:
	clear_cloth("cloth_near")
	clear_cloth("cloth_deck")
	if table().has("cloth_deck") and sel < seats.size():
		spread(sel, true, true)
		for f in _flats:                       # the blanket under it stays in the background
			if f[0].get_parent() == blanket and f[0] != cloths.cloth_deck:
				f[0].self_modulate = Color(0.66, 0.66, 0.72)

## Hone (RunUI._pick_upgrade): every copy in the deck is laid out; one is made better.
func hone(h: Dictionary, after: Callable, cost: int, back: Callable) -> void:
	_turn_to(h)
	_step(ui._owner(h))
	take_all(true)
	_deck_cloth()
	var order := range(h.deck.size())
	order.sort_custom(func(a, b):
		var ua := ui._upgradable(String(h.deck[a]))
		var ub := ui._upgradable(String(h.deck[b]))
		if ua != ub:
			return ua
		return String(Data.CARDS[h.deck[a]].name) < String(Data.CARDS[h.deck[b]].name) if String(Data.CARDS[h.deck[a]].name) != String(Data.CARDS[h.deck[b]].name) else a < b)
	var can: int = h.deck.filter(func(c): return ui._upgradable(String(c))).size()
	_head("Hone", "Press a card to make it better; point at one to see how.  %s" % ["%d of %s's %d can be." % [can, String(h.name).get_slice(" ", 0), h.deck.size()] if cost <= 0 else "It costs %d gold; you have %d." % [cost, int(Run.r.gold)]], 40.0, "hammer_lie")
	_company_foot(Callable(), "", false)
	_deal(order.map(func(i): return String(h.deck[i])), func(k): ui._confirm_upgrade(h, order[k], after, cost, back), func(c): return ui._upgradable(c), func(c): return c + "+" if ui._upgradable(c) else "",
		{}, func(c): return "Already honed." if String(c).ends_with("+") else "This card has no better form.")
	if cost > 0:
		_link("Back", Vector2(1240, 924), after)
	else:
		_link("Leave this deck as it is", Vector2(1240, 874 if back.is_valid() else 924), after, "%s leaves their cards as they are." % h.name)
	if back.is_valid():
		_link("Back" if loose else "Back to the fire", Vector2(1240, 924), back, "" if loose else "Nothing has been honed yet: the food goes back in the pack.")
	_go(1.0)

## The card as it is and as it will be, side by side: say yes or go back (RunUI._confirm_upgrade).
func hone_sure(h: Dictionary, idx: int, after: Callable, back: Callable, cost := 0) -> void:
	var cid: String = h.deck[idx]
	CardFate.warm()
	_turn_to(h)
	_step(ui._owner(h))
	take_all(true)
	_head("Hone %s?" % Data.CARDS[cid].name, "%s's copy as it is, and as it will be. Only this copy changes." % h.name, 40.0, "hammer_lie")
	_company_foot(Callable(), "", false)
	var sc := 2.05
	var w: float = UiCard.W * sc
	var y := 168.0
	_deck_cloth()
	if _light.is_empty():
		_light = {"lamp": fire_at + Vector3(0, 1.0, -0.1), "color": Color(1.0, 0.88, 0.72).lerp(tone, 0.25), "power": 1.55, "reach": 2.3, "fill": 0.40}
	for q in [[cid, 800.0 - w - 78.0, -0.022], [cid + "+", 878.0, 0.018]]:
		var at := Vector2(float(q[1]) + w * 0.5, y + UiCard.H * sc * 0.5)
		var spot := _above().at(at, 0.016)
		var c := CardLie.new()
		above.add_child(c)
		c.lay(ui.main, q[0], {"cam": _above(), "at": spot, "yaw": q[2], "w": w / _above().scale_at(spot), "light": _light, "seed": hash(q[0]), "wear": 0.35})
		c.add_to_group("fate_takes")
		cards.append(c)
		var cv := ui._card(q[0], Vector2(q[1], y), sc)      # only to answer for its words
		cv.modulate.a = 0.0
		cv.set_meta("no_flair", true)
	var diff := changes(cid)
	if diff == "":
		diff = ui._upgrade_diff(cid).trim_prefix("Upgrade: ").trim_suffix(".")
	if diff != "" and WrittenOn.known("heading"):
		var d: Dictionary = WrittenOn.things().heading
		var at2 := Vector2(800, 752)
		WrittenOn.set_down(ui.screen, "heading", at2, 0.52)
		var q2 := WrittenOn.shared(ui.screen)
		WrittenOn.lay(q2[0], q2[1], WrittenOn.net(d.face, near, at2 - Vector2(d.at[0], d.at[1]), Vector2(d.at[0], d.at[1]), 0.52), [[diff, 31, Color("84190f")]], 1.0)
	var go := ui._btn("Hone it" if cost <= 0 else "Hone it for %d gold" % cost, Vector2(641 if cost <= 0 else 601, 826), Vector2(318 if cost <= 0 else 398, 56), func():
		if cost > 0:
			if Run.r.gold < cost:
				ui._no_gold()
				return
			Run.r.gold -= cost         # paid only when it is confirmed
		if idx < h.deck.size() and String(h.deck[idx]) == cid:
			h.deck[idx] = cid + "+"
			Telemetry.upgrade(h, cid)
			UiFeel.honed(cid + "+", Rect2(Vector2(878.0, y), Vector2(UiCard.W, UiCard.H) * sc), Vector2(-1, -1), Rect2(Vector2(800.0 - w - 78.0, y), Vector2(UiCard.W, UiCard.H) * sc))
		Run.save()
		after.call())
	WrittenOn.red(go, Vector2(800, 868), ui.screen)
	_link("Another card", Vector2(1310, 924), func(): ui._pick_upgrade(h, after, cost, back))
	_go(1.0)

## What the better card says otherwise, in a few words: "Block 6 becomes 8", and the sentences it has more.
static func changes(cid: String) -> String:
	var a: Dictionary = Data.CARDS[cid]
	var b: Dictionary = Data.CARDS[cid + "+"]
	var tag := RegEx.create_from_string("\\[[^\\]]*\\]|[{}*_]")
	var out := []
	if int(a.cost) != int(b.cost):
		out.append("costs %s instead of %s" % ["X" if int(b.cost) < 0 else str(b.cost), "X" if int(a.cost) < 0 else str(a.cost)])
	var num := RegEx.create_from_string("[0-9]+")
	var sa := Array(tag.sub(String(a.text), "", true).split(". ", false)).map(func(s): return String(s).strip_edges().trim_suffix("."))
	var sb := Array(tag.sub(String(b.text), "", true).split(". ", false)).map(func(s): return String(s).strip_edges().trim_suffix("."))
	for s in sb:
		if sa.has(s):
			continue
		var twin := ""
		for t in sa:
			if num.sub(t, "#", true) == num.sub(s, "#", true):
				twin = t
		if twin == "":
			out.append("now: " + s)
			continue
		var wa := twin.split(" ", false)
		var wb := String(s).split(" ", false)
		for i in wb.size():
			if wa[i] != wb[i]:
				var noun := wb[i + 1].trim_suffix(",") if i + 1 < wb.size() and wb[i + 1].trim_suffix(",").length() > 2 else (wb[i - 1] if i > 0 else "")
				out.append("%s %s becomes %s" % [noun, wa[i].trim_suffix(","), wb[i].trim_suffix(",")])
	for s in sa:
		if not sb.has(s) and not sb.any(func(t): return num.sub(t, "#", true) == num.sub(s, "#", true)) and not out.any(func(o): return String(o).begins_with("now: ")):
			out.append("no longer: " + String(s))
	var said := ", ".join(out)
	return said if said.length() <= 92 else ", ".join(out.slice(0, 1)) if String(out[0]).length() <= 92 else ""

## Mend the Kit (RunUI._strike_pick): one of each card; the one pressed goes into the fire.
func strike(h: Dictionary, title: String, sub: String, picked: Callable, pass_label: String, pass_cb: Callable) -> void:
	_turn_to(h)
	_step(ui._owner(h))
	take_all(true)
	_deck_cloth()
	var c := _copies(h)
	_head(title, "Press the card that %s is to lose.  %d cards in the deck." % [String(h.name).get_slice(" ", 0), h.deck.size()], 40.0, "knife_lie")
	_company_foot(Callable(), "", false)
	var ids: Array = c[0]
	_deal(ids, func(k):
		var cc: String = ids[k]
		UiFeel.burn(cc)
		h.deck.erase(cc)
		Run.save()
		ui._toast("%s is struck from %s's deck." % [Data.CARDS[cc].name, h.name])
		picked.call(cc), func(_c): return true, Callable(), c[1])
	_link("Leave this deck as it is" if pass_label == "Pass" else pass_label, Vector2(1240, 924), pass_cb)
	_go(1.0)

## A new card takes the place of a Basic one (RunUI._basic_pick): the Basics lie there; pointed at, each shows beside it the card that would take its place.
func make_room(h: Dictionary, incoming: String, picked: Callable, back: Callable) -> void:
	_turn_to(h)
	_step(ui._owner(h))
	take_all(true)
	_deck_cloth()
	_head("Make Room", "%s takes the place of one Basic card. %s's deck stays at %d." % [Data.CARDS[incoming].name, h.name, h.deck.size()], 40.0)
	_company_foot(Callable(), "", false)
	beside_words = ["this one goes", "this one comes"]
	var ids: Array = Run.basics(h)
	var n := {}
	for cid in ids:
		n[cid] = h.deck.count(cid)
	# the one that comes lies at the right, whole, with a slip under it; the Basics that may go lie at the left
	area = Rect2(150, CARD_TOP, 820, CARD_FOOT - CARD_TOP - 56.0)
	_deal(ids, func(k):
		UiFeel.burn(ids[k])
		picked.call(ids[k]), func(_c): return true, func(_c): return incoming, n)
	area = AREA
	if WrittenOn.known("note"):
		var at := Vector2(1262, 500)
		var spot := _above().at(at, 0.016)
		var c := CardLie.new()
		above.add_child(c)
		c.lay(ui.main, incoming, {"cam": _above(), "at": spot, "yaw": -0.035, "w": 262.0 / _above().scale_at(spot), "light": _light, "seed": hash(incoming), "wear": 0.4})
		cards.append(c)
		var cv := ui._card(incoming, at - Vector2(UiCard.W, UiCard.H) * (262.0 / UiCard.W) * 0.5, 262.0 / UiCard.W)      # only to be read
		cv.modulate.a = 0.0
		cv.set_meta("no_flair", true)
		var up := Vector2(UiCard.W, UiCard.H) * 1.9
		_lift_card(cv, c, Rect2(at - up * 0.5, up), "", true)
		_slip("comes into the deck", Vector2(1262, 738))
		_slip("press the one that goes" if ids.size() > 1 else "press it: this one goes", Vector2(560, 738), 0.96, 27, Color("84190f"))      # the one thing to press here, and it says so
	_link("Back to the cards", Vector2(1240, 924), back)
	_go(1.0)

func _copies(h: Dictionary) -> Array:
	var ids := []
	var n := {}
	for cid in h.deck:
		if not ids.has(cid):
			ids.append(cid)
		n[cid] = int(n.get(cid, 0)) + 1
	ids.sort_custom(func(x, y): return String(Data.CARDS[x].name) < String(Data.CARDS[y].name) if String(Data.CARDS[x].name) != String(Data.CARDS[y].name) else x < y)
	return [ids, n]

## Strike a card for gold (RunUI._pick_removal), out of whose deck you like.
func cull(cost: int, back: Callable, who_i: int) -> void:
	var hs := Run.living()
	if who_i >= 0:
		sel = who_i
	sel = clampi(sel, 0, hs.size() - 1)
	var h: Dictionary = hs[sel]
	_step(1)
	take_all(true)
	_deck_cloth()
	var gold := int(Run.r.gold)
	_head("Strike a Card", "Press a card of %s's deck to strike it, for %d gold.  %s" % [h.name, cost, "You have %d." % gold if gold >= cost else "You have only %d." % gold], 40.0, "knife_lie")
	_company_foot(func(i): ui._pick_removal(cost, back, i), "Their deck", false)
	var c := _copies(h)
	var ids: Array = c[0]
	_deal(ids, func(k):
		var cc: String = ids[k]
		if Run.r.gold >= cost:
			UiFeel.burn(cc)
		else:
			UiFeel.refused()
		ui._toast(Run.remove_card(h, cc, cost))
		back.call(), func(_c): return true, Callable(), c[1])
	_to_fire(back)
	_go(1.0)
