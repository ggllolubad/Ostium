class_name CoopGate
extends Control
## "Play Together" on the title (Cole, 2026-12-02: no lobby apart from the world; 2026-12-26: by name, with lists, at the
## abbey's gate). The view goes back over the abbey's wall and down before its gate. On the wall two racks of tallies:
## your companions (everyone you have played with; a key hangs by those whose gate stands open) and the open abbeys
## anyone may walk into. Over the doors your own name; the bar across them opens your own abbey. Let in, or opening your
## own, the bar is drawn into the wall, the leaves swing and you walk through into the yard (`_walk_in`).
## The field under the left rack takes a name tag or an address. A copy without Epic's plugin has the address only.
## Pictures: scripts/coop_wood.gd. The geometry of the way in is that of art/abbey_mock/ink3/coop_way_in.py.

const ROWS := 5
const STEP := 107.0               # from one tally to the next
const RIGHT := 1098.0             # from the left rack to the right one
const HIGH := 1760.0              # how far below the title's view the gate lies

var main: Node
var coop: Coop
var wall: Control                 # everything that stands on the wall
var leaves: GateLeaves
var bar: Control
var name_e: LineEdit
var to_e: LineEdit
var as_l: Label
var tag_l: Label
var own_l: Label
var gate_b := {}                  # "priv0", "priv1", "all0", "all1": the two choices, taken and not
var racks: Array = []             # the tallies of the left and the right rack
var page := [0, 0]
var look_l: Label
var notice: CoopHang              # the plank under the bar: what the gate has to tell you
var status_l: Label
var hook: Control                 # the lips of the irons, before the bar (the leaves' own picture has them too)
var knock_b: Button
var open_b: Button
var open_to_all := false
var _tries := false               # knocking, or opening
var _nth := 0                     # which attempt: one that was stopped has nothing more to say
var _asking := false              # an attempt by name is under way: its end is told by the call itself
var _by_address_next := false     # Epic did not answer: the next press opens the gate by address
var _found := {}                  # what the last look at Epic's lists brought (EpicLink.browse)
var _looking := false
var _off := HIGH
var _going := false
var _coming: Tween                # the way down here, while it lasts

static func open(m: Node) -> CoopGate:
	var g := CoopGate.new()
	g.main = m
	g.coop = m.coop
	g.z_index = 95
	m.add_child(g)
	g._build()
	g._arrive()
	return g

