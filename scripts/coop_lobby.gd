class_name CoopLobby
extends Control
## The co-op lobby (prototype, 2026-12-02): host or join by address, see who is in the company, give each hero to a
## player, choose the room, and start. A parchment sheet over the dimmed screen, like the settings sheet.

var main: Node
var coop: Coop
var sheet: Panel
var body: Control
var name_e: LineEdit
var ip_e: LineEdit
var status_l: Label
var room := 0          # index into Data.GAUNTLET
var party: Array = []

static func open(m: Node) -> CoopLobby:
	var l := CoopLobby.new()
	l.main = m
	l.coop = m.coop
	l.z_index = 95
	m.add_child(l)
	l._build()
	return l

func _build() -> void:
	size = Vector2(1600, 1000)
	mouse_filter = Control.MOUSE_FILTER_STOP
	party = main.party.duplicate()
	var dim := ColorRect.new()
	dim.color = Color(0.05, 0.03, 0.02, 0.62)
	dim.size = size
	add_child(dim)
	sheet = Panel.new()
	sheet.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14))
	sheet.position = Vector2(300, 110)
	sheet.size = Vector2(1000, 780)
	add_child(sheet)
	var t := UiStyle.label("Play Together", 44, UiStyle.font_bl, UiStyle.RED_D)
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	t.position = Vector2(0, 22)
	t.size = Vector2(1000, 60)
	sheet.add_child(t)
	var sub := UiStyle.label("A prototype: one company, one Ordo, up to four players. Direct connect by address.", 16, UiStyle.font_it, UiStyle.BROWN)
	sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	sub.position = Vector2(0, 84)
	sub.size = Vector2(1000, 24)
	sheet.add_child(sub)
	body = Control.new()
	body.size = sheet.size
	sheet.add_child(body)
	coop.roster_changed.connect(_refresh)
	coop.status.connect(func(tx): if is_instance_valid(status_l): status_l.text = tx)
	coop.fight_started.connect(func(): queue_free())
	_refresh()

func _lbl(tx: String, pos: Vector2, sz: Vector2, fs := 18, font: FontFile = null, col := UiStyle.INK) -> Label:
	var l := UiStyle.label(tx, fs, font if font != null else UiStyle.font_sc, col)
	l.position = pos
	l.size = sz
	body.add_child(l)
	return l

func _btn(tx: String, pos: Vector2, sz: Vector2, cb: Callable, enabled := true) -> Button:
	var b := Button.new()
	b.text = tx
	b.position = pos
	b.size = sz
	b.focus_mode = Control.FOCUS_NONE
	b.disabled = not enabled
	b.add_theme_font_size_override("font_size", 18)
	b.pressed.connect(cb)
	body.add_child(b)
	return b

## A text field as an inked slip of parchment, not a flat box.
func _field(e: LineEdit) -> void:
	e.add_theme_stylebox_override("normal", UiStyle.tex_box("btn_parch_down", 10, Vector2(12, 6)))
	e.add_theme_stylebox_override("focus", UiStyle.tex_box("slip_sel", 10, Vector2(12, 6)))
	e.add_theme_color_override("font_color", UiStyle.INK)
	e.add_theme_color_override("font_placeholder_color", Color(0.35, 0.25, 0.19, 0.6))
	e.add_theme_color_override("caret_color", UiStyle.RED_D)
	e.add_theme_font_override("font", UiStyle.font_it)
	e.add_theme_font_size_override("font_size", 19)

