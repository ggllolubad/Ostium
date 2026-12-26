class_name CoopGate
extends Control
## "Play together" on the title (Cole, 2026-12-02: no lobby apart from the world; 2026-12-26: by name, with lists). One
## sheet. Left: your companions (everyone you have played with, whose gate stands open now) and the open abbeys anyone
## may walk into, a line each with Knock; under them the field for a name tag that is not in the list. Right: your own
## name and tag, and your own gate, private or open to anyone. "By address" at the foot changes to the old way, which a
## copy without Epic's plugin has alone. Everything after that (giving heroes to players, choosing the descent) happens
## in the abbey itself.

var main: Node
var coop: Coop
var sheet: Panel
var name_e: LineEdit
var to_e: LineEdit                # a companion's name tag, or their address
var by_name := true
var open_to_all := false
var tag_l: Label
var copy_b: Button
var private_b: Button
var public_b: Button
var gate_l: Label
var rules_l: Label
var list: VBoxContainer
var look_b: Button
var mine: Array = []              # what changes with by_name: built again by _ways()
var status_l: Label
var knock_b: Button
var open_b: Button
var _asking := false              # an attempt by name is under way: its end is told by the call itself
var _found := {}                  # what the last look at Epic's lists brought (EpicLink.browse)
var _looking := false

const LX := 60.0                  # the two columns
const LW := 560.0
const RX := 680.0
const RW := 340.0

static func open(m: Node) -> CoopGate:
	var g := CoopGate.new()
	g.main = m
	g.coop = m.coop
	g.z_index = 95
	m.add_child(g)
	g._build()
	return g

func _build() -> void:
	size = Vector2(1600, 1000)
	mouse_filter = Control.MOUSE_FILTER_STOP
	var dim := ColorRect.new()
	dim.color = Color(0.05, 0.03, 0.02, 0.62)
	dim.size = size
	Stage.bleed(dim)
	add_child(dim)
	sheet = Panel.new()
	sheet.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14))
	sheet.position = Vector2(260, 100)
	sheet.size = Vector2(1080, 800)
	add_child(sheet)
	_lbl("Play Together", Vector2(0, 28), Vector2(1080, 60), 46, UiStyle.font_bl, UiStyle.RED_D, true)
	_lbl("One company, up to four players. The abbey is the host's; companions walk in through its gate.", Vector2(60, 92), Vector2(960, 26), 17, UiStyle.font_it, UiStyle.BROWN, true)
	_rule(Vector2(60, 130), 960)
	var v := ColorRect.new()
	v.color = Color(0.17, 0.11, 0.07, 0.35)
	v.position = Vector2(650, 152)
	v.size = Vector2(1, 540)
	sheet.add_child(v)
	# right: your own name and gate
	_lbl("Your name", Vector2(RX, 150), Vector2(RW, 30), 24, UiStyle.font_sc, UiStyle.RED_D, true)
	name_e = _field(Vector2(RX + 20, 186), Vector2(RW - 40, 44), "Brother or Sister...", String(UiStyle.settings.get("coop_name", "")))
	name_e.max_length = 18
	name_e.text_changed.connect(func(_t): _show_tag())
	open_b = _button("Open the gate", Vector2(RX + 20, 620), Vector2(RW - 40, 58), _open_gate)
	UiStyle.red_button(open_b)
	knock_b = _button("Knock", Vector2(LX + LW - 130, 634), Vector2(130, 44), _knock)
	status_l = _lbl("", Vector2(60, 700), Vector2(960, 28), 18, UiStyle.font_it, UiStyle.RED_D, true)
	_button("Close", Vector2(440, 736), Vector2(200, 46), _close)
	coop.status.connect(_on_status)
	by_name = EpicLink.available()
	open_to_all = bool(UiStyle.settings.get("coop_open", false))
	_ways()