func _build() -> void:
	size = Stage.SIZE
	mouse_filter = Control.MOUSE_FILTER_STOP
	leaves = GateLeaves.new()
	add_child(leaves)
	wall = Control.new()
	wall.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(wall)
	bar = Control.new()      # under the wall's picture, so that it goes in behind the stone of the jamb
	bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	wall.add_child(bar)
	CoopWood.pic(wall, "gate_wall")
	CoopWood.pic(wall, "gate_crest")      # over the wall: its foot fades into it
	Stage.shore(wall, Rect2(-400, -100, 2400, 1200))
	open_b = CoopWood.button(bar, "gate_bar", "Open the gate", 42, _open_gate, Vector2.ZERO, "gilt", "", Rect2(570, 578, 460, 68))
	(open_b.get_meta("label") as Label).add_theme_font_override("font", UiStyle.font_bl)
	hook = CoopWood.pic(wall, "gate_hook")      # the irons it lies in, before it
	notice = CoopHang.at(wall, Vector2(800, 664), 0.8)
	CoopWood.pic(notice, "gate_say")
	notice.visible = false
	for w in [["gate_lamp0", 519.0], ["gate_lamp1", 1081.0]]:
		CoopWood.pic(CoopHang.at(wall, Vector2(w[1], 44), 1.0, true), w[0])
	var knocker := CoopHang.at(wall, Vector2(251, 784), 0.7)      # the planks on chains under the racks
	CoopWood.pic(knocker, "gate_under0")
	var looker := CoopHang.at(wall, Vector2(1349, 784), 0.7)
	CoopWood.pic(looker, "gate_under1")
	CoopWood.word(wall, "Play Together", Rect2(652, 10, 296, 48), 38, "gilt", HORIZONTAL_ALIGNMENT_CENTER, UiStyle.font_bl)
	CoopWood.word(wall, "Companions", Rect2(50, 130, 402, 56), 38, "cream", HORIZONTAL_ALIGNMENT_CENTER, UiStyle.font_bl)
	CoopWood.word(wall, "Open abbeys", Rect2(1148, 130, 402, 56), 38, "cream", HORIZONTAL_ALIGNMENT_CENTER, UiStyle.font_bl)
	for i in 2:
		var r := Control.new()
		r.mouse_filter = Control.MOUSE_FILTER_IGNORE
		wall.add_child(r)
		racks.append(r)
	# your own board, over the doors
	var online := EpicLink.available()
	as_l = CoopWood.word(wall, "", Rect2(620, 236, 360, 26), 18, "it")
	tag_l = CoopWood.word(wall, "", Rect2(616, 258, 368, 46), 38)
	CoopWood.press(wall, Rect2(640, 258, 320, 46), _copy_tag, [tag_l], "Click to copy.")
	CoopWood.word(wall, "Your name", Rect2(620, 308, 92, 38), 22, "cream", HORIZONTAL_ALIGNMENT_LEFT)
	name_e = _field(wall, Rect2(716, 308, 264, 38), "Brother or Sister...", String(UiStyle.settings.get("coop_name", "")), HORIZONTAL_ALIGNMENT_CENTER)
	name_e.max_length = 18
	name_e.text_changed.connect(func(_t): _show_tag())
	for w in [["priv", "Private", false], ["all", "Open to all", true]]:
		for on in [0, 1]:
			var all: bool = w[2]
			gate_b[w[0] + str(on)] = CoopWood.button(wall, w[0] + str(on), w[1], 20, func(): _choose(all), Vector2.ZERO, "gilt" if on else "dim", "", Rect2(), 20.0 if on else 12.0)
	CoopWood.button(wall, "b_rules", "House rules", 18, func(): HostRules.open(self, coop, open_to_all, _choose), Vector2.ZERO, "gilt", "", Rect2(), 14.0)
	own_l = CoopWood.word(wall, "", Rect2(618, 398, 364, 30), 17, "it")
	# under the racks
	CoopWood.word(knocker, "Knock by name tag or address" if online else "Knock by address", Rect2(56, 834, 390, 32), 20, "it")
	to_e = _field(knocker, Rect2(66, 868, 252, 52), "Nell#0412" if online else "192.168.1.20", String(UiStyle.settings.get("coop_friend", "")))
	to_e.text_submitted.connect(func(_t): _knock())
	knock_b = CoopWood.button(knocker, "b_knock", "Knock", 26, _knock)
	look_l = CoopWood.word(looker, "", Rect2(1154, 834, 390, 32), 20, "it")
	CoopWood.button(looker, "b_look", "Look again", 25, _look)
	CoopWood.button(looker, "b_leave", "Leave", 25, _close)
	status_l = CoopWood.word(notice, "", Rect2(602, 712, 396, 72), 24, "cream", HORIZONTAL_ALIGNMENT_CENTER, UiStyle.font_it)
	status_l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	coop.status.connect(_on_status)
	_choose(bool(UiStyle.settings.get("coop_open", false)) and online)
	_list()
	_show_tag()

