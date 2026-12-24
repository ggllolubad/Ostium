class_name CoopGate
extends Control
## "Play together" on the title (Cole, 2026-12-02: no lobby apart from the world). One parchment sheet with two
## ways in: open your own abbey's gate to companions and walk in, or knock at a companion's gate and walk into their
## abbey. Everything after that (giving heroes to players, choosing the descent) happens in the abbey itself.

var main: Node
var coop: Coop
var sheet: Panel
var name_e: LineEdit
var ip_e: LineEdit
var status_l: Label
var knock_b: Button
var open_b: Button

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
	sheet.position = Vector2(270, 150)
	sheet.size = Vector2(1060, 680)
	add_child(sheet)
	_lbl("Play Together", Vector2(0, 30), Vector2(1060, 60), 46, UiStyle.font_bl, UiStyle.RED_D, true)
	_lbl("One company, up to four players. The abbey is the host's; companions walk in through its gate.", Vector2(60, 94), Vector2(940, 26), 17, UiStyle.font_it, UiStyle.BROWN, true)
	_rule(Vector2(80, 134), 900)
	# the name both ways in use
	_lbl("Your name", Vector2(330, 152), Vector2(400, 26), 19, UiStyle.font_sc, UiStyle.INK, true)
	name_e = _field(Vector2(380, 182), Vector2(300, 42), "Brother or Sister...", String(UiStyle.settings.get("coop_name", "")))
	name_e.max_length = 18
	# left: open your own gate
	_lbl("Open your abbey", Vector2(60, 256), Vector2(440, 34), 26, UiStyle.font_sc, UiStyle.RED_D, true)
	_lbl("Your companions come into your garth. Give each one a hero at the company cross, then lead the company through the church's doors. Your Ostia are the company's purse.", Vector2(80, 296), Vector2(400, 120), 17, UiStyle.font_it, UiStyle.BROWN, true)
	open_b = _button("Open the gate", Vector2(130, 430), Vector2(300, 56), _open_gate)
	UiStyle.red_button(open_b)
	# the rule between
	var v := ColorRect.new()
	v.color = Color(0.17, 0.11, 0.07, 0.35)
	v.position = Vector2(530, 256)
	v.size = Vector2(1, 250)
	sheet.add_child(v)
	# right: knock at a companion's gate
	_lbl("Visit a companion's abbey", Vector2(560, 256), Vector2(440, 34), 26, UiStyle.font_sc, UiStyle.RED_D, true)
	_lbl("Their address (they see it in their garth once the gate is open).", Vector2(580, 296), Vector2(400, 50), 17, UiStyle.font_it, UiStyle.BROWN, true)
	ip_e = _field(Vector2(630, 352), Vector2(300, 42), "e.g. 192.168.1.20", String(UiStyle.settings.get("coop_ip", "")))
	knock_b = _button("Knock at the gate", Vector2(630, 430), Vector2(300, 56), _knock)
	status_l = _lbl("", Vector2(60, 514), Vector2(940, 28), 17, UiStyle.font_it, UiStyle.RED_D, true)
	_lbl("Port %d. On one network, the address is enough.\nOver the internet, share a VPN such as Tailscale, or forward the port on the host's router." % Coop.PORT,
		Vector2(130, 540), Vector2(800, 50), 18, UiStyle.font_it, UiStyle.BROWN, true)
	_button("Close", Vector2(430, 604), Vector2(200, 46), _close)
	coop.status.connect(_on_status)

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
	UiStyle.settings["coop_ip"] = ip_e.text
	UiStyle.save_settings()

func _on_status(t: String) -> void:
	if is_instance_valid(status_l):
		status_l.text = t
	if coop.peer == null and is_instance_valid(knock_b):
		knock_b.disabled = false   # no answer: try again
		open_b.disabled = false

func _open_gate() -> void:
	_remember()
	var err := coop.host(name_e.text.strip_edges())
	if err != "":
		status_l.text = err
		return
	_done()
	main.hub._play()   # down into the garth, as on Enter the abbey

func _knock() -> void:
	_remember()
	var err := coop.join(ip_e.text.strip_edges(), name_e.text.strip_edges())
	if err != "":
		status_l.text = err
		return
	knock_b.disabled = true
	open_b.disabled = true

## The host's welcome: walk into their garth.
func welcomed() -> void:
	_done()

func _done() -> void:
	if coop.status.is_connected(_on_status):
		coop.status.disconnect(_on_status)
	queue_free()

func _close() -> void:
	if coop.peer != null and not coop.is_host:
		coop.leave()   # still knocking: stop
	_done()

func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventKey and ev.pressed and ev.keycode == KEY_ESCAPE:
		_close()
		get_viewport().set_input_as_handled()