## The parts that differ between a name tag and an address.
func _ways() -> void:
	for n in mine:
		if is_instance_valid(n):
			n.queue_free()
	var before := sheet.get_child_count()
	tag_l = null
	list = null
	if by_name:
		tag_l = _lbl("", Vector2(RX, 244), Vector2(RW, 38), 28, UiStyle.font_sc, UiStyle.INK, true)
		copy_b = _button("Copy your name tag", Vector2(RX + 70, 286), Vector2(RW - 140, 34), _copy_tag)
		copy_b.add_theme_font_size_override("font_size", 16)
		_rule(Vector2(RX, 340), RW)
		_lbl("Your abbey", Vector2(RX, 352), Vector2(RW, 32), 24, UiStyle.font_sc, UiStyle.RED_D, true)
		private_b = _button("Private", Vector2(RX + 20, 394), Vector2(145, 44), func(): _choose(false))
		public_b = _button("Open to all", Vector2(RX + 175, 394), Vector2(145, 44), func(): _choose(true))
		gate_l = _lbl("", Vector2(RX + 10, 442), Vector2(RW - 20, 50), 17, UiStyle.font_it, UiStyle.BROWN, true)
		rules_l = _lbl("", Vector2(RX, 496), Vector2(RW, 64), 16, UiStyle.font_it, UiStyle.BROWN, true)
		var hr := _button("House rules", Vector2(RX + 70, 566), Vector2(RW - 140, 38), func(): HostRules.open(self, coop, open_to_all, _choose))
		hr.add_theme_font_size_override("font_size", 17)
		_choose(open_to_all)
		_lbl("Find a gate", Vector2(LX, 150), Vector2(LW - 130, 30), 24, UiStyle.font_sc, UiStyle.RED_D)
		look_b = _button("Look again", Vector2(LX + LW - 130, 148), Vector2(130, 36), _look)
		look_b.add_theme_font_size_override("font_size", 16)
		var sc := ScrollContainer.new()
		sc.position = Vector2(LX, 192)
		sc.size = Vector2(LW, 420)
		sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
		sheet.add_child(sc)
		list = VBoxContainer.new()
		list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		list.add_theme_constant_override("separation", 4)
		sc.add_child(list)
		to_e = _field(Vector2(LX, 634), Vector2(LW - 142, 44), "A name tag, e.g. Nell#0412", String(UiStyle.settings.get("coop_friend", "")))
		_list()
		_look()
	else:
		_lbl("Your companions come into your garth. Give each one a hero at the company cross, then lead the company through the church's doors. Your Ostia are the company's purse.", Vector2(RX + 10, 352), Vector2(RW - 20, 180), 17, UiStyle.font_it, UiStyle.BROWN, true)
		_lbl("Visit a companion's abbey", Vector2(LX, 150), Vector2(LW, 30), 24, UiStyle.font_sc, UiStyle.RED_D)
		_lbl("Write their address below. They see it on the signboard in their garth once the gate is open.\n\nPort %d. On one network, the address is enough. Over the internet, share a VPN such as Tailscale, or forward the port on the host's router." % Coop.PORT,
			Vector2(LX, 196), Vector2(LW, 200), 18, UiStyle.font_it, UiStyle.BROWN)
		to_e = _field(Vector2(LX, 634), Vector2(LW - 142, 44), "e.g. 192.168.1.20", String(UiStyle.settings.get("coop_ip", "")))
	to_e.text_submitted.connect(func(_t): _knock())
	if EpicLink.available():
		var other := _button("By address instead" if by_name else "By name instead", Vector2(820, 740), Vector2(200, 38), _other_way)
		other.add_theme_font_size_override("font_size", 16)
	mine = sheet.get_children().slice(before)
	_show_tag()

func _other_way() -> void:
	if knock_b.disabled:
		return   # an attempt is under way
	_remember()
	by_name = not by_name
	status_l.text = ""
	_ways()

## Private, or open to all: the choice made is the pressed one, and the line under it says what it means.
func _choose(all: bool) -> void:
	open_to_all = all
	if rules_l != null and is_instance_valid(rules_l):
		rules_l.text = HostRules.in_short(Coop.rules_for(all))
	for b in [private_b, public_b]:
		b.disabled = false
	(public_b if all else private_b).disabled = true
	gate_l.text = "Anyone finds your abbey in the list and walks in." if all \
		else "Only who knows your name tag finds you, and you let each one in."