## A field on a pale slip of wood: only the letters are the game's.
func _field(on: Node, r: Rect2, hint: String, text: String, align := HORIZONTAL_ALIGNMENT_LEFT) -> LineEdit:
	var e := LineEdit.new()
	e.position = r.position
	e.size = r.size
	e.placeholder_text = hint
	e.text = text
	e.alignment = align
	var box := StyleBoxEmpty.new()
	box.content_margin_left = 12
	box.content_margin_right = 12
	e.add_theme_stylebox_override("normal", box)
	e.add_theme_stylebox_override("focus", box)
	e.add_theme_color_override("font_color", CoopWood.CUT)
	e.add_theme_color_override("font_placeholder_color", Color(0.16, 0.10, 0.06, 0.72))
	e.add_theme_color_override("caret_color", UiStyle.RED_D)
	e.add_theme_font_override("font", UiStyle.font_sc)
	e.add_theme_font_size_override("font_size", 26)
	on.add_child(e)
	return e

# ------------------------------------------------------------------ the way here, back and in
func _place(off: float) -> void:
	_off = off
	wall.position.y = off
	leaves.off = off
	leaves.queue_redraw()

## From the stars down before the gate: the title's words go, the wall comes up from below. The yard then waits behind.
func _arrive() -> void:
	var hub: Hub = main.hub
	if not is_instance_valid(hub) or hub.title_ui == null or DisplayServer.get_name() == "headless":
		_place(0.0)
		_look()
		return
	_place(HIGH)
	Sfx.play("ui.press")
	var quick := UiStyle.reduced_motion()
	var tw := create_tween()
	_coming = tw
	tw.tween_property(hub.title_ui, "modulate:a", 0.0, 0.5)
	tw.parallel().tween_method(_place, HIGH, 0.0, 0.6 if quick else 2.9).set_delay(0.2).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	tw.parallel().tween_callback(CoopHang.stir.bind(self, 0.05)).set_delay(0.4 if quick else 2.0)      # as we come to rest before it
	_look()

func _close() -> void:
	if _going:
		return
	if _asking or coop.knocking():
		coop.leave()   # still knocking, or still opening: stop
	_remember()
	_stop_all()
	var hub: Hub = main.hub
	if hub.title_ui == null:
		queue_free()
		return
	var tw := create_tween()
	tw.tween_method(_place, _off, HIGH, 0.5 if UiStyle.reduced_motion() else 1.7).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	tw.parallel().tween_property(hub.title_ui, "modulate:a", 1.0, 0.6).set_delay(0.9)
	tw.tween_callback(queue_free)

## On the way out or in: nothing here is pressed any more, and nothing else moves the wall.
func _stop_all() -> void:
	_going = true
	_done()
	if _coming != null:
		_coming.kill()
	aside(1.0)
	for c in get_children():
		if c is HostRules:
			c.queue_free()
	var shield := Control.new()
	shield.size = Stage.SIZE
	Stage.bleed(shield)
	add_child(shield)

## The view goes aside to the house rules (host_rules.gd): 1 while the gate stands before us, 0 when they do.
func aside(k: float) -> void:
	wall.position.x = -2400.0 * (1.0 - k)
	leaves.across = wall.position.x
	leaves.queue_redraw()

func _done() -> void:
	if coop.status.is_connected(_on_status):
		coop.status.disconnect(_on_status)

## The gate opens before us: the bar goes into the wall, the leaves swing in, and we walk through.
func _walk_in(said := "") -> void:
	if _going:
		return
	_stop_all()
	_place(0.0)
	var hub: Hub = main.hub
	if hub.title_ui != null:
		hub.title_ui.queue_free()
		hub.title_ui = null
	_far(hub)
	hub.hud.visible = false
	if DisplayServer.get_name() == "headless" or UiStyle.reduced_motion():
		_near(hub)
		queue_free()
		return
	_say(said)
	Sfx.play("hub.church")
	var tw := create_tween()
	tw.tween_property(bar, "position:x", bar.position.x - 500.0, 0.75).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT).set_delay(0.3)
	tw.parallel().tween_callback(CoopHang.stir.bind(self, 0.07)).set_delay(0.95)      # the bar strikes home
	tw.parallel().tween_property(notice, "modulate:a", 0.0, 0.25).set_delay(0.8)
	tw.tween_method(_swing, 0.0, 1.0, 1.75).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	tw.parallel().tween_method(_step, 0.0, 1.0, 2.4).set_delay(1.0)
	tw.tween_callback(func():
		if hub.title_ui == null:      # else the company was lost on the way, and the title is up again
			_near(hub)
		queue_free())

