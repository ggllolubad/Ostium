class_name HostRules
extends Control
## The host's rules for a co-op gate (Cole, 2026-12-26): who comes in and what guests may do. Opened from "Play together"
## before the gate opens, and from the signboard in the garth while it stands open; there every change holds at once,
## and the players are listed so that one can be sent home. What each rule does is in scripts/coop.gd (RULES).

# what the board says; the bolt to the right is a yes
const LINES := [
	["spend", "Guests spend the abbey's Ostia", "Hiring, buying and upgrades in the abbey"],
	["part", "Guests dismiss heroes and sell gear", "What cannot be undone"],
	["gold", "Guests spend gold at the merchant", "During a descent"],
	["known_in", "Companions walk straight in", "Without your being asked"],
	["late", "Newcomers join mid-descent", "At the next crossroads"],
]
const ROW := 82.0
const DOWN := 44.0                # the board hangs this much lower than it was first drawn

var coop: Coop
var rules := {}
var done := Callable()            # told whether the gate is open to all, when the sheet closes
var board: CoopHang
var sheet: Control                # what is written and fixed on the board
var _shut := false

static func open(host: Control, co: Coop, open_to_all: bool, on_done := Callable()) -> HostRules:
	for c in host.get_children():      # once is enough
		if c is HostRules and not c.is_queued_for_deletion():
			return c
	var h := HostRules.new()
	h.coop = co
	h.done = on_done
	h.rules = co.rules.duplicate() if co.is_host and co.session() else Coop.rules_for(open_to_all)
	h.z_index = 97
	host.add_child(h)
	h._build()
	return h

func _build() -> void:
	size = Stage.SIZE
	mouse_filter = Control.MOUSE_FILTER_STOP
	CoopWood.pic(self, "rules_wall")
	Stage.shore(self, Rect2(-400, -100, 2400, 1200))
	for w in [["rules_lamp0", 330.0], ["rules_lamp1", 1270.0]]:
		CoopWood.pic(CoopHang.at(self, Vector2(w[1], 98), 0.9, true), w[0])
	board = CoopHang.at(self, Vector2(800, 40), 0.22)      # a great board: it hardly moves
	CoopWood.pic(board, "rules_board")
	sheet = Control.new()
	sheet.mouse_filter = Control.MOUSE_FILTER_IGNORE
	board.add_child(sheet)
	var done_at := CoopWood.at("b_done")
	CoopWood.button(CoopHang.at(self, Vector2(1288, 553), 0.9, true), "b_done", "Done", 32, _close, Vector2.ZERO, "gilt", "", Rect2(done_at.position.x, 622, done_at.size.x, 62))
	_draw_sheet()
	if coop.session():
		coop.roster_changed.connect(_draw_sheet)
	_aside(1.0, 0.0)