# ------------------------------------------------------------------ the lists
func _look() -> void:
	if _looking or not by_name:
		return
	_looking = true
	look_b.disabled = true
	if _found.is_empty():
		_list()
	var err := await coop.link.sign_in(Coop.clean_name(name_e.text))
	var f := {}
	if err == "":
		f = await coop.link.browse(Coop.companions().map(func(c): return c.tag))
		err = f.err
	_looking = false
	if is_queued_for_deletion() or not by_name or list == null:
		return
	look_b.disabled = false
	if err != "":
		status_l.text = err
	else:
		_found = f
	_show_tag()
	_list()

func _list() -> void:
	for c in list.get_children():
		c.queue_free()
	var mates := Coop.companions()
	_head("Companions")
	if mates.is_empty():
		_say("Nobody yet. Knock by name tag once, and they stand here from then on.")
	# whose gate stands open first, then the rest, newest first
	mates.sort_custom(func(a, b): return _gate_of(a) != null and _gate_of(b) == null)
	for c in mates:
		_line(String(c.tag), _gate_of(c), true)
	_head("Open abbeys")
	var gates: Array = _found.get("open", [])
	if gates.is_empty():
		_say("Looking..." if _looking else "None stand open at the moment.")
	for l in gates:
		_line(EpicLink.tag_of(l), l, false)

func _gate_of(c: Dictionary):
	return _found.get("mates", {}).get(EpicLink.plain_tag(String(c.tag)))

func _head(text: String) -> void:
	var l := UiStyle.label(text, 20, UiStyle.font_sc, UiStyle.BROWN)
	list.add_child(l)

func _say(text: String) -> void:
	list.add_child(UiStyle.label(text, 17, UiStyle.font_it, UiStyle.BROWN))

## One gate: whose, how full, where they are, and Knock. `lobby` is null while a companion's gate is shut.
func _line(tag: String, lobby, mate: bool) -> void:
	var row := PanelContainer.new()
	row.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch_down", 8, Vector2(12, 4)))
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 10)
	row.add_child(h)
	var nm := UiStyle.label(tag, 21, UiStyle.font_sc, UiStyle.INK)
	nm.custom_minimum_size = Vector2(256, 38)
	nm.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	nm.clip_text = true
	h.add_child(nm)
	var gap := Coop.build_gap(EpicLink.build_of(lobby), Coop.build()) if lobby != null else ""
	var full: bool = lobby != null and EpicLink.full(lobby)
	var shut: bool = lobby != null and not mate and EpicLink.is_shut(lobby)
	var say := "gate shut"
	if _found.is_empty():
		say = "..."
	elif lobby != null:
		say = "%d of %d, %s" % [EpicLink.players_in(lobby), int(lobby.max_members), "below" if EpicLink.is_below(lobby) else "in the abbey"]
		if gap != "":
			say = "another build"
	var at := UiStyle.label(say, 18, UiStyle.font_it, UiStyle.BROWN if lobby != null else Color(UiStyle.BROWN, 0.6))
	at.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	at.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	h.add_child(at)
	row.tooltip_text = gap
	if lobby != null:
		var b := Button.new()
		b.text = "Full" if full else ("Below" if shut else ("Walk in" if EpicLink.is_open(lobby) else "Knock"))
		b.disabled = full or shut or gap != ""
		b.tooltip_text = gap if gap != "" else ("Newcomers walk in between descents." if shut else "")
		b.focus_mode = Control.FOCUS_NONE
		b.custom_minimum_size = Vector2(104, 38)
		b.add_theme_font_size_override("font_size", 18)
		b.pressed.connect(func(): _knock_at(tag))
		h.add_child(b)
	elif mate:
		var b := Button.new()
		b.text = "Forget"
		b.flat = true
		b.focus_mode = Control.FOCUS_NONE
		b.custom_minimum_size = Vector2(104, 38)
		b.add_theme_font_size_override("font_size", 16)
		b.pressed.connect(func():
			Coop.forget(tag)
			_list())
		h.add_child(b)
	list.add_child(row)

func _knock_at(tag: String) -> void:
	to_e.text = tag
	_knock()

## The player's own tag as they type their name, once Epic has told us its four figures.
func _show_tag() -> void:
	if tag_l == null or not is_instance_valid(tag_l):
		return
	var nm := Coop.clean_name(name_e.text)
	var t: String = coop.link.tag(nm) if nm != "" else ""
	tag_l.text = t if t != "" else ("Write your name" if nm == "" else "...")
	copy_b.visible = t != ""