## The yard far off, as it is seen from before the wall, straight at the church.
static func _far(hub: Hub) -> void:
	hub.yard_heading = 0.0
	if hub.ring != null:
		hub.ring.ahead = true
		hub.ring.set_heading(0.0)
	hub._set_pan(Hub.TITLE_PAN)

## In the yard: as ever.
static func _near(hub: Hub) -> void:
	hub._set_pan(0.0)
	if hub.ring != null:
		hub.ring.ahead = false
	hub.arrive_in_yard()

func _swing(k: float) -> void:
	hook.visible = k <= 0.0
	leaves.turn = k * deg_to_rad(101.0)
	leaves.queue_redraw()

## Forward through the gate: the wall grows past us, the yard comes nearer.
func _step(t: float) -> void:
	var k := pow(0.5 - 0.5 * cos(PI * t), 1.15)
	var d := k * (GateLeaves.ZW + 0.02)
	var low := -0.86 * pow(k, 0.8)
	var s := GateLeaves.ZW / maxf(GateLeaves.ZW - d, 0.001)
	leaves.d = d
	leaves.low = low
	leaves.queue_redraw()
	wall.visible = s < 14.0
	wall.scale = Vector2(s, s)
	wall.position = Vector2(800.0 - 800.0 * s, GateLeaves.EYE - GateLeaves.EYE * s + low * 1000.0 / maxf(GateLeaves.ZW - d, 0.001))
	main.hub._set_pan(Hub.TITLE_PAN * (1.0 - smoothstep(0.0, 1.0, t)))

# ------------------------------------------------------------------ your own board
## Private, or open to all: the choice made is the one nailed on.
func _choose(all: bool) -> void:
	if all and not EpicLink.available():
		_say("This copy of the game can only be found by address.")
		all = false
	open_to_all = all
	for k in gate_b:
		var on: bool = (k == "priv1" and not all) or (k == "priv0" and all) or (k == "all1" and all) or (k == "all0" and not all)
		var b: Button = gate_b[k]
		b.visible = on
		b.get_meta("label").visible = on
		b.get_parent().get_child(b.get_index() - 2).visible = on
	CoopWood.fit(own_l, "Whoever has this address walks in." if not EpicLink.available() else "Anyone finds your abbey in the list and walks in." if all else "Only those who know your tag find you, and you let each in.")

## The player's own tag as they type their name, once Epic has told us its four figures.
func _show_tag() -> void:
	if not EpicLink.available():
		var ips := Coop.addresses()
		CoopWood.fit(as_l, "Companions find you at")
		CoopWood.fit(tag_l, String(ips[0]) if not ips.is_empty() else "your address")
		return
	var nm := Coop.clean_name(name_e.text)
	CoopWood.fit(as_l, "Companions find you as" if nm != "" else "")
	var t: String = coop.link.tag(nm) if nm != "" else ""
	CoopWood.fit(tag_l, t if t != "" else ("Write your name" if nm == "" else nm + "#...."))

func _copy_tag() -> void:
	if tag_l.text.contains("#") and not tag_l.text.contains("...") or not EpicLink.available():
		DisplayServer.clipboard_set(tag_l.text)
		_say("Copied. Send it to your companions, then open the gate.")

