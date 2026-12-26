class_name HostRules
extends Control
## The host's rules for a co-op gate (Cole, 2026-12-26): who comes in and what guests may do. Opened from "Play together"
## before the gate opens, and from the signboard in the garth while it stands open; there every change holds at once,
## and the players are listed so that one can be sent home. What each rule does is in scripts/coop.gd (RULES).

const LINES := [
	["spend", "Guests spend the abbey's Ostia", "Off: only you buy, hire and upgrade in the abbey's rooms."],
	["part", "Guests dismiss heroes and sell gear", "Off: guests can still order the company and set the heroes' gear and courses."],
	["gold", "Guests spend gold at the merchant", "Off: only you buy from the wandering merchant during a descent."],
	["known_in", "Companions walk straight in", "Off: you are asked each time someone knocks, whoever it is."],
	["late", "Newcomers join mid-descent", "Off: they wait until the company is home. A player who dropped out can always come back."],
]

var coop: Coop
var rules := {}
var done := Callable()            # told whether the gate is open to all, when the sheet closes
var sheet: Panel
var rows: Array = []

static func open(host: Control, co: Coop, open_to_all: bool, on_done := Callable()) -> HostRules:
	var h := HostRules.new()
	h.coop = co
	h.done = on_done
	h.rules = co.rules.duplicate() if co.is_host and co.session() else Coop.rules_for(open_to_all)
	h.z_index = 97
	host.add_child(h)
	h._build()
	return h

## The rules in a few words, for the sheet they are opened from.
static func in_short(r: Dictionary) -> String:
	var o := ["Up to %d players." % int(r.places)]
	o.append("Guests share your Ostia." if r.spend else "Only you spend Ostia.")
	o.append("Companions walk straight in." if r.known_in and not r.open else ("" if r.open else "You let each one in."))
	o.append("Newcomers join mid-descent." if r.late else "Newcomers join between descents.")
	return " ".join(o.filter(func(t): return t != ""))

func _build() -> void:
	size = Vector2(1600, 1000)
	mouse_filter = Control.MOUSE_FILTER_STOP
	var dim := ColorRect.new()
	dim.color = Color(0.05, 0.03, 0.02, 0.5)
	dim.size = size
	Stage.bleed(dim)
	add_child(dim)
	sheet = Panel.new()
	sheet.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14))
	add_child(sheet)
	_draw_sheet()
	if coop.session():
		coop.roster_changed.connect(_draw_sheet)

func _draw_sheet() -> void:
	for c in sheet.get_children():
		c.queue_free()
	var live := coop.is_host and coop.session()
	var guests: Array = coop.players.filter(func(p): return int(p.slot) != 1) if live else []
	var y := 28.0
	_lbl("House Rules", Vector2(0, y), Vector2(760, 56), 42, UiStyle.font_bl, UiStyle.RED_D, true)
	y += 66
	if not live or coop.online:
		_lbl("Your gate", Vector2(60, y + 6), Vector2(300, 32), 22, UiStyle.font_sc, UiStyle.INK)
		_pick(Vector2(420, y), ["Private", "Open to all"], 1 if rules.open else 0, func(i): _gate(i == 1))
		y += 58
	_lbl("Players, you included", Vector2(60, y + 6), Vector2(340, 32), 22, UiStyle.font_sc, UiStyle.INK)
	_pick(Vector2(420, y), ["2", "3", "4"], int(rules.places) - 2, func(i): _set_rule("places", i + 2))
	y += 58
	for l in LINES:
		if l[0] == "known_in" and (rules.open or (live and not coop.online)):
			continue   # nobody knocks at an open gate, nor at one by address
		var k: String = l[0]
		_lbl(l[1], Vector2(60, y), Vector2(400, 28), 21, UiStyle.font_sc, UiStyle.INK)
		_lbl(l[2], Vector2(60, y + 27), Vector2(480, 24), 15, UiStyle.font_it, UiStyle.BROWN)
		_pick(Vector2(560, y + 4), ["No", "Yes"], 1 if rules[k] else 0, func(i): _set_rule(k, i == 1), 70.0)
		y += 62
	if not guests.is_empty():
		_rule(Vector2(60, y + 4), 640)
		y += 14
		for p in guests:
			var sl := int(p.slot)
			_lbl(String(p.name), Vector2(60, y + 6), Vector2(400, 32), 22, UiStyle.font_sc, UiStyle.INK)
			_btn("Send home", Vector2(560, y), Vector2(140, 40), func(): coop.send_home(sl)).tooltip_text = "Their heroes pass to you. They cannot come back while this gate stands open."
			y += 48
	_btn("Done", Vector2(290, y + 12), Vector2(180, 48), _close)
	y += 88
	sheet.size = Vector2(760, y)
	sheet.position = Vector2(420, roundf((1000.0 - y) / 2.0))

func _gate(open: bool) -> void:
	if bool(rules.open) == open:
		return
	rules = Coop.rules_for(open)
	_changed()

func _set_rule(k: String, v) -> void:
	rules[k] = v
	_changed()

func _changed() -> void:
	if coop.is_host and coop.session():
		coop.set_rules(rules)
	else:
		Coop.keep_rules(rules)
	_draw_sheet()

func _close() -> void:
	if done.is_valid():
		done.call(bool(rules.open))
	queue_free()

func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventKey and ev.pressed and ev.keycode == KEY_ESCAPE:
		_close()
		get_viewport().set_input_as_handled()

## A few choices side by side; the one that holds is the pressed one.
func _pick(pos: Vector2, names: Array, at: int, cb: Callable, w := 0.0) -> void:
	if w == 0.0:
		w = 280.0 / names.size()
	for i in names.size():
		var b := _btn(names[i], pos + Vector2(i * w, 0), Vector2(w - 6, 42), cb.bind(i))
		b.disabled = i == at
		if i == at:
			b.add_theme_stylebox_override("disabled", UiStyle.tex_box("slip_sel", 10, Vector2(8, 4)))
			b.add_theme_color_override("font_disabled_color", UiStyle.RED_D)

func _btn(tx: String, pos: Vector2, sz: Vector2, cb: Callable) -> Button:
	var b := Button.new()
	b.text = tx
	b.position = pos
	b.size = sz
	b.focus_mode = Control.FOCUS_NONE
	b.add_theme_font_size_override("font_size", 19)
	b.pressed.connect(cb)
	sheet.add_child(b)
	return b

func _lbl(tx: String, pos: Vector2, sz: Vector2, fs: int, font: FontFile, col: Color, center := false) -> void:
	var l := UiStyle.label(tx, fs, font, col)
	l.position = pos
	l.size = sz
	if center:
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	sheet.add_child(l)

func _rule(pos: Vector2, w: float) -> void:
	var r := ColorRect.new()
	r.color = Color(0.17, 0.11, 0.07, 0.35)
	r.position = pos
	r.size = Vector2(w, 1)
	sheet.add_child(r)