func _copy_tag() -> void:
	DisplayServer.clipboard_set(tag_l.text)
	status_l.text = "Copied. Send it to your companions, then open the gate."

func _lbl(tx: String, pos: Vector2, sz: Vector2, fs: int, font: FontFile, col: Color, center := false) -> Label:
	var l := UiStyle.label(tx, fs, font, col)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART   # wrap first, or the label keeps its one-line width
	l.position = pos
	l.size = sz
	if center:
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	sheet.add_child(l)
	return l

func _rule(pos: Vector2, w: float) -> void:
	var r := ColorRect.new()
	r.color = Color(0.17, 0.11, 0.07, 0.35)
	r.position = pos
	r.size = Vector2(w, 1)
	sheet.add_child(r)

func _button(tx: String, pos: Vector2, sz: Vector2, cb: Callable) -> Button:
	var b := Button.new()
	b.text = tx
	b.position = pos
	b.size = sz
	b.focus_mode = Control.FOCUS_NONE
	b.add_theme_font_size_override("font_size", 20)
	b.pressed.connect(cb)
	sheet.add_child(b)
	return b

## A text field as an inked slip of parchment, not a flat box.
func _field(pos: Vector2, sz: Vector2, hint: String, text: String) -> LineEdit:
	var e := LineEdit.new()
	e.position = pos
	e.size = sz
	e.placeholder_text = hint
	e.text = text
	e.add_theme_stylebox_override("normal", UiStyle.tex_box("btn_parch_down", 10, Vector2(12, 6)))
	e.add_theme_stylebox_override("focus", UiStyle.tex_box("slip_sel", 10, Vector2(12, 6)))
	e.add_theme_color_override("font_color", UiStyle.INK)
	e.add_theme_color_override("font_placeholder_color", Color(0.35, 0.25, 0.19, 0.6))
	e.add_theme_color_override("caret_color", UiStyle.RED_D)
	e.add_theme_font_override("font", UiStyle.font_it)
	e.add_theme_font_size_override("font_size", 19)
	sheet.add_child(e)
	return e

func _remember() -> void:
	UiStyle.settings["coop_name"] = name_e.text
	UiStyle.settings["coop_friend" if by_name else "coop_ip"] = to_e.text
	if by_name:
		UiStyle.settings["coop_open"] = open_to_all
	UiStyle.save_settings()

func _on_status(t: String) -> void:
	if is_instance_valid(status_l):
		status_l.text = t
	if not by_name and coop.peer == null:
		_busy(false)   # no answer: try again
	elif by_name and not coop.online:
		_busy(_asking)

func _busy(on: bool) -> void:
	if is_instance_valid(knock_b):
		knock_b.disabled = on
		open_b.disabled = on

func _open_gate() -> void:
	if by_name and Coop.clean_name(name_e.text) == "":
		status_l.text = "Write your name first: companions find you by it."
		return
	_remember()
	var err := ""
	if by_name:
		_busy(true)
		_asking = true
		status_l.text = "Opening the gate..."
		err = await coop.host_online(name_e.text, open_to_all)
		if is_queued_for_deletion():
			return   # closed meanwhile: Close has stopped the attempt
		_asking = false
		_busy(false)
	else:
		err = coop.host(name_e.text.strip_edges())
	if err != "":
		status_l.text = err
		return
	_done()
	main.hub._play()   # down into the garth, as on Enter the abbey

func _knock() -> void:
	if knock_b.disabled:
		return
	_remember()
	_busy(true)
	var err := ""
	if by_name:
		_asking = true
		err = await coop.join_online(to_e.text, name_e.text)
		if is_queued_for_deletion():
			return
		_asking = false
	else:
		err = coop.join(to_e.text.strip_edges(), name_e.text.strip_edges())
	if err != "":
		status_l.text = err
		_busy(false)

## The host's welcome: walk into their garth.
func welcomed() -> void:
	_done()

func _done() -> void:
	if coop.status.is_connected(_on_status):
		coop.status.disconnect(_on_status)
	queue_free()

func _close() -> void:
	if _asking or coop.knocking():
		coop.leave()   # still knocking, or still opening: stop
	_done()

func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventKey and ev.pressed and ev.keycode == KEY_ESCAPE:
		_close()
		get_viewport().set_input_as_handled()