# ------------------------------------------------------------------ the racks
func _look() -> void:
	if _looking or not EpicLink.available():
		_count()
		return
	_looking = true
	if _found.is_empty():
		_list()
	else:
		_count()
	var err := await coop.link.sign_in(Coop.clean_name(name_e.text))
	var f := {}
	if err == "":
		f = await coop.link.browse(Coop.companions().map(func(c): return c.tag))
		err = f.err
	_looking = false
	if is_queued_for_deletion() or _going:
		return
	if err == "":
		_by_address_next = false
	if err != "":
		_say(err)
	else:
		_found = f
	_show_tag()
	_list()

func _count() -> void:
	var n: int = _found.get("open", []).filter(func(l): return _way_in(l, false)[1] != "").size()
	CoopWood.fit(look_l, "Looking..." if _looking else ("Only by address in this copy" if not EpicLink.available() else ("The list was not reached" if _found.is_empty() else "None take you in just now" if n == 0 else ("One abbey takes you in now" if n == 1 else "%d abbeys take you in now" % n))))

func _gate_of(c: Dictionary):
	return _found.get("mates", {}).get(EpicLink.plain_tag(String(c.tag)))

## What stands under a gate's name, and the word that takes you there ("" when it will not open now).
func _way_in(lobby, mate: bool) -> Array:
	if lobby == null:
		return ["gate shut" if not _found.is_empty() else ("found by name only" if not EpicLink.available() else "looking..." if _looking else "not reached"), ""]
	var n := "%d of %d" % [EpicLink.players_in(lobby), int(lobby.max_members)]
	if Coop.build_gap(EpicLink.build_of(lobby), Coop.build()) != "":
		return ["another build of the game", ""]
	if EpicLink.full(lobby):
		return ["full  \u00b7  " + n, ""]
	if EpicLink.is_shut(lobby) and not mate:
		return ["below, no newcomers", ""]
	return ["%s  \u00b7  %s" % ["below" if EpicLink.is_below(lobby) else "in the abbey", n], "Walk in" if EpicLink.is_open(lobby) else "Knock"]

func _list() -> void:
	var mates := Coop.companions()
	mates.sort_custom(func(a, b): return _gate_of(a) != null and _gate_of(b) == null)   # whose gate stands open first
	_fill(0, mates.map(func(c): return [String(c.tag), _gate_of(c), true]), "Knock at a gate once, and whoever opens hangs here from then on.")
	var doors: Array = _found.get("open", []).duplicate()
	doors.sort_custom(func(a, b): return _rank(a) > _rank(b))      # those that take you in, the fullest first
	_fill(1, doors.map(func(l): return [EpicLink.tag_of(l), l, false]), "This copy of the game cannot look for open abbeys. Ask the host for their address." if not EpicLink.available() else "Looking for open gates..." if _looking else "The list could not be reached. Look again in a moment." if _found.is_empty() else "Nobody keeps an open abbey just now. Yours could be the first.")
	_count()

func _rank(l) -> int:
	return EpicLink.players_in(l) + (10 if _way_in(l, false)[1] != "" else 0)

func _fill(side: int, gates: Array, none: String) -> void:
	var on: Control = racks[side]
	for c in on.get_children():
		c.queue_free()
	var dx := RIGHT * side
	var pages := maxi(1, ceili(gates.size() / float(ROWS)))
	page[side] = clampi(page[side], 0, pages - 1)
	if gates.is_empty() and none != "":
		var l := CoopWood.word(on, none, Rect2(96 + dx, 230, 310, 150), 21, "it")
		l.clip_text = false
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.size = Vector2(310, 150)
		l.add_theme_font_size_override("font_size", 21)
	for i in mini(ROWS, gates.size() - page[side] * ROWS):
		_tally(on, gates[page[side] * ROWS + i], i, dx)
	if pages > 1:      # more than the rack holds: turn to the next ones, on its sill
		var turn := func(by: int):
			page[side] = posmod(page[side] + by, pages)
			_fill(side, gates, none)
		CoopWood.word(on, "%d of %d" % [page[side] + 1, pages], Rect2(191 + dx, 745, 120, 30), 19)
		for w in [[-1, "\u2039", 150.0], [1, "\u203a", 312.0]]:
			var a := CoopWood.word(on, w[1], Rect2(w[2] + dx, 742, 40, 34), 28, "gilt")
			CoopWood.press(on, Rect2(w[2] + dx, 742, 40, 34), turn.bind(w[0]), [a])