func _draw_sheet() -> void:
	for c in sheet.get_children():
		c.queue_free()
	var live := coop.is_host and coop.session()
	var by_address := live and not coop.online or not EpicLink.available()
	CoopWood.word(sheet, "House Rules", Rect2(420, 72 + DOWN, 760, 64), 46, "cream", HORIZONTAL_ALIGNMENT_CENTER, UiStyle.font_bl)
	var y := 146.0 + DOWN
	_line(y, "Players, you included", "The abbey holds four at most")
	for i in 3:
		var on: bool = int(rules.places) == i + 2
		var b := CoopWood.button(sheet, "tile1" if on else "tile0", str(i + 2), 28, func(): _set_rule("places", i + 2), Vector2(72.0 * (i - (2 if on else 1)), 0), "cream" if on else "dim",
			"", Rect2(934 + i * 72, y + 3, 58, 48))
		if live and i + 2 < coop.players.size():      # nobody is turned out by it
			b.disabled = true
			b.get_meta("label").modulate.a = 0.35
			(sheet.get_child(b.get_index() - 2) as Control).modulate = Color(0.55, 0.55, 0.55)
	y += 80.0
	_line(y, "Your gate", "Who can find it")
	_bolt(y, 0, "Private", "Open to all", bool(rules.open), by_address, func(v): _gate(v),
		"This gate stands open by address: whoever has the address walks in." if by_address else "Private: only who knows your name tag finds you, and you let each one in. Open to all: it stands in everyone's list.")
	y += ROW
	for i in LINES.size():
		var l: Array = LINES[i]
		var k: String = l[0]
		var idle: bool = k == "known_in" and (bool(rules.open) or by_address)   # nobody knocks at an open gate, nor at one by address
		_line(y, l[1], l[2], idle)
		_bolt(y, i + 1, "No", "Yes", bool(rules[k]) or idle, idle, func(v): _set_rule(k, v), "Nobody has to be asked at this gate." if idle else "")
		y += ROW
	if live:
		var i := 0
		for p in coop.players:
			var sl := int(p.slot)
			if sl == 1:
				continue
			var by := Vector2(255.0 * (i - 1), 0)
			var on := CoopHang.at(sheet, Vector2(793 + by.x, 731 + DOWN), 0.7)      # its hooks go with the board already
			CoopWood.pic(on, "guest", by)
			CoopWood.word(on, String(p.name), Rect2(695 + by.x, 770 + DOWN, 212, 38), 25, "cream", HORIZONTAL_ALIGNMENT_LEFT)
			CoopWood.word(on, String(coop.places.get(sl, "the garth")), Rect2(695 + by.x, 812 + DOWN, 104, 32), 19, "it", HORIZONTAL_ALIGNMENT_LEFT)
			CoopWood.button(on, "home", "Send home", 19, func(b: Button):
				if CoopWood.sure(b, "Sure?"):
					coop.send_home(sl), by, "gilt", "Their heroes pass to you. They cannot come back while this gate stands open.")
			i += 1

func _line(y: float, what: String, more: String, idle := false) -> void:
	CoopWood.word(sheet, what, Rect2(464, y, 400, 34), 25, "dim" if idle else "cream", HORIZONTAL_ALIGNMENT_LEFT)
	CoopWood.word(sheet, more, Rect2(464, y + 32, 400, 26), 18, "dim" if idle else "it", HORIZONTAL_ALIGNMENT_LEFT, UiStyle.font_it)

## A bolt between two words, shot to the one that holds; pressing the row's right side shoots it over.
func _bolt(y: float, row: int, no: String, yes: String, on: bool, fast: bool, cb: Callable, tip := "") -> void:
	var t := CoopWood.pic(sheet, "bolt1" if on else "bolt0", Vector2(0, ROW * (row - (1 if on else 2))))
	var a := CoopWood.word(sheet, no, Rect2(820, y + 12, 84, 36), 22, "dim" if on or fast else "cream", HORIZONTAL_ALIGNMENT_RIGHT)
	var b := CoopWood.word(sheet, yes, Rect2(1054, y + 12, 86, 36), 22, "cream" if on and not fast else "dim", HORIZONTAL_ALIGNMENT_LEFT)
	if fast:
		t.modulate = Color(0.75, 0.75, 0.75)
	var p := CoopWood.press(sheet, Rect2(830, y + 4, 330, 54), func():
		Sfx.play("ui.toggle")
		cb.call(not on), [t, a, b], tip)
	p.disabled = fast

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
	if _shut:
		return
	_shut = true
	if done.is_valid():
		done.call(bool(rules.open))
	_aside(0.0, 1.0)

## We look aside to this stretch of the wall, and back: from the gate the wall goes by, from the yard it comes before us.
func _aside(from: float, to: float) -> void:
	var gate := get_parent() as CoopGate
	var far := 2400.0 if gate != null else -2400.0
	var go := func(k: float):
		position.x = far * k
		if gate != null:
			gate.aside(k)
	go.call(from)
	if UiStyle.reduced_motion() or DisplayServer.get_name() == "headless":
		go.call(to)
		if to > 0.0:
			queue_free()
		return
	var tw := create_tween()
	tw.tween_method(go, from, to, 0.62).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	tw.tween_callback(func():
		if to > 0.0:
			queue_free()
		else:
			CoopHang.stir(self, 0.05))

func _unhandled_key_input(ev: InputEvent) -> void:
	if ev is InputEventKey and ev.pressed and ev.keycode == KEY_ESCAPE:
		_close()
		get_viewport().set_input_as_handled()