func _refresh() -> void:
	if not is_instance_valid(body):
		return
	var keep_name := name_e.text if name_e != null and is_instance_valid(name_e) else String(UiStyle.settings.get("coop_name", ""))
	var keep_ip := ip_e.text if ip_e != null and is_instance_valid(ip_e) else String(UiStyle.settings.get("coop_ip", ""))
	var keep_status := status_l.text if status_l != null and is_instance_valid(status_l) else ""
	for c in body.get_children():
		c.queue_free()
	# --- your name, host or join
	_lbl("Your name", Vector2(60, 132), Vector2(200, 28))
	name_e = LineEdit.new()
	name_e.text = keep_name
	name_e.placeholder_text = "Brother or Sister..."
	name_e.position = Vector2(60, 162)
	name_e.size = Vector2(280, 40)
	name_e.max_length = 18
	_field(name_e)
	body.add_child(name_e)
	var linked := coop.peer != null
	_btn("Host a company", Vector2(360, 162), Vector2(230, 40), _host, not linked)
	_lbl("Host's address", Vector2(620, 132), Vector2(300, 28))
	ip_e = LineEdit.new()
	ip_e.text = keep_ip
	ip_e.placeholder_text = "e.g. 192.168.1.20"
	ip_e.position = Vector2(620, 162)
	ip_e.size = Vector2(200, 40)
	_field(ip_e)
	body.add_child(ip_e)
	_btn("Join", Vector2(830, 162), Vector2(110, 40), _join, not linked)
	status_l = _lbl(keep_status, Vector2(60, 210), Vector2(880, 26), 16, UiStyle.font_it, UiStyle.RED_D)
	if coop.is_host:
		var ips: Array = Array(IP.get_local_addresses()).filter(func(a): return String(a).count(".") == 3 and not String(a).begins_with("127.") and not String(a).begins_with("169.254"))
		_lbl("Others join at %s (port %d). Over the internet, forward that port, or share a LAN or VPN (Tailscale, ZeroTier)." % [", ".join(ips) if not ips.is_empty() else "your address", Coop.PORT],
			Vector2(60, 236), Vector2(880, 44), 14, UiStyle.font_it, UiStyle.BROWN).autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	# --- the players
	_lbl("The company's players", Vector2(60, 290), Vector2(400, 28), 20, UiStyle.font_sc, UiStyle.RED_D)
	var y := 324.0
	if coop.players.is_empty():
		_lbl("No one yet. Host, or join a host.", Vector2(60, y), Vector2(400, 26), 16, UiStyle.font_it, UiStyle.BROWN)
	for p in coop.players:
		var col: Color = Coop.COLORS[(int(p.slot) - 1) % 4]
		_lbl("%d · %s%s%s" % [int(p.slot), p.name, "  (host)" if int(p.slot) == 1 else "", "  (you)" if int(p.slot) == coop.my_slot else ""], Vector2(60, y), Vector2(420, 26), 18, UiStyle.font_sc, col)
		y += 30
	# --- the heroes and who plays them
	_lbl("Heroes and who plays them", Vector2(500, 290), Vector2(440, 28), 20, UiStyle.font_sc, UiStyle.RED_D)
	y = 324.0
	for k in party:
		var slot := int(coop.owners.get(k, 1))
		var col: Color = Coop.COLORS[(slot - 1) % 4]
		var tr := TextureRect.new()
		tr.texture = load("res://assets/art/ui/portraits/%s_oval.png" % k)
		tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		tr.position = Vector2(500, y - 4)
		tr.size = Vector2(40, 48)
		body.add_child(tr)
		_lbl(Data.HEROES[k].name, Vector2(550, y + 6), Vector2(170, 26), 18)
		var key: String = k
		var b := _btn(coop.slot_name(slot), Vector2(730, y), Vector2(210, 40), func(): _cycle(key), coop.is_host)
		b.add_theme_color_override("font_color", col)
		b.add_theme_color_override("font_disabled_color", col)
		b.tooltip_text = "Click to give this hero to the next player." if coop.is_host else "The host gives out the heroes."
		y += 54
	# --- the room and the start
	_lbl("The room", Vector2(60, 560), Vector2(300, 28), 20, UiStyle.font_sc, UiStyle.RED_D)
	var e: Dictionary = Data.ENCOUNTERS[Data.GAUNTLET[room]]
	_btn("‹", Vector2(60, 596), Vector2(44, 40), func(): room = (room - 1 + Data.GAUNTLET.size()) % Data.GAUNTLET.size(); _refresh(), coop.is_host)
	_lbl("%s (%s)" % [e.name, e.tier], Vector2(114, 604), Vector2(500, 26), 18)
	_btn("›", Vector2(560, 596), Vector2(44, 40), func(): room = (room + 1) % Data.GAUNTLET.size(); _refresh(), coop.is_host)
	var go := _btn("Begin the fight", Vector2(620, 660), Vector2(320, 58), _start, coop.is_host)
	UiStyle.red_button(go)
	if not coop.is_host and coop.peer != null:
		_lbl("Waiting for the host to begin.", Vector2(60, 676), Vector2(540, 26), 16, UiStyle.font_it, UiStyle.BROWN)
	_btn("Leave" if linked else "Close", Vector2(60, 670), Vector2(180, 44), _close)

func _remember() -> void:
	UiStyle.settings["coop_name"] = name_e.text
	UiStyle.settings["coop_ip"] = ip_e.text
	UiStyle.save_settings()

func _host() -> void:
	_remember()
	var err := coop.host(name_e.text.strip_edges())
	status_l.text = err if err != "" else "Hosting. Waiting for the others."
	for k in party:
		if not coop.owners.has(k):
			coop.owners[k] = 1
	_refresh()

func _join() -> void:
	_remember()
	var err := coop.join(ip_e.text.strip_edges(), name_e.text.strip_edges())
	status_l.text = err if err != "" else "Knocking at the gate..."
	_refresh()

func _cycle(key: String) -> void:
	var slots: Array = coop.players.map(func(p): return int(p.slot))
	slots.sort()
	var cur := int(coop.owners.get(key, 1))
	var i := slots.find(cur)
	coop.assign(key, slots[(i + 1) % slots.size()] if not slots.is_empty() else 1)

func _start() -> void:
	# every player needs at least one hero
	for p in coop.players:
		if not coop.owners.values().has(int(p.slot)):
			status_l.text = "%s has no hero yet. Give each player at least one." % p.name
			return
	coop.start_fight(Data.GAUNTLET[room], party, 4000 + room * 37 + int(Time.get_ticks_msec() % 997))

func _close() -> void:
	if coop.peer != null:
		coop.leave()
	queue_free()

func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventKey and ev.pressed and ev.keycode == KEY_ESCAPE:
		_close()
		get_viewport().set_input_as_handled()