## One gate: whose, where they are and how many, and the word that takes you in. The whole tally is pressed.
func _tally(rack: Control, g: Array, i: int, dx: float) -> void:
	var way := _way_in(g[1], g[2])
	var lit: bool = way[1] != ""
	var v: int = (i % 3) if lit else (i % 2)
	var on := CoopHang.at(rack, Vector2(251 + dx, 206 + i * STEP), 0.55)      # on its two hooks
	var by := Vector2(dx, (i - (v if lit else 3 + v)) * STEP)
	var t := CoopWood.pic(on, ("tally_lit%d" if lit else "tally_dim%d") % v + ("_r" if dx > 0.0 else ""), by - Vector2(dx, 0))
	t.modulate = Color(1, 1, 1).darkened(0.035 * i)      # further from the lantern
	var y := 214.0 + i * STEP
	var nm := CoopWood.word(on, g[0], Rect2(110 + dx, y + 6, 254, 40), 27, "cream" if lit else "dim", HORIZONTAL_ALIGNMENT_LEFT)
	CoopWood.word(on, way[0], Rect2(110 + dx, y + 45, 164 if lit else 206, 31), 19, "it" if lit else "dim", HORIZONTAL_ALIGNMENT_LEFT, UiStyle.font_it)
	if lit:
		var go := CoopWood.word(on, way[1], Rect2(272 + dx, y + 45, 98, 31), 21, "gilt", HORIZONTAL_ALIGNMENT_RIGHT)
		CoopWood.press(on, Rect2(70 + dx, y, 362, 82), func():
			if _trying():
				return
			to_e.text = g[0]
			_knock(), [t, nm, go])
	elif g[2] and g[1] == null:
		var fg := CoopWood.word(on, "Forget", Rect2(330 + dx, y + 45, 88, 31), 18, "dim", HORIZONTAL_ALIGNMENT_RIGHT)
		CoopWood.press(on, Rect2(330 + dx, y + 42, 92, 36), func():
			Coop.forget(g[0])
			_list(), [fg], "Take this companion off the rack.")

# ------------------------------------------------------------------ knocking and opening
func _remember() -> void:
	UiStyle.settings["coop_name"] = name_e.text
	UiStyle.settings["coop_friend"] = to_e.text
	UiStyle.settings["coop_open"] = open_to_all
	UiStyle.save_settings()

## On the plank under the bar, in at most two lines.
func _say(t: String) -> void:
	if t != "" and not notice.visible:
		notice.push(0.06)
	notice.visible = t != ""
	var f := status_l.get_theme_font("font")
	if f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 24).x > status_l.size.x - 4.0:      # two lines of one length
		var cut := t.rfind(" ", t.length() / 2 + 3)
		if cut > 0:
			t = t.left(cut) + "\n" + t.substr(cut + 1)
	status_l.text = t
	var fs := 24
	while fs > 15 and f.get_multiline_string_size(t, HORIZONTAL_ALIGNMENT_CENTER, status_l.size.x - 4.0, fs).y > 2.4 * f.get_height(fs):
		fs -= 1
	status_l.add_theme_font_size_override("font_size", fs)

func _on_status(t: String) -> void:
	_say(t)
	if coop.peer == null and not _asking:
		_busy(false)   # no answer, or turned away: try again

## While an attempt lasts the knocker's board stops it.
func _busy(on: bool) -> void:
	_tries = on
	CoopWood.fit(knock_b.get_meta("label"), "Stop" if on else "Knock")

func _trying() -> bool:
	return _tries

