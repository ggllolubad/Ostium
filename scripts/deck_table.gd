class_name DeckTable
extends Control
## A hero's whole deck in a fight (Cole, 2026-12-29; on the table since 2026-12-31): its cards lie on that hero's own cloth, one of each with how many there
## are, and beside the cloth the company's decks, the others tied shut: press one to turn to it. The same table as the starting decks (SettingOut.setup_packs).
## It is in name order and never says which cards are left to draw.

var host: Node
var hero := -1
var on_close: Callable
var leaf := 0
var leaves := 1

const LEAF := 18                   # cards on the cloth at once: more than these lie under them, and the deck is turned like a book

static func open(h: Node, id: int, close_: Callable, at_leaf := 0) -> DeckTable:
	var d := DeckTable.new()
	d.host = h
	d.hero = id
	d.on_close = close_
	d.leaf = at_leaf
	d.z_index = 60
	h.add_child(d)
	return d

func _ready() -> void:
	UiStyle.load_fonts()
	size = Stage.SIZE
	mouse_filter = Control.MOUSE_FILTER_STOP
	var dark := ColorRect.new()
	dark.color = Color("0d0a08")
	dark.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(dark)
	Stage.bleed(dark, Stage.ALL)
	host._ensure_run_ui()
	var h: Dictionary = Combat.find(host.s, hero)
	var s := SettingOut.new().setup_packs(host.run_ui)
	s.name = "Table"
	add_child(s)
	var dye := Color(String(Data.HEROES[h.key].get("color", "808080")))
	s.dyed_ground(dye)
	s.begin_words()
	var all: Array = host.s.heroes
	for i in mini(all.size(), 4):
		var o: Dictionary = all[i]
		var on: bool = int(o.id) == hero
		s.piece("pack_%d" % i, "open" if on else "tied", Color(String(Data.HEROES[o.key].get("color", "808080"))))
		var r := SettingOut.join(s.spot("pack_%d" % i, "tied"), s.spot("note_%d" % i, "tied"), 2.0)
		if on:
			s.shine(r, 0.34)
		var nm := String(o.name).get_slice(" ", 0)
		s.write("note_%d" % i, [[nm, 24, SettingOut.REDINK if on else SettingOut.INK]], 1.0)
		if on:
			continue
		var b := Button.new()
		b.text = nm
		b.tooltip_text = "%s's deck." % o.name
		b.set_meta("hero", int(o.id))
		b.pressed.connect(func(): Sfx.play("ui.press"); host.turn_deck(int(o.id)))
		s.hits.add_child(b)
		s.hand(b, r)
	var rows := FightSheets.deck_of(h)
	var order := []
	var count := {}
	var out := {}
	var n := 0
	var gone := 0
	for q in rows:
		order.append(q.id)
		count[q.id] = int(q.n)
		out[q.id] = int(q.out)
		n += int(q.n)
		gone += int(q.out)
	s.write("sheet", [["%s's deck" % h.name, 30, SettingOut.REDINK], ["%d cards, in the order of their names.%s" % [n, " %d exhausted: out of this fight, and back after it." % gone if gone > 0 else ""], 20, SettingOut.INK, true]], 1.0)
	leaves = maxi(1, ceili(order.size() / float(LEAF)))
	leaf = clampi(leaf, 0, leaves - 1)
	s.cards(order.slice(leaf * LEAF, (leaf + 1) * LEAF), count, out, leaves > 1)
	s.end_words()
	if leaves > 1:
		var l := UiStyle.label("leaf %d of %d" % [leaf + 1, leaves], 24, UiStyle.font_it, SettingOut.CREAM)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		l.mouse_filter = Control.MOUSE_FILTER_IGNORE
		l.size = Vector2(200, 34)
		l.position = Vector2(860, 880)
		add_child(l)
		if leaf > 0:
			_turner("the cards before", -1)
		if leaf < leaves - 1:
			_turner("the cards after", 1)
	var b2 := Button.new()
	b2.text = "Put them away"
	b2.add_theme_font_size_override("font_size", 24)
	b2.add_theme_font_override("font", UiStyle.font_it)
	b2.tooltip_text = "Esc or %s. A click on the bare table does it too." % Keys.name_of("deck")
	add_child(b2)
	Ink.link(b2, true, true)
	b2.position = Vector2(96, 934)
	b2.pressed.connect(close)
	UiFlair.appear(self)
	Sfx.play("ui.open")

func _turner(t: String, d: int) -> void:
	var b := Button.new()
	b.text = t
	b.add_theme_font_size_override("font_size", 24)
	b.add_theme_font_override("font", UiStyle.font_it)
	b.tooltip_text = "The wheel and the arrow keys turn them too."
	b.set_meta("leaf", d)
	add_child(b)
	Ink.link(b, true, true, d > 0)
	b.position = Vector2(1130 if d > 0 else 560, 878)
	b.pressed.connect(func(): turn(d))

## The next of a long deck's leaves, or the one before. The sheet is laid again in its place.
func turn(d: int) -> void:
	if leaf + d >= 0 and leaf + d < leaves:
		Sfx.play("ui.press")
		host.turn_deck(hero, leaf + d)

func close() -> void:
	if on_close.is_valid():
		on_close.call()

func _gui_input(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.pressed and ev.button_index in [MOUSE_BUTTON_WHEEL_DOWN, MOUSE_BUTTON_WHEEL_UP]:
		turn(1 if ev.button_index == MOUSE_BUTTON_WHEEL_DOWN else -1)
		accept_event()
	elif ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT and not Rect2(360, 100, 1200, 760).has_point(ev.position) and not (leaves > 1 and Rect2(540, 860, 860, 70).has_point(ev.position)):
		close()

func _unhandled_key_input(ev: InputEvent) -> void:
	if ev is InputEventKey and ev.pressed and ev.keycode in [KEY_RIGHT, KEY_PAGEDOWN, KEY_LEFT, KEY_PAGEUP]:
		turn(1 if ev.keycode in [KEY_RIGHT, KEY_PAGEDOWN] else -1)
	if ev is InputEventKey and ev.pressed and ev.keycode != KEY_ESCAPE and not Keys.pressed(ev, "deck"):
		get_viewport().set_input_as_handled()        # no key reaches the fight under it