func _open_gate() -> void:
	if _going:
		return
	if _tries:
		_say("You stand at another gate. Press Stop first.")
		return
	if EpicLink.available() and Coop.clean_name(name_e.text) == "":
		_say("Write your name first: companions find you by it.")
		name_e.grab_focus()
		return
	_remember()
	var err := ""
	if EpicLink.available() and not _by_address_next:
		_busy(true)
		_asking = true
		_nth += 1
		var nth := _nth
		_say("Lifting the bar...")
		err = await coop.host_online(name_e.text, open_to_all)
		if is_queued_for_deletion() or _going or nth != _nth:
			return   # left meanwhile: that has stopped the attempt
		_asking = false
		_busy(false)
		if err != "" and not coop.link.signed_in():
			_by_address_next = true
			err = "Epic's servers cannot be reached. Press again to open by address, for one network or a VPN."
	else:
		err = coop.host(name_e.text.strip_edges())
	if err != "":
		_say(err)
		return
	_walk_in()

## What is typed is an address when it has no figures after a # and looks like one.
static func is_address(t: String) -> bool:
	return not t.contains("#") and (t.is_valid_ip_address() or t == "localhost" or (t.contains(".") and not t.contains(" ")))

func _knock() -> void:
	if _going:
		return
	if _tries:
		_nth += 1
		coop.leave()
		_asking = false
		_busy(false)
		_say("You step back from the gate.")
		return
	if Coop.clean_name(name_e.text) == "":
		_say("Write your name first: the host sees who knocks.")
		name_e.grab_focus()
		return
	_remember()
	var to := to_e.text.strip_edges()
	_busy(true)
	var err := ""
	if is_address(to):
		err = coop.join(to, name_e.text.strip_edges())
	elif not EpicLink.available():
		err = "This copy of the game knocks by address only, like 192.168.1.20."
	else:
		_asking = true
		_nth += 1
		var nth := _nth
		err = await coop.join_online(to, name_e.text)
		if is_queued_for_deletion() or nth != _nth:
			return
		_asking = false
	if err != "" and not _going:
		_say(err)
		_busy(false)

## The host's welcome: their yard stands behind the gate now; walk in.
func welcomed() -> void:
	_walk_in("%s opens the gate." % coop.host_name)

func _unhandled_key_input(ev: InputEvent) -> void:
	if ev is InputEventKey and ev.pressed and ev.keycode == KEY_ESCAPE:
		_close()
		get_viewport().set_input_as_handled()


## The two leaves of the gate, turned about their hinges and seen from where we stand (a wall ZW metres off, the eye at EYE).
class GateLeaves extends Control:
	const ZW := 1000.0 / 455.0 + 0.086
	const EYE := 470.0
	const HALF := 238.0 * ZW / 1000.0 - 0.006      # from the middle to a hinge, metres
	const TOP := 472.0
	const FOOT := 1098.0
	var turn := 0.0
	var d := 0.0                   # how far we have walked
	var low := 0.0                 # how much lower our eye is
	var off := 0.0
	var across := 0.0              # the view gone aside, to the house rules
	var tex: Texture2D = load(CoopWood.DIR + "gate_door.webp")
	var stone: Texture2D = load(CoopWood.DIR + "gate_wall.webp")

	func _init() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE

	func _draw() -> void:
		var r := CoopWood.at("gate_door")
		if turn < 0.08:      # no light through the joints of a shut gate
			draw_rect(Rect2(564 + across, TOP + off - 6.0, 472, FOOT - TOP), Color(0.055, 0.035, 0.025, 1.0 - turn / 0.08))
		for side in [-1.0, 1.0]:
			var u0 := 566.0 if side < 0 else 800.0
			var last: Array = []
			var n := 1 if turn == 0.0 else 140      # narrow strips, so that what is further off is truly smaller
			for i in n + 1:
				var sx := u0 + 234.0 * i / n
				var in_from := absf((sx - 800.0) * ZW / 1000.0 - side * HALF)
				var x: float = side * HALF - side * in_from * cos(turn)
				var z := ZW + 0.03 * sin(turn) + in_from * sin(turn) - d
				if z < 0.08:
					last = []
					continue
				var g := 1000.0 / z
				var here := [Vector2(800.0 + across + x * g, EYE + off - ((EYE - TOP) * ZW / 1000.0 - low) * g), Vector2(800.0 + across + x * g, EYE + off - ((EYE - FOOT) * ZW / 1000.0 - low) * g),
					Vector2((sx - r.position.x) / r.size.x, (TOP - r.position.y) / r.size.y), Vector2((sx - r.position.x) / r.size.x, (FOOT - r.position.y) / r.size.y)]
				if not last.is_empty() and absf(here[0].x - last[0].x) > 0.01:
					var c := Color.WHITE.darkened(0.45 * sin(minf(turn, PI / 2)))
					draw_polygon(PackedVector2Array([last[0], here[0], here[1], last[1]]), PackedColorArray([c, c, c, c]), PackedVector2Array([last[2], here[2], here[3], last[3]]), tex)
				last = here
		_depth()

	## The wall's own thickness round the opening, which shows as one walks in: the stone at either side and the beam over it.
	func _depth() -> void:
		var e := 0.16 * smoothstep(0.0, 1.0, turn)      # nothing of it is seen while the gate is shut
		if e < 0.004:
			return
		var r := CoopWood.at("gate_wall")
		var up := (EYE - TOP) * ZW / 1000.0 - low
		var down := (EYE - FOOT) * ZW / 1000.0 - low
		var on := func(x: float, y: float, z: float) -> Vector2: return Vector2(800.0 + across + x * 1000.0 / z, EYE + off - y * 1000.0 / z)
		var uv := func(x: float, y: float) -> Vector2: return Vector2((x - r.position.x) / r.size.x, (y - r.position.y) / r.size.y)
		var n := 6
		for i in n:
			var z0 := ZW - d + e * i / n
			var z1 := ZW - d + e * (i + 1) / n
			if z0 < 0.06:
				continue
			var c0 := Color(0.62, 0.58, 0.56).darkened(0.62 * i / n)
			var c1 := Color(0.62, 0.58, 0.56).darkened(0.62 * (i + 1) / n)
			for side in [-1.0, 1.0]:
				var x0: float = side * (HALF + 0.022 * (1.0 - float(i) / n))      # its outer edge lies under the wall's
				var x1: float = side * (HALF + 0.022 * (1.0 - float(i + 1) / n))
				var u0: float = 800.0 + side * (246.0 + 50.0 * i / n)
				var u1: float = 800.0 + side * (246.0 + 50.0 * (i + 1) / n)
				draw_polygon(PackedVector2Array([on.call(x0, up, z0), on.call(x1, up, z1), on.call(x1, down, z1), on.call(x0, down, z0)]), PackedColorArray([c0, c1, c1, c0]),
					PackedVector2Array([uv.call(u0, 490.0), uv.call(u1, 490.0), uv.call(u1, 1090.0), uv.call(u0, 1090.0)]), stone)
			if up > 0.02:
				var v0 := 482.0 - 22.0 * i / n
				var b0 := HALF + 0.022 * (1.0 - float(i) / n)      # as wide as the stone at either side
				var b1 := HALF + 0.022 * (1.0 - float(i + 1) / n)
				var v1 := 482.0 - 22.0 * (i + 1) / n
				draw_polygon(PackedVector2Array([on.call(-b0, up, z0), on.call(b0, up, z0), on.call(b1, up, z1), on.call(-b1, up, z1)]), PackedColorArray([c0, c0, c1, c1]),
					PackedVector2Array([uv.call(570.0, v0), uv.call(1030.0, v0), uv.call(1030.0, v1), uv.call(570.0, v1)]), stone)
