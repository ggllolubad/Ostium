class_name RunUI
extends Control
## Every screen outside combat: the Ostium hub (objective, party, ascension, unlocks), the kingdom map,
## events, merchant, shrine, camps, spoils, level-ups, the company roster and the end of the run.

var main: Node
var screen: Control
var msg := ""
var _quill := 1.0          # how much of the road just walked is inked (0..1), and the rings after it
var _quill_at := ""        # the room the quill last drew a road into
var _quill_tw: Tween
var _roads: Control
var screen_kind := ""      # "map" while the chart is up: it is unrolled only when it is first taken out

const TYPE_INFO := {
	"start": ["Threshold", "O", "6f5036"], "combat": ["Fight", "F", "9c3d2b"], "elite": ["Elite", "E", "5e1a14"], "event": ["Event", "?", "3f6fa0"],
	"merchant": ["Merchant", "M", "a9822f"], "shrine": ["Shrine", "S", "6d5a8a"], "camp": ["Field camp", "C", "62804f"], "hidden": ["Hidden cache", "H", "6a6a5e"],
	"waypoint": ["Waypoint: a guardian, then the camp (legendary cards)", "W", "3f6a52"], "boss": ["The ruler", "B", "2b1d12"],
}

func _ready() -> void:
	size = Vector2(1600, 1000)
	mouse_filter = Control.MOUSE_FILTER_STOP
	Run.meta_load()
	visibility_changed.connect(func():
		if not visible:          # out of the church: the stone table and its pictures are let go
			if shrine != null and is_instance_valid(shrine):
				shrine.queue_free()
			shrine = null
			_let_go_table())

# ================================================================== co-op: screens pressed in lockstep
## In a co-op descent (Cole, 2026-12-02) every machine builds the same screens from the same run, so a button is named
## by (screen number, its place in the screen). Each button records who may press it: the host (1) for the road,
## events and moving on; a hero's player for that hero's spoils, upgrades and callings; anyone (0) at the merchant.
## A press goes to the host, which checks it and has every machine press the same button (scripts/coop.gd).
var serial := 0          # screens built so far in this descent
var acts: Array = []     # this screen's buttons' actions, in the order they were made
var perms: Array = []    # who may press each: a player slot, or 0 for anyone
var tags: Array = []     # what each is ("btn:Onward", "card:strike", "node:12"), for tests and the log
var who := 1             # who may press the buttons being made now
var next_who := 1        # who decides the next screen (set before building it)
# the church in co-op: guests watch the host's preparations and suggest
var shown: Array = []    # co-op: this screen's cards and buttons in the order made, so a hover can be named by number
var remote_marks := {}   # co-op: slot -> what that player's hover put up here (a magnified card, a ring, a name tag)
var watching := false    # a guest's view of the host's church
var church_page := ""    # the host's church page drawn now: "doors" or "prepare"
var sugg_key := ""       # set before making a button a guest's click suggests
var sugg_label := ""
const LOCAL_BTNS := ["Back to the yard", "Settings"]

func _guest_church() -> bool:
	return main != null and main.coop != null and main.coop.session() and not main.coop.is_host and not main.coop.in_run

## Host: the church as drawn, to everyone (the doors or the writ, and the door, shape and ruler chosen).
func _send_church(page: String) -> void:
	church_page = page
	if main.coop.session() and main.coop.is_host and not main.coop.in_run:
		main.coop.church_state({"page": page, "world": hub_world, "obj": hub_obj, "commission": hub_commission})

## Host: draw the church page again (a suggestion came in).
func redraw_church() -> void:
	if church_page == "prepare":
		show_prepare()
	elif church_page == "doors":
		show_hub()

## A guest: show what the host has in the church now.
func follow_church() -> void:
	var st: Dictionary = main.coop.church
	if st.has("world"):
		hub_world = String(st.world)
		hub_obj = String(st.get("obj", hub_obj))
		hub_commission = String(st.get("commission", hub_commission))
	if String(st.get("page", "")) == "prepare":
		show_prepare()
	else:
		show_hub()
	var host: String = main.coop.slot_name(1)
	var tx := ("%s prepares the descent. Click a door, a commission or Descend to suggest it." % host) if String(st.get("page", "away")) != "away" \
		else ("%s is not in the church. This is the descent as they left it; click to suggest." % host)
	var slip := PanelContainer.new()
	slip.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 10, Vector2(14, 4)))
	slip.position = Vector2(60, 963) if church_page == "prepare" else Vector2(60, 124)   # clear of the sheet, and of the title and the chosen door's leaf
	slip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	slip.add_child(UiStyle.label(tx, 18, UiStyle.font_sc, UiStyle.INK))
	screen.add_child(slip)

## The players suggesting `key`, as one line ("Suggested by Bo and Cy"), or "".
func _suggested(key: String) -> String:
	if main == null or main.coop == null or not main.coop.session():
		return ""
	var who_s: Array = main.coop.suggesters(key)
	return ("Suggested by " + " and ".join(who_s)) if not who_s.is_empty() else ""

func _lock() -> bool:
	return main != null and main.coop != null and main.coop.in_run

## The action a button runs: as given alone, or routed through the host in a co-op descent.
func _act(cb: Callable, tag := "") -> Callable:
	if not _lock():
		return cb
	var i := acts.size()
	acts.append(cb)
	perms.append(who)
	tags.append(tag)
	var sr := serial
	return func(): main.coop.run_click(sr, i, [])

## The same, for an action that takes one argument (a menu's chosen item).
func _act1(cb: Callable, tag := "") -> Callable:
	if not _lock():
		return cb
	var i := acts.size()
	acts.append(cb)
	perms.append(who)
	tags.append(tag)
	var sr := serial
	return func(a): main.coop.run_click(sr, i, [a])

## Who buys at the merchant: anyone (0), or the host alone when the house rules say so.
func buyer(h := {}) -> int:
	if _lock() and not main.coop.rule("gold"):
		return 1
	return 0 if h.is_empty() else _owner(h)

func _may(w: int) -> bool:
	if not _lock():
		return true
	var co: Coop = main.coop
	return w == 0 or w == co.my_slot or (co.is_host and not co.present(w))

func may_press(i: int) -> bool:
	return i >= 0 and i < perms.size() and _may(int(perms[i]))

func not_yours(i: int) -> void:
	if i >= 0 and i < perms.size():
		_toast("That choice is %s's." % main.coop.slot_name(int(perms[i])))

## The player who decides for a hero of the run (the host when alone).
func _owner(h: Dictionary) -> int:
	return main.coop.owner_of_hero(h) if _lock() else 1

## Tests: press the first button on this screen whose tag starts with `prefix`, as this player. False if none.
func press(prefix: String) -> bool:
	for i in tags.size():
		if String(tags[i]).begins_with(prefix):
			main.coop.run_click(serial, i, [])
			return true
	return false

## Co-op: every player sees the screen of whoever is choosing (Cole, 2026-12-08). The screens are built the same on
## every machine, so a card or button is named by its number on the screen; hovering one here shows it on the others'
## screens, lifted and ringed in this player's ink with their name over it, and a card magnified as it is here.
func _share_hover(n: Control) -> void:
	if not _lock():
		return
	var i := shown.size()
	shown.append(n)
	var sr := serial
	n.mouse_entered.connect(func(): main.coop.run_hover(sr, i, true))
	n.mouse_exited.connect(func(): main.coop.run_hover(sr, i, false))

## Another player's hover arrived: put up (or take down) its marks on this screen.
func remote_hover(slot: int, sr: int, i: int, on: bool) -> void:
	var old: Array = remote_marks.get(slot, [])
	for m in old:
		if not is_instance_valid(m):
			continue
		if shown.has(m):
			(m as UiCard).remote_lift(false)
		else:
			m.queue_free()
	remote_marks.erase(slot)
	if not on or sr != serial or i < 0 or i >= shown.size() or not is_instance_valid(shown[i]):
		return
	var col: Color = Coop.COLORS[(slot - 1) % 4]
	var n: Control = shown[i]
	var marks := []
	var r := n.get_global_rect()
	if n is UiCard:
		var cv := n as UiCard
		cv.remote_lift(true)
		marks.append(cv)
		if cv.scale.x < 1.2:
			var big := UiCard.new()
			big.setup(main, -1, -1, cv.card_id)
			big.scale = Vector2(MAGNIFY, MAGNIFY)
			var w := UiCard.W * MAGNIFY
			var hgt := UiCard.H * MAGNIFY
			var x := r.end.x + 14.0 if r.end.x + 14.0 + w < 1560.0 else r.position.x - 14.0 - w
			big.position = Vector2(x, clampf(r.get_center().y - hgt / 2.0, 172.0, 1000.0 - 30.0 - hgt)) - screen.global_position
			big.base_y = big.position.y
			big.z_index = 60
			screen.add_child(big)
			_no_mouse(big)
			_no_mouse.call_deferred(big)
			marks.append(big)
	# a ring of the player's ink round the card or button
	var ring := Panel.new()
	var sb := StyleBoxFlat.new()
	sb.draw_center = false
	sb.border_color = col
	sb.set_border_width_all(3)
	sb.set_corner_radius_all(6)
	ring.add_theme_stylebox_override("panel", sb)
	ring.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ring.position = r.position - Vector2(5, 5) - screen.global_position
	ring.size = r.size + Vector2(10, 10)
	ring.z_index = 55
	screen.add_child(ring)
	marks.append(ring)
	var tag := UiStyle.label(main.coop.slot_name(slot), 16, UiStyle.font_sc, col)
	tag.add_theme_constant_override("outline_size", 6)
	tag.add_theme_color_override("font_outline_color", UiStyle.CREAM)
	tag.position = Vector2(r.get_center().x - 80, r.end.y + 8) - screen.global_position   # under it, clear of titles above
	tag.size = Vector2(160, 22)
	tag.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tag.z_index = 61
	screen.add_child(tag)
	marks.append(tag)
	remote_marks[slot] = marks

## Co-op: who decides on this screen, on a slip at the foot of the sheet, in their ink.
func _coop_banner(who: int) -> void:
	var co: Coop = main.coop
	if not is_instance_valid(screen):
		return
	var tx := ""
	if who == 0:
		tx = "Anyone may buy here. Cards go to their hero's player; %s moves on." % ("you" if co.is_host else co.slot_name(1))
	elif who == co.my_slot:
		tx = "Your choice." if who != 1 else "You lead the company: your choice."
	else:
		tx = "%s chooses." % co.slot_name(who)
	var slip := PanelContainer.new()
	slip.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 10, Vector2(14, 4)))
	slip.position = Vector2(60, 934) if camp == null else Vector2(1180, 14)      # at the camp the company is at the foot
	slip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	slip.z_index = 5
	var l := UiStyle.label(tx, 19, UiStyle.font_sc, co.slot_ink(who) if who > 0 else UiStyle.INK)
	slip.add_child(l)
	screen.add_child(slip)

# ================================================================== helpers
## A screen built again in place of itself (a purchase, a treatment, a tab): `_place` names the screen on show, `_same`
## is true while its next copy is built. The old picture passes over into the new one (UiFlair.pass_over), and what has
## not changed is left alone: no ink wipe, no settling in, no title written out again, no bar poured from empty.
var _place := ""
var _same := false
var spoils: SpoilsView = null   # the floor after a fight, while the fight still owes something (scripts/spoils_view.gd)
var stall: MerchantTable = null   # the wandering merchant's table, while he is dealt with (scripts/merchant_table.gd)
var camp: CampView = null   # the camp round its fire, while the company is there (scripts/camp_view.gd)
var _next_place := ""      # set by the callers that name their own place (the writ, the prepare screen)
var _bar_was := {}         # what each bar on this place last showed, by where it stands

func _screen(title := "", sub := "", bgp := "", bare := false) -> Control:
	screen_kind = ""
	if main != null and main.board != null:
		main.board.visible = false   # the fight's HP plates draw on a high layer; never let them show through a screen
	if spoils != null and not spoils.stays():
		spoils.leave()
	if stall != null and not stall.stays():
		stall.leave()
	if camp != null and not camp.stays():
		camp.leave()
	if bgp == "" and not Run.r.is_empty():
		# inside a run no screen is bare parchment: titled ones are writs, the rest sit on the sheet over the world
		if title != "":
			_writ(title, sub)
			return screen
		_writ("", "")
		return screen
	if bgp == "":
		# inside a run, the screens sit on the current world's backdrop
		bgp = "res://assets/art/hub/hub_bg.png"
		if not Run.r.is_empty():
			bgp = "res://assets/art/rooms/%s_far.png" % Data.WORLDS[Run.r.get("world", "drowned")].rooms[1]
	var place := _next_place if _next_place != "" else ("" if bare else "screen:%s|%s|%s" % [title, sub, bgp])
	_next_place = ""
	_same = place != "" and place == _place and screen != null and is_instance_valid(screen) and is_visible_in_tree()
	_place = place
	if not _same:
		_bar_was = {}
	if screen != null and is_instance_valid(screen):
		if _same and not screen.has_meta("church_doors"):   # the church passes over in its own way (show_hub)
			UiFlair.pass_over(self)
		screen.queue_free()
	visible = true
	main.visible = true
	if title != "Ostium":      # on to another screen: nobody leans over the church's stone table any more, and its pictures are let go
		if shrine != null and is_instance_valid(shrine):
			shrine.queue_free()
		shrine = null
		_let_go_table()
	screen = Control.new()
	screen.size = size
	add_child(screen)
	serial += 1
	acts = []
	perms = []
	tags = []
	shown = []
	remote_marks = {}
	who = next_who
	next_who = 1
	if _lock():
		_coop_banner.call_deferred(who)
	if not bare and spoils == null and camp == null:
		UiFlair.wipe(get_tree(), "screen:%s|%s|%s" % [title, sub, bgp])
	var hub := bgp.find("/hub/") != -1 and title == "Ostium"
	var bg := TextureRect.new()
	bg.texture = load(bgp)
	bg.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	bg.self_modulate = Color.WHITE if hub else UiStyle.PAGE_TINT
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.size = size
	if bgp.ends_with("church_bg.png") or bgp.contains("/rooms/church"):
		Stage.centre(bg)   # painted wider than the stage, its doors on the stage's grid
		if bgp.contains("/rooms/church"):   # drawn at 2x, shown at half (sharp at 2560 x 1440; room_bake.py PIC)
			bg.size = bg.texture.get_size() / 2.0
			bg.position = ((Stage.SIZE - bg.size) * 0.5).round()
	else:
		Stage.bleed(bg)
	screen.add_child(bg)
	bg.visible = spoils == null and stall == null and camp == null   # over the floor after a fight a screen has no ground of its own
	var veil := ColorRect.new()
	veil.visible = spoils == null and stall == null and camp == null
	veil.color = Color(0, 0, 0, 0.18) if hub or bare else UiStyle.DIM
	veil.size = size
	Stage.bleed(veil)
	screen.add_child(veil)
	if bg.size.x > Stage.SIZE.x and bgp.contains("/rooms/church"):
		Stage.shore(screen, Rect2(bg.position, bg.size))
	if hub:                                        # the east window goes dim behind the name and the line under it, which its own gold had swallowed
		for q in [[Vector2(800, 58), Vector2(620, 210), 0.78], [Vector2(800, 98), Vector2(1180, 110), 0.72]]:
			var dim := Sprite2D.new()
			dim.texture = load("res://assets/art/ui/shop/light.png")
			dim.position = q[0]
			dim.scale = q[1] / dim.texture.get_size()
			dim.modulate = Color(0.02, 0.016, 0.02, q[2])
			screen.add_child(dim)
	if title != "":
		var t := _lbl(title, Vector2(0, 26), Vector2(1600, 60), 44, UiStyle.font_bl, UiStyle.GOLD if hub else UiStyle.RED_D)
		t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	if sub != "":
		var s := _lbl(sub, Vector2(200, 86), Vector2(1200, 28), 19, UiStyle.font_it, UiStyle.CREAM if hub else UiStyle.BROWN)
		s.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		s.autowrap_mode = TextServer.AUTOWRAP_WORD
	return screen

func _lbl(text: String, pos: Vector2, sz: Vector2, fs := 17, font: FontFile = null, col := UiStyle.INK, parent: Node = null) -> Label:
	var l := UiStyle.label(text, fs, font, col)
	# wrap first: a label sized while unwrapped grows to its one-line width and keeps it
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.position = pos
	l.size = sz
	(parent if parent != null else screen).add_child(l)
	l.size = sz   # again now its width is known: the first time it took the height of its words stacked one under another
	return l

func _ibtn(icon_id: String, text: String, pos: Vector2, sz: Vector2, cb: Callable, parent: Node = null, tip := "") -> Button:
	var b := _btn(text, pos, sz, cb, parent, tip)
	b.icon = UiStyle.icon(icon_id)
	b.add_theme_constant_override("icon_max_width", int(min(sz.y - 6, 44)))
	b.alignment = HORIZONTAL_ALIGNMENT_LEFT
	return b

func _btn(text: String, pos: Vector2, sz: Vector2, cb: Callable, parent: Node = null, tip := "") -> Button:
	var b := Button.new()
	b.text = text
	b.position = pos
	b.size = sz
	b.focus_mode = Control.FOCUS_NONE
	b.tooltip_text = tip
	if watching and _guest_church() and not LOCAL_BTNS.has(text):
		# a guest in the church: a click suggests (a door, a shape, a ruler, Descend); the rest is the host's
		if sugg_key != "":
			var sk := sugg_key
			var sl := sugg_label if sugg_label != "" else text
			b.pressed.connect(func(): main.coop.suggest(sk, sl))
			b.tooltip_text = "Suggest this to the company. %s decides.\n%s" % [main.coop.slot_name(1), tip]
		else:
			b.disabled = true
			b.tooltip_text = "%s chooses." % main.coop.slot_name(1)
		sugg_key = ""
		sugg_label = ""
		(parent if parent != null else screen).add_child(b)
		return b
	sugg_key = ""
	sugg_label = ""
	b.pressed.connect(_act(cb, "btn:" + text))
	_share_hover(b)
	if not _may(who):
		b.disabled = true
		b.tooltip_text = ("%s chooses." % main.coop.slot_name(who)) + ("\n" + tip if tip != "" else "")
	(parent if parent != null else screen).add_child(b)
	return b

func _panel(pos: Vector2, sz: Vector2, parent: Node = null) -> Panel:
	var p := Panel.new()
	p.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14))
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.position = pos
	p.size = sz
	(parent if parent != null else screen).add_child(p)
	return p

func _rich(text: String, pos: Vector2, sz: Vector2, fs := 16, parent: Node = null) -> RichTextLabel:
	var r := UiStyle.rich(fs)
	r.fit_content = false
	r.position = pos
	r.size = sz
	r.text = text
	(parent if parent != null else screen).add_child(r)
	return r

func _card(cid: String, pos: Vector2, sc := 0.7, cb := Callable(), parent: Node = null) -> UiCard:
	var cv := UiCard.new()
	cv.setup(main, -1, -1, cid)
	cv.scale = Vector2(sc, sc)
	cv.position = pos
	cv.base_y = pos.y
	_share_hover(cv)
	if cb.is_valid():
		cv.reward_cb = _act(cb, "card:" + cid)
		if not _may(who):
			cv.tooltip_text = "%s chooses." % main.coop.slot_name(who)
	else:
		cv.reward_cb = func(): pass
		cv.set_meta("walk_skip", true)   # only shown: the keys step past it (key_walk.gd)
	(parent if parent != null else screen).add_child(cv)
	return cv

func _portrait(key: String, pos: Vector2, sz: Vector2, parent: Node = null) -> TextureRect:
	var at: Texture2D = load("res://assets/art/ui/portraits/%s.png" % key)
	var tr := TextureRect.new()
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	tr.texture = at
	tr.position = pos
	tr.size = sz
	tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	(parent if parent != null else screen).add_child(tr)
	UiFlair.cameo(tr, 1.0, false, false, true, 4.0)
	return tr

## The hero's state worn on an oval portrait's painted frame: cracks as HP falls, black for the dead.
func _wear(por: Control, h: Dictionary) -> void:
	var frac := 1.0
	if h.has("hp"):
		frac = float(h.hp) / max(1, Run.max_hp(h))
	if h.get("dead", false):
		frac = 0.0
	if frac < 0.8 or h.get("dead", false):
		UiFlair.cameo(por, frac, h.get("dead", false), true, false)

## A word to the player on a slip of parchment at the foot of the stage, under the sheet (above the door's panel in the
## church). It belongs to the run's screens as a whole, so a screen drawn again under it does not take it away.
var _toast_slip: Control = null
func _toast(t: String) -> void:
	if t == "":
		return
	if _toast_slip != null and is_instance_valid(_toast_slip):
		_toast_slip.queue_free()
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 10, Vector2(20, 3)))
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.z_index = 90
	p.add_child(UiStyle.label(t, 18, UiStyle.font_it, UiStyle.RED_D))
	add_child(p)
	_toast_slip = p
	p.size = p.get_combined_minimum_size()
	var y := 690.0 if is_instance_valid(screen) and screen.has_meta("church_doors") else 956.0
	p.position = Vector2(roundf(800.0 - p.size.x / 2.0), y + 10.0)
	p.modulate.a = 0.0
	while CardFate.plays():                       # a card is being struck or made better: what came of it is told once that is over
		await get_tree().process_frame
		if not is_instance_valid(p) or p.is_queued_for_deletion():
			return
	var tw := p.create_tween()
	tw.tween_property(p, "modulate:a", 1.0, 0.18)
	tw.parallel().tween_property(p, "position:y", y, 0.22).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tw.tween_interval(3.0)
	tw.tween_property(p, "modulate:a", 0.0, 0.16)           # quickly: slowly, its words went first and left an empty box
	tw.parallel().tween_property(p, "position:y", y + 12.0, 0.16)
	tw.tween_callback(p.queue_free)

## The dark laid over a screen while a sheet asks something on top of it, coming up softly.
func _dusk() -> ColorRect:
	var dim := ColorRect.new()
	dim.color = Color(0.05, 0.03, 0.02, 0.74)
	dim.size = Vector2(1600, 1000)
	dim.mouse_filter = Control.MOUSE_FILTER_STOP
	Stage.bleed(dim)
	screen.add_child(dim)
	return dim

## Everything on the screen from child `from` on comes up together (a sheet laid over what was there).
func _rise(from: int) -> void:
	for k in range(from, screen.get_child_count()):
		var c := screen.get_child(k) as Control
		if c == null:
			continue
		c.modulate.a = 0.0
		var tw := c.create_tween()
		tw.tween_property(c, "modulate:a", 1.0, 0.2)
		if not c.has_meta("stage_bleed"):
			var y := c.position.y
			c.position.y = y + 12.0
			tw.parallel().tween_property(c, "position:y", y, 0.26).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)

## Takes such a sheet away again: its parts fade together and are gone.
func _sink(parts: Array) -> void:
	for n in parts:
		if is_instance_valid(n):
			_no_mouse(n)
			var tw: Tween = n.create_tween()
			tw.tween_property(n, "modulate:a", 0.0, 0.16)
			tw.tween_callback(n.queue_free)

# ================================================================== hub
var hub_party: Array = ["bulwark", "duelist", "elementalist"]
var hub_obj := "hunt"
var hub_commission := ""
var hub_asc: Array = []
var hub_world := "drowned"
var hub_endless := false   # the Prepare screen is for an endless descent (scripts/endless.gd), not for a door

const ROMAN := ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"]

## The Ostium: fifteen doors laid out along the road (data/story.json), five acts of three.
func show_hub() -> void:
	if not Shrine.on():
		_show_hub_sheet()
		return
	Telemetry.where("church: doors")
	Sfx.ambience("amb.doors")   # the church of doors
	Sfx.music("mus.doors")
	if not Run.guest:
		Abbey.sync_debug_roster()
	Run.meta_load()
	if not Run.door_open(hub_world):
		hub_world = "drowned"
	var road_open := Run.all_cleared()
	# the rebuilt church (Cole, 2026-12-05): its nave as one ink picture (art/abbey_mock/room_bake.py church), every
	# world's door standing open on its world along the east wall, six below and nine on the gallery, the sealed door
	# among them and the crypt's door in the right wall. Each door is picked where it stands: hover rings it and names it,
	# the chosen one is ringed in light, a door not yet open is in shadow.
	var sub := "The chamber of doors. The road runs through them in order; each world points to the next." if not road_open else "The road is walked. Every door stands open; cast lots or choose."
	if Demo.active():
		sub = "Demo: only the first door opens here. The other fourteen worlds are in the full game, a free download on itch.io."
	# a redraw of the church already on show (a door picked, a suggestion come in) keeps what lives on it: the views
	# behind the doors go on where they are, and the ring and the words pass over instead of cutting
	var kept := {}
	var old_words: Control = null
	var was := ""
	if screen != null and is_instance_valid(screen) and screen.has_meta("church_doors"):
		was = String(screen.get_meta("church_doors"))
		for v in screen.get_children():
			if v is DoorVista:
				screen.remove_child(v)
				kept[v.world] = v
		old_words = screen.get_node_or_null("DoorWords")
		if old_words != null:
			screen.remove_child(old_words)
	_screen("Ostium", sub, CHURCH_T + "room.webp")
	screen.set_meta("church_doors", hub_world)
	for c in screen.get_children():
		if c is Label:
			c.set_meta("over_church", true)
	var C: Dictionary = Data._load_json(CHURCH_T + "room.json")
	var spots: Dictionary = C.get("spots", {})
	var order: Array = Data.STORY.order
	var hover_name := _lbl("", Vector2.ZERO, Vector2(260, 26), 18, UiStyle.font_sc, UiStyle.CREAM)
	hover_name.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	hover_name.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.95))
	hover_name.add_theme_constant_override("shadow_outline_size", 6)
	hover_name.visible = false
	hover_name.set_meta("over_church", true)
	var chose := hub_world if leaf_open else ""   # the door whose leaf is up ("" when it has been put away)
	GreatDoor.stand(self)                         # the great door in the middle, once it has been unlocked
	for i in order.size():
		var wk: String = order[i]
		var sp: Dictionary = spots.get("door_" + wk, {})
		if sp.is_empty():
			continue
		var at := Vector2(sp.at[0], sp.at[1])
		var sz := Vector2(sp.size[0], sp.size[1])
		var open := Run.door_open(wk)
		var chosen: bool = wk == chose
		var w: Dictionary = Data.WORLDS[wk]
		if not open:
			# not open yet: the doorway in shadow
			var sh := _church_img(CHURCH_T + "fill/door_%s.png" % wk, at, sz)
			sh.modulate = Color(0.02, 0.018, 0.035, 0.94)
		if sp.has("open"):
			# the world beyond, alive behind the doorway the picture leaves open (scripts/door_vista.gd)
			var going: bool = kept.has(wk)
			var vista: DoorVista = kept[wk] if going else DoorVista.new()
			kept.erase(wk)
			vista.position = Vector2(sp.open[0], sp.open[1])
			screen.add_child(vista)
			screen.move_child(vista, 0)   # behind the church
			if not going:
				vista.setup(wk, Vector2(sp.open[2], sp.open[3]))
			vista.glow(Color(1.1, 1.08, 1.04) if chosen else Color(0.82, 0.8, 0.78), not going)
		var rim := _church_img(CHURCH_T + "hover/door_%s.png" % wk, at, sz)
		rim.visible = chosen
		if chosen:
			# the chosen door ringed in candlelight, breathing
			rim.modulate = Color(1.0, 0.78, 0.4)
			if was != "" and was != wk:   # just picked: the pale ring of the hover warms to candlelight
				rim.modulate = Color.WHITE
				rim.create_tween().tween_property(rim, "modulate", Color(1.0, 0.78, 0.4), 0.45).set_trans(Tween.TRANS_SINE) \
					.finished.connect(_breathe.bind(rim))
			else:
				_breathe(rim)
		elif wk == was:   # let go: its ring dies down
			rim.visible = true
			rim.modulate = Color(1.0, 0.78, 0.4)
			var out := rim.create_tween()
			out.tween_property(rim, "modulate:a", 0.0, 0.45).set_trans(Tween.TRANS_SINE)
			out.tween_callback(func():
				rim.visible = false
				rim.modulate = Color.WHITE)
			rim.set_meta("out", out)
		var prev := Run.prev_on_road(wk)
		var tip := "%s\nAct %s · %s\n%s + %s · %s" % [w.name, ROMAN[int(w.act) - 1], w.act_name, w.pair[0].capitalize(), w.pair[1].capitalize(), w.conjunction]
		if not open:
			tip += "\n" + (Demo.LOCKED_NOTE if not Demo.world_in_demo(wk) else "Sealed. Clear %s to open it." % Data.WORLDS[prev].name)
		sugg_key = "door:" + wk
		sugg_label = w.name
		var box := _door_box(sp.poly)
		var hit := _btn("", box.position, box.size, func(): _pick_door(wk), null, tip)
		hit.flat = true
		var nm := "%s · %s" % [ROMAN[i], String(w.name).replace("The ", "")]
		hit.mouse_entered.connect(func():
			if rim.has_meta("out") and (rim.get_meta("out") as Tween).is_valid():
				(rim.get_meta("out") as Tween).kill()
				rim.modulate = Color.WHITE
			rim.visible = true
			hover_name.text = nm
			hover_name.add_theme_color_override("font_color", UiStyle.GOLD if Run.meta.cleared.has(wk) else UiStyle.CREAM)
			hover_name.position = Vector2(box.get_center().x - 130, box.end.y + 4)
			hover_name.visible = true)
		hit.mouse_exited.connect(func():
			rim.visible = chosen
			hover_name.visible = false)
		var sg := _suggested("door:" + wk)
		if sg != "":
			# a note pinned to the door: who would take it
			var pin := PanelContainer.new()
			pin.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 10, Vector2(8, 2)))
			pin.position = Vector2(box.get_center().x - 60, box.position.y - 34)
			pin.custom_minimum_size = Vector2(120, 0)
			pin.mouse_filter = Control.MOUSE_FILTER_IGNORE
			var pl := UiStyle.label(sg.replace("Suggested by ", ""), 14, UiStyle.font_sc, UiStyle.RED_D)
			pl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			pl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			pin.add_child(pl)
			pin.set_meta("over_church", true)
			screen.add_child(pin)
	# the crypt's door in the right wall: down to the combat tutorial, through the church itself (Cole, 2026-12-03)
	var cs: Dictionary = spots.get("crypt", {})
	if not cs.is_empty():
		var crim := _church_img(CHURCH_T + "hover/crypt.png", Vector2(cs.at[0], cs.at[1]), Vector2(cs.size[0], cs.size[1]))
		crim.visible = false
		var cbox := _door_box(cs.poly)
		var chit := _btn("", cbox.position, cbox.size, _go_crypt, null,
			"The crypt beneath the church\nCombat tutorial: four short fights that teach the Ordo, the kits and the courses, with a fixed company of Bulwark, Duelist and Elementalist." + ("\nNot open to a guest." if Run.guest else ""))
		chit.flat = true
		chit.disabled = Run.guest
		var cn := "Crypt · Tutorial"
		chit.mouse_entered.connect(func():
			crim.visible = true
			hover_name.text = cn
			hover_name.add_theme_color_override("font_color", UiStyle.GOLD if bool(Run.meta.get("crypt_done", false)) else UiStyle.CREAM)
			hover_name.position = Vector2(cbox.get_center().x - 130, cbox.end.y + 4)
			hover_name.visible = true)
		chit.mouse_exited.connect(func():
			crim.visible = false
			hover_name.visible = false)
	for v in kept.values():
		v.queue_free()
	GreatDoor.press(self, hover_name, Run.has_save() and not Run.guest)
	_stone_table(chose, hover_name)
	hover_name.move_to_front()
	var from := screen.get_child_count()
	# the chosen door: a tall leaf over the pier and the foot of the stair, where nothing is pressed (Cole, 2026-12-24: the stone table lies where the
	# wide sheet was). As long as what is written on it. A second press on the door puts it away.
	if old_words != null and was == chose:
		old_words.free()
	elif old_words != null:   # another door: its leaf goes while the new one is already there
		old_words.name = "DoorWordsGone"
	if chose != "":
		var words := _door_leaf(chose)
		if old_words != null and was != chose:
			words.modulate.a = 0.0
			words.create_tween().tween_property(words, "modulate:a", 1.0, 0.16).set_trans(Tween.TRANS_SINE)
	if old_words != null and is_instance_valid(old_words) and was != chose:
		screen.add_child(old_words)
		old_words.create_tween().tween_property(old_words, "modulate:a", 0.0, 0.26).finished.connect(old_words.queue_free)
	# one large action, the rest beneath it only when they apply, then the way out set quietly at the foot
	# (2026-12-04: seven equal buttons crowded this corner; "unlock all" moved to Settings as a playtest option)
	# a descent saved and left is still going (Cole, 2026-12-08): it is continued or given up from here, and no new one
	# sets out over it
	var underway := Run.has_save() and not Run.guest
	var row := []
	if underway:
		_go("Continue the descent", GO_AT.position, GO_AT.size, _continue_run)
		row.append(["Abandon the descent", _abandon_ask, "Turn back for good. The company comes home more stressed, the descent pays only half its Ostia, and all but one of its finds are left behind. From a fight it is a rout, and costs more."])
	else:
		_go("Prepare the expedition", GO_AT.position, GO_AT.size, func(): hub_endless = false; show_prepare())
		var sc := screen
		Tutor.provide("prepare", func(_x: String) -> Rect2:   # the church's tip points at it
			return Rect2(screen.get_global_transform() * GO_AT.position, GO_AT.size) if is_instance_valid(sc) and sc == screen else Rect2())
	if road_open and not underway:
		row.append(["Cast lots", _cast_lots, "Choose a random door."])
	if OS.is_debug_build():
		row.append(["Practice a room", _practice, "Development builds only."])
	var rw: float = (GO_AT.size.x - 10.0 * (row.size() - 1)) / maxf(1.0, row.size())
	for i in row.size():
		var b := _btn(String(row[i][0]), Vector2(GO_AT.position.x + i * (rw + 10.0), 776), Vector2(rw, 46), row[i][1], null, String(row[i][2]))
		b.add_theme_font_size_override("font_size", 16 if row.size() > 2 else (19 if row.size() > 1 else 21))
	if Run.playtest_all():
		var pt := _lbl("Playtest: every calling and door unlocked (Settings)", Vector2(GO_AT.position.x, 916), Vector2(GO_AT.size.x, 22), 15, UiStyle.font_it, UiStyle.GOLD)
		pt.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	# words on the dark floor, dressed as every other such word in the game: a stroke under the pointer, a hand on the way out
	var setb := _btn("Settings", Vector2(1204, 938), Vector2(130, 44), func():
		var sp := SettingsPanel.open(screen)
		sp.tree_exited.connect(func(): if is_instance_valid(self) and visible: show_hub.call_deferred()))
	var yard := _btn("Back to the yard", Vector2(1372, 938), Vector2(204, 44), func(): main._show_menu())
	for q in [setb, yard]:
		q.add_theme_font_size_override("font_size", 22)
	Ink.link(setb, false, true)
	Ink.link(yard, true, true)
	for i in range(from, screen.get_child_count()):
		screen.get_child(i).set_meta("over_church", true)
	if shrine != null and is_instance_valid(shrine):   # somebody leans over the stone table while the doors are drawn again (co-op)
		move_child(shrine, -1)
		shrine.church_changed()
	_toast(msg)
	msg = ""
	_send_church("doors")
	crypt_offer_open = false
	if Tutor.enabled() and not Run.guest and not bool(Run.meta.get("crypt_offered", false)):
		_crypt_offer()
	elif GreatDoor.waits():      # the first time here since the first world was cleared
		GreatDoor.play(self)

## The church without the stone table (Shrine.on): the screen as it was until the table is switched on. Goes when the table stays.
func _show_hub_sheet() -> void:
	Telemetry.where("church: doors")
	Sfx.ambience("amb.doors")   # the church of doors
	Sfx.music("mus.doors")
	if not Run.guest:
		Abbey.sync_debug_roster()
	Run.meta_load()
	if not Run.door_open(hub_world):
		hub_world = "drowned"
	var road_open := Run.all_cleared()
	# the rebuilt church (Cole, 2026-12-05): its nave as one ink picture (art/abbey_mock/room_bake.py church), every
	# world's door standing open on its world along the east wall, six below and nine on the gallery, the sealed door
	# among them and the crypt's door in the right wall. Each door is picked where it stands: hover rings it and names it,
	# the chosen one is ringed in light, a door not yet open is in shadow.
	var sub := "The chamber of doors. The road runs through them in order; each world points to the next." if not road_open else "The road is walked. Every door stands open; cast lots or choose."
	if Demo.active():
		sub = "Demo: only the first door opens here. The other fourteen worlds are in the full game, a free download on itch.io."
	# a redraw of the church already on show (a door picked, a suggestion come in) keeps what lives on it: the views
	# behind the doors go on where they are, and the ring and the words pass over instead of cutting
	var kept := {}
	var old_words: Control = null
	var was := ""
	if screen != null and is_instance_valid(screen) and screen.has_meta("church_doors"):
		was = String(screen.get_meta("church_doors"))
		for v in screen.get_children():
			if v is DoorVista:
				screen.remove_child(v)
				kept[v.world] = v
		old_words = screen.get_node_or_null("DoorWords")
		if old_words != null:
			screen.remove_child(old_words)
	_screen("Ostium", sub, CHURCH + "room.webp")
	screen.set_meta("church_doors", hub_world)
	var C: Dictionary = Data._load_json(CHURCH + "room.json")
	var spots: Dictionary = C.get("spots", {})
	var order: Array = Data.STORY.order
	var hover_name := _lbl("", Vector2.ZERO, Vector2(260, 26), 18, UiStyle.font_sc, UiStyle.CREAM)
	hover_name.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	hover_name.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.95))
	hover_name.add_theme_constant_override("shadow_outline_size", 6)
	hover_name.visible = false
	for i in order.size():
		var wk: String = order[i]
		var sp: Dictionary = spots.get("door_" + wk, {})
		if sp.is_empty():
			continue
		var at := Vector2(sp.at[0], sp.at[1])
		var sz := Vector2(sp.size[0], sp.size[1])
		var open := Run.door_open(wk)
		var chosen: bool = wk == hub_world
		var w: Dictionary = Data.WORLDS[wk]
		if not open:
			# not open yet: the doorway in shadow
			var sh := _church_img(CHURCH + "fill/door_%s.png" % wk, at, sz)
			sh.modulate = Color(0.02, 0.018, 0.035, 0.94)
		if sp.has("open"):
			# the world beyond, alive behind the doorway the picture leaves open (scripts/door_vista.gd)
			var going: bool = kept.has(wk)
			var vista: DoorVista = kept[wk] if going else DoorVista.new()
			kept.erase(wk)
			vista.position = Vector2(sp.open[0], sp.open[1])
			screen.add_child(vista)
			screen.move_child(vista, 0)   # behind the church
			if not going:
				vista.setup(wk, Vector2(sp.open[2], sp.open[3]))
			vista.glow(Color(1.1, 1.08, 1.04) if chosen else Color(0.82, 0.8, 0.78), not going)
		var rim := _church_img(CHURCH + "hover/door_%s.png" % wk, at, sz)
		rim.visible = chosen
		if chosen:
			# the chosen door ringed in candlelight, breathing
			rim.modulate = Color(1.0, 0.78, 0.4)
			if was != "" and was != wk:   # just picked: the pale ring of the hover warms to candlelight
				rim.modulate = Color.WHITE
				rim.create_tween().tween_property(rim, "modulate", Color(1.0, 0.78, 0.4), 0.45).set_trans(Tween.TRANS_SINE) \
					.finished.connect(_breathe.bind(rim))
			else:
				_breathe(rim)
		elif wk == was:   # let go: its ring dies down
			rim.visible = true
			rim.modulate = Color(1.0, 0.78, 0.4)
			var out := rim.create_tween()
			out.tween_property(rim, "modulate:a", 0.0, 0.45).set_trans(Tween.TRANS_SINE)
			out.tween_callback(func():
				rim.visible = false
				rim.modulate = Color.WHITE)
			rim.set_meta("out", out)
		var prev := Run.prev_on_road(wk)
		var tip := "%s\nAct %s · %s\n%s + %s · %s" % [w.name, ROMAN[int(w.act) - 1], w.act_name, w.pair[0].capitalize(), w.pair[1].capitalize(), w.conjunction]
		if not open:
			tip += "\n" + (Demo.LOCKED_NOTE if not Demo.world_in_demo(wk) else "Sealed. Clear %s to open it." % Data.WORLDS[prev].name)
		sugg_key = "door:" + wk
		sugg_label = w.name
		var box := _door_box(sp.poly)
		var hit := _btn("", box.position, box.size, func(): _pick_door(wk), null, tip)
		hit.flat = true
		var nm := "%s · %s" % [ROMAN[i], String(w.name).replace("The ", "")]
		hit.mouse_entered.connect(func():
			if rim.has_meta("out") and (rim.get_meta("out") as Tween).is_valid():
				(rim.get_meta("out") as Tween).kill()
				rim.modulate = Color.WHITE
			rim.visible = true
			hover_name.text = nm
			hover_name.add_theme_color_override("font_color", UiStyle.GOLD if Run.meta.cleared.has(wk) else UiStyle.CREAM)
			hover_name.position = Vector2(box.get_center().x - 130, box.end.y + 4)
			hover_name.visible = true)
		hit.mouse_exited.connect(func():
			rim.visible = chosen
			hover_name.visible = false)
		var sg := _suggested("door:" + wk)
		if sg != "":
			# a note pinned to the door: who would take it
			var pin := PanelContainer.new()
			pin.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 10, Vector2(8, 2)))
			pin.position = Vector2(box.get_center().x - 60, box.position.y - 34)
			pin.custom_minimum_size = Vector2(120, 0)
			pin.mouse_filter = Control.MOUSE_FILTER_IGNORE
			var pl := UiStyle.label(sg.replace("Suggested by ", ""), 14, UiStyle.font_sc, UiStyle.RED_D)
			pl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			pl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			pin.add_child(pl)
			screen.add_child(pin)
	# the crypt's door in the right wall: down to the combat tutorial, through the church itself (Cole, 2026-12-03)
	var cs: Dictionary = spots.get("crypt", {})
	if not cs.is_empty():
		var crim := _church_img(CHURCH + "hover/crypt.png", Vector2(cs.at[0], cs.at[1]), Vector2(cs.size[0], cs.size[1]))
		crim.visible = false
		var cbox := _door_box(cs.poly)
		var chit := _btn("", cbox.position, cbox.size, _go_crypt, null,
			"The crypt beneath the church\nCombat tutorial: four short fights that teach the Ordo, the kits and the courses, with a fixed company of Bulwark, Duelist and Elementalist." + ("\nNot open to a guest." if Run.guest else ""))
		chit.flat = true
		chit.disabled = Run.guest
		var cn := "Crypt · Tutorial"
		chit.mouse_entered.connect(func():
			crim.visible = true
			hover_name.text = cn
			hover_name.add_theme_color_override("font_color", UiStyle.GOLD if bool(Run.meta.get("crypt_done", false)) else UiStyle.CREAM)
			hover_name.position = Vector2(cbox.get_center().x - 130, cbox.end.y + 4)
			hover_name.visible = true)
		chit.mouse_exited.connect(func():
			crim.visible = false
			hover_name.visible = false)
	for v in kept.values():
		v.queue_free()
	hover_name.move_to_front()
	# the chosen door
	var w: Dictionary = Data.WORLDS[hub_world]
	_panel(Vector2(112, 702), Vector2(860, 286))
	var words := Control.new()
	words.name = "DoorWords"
	words.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen.add_child(words)
	if old_words != null and was != hub_world:   # another door: its words come up as the last ones go
		screen.add_child(old_words)
		old_words.name = "DoorWordsGone"
		old_words.create_tween().tween_property(old_words, "modulate:a", 0.0, 0.16).finished.connect(old_words.queue_free)
		words.modulate.a = 0.0
		var up := words.create_tween()
		up.tween_interval(0.08)
		up.tween_property(words, "modulate:a", 1.0, 0.28).set_trans(Tween.TRANS_SINE)
	elif old_words != null:
		old_words.free()
	var rulers: Array = w.bosses
	var rx := 672.0   # its rulers stand at the right, each with a face; what it is, at the left
	_lbl(w.name, Vector2(142, 728), Vector2(510, 42), 32, UiStyle.font_bl, UiStyle.RED_D, words)
	_lbl("Door %s · %s · %s and %s%s" % [ROMAN[int(w.story)], w.act_name, w.pair[0].capitalize(), w.pair[1].capitalize(), "  ·  cleared" if Run.meta.cleared.has(hub_world) else ""], Vector2(142, 770), Vector2(510, 24), 17, UiStyle.font_it, UiStyle.BROWN, words)
	var bl := _lbl(w.blurb, Vector2(142, 799), Vector2(510, 48), 18, UiStyle.font_rm, UiStyle.INK, words)
	var ry := 799.0 + bl.get_line_count() * bl.get_line_height() + 8.0
	_rich("[i][color=#7a2a1a]The road:[/color] %s[/i]" % w.lead, Vector2(142, ry), Vector2(510, 940.0 - ry), 17, words)
	_lbl("Ostia %d  ·  doors open %d of 15  ·  worlds cleared %d" % [Run.meta.ostia, 15 if road_open else Run.meta.doors.size(), Run.meta.cleared.size()], Vector2(142, 941), Vector2(510, 24), 16, UiStyle.font_sc, UiStyle.BROWN, words)
	var vr := ColorRect.new()
	vr.color = Color(UiStyle.INK, 0.35)
	vr.position = Vector2(rx - 16, 730)
	vr.size = Vector2(1, 232)
	vr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	words.add_child(vr)
	_lbl("Its rulers" if rulers.size() > 1 else "Its ruler", Vector2(rx, 734), Vector2(280, 26), 19, UiStyle.font_sc, UiStyle.RED_D, words)
	var rh := minf(58.0, 174.0 / maxf(1.0, rulers.size()))
	for k in rulers.size():
		var shut: bool = Demo.active() and hub_world == Demo.WORLD and String(rulers[k]) != Demo.RULER
		_ruler_thumb(String(rulers[k]), Vector2(rx, 763 + k * rh), Vector2(rh * 1.1, rh - 4), words)
		var rn := _lbl(Data.ENEMIES[rulers[k]].name + (" (full game)" if shut else ""), Vector2(rx + rh * 1.1 + 12, 763 + k * rh), Vector2(290 - rh * 1.1 - 12, rh - 4), 17, UiStyle.font_sc, UiStyle.INK if not shut else UiStyle.BROWN, words)
		rn.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	var names := []
	for k in w.foes + w.elites:
		names.append(Data.ENEMIES[k].name)
	var fl := _lbl("and %d kinds of foe within" % names.size(), Vector2(rx, 941), Vector2(280, 24), 16, UiStyle.font_it, UiStyle.BROWN, words)
	fl.mouse_filter = Control.MOUSE_FILTER_STOP
	fl.tooltip_text = ", ".join(names) + "."
	# one large action, the rest beneath it only when they apply, then the way out set quietly at the foot
	# (2026-12-04: seven equal buttons crowded this corner; "unlock all" moved to Settings as a playtest option)
	# a descent saved and left is still going (Cole, 2026-12-08): it is continued or given up from here, and no new one
	# sets out over it
	var underway := Run.has_save() and not Run.guest
	var row := []
	if underway:
		_go("Continue the descent", Vector2(1010, 736), Vector2(480, 76), _continue_run)
		row.append(["Abandon the descent", _abandon_ask, "Turn back for good. The company comes home more stressed, the descent pays only half its Ostia, and all but one of its finds are left behind. From a fight it is a rout, and costs more."])
	else:
		_go("Prepare the expedition", Vector2(1010, 736), Vector2(480, 76), show_prepare)
		var sc := screen
		Tutor.provide("prepare", func(_x: String) -> Rect2:   # the church's tip points at it
			return Rect2(screen.get_global_transform() * Vector2(1010, 736), Vector2(480, 76)) if is_instance_valid(sc) and sc == screen else Rect2())
	if road_open and not underway:
		row.append(["Cast lots", _cast_lots, "Choose a random door."])
	if OS.is_debug_build():
		row.append(["Practice a room", _practice, "Development builds only."])
	var rw: float = (480.0 - 10.0 * (row.size() - 1)) / maxf(1.0, row.size())
	for i in row.size():
		var b := _btn(String(row[i][0]), Vector2(1010 + i * (rw + 10.0), 824), Vector2(rw, 50), row[i][1], null, String(row[i][2]))
		b.add_theme_font_size_override("font_size", 19 if row.size() > 2 else 21)
	if Run.playtest_all():
		var pt := _lbl("Playtest: every calling and door unlocked (Settings)", Vector2(1010, 880), Vector2(480, 24), 15, UiStyle.font_it, UiStyle.GOLD)
		pt.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	# words on the dark floor, dressed as every other such word in the game: a stroke under the pointer, a hand on the way out
	var setb := _btn("Settings", Vector2(1030, 922), Vector2(150, 44), func():
		var sp := SettingsPanel.open(screen)
		sp.tree_exited.connect(func(): if is_instance_valid(self) and visible: show_hub.call_deferred()))
	var yard := _btn("Back to the yard", Vector2(1250, 922), Vector2(240, 44), func(): main._show_menu())
	for q in [setb, yard]:
		q.add_theme_font_size_override("font_size", 22)
	Ink.link(setb, false, true)
	Ink.link(yard, true, true)
	_toast(msg)
	msg = ""
	_send_church("doors")
	crypt_offer_open = false
	if Tutor.enabled() and not Run.guest and not bool(Run.meta.get("crypt_offered", false)):
		_crypt_offer()

# ------------------------------------------------------------------ the crypt beneath the church (data/crypt.json)
var crypt_offer_open := false

## The first time at the church: the Abbot offers the crypt before the doors. Either answer is final; the crypt stays
## open from its button.
func _crypt_offer() -> void:
	crypt_offer_open = true
	var from := screen.get_child_count()
	_dusk()
	_panel(Vector2(250, 230), Vector2(1100, 384))
	# the vignette: the stair down from the top, the Abbot's candle held out over it (a manuscript illustration)
	_tex("res://assets/art/ui/vignettes/crypt_offer.png", Vector2(280, 262), Vector2(512, 320))
	_keyline(Vector2(280, 262), Vector2(512, 320))
	_lbl("The crypt beneath the church", Vector2(820, 262), Vector2(500, 44), 30, UiStyle.font_bl, UiStyle.RED_D)
	_lbl("\u201cBefore you open a door, come down to the crypt with me. Rats and worse live under these flags, nothing the order cannot handle. Four short fights, and you will know the Ordo before it matters.\u201d\nThe Abbot", Vector2(820, 316), Vector2(500, 120), 18, UiStyle.font_it, UiStyle.INK)
	_btn("Go down to the crypt (combat tutorial)", Vector2(820, 446), Vector2(500, 60), _go_crypt, null, "A fixed company of Bulwark, Duelist and Elementalist. Full health between fights. The order pays %d Ostia the first time." % int(Data.CRYPT.get("gift", 30)))
	_btn("Skip it", Vector2(820, 520), Vector2(500, 60), _skip_crypt, null, "Tips will come in your first real fight instead. The crypt stays open: its side door is at the right end of the church.")
	_rise(from)

func _go_crypt() -> void:
	Run.meta.crypt_offered = true
	Run.meta_save()
	crypt_offer_open = false
	main.start_crypt()   # this screen stays up under the ink while the crypt's pictures load; the fight hides it

func _skip_crypt() -> void:
	Run.meta.crypt_offered = true
	Run.meta_save()
	crypt_offer_open = false
	UiFlair.pass_over(self)   # the sheet fades off the church
	show_hub()
	Tutor.offer("church")

func _practice() -> void:
	visible = false
	main._show_practice()

const CHURCH := "res://assets/art/hub/rooms/church/"
const CHURCH_T := "res://assets/art/hub/rooms/church_table/"   # the same church with the low stone table in its nave
const GO_AT := Rect2(1204, 850, 372, 70)   # the church's red button, right of the stone table
const LEAF := Vector2(20, 330)             # the chosen door's leaf: its left edge and its width
const LEAF_FOOT := 976.0
var leaf_open := true
var shrine: ShrineView = null              # leaning over the stone table
var shrine_kit: TableSet = null            # its pictures, held while the church is on show

## The low stone table in the nave (scripts/shrine.gd): what lies on it, the light round the chosen door's place, and a press leans in over it.
## Everyone may look for themselves, a guest too: nothing is chosen there.
func _stone_table(chose: String, hover_name: Label) -> void:
	if not Shrine.exists():
		return
	if shrine_kit == null and DisplayServer.get_name() != "headless":
		shrine_kit = ShrineView.open_kit()
	var t := Shrine.make("church")
	t.name = "StoneTable"
	screen.add_child(t)
	if chose != "":
		t.show_ring(chose)
		if not UiStyle.reduced_motion():
			_breathe(t.ring)
	var rim := Shrine.make("church")   # the light round the whole of it, while it is pointed at
	screen.add_child(rim)
	rim.bits.visible = false
	rim.lights.visible = false
	rim.flames.visible = false
	rim.ring.mesh = rim._of(["hover"])
	rim.ring.visible = false
	var n := Shrine.numbers()
	var poly := PackedVector2Array(n.outline.map(func(p): return Vector2(p[0], p[1])))
	var hit := ShrineView.Place.new()
	hit.name = "StoneTablePress"
	hit.flat = true
	hit.focus_mode = Control.FOCUS_NONE
	hit.set_meta("no_flair", true)
	for st in ["normal", "hover", "pressed", "disabled", "focus"]:
		hit.add_theme_stylebox_override(st, StyleBoxEmpty.new())
	var r := Rect2(poly[0], Vector2.ZERO)
	for p in poly:
		r = r.expand(p)
	for p in poly:
		hit.shape.append(p - r.position)
	hit.position = r.position
	hit.size = r.size
	hit.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	hit.pressed.connect(open_shrine)
	screen.add_child(hit)
	hit.mouse_entered.connect(func():
		rim.ring.visible = true
		hover_name.text = "Brought back: %d of %d" % [Trophies.count(), Trophies.total()]
		hover_name.add_theme_color_override("font_color", UiStyle.CREAM)
		hover_name.position = Vector2(r.get_center().x - 130, r.end.y + 1)
		hover_name.visible = true)
	hit.mouse_exited.connect(func():
		rim.ring.visible = false
		hover_name.visible = false)

## Its pictures are held only while the church is on show.
func _let_go_table() -> void:
	if shrine_kit != null:
		ShrineView.close_kit(shrine_kit)
		shrine_kit = null

func open_shrine() -> void:
	if (shrine != null and is_instance_valid(shrine)) or not Shrine.exists():
		return
	Telemetry.where("church: stone table")
	if shrine_kit == null:
		shrine_kit = ShrineView.open_kit()
	shrine = ShrineView.new().setup(self, shrine_kit)
	shrine.gone.connect(func():
		shrine = null
		Telemetry.where("church: doors"))
	add_child(shrine)

## The leaf of a door: its world, its road, its three rulers and which of them have been brought back.
func _door_leaf(wk: String) -> Control:
	var w: Dictionary = Data.WORLDS[wk]
	var words := Control.new()
	words.name = "DoorWords"
	words.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen.add_child(words)
	var x := LEAF.x + 22.0
	var tw := LEAF.y - 40.0
	var rulers: Array = w.bosses
	var bh := UiStyle.font_rm.get_multiline_string_size(w.blurb, HORIZONTAL_ALIGNMENT_LEFT, tw, 18).y
	var lh := UiStyle.font_it.get_multiline_string_size("The road: " + String(w.lead), HORIZONTAL_ALIGNMENT_LEFT, tw - 4.0, 17).y
	var hh := 112.0 + bh + lh + 136.0 + 56.0 * rulers.size()
	var y := LEAF_FOOT - hh
	_panel(Vector2(LEAF.x, y), Vector2(LEAF.y, hh), words)
	var fs := 28
	while fs > 20 and UiStyle.font_bl.get_string_size(w.name, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > tw + 4.0:
		fs -= 1
	_lbl(w.name, Vector2(x, y + 18), Vector2(tw + 8, 42), fs, UiStyle.font_bl, UiStyle.RED_D, words)
	var d := _lbl("Door %s · %s\n%s and %s%s" % [ROMAN[int(w.story)], w.act_name, w.pair[0].capitalize(), w.pair[1].capitalize(), "  ·  cleared" if Run.meta.cleared.has(wk) else ""], Vector2(x, y + 60), Vector2(tw, 44), 17, UiStyle.font_it, UiStyle.BROWN, words)
	d.add_theme_constant_override("line_spacing", -2)
	_lbl(w.blurb, Vector2(x, y + 112), Vector2(tw, bh + 4), 18, UiStyle.font_rm, UiStyle.INK, words)
	var ry := y + 112.0 + bh + 8.0
	_rich("[i][color=#7a2a1a]The road:[/color] %s[/i]" % w.lead, Vector2(x, ry), Vector2(tw, lh + 26.0), 17, words)
	var y2 := ry + lh + 30.0
	var hr := ColorRect.new()
	hr.color = Color(UiStyle.INK, 0.55)
	hr.position = Vector2(x, y2 - 8)
	hr.size = Vector2(tw, 1)
	hr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	words.add_child(hr)
	_lbl("Its rulers" if rulers.size() > 1 else "Its ruler", Vector2(x, y2), Vector2(tw, 26), 19, UiStyle.font_sc, UiStyle.RED_D, words)
	for k in rulers.size():
		var shut: bool = Demo.active() and wk == Demo.WORLD and String(rulers[k]) != Demo.RULER
		var ky := y2 + 30.0 + k * 56.0
		_ruler_thumb(String(rulers[k]), Vector2(x, ky), Vector2(62, 52), words)
		var nm := String(Data.ENEMIES[rulers[k]].name)
		var nf := 18
		while nf > 14 and UiStyle.font_sc.get_string_size(nm, HORIZONTAL_ALIGNMENT_LEFT, -1, nf).x > tw - 78.0:
			nf -= 1
		_lbl(nm, Vector2(x + 76, ky), Vector2(tw - 76, 28), nf, UiStyle.font_sc, UiStyle.INK if not shut else UiStyle.BROWN, words).vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		var got := Trophies.have(String(rulers[k]))
		_lbl("full game" if shut else ("brought back" if got else "not yet slain"), Vector2(x + 76, ky + 24), Vector2(tw - 76, 24), 16, UiStyle.font_it, UiStyle.RED_D if got else UiStyle.BROWN, words)
	var names := []
	for k in w.foes + w.elites:
		names.append(Data.ENEMIES[k].name)
	var y3 := y2 + 34.0 + rulers.size() * 56.0
	var fl := _lbl("and %d kinds of foe within" % names.size(), Vector2(x, y3), Vector2(tw, 24), 16, UiStyle.font_it, UiStyle.BROWN, words)
	fl.mouse_filter = Control.MOUSE_FILTER_STOP
	fl.tooltip_text = ", ".join(names) + "."
	_lbl("Ostia %d  ·  doors %d of 15  ·  cleared %d" % [Run.meta.ostia, 15 if Run.all_cleared() else Run.meta.doors.size(), Run.meta.cleared.size()], Vector2(x, y3 + 32), Vector2(tw, 24), 16, UiStyle.font_sc, UiStyle.BROWN, words)
	return words

## One of the church's baked overlays (a door's rim or its shadow), cut to its own box, in stage px.
func _church_img(path: String, at: Vector2, sz: Vector2) -> TextureRect:
	var t := TextureRect.new()
	t.texture = load(path)
	t.position = at
	t.size = sz
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen.add_child(t)
	return t

## A door's click box from its outline, a little inset so neighbours never overlap.
func _door_box(poly: Array) -> Rect2:
	var r := Rect2(Vector2(poly[0][0], poly[0][1]), Vector2.ZERO)
	for p in poly:
		r = r.expand(Vector2(p[0], p[1]))
	return r.grow(-2.0)

## The chosen door's ring, breathing like a candle.
func _breathe(rim: CanvasItem) -> void:
	var tw := rim.create_tween().set_loops()
	tw.tween_property(rim, "modulate:a", 0.55, 1.3).set_trans(Tween.TRANS_SINE)
	tw.tween_property(rim, "modulate:a", 1.0, 1.3).set_trans(Tween.TRANS_SINE)

func _pick_door(wk: String) -> void:
	if Shrine.on() and wk == hub_world and leaf_open and Run.door_open(wk):   # the same door again: its leaf is put away
		leaf_open = false
		show_hub()
		return
	if not Run.door_open(wk):
		UiFeel.holds()
		_toast(Demo.LOCKED_NOTE if not Demo.world_in_demo(wk) else "Sealed. Clear %s to open it." % Data.WORLDS[Run.prev_on_road(wk)].name)
		return
	hub_world = wk
	leaf_open = true
	show_hub()

## Cast Lots: once the road is walked, a random door (never the last world played), straight to preparation.
func _cast_lots() -> void:
	if not Run.all_cleared():
		return
	hub_world = Run.cast_lots()
	hub_endless = false
	msg = "The lots fall on %s." % Data.WORLDS[hub_world].name
	show_prepare()

var setting: SettingOut            # the table before the door, while it is shown (show_prepare, show_threshold)

func show_prepare() -> void:
	Telemetry.where("church: prepare")
	Tutor.event("place:prepare")
	Run.meta_load()
	# the table before the open door (Cole, 2026-12-30); the sheet below is what a door without its pictures falls back to
	var road: bool = hub_endless and Endless.open() and not main.coop.session()
	if SettingOut.has("great" if road else hub_world):
		if deck_view.is_empty() or not SettingOutPages.has_packs() or not SettingOutPages.decks(self):
			if road:
				SettingOutPages.endless(self)
			else:
				SettingOutPages.prepare(self)
		_toast(msg)
		msg = ""
		_send_church("prepare")
		Tutor.offer.call_deferred("prepare")
		return
	var w: Dictionary = Data.WORLDS[hub_world]
	var room: String = w.rooms[1]
	var bgp := "res://assets/art/rooms/%s_far.webp" % room
	if not ResourceLoader.exists(bgp):
		bgp = "res://assets/art/rooms/%s_far.png" % room
	var endless: bool = hub_endless and Endless.open() and not main.coop.session()
	if endless:
		bgp = CHURCH_T + "room.webp"   # no one world waits behind this sheet
	_next_place = "prepare:" + bgp
	_screen("", "", bgp, true)
	UiFlair.wipe(get_tree(), "prepare:" + bgp)
	# the writ: one sheet of parchment laid over the world's own backdrop
	var shade := ColorRect.new()
	shade.color = Color(0.08, 0.05, 0.03, 0.42)
	shade.size = size
	Stage.bleed(shade)
	screen.add_child(shade)
	_tex("res://assets/art/map/sheet.png", Vector2(46, 22), Vector2(1508, 940))
	# header cartouche: the world, its door and its two courses
	_tex("res://assets/art/map/cartouche.png", Vector2(470, 40), Vector2(660, 94))
	var t := _lbl(String(Data.SHAPES.shapes[Endless.SHAPE].name) if endless else String(w.name), Vector2(470, 50), Vector2(660, 70), 40, UiStyle.font_bl, UiStyle.RED_D)
	if _same:
		t.set_meta("no_flair", true)
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	t.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	var sub := _lbl("Every world in shuffled order, for as far as the company can go" if endless else "Door %s  ·  %s  ·  %s and %s, the %s" % [ROMAN[int(w.story)], w.act_name, String(w.pair[0]).capitalize(), String(w.pair[1]).capitalize(), w.conjunction],
		Vector2(300, 136), Vector2(1000, 26), 17, UiStyle.font_it, UiStyle.BROWN)
	sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var cols := [[110, 440, "The Endless Road" if endless else "The Prior's Commission"], [596, 452, "The Company"], [1094, 400, "Vows and Provisions"]]
	if not Data.SHAPES.shapes.has(hub_obj):
		hub_obj = "hunt"
	for c in cols:
		_lbl(c[2], Vector2(c[0], 178), Vector2(c[1], 30), 22, UiStyle.font_sc, UiStyle.INK)
		_rule(Vector2(c[0], 210), c[1], 1)
	_rule(Vector2(573, 186), 690, 1, true)
	_rule(Vector2(1071, 186), 690, 1, true)
	# --- the commission (Cole, 2026-12-02): the shape of the descent, then, for a Hunt, which ruler. The Prior's board
	# posts three shapes with a bonus each; the bonus shows on the shape it is posted for.
	if not Data.SHAPES.shapes.has(hub_obj):
		hub_obj = "hunt"
	var board := {}
	for b in Run.meta.get("board", []):
		board[String(b.shape)] = String(b.bonus)
	var sy := 222.0
	if Demo.active():
		hub_obj = "hunt"   # the demo is one Hunt
		for rh in Run.meta.roster:   # and its King, like half of his court, is weak to lightning: nobody is told to change from fire
			if Data.HEROES[rh.key].has("attuned") and not rh.has("attuned"):
				rh.attuned = Data.ELEMENTS.find("lightning")
	for k in ([] if endless else (["hunt"] if Demo.active() else Data.SHAPES.order)):
		var sh: Dictionary = Data.SHAPES.shapes[k]
		var on: bool = k == hub_obj
		var kk: String = k
		var tip: String = "%s\n%s\nBest for: %s." % [sh.name, String(sh.text).replace("Thirteen layers", "Eight layers") if Demo.active() else sh.text, sh.focus]
		if board.has(k):
			tip += "\nPosted by the Prior: " + String(Data.SHAPES.board.bonuses[board[k]].long)
		sugg_key = "shape:" + k
		sugg_label = String(sh.name)
		var sb := _btn("", Vector2(110, sy), Vector2(440, 60), func(): hub_obj = kk; show_prepare(), null, tip)
		Ink.row(sb, on)   # a line of the Prior's list, not a plate (review 2026-12-17)
		_lbl(sh.name, Vector2(124, sy + 5), Vector2(260, 26), 19, UiStyle.font_sc, UiStyle.RED_D if on else UiStyle.INK).mouse_filter = Control.MOUSE_FILTER_IGNORE
		var sg := _suggested("shape:" + k)
		_lbl(sg if sg != "" else (("%s · %s" % [sh.short, sh.focus]) if String(sh.short).to_lower().contains("layers") else "%s · %d layers · %s" % [sh.short, Run.layers_of(k), sh.focus]), Vector2(124, sy + 30), Vector2(420, 22), 16, UiStyle.font_sc if sg != "" else UiStyle.font_it, UiStyle.RED_D if sg != "" else UiStyle.BROWN).mouse_filter = Control.MOUSE_FILTER_IGNORE
		if board.has(k):
			var post := _lbl("Posted: " + String(Data.SHAPES.board.bonuses[board[k]].text), Vector2(330, sy + 6), Vector2(212, 22), 15, UiStyle.font_sc, UiStyle.RED_D)
			post.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
			post.mouse_filter = Control.MOUSE_FILTER_IGNORE
		sy += 67
	var shp: Dictionary = Data.SHAPES.shapes[hub_obj]
	var coms: Array = Data.COMMISSIONS.get(hub_world, [])
	if Demo.active():
		coms = coms.filter(func(c): return String(c.ruler) == Demo.RULER)
	var qy := sy + 40
	var writ := []   # [head, words, facts], set in the right column
	if endless:
		writ = EndlessUi.prepare(self, 110, 226, 440)
	elif hub_obj == "hunt" and not coms.is_empty():
		_lbl("Which ruler", Vector2(110, sy + 8), Vector2(440, 26), 18, UiStyle.font_sc, UiStyle.BROWN)
		var known := false
		for c in coms:
			if c.ruler == hub_commission:
				known = true
		if not known:
			hub_commission = coms[0].ruler
		var chosen: Dictionary = coms[0]
		for ci in coms.size():
			var c: Dictionary = coms[ci]
			var on: bool = c.ruler == hub_commission
			if on:
				chosen = c
			var y := qy + ci * 64
			sugg_key = "ruler:" + String(c.ruler)
			sugg_label = String(c.name)
			var b := _btn("", Vector2(110, y), Vector2(440, 57), func(): hub_commission = c.ruler; show_prepare(), null, c.text)
			Ink.row(b, on)
			_ruler_thumb(c.ruler, Vector2(118, y + 4), Vector2(56, 49))
			_lbl(c.name, Vector2(186, y + 5), Vector2(300, 26), 19, UiStyle.font_sc, UiStyle.RED_D if on else UiStyle.INK).mouse_filter = Control.MOUSE_FILTER_IGNORE
			var rsg := _suggested("ruler:" + String(c.ruler))
			_lbl(rsg if rsg != "" else "Rank %s of the world's rulers" % ROMAN[ci], Vector2(186, y + 30), Vector2(310, 22), 16, UiStyle.font_sc if rsg != "" else UiStyle.font_it, UiStyle.RED_D if rsg != "" else UiStyle.BROWN).mouse_filter = Control.MOUSE_FILTER_IGNORE
			if on:
				_tex("res://assets/art/ui/seal_door.png", Vector2(498, y + 9), Vector2(40, 40))
		var wy := qy + coms.size() * 64 + 6
		if Demo.active():
			_lbl(Demo.RULER_NOTE, Vector2(110, wy), Vector2(440, 44), 15, UiStyle.font_it, UiStyle.BROWN)
			wy += 50
		writ = ["The Prior's writ", "\u201c%s\u201d" % chosen.text, ""]
	else:
		# a shape with no ruler: what it is, how it ends, what it pays; it clears no world and opens no door
		writ = [String(shp.name), String(shp.text), "Ends at: %s. Best for: %s. No ruler waits: the world is not cleared and no door opens." % [shp.get("final_name", "the end of the road"), shp.focus]]
	# --- the company: oval portraits, name, calling, the reason they walk, stress and wounds
	var party := Abbey.party_heroes()
	_lbl("%d of %d" % [party.size(), int(Abbey.A.party_max)], Vector2(900, 182), Vector2(148, 26), 17, UiStyle.font_it, UiStyle.BROWN).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	for j in int(Abbey.A.party_max):
		var x := 596 + (j % 2) * 230
		var y := 220 + int(j / 2) * 242
		if j >= party.size():
			_tex("res://assets/art/ui/portraits/empty_oval.png", Vector2(x + 63, y), Vector2(96, 115)).modulate.a = 0.75
			_lbl("an empty place", Vector2(x, y + 118), Vector2(222, 24), 16, UiStyle.font_it, UiStyle.BROWN).horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			continue
		var h: Dictionary = party[j]
		_tex("res://assets/art/ui/portraits/%s_oval.png" % h.key, Vector2(x + 63, y), Vector2(96, 115))
		var nm := _lbl(h.name, Vector2(x, y + 115), Vector2(222, 28), 19, UiStyle.font_sc, UiStyle.INK)
		nm.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		var tunes: bool = Data.HEROES[h.key].has("attuned")
		var decks: bool = StarterDecks.choices(h).size() > 1
		# the six courses under a hero who attunes say what they are for
		var tuned := "begins attuned to %s" % String(Data.ELEMENTS[int(h.get("attuned", Data.HEROES[h.key].attuned))]).capitalize() if tunes else ""
		var cl := _lbl(("%s \u00b7 level %d" % [Data.HEROES[h.key].name, int(h.level)]) if not (tunes and decks) else "level %d \u00b7 %s" % [int(h.level), tuned], Vector2(x, y + 140), Vector2(222, 24), 16, UiStyle.font_it, UiStyle.BROWN)
		cl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		if h.get("lent", false):
			# one of the Prior's wardens (2026-12-21): the abbey's own plain deck, and no reason of their own
			var ls := _lbl("lent by the Prior for this descent", Vector2(x, y + 161), Vector2(222, 24), 15, UiStyle.font_it, UiStyle.RED_D)
			ls.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		elif decks:
			_deck_pick(h, Vector2(x, y + 161))   # the starting deck takes the line where the reason they walk sits
		else:
			var rs := _lbl("walks for %s" % String(h.reason).to_lower() if not tunes else tuned, Vector2(x, y + 161), Vector2(222, 24), 16, UiStyle.font_it, UiStyle.BROWN)
			rs.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		_icon_count("s_stress", "Stress %d" % int(h.stress), Vector2(x + 26, y + 184), UiStyle.RED_D if int(h.stress) >= 50 else UiStyle.BROWN)
		var inj: Array = h.get("injuries", [])
		if inj.is_empty():
			_lbl("unhurt", Vector2(x + 136, y + 184), Vector2(80, 24), 16, UiStyle.font_it, UiStyle.BROWN)
		else:
			_icon_count("broken_ribs", "%d wound%s" % [inj.size(), "" if inj.size() == 1 else "s"], Vector2(x + 122, y + 184), UiStyle.RED_D)
		if tunes:
			_attune_row(h, Vector2(x, y + 211))
	if party.size() < int(Abbey.A.party_min):
		_lbl("Too few. Choose the company at the cross in the garth.", Vector2(596, 876), Vector2(452, 30), 17, UiStyle.font_it, UiStyle.RED_D).horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	# --- vows and provisions
	var vows: Array = Run.meta.vows.filter(func(v): return Abbey._vow_index(v) < Run.asc_max())
	var vy := 226
	var any := false
	for a in Run.C.ascension:
		if vows.has(a.id):
			any = true
			_tex("res://assets/art/ui/seal_door.png", Vector2(1094, vy + 2), Vector2(26, 26))
			var vl := _lbl("%s. %s" % [a.name, a.text], Vector2(1128, vy), Vector2(366, 60), 15, UiStyle.font_it, UiStyle.INK)
			vy += max(34, int(vl.get_minimum_size().y) + 8)
	if not any:
		_lbl("No vows sworn. The descent is taken at its plainest.", Vector2(1094, vy), Vector2(400, 50), 16, UiStyle.font_it, UiStyle.BROWN)
		vy += 56
	else:
		_lbl("Vows pay: +%d%% Ostia, +%d%% experience." % [int(round((Run.vow_mult("ostia", vows.size()) - 1.0) * 100)), int(round((Run.vow_mult("xp", vows.size()) - 1.0) * 100))], Vector2(1094, vy), Vector2(400, 24), 15, UiStyle.font_sc, UiStyle.RED_D)
		vy += 30
	var p: Dictionary = Run.meta.provisions
	var py: int = max(vy + 14, 350)
	_lbl("Carried down", Vector2(1094, py), Vector2(400, 26), 17, UiStyle.font_sc, UiStyle.BROWN)
	# what the company actually goes down with: the order's issue plus anything bought, less what vows take
	var sd: Dictionary = Run.start_supplies_detail(vows, Endless.SHAPE if endless else hub_obj)
	var tot: Dictionary = sd.total
	var items := [["fl_heal", max(1, p.belt.size()), "flask", ""], ["rl_reliquary", Run.meta.carried.size(), "relic", ""],
		["food", tot.food, "bread", "food"], ["light", tot.light, "candles", "light"], ["medicine", tot.medicine, "tinctures", "medicine"], ["tools", tot.tools, "tools", "tools"]]
	for k in items.size():
		var it: Array = items[k]
		var ix := 1094 + (k % 3) * 134
		var iy := py + 32 + int(k / 3) * 74
		_tex("res://assets/art/icons/%s.png" % it[0], Vector2(ix, iy), Vector2(50, 50))
		var nl := _lbl("%d" % int(it[1]), Vector2(ix + 54, iy + 2), Vector2(70, 26), 20, UiStyle.font_sc, UiStyle.INK)
		var how: String = it[3]
		var note: String = it[2]
		if how != "":
			var b: int = int(sd.base[how])
			var bo: int = int(sd.bought[how])
			if bo > 0:
				note = "%s (+%d)" % [it[2], bo]
			nl.tooltip_text = "%d issued by the order%s." % [b, ("" if bo == 0 else ", %d bought in the Cellarium" % bo)]
			nl.mouse_filter = Control.MOUSE_FILTER_PASS
		_lbl(note, Vector2(ix + 54, iy + 26), Vector2(80, 22), 15, UiStyle.font_it, UiStyle.BROWN)
	_lbl("Totals for the descent: the order's issue plus what you bought.", Vector2(1094, py + 182), Vector2(400, 22), 15, UiStyle.font_it, UiStyle.BROWN)
	# the writ itself, on its own leaf under what is carried
	var ly := float(py) + 222.0
	if not writ.is_empty() and ly < 720.0:
		var leaf := _panel(Vector2(1094, ly), Vector2(400, 856 - ly))
		_lbl(writ[0], Vector2(1112, ly + 12), Vector2(364, 26), 18, UiStyle.font_sc, UiStyle.RED_D)
		var wl := _lbl(writ[1], Vector2(1112, ly + 42), Vector2(364, 40), 18, UiStyle.font_it, UiStyle.INK)
		var lh := 42.0 + wl.get_line_count() * wl.get_line_height() + 16.0
		if writ[2] != "":
			var fc := _lbl(writ[2], Vector2(1112, ly + lh - 4.0), Vector2(364, 40), 16, UiStyle.font_rm, UiStyle.BROWN)
			lh += fc.get_line_count() * fc.get_line_height() + 8.0
		leaf.size.y = lh   # as long as what is on it
	sugg_key = "go"
	sugg_label = "setting out now"
	var go := _btn("Descend", Vector2(612, 742), Vector2(420, 74), _begin_run)
	var gsg := _suggested("go")
	if gsg != "":
		var rl := _lbl(gsg.replace("Suggested by ", "Ready to descend: "), Vector2(596, 712), Vector2(452, 28), 17, UiStyle.font_sc, UiStyle.RED_D)
		rl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	go.add_theme_font_size_override("font_size", 32)
	UiStyle.red_button(go)
	go.disabled = go.disabled or party.size() < int(Abbey.A.party_min)
	_tex("res://assets/art/ui/seal_door.png", Vector2(580, 740), Vector2(76, 76))
	_btn("Back to the doors", Vector2(612, 834), Vector2(196, 40), show_hub)
	_btn("Back to the yard", Vector2(836, 834), Vector2(196, 40), func(): main._show_menu())
	if not deck_view.is_empty():
		_deck_chooser()
	_toast(msg)
	msg = ""
	_send_church("prepare")
	if not endless:   # its words are about the Prior's list, which an endless descent has not
		Tutor.offer.call_deferred("prepare")

## A writ that follows another of the same kind (the next unsealed card, Cole 2026-12-21: the ink wipe, the whole sheet
## settling and the title written out again, every card, was a burst of things at once and grated when clicked
## through). While set, _writ lays the sheet as it already lay: no ink, no settling, no rewriting. The screen that
## asked for it moves only what changed.
var _calm := false

## The writ layout shared by the commission, victory and spoils screens: the world's backdrop shaded, one parchment
## sheet, a cartouche with the title in blackletter, an italic line beneath. Returns nothing; draw on `screen`.
func _writ(title: String, sub: String, world := "", ink := "") -> void:
	var wk: String = world if world != "" else String(Run.r.get("world", hub_world)) if not Run.r.is_empty() else hub_world
	var room: String = Data.WORLDS[wk].rooms[1]
	var bgp := "res://assets/art/rooms/%s_far.webp" % room
	if not ResourceLoader.exists(bgp):
		bgp = "res://assets/art/rooms/%s_far.png" % room
	var place := "writ:%s|%s" % [title, sub]
	if _calm and _place.begins_with("writ:%s|" % title):
		_place = place   # the next card on the same sheet
	_next_place = place
	_screen("", "", bgp, true)
	if not _calm and spoils == null:
		UiFlair.wipe(get_tree(), place)
	var shade := ColorRect.new()
	shade.color = Color(0.08, 0.05, 0.03, 0.42)
	shade.size = size
	Stage.bleed(shade)
	screen.add_child(shade)
	if title == "":
		return   # untitled run screens (the map) bring their own sheet
	# the writ is laid on the table and its contents set out on it, a beat apart (2026-12-02)
	if not _calm and not _same:
		UiFlair.settle.call_deferred(screen, 2)
	_tex("res://assets/art/map/sheet.png", Vector2(46, 22), Vector2(1508, 940))
	# the title's cartouche sits wholly inside the sheet's ruled border (2026-12-10: it rode up over the torn top edge)
	_tex("res://assets/art/map/cartouche.png", Vector2(480, 64), Vector2(640, 86))
	if ink != "":
		for x in [384, 1136]:
			var em := _tex("res://assets/art/map/ink_%s.png" % ink, Vector2(x, 66), Vector2(80, 80))
			em.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
			em.modulate = Color(1, 1, 1, 0.85)
	var t := _lbl(title, Vector2(480, 72), Vector2(640, 66), 38, UiStyle.font_bl, UiStyle.RED_D)
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	t.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	if _calm or _same:
		t.set_meta("no_flair", true)   # the same title on the same sheet: it is not written out again
	if sub != "":
		var sl := _lbl(sub, Vector2(240, 150), Vector2(1120, 24), 17, UiStyle.font_it, UiStyle.BROWN)
		sl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER

## A counter with its icon, for gold, food and the like: icon then value, in small caps.
func _counter(icon_id: String, text: String, pos: Vector2, fs := 22) -> void:
	screen.add_child(UiStyle.icon_rect(icon_id, pos, fs + 18))
	var l := _lbl(text, pos + Vector2(fs + 24, 4), Vector2(220, fs + 12), fs, UiStyle.font_sc, UiStyle.INK)
	if text.is_valid_int():
		UiFeel.count(l, icon_id, int(text))

## What the company carries that this stop trades in, in one line at the sheet's top right, level with the title.
## what: [[icon id, count], ...]
func _purse(what: Array) -> void:
	UiStyle.load_fonts()
	var x := SHEET_R
	for k in range(what.size() - 1, -1, -1):
		var id := String(what[k][0])
		var t := str(what[k][1])
		var nw: float = UiStyle.font_it.get_string_size(id, HORIZONTAL_ALIGNMENT_LEFT, -1, 16).x
		x -= nw
		_lbl(id, Vector2(x, 97), Vector2(nw + 6, 24), 16, UiStyle.font_it, UiStyle.BROWN).autowrap_mode = TextServer.AUTOWRAP_OFF
		x -= 6.0
		var w: float = UiStyle.font_sc.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 22).x
		x -= w
		var l := _lbl(t, Vector2(x, 90), Vector2(w + 6, 34), 22, UiStyle.font_sc, UiStyle.INK)
		l.autowrap_mode = TextServer.AUTOWRAP_OFF
		UiFeel.count(l, id, int(what[k][1]))
		x -= 46.0
		var ic := UiStyle.icon_rect(id, Vector2(x, 86), 40)
		screen.add_child(ic)
		x -= 22.0

## A section heading on the sheet: small caps with a hairline rule running to the right.
func _section(text: String, pos: Vector2, w: float) -> void:
	_lbl(text, pos, Vector2(w, 26), 19, UiStyle.font_sc, UiStyle.RED_D)
	_rule(pos + Vector2(0, 30), w, 1)

## A hero's oval portrait with name beneath; darkened if dead.
func _oval(h: Dictionary, pos: Vector2, w: float, with_name := true) -> void:
	var por := _tex("res://assets/art/ui/portraits/%s_oval.png" % h.key, pos, Vector2(w, w * 1.2))
	if h.get("dead", false):
		por.modulate = Color(0.45, 0.4, 0.38, 1.0)
	_wear(por, h)
	if with_name:
		var nm := _lbl(h.name, pos + Vector2(-40, w * 1.2 + 2), Vector2(w + 80, 26), 17, UiStyle.font_sc, UiStyle.INK)
		nm.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER

## Layout margins (Cole, 2026-12-02: elements sat against the sheet's edge and read unbalanced). The sheet's inked
## rule runs at x 78 / 1522 and y 61 / 922; content stays inside SHEET_L..SHEET_R and above FOOT_Y.
## tests/margin_test.gd checks every screen against this.
const SHEET_L := 120.0
const SHEET_R := 1480.0
const FOOT_Y := 830.0
const FOOT_R := Vector2(1260, 830)
const FOOT_L := Vector2(120, 830)   # every way back stands foot left, every way on foot right or in the middle (2026-12-23)

## A button set as a quiet text link on the dark church wall: cream small capitals, gold under the cursor.
func _quiet(b: Button, right := false) -> void:
	b.flat = true
	for st in ["normal", "hover", "pressed", "focus", "disabled"]:
		b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
	b.alignment = HORIZONTAL_ALIGNMENT_RIGHT if right else HORIZONTAL_ALIGNMENT_LEFT
	b.add_theme_font_size_override("font_size", 22)
	b.add_theme_color_override("font_color", Color("e2d4b4"))
	b.add_theme_color_override("font_hover_color", Color("e3b65e"))
	b.add_theme_color_override("font_pressed_color", Color("c9973f"))
	b.add_theme_color_override("font_outline_color", Color(0.05, 0.03, 0.02, 0.85))
	b.add_theme_constant_override("outline_size", 6)

## The big red lacquer button that moves the run on.
func _go(text: String, pos: Vector2, sz: Vector2, cb: Callable) -> Button:
	var b := _btn(text, pos - Vector2(0, 10), sz, cb)   # lifted: the banner's tails hang below its box
	b.add_theme_font_size_override("font_size", 24)
	UiStyle.red_button(b)
	return b

## A bar (HP, stress) as liquid in a glass ampoule that seeps in when the screen opens, its number in ink on the paper
## beside it (review 2026-12-23: written over the glass it could not be read where the filling ends). `w` is the room
## for both. Returns the number's label.
func _tbar(pos: Vector2, w: float, frac: float, fill: String, text: String) -> Label:
	const BH := 26.0
	var kind := "stress" if fill == "bar_violet" else "hp"
	var tw := 84.0 if kind == "stress" else 68.0
	if w < 160.0:
		tw -= 10.0   # four heroes side by side: smaller figures, so the glass keeps its length
	var key := "%d,%d" % [int(pos.x), int(pos.y)]
	var was: float = _bar_was.get(key, -1.0) if _same else -1.0
	var bar := InkBar.make(kind, pos, Vector2(w - tw, BH), was if was >= 0.0 else frac, was < 0.0, kind == "hp" and frac <= 0.0)
	screen.add_child(bar)
	if was >= 0.0 and frac > 0.0:
		bar.set_value(clampf(frac, 0.0, 1.0))   # the screen is drawn again in place: the liquid moves from where it stood
	_bar_was[key] = clampf(frac, 0.0, 1.0)
	var l := _lbl(text, pos + Vector2(w - tw + 8, 1), Vector2(tw + 30, BH), 18 if w >= 160.0 else 15, UiStyle.font_sc, UiStyle.INK if kind == "hp" else Color("4a2f6b"))
	l.autowrap_mode = TextServer.AUTOWRAP_OFF
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	return l

## A texture laid on the current screen, scaled to the box.
func _tex(path: String, pos: Vector2, sz: Vector2) -> TextureRect:
	var tr := TextureRect.new()
	tr.texture = load(path) if ResourceLoader.exists(path) else null
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.stretch_mode = TextureRect.STRETCH_SCALE
	tr.position = pos
	tr.size = sz
	tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen.add_child(tr)
	return tr

## A thin ink rule, horizontal or vertical.
func _rule(pos: Vector2, length: float, thick: float, vertical := false) -> void:
	var r := ColorRect.new()
	r.color = Color(UiStyle.INK, 0.55)
	r.position = pos
	r.size = Vector2(thick, length) if vertical else Vector2(length, thick)
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen.add_child(r)

## A small status icon with its count beside it.
func _icon_count(icon: String, text: String, pos: Vector2, col: Color) -> void:
	_tex("res://assets/art/icons/%s.png" % icon, pos, Vector2(24, 24))
	_lbl(text, pos + Vector2(28, 0), Vector2(90, 24), 15, UiStyle.font_it, col)

## The course a hero who attunes (the Elementalist) starts the descent on (Cole, 2026-12-02: choose it against the
## world, rather than always beginning on fire). Six element marks; the chosen one sits in a ruled red frame. Kept on
## the hero at the abbey, so it stays chosen for the next descent too. In co-op, the hero's own player chooses.
func _attune_row(h: Dictionary, pos: Vector2) -> void:
	var now := int(h.get("attuned", Data.HEROES[h.key].attuned))
	var may := true
	var co: Coop = main.coop
	if co != null and co.session() and not co.is_host:
		may = co.owner_of_hero(h) == co.my_slot
	var x0 := pos.x + (222 - (6 * 30 + 5 * 4)) / 2.0
	for i in Data.ELEMENTS.size():
		var el: String = Data.ELEMENTS[i]
		var at := Vector2(x0 + i * 34, pos.y)
		if i == now:
			_tex("res://assets/art/ui/ink/ring_gilt.png", at - Vector2(5, 5), Vector2(40, 40))
		var b := TextureButton.new()
		b.texture_normal = load("res://assets/art/icons/e_%s.png" % el)
		b.ignore_texture_size = true
		b.stretch_mode = TextureButton.STRETCH_KEEP_ASPECT_CENTERED
		b.position = at
		b.size = Vector2(30, 30)
		b.modulate = Color.WHITE if i == now else Color(1, 1, 1, 0.6)
		b.focus_mode = Control.FOCUS_NONE
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND if may else Control.CURSOR_ARROW
		b.tooltip_text = ("Begins the descent attuned to %s." if i == now else "Begin the descent attuned to %s instead.") % el.capitalize() \
			+ "\nThe course carries from fight to fight below." + ("" if may else "\n%s chooses for this hero." % co.slot_name(co.owner_of_hero(h)))
		var hid := int(h.id)
		var ii := i
		if may:
			b.pressed.connect(func(): _set_attune(hid, ii))
			b.pivot_offset = Vector2(15, 15)
			_lift(b, 1.12, Color.WHITE)
		screen.add_child(b)

## A picture that is pressed grows a little under the pointer and brightens to `lit`, and eases back when it leaves.
func _lift(b: Control, by := 1.12, lit := Color.WHITE) -> void:
	var rest := b.modulate
	b.mouse_entered.connect(func():
		var tw := b.create_tween().set_parallel()
		tw.tween_property(b, "scale", Vector2(by, by), 0.14).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
		tw.tween_property(b, "modulate", lit, 0.14))
	b.mouse_exited.connect(func():
		var tw := b.create_tween().set_parallel()
		tw.tween_property(b, "scale", Vector2.ONE, 0.2).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
		tw.tween_property(b, "modulate", rest, 0.2))

## The starting deck a hero brings (Cole, 2026-12-08): the standard starter or a path deck bought at the Chapter
## House. One ruled line under the hero; a click moves to the next deck it owns, and the tooltip lists the ten cards.
## Kept on the hero for the next descent; in co-op the hero's own player chooses.
func _deck_pick(h: Dictionary, pos: Vector2) -> void:
	var ids := StarterDecks.choices(h)
	var now := String(h.get("start_deck", ""))
	if not ids.has(now):
		now = ""
	var may := true
	var co: Coop = main.coop
	if co != null and co.session() and not co.is_host:
		may = co.owner_of_hero(h) == co.my_slot
	var b := Button.new()
	b.text = "deck: %s  \u203a" % StarterDecks.name_of(now)
	b.flat = true
	b.position = pos + Vector2(21, -2)
	b.size = Vector2(180, 26)
	b.focus_mode = Control.FOCUS_NONE
	b.add_theme_font_override("font", UiStyle.font_it)
	b.add_theme_font_size_override("font_size", 15)
	b.add_theme_color_override("font_color", UiStyle.RED_D if now != "" else UiStyle.BROWN)
	b.add_theme_color_override("font_hover_color", UiStyle.RED_D)
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND if may else Control.CURSOR_ARROW
	var names := {}
	var cards: Array = StarterDecks.deck(now).get("cards", Data.HEROES[h.key].deck) if now != "" else Data.HEROES[h.key].deck
	for c in cards:
		names[Data.CARDS[c].name] = int(names.get(Data.CARDS[c].name, 0)) + 1
	var lines := []
	for n in names:
		lines.append(("%d\u00d7 %s" % [names[n], n]) if names[n] > 1 else String(n))
	b.tooltip_text = "Starting deck: %s\n%s\n\n%s" % [StarterDecks.name_of(now), ", ".join(lines),
		"Click to look through the decks this hero may bring (%d)." % ids.size() if may else "%s chooses for this hero. Click to look." % co.slot_name(co.owner_of_hero(h))]
	var hid := int(h.id)
	b.pressed.connect(func(): deck_view = {"hero": hid, "sel": now}; Sfx.play("ui.press"); show_prepare())
	screen.add_child(b)
	var rule := ColorRect.new()   # a hairline under it, so it reads as a choice and not a caption
	rule.color = Color(UiStyle.RED_D if now != "" else UiStyle.INK, 0.35)
	rule.position = pos + Vector2(51, 23)
	rule.size = Vector2(120, 1)
	rule.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen.add_child(rule)

## The deck chooser (Cole, 2026-12-09): a hero's decks side by side, each one's ten cards laid out to look at
## before it is brought. {"hero": roster id, "sel": the deck on show}; empty when closed.
var deck_view := {}

func _deck_chooser() -> void:
	var h: Dictionary = {}
	for rh in Run.meta.roster:
		if int(rh.id) == int(deck_view.hero):
			h = rh
	if h.is_empty():
		deck_view = {}
		return
	var ids := StarterDecks.choices(h)
	var now := String(h.get("start_deck", ""))
	if not ids.has(now):
		now = ""
	var sel := String(deck_view.get("sel", now))
	if not ids.has(sel):
		sel = now
	var may := true
	var co: Coop = main.coop
	if co != null and co.session() and not co.is_host:
		may = co.owner_of_hero(h) == co.my_slot
	_dusk()
	_panel(Vector2(170, 90), Vector2(1260, 820)).mouse_filter = Control.MOUSE_FILTER_STOP
	_lbl("%s%s starting deck" % [h.name, "'" if String(h.name).ends_with("s") else "'s"], Vector2(170, 110), Vector2(1260, 44), 32, UiStyle.font_bl, UiStyle.RED_D).horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_lbl("%s · level %d" % [Data.HEROES[h.key].name, int(h.level)], Vector2(170, 154), Vector2(1260, 24), 16, UiStyle.font_it, UiStyle.BROWN).horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	# the decks this hero may bring, down the left
	for i in ids.size():
		var id: String = ids[i]
		var nm := StarterDecks.name_of(id) + ("  (bringing)" if id == now else "")
		var db := Button.new()
		db.text = "   " + nm
		db.position = Vector2(206, 206 + i * 54)
		db.size = Vector2(250, 44)
		db.focus_mode = Control.FOCUS_NONE
		db.add_theme_font_override("font", UiStyle.font_sc)
		db.add_theme_font_size_override("font_size", 17)
		db.alignment = HORIZONTAL_ALIGNMENT_LEFT
		Ink.row(db, id == sel)
		for k in ["font_color", "font_pressed_color", "font_focus_color", "font_hover_pressed_color"]:
			db.add_theme_color_override(k, UiStyle.RED_D if id == sel else UiStyle.INK)
		db.add_theme_color_override("font_hover_color", UiStyle.RED_D)
		var did := id
		db.pressed.connect(func(): deck_view.sel = did; Sfx.play("ui.press"); show_prepare())
		screen.add_child(db)
	# the deck on show: its theme, what it means for the hero's path, its cards
	var theme := String(StarterDecks.deck(sel).get("theme", "")) if sel != "" else "The calling's own starter: a little of each path"
	_lbl(StarterDecks.name_of(sel), Vector2(490, 200), Vector2(900, 40), 28, UiStyle.font_sc, UiStyle.RED_D)
	var info := "[i]%s.[/i]" % theme
	var walk := String(h.get("subclass", ""))
	if walk != "" and int(h.level) >= 4:
		var dp := String(StarterDecks.deck(sel).get("path", "")) if sel != "" else ""
		var pn := String(Paths.path(walk).get("name", walk))
		if dp == "" or dp == walk:
			var md: Dictionary = Paths.path(walk).get("mastery", {})
			info += "\n%s walks the %s path. This deck [b]matches[/b] it: the passive runs a tier ahead, and at level 10, [i]%s[/i]: %s" % [h.name, pn, md.get("name", ""), md.get("text", "")]
		else:
			var hk := dp + ">" + walk
			var seen: bool = Run.meta.get("hybrids_seen", []).has(hk)
			info += "\n%s walks the %s path. This deck [b]crosses[/b] it: %s" % [h.name, pn,
				Paths.hybrid_text(hk) if seen else "a hybrid passive, found by walking it."]
	_rich(info, Vector2(490, 244), Vector2(900, 74), 16)
	var cards: Array = StarterDecks.deck(sel).get("cards", []) if sel != "" else Data.HEROES[h.key].deck
	var order := []
	var count := {}
	for c in cards:
		if not count.has(c):
			order.append(c)
		count[c] = int(count.get(c, 0)) + 1
	for j in order.size():
		var cx := 500.0 + (j % 5) * 178.0
		var cy := 330.0 + int(j / 5) * 262.0
		var cv := _card(order[j], Vector2(cx, cy), 0.92)
		if count[order[j]] > 1:
			_copies(cv, int(count[order[j]]))
	# bring it, or leave
	if may:
		var bring := Button.new()
		bring.text = "Bring this deck" if sel != now else "Bringing this deck"
		bring.disabled = sel == now
		bring.position = Vector2(206, 820)
		bring.size = Vector2(250, 56)
		bring.focus_mode = Control.FOCUS_NONE
		bring.add_theme_font_size_override("font_size", 20)
		UiStyle.red_button(bring)
		var hid := int(h.id)
		bring.pressed.connect(func(): deck_view = {}; _set_deck(hid, sel))
		screen.add_child(bring)
	else:
		_lbl("%s chooses for this hero." % co.slot_name(co.owner_of_hero(h)), Vector2(206, 850), Vector2(250, 40), 16, UiStyle.font_it, UiStyle.BROWN)
	var close := Button.new()
	close.text = "Close"
	close.position = Vector2(1250, 824)
	close.size = Vector2(150, 56)
	close.focus_mode = Control.FOCUS_NONE
	close.pressed.connect(func(): deck_view = {}; Sfx.play("ui.press"); show_prepare())
	screen.add_child(close)

func _set_deck(hid: int, id: String) -> void:
	for rh in Run.meta.roster:
		if int(rh.id) == hid:
			rh.start_deck = id
	Abbey.save()
	Sfx.play("ui.press")
	show_prepare()

func _set_attune(hid: int, el: int) -> void:
	if Abbey.is_warden(hid):
		Abbey.warden(hid)["attuned"] = el   # a warden is in no roster: the course is kept on the warden while they are lent
	for rh in Run.meta.roster:
		if int(rh.id) == hid:
			rh.attuned = el
	Abbey.save()
	show_prepare()

## The ruler's own figure, head and shoulders, as a small engraving beside its commission.
func _ruler_thumb(key: String, pos: Vector2, sz: Vector2, parent: Node = null) -> void:
	var path := "res://assets/art/rigs_li/%s/full.webp" % key
	if not ResourceLoader.exists(path):
		return
	var tex: Texture2D = load(path)
	var at := AtlasTexture.new()
	at.atlas = tex
	# the head and shoulders, framed on the rig's own canvas (full.webp can reach past it: data/rigs_li full_box)
	var j: Dictionary = Data._load_json(BoneRig.path_for(key)) if BoneRig.has_rig(key) else {}
	var cw := float(j.canvas[0]) if j.has("canvas") else float(tex.get_width())
	var ch := float(j.canvas[1]) if j.has("canvas") else float(tex.get_height())
	var fb: Array = j.get("full_box", [0, 0, 0, 0])
	var px: float = tex.get_width() / float(fb[2]) if float(fb[2]) > 0.0 else 1.0   # picture px per px of the rig's grid
	at.region = Rect2((cw * 0.12 - float(fb[0])) * px, (ch * 0.08 - float(fb[1])) * px, cw * 0.76 * px, ch * 0.62 * px)
	var tr := TextureRect.new()
	tr.texture = at
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	tr.position = pos
	tr.size = sz
	tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	(parent if parent != null else screen).add_child(tr)

func _asc_toggle(mid: String, on: bool) -> void:
	if on and not hub_asc.has(mid):
		hub_asc.append(mid)
	elif not on:
		hub_asc.erase(mid)

func _toggle_hero(key: String) -> void:
	if not Run.class_unlocked(key):
		UiFeel.holds()
		var t := Run.calling_task(key)
		if String(t.get("kind", "")) == "secret" or t.is_empty():
			_toast("This calling has not come to the abbey yet.")
		else:
			_toast("Not yet earned. %s (%d of %d). See the Chapter House, The Callings." % [String(t.text), min(Unlocks.progress(t), int(t.need)), int(t.need)])
		return
	if hub_party.has(key):
		if hub_party.size() > 2:
			hub_party.erase(key)
	elif hub_party.size() < 4:
		hub_party.append(key)
	var ordered := []
	for k in Data.CLASS_ORDER:
		if hub_party.has(k):
			ordered.append(k)
	hub_party = ordered
	show_prepare()

func _begin_run() -> void:
	var co: Coop = main.coop
	if co.session():
		if not co.is_host:
			return
		var missing := co.missing_heroes()
		if not missing.is_empty():
			_toast("%s has no hero yet. Give every player one at the company cross." % " and ".join(missing))
			return
	var endless: bool = hub_endless and Endless.open() and not co.session()
	var err := Abbey.start_descent(Endless.SHAPE if endless else hub_obj, hub_world, int(Time.get_unix_time_from_system()) % 1000000)
	if err != "":
		_toast(err)
		return
	if not endless and hub_obj == "hunt" and not Data.COMMISSIONS.get(hub_world, []).is_empty():
		Run.r.commission = hub_commission   # only a Hunt is sent after a ruler
		Run.save()
	WorldMap.warm(String(Run.r.get("world", "drowned")))
	UiFeel.forget()
	UiFeel.seal(104.0, Vector2(-1, -1), 0.06)
	Sfx.play("door.open")
	if co.session():
		co.set_out(false)   # every player goes down together; the map is drawn on each machine alike
		return
	show_map()

func _continue_run() -> void:
	if not Run.load_run():
		_toast("The save could not be read.")
		return
	Telemetry.run_resume()
	WorldMap.warm(String(Run.r.get("world", "drowned")))
	if main.coop.session():
		if main.coop.is_host:
			main.coop.set_out(true)   # the company goes down again together, where the host left off
		return
	resume_screen()

## Giving up a saved descent (Cole, 2026-12-08): asked once, with the cost spelt out, then the homecoming as a loss.
func _abandon_ask() -> void:
	var ab: Dictionary = Abbey.A.get("abandon", {})
	# the saved descent is read to say what turning back costs: a rout if it stands in a fight, and what it has found
	var loaded_here: bool = Run.r.is_empty()
	if loaded_here and not Run.load_run():
		_toast("The save could not be read.")
		return
	if Endless.on() and String(Run.r.get("outcome", "")) == "victory":
		show_map()   # at a mark there is nothing to give up: it offers the way home itself
		return
	var rout := Run.in_fight()
	var found: Array = [] if rout else Run.finds()
	var keep := [0 if not found.is_empty() else -1]   # which find comes home (boxed, so the buttons below share it)
	var from := screen.get_child_count()
	var dim := _dusk()
	var p := _panel(Vector2(360, 250), Vector2(880, 500))
	p.mouse_filter = Control.MOUSE_FILTER_STOP
	var parts: Array = [dim, p]
	var t := _lbl("Break and run?" if rout else "Abandon the descent?", Vector2(400, 280), Vector2(800, 50), 34, UiStyle.font_bl, UiStyle.RED_D)
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	parts.append(t)
	var pct := int(round(float(ab.get("ostia_mult", 0.5)) * 100))
	var body := ""
	if rout:
		body = "The company is in a fight, and leaving it is a rout. The foes strike as it flees: every blow they are about to deal lands first. Any hero left at Death's Door comes home Shattered, and one who falls stays fallen. Every hero who lives comes home with %d more stress, and everything found below is left behind.\n\nThe order pays %d%% of the Ostia the descent would have paid and Fenn gives half for its gold. No vow is honoured. What the heroes learned stays with them." % [int(ab.get("rout_stress", 35)), pct]
	else:
		body = "The company turns back and climbs home. The descent ends as a loss: nothing more is won below, and every hero who went comes home with %d more stress. Of everything found below, one thing comes home and the rest is left behind.\n\nThe order pays %d%% of the Ostia the descent would have paid and Fenn gives half for its gold. No vow is honoured. What the heroes learned stays with them, and those who fell stay fallen." % [int(ab.get("stress", 20)), pct]
	if Endless.on():
		body = body.replace("everything found below", "everything found since the last waystone").replace("The descent ends as a loss: nothing", "Nothing").replace("the Ostia the descent would have paid", "what this world has earned")
		body += "\n\n[color=#9c3d2b]What was banked at the last waystone comes home whole.[/color]"
	elif Run.pressed_on():
		body += "\n\n[color=#9c3d2b]This is the second descent: the first one's Ostia are halved too. Its Tooth and doors are kept.[/color]"
	parts.append(_rich("[center]%s[/center]" % body, Vector2(410, 340), Vector2(780, 230), 17 if Run.pressed_on() or Endless.on() else 19))
	var close := func(): _sink(parts)
	if not found.is_empty():
		# one find comes home: the button names it, and each press moves on to the next
		var kb := _btn("", Vector2(450, 580), Vector2(700, 48), func(): pass, null, "The one thing the company carries home. Press to choose another.")
		var name_it := func():
			kb.text = "Bring home: %s  (%d of %d)" % [String(found[keep[0]].name), keep[0] + 1, found.size()]
		name_it.call()
		kb.pressed.connect(func():
			keep[0] = (keep[0] + 1) % found.size()
			name_it.call())
		parts.append(kb)
	var turn := func():
		close.call()
		if Run.abandon(keep[0]):
			show_end()
		else:
			_toast("The save could not be read.")
	var keep_on := func():
		close.call()
		if loaded_here:
			Run.r = {}   # the descent stays saved and unread, as it was before this sheet opened
	# red is for the one that cannot be undone, and it stands aside; the safe way is in the middle
	var tb := _btn("Break and run" if rout else "Turn back", Vector2(930, 662), Vector2(250, 54), turn, null, "End the descent now, with the cost above.")
	UiStyle.red_button(tb)
	parts.append(tb)
	parts.append(_btn("Keep the descent", Vector2(430, 660), Vector2(440, 60), keep_on, null, "Leave it saved, to continue later."))
	_rise(from)

## Where a saved descent picks up: the room being resolved, or the map.
func resume_screen() -> void:
	WorldMap.warm(String(Run.r.get("world", "drowned")))
	if Run.r.get("resolving", "") != "":
		_enter(Run.node(Run.r.resolving))
	else:
		show_map()

# ================================================================== map
func _header(parent: Control, at := Vector2(60, 20)) -> void:
	var r := Run.r
	var sup: Dictionary = r.supplies
	var obj: Dictionary = Run.shape()
	var extra := ""
	if obj.has("pilgrim"):
		extra = " · pilgrim heart %d of %d" % [int(r.pilgrim), int(obj.pilgrim)]
	if Endless.on():
		extra = " · " + EndlessUi.where()
	if Run.pressed_on():
		extra += " · [color=#9c3d2b]second descent[/color]"
	var I := func(k: String) -> String: return UiStyle.icon_tag(k, 26)
	var line := _rich("[b]%s[/b] · %s%s\n%s gold [b]%d[/b]   %s food [b]%d[/b]   %s light [b]%d[/b]   %s medicine [b]%d[/b]   %s tools [b]%d[/b]   ·   doom [b]%d[/b] (level %d)%s" %
		[Data.ENEMIES[r.commission].name if Endless.on() else ((obj.name + ": " + Data.ENEMIES[r.commission].name) if Run.shape_id() == "hunt" and String(r.get("commission", "")) != "" and Data.ENEMIES.has(r.commission) else obj.name), Run.world_name(), extra, I.call("gold"), r.gold, I.call("food"), sup.food, I.call("light"), sup.light, I.call("medicine"), sup.medicine, I.call("tools"), sup.tools, r.doom, Run.doom_level(), "   ·   [color=#9c3d2b]darkness: foes +1 Might[/color]" if sup.light <= 0 else ""],
		at, Vector2(1100, 60), 17, parent)
	UiFeel.count_in(line, {"gold": ["gold [b]%d[/b]", r.gold], "food": ["food [b]%d[/b]", sup.food], "light": ["light [b]%d[/b]", sup.light],
		"medicine": ["medicine [b]%d[/b]", sup.medicine], "tools": ["tools [b]%d[/b]", sup.tools]}, 0.35)
	var rl := []
	for id in r.relics:
		rl.append(UiStyle.icon_tag(id, 24) + " " + Run.C.relics[id].name)
	_rich("[i]relics (%d/%d):[/i] %s" % [r.relics.size(), Run.relic_cap(), ", ".join(rl) if rl.size() > 0 else "none"], at + Vector2(0, 52), Vector2(1100, 26), 15, parent)

## A square picture centred on c, inside another control.
func _tex_in(parent: Control, path: String, c: Vector2, px: float) -> TextureRect:
	var t := TextureRect.new()
	t.texture = load(path)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.size = Vector2(px, px)
	t.position = c - t.size / 2.0
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(t)
	return t

const MAP_INK := Color("2b1d12")
const MAP_RUB := Color("9c3d2b")
const LEGEND := [["start", "Threshold"], ["combat", "Fight"], ["elite", "Elite"], ["event", "Event"], ["merchant", "Merchant"], ["shrine", "Shrine"],
	["camp", "Field camp"], ["hidden", "Cache"], ["waypoint", "Waypoint"], ["boss", "The ruler"], ["unknown", "Unscouted"]]

func _ink(id: String) -> Texture2D:
	var p := "res://assets/art/map/ink_%s.png" % id
	return load(p) if ResourceLoader.exists(p) else null

## A road drawn by hand: a gentle bow between two rooms, a little tremor in the pen, stopping short of each icon.
func _road(a: Vector2, b: Vector2, seed_s: String, clear := 34.0, every := 0.0) -> PackedVector2Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = hash(seed_s)
	var d := b - a
	var nrm := Vector2(-d.y, d.x).normalized()
	var c := (a + b) / 2 + nrm * rng.randf_range(-0.12, 0.12) * d.length()
	var pts := PackedVector2Array()
	var t0 := minf(0.4, clear / d.length())
	var steps := 22 if every <= 0.0 else clampi(int(d.length() * (1.0 - 2.0 * t0) / every), 2, 22)   # a short road is not a shiver
	for i in steps + 1:
		var t: float = lerp(t0, 1.0 - t0, float(i) / steps)
		var q: Vector2 = a.lerp(c, t).lerp(c.lerp(b, t), t)
		pts.append(q + Vector2(rng.randf_range(-1.1, 1.1), rng.randf_range(-1.1, 1.1)))
	return pts

func _dashes(cv: Control, pts: PackedVector2Array, col: Color, w: float, on: float, off: float) -> void:
	var acc := 0.0
	var drawing := true
	for i in pts.size() - 1:
		var p: Vector2 = pts[i]
		var q: Vector2 = pts[i + 1]
		var seg := p.distance_to(q)
		var s0 := 0.0
		while s0 < seg:
			var left := (on if drawing else off) - acc
			var s1: float = min(seg, s0 + left)
			if drawing:
				cv.draw_line(p.lerp(q, s0 / seg), p.lerp(q, s1 / seg), col, w, true)
			acc += s1 - s0
			s0 = s1
			if acc >= (on if drawing else off) - 0.01:
				acc = 0.0
				drawing = not drawing

## The rubric ring a scribe draws round the rooms the company may enter next: a loop that overshoots its start.
func _ring(cv: Control, c: Vector2, r: float, col: Color, seed_s: String, frac := 1.0) -> void:
	var pts := _ring_line(c, r, seed_s, frac)
	if pts.size() > 1:
		cv.draw_polyline(pts, col, 3.0, true)

func _ring_line(c: Vector2, r: float, seed_s: String, frac := 1.0) -> PackedVector2Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = hash(seed_s)
	var a0 := rng.randf() * TAU
	var ph := rng.randf() * TAU
	var pts := PackedVector2Array()
	for i in int(49 * clamp(frac, 0.0, 1.0)):
		var a := a0 + float(i) / 48.0 * TAU * 1.12
		var rr := r + sin(a * 3.0 + ph) * 2.2 + float(i) / 48.0 * 3.0
		pts.append(c + Vector2(cos(a), sin(a) * 0.92) * rr)
	return pts

## Paints a figure in the chart's two inks, so a ruler drawn in colour sits on the sheet as an engraving would.
func _sepia() -> ShaderMaterial:
	var sh := Shader.new()
	sh.code = """shader_type canvas_item;
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	float g = dot(c.rgb, vec3(0.3, 0.59, 0.11));
	vec3 ink = vec3(0.17, 0.11, 0.07);
	vec3 wash = vec3(0.72, 0.6, 0.45);
	COLOR = vec4(mix(ink, wash, smoothstep(0.05, 0.75, g)), c.a);
}"""
	var m := ShaderMaterial.new()
	m.shader = sh
	return m

## The road just walked is inked in as the screen opens, then the rings after it.
func _start_quill(roads: Control) -> void:
	if _quill_tw != null and _quill_tw.is_valid():
		_quill_tw.kill()
	if _quill_at == String(Run.r.at):
		_quill = 1.0   # drawn again before the pen was done: the road and the rings stand finished
	else:
		_quill_at = String(Run.r.at)
		_quill = 0.0
		_roads = roads   # held here, not in the tween, which can outlive the chart
		_quill_tw = create_tween()
		_quill_tw.tween_interval(0.25)
		_quill_tw.tween_method(func(v: float):
			_quill = v
			if is_instance_valid(_roads):
				_roads.queue_redraw(), 0.0, 1.0, 1.3).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)

## Co-op: anyone may chart a course on the sheet, in their ink (Cole, 2026-12-02); the host moves the company.
func _lay_ink(chart: Control) -> void:
	map_ink = _ChartInk.new()
	map_ink.ui = self
	map_ink.size = size
	chart.add_child(map_ink)

## What a room on the map says and does: its words, its sounds, the way there.
func _room_button(b: TextureButton, id: String, n: Dictionary, ruler: String, live: bool) -> void:
	var info: Array = TYPE_INFO.get(n.type, ["?", "?", "6f5036"])
	var shown: bool = n.revealed or n.visited
	var back_tip: String = "  (back along the road)" if live and int(n.layer) < Run.current_layer() else ""
	b.tooltip_text = (("The ruler: " + Data.ENEMIES[ruler].name) if n.type == "boss" and ruler != "" and Data.ENEMIES.has(ruler) else "") + ("%s%s%s" % [info[0] if not (n.type == "boss" and ruler != "") else "", (" (%s)" % n.final_name) if n.get("final", false) else "", " · corrupted by the rising water" if n.get("corrupted", false) else ""]) + back_tip if shown else "Unscouted" + back_tip
	if not b.disabled:
		_lift(b, 1.14)
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	var nid: String = id
	b.set_meta("sfx_hover", "map.node.hover")
	b.set_meta("sfx_press", "map.node.select")
	b.pressed.connect(_act(func(): _enter(Run.move_to(nid)), "node:" + nid))

## The line on the table under the sheet: what to do here.
func _map_foot(y := 930.0) -> void:
	var how := "Choose the next room (ringed in red), ahead or back along a road to a room not yet entered. Each step costs food and advances the doom clock; light burns every %s. Scouting reveals %d more columns for %d light." % ["step" if int(Run.shape().get("light_every", 2)) == 1 else "second step", int(Run.shape().get("scout_reveal", 3)), Run.scout_cost()]
	if _lock():
		how = "Drag across the chart to draw a course in your ink; right-click to wipe your lines. %s the next room." % ("You choose" if main.coop.is_host else main.coop.slot_name(1) + " chooses")
	var hl := _lbl(how, Vector2(60, y), Vector2(1480, 40), 18, UiStyle.font_it, Color("e9dcba"))   # on the dark table, not the sheet (brighter and a size up: it read faint)
	hl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	hl.add_theme_color_override("font_outline_color", Color(0.05, 0.03, 0.02, 0.8))
	hl.add_theme_constant_override("outline_size", 4)
	_toast(msg)
	msg = ""

func show_map() -> void:
	Telemetry.where("descent: map")
	if _lock() and main.coop.is_host:
		main.coop.at_crossroads()   # anyone waiting to come down joins here, before anything is drawn or rolled
	if Run.r.outcome != "":
		# a won descent's last fight still pays its spoils (the ruler's relic, gear, runes, level-up choices) before
		# the end screen; they used to be queued and then skipped
		if Run.r.outcome == "victory" and not Run.r.pending.is_empty():
			show_reward()
			return
		if Endless.on() and Run.r.outcome == "victory":
			EndlessUi.mark(self)   # a ruler down on the endless road: home, or a vow and the next world
			return
		if Run.can_press_on() and not main.coop.session():
			show_threshold()   # a won first descent: home, or press on (co-op goes home for now)
			return
		show_end()
		return
	main.warm_company()   # the heroes' pictures and their cards' art start loading now, ahead of the next fight
	if FightLoad.background and not Demo.web() and MerchantTable.on() and Run.next_nodes().any(func(q): return Run.node(q if q is String else String(q.id)).get("type", "") == "merchant"):
		FightLoad.want(MerchantTable.pictures(String(Run.r.get("world", "drowned"))))
	Tutor.offer.call_deferred("map")
	var wk: String = String(Run.r.get("world", "drowned"))
	Sfx.world(wk)
	Sfx.ambience("amb." + wk)
	Sfx.music("mus.map." + wk)
	if not Run.r.pending.is_empty():
		show_reward()
		return
	var fresh := screen_kind != "map"
	_screen()
	screen_kind = "map"
	# the table the chart is unrolled on, wider and taller than the stage so any window is filled
	# (tools/art/inksdf/table.cpp)
	var own := WorldMap.has(wk)   # every world's map is a thing of its own (world_map.gd); below, the one chart of before
	if own:
		WorldMap.warm(wk)
		_tex("res://assets/art/map/table.webp", Vector2(-400, -120), Vector2(2400, 1240)).modulate = Color(0.86, 0.84, 0.86)
	else:
		_tex("res://assets/art/map/table.webp", Vector2(-400, -120), Vector2(2400, 1240))
	var top := _panel(Vector2(16, 8), Vector2(1568, 92))
	top.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_header(screen)
	_btn("The company", Vector2(1180, 16), Vector2(170, 40), show_roster)
	_btn("Scout (%d light)" % Run.scout_cost(), Vector2(1360, 16), Vector2(200, 40), func(): _toast("" if Run.scout() else "Not enough light."); show_map())
	Ink.link(_btn("Save and leave", Vector2(1360, 70), Vector2(200, 28), func(): Run.save(); main._show_menu()), true, false)
	# the chart: one sheet of the kingdom, inked as the company walks it
	var chart := Control.new()
	chart.size = size
	chart.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if UiStyle.dark:
		chart.modulate = Color(0.8, 0.76, 0.7)
	screen.add_child(chart)
	if own:
		WorldMap.lay(self, chart, wk, fresh)
		_map_foot(937.0)   # clear of what hangs below the sheet: ice, fur, fringe
		return
	# the old folded chart, then what its maker inked there for this world: coast, hills and what lives in them
	# (tools/art/chart/chart.py; the other screens are written on the plain sheet, sheet.png)
	for pic in ["chart", "land/" + wk]:
		var pth := "res://assets/art/map/%s.webp" % pic
		if not ResourceLoader.exists(pth):
			continue
		var sheet := TextureRect.new()
		sheet.texture = load(pth)
		sheet.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		sheet.position = Vector2(20, 104)
		sheet.size = Vector2(1560, 812)
		sheet.mouse_filter = Control.MOUSE_FILTER_IGNORE
		chart.add_child(sheet)
	var cart := TextureRect.new()
	cart.texture = load("res://assets/art/map/cartouche.png")
	cart.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	cart.position = Vector2(540, 120)
	cart.size = Vector2(520, 74)
	cart.mouse_filter = Control.MOUSE_FILTER_IGNORE
	chart.add_child(cart)
	var ttl := _lbl(Run.world_name(), Vector2(560, 128), Vector2(480, 56), 34, UiStyle.font_bl, MAP_RUB, chart)
	ttl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	ttl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	ttl.autowrap_mode = TextServer.AUTOWRAP_OFF
	var rose := TextureRect.new()
	rose.texture = _ink("compass")
	rose.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	rose.position = Vector2(66, 722)
	rose.size = Vector2(106, 106)
	rose.mouse_filter = Control.MOUSE_FILTER_IGNORE
	rose.modulate = Color(1, 1, 1, 0.85)
	chart.add_child(rose)
	var nodes: Dictionary = Run.r.map.nodes
	# the chart's rooms keep clear of the sheet's rule (Cole, 2026-12-02): the first column sat against the left edge
	var pos := func(n: Dictionary) -> Vector2: return Vector2(150 + n.layer * (1300.0 / (Run.layers() - 1)), 116 + n.x * 790)
	var nexts := Run.next_nodes()
	# the vellum is scraped back under every mark, so no coast or hill runs through one
	for id in nodes:
		var n0: Dictionary = nodes[id]
		var sc := _tex_in(chart, "res://assets/art/map/scrape.png", pos.call(n0), 132.0 if n0.revealed or n0.visited else 104.0)
		sc.modulate.a = 0.95 if n0.revealed or n0.visited else 0.8
	var roads := Control.new()
	roads.size = size
	roads.mouse_filter = Control.MOUSE_FILTER_IGNORE
	chart.add_child(roads)
	roads.draw.connect(func():
		for id in nodes:
			var n: Dictionary = nodes[id]
			var seen: bool = n.revealed or n.visited
			for l in n.links:
				var m: Dictionary = nodes[l]
				var pts := _road(pos.call(n), pos.call(m), String(id) + String(l))
				if n.visited and m.visited:
					if l == Run.r.at and _quill < 1.0:
						# the road just walked is inked in as the screen opens, a wet blot at the nib
						var k := int(max(2.0, pts.size() * _quill))
						var part := pts.slice(0, k)
						roads.draw_polyline(part, MAP_INK, 3.4, true)
						roads.draw_circle(part[part.size() - 1], 3.2, MAP_INK)
					else:
						roads.draw_polyline(pts, MAP_INK, 3.4, true)
				elif id == Run.r.at or (l == Run.r.at and nexts.has(id)):   # the roads open from here, a road back included
					_dashes(roads, pts, MAP_RUB, 3.0, 11.0, 7.0)
				elif seen and (m.revealed or m.visited):
					_dashes(roads, pts, Color(MAP_INK, 0.62), 2.0, 6.0, 7.0)
				else:
					_dashes(roads, pts, Color(MAP_INK, 0.28), 1.6, 3.0, 9.0)
		for id in nexts:
			_ring(roads, pos.call(nodes[id]), 38.0, MAP_RUB, String(id), clamp((_quill - 0.55) / 0.45, 0.0, 1.0))
	)
	_start_quill(roads)
	if _lock():
		_lay_ink(chart)
	var ruler: String = String(Run.r.get("commission", ""))
	for id in nodes:
		var n: Dictionary = nodes[id]
		var info: Array = TYPE_INFO.get(n.type, ["?", "?", "6f5036"])
		var shown: bool = n.revealed or n.visited
		var c: Vector2 = pos.call(n)
		if shown and n.get("corrupted", false):
			var st := TextureRect.new()
			st.texture = _ink("stain")
			st.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			st.size = Vector2(96, 96)
			st.position = c - st.size / 2
			st.mouse_filter = Control.MOUSE_FILTER_IGNORE
			chart.add_child(st)
		var big: bool = n.type in ["boss", "waypoint", "start"]
		var b := TextureButton.new()
		b.texture_normal = _ink(n.type if shown else "unknown")
		if b.texture_normal == null:
			b.texture_normal = _ink("unknown")
		b.ignore_texture_size = true
		b.stretch_mode = TextureButton.STRETCH_KEEP_ASPECT_CENTERED
		b.size = Vector2(86, 86) if big and shown else (Vector2(70, 70) if shown else Vector2(56, 56))
		b.position = c - b.size / 2
		b.pivot_offset = b.size / 2
		b.focus_mode = Control.FOCUS_NONE
		b.disabled = not nexts.has(id)
		if n.visited and id != Run.r.at:
			b.modulate = Color(1, 1, 1, 0.42)
		elif not shown:
			b.modulate = Color(1, 1, 1, 0.7)
		_room_button(b, id, n, ruler, nexts.has(id))
		chart.add_child(b)
		if shown and n.get("final", false):
			# the end of a shape without a ruler: the reliquary, the gauntlet, the deepest cache, the gate
			var fin := _lbl(String(n.final_name), c + Vector2(-80, 40), Vector2(160, 44), 17, UiStyle.font_sc, MAP_RUB, chart)
			fin.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		if n.type == "boss" and shown:
			# the commission's ruler waits at the end of the road, drawn standing beside the throne
			if ruler != "" and ResourceLoader.exists("res://assets/art/rigs_li/%s/full.webp" % ruler):
				var fig := TextureRect.new()
				fig.texture = load("res://assets/art/rigs_li/%s/full.webp" % ruler)
				fig.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
				fig.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
				fig.size = Vector2(130, 130)
				fig.position = c + Vector2(-65, -176)
				fig.mouse_filter = Control.MOUSE_FILTER_IGNORE
				fig.material = _sepia()
				chart.add_child(fig)
			var nm := _lbl(Data.ENEMIES[ruler].name if ruler != "" and Data.ENEMIES.has(ruler) else "The ruler", c + Vector2(-75, 42), Vector2(150, 44), 17, UiStyle.font_sc, MAP_RUB, chart)
			nm.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		if id == Run.r.at:
			var pen := TextureRect.new()
			pen.texture = _ink("pennant")
			pen.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			pen.size = Vector2(54, 54)
			pen.position = c + Vector2(10, -66)
			pen.mouse_filter = Control.MOUSE_FILTER_IGNORE
			chart.add_child(pen)
	# the key, lettered along the foot of the sheet: larger icons and darker letters than before (2026-12-04: it read
	# faint), measured and centred as one line
	var items := []
	var total := 0.0
	for it in LEGEND:
		var t := _lbl(it[1], Vector2.ZERO, Vector2(10, 26), 18, UiStyle.font_sc, MAP_INK, chart)
		t.autowrap_mode = TextServer.AUTOWRAP_OFF
		var w: float = t.get_minimum_size().x
		items.append([it[0], t, w])
		total += 34.0 + 6.0 + w + 16.0
	total -= 16.0
	var lx: float = 800.0 - total / 2.0
	for e in items:
		var ic := TextureRect.new()
		ic.texture = _ink(e[0])
		ic.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		ic.size = Vector2(34, 34)
		ic.position = Vector2(lx, 847)
		ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
		chart.add_child(ic)
		var t: Label = e[1]
		t.position = Vector2(lx + 40, 851)
		t.size = Vector2(float(e[2]) + 4.0, 26)
		lx += 34.0 + 6.0 + float(e[2]) + 16.0
	_map_foot()
	if fresh:
		UiFlair.unroll(chart, Rect2(20, 104, 1560, 812))   # the chart is taken out and unrolled on the table (2026-12-02)

# ================================================================== entering a node
## Each stop on the road has its own music in its world (Cole, 2026-12-03); it falls back to the generic piece, then
## the map's. Re-showing the same stop (after a purchase) keeps the music running.
func _place_music(place: String) -> void:
	var wk := String(Run.r.get("world", "drowned"))
	Sfx.music("mus.%s.%s" % [place, wk])
	# the stop's own ambience (merchant, shrine, camp); an event stays in the road's
	Sfx.ambience(("amb.%s.%s" % [place, wk]) if place != "event" else ("amb." + wk))

func _enter(n: Dictionary) -> void:
	Run.r.resolving = n.id
	Run.save()
	Sfx.play("map.travel", {"delay": 0.1})
	match n.type:
		"combat", "elite", "boss":
			_fight(n)
		"event":
			show_event(n)
		"merchant":
			if MerchantTable.on():      # under ink until his pictures are in, as a fight comes up
				main.enter_fight(MerchantTable.pictures(String(Run.r.get("world", "drowned"))), func():
					show_merchant()
					UiFlair.wipe(get_tree(), "merchant:%s" % Run.r.at, 0.5))
			else:
				show_merchant()
		"shrine":
			show_shrine()
		"camp":
			show_field_camp()
		"waypoint":
			# Rules v2, rule 20: the waypoint is guarded; win the guardian fight, take a legendary, then make camp
			if not n.get("guarded", false) and Run.guardian_room() >= 0:
				n.tier = "guardian"
				n.room = Run.guardian_room()
				_fight(n)
			else:
				show_waypoint()
		"hidden":
			show_cache(n)
		_:
			_done_node("")

func _done_node(note: String) -> void:
	Run.r.resolving = ""
	Run.save()
	msg = note
	show_map()

func _fight(n: Dictionary) -> void:
	var idx := Run.room_for(n)
	Run.lineup(n, idx)   # rolled before the save below, so a reload fights the same line
	n.room_name = Data.ENCOUNTERS[idx].name
	if not n.has("tier"):
		n.tier = Data.ENCOUNTERS[idx].tier
	var room := String(Data.ENCOUNTERS[idx].get("room", "nave"))
	var saved := Run.saved_fight()
	if not saved.is_empty() and int(saved.idx) == idx:
		# the fight's pictures load in the background under ink, then the fight is built (main.enter_fight)
		var foes0 := []
		for u in saved.s.get("enemies", []):
			foes0.append(u.key)
		main.enter_fight(FightLoad.for_fight(room, foes0, saved.s.get("heroes", [])), func(): main.resume_run_fight(saved))
		return
	Run.save()
	var setup := Run.combat_setup()
	# the round the foes begin to grow bolder (Combat._enrage): later for the long fights, guardians and rulers
	setup.enrage_from = Combat.enrage_from_for(String(n.get("tier", "")))
	if n.get("tier", "") == "guardian":
		setup.foe_hp = float(setup.foe_hp) * 1.1   # the guardian is an elite fight at 1.1x HP, and brings an ally too (Cole, 2026-12-02)
	if n.get("final", false):
		setup.foe_hp = float(setup.foe_hp) * 1.15   # a shape's end room (reliquary, gauntlet, cache, gate) is a cut above
	SpoilsView.want(SpoilsView.room_of(n))
	var line: Array = Run.lineup(n, idx)
	var fseed: int = int(Run.r.seed) + Run.r.nodes_moved * 97
	main.enter_fight(FightLoad.for_fight(room, line, setup.heroes), func(): main.start_run_fight(idx, setup, fseed, line))

func after_fight(s: Dictionary) -> void:
	# the fight is over: drop it from the save first, so its spoils can never be taken twice
	Run.clear_fight()
	var n := Run.node(Run.r.at)
	Run.r.belt = s.get("belt", [])
	var sum := Run.after_combat(s, n)
	WorldMap.warm(String(Run.r.get("world", "drowned")))   # the map is ready before the spoils are taken
	Run.r.resolving = ""
	Run.save()
	var where: String = String(n.get("room_name", ""))
	if sum.won and SpoilsView.on(SpoilsView.room_of(n)):
		if n.get("type", "") == "waypoint":
			n.guarded = true
			Run.r.pending.append({"kind": "waypoint"})   # the camp opens after the guardian's spoils
			Run.save()
		SpoilsView.open(self, sum, n)
		return
	_writ("Victory" if sum.won else "The Company Is Lost", ("%s  \u00b7  " % where if where != "" else "") + "layer %d" % (Run.current_layer() + 1))
	if sum.won and n.get("type", "") == "waypoint":
		n.guarded = true
		Run.r.pending.append({"kind": "waypoint"})   # the camp opens after the guardian's spoils
		Run.save()
	# what the room paid: gold and experience as inked tallies
	if sum.won:
		# one line, centred: gold with its coins, experience with the open book
		var pays := [["gold", "+%d gold" % sum.gold], ["studied", "+%d experience" % sum.xp]]
		var widths := pays.map(func(q): return UiStyle.font_sc.get_string_size(q[1], HORIZONTAL_ALIGNMENT_LEFT, -1, 26).x)
		var px: float = 800.0 - (widths[0] + widths[1] + 2.0 * 62.0 + 44.0) / 2.0
		for k in 2:
			_tex("res://assets/art/icons/%s.png" % pays[k][0], Vector2(px, 184), Vector2(54, 54))
			_lbl(pays[k][1], Vector2(px + 62, 193), Vector2(widths[k] + 8, 36), 26, UiStyle.font_sc, UiStyle.INK).autowrap_mode = TextServer.AUTOWRAP_OFF
			px += widths[k] + 62.0 + 44.0
	_rule(Vector2(110, 256), 1380, 1)
	# the company as it stands after the room: portrait, HP, stress, and what changed
	var heroes: Array = Run.r.heroes
	var cols := heroes.size()
	var cw: float = 1380.0 / max(1, cols)
	var notes := {}
	for t in sum.levels + sum.injuries:
		for hi in heroes.size():
			if String(t).begins_with(String(heroes[hi].name)):
				notes[hi] = notes.get(hi, []) + [t]
	for hi in cols:
		var h: Dictionary = heroes[hi]
		var x := 110.0 + hi * cw
		var cx := x + cw / 2.0
		var dead: bool = h.get("dead", false)
		var por := _tex("res://assets/art/ui/portraits/%s_oval.png" % h.key, Vector2(cx - 100, 284), Vector2(200, 240))
		if dead:
			por.modulate = Color(0.45, 0.4, 0.38, 1.0)
		_wear(por, h)
		var nm := _lbl(h.name, Vector2(x, 534), Vector2(cw, 34), 26, UiStyle.font_sc, UiStyle.INK)
		nm.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		var cl := _lbl("%s \u00b7 level %d" % [Data.HEROES[h.key].name, int(h.level)], Vector2(x, 570), Vector2(cw, 24), 18, UiStyle.font_it, UiStyle.BROWN)
		cl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		if dead:
			var dl := _lbl("Fallen", Vector2(x, 606), Vector2(cw, 40), 32, UiStyle.font_bl, UiStyle.RED_D)
			dl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			continue
		var bw: float = min(280.0, cw - 40.0)
		_tbar(Vector2(cx - bw / 2, 608), bw, float(h.hp) / Run.max_hp(h), "bar_red", "%d / %d" % [int(h.hp), Run.max_hp(h)])
		_tbar(Vector2(cx - bw / 2, 642), bw, float(h.stress) / 200.0, "bar_violet", "Stress %d" % int(h.stress))
		var ny := 682.0
		for t in notes.get(hi, []):
			var nl := _lbl(String(t).get_slice(": ", 1) if ": " in String(t) else String(t), Vector2(x + 10, ny), Vector2(cw - 20, 44), 19, UiStyle.font_it, UiStyle.RED_D)
			nl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			ny += max(24.0, nl.get_minimum_size().y + 4)
	var go := _btn("Onward", Vector2(600, FOOT_Y - 16), Vector2(400, 62), show_map)   # clear of the frame: its tails hang below
	go.add_theme_font_size_override("font_size", 30)
	UiStyle.red_button(go)

# ================================================================== events
func show_event(n: Dictionary) -> void:
	Telemetry.where("descent: event")
	Sfx.play("event.open")
	_place_music("event")
	var e := Run.event_for(n)
	if e.get("place", "") == "sickbed":      # an event that is a place: its things are pressed where they lie
		SickbedView.open(self, n)
		Tutor.offer.call_deferred("event")
		return
	if EventPlace.ready_for(e):
		EventPlace.enter(self, n)
		Tutor.offer.call_deferred("event")
		return
	_writ(e.title, Run.world_name(), "", "event")
	Tutor.offer.call_deferred("event")
	_story_art(_event_art(e), STORY_ART_POS, STORY_ART_SIZE)
	# the event opens with an illuminated initial, and is written onto the page
	var t := _rich("[i]" + UiFlair.initial(e.text, 58) + "[/i]", Vector2(STORY_X, 196), Vector2(STORY_W, 230), 24)
	UiFlair.write_in(t, 1.1, 0.25)
	# the choices follow the words, and the whole page stands level with the picture
	var ry: float = clampf(196.0 + t.get_content_height() + 30.0, 330.0, 440.0)
	_page_rule(Vector2(STORY_X, ry))
	var y := ry + 28.0
	var sh := clampf((744.0 - y) / maxf(1.0, e.options.size()) - 14.0, 82.0, 108.0)
	for o in e.options:
		var ok := Run.option_ok(o)
		var label := String(o.label)
		if Run.option_relic_lost(o):
			label += ": the company can carry no more relics"
		_slip(label, Vector2(STORY_X, y), STORY_W, func(): UiFeel.blot(); _resolve_option(n, o), ok, sh)
		y += sh + 14.0

func _resolve_option(n: Dictionary, o: Dictionary) -> void:
	var res := Run.apply_option(o)
	_writ(Run.event_for(n).title, Run.world_name(), "", "event")
	_story_art(_event_art(Run.event_for(n)), STORY_ART_POS, STORY_ART_SIZE)
	var gains: Array = res.get("gains", [])
	var t := _rich("[i]" + String(res.text) + "[/i]", Vector2(STORY_X, 196), Vector2(STORY_W, 230), 24)
	UiFlair.write_in(t, 0.9, 0.1)
	# what the choice cost or changed, in red; the things it gave are laid out below as objects (playtest 2026-12-16)
	var lines := []
	var given := RegEx.create_from_string("^(relic|gear|rune): |^\\+\\d+ (gold|food|light|medicine|tools)$")
	for nt in res.notes:
		if gains.is_empty() or given.search(String(nt)) == null:
			lines.append(_with_icons(String(nt)))
	var all := ", ".join(Run.living().map(func(h): return String(h.name)))   # everyone: said so, not named one by one
	if Run.living().size() > 1:
		lines = lines.map(func(t): return String(t).replace("(" + all + ")", "to every hero"))
	# the page flows: words, rule, what changed, what was given, and the way on under them, together as tall as the picture
	var has := not lines.is_empty() or not gains.is_empty()
	var words: float = t.get_content_height()
	var tail := (62.0 if not lines.is_empty() else 0.0) + (268.0 if not gains.is_empty() else 0.0) + 24.0
	var y := 196.0 + words + 26.0
	if gains.size() <= 3:
		y = clampf(maxf(y, 652.0 - tail if not gains.is_empty() else 330.0), 0.0, 470.0)
	if has:
		_page_rule(Vector2(STORY_X, y))
		y += 24.0
	if not lines.is_empty():
		var ln := _rich("[color=#7a2a1a]" + "\n".join(lines) + "[/color]", Vector2(STORY_X, y), Vector2(STORY_W, 150 if gains.is_empty() else 60), 21)
		y += maxf(62.0, ln.get_content_height() + 18.0) if gains.is_empty() else 62.0
	_spoils_row(gains, Vector2(STORY_X, y), STORY_W, Vector2(-1, -1), 244.0)
	var by := minf(y + (244.0 if not gains.is_empty() else 0.0) + 32.0, 770.0) if gains.size() <= 3 else 780.0
	if not has:
		by = y + 40.0
	if res.get("fight", false):
		n.type = "combat"
		_go("Fight", Vector2(STORY_X + STORY_W / 2 - 200, by), Vector2(400, 70), func(): _fight(n))
	else:
		_go("Onward", Vector2(STORY_X + STORY_W / 2 - 200, by), Vector2(400, 70), func(): _done_node(""))

## The story page shared by events, shrines and field camps (2026-12-04: they were wide bars on empty parchment): a
## large framed illustration on the left, the text set like a page on the right, each choice a slip with its name in
## small capitals and what it costs or gives beneath, with icons.
const STORY_ART_POS := Vector2(140, 186)
const STORY_ART_SIZE := Vector2(600, 540)
const STORY_X := 790.0
const STORY_W := 680.0

## An event's own picture (assets/art/events/<event id>.webp or .png, 1200 x 1080, drawn by tools/art/events), or the
## current room's far painting for an event that has none yet.
func _event_art(e: Dictionary) -> String:
	var id := String(e.get("id", ""))
	if id != "":
		for ext in ["webp", "png"]:
			var p := "res://assets/art/events/%s.%s" % [id, ext]
			if ResourceLoader.exists(p):
				return p
	return _room_art()

## The current room's far painting (the world's own art), for the story page.
func _room_art() -> String:
	var wk: String = String(Run.r.get("world", hub_world)) if not Run.r.is_empty() else hub_world
	var rooms: Array = Data.WORLDS[wk].rooms
	var at = Run.r.get("at", 0) if not Run.r.is_empty() else 0
	var room: String = rooms[int(at) % rooms.size()] if typeof(at) == TYPE_INT else rooms[0]
	var p := "res://assets/art/rooms/%s_far.webp" % room
	return p if ResourceLoader.exists(p) else "res://assets/art/rooms/%s_far.png" % room

## A framed illustration: the picture cropped to the frame, a thin ink border and a darker keyline inside it.
func _story_art(path: String, pos: Vector2, sz: Vector2) -> void:
	_panel(pos - Vector2(14, 14), sz + Vector2(28, 28))
	var pic := _tex(path, pos, sz)
	pic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	pic.clip_contents = true
	_keyline(pos, sz)

## A picture's edge on the page: an ink border and a finer line inside it.
func _keyline(pos: Vector2, sz: Vector2) -> void:
	for k in [[0.0, 2.5, UiStyle.INK], [5.0, 1.0, Color(UiStyle.INK, 0.5)]]:
		var fr := ReferenceRect.new()
		fr.border_color = k[2]
		fr.border_width = float(k[1])
		fr.editor_only = false
		fr.position = pos + Vector2(k[0], k[0])
		fr.size = sz - Vector2(k[0], k[0]) * 2
		fr.mouse_filter = Control.MOUSE_FILTER_IGNORE
		screen.add_child(fr)

## A hairline rule with a red lozenge at its left, dividing the page text from the choices.
func _page_rule(pos: Vector2) -> void:
	_rule(pos + Vector2(18, 6), STORY_W - 18, 1)
	var lz := ColorRect.new()
	lz.color = UiStyle.RED_D
	lz.size = Vector2(8, 8)
	lz.pivot_offset = Vector2(4, 4)
	lz.rotation = PI / 4
	lz.position = pos + Vector2(2, 2)
	lz.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen.add_child(lz)

## Costs and gains with their icons: "1 Light" becomes the candle icon and 1, "25 gold" the coin and 25, and so on.
const _ICON_WORDS := {"gold": "gold", "light": "light", "food": "food", "medicine": "medicine", "tools": "tools", "tool": "tools", "stress": "s_stress", "ostia": "ostia"}
func _with_icons(t: String) -> String:
	var re := RegEx.create_from_string("([+\u2212-]?\\d+%?)\\s+(max HP|HP|[A-Za-z]+)")
	var out := t
	for m in re.search_all(t):
		var word := m.get_string(2).to_lower()
		if _ICON_WORDS.has(word):
			var unit := m.get_string(2).to_lower()
			if unit == "tools" and m.get_string(1).trim_prefix("+").trim_prefix("-") == "1":
				unit = "tool"
			out = out.replace(m.get_string(0), "%s\u00a0%s\u00a0%s" % [UiStyle.icon_tag(_ICON_WORDS[word], 22), m.get_string(1), unit])
	return out

## A choice on the story page: its name in small capitals, then (if the label carries one) what it costs or does, in
## italic with icons. "Pray (30 gold): heal 10 and shed 10 stress" -> Pray / 30 gold, heal 10 and shed 10 stress.
func _slip(label: String, pos: Vector2, w: float, cb: Callable, ok := true, h := 82.0, icon := "") -> Button:
	var head := label
	var tail := ""
	var ci := label.find(":")
	if ci > 0:
		head = label.substr(0, ci)
		tail = label.substr(ci + 1).strip_edges()
	var pi_ := head.find(" (")
	if pi_ > 0 and head.ends_with(")"):
		var cost := head.substr(pi_ + 2, head.length() - pi_ - 3)
		head = head.substr(0, pi_)
		tail = cost + ((" \u00b7 " + tail) if tail != "" else "")
	var b := _btn(label, pos, Vector2(w, h), cb)
	b.disabled = not ok
	b.clip_text = true   # its words are hidden (the label below draws them); they must not widen the slip
	b.size = Vector2(w, h)
	b.set_deferred("size", Vector2(w, h))   # dressing it can widen it again
	for k in ["font_color", "font_hover_color", "font_pressed_color", "font_disabled_color", "font_focus_color"]:
		b.add_theme_color_override(k, Color(0, 0, 0, 0))   # the label below draws the text
	if w == STORY_W:   # on the story page a choice lies on its own slip of paper, seen as one before the pointer comes
		var bed := Panel.new()
		bed.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14))
		bed.mouse_filter = Control.MOUSE_FILTER_IGNORE
		bed.show_behind_parent = true
		bed.size = Vector2(w, h)
		bed.modulate.a = 1.0 if ok else 0.55
		b.add_child(bed)
	var rl := RichTextLabel.new()
	rl.bbcode_enabled = true
	rl.fit_content = true
	rl.scroll_active = false
	rl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	rl.add_theme_font_override("normal_font", UiStyle.font_sc)
	rl.add_theme_font_override("italics_font", UiStyle.font_it)
	rl.add_theme_font_size_override("normal_font_size", 23)
	rl.add_theme_font_size_override("italics_font_size", 18 if w > 400.0 else 17)
	rl.add_theme_color_override("default_color", UiStyle.INK if ok else Color(UiStyle.INK, 0.45))
	var bb := head
	if tail != "":
		bb += "\n[i][color=#%s]%s[/color][/i]" % [UiStyle.BROWN.to_html(false), _with_icons(tail)]
	rl.text = bb
	var lx := 54.0 if icon == "" else 112.0
	rl.position = Vector2(lx, (h - 82.0) / 2.0 + (12 if tail != "" else 24))
	rl.size = Vector2(w - lx - 26, h - 16)
	b.set_meta("pen", [lx, minf(UiStyle.font_sc.get_string_size(head, HORIZONTAL_ALIGNMENT_LEFT, -1, 23).x, w - lx - 26), rl.position.y + UiStyle.font_sc.get_ascent(23)])
	b.add_child(rl)
	if icon != "":   # what the choice is, drawn in the lozenge's place
		var ic := UiStyle.icon_rect(icon, Vector2(24, (h - 72.0) / 2.0), 72)
		ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
		ic.modulate.a = 1.0 if ok else 0.45
		b.add_child(ic)
		if not ok:
			b.tooltip_text = "You cannot pay for this."
		return b
	var lz := ColorRect.new()   # a red lozenge at the slip's left, as on the title's menu
	lz.color = UiStyle.RED_D if ok else Color(UiStyle.BROWN, 0.5)
	lz.size = Vector2(10, 10)
	lz.pivot_offset = Vector2(5, 5)
	lz.rotation = PI / 4
	lz.position = Vector2(34, h / 2 - 5)   # inside the ribbon's face
	lz.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(lz)
	if not ok:
		b.tooltip_text = "You cannot pay for this."
	return b

# ================================================================== merchant
## The merchant's stall (playtest 2026-12-01: everything, the cards above all, was small and plain). Cards for sale
## stand large across the top, grouped under the hero they are for, each with a price slip; below, three ledgers of
## wares, belt flasks and services, every line with its icon, what it does and its price. Gold you cannot cover reads
## in red.
func show_merchant() -> void:
	Telemetry.where("descent: merchant")
	_place_music("merchant")
	var st := Run.merchant_stock()
	if MerchantTable.on():        # his table, seen from over it; the writ below is what it was before
		if stall == null:
			MerchantTable.open(self)
		stall.step(st)
		if not stall.before:      # his tip waits until one sits down with him (MerchantTable.sit_down)
			Tutor.offer.call_deferred("merchant")
		Run.save()
		return
	next_who = buyer()   # co-op: anyone may buy (first click wins); a card goes to its hero's player
	_writ("The Merchant", "He trades in what %s gives back." % Run.world_name().replace("The ", "the "), "", "merchant")
	Tutor.offer.call_deferred("merchant")
	_purse([["gold", Run.r.gold]])
	# --- the cards, by hero
	var by_hero := {}
	for c in st.cards:
		var hk: int = int(c.hero)
		if Run.r.heroes[hk].dead:
			continue
		if not by_hero.has(hk):
			by_hero[hk] = []
		by_hero[hk].append(c)
	var n := 0
	for hk in by_hero:
		n += by_hero[hk].size()
	var sc: float = 0.92 if n <= 6 else 0.78
	var cw: float = UiCard.W * sc
	var gap := 18.0
	var group_gap := 46.0
	var total: float = n * cw + (n - by_hero.size()) * gap + max(0, by_hero.size() - 1) * group_gap
	var x: float = 800.0 - total / 2.0
	var top := 214.0
	for hk in by_hero:
		var h: Dictionary = Run.r.heroes[hk]
		var gw: float = by_hero[hk].size() * cw + (by_hero[hk].size() - 1) * gap
		# the hero's name over their pair, on a short inked rule in their colour
		var hn := _lbl("For %s" % String(h.name).split(" ")[0], Vector2(x, top - 34), Vector2(gw, 26), 18, UiStyle.font_sc, UiStyle.INK)
		hn.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		var rule := ColorRect.new()
		rule.color = Color(Data.HEROES[h.key].get("color", "6f5036"))
		rule.position = Vector2(x + gw * 0.2, top - 8)
		rule.size = Vector2(gw * 0.6, 2)
		rule.mouse_filter = Control.MOUSE_FILTER_IGNORE
		screen.add_child(rule)
		for c in by_hero[hk]:
			var cc: Dictionary = c
			if c.get("sold", false):
				var gh := _panel(Vector2(x, top), Vector2(cw, UiCard.H * sc))
				gh.modulate = Color(1, 1, 1, 0.45)
				var sl := _lbl("Sold", Vector2(x, top + UiCard.H * sc / 2 - 24), Vector2(cw, 48), 34, UiStyle.font_bl, UiStyle.RED_D)
				sl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
				sl.rotation = deg_to_rad(-8)
			else:
				who = buyer(h)
				var cv := _card(c.card, Vector2(x, top), sc, func(): _buy_card(cc))
				who = buyer()
				cv.tooltip_text = "Buy for %d gold. It joins %s's deck." % [c.price, h.name]
				_price_tag(int(c.price), Vector2(x + cw / 2 - 58, top + UiCard.H * sc + 8))
			x += cw + gap
		x += group_gap - gap
	# --- three ledgers
	var ly := top + UiCard.H * sc + 64
	var cols := [[132.0, 430.0, "Wares", 870.0], [598.0, 410.0, "The Belt and Supplies", 870.0], [1044.0, 424.0, "Services", FOOT_Y - 18.0]]
	for c in cols:
		_panel(Vector2(c[0] - 12, ly - 8), Vector2(c[1] + 24, float(c[3]) - ly + 8)).modulate = Color(1, 1, 1, 0.92)
		_section(c[2], Vector2(c[0], ly + 2), c[1])
	var rh := 48.0
	var y: float = ly + 38
	for g in st.gear:
		if g.get("sold", false):
			continue
		var gd: Dictionary = Run.C.gear[g.item.id]
		var gg: Dictionary = g
		_ware(g.item.id, gd.name, "%s · %s%s" % [SLOT_WORD.get(String(gd.slot), String(gd.slot)), {"C": "common", "U": "uncommon", "R": "rare"}.get(String(gd.rarity), String(gd.rarity)), (" · " + Data.HEROES[gd.cls].name) if gd.cls != null else ""],
			int(g.price), Vector2(cols[0][0], y), cols[0][1], func(): _buy_gear(gg), gd.text)
		y += rh
	if not st.relic.is_empty() and not st.relic.get("sold", false):
		var rl: Dictionary = Run.C.relics[st.relic.id]
		_ware(st.relic.id, rl.name, "relic", int(st.relic.price), Vector2(cols[0][0], y), cols[0][1], func(): _buy_relic(st.relic), rl.text)
		y += rh
	if not st.rune.get("sold", false):
		var ru: Dictionary = Run.C.runes[st.rune.id]
		_ware(st.rune.id, ru.name, "rune for a gear socket", int(st.rune.price), Vector2(cols[0][0], y), cols[0][1], func(): _buy_rune(st.rune), ru.text)
		y += rh
	y = ly + 38
	for f in st.flasks:
		if f.get("sold", false):
			continue
		var ff: Dictionary = f
		_ware(f.card, Data.CARDS[f.card].name, "belt flask · %d of %d loops filled" % [Run.r.belt.size(), Run.belt_max()], int(f.price), Vector2(cols[1][0], y), cols[1][1], func(): _buy_flask(ff), Data.CARDS[f.card].text)
		y += rh
	var words := {"food": ["Bread", "one camp's food"], "light": ["Candles", "light for scouting and the dark"], "medicine": ["Tinctures", "treat an injury"], "tools": ["Tools", "open a hidden cache"]}
	for k in st.supplies:
		var kk: String = k
		_ware(k, words[k][0], "%s · you carry %d" % [words[k][1], int(Run.r.supplies[k])], int(st.supplies[k]), Vector2(cols[1][0], y), cols[1][1], func(): _buy_supply(kk, st.supplies[kk]), "")
		y += rh
	y = ly + 38
	who = 1
	_ware("cull", "Strike a card", "remove one card from a deck", Run.price(50), Vector2(cols[2][0], y), cols[2][1], func(): _pick_removal(Run.price(50), show_merchant), "Choose any hero's card to remove for good.")
	y += rh
	# Rules v2, rule 19: the merchant also upgrades a card for 60 gold
	for h in Run.living():
		var hh: Dictionary = h
		who = _owner(h)
		_ware("n_forge", "Upgrade: %s" % String(h.name).split(" ")[0], "one copy of one card", Run.price(60), Vector2(cols[2][0], y), cols[2][1], func():
			if Run.r.gold < Run.price(60):
				_no_gold()
				return
			_pick_upgrade(hh, show_merchant, Run.price(60)), "See every copy in the deck, hover to preview, confirm before paying.")
		y += rh
	who = 1
	# the camp's market (Cole, 2026-12-08): a way back to the camp's other tents, besides leaving the camp altogether
	if String(Run.node(Run.r.at).get("type", "")) == "waypoint":
		_btn("Back to the camp", Vector2(SHEET_L, FOOT_Y), Vector2(260, 52), show_waypoint, null, "The forge, the infirmary and the rest of the camp.")
		_go("Leave the camp", FOOT_R, Vector2(220, 56), func(): _done_node(""))
	else:
		_go("Leave", FOOT_R, Vector2(220, 56), func(): _done_node(""))
	Run.save()

const SLOT_WORD := {"weapon": "weapon", "armor": "armor", "trinket1": "trinket", "trinket2": "trinket", "trinket": "trinket"}

## A price written under the card as the merchant would chalk it: the gold coin and the sum over a short ruled line,
## red when the purse cannot cover it (2026-12-17: was a parchment plate).
func _price_tag(price: int, pos: Vector2) -> void:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", StyleBoxEmpty.new())
	var rule := Line2D.new()
	rule.width = 1.2
	rule.default_color = Color(0.55, 0.12, 0.09, 0.55)
	rule.points = PackedVector2Array([Vector2(28, 34), Vector2(58, 35.5), Vector2(88, 34)])
	p.add_child(rule)
	p.position = pos
	p.custom_minimum_size = Vector2(116, 36)
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var row := HBoxContainer.new()
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("separation", 6)
	row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.add_child(row)
	var ic := UiStyle.icon_rect("gold", Vector2.ZERO, 26)
	ic.custom_minimum_size = Vector2(26, 26)
	row.add_child(ic)
	var l := UiStyle.label(str(price), 20, UiStyle.font_sc, UiStyle.INK if Run.r.gold >= price else UiStyle.RED_D)
	row.add_child(l)
	screen.add_child(p)
	UiFeel.price(p)

## One line of a ledger: the thing's icon large, its name, a line on what it is, and its price at the right.
## The whole line is the button; the tooltip says what it does.
func _ware(icon_id: String, name: String, line: String, price: int, pos: Vector2, w: float, cb: Callable, tip: String) -> void:
	var b := _btn("", pos, Vector2(w, 45), cb, null, tip)
	Ink.row(b, false)   # a line of the ledger: ruled under, a breath of red under the pointer
	if UiStyle.icon(icon_id) != null:
		var ic := UiStyle.icon_rect(icon_id, pos + Vector2(4, 3), 40)
		ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
		screen.add_child(ic)
	_lbl(name, pos + Vector2(52, 1), Vector2(w - 52 - 96, 24), 18, UiStyle.font_sc, UiStyle.INK).mouse_filter = Control.MOUSE_FILTER_IGNORE
	var sub := _lbl(line, pos + Vector2(52, 23), Vector2(w - 52 - 96, 22), 16, UiStyle.font_it, UiStyle.BROWN)
	sub.mouse_filter = Control.MOUSE_FILTER_IGNORE
	sub.clip_text = true
	sub.autowrap_mode = TextServer.AUTOWRAP_OFF
	var ic2 := UiStyle.icon_rect("gold", pos + Vector2(w - 92, 10), 26)
	ic2.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen.add_child(ic2)
	UiFeel.price(_lbl(str(price), pos + Vector2(w - 62, 9), Vector2(60, 28), 20, UiStyle.font_sc, UiStyle.INK if Run.r.gold >= price else UiStyle.RED_D))   # (labels here never take the mouse)

func _no_gold() -> void:
	_toast("Not enough gold.")
	Sfx.play("shop.cant_afford")
	UiFeel.refused()

func _buy_rune(rn: Dictionary) -> void:
	if Run.spend(rn.price):
		Run.r.runes.append(rn.id)
		rn.sold = true
		UiFeel.paid({"icon": rn.id})
	else:
		_no_gold()
	show_merchant()

func _buy_supply(k: String, cost: int) -> void:
	if Run.spend(cost):
		Run.r.supplies[k] += 1
		UiFeel.paid({"icon": k})
	else:
		_no_gold()
	show_merchant()

func _buy_card(c: Dictionary) -> void:
	if not Run.spend(c.price):
		_no_gold()
		return
	Run.r.heroes[c.hero].deck.append(c.card)
	Telemetry.bought(Run.r.heroes[c.hero], c.card)
	c.sold = true
	UiFeel.paid({"card": c.card})
	show_merchant()

func _buy_gear(g: Dictionary) -> void:
	if not Run.spend(g.price):
		_no_gold()
		return
	var it: Dictionary = g.item.duplicate(true)
	it.paid_gold = int(g.price)
	Run.r.stash.append(it)
	g.sold = true
	UiFeel.paid({"icon": it.id})
	msg = "Bought. Equip it from the company screen."
	show_merchant()

func _buy_relic(rl: Dictionary) -> void:
	if Run.r.relics.size() >= Run.relic_cap():
		_toast("You can carry no more relics.")
		UiFeel.holds()
		return
	if not Run.spend(rl.price):
		_no_gold()
		return
	Run.r.relics.append(rl.id)
	rl.sold = true
	UiFeel.paid({"icon": rl.id})
	show_merchant()

func _buy_flask(f: Dictionary) -> void:
	if Run.r.belt.size() >= Run.belt_max():
		_toast("The belt is full.")
		UiFeel.holds()
		return
	if not Run.spend(f.price):
		_no_gold()
		return
	Run.r.belt.append(f.card)
	f.sold = true
	UiFeel.paid({"icon": f.card})
	show_merchant()

## Strike a Card, one hero at a time (2026-12-04: every hero's deck in rows at once shrank to a third of full size and
## ran off the page once decks passed fifteen cards). The heroes are tabs down the left, each with its deck's size; the
## chosen hero's cards fill the page in a grid at the largest size that fits, one of each name with "x3" for copies,
## and hovering one shows it full size.
func _pick_removal(cost: int, back: Callable, sel := -1) -> void:
	if not Run.living().is_empty() and CampView.spread_out(self) != null:
		camp.cull(cost, back, sel)
		return
	_writ("Strike a Card", "Choose a card to remove from a deck (%d gold)." % cost)
	var alive: Array = Run.r.heroes.filter(func(h): return not h.dead)
	if alive.is_empty():
		back.call()
		return
	if sel < 0 or sel >= alive.size():
		sel = 0
	# the tabs: portrait, name and deck size; the chosen one on a red-edged slip
	var ty := 196.0
	for i in alive.size():
		var h: Dictionary = alive[i]
		var k := i
		var tb := _btn(h.name, Vector2(SHEET_L, ty), Vector2(230, 150), func(): _pick_removal(cost, back, k))
		for c in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color", "font_hover_pressed_color"]:
			tb.add_theme_color_override(c, Color(0, 0, 0, 0))
		Ink.row(tb, i == sel)
		_oval(h, Vector2(SHEET_L + 76, ty + 10), 78, false)
		var nl := _lbl(h.name, Vector2(SHEET_L, ty + 104), Vector2(230, 24), 18, UiStyle.font_sc, UiStyle.RED_D if i == sel else UiStyle.INK)
		nl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		var dl := _lbl("%d cards" % h.deck.size(), Vector2(SHEET_L, ty + 126), Vector2(230, 20), 15, UiStyle.font_it, UiStyle.BROWN)
		dl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		ty += 166.0
	# the chosen hero's deck: one card per name, largest size that fits
	var h: Dictionary = alive[sel]
	var names := []
	var count := {}
	for cid in h.deck:
		if not count.has(cid):
			names.append(cid)
			count[cid] = 0
		count[cid] += 1
	names.sort_custom(func(x, y): return String(Data.CARDS[x].name) < String(Data.CARDS[y].name))
	var area := Rect2(SHEET_L + 260.0, 190.0, SHEET_R - SHEET_L - 260.0, FOOT_Y - 20.0 - 190.0)
	var pts: Array = _grid(names.size(), area)
	var sc: float = pts[-1].x
	for i in names.size():
		var cc: String = names[i]
		var hh: Dictionary = h
		var cv := _card(cc, pts[i], sc, func(): (UiFeel.burn(cc) if Run.r.gold >= cost else UiFeel.refused()); _toast(Run.remove_card(hh, cc, cost)); back.call())
		_magnify(cv)
		if int(count[cc]) > 1:   # copies: one card shown, a wax-red "x3" on its top corner (part of the card, so it rides on top)
			_copies(cv, int(count[cc]))
	_btn("Back", FOOT_L, Vector2(160, 52), back)

# ================================================================== shrine and camps
## The wayside shrine's own screen (review 2026-12-16: the old page was "a form, not kneeling at a shrine"). The shrine
## stands in the world's own dark like the cache: a stone pier with a faceless saint in its niche and a candle ledge,
## and before it a font of black water with an iron spike in its lip. The company stands at the left with their HP and
## stress; the three acts lie along the bottom. Hovering an act shows its price on the heroes before it is paid. Each
## act is played out on the shrine itself, and the scene after it is the result: the heroes' bars moved with what
## changed written beside them, anything given rising out of the water onto its tile, Onward.
##   Offer blood: blood runs down the spike and along its groove into the font, drop by drop; the water clouds red; the
##   candles flare; the relic rises out of the red water.
##   Gaze: the scene leans in on the water; two pale eyes open in the saint's reflection, then close; the company's fear
##   rises; the gear surfaces.
##   Pray: the coins go from the purse to the saint's dish; the dark candles catch one by one; warm light climbs the saint.
## The rules are Run.shrine's, unchanged; it reports what it did to the heroes in Run.effects.
const SHRINE_S := 0.42
const SHRINE_O := Vector2(275, 83)
var _shrine_acts := {}                    # the acts, for tests and shots
var _shrine_busy := false

func show_shrine() -> void:
	Telemetry.where("descent: shrine")
	_place_music("shrine")
	if StopPage.on():
		StopPage.shrine(self)
		return
	_screen("", "", STAGE_GROUND, true)
	UiFlair.wipe(get_tree(), "shrine:%s" % Run.r.get("at", ""))
	_shrine_busy = false
	var A: Dictionary = _json_anchors("res://assets/art/shrine/anchors.json")
	var at := func(p) -> Vector2: return SHRINE_O + Vector2(p[0], p[1]) * SHRINE_S
	_stage_backdrop(at.call(A.saint_top) + Vector2(-420, -40))
	var frame := Vector2(A.frame[0], A.frame[1])
	var rig := _stage_rig("shrine", ["back", "shrine", "font", "water", "water_red", "eyes", "spike_red", "front"], frame, SHRINE_O, SHRINE_S)
	for k in ["water_red", "eyes", "spike_red"]:
		rig.get_node(k).modulate.a = 0.0
	# the water breathes: its sheen drifts a little
	var wt: Control = rig.get_node("water")
	var wtw := wt.create_tween().set_loops()
	wtw.tween_property(wt, "modulate", Color(1.08, 1.08, 1.1), 2.6).set_trans(Tween.TRANS_SINE)
	wtw.tween_property(wt, "modulate", Color.WHITE, 2.6).set_trans(Tween.TRANS_SINE)
	# the candles: a flame on every lit wick, each flickering on its own beat; the dark ones wait for a prayer
	var flames := []
	var dark := []
	for w in A.wicks:
		var fl := _shrine_sprite(rig, A, "flame", Vector2(w.p[0], w.p[1]))
		if bool(w.lit):
			_shrine_flicker(fl)
		else:
			fl.visible = false
			dark.append(fl)
		flames.append(fl)
	# warm light the prayer brings up the saint (hidden until then)
	var warm := _cache_glow(at.call(A.saint_hem) + Vector2(0, -60), 240.0, Color(1.0, 0.72, 0.4, 0.5))
	warm.material = CanvasItemMaterial.new()
	(warm.material as CanvasItemMaterial).blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	warm.modulate.a = 0.0
	var line := _stage_title("A Shrine", "shrine", "A font of black water before a saint with no face. Something of %s has seeped into it." % Run.world_name().replace("The ", "the "))
	Tutor.offer.call_deferred("shrine")
	# the purse, top right
	screen.add_child(UiStyle.icon_rect("gold", Vector2(1340, 36), 44))
	var gold_l := _lbl("%d gold" % int(Run.r.gold), Vector2(1392, 44), Vector2(170, 30), 22, UiStyle.font_sc, UiStyle.CREAM)
	_cache_outline(gold_l)
	var co := _shrine_company()
	# the acts along the bottom
	var hard: Dictionary = Run.hardiest()
	var can_blood := Run.relic_left() and not hard.is_empty()
	var pray_cost := Run.price(30)
	var slips: Array = []
	var ctx := {"rig": rig, "A": A, "at": at, "line": line, "flames": flames, "dark": dark, "warm": warm, "gold_l": gold_l, "co": co, "slips": slips}
	var acts := [
		["Offer blood (%s, 6 max HP): a relic" % String(hard.get("name", "the hardiest")), "blood", can_blood,
			"" if can_blood else "The company can carry no more relics; the saint asks for nothing."],
		["Gaze into the font (18 stress, every hero): gear", "fear", true, ""],
		["Pray (%d gold): heal 10, shed 10 stress" % pray_cost, "prayer", int(Run.r.gold) >= pray_cost, "" if int(Run.r.gold) >= pray_cost else "You cannot pay for this."],
		["Leave: walk on", "leave", true, ""]]
	var x := (1600.0 - 330.0 * 4 - 40.0 * 3) / 2.0   # four ribbons of one width, centred, with equal gaps
	for a in acts:
		var k: String = a[1]
		var go := func():
			if _shrine_busy:
				return
			if k == "leave":
				_done_node("")
				return
			_shrine_act(k, ctx)
		var sp := _slip(String(a[0]), Vector2(x, 872), 330.0, go, bool(a[2]))
		Ink.scroll(sp)   # on the shrine's dark ground the choice is a vellum ribbon, so its words have a page under them
		if String(a[3]) != "":
			sp.tooltip_text = String(a[3])
		if k != "leave" and bool(a[2]):
			sp.mouse_entered.connect(func(): _shrine_preview(k, co))
			sp.mouse_exited.connect(func(): _shrine_preview("", co))
		slips.append(sp)
		x += 370.0
		_shrine_acts[k] = go

## The company at the shrine, down the left: each living hero's portrait, name, HP and stress, and a line for what the
## shrine is about to do or has done to them.
func _shrine_company() -> Dictionary:
	var out := {}
	var y := 230.0
	for h in Run.living():
		var row := Control.new()
		row.position = Vector2(56, y)
		row.mouse_filter = Control.MOUSE_FILTER_IGNORE
		screen.add_child(row)
		var por := TextureRect.new()
		por.texture = load("res://assets/art/ui/portraits/%s_oval.png" % h.key) if ResourceLoader.exists("res://assets/art/ui/portraits/%s_oval.png" % h.key) else null
		por.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		por.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		por.size = Vector2(70, 84)
		por.mouse_filter = Control.MOUSE_FILTER_IGNORE
		row.add_child(por)
		var nm := _lbl(String(h.name), Vector2(56 + 84, y + 2), Vector2(270, 26), 19, UiStyle.font_sc, UiStyle.CREAM)
		_cache_outline(nm)
		var mx := Run.max_hp(h)
		var hpb := InkBar.make("hp", Vector2(84, 32), Vector2(230, 20), float(h.hp) / float(maxi(1, mx)), true)
		row.add_child(hpb)
		var stb := InkBar.make("stress", Vector2(84, 58), Vector2(230, 16), clampf(float(h.stress) / 200.0, 0.0, 1.0), true)
		row.add_child(stb)
		var hpl := _lbl("%d / %d" % [int(h.hp), mx], Vector2(56 + 84 + 236, y + 30), Vector2(90, 22), 16, UiStyle.font_sc, UiStyle.CREAM)
		_cache_outline(hpl)
		var stl := _lbl("stress %d" % int(h.stress), Vector2(56 + 84 + 236, y + 54), Vector2(90, 22), 16, UiStyle.font_sc, Color("c8b0e8"))
		_cache_outline(stl)
		var dl := _lbl("", Vector2(56 + 84, y + 78), Vector2(330, 24), 17, UiStyle.font_it, Color("e8dcc0"))
		_cache_outline(dl)
		out[String(h.key)] = {"h": h, "row": row, "hp": hpb, "st": stb, "hpl": hpl, "stl": stl, "dl": dl}
		y += 118.0
	return out

## What an act would do, shown on the company before it is chosen: ghosted on the bars and written under each hero.
func _shrine_preview(k: String, co: Dictionary) -> void:
	var hard: Dictionary = Run.hardiest()
	for key in co:
		var c: Dictionary = co[key]
		var h: Dictionary = c.h
		var mx := float(maxi(1, Run.max_hp(h)))
		c.hp.set_value(float(h.hp) / mx, -1.0, false)
		c.st.set_value(clampf(float(h.stress) / 200.0, 0.0, 1.0), -1.0, false)
		c.dl.text = ""
		match k:
			"blood":
				if String(hard.get("key", "")) == key:
					c.dl.text = "gives 6 max HP: %d becomes %d" % [int(mx), int(mx) - 6]
					c.dl.add_theme_color_override("font_color", Color("e07a68"))
					c.hp.set_value(float(h.hp) / mx, minf(float(h.hp), mx - 6.0) / mx, false)
			"fear":
				c.dl.text = "will take on about 18 stress"
				c.dl.add_theme_color_override("font_color", Color("c8b0e8"))
				c.st.set_value(clampf(float(h.stress) / 200.0, 0.0, 1.0), clampf(float(h.stress + 18) / 200.0, 0.0, 1.0), false)
			"prayer":
				c.dl.text = "heals up to 10, sheds up to 10 stress"
				c.dl.add_theme_color_override("font_color", Color("a8d09a"))
				c.hp.set_value(float(h.hp) / mx, minf(float(h.hp) + 10.0, mx) / mx, false)

## An act: the rules first (Run.shrine, saved; the room is resolved, so a reload goes on to the chart), then the act
## played out on the shrine, then the scene as it now stands.
func _shrine_act(k: String, c: Dictionary) -> void:
	_shrine_busy = true
	_shrine_preview("", c.co)
	for sp in c.slips:
		sp.disabled = true
		sp.create_tween().tween_property(sp, "modulate:a", 0.0, 0.25)
	var gold0 := int(Run.r.gold)
	var text := Run.shrine(k)
	var gains: Array = Run.gains.duplicate(true)
	var eff: Array = Run.effects.duplicate(true)
	Run.r.resolving = ""
	Run.save()
	var rig: Control = c.rig
	var A: Dictionary = c.A
	var at: Callable = c.at
	var water := at.call(A.water) as Vector2
	var tw := rig.create_tween()
	match k:
		"blood":
			Sfx.play("status.bleed")
			tw.tween_property(rig.get_node("spike_red"), "modulate:a", 1.0, 0.5)
			var path: Array = [Vector2(A.spike_tip[0], A.spike_tip[1])]
			for g in A.groove:
				path.append(Vector2(g[0], g[1]))
			var entry: Vector2 = path[path.size() - 1] + Vector2(46, 16)
			path.append(entry)
			for i in 3:
				tw.tween_callback(func(): _shrine_drop(rig, A, path))
				tw.tween_interval(0.3)
			tw.tween_property(rig.get_node("water_red"), "modulate:a", 1.0, 0.9)
			tw.parallel().tween_callback(func():
				for fl in c.flames:
					if fl.visible:
						var fz: Tween = fl.create_tween()
						fz.tween_property(fl, "scale", Vector2(1.5, 1.7), 0.15)
						fz.tween_property(fl, "scale", Vector2.ONE, 0.5))
		"fear":
			Sfx.play("stress.gain")
			var dim := ColorRect.new()
			dim.color = Color(0, 0, 0, 0)
			dim.size = size
			dim.mouse_filter = Control.MOUSE_FILTER_IGNORE
			Stage.bleed(dim)
			screen.add_child(dim)
			screen.move_child(dim, rig.get_index() + 1)
			var o0 := rig.position
			var zoom := 1.14
			var w_local := Vector2(A.water[0], A.water[1])
			var o1 := water - w_local * SHRINE_S * zoom
			tw.tween_property(rig, "scale", Vector2.ONE * SHRINE_S * zoom, 0.6).set_trans(Tween.TRANS_SINE)
			tw.parallel().tween_property(rig, "position", o1, 0.6).set_trans(Tween.TRANS_SINE)
			tw.parallel().tween_property(dim, "color:a", 0.35, 0.6)
			tw.tween_property(rig.get_node("eyes"), "modulate:a", 1.0, 0.45)
			tw.tween_interval(0.8)
			tw.tween_property(rig.get_node("eyes"), "modulate:a", 0.0, 0.6)
			tw.tween_property(rig, "scale", Vector2.ONE * SHRINE_S, 0.6).set_trans(Tween.TRANS_SINE)
			tw.parallel().tween_property(rig, "position", o0, 0.6).set_trans(Tween.TRANS_SINE)
			tw.parallel().tween_property(dim, "color:a", 0.0, 0.6)
		"prayer":
			Sfx.play("heal")
			var dish := at.call(A.dish) as Vector2
			# the coins stay in the saint's dish, small, a little apart from one another
			var given := gold0 - int(Run.r.gold)
			tw.tween_callback(func(): UiFeel.send(Vector2(1362, 58), dish, given, {"on": screen, "keep": true, "heard": true, "spread": Vector2(14, 4), "size": 26.0, "lift": 80.0}))
			tw.tween_interval(0.36 + 0.1 * UiFeel.pieces(given))
			tw.tween_method(func(v: float): c.gold_l.text = "%d gold" % int(round(v)), float(gold0), float(Run.r.gold), 0.6)
			UiFeel.seen("gold", int(Run.r.gold))   # counted over here: the map does not roll it again
			for fl in c.dark:
				tw.tween_callback(func():
					fl.visible = true
					fl.scale = Vector2(0.2, 0.2)
					fl.create_tween().tween_property(fl, "scale", Vector2.ONE, 0.25).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
					_shrine_flicker(fl))
				tw.tween_interval(0.12)
			tw.tween_property(c.warm, "modulate:a", 1.0, 0.8)
			tw.parallel().tween_property(c.warm, "position:y", c.warm.position.y - 90.0, 0.8).set_trans(Tween.TRANS_SINE)
	tw.tween_callback(func():
		c.line.text = text
		_shrine_settle(c.co, eff)
		_finds(gains, Vector2(1410, 650) if gains.size() < 2 else Vector2(1360, 650), 300.0 if gains.size() < 2 else 220.0, water)
		var go := _go("Onward", Vector2(1210, 870), Vector2(290, 64), func(): _done_node(""))
		go.modulate.a = 0.0
		go.create_tween().tween_property(go, "modulate:a", 1.0, 0.3).set_delay(0.6))

## The price and the healing land on the heroes: each bar moves to where it now stands and what changed is written under
## the hero (max HP lost, stress taken or shed, HP healed); a hero the shrine did nothing for says so.
func _shrine_settle(co: Dictionary, eff: Array) -> void:
	for key in co:
		var c: Dictionary = co[key]
		var h: Dictionary = c.h
		var mx := Run.max_hp(h)
		c.hp.set_value(float(h.hp) / float(maxi(1, mx)))
		c.st.set_value(clampf(float(h.stress) / 200.0, 0.0, 1.0))
		c.hpl.text = "%d / %d" % [int(h.hp), mx]
		c.stl.text = "stress %d" % int(h.stress)
		var parts := []
		var col := Color("e8dcc0")
		for e in eff:
			if String(e.key) != key:
				continue
			var dv := int(e.after) - int(e.before)
			match String(e.stat):
				"max_hp":
					parts.append("max HP %d to %d" % [int(e.before), int(e.after)])
					col = Color("e07a68")
				"hp":
					if dv > 0:
						parts.append("healed %d" % dv)
						col = Color("a8d09a")
				"stress":
					parts.append(("+%d stress" % dv) if dv > 0 else ("%d stress" % dv))
					if dv > 0:
						col = Color("c8b0e8")
		c.dl.text = ", ".join(parts) if not parts.is_empty() else "untouched"
		c.dl.add_theme_color_override("font_color", col)
		if not parts.is_empty():
			var row: Control = c.row
			var sh := row.create_tween()
			for i in 3:
				sh.tween_property(row, "position:x", 56.0 + (4.0 if i % 2 == 0 else -4.0), 0.05)
			sh.tween_property(row, "position:x", 56.0, 0.05)

## A sprite from the shrine's set (flame, drop, ring) placed in the rig with its origin on p (art coordinates).
func _shrine_sprite(rig: Control, A: Dictionary, k: String, p: Vector2) -> TextureRect:
	var sp: Dictionary = A.sprites[k]
	var t := TextureRect.new()
	t.texture = load("res://assets/art/shrine/%s.webp" % k)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_SCALE
	t.size = Vector2(sp.size[0], sp.size[1])
	t.pivot_offset = Vector2(sp.origin[0], sp.origin[1])
	t.position = p - t.pivot_offset
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	rig.add_child(t)
	return t

func _shrine_flicker(fl: Control) -> void:
	var f := fl.create_tween().set_loops()
	var d := randf_range(0.18, 0.32)
	f.tween_property(fl, "scale", Vector2(randf_range(0.9, 1.0), randf_range(1.0, 1.14)), d).set_trans(Tween.TRANS_SINE)
	f.tween_property(fl, "scale", Vector2(randf_range(0.96, 1.06), randf_range(0.86, 0.96)), d * 1.3).set_trans(Tween.TRANS_SINE)

## One drop of blood down the spike, along the groove and into the water, where it rings out.
func _shrine_drop(rig: Control, A: Dictionary, path: Array) -> void:
	var d := _shrine_sprite(rig, A, "drop", path[0])
	var tw := d.create_tween()
	for i in range(1, path.size()):
		var p: Vector2 = path[i]
		tw.tween_property(d, "position", p - d.pivot_offset, 0.16 if i < path.size() - 1 else 0.12).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	tw.tween_callback(func():
		Sfx.play("hit.water", {"vol_db": -10.0})
		var ring := _shrine_sprite(rig, A, "ring", path[path.size() - 1] + Vector2(10, 6))
		ring.scale = Vector2(0.2, 0.2)
		var rt := ring.create_tween().set_parallel(true)
		rt.tween_property(ring, "scale", Vector2(1.0, 1.0), 0.7).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
		rt.tween_property(ring, "modulate:a", 0.0, 0.7)
		rt.chain().tween_callback(ring.queue_free)
		d.queue_free())

static var _json_cache := {}
func _json_anchors(p: String) -> Dictionary:
	if not _json_cache.has(p):
		var f := FileAccess.open(p, FileAccess.READ)
		_json_cache[p] = JSON.parse_string(f.get_as_text()) if f != null else {}
	return _json_cache[p]

# ================================================================== hidden cache
## A hidden cache has its own screen (Cole, playtest 2026-12-16: "make a unique screen for the hidden cache that feels
## more fitting"): no writ, the strongbox itself in the world's own dark, found behind a fall of loose stones and lit by
## the company's lantern from the upper left. Pry it open (1 tools) and the bar comes in from the lower left, its claw
## in the seam: two heaves, the hasp tears out of the lid, the lid is thrown back in a puff of dust and what the box held
## rises out of it and settles in front of it. Or leave it sealed. The art is layered (tools/art/cache/strongbox.js):
## back, closed or open, front, and the bar, all in one frame, placed by anchors.json. The result is kept on the room,
## so a reload shows the box open with the same spoils instead of a second cache.
const CACHE_S := 0.46                    # the art's frame is drawn at about twice the stage's size
const CACHE_O := Vector2(217, 80)        # where the frame's origin sits on the stage
const CACHE_S2 := 0.395                  # open, the lid stands tall: the view draws back so it clears the words above
const CACHE_O2 := Vector2(299, 184)
var _cache_rig: Control = null
var _cache_pry_cb := Callable()          # the pry, for tests and shots

func show_cache(n: Dictionary) -> void:
	Telemetry.where("descent: cache")
	_place_music("event")
	if StopPage.on():
		StopPage.cache(self, n)
		return
	var opened := n.has("cache_spoils")
	_screen("", "", STAGE_GROUND, true)
	UiFlair.wipe(get_tree(), "cache:%s" % Run.r.get("at", ""))
	var A: Dictionary = _cache_anchors()
	var o0 := CACHE_O2 if opened else CACHE_O
	var s0 := CACHE_S2 if opened else CACHE_S
	var at := func(p) -> Vector2: return o0 + Vector2(p[0], p[1]) * s0
	_stage_backdrop(at.call(A.lidTop) + Vector2(-260, -170))
	# the box: its layers in one frame
	var rig := Control.new()
	rig.mouse_filter = Control.MOUSE_FILTER_IGNORE
	rig.position = o0
	rig.scale = Vector2(s0, s0)
	screen.add_child(rig)
	_cache_rig = rig
	var frame := Vector2(A.frame[0], A.frame[1])
	for k in ["back", "closed", "open", "front"]:
		var t := TextureRect.new()
		t.name = k
		t.texture = load("res://assets/art/cache/%s.webp" % k)
		t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		t.stretch_mode = TextureRect.STRETCH_SCALE
		t.size = frame
		t.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.visible = not (k == "closed" and opened) and not (k == "open" and not opened)
		rig.add_child(t)
	# the light falls on it: the same warm pool laid over the box, added, so the lit faces warm and the far side stays dark
	var on_box := _cache_glow(at.call(A.lidTop) + Vector2(-200, -120), 520.0, Color(1.0, 0.7, 0.4, 0.22))
	on_box.material = CanvasItemMaterial.new()
	(on_box.material as CanvasItemMaterial).blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	screen.remove_child(on_box)   # it lies on the box, and draws back with it
	rig.add_child(on_box)
	on_box.position = (on_box.position - o0) / s0
	on_box.size /= s0
	var sl := _stage_title("A Hidden Cache", "hidden", "Behind a fall of loose stones, a strongbox sealed with rust and pitch. Someone meant to come back for it." if not opened else String(n.cache_spoils.text))
	if opened:
		_finds(n.cache_spoils.gains, Vector2(790, 816), 300.0)
		_go("Onward", Vector2(1210, 870), Vector2(290, 64), func(): _done_node(""))
		return
	Tutor.offer.call_deferred("cache")
	var tools := int(Run.r.supplies.get("tools", 0))
	var tl_count := _cache_tools(tools)
	var holds := "gold and a rune" + (", and gear" if bool(Run.shape().get("cache_gear", false)) else "")
	var slips: Array = []
	var pry := func():
		if tools < 1 or _cache_rig != rig:
			return
		for sp in slips:
			sp.disabled = true
			sp.create_tween().tween_property(sp, "modulate:a", 0.0, 0.2)
		var text := Run.hidden_cache()
		n.cache_spoils = {"text": text, "gains": Run.gains.duplicate(true)}
		Run.save()
		var left := int(Run.r.supplies.get("tools", 0))
		tl_count.text = "%d tool%s" % [left, "" if left == 1 else "s"]
		_cache_pry(n, rig, A, sl)
	_cache_pry_cb = pry
	slips.append(_slip("Pry it open (1 tool): %s" % holds, Vector2(250, 880), 540, pry, tools >= 1))
	Ink.scroll(slips[-1])
	if tools < 1:
		slips[0].tooltip_text = "The company has no tools. Merchants and the camp's market sell them."
	slips.append(_slip("Leave it sealed: the company presses on", Vector2(810, 880), 540, func(): _done_node("")))
	Ink.scroll(slips[-1])
	# the box itself can be clicked to pry it; it warms a little under the cursor
	if tools >= 1:
		var hit := Button.new()
		hit.flat = true
		for st in ["normal", "hover", "pressed", "focus", "disabled"]:
			hit.add_theme_stylebox_override(st, StyleBoxEmpty.new())
		var bb: Array = A.bbox_closed
		hit.position = at.call([bb[0], bb[1]])
		hit.size = (at.call([bb[2], bb[3]]) - hit.position)
		hit.tooltip_text = "Pry it open (1 tool)"
		hit.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		var closed: Control = rig.get_node("closed")
		hit.mouse_entered.connect(func(): closed.modulate = Color(1.12, 1.06, 0.98))
		hit.mouse_exited.connect(func(): closed.modulate = Color.WHITE)
		hit.pressed.connect(func():
			hit.queue_free()
			pry.call())
		slips.append(hit)
		screen.add_child(hit)

## The pry, played out: the bar slides in along its shaft till the claw bites the seam, two heaves (the box rattles,
## the wood groans), then the third tears the hasp out: the shut box gives way to the open one with a puff of dust and a
## jolt, the bar drops away, and the goods rise out of the box's mouth and settle on their tiles in front of it.
func _cache_pry(n: Dictionary, rig: Control, A: Dictionary, line: Label) -> void:
	var at := func(p) -> Vector2: return CACHE_O2 + Vector2(p[0], p[1]) * CACHE_S2   # where things stand once it is open
	var bf: Array = A.bar_frame
	var bar := TextureRect.new()
	bar.texture = load("res://assets/art/cache/bar.webp")
	bar.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bar.stretch_mode = TextureRect.STRETCH_SCALE
	bar.size = Vector2(bf[2], bf[3])
	bar.position = Vector2(bf[0], bf[1])
	bar.pivot_offset = Vector2(A.seam[0] - bf[0], A.seam[1] - bf[1])
	bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	rig.add_child(bar)
	var dir := Vector2(A.bar_dir[0], A.bar_dir[1]).normalized()
	var home := bar.position
	bar.position = home + dir * 700.0
	bar.modulate.a = 0.0
	var closed: Control = rig.get_node("closed")
	var opn: Control = rig.get_node("open")
	var tw := rig.create_tween()
	tw.tween_property(bar, "modulate:a", 1.0, 0.15)
	tw.parallel().tween_property(bar, "position", home, 0.4).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	tw.tween_callback(func(): Sfx.play("hit.blocked"))
	for k in 2:   # two heaves: the handle bears down, the box rattles, the bar springs back
		tw.tween_property(bar, "rotation", -0.05 - 0.02 * k, 0.16).set_trans(Tween.TRANS_SINE)
		tw.parallel().tween_property(closed, "position", Vector2(0, -6 - 4 * k), 0.08)
		tw.tween_callback(func(): Sfx.play("hit.blunt", {"vol_db": -8.0}))
		tw.tween_property(closed, "position", Vector2.ZERO, 0.06)
		tw.parallel().tween_property(bar, "rotation", 0.0, 0.22).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		tw.tween_interval(0.12)
	tw.tween_property(bar, "rotation", -0.16, 0.14).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	tw.tween_callback(func():
		# the hasp tears out: the open box in its place, dust off the seam, a jolt
		Sfx.play("hit.blunt")
		closed.visible = false
		opn.visible = true
		opn.scale = Vector2(1.0, 0.985)
		opn.pivot_offset = Vector2(A.foot[0], A.foot[1])
		opn.create_tween().tween_property(opn, "scale", Vector2.ONE, 0.25).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		_cache_dust(at.call(A.seam), at.call(A.hinge))
		# the view draws back from the standing lid, still shaking from the wrench
		rig.create_tween().tween_method(func(u: float):
			var e := 1.0 - pow(1.0 - u, 3.0)
			var j := maxf(0.0, 1.0 - u * 2.2) * (0.0 if UiStyle.reduced_motion() else 1.0)
			rig.scale = Vector2.ONE * lerpf(CACHE_S, CACHE_S2, e)
			rig.position = CACHE_O.lerp(CACHE_O2, e) + Vector2(sin(u * 71.0) * 5.0, cos(u * 57.0) * 4.0) * j, 0.0, 1.0, 0.45)
		var lt := line.create_tween()   # the words give way to what was found
		lt.tween_property(line, "modulate:a", 0.0, 0.15)
		lt.tween_callback(func(): line.text = String(n.cache_spoils.text))
		lt.tween_property(line, "modulate:a", 1.0, 0.3)
		var fall := bar.create_tween().set_parallel(true)
		fall.tween_property(bar, "rotation", 0.5, 0.5).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
		fall.tween_property(bar, "position", home + dir * 500.0 + Vector2(0, 260), 0.5).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
		fall.tween_property(bar, "modulate:a", 0.0, 0.5).set_delay(0.15))
	tw.tween_interval(0.35)
	tw.tween_callback(func():
		_finds(n.cache_spoils.gains, Vector2(790, 816), 300.0, at.call(A.mouth))
		var go := _go("Onward", Vector2(1210, 870), Vector2(290, 64), func(): _done_node(""))
		go.modulate.a = 0.0
		go.create_tween().tween_property(go, "modulate:a", 1.0, 0.3).set_delay(0.4 + 0.2 * n.cache_spoils.gains.size()))

## The ground the bespoke stops stand on, the same in every world (Cole, 2026-12-16: the cache and the shrine may repeat
## from world to world "as long as we make the background ambiguous"): open dark ground under mist, nothing that names a
## place (tools/art/stage/ground.js).
const STAGE_GROUND := "res://assets/art/stage/ground.webp"

## The stage the bespoke stops share (the cache, the shrine): the ground pushed back (darker, a floor of shadow for the
## thing to stand on), the company's lantern pooling warm from the upper left and breathing, the corners lost in dark.
func _stage_backdrop(lamp_c: Vector2) -> void:
	var shade := ColorRect.new()
	shade.color = Color(0.05, 0.03, 0.02, 0.2)
	shade.size = size
	Stage.bleed(shade)
	screen.add_child(shade)
	var floor_g := Gradient.new()
	floor_g.set_color(0, Color(0.02, 0.015, 0.01, 0.0))
	floor_g.set_color(1, Color(0.02, 0.015, 0.01, 0.35))   # light: the ground itself must stay seen, running on under the thing
	var floor_t := GradientTexture2D.new()
	floor_t.gradient = floor_g
	floor_t.fill_from = Vector2(0, 0)
	floor_t.fill_to = Vector2(0, 1)
	var fl := TextureRect.new()
	fl.texture = floor_t
	fl.position = Vector2(0, 560)
	fl.size = Vector2(1600, 440)
	fl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	Stage.bleed(fl, Stage.ALL)
	screen.add_child(fl)
	var lamp := _cache_glow(lamp_c, 620.0, Color(1.0, 0.72, 0.38, 0.42))
	var fk := lamp.create_tween().set_loops()
	fk.tween_property(lamp, "modulate:a", 0.82, 0.9).set_trans(Tween.TRANS_SINE)
	fk.tween_property(lamp, "modulate:a", 1.0, 1.1).set_trans(Tween.TRANS_SINE)
	screen.add_child(_cache_vignette())

## The title on its cartouche with the stop's ink emblem either side, the world's name, and one line of story under it
## in cream on the dark; returns the story line's label (the stop rewrites it with what happened).
func _stage_title(title: String, ink: String, line: String) -> Label:
	_tex("res://assets/art/map/cartouche.png", Vector2(480, 22), Vector2(640, 86))
	for x in [384, 1136]:
		var em := _tex("res://assets/art/map/ink_%s.png" % ink, Vector2(x, 24), Vector2(80, 80))
		em.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	var tl := _lbl(title, Vector2(480, 30), Vector2(640, 66), 38, UiStyle.font_bl, UiStyle.RED_D)
	tl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	tl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	var wl := _lbl(Run.world_name(), Vector2(400, 112), Vector2(800, 26), 18, UiStyle.font_it, UiStyle.CREAM)
	wl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_cache_outline(wl)
	var sl := _lbl(line, Vector2(300, 146), Vector2(1000, 60), 22, UiStyle.font_it, Color("e8dcc0"))
	sl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_cache_outline(sl)
	return sl

## A layered piece of stop art (assets/art/<dir>/<layer>.webp, all in one frame) in a rig at origin o, scale k.
func _stage_rig(dir: String, layers: Array, frame: Vector2, o: Vector2, k: float) -> Control:
	var rig := Control.new()
	rig.mouse_filter = Control.MOUSE_FILTER_IGNORE
	rig.position = o
	rig.scale = Vector2(k, k)
	screen.add_child(rig)
	for name in layers:
		var t := TextureRect.new()
		t.name = name
		t.texture = load("res://assets/art/%s/%s.webp" % [dir, name])
		t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		t.stretch_mode = TextureRect.STRETCH_SCALE
		t.size = frame
		t.mouse_filter = Control.MOUSE_FILTER_IGNORE
		rig.add_child(t)
	return rig

static var _cache_a: Dictionary = {}
func _cache_anchors() -> Dictionary:
	if _cache_a.is_empty():
		var f := FileAccess.open("res://assets/art/cache/anchors.json", FileAccess.READ)
		_cache_a = JSON.parse_string(f.get_as_text()) if f != null else {}
	return _cache_a

## A soft round pool of light (screen, never a hard disc), centre c, radius r.
func _cache_glow(c: Vector2, r: float, col: Color) -> TextureRect:
	var g := Gradient.new()
	g.set_color(0, col)
	g.set_color(1, Color(col, 0.0))
	g.add_point(0.45, Color(col, col.a * 0.4))
	var gt := GradientTexture2D.new()
	gt.gradient = g
	gt.fill = GradientTexture2D.FILL_RADIAL
	gt.fill_from = Vector2(0.5, 0.5)
	gt.fill_to = Vector2(1.0, 0.5)
	gt.width = 256
	gt.height = 256
	var t := TextureRect.new()
	t.texture = gt
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_SCALE
	t.position = c - Vector2(r, r)
	t.size = Vector2(r, r) * 2.0
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen.add_child(t)
	return t

## The corners lost in the dark.
func _cache_vignette() -> TextureRect:
	var g := Gradient.new()
	g.set_color(0, Color(0, 0, 0, 0))
	g.set_color(1, Color(0.01, 0.005, 0.0, 0.85))
	g.add_point(0.55, Color(0, 0, 0, 0.1))
	var gt := GradientTexture2D.new()
	gt.gradient = g
	gt.fill = GradientTexture2D.FILL_RADIAL
	gt.fill_from = Vector2(0.5, 0.45)
	gt.fill_to = Vector2(1.05, 0.45)
	var t := TextureRect.new()
	t.texture = gt
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_SCALE
	t.size = size
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	Stage.bleed(t)
	return t

## Cream text on the dark keeps a soft ink outline so it reads over the backdrop.
func _cache_outline(l: Label) -> void:
	l.add_theme_color_override("font_outline_color", Color(0.04, 0.025, 0.015, 0.9))
	l.add_theme_constant_override("outline_size", 7)

## The company's tools, top right: the icon and the count.
func _cache_tools(n: int) -> Label:
	screen.add_child(UiStyle.icon_rect("tools", Vector2(1340, 36), 44))
	var l := _lbl("%d tool%s" % [n, "" if n == 1 else "s"], Vector2(1392, 44), Vector2(160, 30), 22, UiStyle.font_sc, UiStyle.CREAM)
	_cache_outline(l)
	return l

## Dust shaken out of the seam as the lid tears free: a burst along the seam rising and spreading, greying out.
func _cache_dust(a: Vector2, b: Vector2) -> void:
	var p := CPUParticles2D.new()
	p.position = (a + b) / 2.0
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	p.emission_rect_extents = Vector2(absf(b.x - a.x) / 2.0 + 120.0, 30.0)
	p.amount = 90
	p.one_shot = true
	p.explosiveness = 0.85
	p.lifetime = 1.4
	p.direction = Vector2(0, -1)
	p.spread = 70.0
	p.initial_velocity_min = 30.0
	p.initial_velocity_max = 120.0
	p.gravity = Vector2(0, 30)
	p.damping_min = 20.0
	p.damping_max = 40.0
	p.scale_amount_min = 2.0
	p.scale_amount_max = 6.0
	var ramp := Gradient.new()
	ramp.set_color(0, Color(0.75, 0.7, 0.62, 0.7))
	ramp.set_color(1, Color(0.6, 0.56, 0.5, 0.0))
	p.color_ramp = ramp
	screen.add_child(p)
	p.emitting = true
	get_tree().create_timer(2.0).timeout.connect(p.queue_free)

## What the cache or the shrine gave lies on the ground before it, as what an event gives does (Cole, 2026-12-31), its name and what it does lettered
## below it; `from`: it comes out of there.
func _finds(gains: Array, mid: Vector2, step: float, from := Vector2(-1, -1)) -> void:
	if gains.is_empty():
		return
	var h := Control.new()
	h.name = "Finds"
	h.size = Vector2(1600, 1000)
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen.add_child(h)
	var o := {"step": step, "told": true, "tint": Color("f0e0c8"), "big": 1.05, "low": 66.0}
	if from.x >= 0.0:
		o.from = from
	EventPlace._laid(gains, mid, h, o)

## The things a stop handed over, laid out as objects (playtest 2026-12-16): each on its own parchment tile, its icon
## large, the name in small capitals and what it is or does beneath; hover a tile for its full text. Up to three a row.
## `from` (the hidden cache): each tile rises out of that point and flies to its place instead of settling from above.
func _spoils_row(gains: Array, pos: Vector2, w: float, from := Vector2(-1, -1), th := 226.0) -> void:
	if gains.is_empty():
		return
	var per := mini(3, gains.size())
	var gap := 18.0
	var tw: float = minf(214.0, (w - gap * (per - 1)) / per)
	var x0: float = pos.x + (w - (per * tw + (per - 1) * gap)) / 2.0
	# the tiles sit in a holder, so the writ's own settling (UiFlair.settle, on the screen's children) leaves their
	# entrance alone
	var holder := Control.new()
	holder.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen.add_child(holder)
	for i in gains.size():
		var g: Dictionary = gains[i]
		var at := Vector2(x0 + (i % per) * (tw + gap), pos.y + floorf(i / float(per)) * (th + 12.0))
		var tile := _panel(at, Vector2(tw, th), holder)
		var isz := 100.0 if th >= 220.0 else 84.0
		var ic := UiStyle.icon_rect(String(g.icon), Vector2((tw - isz) / 2.0, 12), isz)
		tile.add_child(ic)
		var nl := UiStyle.label(String(g.name), 20, UiStyle.font_sc, UiStyle.INK)
		nl.position = Vector2(8, isz + 18)
		nl.size = Vector2(tw - 16, 26)
		nl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		nl.clip_text = true
		nl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		tile.add_child(nl)
		var dl := UiStyle.label(String(g.text), 15 if th < 240.0 else 16, UiStyle.font_it, UiStyle.BROWN)
		dl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		dl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		dl.max_lines_visible = 3 if th < 240.0 else 4
		dl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		tile.add_child(dl)
		dl.position = Vector2(12, isz + 48)
		dl.custom_minimum_size = Vector2(tw - 24, 0)
		dl.size = Vector2(tw - 24, th - isz - 54)
		if th >= 240.0 and dl.get_line_count() > 4:   # long words: a size smaller, rather than cut
			dl.add_theme_font_size_override("font_size", 14)
			dl.max_lines_visible = 5
		if dl.get_line_count() > dl.max_lines_visible or UiStyle.font_sc.get_string_size(nl.text, HORIZONTAL_ALIGNMENT_LEFT, -1, 20).x > nl.size.x:
			tile.mouse_filter = Control.MOUSE_FILTER_PASS   # said again only where it could not all be printed
			tile.tooltip_text = "%s\n%s" % [g.name, g.text]
		tile.modulate = Color(1, 1, 1, 0)
		if from.x >= 0.0:
			# out of the box: small at its mouth, lifted clear of it, then carried to its place, a beat apart
			tile.pivot_offset = Vector2(tw, th) / 2.0
			tile.scale = Vector2(0.3, 0.3)
			tile.position = from - tile.pivot_offset
			var up := from - tile.pivot_offset + Vector2(0, -150)
			var fl := tile.create_tween()
			fl.tween_interval(i * 0.22)
			fl.tween_callback(func(): Sfx.play("relic.gain", {"vol_db": -6.0}) if String(g.icon) != "gold" else UiFeel.money_sound(int(String(g.name))))
			fl.tween_property(tile, "modulate", Color.WHITE, 0.15)
			fl.parallel().tween_property(tile, "position", up, 0.3).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
			fl.parallel().tween_property(tile, "scale", Vector2(0.55, 0.55), 0.3)
			fl.tween_property(tile, "position", at, 0.45).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN_OUT)
			fl.parallel().tween_property(tile, "scale", Vector2.ONE, 0.45)
			continue
		# set out a beat apart, each settling down onto the page
		tile.position.y -= 18.0
		var tw2 := tile.create_tween().set_parallel(true)
		tw2.tween_property(tile, "modulate", Color.WHITE, 0.25).set_delay(0.5 + i * 0.15)
		if String(g.icon) == "gold":
			UiFeel.money_sound(int(String(g.name)), false, 0.6 + i * 0.15)
		tw2.tween_property(tile, "position:y", at.y, 0.3).set_delay(0.5 + i * 0.15).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)

func show_field_camp() -> void:
	Telemetry.where("descent: field camp")
	_place_music("camp")
	if CampView.on("field"):
		CampView.at(self, "field").field()
		Tutor.offer.call_deferred("camp")
		return
	_writ("Field Camp", Run.world_name(), "", "camp")
	Tutor.offer.call_deferred("camp")
	_story_art(_vignette("field_camp"), STORY_ART_POS, Vector2(STORY_ART_SIZE.x, 330))
	_purse([["food", Run.r.supplies.food], ["tools", Run.r.supplies.get("tools", 0)]])
	# the company round the fire, under the picture: how each stands before the night
	var hs := Run.living()
	var cw: float = STORY_ART_SIZE.x / maxf(1.0, hs.size())
	for i in hs.size():
		var h: Dictionary = hs[i]
		var cx: float = STORY_ART_POS.x + cw * i + cw / 2
		_oval(h, Vector2(cx - 54, 554), 108, false)
		var nm := _lbl(String(h.name) if hs.size() < 4 else String(h.name).get_slice(" ", 0), Vector2(cx - cw / 2, 686), Vector2(cw, 26), 18, UiStyle.font_sc, UiStyle.INK)
		nm.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		var bw := minf(184.0, cw - 4.0)
		_tbar(Vector2(cx - bw / 2, 720), bw, float(h.hp) / Run.max_hp(h), "bar_red", "%d / %d" % [int(h.hp), Run.max_hp(h)])
		_tbar(Vector2(cx - bw / 2, 754), bw, float(h.stress) / 200.0, "bar_violet", "Stress %d" % int(h.stress))
	var t := _rich("[i]" + UiFlair.initial("Two food to make camp. Choose how the night is spent.", 58) + "[/i]", Vector2(STORY_X, 196), Vector2(STORY_W, 90), 24)
	UiFlair.write_in(t, 0.7, 0.2)
	_page_rule(Vector2(STORY_X, 292))
	var can := int(Run.r.supplies.food) >= 2
	var y := 316.0
	const SH := 108.0
	for o in [["Rest: heal 30% of max HP and shed 10 stress", "rest", "n_camp"], ["Talk through the night: shed 25 stress", "talk", "rl_twin_wick_candle"]]:
		var k: String = o[1]
		_slip(String(o[0]), Vector2(STORY_X, y), STORY_W, func(): UiFeel.hush(); Sfx.play("camp.rest"); _done_node(Run.field_camp(k)), can, SH, String(o[2]))
		y += SH + 10.0
	# Rules v2, rule 19: the company may instead hone its cards, one upgrade per hero
	_slip("Hone: each hero upgrades one card", Vector2(STORY_X, y), STORY_W, func():
		if Run.r.supplies.food < 2:
			_toast("Not enough food to make camp (2 needed).")
			return
		Run.r.supplies.food -= 2
		var back := func():
			Run.r.supplies.food += 2   # nothing honed yet: the food goes back in the pack
			show_field_camp()
		_upgrade_each(Run.living().duplicate(), func(): _done_node("The company hones its craft by the fire."), back), can, SH, "rl_whetstone_psalter")
	y += SH + 10.0
	# deck thinning (Cole, 2026-12-08): the night spent mending the kit, one card struck per hero, for 1 tools
	_slip("Mend the kit: each hero strikes one card · 1 tools", Vector2(STORY_X, y), STORY_W, func():
		var why := Run.camp_strike()
		if why != "":
			_toast(why)
			return
		_strike_each(Run.living().duplicate(), func(): _done_node("By the fire the company mends its kit and leaves the dead weight behind.")),
		can and int(Run.r.supplies.get("tools", 0)) >= 1 and Run.living().any(func(h): return Run.can_strike(h)), SH, "tools")
	_btn("Press on", FOOT_R, Vector2(220, 52), func(): _done_node(""))

## A screen's own illustration if it has one (assets/art/ui/vignettes/<name>.png), else the current room's painting.
func _vignette(name: String) -> String:
	var p := "res://assets/art/ui/vignettes/%s.png" % name
	return p if ResourceLoader.exists(p) else _room_art()

## One upgrade for each hero in turn, then `done`. A hero may pass.
## `back` (Cole, 2026-12-08) returns to the screen this came from; it is offered only on the first hero's screen, before
## any card has been changed.
func _upgrade_each(hs: Array, done: Callable, back := Callable()) -> void:
	if hs.is_empty():
		done.call()
		return
	var h: Dictionary = hs.pop_front()
	_pick_upgrade(h, func(): _upgrade_each(hs, done), 0, back)

## Upgrading (playtest 2026-12-01): every card in the deck is shown, duplicates included, and an upgrade changes only
## the one copy picked. Hovering a card shows its upgraded face beside it; picking one asks for confirmation with the
## card as it is and as it will be, side by side.
func _pick_upgrade(h: Dictionary, after: Callable, cost := 0, back := Callable()) -> void:
	if CampView.spread_out(self) != null:
		camp.hone(h, after, cost, back)
		return
	var can := 0
	for cid in h.deck:
		if _upgradable(String(cid)):
			can += 1
	next_who = _owner(h)
	_writ("Upgrade a Card", "%s: choose one copy to upgrade, or pass. %d of %d can be upgraded." % [h.name, can, h.deck.size()])
	# the left column: the hero, then the hovered copy's upgraded face, centred on one axis
	var col_c := SHEET_L + 125.0
	_oval(h, Vector2(col_c - 45, 196), 90)
	if cost > 0:
		_counter("gold", "%d · costs %d" % [Run.r.gold, cost], Vector2(col_c - 80, 336), 18)
	var pv := Control.new()
	pv.position = Vector2(col_c - 125, 392)
	pv.size = Vector2(250, 430)
	pv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen.add_child(pv)
	var pv_l := _lbl("Hover a card to see it upgraded.", Vector2(col_c - 125, 392), Vector2(250, 60), 15, UiStyle.font_it, UiStyle.BROWN)
	pv_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	pv_l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	var n: int = h.deck.size()
	# the largest card size that fits the space right of the hero column, the grid centred in it (Cole, 2026-12-02)
	var pts: Array = _grid(n, Rect2(SHEET_L + 270.0, 190.0, SHEET_R - SHEET_L - 270.0, FOOT_Y - 20.0 - 190.0))
	var sc: float = pts[-1].x
	var order := []
	for i in n:
		order.append(i)
	# upgradable copies first, then the rest, each group by name so duplicates sit together
	order.sort_custom(func(a, b):
		var ua := _upgradable(String(h.deck[a]))
		var ub := _upgradable(String(h.deck[b]))
		if ua != ub:
			return ua
		return String(Data.CARDS[h.deck[a]].name) < String(Data.CARDS[h.deck[b]].name))
	for k in order.size():
		var i: int = order[k]
		var cid: String = h.deck[i]
		var x: float = pts[k].x
		var y: float = pts[k].y
		var up := _upgradable(cid)
		var idx := i
		var cv := _card(cid, Vector2(x, y), sc, (func(): _confirm_upgrade(h, idx, after, cost, back)) if up else Callable())
		_magnify(cv)
		if not up:
			cv.modulate = Color(0.7, 0.66, 0.6, 0.75)
			cv.tooltip_text = "Already upgraded." if cid.ends_with("+") else "This card has no upgrade."
		else:
			cv.mouse_entered.connect(func(): _upgrade_preview(pv, pv_l, cid))
	if back.is_valid():
		_btn("Back", FOOT_L, Vector2(160, 52), back, null, "Back to the last screen. Nothing has been upgraded yet.")
	# at the market an upgrade is bought one at a time, so passing is going back to the stall
	if cost > 0:
		_btn("Back to the market", FOOT_L, Vector2(250, 52), after)
	else:
		_btn("Pass", FOOT_R, Vector2(220, 52), after)

## A small card on a crowded screen (Strike a Card, Upgrade a Card) shows a full-size copy beside it while hovered, so
## its text can be read (2026-12-04: up to fifteen cards at half size were hard to read). The copy sits to the right of
## the card, or to its left near the right edge, held on screen, and takes no clicks.
const MAGNIFY := 1.55
func _magnify(cv: UiCard) -> void:
	if cv.scale.x >= 1.2:
		return
	var big: Array = [null]
	cv.mouse_entered.connect(func():
		if big[0] != null and is_instance_valid(big[0]):
			big[0].queue_free()
		var m := UiCard.new()
		m.setup(main, -1, -1, cv.card_id)
		m.scale = Vector2(MAGNIFY, MAGNIFY)
		var w := UiCard.W * MAGNIFY
		var hgt := UiCard.H * MAGNIFY
		var r := cv.get_global_rect()
		var x := r.end.x + 14.0 if r.end.x + 14.0 + w < 1560.0 else r.position.x - 14.0 - w
		var y := clampf(r.get_center().y - hgt / 2.0, 172.0, 1000.0 - 30.0 - hgt)   # below the writ's title and line
		m.position = Vector2(x, y) - screen.global_position
		m.base_y = m.position.y
		m.z_index = 60
		screen.add_child(m)
		_no_mouse(m)
		_no_mouse.call_deferred(m)   # the card builds its parts when it enters the tree
		m.modulate.a = 0.0   # it comes up from the small card's side, quickly, and does not pop
		var side := 10.0 if x > r.position.x else -10.0
		m.position.x -= side
		var tw := m.create_tween().set_parallel()
		tw.tween_property(m, "modulate:a", 1.0, 0.11)
		tw.tween_property(m, "position:x", m.position.x + side, 0.15).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
		big[0] = m)
	cv.mouse_exited.connect(func():
		if big[0] != null and is_instance_valid(big[0]):
			var gone: UiCard = big[0]
			var tw := gone.create_tween()
			tw.tween_property(gone, "modulate:a", 0.0, 0.08)
			tw.tween_callback(gone.queue_free)
		big[0] = null)
	cv.tree_exiting.connect(func():
		if big[0] != null and is_instance_valid(big[0]):
			big[0].queue_free())

static func _no_mouse(n: Node) -> void:
	if n is Control:
		(n as Control).mouse_filter = Control.MOUSE_FILTER_IGNORE
	for c in n.get_children():
		_no_mouse(c)

## "x3" pressed into a drop of red wax on the card's top corner: how many copies of it the deck holds.
func _copies(cv: UiCard, n: int) -> void:
	var seal := TextureRect.new()
	seal.texture = load("res://assets/art/ui/seal.png")
	seal.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	seal.position = Vector2(UiCard.W - 38, -13)
	seal.size = Vector2(48, 48)
	seal.mouse_filter = Control.MOUSE_FILTER_IGNORE
	seal.z_index = 3
	var l := UiStyle.label("\u00d7%d" % n, 21, UiStyle.font_sc, Color("f8ead0"))
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.size = Vector2(48, 45)
	l.add_theme_color_override("font_outline_color", Color(0.25, 0.03, 0.02, 0.9))
	l.add_theme_constant_override("outline_size", 5)
	seal.add_child(l)
	cv.add_child(seal)

## Card positions for n cards in `area`: the largest scale that fits, the rows as even as they can be and each centred,
## the block a little above the middle. The last entry holds the scale in x (callers read pts[-1].x).
func _grid(n: int, area: Rect2) -> Array:
	var sc := 0.6
	for t in [1.5, 1.4, 1.3, 1.22, 1.16, 1.1, 1.05, 1.0, 0.9, 0.8, 0.72, 0.66, 0.6]:
		var tw: float = UiCard.W * t + 12.0
		if ceil(float(n) / max(1, int((area.size.x + 12.0) / tw))) * (UiCard.H * t + 14.0) <= area.size.y:
			sc = t
			break
	var cw: float = UiCard.W * sc + 12.0
	var ch: float = UiCard.H * sc + 14.0
	var most: int = max(1, min(n, int((area.size.x + 12.0) / cw)))
	var rows: int = int(ceil(float(n) / most))
	var per_row: int = int(ceil(float(n) / maxi(1, rows)))
	var y0: float = area.position.y + max(0.0, (area.size.y - (rows * ch - 14.0)) / 2.0) * 0.6
	var out := []
	for k in n:
		var row := int(k / per_row)
		var in_row: int = mini(per_row, n - row * per_row)
		var x0: float = area.position.x + (area.size.x - (in_row * cw - 12.0)) / 2.0
		out.append(Vector2(x0 + (k % per_row) * cw, y0 + row * ch))
	out.append(Vector2(sc, 0))
	return out

func _upgradable(cid: String) -> bool:
	return not cid.ends_with("+") and Data.CARDS.has(cid + "+")

func _upgrade_preview(pv: Control, pv_l: Label, cid: String) -> void:
	for c in pv.get_children():
		c.queue_free()
	pv_l.text = "%s, upgraded:" % Data.CARDS[cid].name
	var cv := UiCard.new()
	cv.setup(main, -1, -1, cid + "+")
	cv.scale = Vector2(1.25, 1.25)
	cv.position = Vector2((250 - UiCard.W * 1.25) / 2.0, 52)
	cv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pv.add_child(cv)
	cv.modulate.a = 0.0
	cv.create_tween().tween_property(cv, "modulate:a", 1.0, 0.12)
	var diff := _upgrade_diff(cid)
	if diff != "":
		var dl := _lbl(diff, Vector2(0, 52 + UiCard.H * 1.25 + 6), Vector2(250, 60), 15, UiStyle.font_it, UiStyle.RED_D, pv)
		dl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		dl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER

## What the upgrade changes, in a line, for upgrades whose text reads the same (a cost cut, say).
func _upgrade_diff(cid: String) -> String:
	var a: Dictionary = Data.CARDS[cid]
	var b: Dictionary = Data.CARDS[cid + "+"]
	var parts := []
	if int(a.cost) != int(b.cost):
		parts.append("costs %s instead of %s" % ["X" if int(b.cost) < 0 else str(b.cost), "X" if int(a.cost) < 0 else str(a.cost)])
	var ka: Array = a.get("kw", [])
	var kb: Array = b.get("kw", [])
	for k in kb:
		if not ka.has(k):
			parts.append("gains " + String(k))
	for k in ka:
		if not kb.has(k):
			parts.append("loses " + String(k))
	if String(a.text) != String(b.text) and parts.is_empty():
		return ""
	return ("Upgrade: " + ", ".join(parts) + ".") if not parts.is_empty() else ""

func _confirm_upgrade(h: Dictionary, idx: int, after: Callable, cost: int, back := Callable()) -> void:
	if CampView.spread_out(self) != null:
		camp.hone_sure(h, idx, after, back, cost)
		return
	var cid: String = h.deck[idx]
	next_who = _owner(h)
	_writ("Upgrade %s?" % Data.CARDS[cid].name, "%s's copy as it is, and as it will be. Only this copy changes." % h.name)
	var sc := 2.15
	var cw: float = UiCard.W * sc
	_card(cid, Vector2(800 - cw - 90, 196), sc)
	_card(cid + "+", Vector2(800 + 90, 196), sc)
	var ar := _lbl("→", Vector2(770, 196 + UiCard.H * sc / 2 - 30), Vector2(60, 60), 48, UiStyle.font_bl, UiStyle.RED_D)
	ar.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var diff := _upgrade_diff(cid)
	if diff != "":
		var dl := _lbl(diff, Vector2(400, 196 + UiCard.H * sc + 10), Vector2(800, 28), 18, UiStyle.font_it, UiStyle.RED_D)
		dl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_go("Upgrade" + (" · %d gold" % cost if cost > 0 else ""), Vector2(800 - 180, FOOT_Y - 4), Vector2(360, 60), func():
		if cost > 0:
			if Run.r.gold < cost:
				_no_gold()
				return
			Run.r.gold -= cost   # paid only when the upgrade is confirmed
		if idx < h.deck.size() and String(h.deck[idx]) == cid:
			h.deck[idx] = cid + "+"
			Telemetry.upgrade(h, cid)
			UiFeel.honed(cid + "+", Rect2(Vector2(890, 196), Vector2(UiCard.W, UiCard.H) * sc), Vector2(-1, -1), Rect2(Vector2(800 - cw - 90, 196), Vector2(UiCard.W, UiCard.H) * sc))
		Run.save()
		after.call())
	_btn("Back", FOOT_L, Vector2(160, 52), func(): _pick_upgrade(h, after, cost, back))

## The Camp (2026-12-04: rows of identical small buttons over empty parchment). Each hero's row offers only what
## applies to them, greyed when it would do nothing or cannot be paid; hovering a treatment shows its result on that
## hero's bars ("34 -> 48"). The chapter house's services stand beneath as four tiles with their icons.
func show_waypoint() -> void:
	Telemetry.where("descent: waypoint")
	# the camp is the room being resolved until the company leaves it (playtest 2026-12-16): after the guardian's
	# spoils it opened with no room marked, so Back from The Company went to the chart, and a reload lost the camp
	if String(Run.node(Run.r.at).get("type", "")) == "waypoint" and String(Run.r.get("resolving", "")) != String(Run.r.at):
		Run.r.resolving = Run.r.at
		Run.save()
	_place_music("camp")
	if CampView.on("way"):
		CampView.at(self, "way").way()
		Tutor.offer.call_deferred("waypoint")
		return
	_writ("The Camp", "A dry chapter house the living still hold.", "", "waypoint")
	Tutor.offer.call_deferred("waypoint")
	_purse([["gold", Run.r.gold], ["medicine", Run.r.supplies.medicine]])
	var L := SHEET_L
	var W := SHEET_R - SHEET_L
	# one line a hero, its treatments under three heads said once (review 2026-12-23: twelve ribbons in pairs read as one block)
	var cx := [708.0, 892.0, 1090.0, 1284.0]
	var cw := [168.0, 168.0, 178.0, 178.0]
	for k in 3:
		var head: Array = [["Infirmary", "heals in full"], ["Respite", "sheds 40 stress"], ["Treat an injury", "in gold, or with medicine"]][k]
		var hw: float = [168.0, 168.0, 372.0][k]
		_lbl(head[0], Vector2(cx[k], 180), Vector2(hw, 26), 19, UiStyle.font_sc, UiStyle.RED_D).horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		_lbl(head[1], Vector2(cx[k], 204), Vector2(hw, 22), 16, UiStyle.font_it, UiStyle.BROWN).horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var living := Run.living()
	var y := 232.0
	var rh := minf(122.0, 408.0 / maxf(1.0, living.size()) - 12.0)
	for h in living:
		var hh: Dictionary = h
		_panel(Vector2(L, y), Vector2(W, rh))
		var ow := minf(86.0, (rh - 12.0) / 1.2)
		_oval(h, Vector2(L + 14 + (86.0 - ow) / 2, y + (rh - ow * 1.2) / 2), ow, false)
		var my := y + rh / 2.0
		var low := 0.0 if rh > 105.0 else 5.0   # four rows: the lines draw together
		_lbl(h.name, Vector2(L + 116, my - 48 + low), Vector2(430, 28), 22 if low == 0.0 else 20, UiStyle.font_sc, UiStyle.INK)
		var about := "%s \u00b7 level %d" % [Data.HEROES[h.key].subclasses[h.subclass] if h.subclass != "" else Data.HEROES[h.key].name, h.level]
		if h.injuries.size() > 0:
			about += " \u00b7 [color=#9c3d2b]" + ", ".join(h.injuries.map(func(k): return Run.C.injuries[k].name)) + "[/color]"
		_rich("[i]" + about + "[/i]", Vector2(L + 116, my - 20 + low * 0.4), Vector2(450, 26), 17)
		var mhp := Run.max_hp(h)
		var hp_l := _tbar(Vector2(L + 116, my + 12 - low), 206, float(h.hp) / mhp, "bar_red", "%d / %d" % [int(h.hp), mhp])
		var st_l := _tbar(Vector2(L + 338, my + 12 - low), 212, float(h.stress) / 200.0, "bar_violet", "Stress %d" % int(h.stress))
		who = _owner(h)
		var dread: int = Run.dread_count(h.deck)
		var by := my - 21.0
		var heal := _btn("%d gold" % Run.price(20), Vector2(cx[0], by), Vector2(cw[0], 42), func(): _tended(Run.r.gold, Run.infirmary_heal(hh)), null, "Infirmary: %s is healed in full." % h.name)
		heal.disabled = int(h.hp) >= mhp or Run.r.gold < Run.price(20)
		_preview_on(heal, hp_l, "%d \u2192 %d" % [int(h.hp), mhp], "%d / %d" % [int(h.hp), mhp])
		var rest := _btn("%d gold" % Run.price(15), Vector2(cx[1], by), Vector2(cw[1], 42), func(): _tended(Run.r.gold, Run.respite(hh)), null, "Respite: %s sheds 40 stress%s." % [h.name, " and the Dread is lifted from the deck" if dread > 0 else ""])
		rest.disabled = (int(h.stress) <= 0 and dread == 0) or Run.r.gold < Run.price(15)
		_preview_on(rest, st_l, "%d \u2192 %d" % [int(h.stress), max(0, int(h.stress) - 40)], "Stress %d" % int(h.stress))
		if dread > 0:
			_lbl("and lifts Dread", Vector2(cx[1], by + 41), Vector2(cw[1], 20), 15, UiStyle.font_it, UiStyle.RED_D).horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		if h.injuries.size() > 0:
			var tg := _btn("%d gold" % Run.price(35), Vector2(cx[2], by), Vector2(cw[2], 42), func(): _tended(Run.r.gold, Run.treat_injury(hh, false)), null, "One injury of %s's is treated, for gold." % h.name)
			tg.disabled = Run.r.gold < Run.price(35)
			var tm := _btn("1 medicine", Vector2(cx[3], by), Vector2(cw[3], 42), func(): _tended(Run.r.gold, Run.treat_injury(hh, true)), null, "One injury of %s's is treated, with a tincture from the pack." % h.name)
			tm.disabled = int(Run.r.supplies.medicine) <= 0
		else:
			_lbl("unhurt", Vector2(cx[2], my - 13), Vector2(372, 26), 17, UiStyle.font_it, UiStyle.BROWN).horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		y += rh + 12.0
	who = 1
	# the chapter house's services: four tiles under the company, each with its icon and what it is for
	var ty := 640.0
	_section("In the chapter house", Vector2(L, ty), W)
	var tiles := [["The Forge", "Set runes into your gear", "n_forge", show_forge],
		["The Market", "Buy cards, wares and supplies", "n_merchant", func(): show_merchant()],
		["Strike a Card", "Remove one card from a deck \u00b7 %d gold" % Run.price(50), "cull", func(): _pick_removal(Run.price(50), show_waypoint)],
		["The Company", "Decks, gear, talents and injuries", "n_camp", show_roster]]
	var tw := (W - 3 * 16.0) / 4.0
	for i in tiles.size():
		var t: Array = tiles[i]
		_tile(String(t[0]), String(t[1]), String(t[2]), Vector2(L + i * (tw + 16.0), ty + 40), Vector2(tw, 124), t[3])
	_go("Leave the Camp", Vector2(SHEET_R - 300, FOOT_Y + 4), Vector2(300, 58), func(): _done_node(""))

## A treatment at the camp's infirmary, done: coins if it was paid in gold, the linen heard, the page drawn again.
func _tended(gold0: int, said: String) -> void:
	Sfx.play("infirmary.treat")
	if Run.r.gold < gold0:
		UiFeel.paid()
	_toast(said)
	show_waypoint()

## While `b` is hovered, the bar label `l` shows `ahead` (the treatment's result); back to `now` after.
func _preview_on(b: Button, l: Label, ahead: String, now: String) -> void:
	if b.disabled:
		return
	b.mouse_entered.connect(func(): if is_instance_valid(l): l.text = ahead)
	b.mouse_exited.connect(func(): if is_instance_valid(l): l.text = now)

## A service tile: its icon at the left, the name in small capitals, a line of what it is for.
func _tile(title: String, sub: String, icon_id: String, pos: Vector2, sz: Vector2, cb: Callable) -> Button:
	var b := _btn(title, pos, sz, cb)
	for k in ["font_color", "font_hover_color", "font_pressed_color", "font_disabled_color", "font_focus_color"]:
		b.add_theme_color_override(k, Color(0, 0, 0, 0))
	var px := minf(80.0, sz.y - 34.0)
	var ic := UiStyle.icon_rect(icon_id, Vector2(10, (sz.y - px) / 2), px)
	ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(ic)
	var tl := UiStyle.label(title, 24, UiStyle.font_sc, UiStyle.INK)
	tl.position = Vector2(px + 26, sz.y / 2 - 40)
	tl.size = Vector2(sz.x - px - 32, 32)
	tl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(tl)
	var sl := UiStyle.label(sub, 17, UiStyle.font_it, UiStyle.BROWN)
	sl.position = Vector2(px + 26, sz.y / 2 - 6)
	sl.size = Vector2(sz.x - px - 32, 46)
	sl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	sl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(sl)
	return b

func show_forge() -> void:
	Telemetry.where("descent: forge")
	if camp != null or CampView.on("way"):
		CampView.at(self, "way").forge()
		return
	_writ("The Forge", "Set runes into gear sockets. A set rune stays for the run.", "", "forge")
	_section("Runes held", Vector2(SHEET_L, 178), SHEET_R - SHEET_L)
	var held := {}
	for rn in Run.r.runes:
		held[rn] = int(held.get(rn, 0)) + 1
	var living := Run.living()
	var open := 0
	for h in living:
		for slot in Run.SLOTS:
			var it: Dictionary = h.gear[slot]
			if not it.is_empty():
				open += maxi(0, int(Run.C.gear[it.id].sockets) - it.runes.size())
	if held.is_empty():
		_lbl("None. Runes come from spoils and the Market.", Vector2(SHEET_L, 222), Vector2(800, 30), 18, UiStyle.font_it, UiStyle.BROWN)
	var many := held.size() > 4   # more kinds than fit side by side: two rows of them, smaller
	var rw := 340.0 if held.size() > 3 else 420.0
	var rz := 40.0 if many else 54.0
	var ri := 0
	for rn in held:
		var ra := Vector2(SHEET_L + (ri % 4) * rw, 212.0 + int(ri / 4) * 44.0)
		screen.add_child(UiStyle.icon_rect(rn, ra, rz))
		_lbl(Run.C.runes[rn].name + (" \u00d7%d" % held[rn] if held[rn] > 1 else ""), ra + Vector2(rz + 6, 0.0 if many else 4.0), Vector2(rw - rz - 10, 24), 17 if many else 19, UiStyle.font_sc)
		_lbl(Run.C.runes[rn].text, ra + Vector2(rz + 6, 20.0 if many else 30.0), Vector2(rw - rz - 10, 22), 15 if many else 16, UiStyle.font_it, UiStyle.BROWN)
		ri += 1
	# where a rune could go, said when nowhere can take one
	if not held.is_empty() and open == 0:
		var nl := _lbl("No open socket: only gear with a socket takes a rune. Look for it in spoils, caches and the Market.", Vector2(400, 838), Vector2(1080, 30), 18, UiStyle.font_it, UiStyle.RED_D)
		nl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	var y := 310.0 if many else 288.0
	var rh := minf(166.0, (808.0 - y) / maxf(1.0, living.size()) - 10.0)
	var set_row := not held.is_empty() and open > 0
	var wz := 84.0 if rh >= 150.0 else 62.0
	for h in living:
		_panel(Vector2(SHEET_L, y), Vector2(SHEET_R - SHEET_L, rh))
		var ow := minf(104.0, (rh - 16.0) / 1.2)
		_oval(h, Vector2(SHEET_L + 14, y + (rh - ow * 1.2) / 2), ow, false)
		var nl := _lbl(h.name, Vector2(SHEET_L + 26 + ow, y + 4), Vector2(270 - ow, rh - 8), 20, UiStyle.font_sc)
		nl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		var can_set := set_row and Run.SLOTS.any(func(sl): return not h.gear[sl].is_empty() and h.gear[sl].runes.size() < int(Run.C.gear[h.gear[sl].id].sockets))
		var top: float = y + (rh - wz - (44.0 if can_set else 0.0)) / 2.0
		for k in Run.SLOTS.size():
			var slot: String = Run.SLOTS[k]
			var at := Vector2(SHEET_L + 300 + k * 264, top)
			_gear_place(h, slot, at, wz, 156.0 + 84.0 - wz)
			var it: Dictionary = h.gear[slot]
			if held.is_empty() or it.is_empty() or it.runes.size() >= int(Run.C.gear[it.id].sockets):
				continue
			# every rune held can be set here with one press: its own stone, waiting under the open socket
			var bx := at.x + 34.0
			var step: float = minf(42.0, 214.0 / held.size())
			for rn in held:
				var hh: Dictionary = h
				var rr: String = rn
				var b := _btn("", Vector2(bx, top + wz + 5), Vector2(40, 40), func(): UiFeel.struck(rr); _toast(Run.socket_rune(hh, slot, rr)); show_forge(), null,
					"Set %s in %s\n%s" % [Run.C.runes[rn].name, Run.C.gear[it.id].name, Run.C.runes[rn].text])
				for st in ["normal", "hover", "pressed", "disabled", "focus", "hover_pressed"]:
					b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
				b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
				b.pivot_offset = Vector2(20, 20)
				b.add_child(UiStyle.icon_rect(rn, Vector2(1, 1), 38))
				b.modulate = Color(1, 1, 1, 0.85)
				_lift(b, 1.16)
				bx += step
			_lbl("set", Vector2(at.x, top + wz + 13), Vector2(34, 24), 16, UiStyle.font_it, UiStyle.RED_D)
		y += rh + 10.0
	_btn("Back", FOOT_L, Vector2(160, 52), show_waypoint)

# ================================================================== rewards queue
## Spoils: the hero in their oval frame on the left, the offered cards large and centred, Take nothing beneath.
func _spoils_pick(h: Dictionary, picks: Array, legendary: bool, take: Callable, skip: Callable, strike := Callable(), swap := Callable()) -> void:
	next_who = _owner(h)   # co-op: each player picks for their own heroes
	var room := " or replace a Basic card with it," if swap.is_valid() and not Run.basics(h).is_empty() else ""
	_writ("A Legend" if legendary else "Spoils", ("The guardian falls. One legendary card for %s,%s or none." if legendary else "One card into %s's deck,%s or none.") % [h.name, room])
	_wear(_tex("res://assets/art/ui/portraits/%s_oval.png" % h.key, Vector2(140, 300), Vector2(200, 240)), h)
	var nm := _lbl(h.name, Vector2(105, 552), Vector2(270, 34), 24, UiStyle.font_sc, UiStyle.INK)
	nm.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var cl := _lbl("%s \u00b7 level %d" % [Data.HEROES[h.key].name, int(h.level)], Vector2(105, 590), Vector2(270, 24), 18, UiStyle.font_it, UiStyle.BROWN)
	cl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var dk := _lbl("%d cards in the deck" % h.deck.size(), Vector2(105, 618), Vector2(270, 24), 18, UiStyle.font_it, UiStyle.BROWN)
	dk.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_rule(Vector2(370, 200), 680, 1, true)
	var sc := 1.75
	var cw: float = UiCard.W * sc
	var gap := 48.0
	var n := picks.size()
	var x0 := 390.0 + (1110.0 - (n * cw + (n - 1) * gap)) / 2.0
	var bs := Run.basics(h)
	var swap_label := "Replace a Basic"   # Cole, 2026-12-16: plainer than "In place of ..."
	for i in n:
		var cid: String = picks[i]
		var c: Dictionary = Data.CARDS[cid]
		var x := x0 + i * (cw + gap)
		var rar := String(c.get("rarity", "C"))
		var tag := _lbl({"C": "common", "U": "uncommon", "R": "rare", "L": "legendary", "X": "path card", "N": "neutral", "W": "of this world"}.get(rar, ""), Vector2(x, 196), Vector2(cw, 26), 19, UiStyle.font_sc, UiStyle.RED_D if rar in ["R", "L"] else UiStyle.BROWN)
		tag.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		_card(cid, Vector2(x, 228), sc, func(): UiFeel.taken({"card": cid}, Vector2(240, 420)); take.call(cid))
		if swap.is_valid() and not bs.is_empty():
			# Basic cards (Cole, 2026-12-16): the new card can take a Basic card's place, so the deck does not grow
			var sw := _btn(swap_label, Vector2(x + 12, 688), Vector2(cw - 24, 50), func(): swap.call(cid), null,
				"Take %s and replace %s with it. The deck stays at %d cards." % [c.name, ("a " + Data.CARDS[bs[0]].name) if bs.size() == 1 else "one Basic card", h.deck.size()])
			sw.add_theme_font_size_override("font_size", 19)
	var nb := _btn("Take nothing", Vector2(1110, 838), Vector2(300, 56), skip)
	nb.add_theme_font_size_override("font_size", 22)
	if strike.is_valid():
		# deck thinning (Cole, 2026-12-08): the reward can be a card struck instead of a card taken
		var ok := Run.can_strike(h)
		var sb := _btn("Strike one instead", Vector2(790, 838), Vector2(300, 56), strike, null,
			"Take no card; remove one card from %s's deck instead." % h.name if ok else "%s's deck is down to %d cards: nothing more can be struck." % [h.name, Run.MIN_DECK])
		sb.add_theme_font_size_override("font_size", 22)
		sb.disabled = not ok
		_lbl("Click a card to take it into the deck.", Vector2(400, 852), Vector2(370, 30), 19, UiStyle.font_it, UiStyle.BROWN)
	else:
		_lbl("Click a card to take it into the deck.", Vector2(400, 852), Vector2(600, 30), 19, UiStyle.font_it, UiStyle.BROWN)

## A spoils card that replaces a Basic card: the player chooses which on the next screen. It is asked with one kind
## left as well (it was replaced at once, and read as a choice that sometimes never came; Cole, 2026-12-29).
func _swap_for_basic(p: Dictionary, h: Dictionary, kind: String, picks: Array, cid: String, next: Callable) -> void:
	var bs := Run.basics(h)
	if bs.is_empty():
		return
	Run.r.pending[0] = {"kind": "swap", "hero": p.hero, "card": cid, "picks": picks, "from": kind}
	Run.save()
	show_reward()

## One talent of the three: its picture, its name and what it gives, on a leaf that lifts under the pointer.
func _talent(id: String, t: Dictionary, pos: Vector2, sz: Vector2, cb: Callable) -> void:
	var b := _btn("%s\n%s" % [t.name, t.text], pos, sz, cb)
	b.clip_text = true
	b.size = sz
	for k in ["font_color", "font_hover_color", "font_pressed_color", "font_disabled_color", "font_focus_color", "font_hover_pressed_color"]:
		b.add_theme_color_override(k, Color(0, 0, 0, 0))   # the labels below draw the words
	for st in [["normal", "btn_parch"], ["hover", "btn_parch_hover"], ["pressed", "btn_parch_down"], ["hover_pressed", "btn_parch_down"], ["disabled", "btn_parch"]]:
		b.add_theme_stylebox_override(st[0], UiStyle.tex_box(st[1], 14))
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	b.pivot_offset = sz / 2.0
	_lift(b, 1.025)
	b.add_child(UiStyle.icon_rect(id, Vector2(sz.x / 2.0 - 56, 18), 112))
	var y := 142.0
	for w in [[String(t.name), 26, UiStyle.font_sc, UiStyle.RED_D, 36.0], [String(t.text), 20, UiStyle.font_it, UiStyle.INK, 56.0]]:
		var l := UiStyle.label(w[0], w[1], w[2], w[3])
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		l.position = Vector2(20, y)
		l.size = Vector2(sz.x - 40, w[4])
		l.mouse_filter = Control.MOUSE_FILTER_IGNORE
		l.set_meta("no_flair", true)
		b.add_child(l)
		y += w[4] + 2.0

## What a path gives, set out to be read down the page: the three levels by their numbers, the line it writes on its
## cards, and what it makes of the deck the hero brought. Set as large as the leaf allows.
func _path_text(h: Dictionary, sk: String, dp: String, area: Rect2) -> void:
	var tx: Array = Run.C.subclass_text.get(sk, ["no passive", "no passive", "no passive"])
	var pd := Paths.path(sk)
	var deck_head := "Matches your deck"
	var deck_text := "the passive runs a tier ahead. "
	if dp == "" or dp == sk:
		var md: Dictionary = pd.get("mastery", {})
		deck_text += "At level 10, [i]%s[/i]: %s" % [md.get("name", ""), md.get("text", "")]
	else:
		var hk: String = dp + ">" + sk
		deck_head = "With your %s deck" % Paths.path(dp).get("name", dp)
		deck_text = Paths.hybrid_text(hk) if Run.meta.get("hybrids_seen", []).has(hk) else "a hybrid passive, found by walking it."
	var rows := [["4", String(tx[0]), "", ""], ["7", String(tx[1]), "", ""], ["10", String(tx[2]), "", ""],
		["", "[color=#%s]%s[/color]" % [pd.get("ink", "5a3a2a"), UiStyle.rules_links(String(pd.get("rider", {}).get("text", "")))], "On its cards", "rule"],
		["", deck_text, deck_head, "rule"]]
	for fs in [17, 16, 15, 14]:
		var made: Array = []
		var y := area.position.y
		for r in rows:
			if r[3] == "rule":
				var ln := ColorRect.new()
				ln.color = Color(UiStyle.RED_D, 0.35)
				ln.position = Vector2(area.position.x, y + 4)
				ln.size = Vector2(area.size.x, 1)
				ln.mouse_filter = Control.MOUSE_FILTER_IGNORE
				screen.add_child(ln)
				made.append(ln)
				y += 9.0
			var inset := 0.0
			if r[0] != "":
				inset = 40.0
				var n := _lbl(r[0], Vector2(area.position.x, y - 5), Vector2(34, 30), 24, UiStyle.font_bl, UiStyle.RED_D)
				n.set_meta("no_flair", true)
				n.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
				n.autowrap_mode = TextServer.AUTOWRAP_OFF
				made.append(n)
			var t := _rich(("[b][color=#%s]%s:[/color][/b] " % [UiStyle.BROWN.to_html(false), r[2]] if r[2] != "" else "") + r[1], Vector2(area.position.x + inset, y), Vector2(area.size.x - inset, 30), fs)
			t.scroll_active = false
			made.append(t)
			var th := float(t.get_content_height())
			t.size.y = th + 2.0
			y += maxf(th, 22.0 if r[0] != "" else 0.0) + 5.0
		if y <= area.end.y or fs == 14:
			return
		for n in made:
			n.free()

## Which Basic card gives way to `incoming`: the new card on the left, each different Basic in the deck on the right.
func _basic_pick(h: Dictionary, incoming: String, picked: Callable, back: Callable) -> void:
	if CampView.spread_out(self) != null:
		camp.make_room(h, incoming, picked, back)
		return
	next_who = _owner(h)
	_writ("Make Room", "%s replaces one Basic card in %s's deck." % [Data.CARDS[incoming].name, h.name])
	_oval(h, Vector2(SHEET_L + 40, 250), 110)
	var dk := _lbl("the deck stays at %d" % h.deck.size(), Vector2(SHEET_L - 10, 414), Vector2(210, 24), 17, UiStyle.font_it, UiStyle.BROWN)
	dk.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var sc := 1.78
	var top := 244.0
	var cw: float = UiCard.W * sc
	var tk := _lbl("Taking", Vector2(SHEET_L + 220, top - 38), Vector2(cw, 28), 21, UiStyle.font_sc, UiStyle.RED_D)
	tk.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var inc := _card(incoming, Vector2(SHEET_L + 220, top), sc)
	inc.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var bs := Run.basics(h)
	var gap := 36.0
	var left: float = SHEET_L + 220 + cw + 80
	var span: float = SHEET_R - left
	# up to four kinds (a Basic and its upgrade, twice): shrink them to fit beside the incoming card
	var bsc: float = min(sc, (span - gap * (bs.size() - 1)) / (bs.size() * UiCard.W))
	var bw: float = UiCard.W * bsc
	var x0: float = left + max(0.0, (span - (bs.size() * bw + (bs.size() - 1) * gap)) / 2.0)
	var gl := _lbl("Replacing", Vector2(left, top - 38), Vector2(span, 28), 21, UiStyle.font_sc, UiStyle.INK)
	gl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	for i in bs.size():
		var old_cid: String = bs[i]
		var x := x0 + i * (bw + gap)
		_card(old_cid, Vector2(x, top), bsc, func(): UiFeel.burn(old_cid); picked.call(old_cid))
		var n: int = h.deck.count(old_cid)
		var cl := _lbl("%d in the deck" % n if n > 1 else "the only copy", Vector2(x, top + UiCard.H * bsc + 16), Vector2(bw, 24), 18, UiStyle.font_it, UiStyle.BROWN)
		cl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_btn("Back to the cards", FOOT_L, Vector2(240, 52), back)

## One card struck from `h`'s deck: every card shown once, a click removes one copy and calls `picked(card id)`;
## the footer button (`pass_label`) calls `pass_cb` instead.
func _strike_pick(h: Dictionary, title: String, sub: String, picked: Callable, pass_label: String, pass_cb: Callable) -> void:
	if CampView.spread_out(self) != null:
		camp.strike(h, title, sub, picked, pass_label, pass_cb)
		return
	next_who = _owner(h)
	_writ(title, sub)
	_oval(h, Vector2(SHEET_L + 80, 196), 90)
	var dk := _lbl("%d cards" % h.deck.size(), Vector2(SHEET_L + 40, 334), Vector2(170, 24), 17, UiStyle.font_it, UiStyle.BROWN)
	dk.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var ids := []
	for cid in h.deck:
		if not ids.has(cid):
			ids.append(cid)
	var pts: Array = _grid(ids.size(), Rect2(SHEET_L + 270.0, 190.0, SHEET_R - SHEET_L - 270.0, FOOT_Y - 210.0))
	for i in ids.size():
		var cc: String = ids[i]
		_magnify(_card(cc, pts[i], pts[-1].x, func(): UiFeel.burn(cc); h.deck.erase(cc); Run.save(); picked.call(cc)))
	_btn(pass_label, FOOT_R + Vector2(-60, 0) if pass_label.length() > 14 else FOOT_R, Vector2(280 if pass_label.length() > 14 else 220, 52), pass_cb)

## Each hero in turn strikes one card (or passes), then `done`. Heroes at the smallest deck are passed over.
func _strike_each(hs: Array, done: Callable) -> void:
	while not hs.is_empty() and not Run.can_strike(hs[0]):
		hs.pop_front()
	if hs.is_empty():
		done.call()
		return
	var h: Dictionary = hs.pop_front()
	_strike_pick(h, "Mend the Kit", "%s: strike one card from the deck, or pass." % h.name,
		func(cc): Telemetry.removed(h, cc, "camp"); _strike_each(hs, done), "Pass", func(): _strike_each(hs, done))

## A reward shown as an object: its icon large on a parchment slip, the name beneath, then what it does.
func _reward_icon(icon_id: String, name: String, text: String) -> void:
	_panel(Vector2(670, 210), Vector2(260, 260))
	screen.add_child(UiStyle.icon_rect(icon_id, Vector2(705, 245), 190))
	var nl := _lbl(name, Vector2(300, 490), Vector2(1000, 44), 34, UiStyle.font_sc, UiStyle.INK)
	nl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var tl := _lbl(text, Vector2(350, 540), Vector2(900, 110), 22, UiStyle.font_it, UiStyle.BROWN)
	tl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER

func show_reward() -> void:
	Telemetry.where("descent: reward")
	if spoils == null:
		SpoilsView.again(self)
	if spoils != null and spoils.step():
		return
	var p: Dictionary = Run.r.pending[0]
	if p.kind == "subclass":
		Tutor.offer.call_deferred("path")
	elif p.kind == "talent":
		Tutor.offer.call_deferred("talents", {"hero": String(Run.r.heroes[p.hero].name)})
	else:
		Tutor.offer.call_deferred("rewards")
	var next := func():
		Run.r.pending.pop_front()
		Run.save()
		show_map()
	match p.kind:
		"card":
			var h: Dictionary = Run.r.heroes[p.hero]
			if h.dead:
				next.call()
				return
			var picks: Array = p.get("picks", [])
			if picks.is_empty():
				picks = Run.card_choices(h)
				p.picks = picks   # the same choices after a reload or coming Back from striking
				Run.save()
			_spoils_pick(h, picks, false, func(cid): Telemetry.offer(h, "card", picks, cid); h.deck.append(cid); next.call(),
				func(): Telemetry.offer(h, "card", picks, ""); next.call(),
				func():
					Run.r.pending[0] = {"kind": "remove", "hero": p.hero, "instead": picks}
					Run.save()
					show_reward(),
				func(cid): _swap_for_basic(p, h, "card", picks, cid, next))
		"waypoint":
			Run.r.pending.pop_front()
			Run.save()
			show_waypoint()
		"legendary":
			var h: Dictionary = Run.r.heroes[p.hero]
			if h.dead:
				next.call()
				return
			var picks: Array = p.get("picks", [])
			if picks.is_empty():
				picks = Run.legendary_choices(h)
				p.picks = picks   # the same three after coming Back from choosing a Basic
			_spoils_pick(h, picks, true, func(cid): Telemetry.offer(h, "legendary", picks, cid); h.deck.append(cid); next.call(),
				func(): Telemetry.offer(h, "legendary", picks, ""); next.call(), Callable(),
				func(cid): _swap_for_basic(p, h, "legendary", picks, cid, next))
		"relic":
			var rl := Run.relic_drop()
			if rl == "" or Run.r.relics.size() >= Run.relic_cap():
				next.call()
				return
			_writ("A Relic", "Found among the dead.")
			_reward_icon(rl, Run.C.relics[rl].name, Run.C.relics[rl].text)
			_go("Take it", Vector2(560, 700), Vector2(230, 62), func(): UiFeel.taken({"icon": rl, "at": Vector2(800, 340), "px": 190.0}); Run.r.relics.append(rl); next.call())
			_btn("Leave it", Vector2(810, 704), Vector2(230, 56), next)
		"upgrade":
			# the Purge's hone after an elite: each hero upgrades one copy, or passes
			if Run.r.heroes[p.hero].dead:
				next.call()
			else:
				_pick_upgrade(Run.r.heroes[p.hero], next)
		"gear":
			var it := Run.gear_drop(String(p.get("tier", "foe")))
			var gd: Dictionary = Run.C.gear[it.id]
			_writ("Gear", "%s \u00b7 %s" % [gd.slot.capitalize(), {"C": "common", "U": "uncommon", "R": "rare"}[gd.rarity]])
			_reward_icon(it.id, gd.name, gd.text + ("\nOnly the %s can use it." % Data.HEROES[gd.cls].name if gd.cls != null else "") + "\nSockets: %d" % gd.sockets)
			var who := []
			for h in Run.living():
				if gd.cls == null or gd.cls == h.key:
					who.append(h)
			var x := 800 - who.size() * 140
			for h in who:
				var hh: Dictionary = h
				_oval(h, Vector2(x + 95, 652), 90, false)
				_btn("Give to " + h.name.split(" ")[0], Vector2(x + 10, 766), Vector2(260, 50), func(): UiFeel.taken({"icon": it.id, "at": Vector2(800, 340), "px": 190.0}, UiFeel.pressed_top(60.0)); Run.r.stash.append(it); _toast(Run.equip(hh, it)); next.call())
				x += 280
			_btn("Into the pack", FOOT_R, Vector2(220, 52), func(): UiFeel.taken({"icon": it.id, "at": Vector2(800, 340), "px": 190.0}); Run.r.stash.append(it); next.call())
		"rune":
			var rn: String = Run.pick(Run.C.runes.keys())
			Run.r.runes.append(rn)
			_writ("A Rune", "Set it at the Forge in the Camp.")
			_reward_icon(rn, Run.C.runes[rn].name, Run.C.runes[rn].text)
			_go("Onward", Vector2(600, 700), Vector2(400, 66), next)
		"subclass":
			var h: Dictionary = Run.r.heroes[p.hero]
			if PathPage.on():
				PathPage.open(self, h, next)
				return
			next_who = _owner(h)
			_writ("A Calling", "%s reaches level 4. The path upgrades its cards in the deck, prints its rider on every card of the path, and grants a passive that grows at levels 7 and 10." % h.name)
			var subs: Dictionary = Data.HEROES[h.key].subclasses
			var dp := String(h.get("run_deck_path", ""))
			var i := 0
			var x0 := 800 - (subs.size() * 464 - 24) / 2   # centred: panels of 440, 24 between
			for sk in subs:
				var x := x0 + i * 464
				_panel(Vector2(x, 210), Vector2(440, 600))
				_lbl(subs[sk], Vector2(x, 228), Vector2(440, 44), 30, UiStyle.font_bl, UiStyle.RED_D).horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
				_path_text(h, String(sk), dp, Rect2(x + 24, 276, 392, 256))
				var cards := []
				for cid in Data.CARDS:
					if Data.CARDS[cid].get("sub", "") == sk:
						cards.append(cid)
				for j in min(3, cards.size()):
					_magnify(_card(cards[j], Vector2(x + 220 - 1.5 * UiCard.W * 0.71 - 6 + j * (UiCard.W * 0.71 + 6), 546), 0.71))
				var key: String = sk
				_go("Become " + subs[sk], Vector2(x + 60, 748), Vector2(320, 52), func(): UiFeel.seal(0.0, Vector2(-1, -1), 0.06); Sfx.play("levelup"); h.subclass = key; Run.path_taken(h); next.call())
				i += 1
		"talent":
			var h: Dictionary = Run.r.heroes[p.hero]
			next_who = _owner(h)
			_writ("Level %d" % p.level, "%s grows: +4 max HP, and one talent of three." % h.name)
			_oval(h, Vector2(700, 190), 200)
			# a talent lasts for good; a deck only for the descent, so taking a card out is no level's worth (Cole,
			# 2026-12-07): retired talents are never offered
			var keys: Array = Run.C.talents.keys().filter(func(k): return not Run.C.talents[k].has("retired"))
			var picks := []
			while picks.size() < 3:
				var k: String = Run.pick(keys)
				if not picks.has(k):
					picks.append(k)
			for i in 3:
				var k: String = picks[i]
				var t: Dictionary = Run.C.talents[k]
				_talent(k, t, Vector2(800 - 630 + i * 430, 500), Vector2(400, 250), func():
					UiFeel.seal(74.0, Vector2(-1, -1), 0.06)
					Sfx.play("levelup")
					h.talents.append(k)
					if t.has("remove"):
						Run.r.pending.insert(1, {"kind": "remove", "hero": p.hero})
					next.call())
		"swap":
			# the new card is taken; the player picks which Basic card it replaces (Back returns to the same choices)
			var h: Dictionary = Run.r.heroes[p.hero]
			_basic_pick(h, String(p.card), func(old_cid):
					Telemetry.offer(h, String(p.from), p.picks, String(p.card))
					Run.swap_basic(h, old_cid, String(p.card))
					next.call(),
				func():
					Run.r.pending[0] = {"kind": String(p.from), "hero": p.hero, "picks": p.picks}
					Run.save()
					show_reward())
		"remove":
			var h: Dictionary = Run.r.heroes[p.hero]
			if p.has("instead"):
				# struck instead of a card reward: Back returns to the same three cards
				var picks: Array = p.instead
				_strike_pick(h, "Strike a Card", "Instead of a new card, remove one from %s's deck." % h.name,
					func(cc): Telemetry.offer(h, "card", picks, "!strike"); Telemetry.removed(h, cc, "reward"); next.call(),
					"Back to the cards", func():
						Run.r.pending[0] = {"kind": "card", "hero": p.hero, "picks": picks}
						Run.save()
						show_reward())
			else:
				_strike_pick(h, "Strike a Card", "Remove one card from %s's deck." % h.name,
					func(cc): Telemetry.removed(h, cc, "cull"); next.call(), "Keep them all", next)
		_:
			next.call()

# ================================================================== roster
const GEAR_ART := "res://assets/art/ui/gear/"
const SLOT_KIND := {"weapon": "weapon", "armor": "armor", "trinket1": "trinket", "trinket2": "trinket"}

## One place for gear on a hero's row: the thing lying in its bed, its name and its sockets beside it, or (`under`) its
## name beneath it; an empty place shows what would hang there.
func _gear_place(h: Dictionary, slot: String, pos: Vector2, wz := 56.0, name_w := 128.0, under := false) -> void:
	var it: Dictionary = h.gear[slot]
	var kind: String = SLOT_KIND.get(slot, "trinket")
	var bed := _tex(GEAR_ART + ("well.png" if not it.is_empty() else "well_%s.png" % kind), pos, Vector2(wz, wz))
	bed.mouse_filter = Control.MOUSE_FILTER_PASS
	var cap := Vector2(pos.x + (wz - name_w) / 2.0, pos.y + wz + 3.0) if under else pos + Vector2(wz + 10, 0)
	if it.is_empty():
		bed.tooltip_text = "No %s. Gear comes from spoils, caches and merchants." % SLOT_WORD.get(slot, kind)
		var el := _lbl(String(SLOT_WORD.get(slot, kind)), cap, Vector2(name_w, 22.0 if under else wz), 16, UiStyle.font_it, Color(UiStyle.BROWN, 0.8))
		el.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		if under:
			el.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		return
	var gd: Dictionary = Run.C.gear[it.id]
	bed.tooltip_text = "%s\n%s" % [gd.name, gd.text] + ("\nRunes: " + ", ".join(it.runes.map(func(k): return Run.C.runes[k].name)) if not it.runes.is_empty() else "")
	var px := roundf(wz * 0.8)
	screen.add_child(UiStyle.icon_rect(it.id, pos + Vector2.ONE * (wz - px) / 2.0, px))
	var holes := maxi(int(gd.sockets), it.runes.size())
	if under:
		var ul := _lbl(String(gd.name), cap, Vector2(name_w, 38), 15, UiStyle.font_rm, UiStyle.INK)
		ul.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		ul.add_theme_constant_override("line_spacing", -4)
		var hw := 17.0
		for k in holes:   # down the bed's right edge
			_sockets(it, k, pos + Vector2(wz - hw * 0.55, 4.0 + k * (hw * 1.3 + 2.0)), hw)
		return
	var hz := 24.0
	var nh := wz - (hz * 1.3 + 6.0) if holes > 0 else wz
	var nl := _lbl(String(gd.name), cap, Vector2(name_w, nh), 18 if wz > 70.0 else 16, UiStyle.font_rm, UiStyle.INK)
	nl.add_theme_constant_override("line_spacing", -4)
	nl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	for k in holes:
		_sockets(it, k, cap + Vector2(k * (hz + 7.0), nh + 4.0), hz)

## One socket cut in a piece of gear, the rune set in it lying in its bed.
func _sockets(it: Dictionary, k: int, at: Vector2, w: float) -> void:
	var hole := _tex(GEAR_ART + "rune_hole.png", at, Vector2(w, w * 1.3))
	hole.mouse_filter = Control.MOUSE_FILTER_PASS
	hole.tooltip_text = "An open socket. Runes are set at the Forge in the Camp."
	if k < it.runes.size():
		var rd: Dictionary = Run.C.runes[it.runes[k]]
		hole.tooltip_text = "%s\n%s" % [rd.name, rd.text]
		screen.add_child(UiStyle.icon_rect(it.runes[k], at + Vector2(-w * 0.16, -w * 0.01), w * 1.32))

## What the company carries, in one line, and its relics at the line's end: by name while there is room, else as
## pictures that tell their names.
func _stores(pos: Vector2) -> void:
	var r := Run.r
	var I := func(k: String) -> String: return UiStyle.icon_tag(k, 24)
	var left := "%s gold [b]%d[/b]   %s food [b]%d[/b]   %s light [b]%d[/b]   %s medicine [b]%d[/b]   %s tools [b]%d[/b]   \u00b7   doom [b]%d[/b] (level %d)" % \
		[I.call("gold"), r.gold, I.call("food"), r.supplies.food, I.call("light"), r.supplies.light, I.call("medicine"), r.supplies.medicine, I.call("tools"), r.supplies.tools, r.doom, Run.doom_level()]
	if int(r.supplies.light) <= 0:
		left += "   \u00b7   [color=#9c3d2b]darkness: foes +1 Might[/color]"
	if Run.shape().has("pilgrim"):
		left += "   \u00b7   pilgrim heart [b]%d[/b] of %d" % [int(r.pilgrim), int(Run.shape().pilgrim)]
	_rich(left, pos, Vector2(900, 30), 17)
	var names: bool = r.relics.size() <= 2
	var x := SHEET_R
	for k in range(r.relics.size() - 1, -1, -1):
		var rd: Dictionary = Run.C.relics[r.relics[k]]
		if names:
			var w: float = UiStyle.font_rm.get_string_size(String(rd.name), HORIZONTAL_ALIGNMENT_LEFT, -1, 16).x
			x -= w
			var nl := _lbl(String(rd.name), Vector2(x, pos.y + 2), Vector2(w + 6, 24), 16, UiStyle.font_rm)
			nl.autowrap_mode = TextServer.AUTOWRAP_OFF
			nl.tooltip_text = String(rd.text)
			nl.mouse_filter = Control.MOUSE_FILTER_PASS
			x -= 4.0
		x -= 28.0
		var ic := UiStyle.icon_rect(r.relics[k], Vector2(x, pos.y), 28)
		ic.mouse_filter = Control.MOUSE_FILTER_PASS
		ic.tooltip_text = "%s\n%s" % [rd.name, rd.text]
		screen.add_child(ic)
		x -= 14.0
	var head := "relics %d of %d" % [r.relics.size(), Run.relic_cap()] + ("" if r.relics.is_empty() else ":")
	var hw: float = UiStyle.font_it.get_string_size(head, HORIZONTAL_ALIGNMENT_LEFT, -1, 16).x
	_lbl(head, Vector2(x - hw, pos.y + 2), Vector2(hw + 6, 24), 16, UiStyle.font_it, UiStyle.BROWN).autowrap_mode = TextServer.AUTOWRAP_OFF

func show_roster() -> void:
	Telemetry.where("descent: roster")
	if BagView.wanted():
		var at_camp: bool = Run.node(Run.r.at).get("type", "") == "waypoint" and Run.r.get("resolving", "") != ""
		BagView.open(self, show_waypoint if at_camp else show_map, at_camp)
		return
	var what: String = Run.shape().name
	if Run.shape_id() == "hunt" and Data.ENEMIES.has(String(Run.r.get("commission", ""))):
		what += ": " + Data.ENEMIES[Run.r.commission].name
	_writ("The Company", what + "  \u00b7  " + Run.world_name() + ("  \u00b7  " + EndlessUi.where() if Endless.on() else ("  \u00b7  second descent" if Run.pressed_on() else "")))
	_stores(Vector2(SHEET_L, 180))
	var back := func(): (show_waypoint() if Run.node(Run.r.at).type == "waypoint" and Run.r.get("resolving", "") != "" else show_map())
	_btn("Back", FOOT_L, Vector2(160, 52), back)
	var y := 216.0
	# the rows share the sheet: with fewer heroes each has more room
	var rh := minf(192.0, 602.0 / maxf(1.0, Run.r.heroes.size()) - 7.0)
	for i in Run.r.heroes.size():
		var h: Dictionary = Run.r.heroes[i]
		_panel(Vector2(SHEET_L, y), Vector2(SHEET_R - SHEET_L, rh))
		var ow := minf(124.0, (rh - 22.0) / 1.2)
		_oval(h, Vector2(SHEET_L + 14, y + (rh - ow * 1.2) / 2.0), ow, false)
		var tx := SHEET_L + 28.0 + ow
		if h.dead:
			_lbl("%s \u00b7 dead" % h.name, Vector2(tx, y + rh / 2.0 - 16), Vector2(400, 32), 24, UiStyle.font_sc, UiStyle.RED_D)
			y += rh + 7.0
			continue
		var st := Run.stats(h)
		var stl := []
		for k in st:
			if st[k] != 0 and k != "max_hp":
				stl.append("%s %+d" % [k.replace("_", " "), st[k]])
		var need: int = Run.C.xp_levels[min(9, int(h.level))] if h.level < 10 else 0
		var hurt := "" if h.injuries.is_empty() else "[color=#9c3d2b]%s[/color]" % ", ".join(h.injuries.map(func(k): return Run.C.injuries[k].name))
		var parts := []
		if stl.size() > 0:
			parts.append("[i]" + ", ".join(stl) + "[/i]")
		if hurt != "":
			parts.append(hurt)
		var one := rh < 165.0   # four rows: both on one line
		var extra := mini(parts.size(), 1) if one else parts.size()
		var ty := y + (rh - 94.0 - extra * 21.0) / 2.0
		_lbl(h.name, Vector2(tx, ty - 2), Vector2(430, 30), 23, UiStyle.font_sc, UiStyle.INK)
		_lbl("%s \u00b7 level %d \u00b7 xp %d%s \u00b7 grit %d" % [Data.HEROES[h.key].subclasses[h.subclass] if h.subclass != "" else Data.HEROES[h.key].name, h.level, h.xp, (" / %d" % need) if need > 0 else "", Run.grit(h)], Vector2(tx, ty + 29), Vector2(430, 24), 16, UiStyle.font_it, UiStyle.BROWN)
		_tbar(Vector2(tx, ty + 61), 204, float(h.hp) / Run.max_hp(h), "bar_red", "%d / %d" % [int(h.hp), Run.max_hp(h)])
		_tbar(Vector2(tx + 214, ty + 61), 212, float(h.stress) / 200.0, "bar_violet", "Stress %d" % int(h.stress))
		if extra > 0:
			_rich(("  \u00b7  " if one else "\n").join(parts), Vector2(tx, ty + 95), Vector2(452, 50), 15 if one else 16)
		# its gear, four beds in a row
		var wz := 76.0 if rh > 165.0 else 68.0
		for k in Run.SLOTS.size():
			_gear_place(h, Run.SLOTS[k], Vector2(708 + k * 100 + (100 - wz) / 2.0, y + (rh - wz - 34.0) / 2.0), wz, 98.0, true)
		_deck_fan(h, Rect2(1130, y + 10, SHEET_R - 1130 - 16, rh - 20))
		y += rh + 7.0
	const PX := 420.0
	_lbl("Pack:", Vector2(PX, 832), Vector2(80, 26), 17, UiStyle.font_sc)
	if Run.r.stash.is_empty():
		_lbl("nothing spare", Vector2(PX + 60, 832), Vector2(400, 26), 17, UiStyle.font_it, UiStyle.BROWN)
	var sx := int(PX) + 70
	for it in Run.r.stash:
		var gd: Dictionary = Run.C.gear[it.id]
		var mb := MenuButton.new()
		mb.text = gd.name
		mb.tooltip_text = gd.text
		mb.position = Vector2(sx, 828)
		mb.size = Vector2(200, 34)
		mb.flat = false
		var pm := mb.get_popup()
		var opts := []
		for h in Run.living():
			if gd.cls == null or gd.cls == h.key:
				pm.add_item("Equip on " + h.name)
				opts.append(h)
		var itt: Dictionary = it
		pm.id_pressed.connect(_act1(func(idx): UiFeel.set_down(); _toast(Run.equip(opts[idx], itt)); show_roster(), "equip"))
		mb.disabled = not _may(who)
		screen.add_child(mb)
		sx += 210
	_lbl("Belt:", Vector2(PX, 862), Vector2(80, 26), 17, UiStyle.font_sc).autowrap_mode = TextServer.AUTOWRAP_OFF
	_lbl(", ".join(Run.r.belt.map(func(k): return Data.CARDS[k].name)) if Run.r.belt.size() > 0 else "empty", Vector2(PX + 60, 862), Vector2(900, 26), 17, UiStyle.font_it, UiStyle.INK if Run.r.belt.size() > 0 else UiStyle.BROWN).autowrap_mode = TextServer.AUTOWRAP_OFF
	_toast(msg)
	msg = ""

## A hero's deck as small cards laid one over the next, how many of each written under it; the card under the pointer
## is shown large beside it.
func _deck_fan(h: Dictionary, area: Rect2) -> void:
	var counts := {}
	var deck: Array = Run.full_deck(h)
	for cid in deck:
		counts[cid] = counts.get(cid, 0) + 1
	_lbl("%d cards" % deck.size(), area.position + Vector2(0, -4), Vector2(area.size.x, 22), 16, UiStyle.font_it, UiStyle.BROWN)
	var sc := (area.size.y - 44.0) / UiCard.H
	var cw := UiCard.W * sc
	var n := counts.size()
	var step := minf(cw + 8.0, (area.size.x - cw) / maxf(1.0, n - 1))
	var k := 0
	for cid in counts:
		var at := area.position + Vector2(k * step, 20.0)
		_magnify(_card(cid, at, sc))
		if counts[cid] > 1:
			var cl := _lbl("\u00d7%d" % counts[cid], at + Vector2(0, UiCard.H * sc + 2.0), Vector2(minf(cw, step), 22), 17, UiStyle.font_sc, UiStyle.RED_D)
			cl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		k += 1

# ================================================================== end
## The threshold (Cole, 2026-12-16): a won first descent may press on into a second, chosen here like a commission:
## any shape, through any open door, the one just opened among them. The stakes are spelt out before choosing.
var thr_world := ""
var thr_shape := "hunt"
var thr_ruler := ""

func show_threshold() -> void:
	Telemetry.where("descent: threshold")
	if SettingOut.has(thr_world if thr_world != "" else String(Run.r.get("world", "drowned"))):
		SettingOutPages.threshold(self)
		return
	var worlds := Run.press_on_worlds()
	if not worlds.has(thr_world):
		thr_world = String(Run.r.get("world", "drowned"))
		for w in worlds:
			if not Run.door_open(w):
				thr_world = w   # the door this Hunt has just opened is offered first
	if not Data.SHAPES.shapes.has(thr_shape):
		thr_shape = "hunt"
	_writ("The Threshold", "The descent is won. The company can climb home, or press on into one more descent before it rests.")
	# The bargain stands in the middle, over the button that takes it; the door and the commission to either side
	# (review 2026-12-23: the relic's words were printed over by the terms, and the middle was empty).
	const SIDE := 396.0
	const MX := 556.0                 # the middle column
	const MW := 488.0
	# --- the door
	var wx := SHEET_L
	_lbl("Through Which Door", Vector2(wx, 190), Vector2(SIDE, 30), 22, UiStyle.font_sc, UiStyle.INK)
	_rule(Vector2(wx, 222), SIDE, 1)
	var cols := 1 if worlds.size() <= 8 else 2
	var bw := SIDE if cols == 1 else (SIDE - 8.0) / 2.0
	var bh := 54.0 if cols == 1 else 50.0
	for i in worlds.size():
		var w: String = worlds[i]
		var wd: Dictionary = Data.WORLDS[w]
		var bx := wx + float(i % cols) * (bw + 8.0)
		var by := 234.0 + float(i / cols) * (bh + 6.0)
		var on: bool = w == thr_world
		var b := _btn("", Vector2(bx, by), Vector2(bw, bh), func(): thr_world = w; show_threshold(), null, String(wd.get("lead", "")))
		Ink.row(b, on)
		_lbl(String(wd.name), Vector2(bx + 18, by + 4), Vector2(bw - 20, 24), 19 if cols == 1 else 16, UiStyle.font_sc, UiStyle.RED_D if on else UiStyle.INK).mouse_filter = Control.MOUSE_FILTER_IGNORE
		var tag := "Door %s" % ROMAN[int(wd.story)]
		if not Run.door_open(w):
			tag += " \u00b7 just opened"
		elif w == String(Run.r.get("world", "")):
			tag += " \u00b7 here"
		elif Run.meta.get("cleared", []).has(w):
			tag += " \u00b7 cleared"
		_lbl(tag, Vector2(bx + 18, by + 28), Vector2(bw - 20, 20), 16, UiStyle.font_it, UiStyle.BROWN).mouse_filter = Control.MOUSE_FILTER_IGNORE
	# the chosen world, under the doors: its courses and what is known of it
	var rows := int(ceil(float(worlds.size()) / cols))
	var qy := 234.0 + rows * (bh + 6.0) + 14.0
	if qy < 660.0:
		var cw: Dictionary = Data.WORLDS[thr_world]
		var q := _panel(Vector2(wx, qy), Vector2(SIDE, 780 - qy))
		_lbl(String(cw.name), Vector2(wx + 16, qy + 10), Vector2(SIDE - 32, 28), 21, UiStyle.font_sc, UiStyle.RED_D)
		_lbl("%s and %s, the %s" % [String(cw.pair[0]).capitalize(), String(cw.pair[1]).capitalize(), cw.conjunction], Vector2(wx + 16, qy + 40), Vector2(SIDE - 32, 22), 16, UiStyle.font_it, UiStyle.BROWN)
		var txt := String(cw.get("blurb", ""))
		if not Run.door_open(thr_world):
			txt = String(cw.get("lead", "")) + "\n\n" + txt   # a door never walked: how the road leads there
		var bl := _lbl(txt, Vector2(wx + 16, qy + 68), Vector2(SIDE - 32, 780 - qy - 80), 17, UiStyle.font_it, UiStyle.INK)
		q.size.y = minf(780.0 - qy, 68.0 + bl.get_combined_minimum_size().y + 20.0)   # the leaf is as long as what is on it
	_rule(Vector2(MX - 20, 190), 590, 1, true)
	_rule(Vector2(MX + MW + 20, 190), 590, 1, true)
	# --- the company as it stands: what it would carry down
	var hs: Array = Run.r.heroes
	var hw: float = MW / maxf(1.0, hs.size())
	for i in hs.size():
		var h: Dictionary = hs[i]
		var hx := MX + i * hw
		_oval(h, Vector2(hx + hw / 2 - 36, 188), 72, false)
		var nm := _lbl(String(h.name).get_slice(" ", 0), Vector2(hx, 276), Vector2(hw, 26), 19, UiStyle.font_sc, UiStyle.INK)
		nm.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		var sl := _lbl("fallen" if h.dead else "HP %d of %d\nstress %d" % [int(h.hp), Run.max_hp(h), int(h.stress)], Vector2(hx, 300), Vector2(hw, 44), 16, UiStyle.font_it, UiStyle.RED_D if h.dead else UiStyle.BROWN)
		sl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		sl.add_theme_constant_override("line_spacing", -2)
	# what pressing on pays (Cole, 2026-12-16: it needs a real reason to go): a relic taken up now, half again the
	# Ostia and a quarter more experience below. The terms follow the relic's words, however long those are.
	var gift := Run.threshold_relic()
	var gy := 358.0
	if gift != "":
		var rd: Dictionary = Run.C.relics[gift]
		var leaf := _panel(Vector2(MX, gy), Vector2(MW, 120))
		screen.add_child(UiStyle.icon_rect(gift, Vector2(MX + 16, gy + 18), 84))
		_lbl("Waiting at the threshold", Vector2(MX + 116, gy + 10), Vector2(MW - 130, 22), 16, UiStyle.font_it, UiStyle.BROWN)
		_lbl(String(rd.name), Vector2(MX + 116, gy + 30), Vector2(MW - 130, 30), 23, UiStyle.font_sc, UiStyle.RED_D)
		var gt := _lbl(String(rd.text), Vector2(MX + 116, gy + 62), Vector2(MW - 130, 40), 17, UiStyle.font_it, UiStyle.INK)
		leaf.size.y = maxf(120.0, 62.0 + gt.get_line_count() * gt.get_line_height() + 16.0)
		gy += leaf.size.y + 18.0
	var terms := [["Press on", "The company %scarries everything down: decks, gear, gold, wounds and stress, with some fresh supplies. The foes stand a step fiercer." % ("takes up this relic and " if gift != "" else ""), UiStyle.INK],
		["Win", "Both descents come home, the second paying half again the Ostia and a quarter more experience.", UiStyle.INK],
		["Fall, or turn back", "The first descent's Ostia are halved and nothing found below comes home%s." % (", this relic included" if gift != "" else ""), UiStyle.RED_D],
		["Whatever happens", "The first descent's Tooth and doors are kept.", UiStyle.INK]]
	for t in terms:
		var th := _lbl(t[0], Vector2(MX, gy - 1), Vector2(126, 26), 17, UiStyle.font_sc, t[2])
		th.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		th.add_theme_constant_override("line_spacing", -4)
		var tl := _lbl(t[1], Vector2(MX + 142, gy), Vector2(MW - 142, 24), 16, UiStyle.font_rm, t[2])
		gy += maxf(th.get_line_count() * 22.0, tl.get_line_count() * tl.get_line_height()) + 9.0
	# --- the commission
	var sx := SHEET_R - SIDE
	_lbl("The Commission", Vector2(sx, 190), Vector2(SIDE, 30), 22, UiStyle.font_sc, UiStyle.INK)
	_rule(Vector2(sx, 222), SIDE, 1)
	var sy := 234.0
	for k in Data.SHAPES.order:
		var sh: Dictionary = Data.SHAPES.shapes[k]
		var on: bool = k == thr_shape
		var kk: String = k
		var sb := _btn("", Vector2(sx, sy), Vector2(SIDE, 52), func(): thr_shape = kk; show_threshold(), null, "%s\n%s\nBest for: %s." % [sh.name, sh.text, sh.focus])
		Ink.row(sb, on)
		_lbl(String(sh.name), Vector2(sx + 18, sy + 3), Vector2(SIDE - 30, 24), 19, UiStyle.font_sc, UiStyle.RED_D if on else UiStyle.INK).mouse_filter = Control.MOUSE_FILTER_IGNORE
		_lbl("%d layers \u00b7 %s" % [Run.layers_of(k), sh.focus], Vector2(sx + 18, sy + 27), Vector2(SIDE - 30, 20), 16, UiStyle.font_it, UiStyle.BROWN).mouse_filter = Control.MOUSE_FILTER_IGNORE
		sy += 58
	var coms: Array = Data.COMMISSIONS.get(thr_world, [])
	if thr_shape == "hunt" and not coms.is_empty():
		var known := false
		for c in coms:
			known = known or String(c.ruler) == thr_ruler
		if not known:
			thr_ruler = String(coms[0].ruler)
		_lbl("Which ruler", Vector2(sx, sy + 12), Vector2(SIDE, 24), 18, UiStyle.font_sc, UiStyle.BROWN)
		sy += 44
		for ci in coms.size():
			var c: Dictionary = coms[ci]
			var on: bool = String(c.ruler) == thr_ruler
			var rb := _btn("", Vector2(sx, sy), Vector2(SIDE, 50), func(): thr_ruler = String(c.ruler); show_threshold(), null, String(c.text))
			Ink.row(rb, on)
			_ruler_thumb(String(c.ruler), Vector2(sx + 12, sy + 3), Vector2(50, 44))
			_lbl(String(c.name), Vector2(sx + 72, sy + 12), Vector2(SIDE - 80, 26), 18, UiStyle.font_sc, UiStyle.RED_D if on else UiStyle.INK).mouse_filter = Control.MOUSE_FILTER_IGNORE
			sy += 55
	# --- the choice: the way on in the middle, the way home beside it
	var dest := "%s, %s" % [String(Data.SHAPES.shapes[thr_shape].name), String(Data.WORLDS[thr_world].name)]
	_btn("Go home", Vector2(MX - 200, FOOT_Y + 2), Vector2(170, 56), show_end, null, "End here: the company climbs home with everything it has won.")
	_go("Press on  \u203a", Vector2(MX + 24, FOOT_Y + 4), Vector2(MW - 48, 62), func():
		var err := Run.press_on(thr_shape, thr_world, thr_ruler)
		if err != "":
			_toast(err)
			return
		Sfx.play("door.open")
		show_map())
	var dl := _lbl(dest, Vector2(MX, FOOT_Y - 38), Vector2(MW, 26), 18, UiStyle.font_it, UiStyle.BROWN)
	dl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER

func show_end() -> void:
	Telemetry.where("descent: end")
	WorldMap.forget()
	var won: bool = Run.r.outcome == "victory"
	# the browser demo ends when a Drowned ruler falls (Cole, 2026-12-06): checked before end_run() files the result
	var demo_end := Demo.active() and won and Run.shape_id() == "hunt" and String(Run.r.get("world", "drowned")) == Demo.WORLD
	Sfx.music("mus.victory" if won else "mus.defeat", 1.0)   # a short cue that ends
	var depth := Run.current_layer()
	var lost := Run.left_below()        # what was found and does not come home, asked before it is let go
	var o := Run.end_run()
	var turned := String(Run.r.outcome) == "abandoned"
	var laid := HomePage.on()
	if not laid:
		_screen("The Door Closes Behind You" if won else ("The Company Turns Back" if turned else "The Deep Keeps Them"), "%s · depth %d of %d · %d %s won" % [(Run.shape().name + ": " + Data.ENEMIES[Run.r.commission].name) if Run.shape_id() == "hunt" and String(Run.r.get("commission", "")) != "" and Data.ENEMIES.has(Run.r.commission) else Run.shape().name, depth, Run.layers() - 1, Run.r.fights_won, "fight" if int(Run.r.fights_won) == 1 else "fights"])
	if Endless.on() and not laid:
		_screen(EndlessUi.end_title(won, turned), EndlessUi.end_sub())
	# Two lists (review 2026-12-23: one centred column of a dozen lines in four colours). `home`: what came back and what
	# became of the heroes; `opens`: what the descent has unlocked, and the last words of the road.
	var home := []
	var opens := []
	if Endless.on():
		home += EndlessUi.end_lines()
	var first: Dictionary = Run.r.get("first", {})
	if not first.is_empty():
		# pressed on (2026-12-16): the first descent's part of the homecoming
		var fo := int(first.get("ostia", 0))
		home.append("Two descents: %s in %s, then %s in %s." % [Run.shape_of(String(first.shape)).name, Data.WORLDS[String(first.world)].name, Run.shape().name, Run.world_name()])
		if won:
			home.append("The first paid %d ostia; the second half again its usual." % fo)
		else:
			home.append("[color=#9c3d2b]The first descent's %d ostia are halved, and nothing found below comes home.[/color]" % fo)
		for wk in first.get("opened", []):
			if Demo.world_in_demo(wk):
				opens.append("[b]A door unsealed: %s.[/b]" % Data.WORLDS[wk].name)
		home += first.get("lines", [])
	for wk in Run.r.get("opened", []):
		if not Demo.world_in_demo(wk):
			continue   # the demo's next door stays shut; the end-of-demo sheet says why
		opens.append("[b]A door unseals: %s.[/b]\n[i]%s[/i]" % [Data.WORLDS[wk].name, UiFlair.initial(Data.WORLDS[wk].lead, 38)])
	if Endless.open() and not bool(Run.meta.get("endless_told", false)):
		Run.meta.endless_told = true   # said once, at the homecoming that opens it; the church's tip then shows where it is
		Run.meta_save()
		opens.append("[b]A new mode opens: the Endless Descent.[/b] Choose it in the church.")
	if Run.r.get("road_done", false):
		opens.append("[b]The road is walked. Every door now stands open, and you may cast lots.[/b]\n[i]%s[/i]" % UiFlair.initial(Data.STORY.finale, 38))
	if Run.r.get("vessel_unlocked", false):
		opens.append("At the edge of the torn sky the Prismatic stops, and the six inks run up the skin and do not fuse. Something comes home that is not quite the one who left. [b]The Vessel joins the order.[/b]")
	for ck in Run.r.get("new_callings", []):
		# a calling earned by its deed (2026-12-17): its first recruit is already at the gate
		if Demo.active():   # the demo has no Guesthouse gate for them to wait at
			opens.append("[b]You have earned a new calling: %s.[/b] They can be recruited in the full game." % Data.HEROES[ck].name)
			continue
		opens.append("[b]A new calling comes to the abbey: %s.[/b] %s" % [Data.HEROES[ck].name, String(Data.HEROES[ck].get("arrival", "One of them waits at the Guesthouse gate."))])
	var fresh: Array = Run.r.get("new_cards", [])
	if not fresh.is_empty():
		var whose := "Lucan's Ledger" if not Run.guest else "%s's Ledger" % main.coop.slot_name(1)
		var names: Array = fresh.map(func(k): return String(Data.CARDS[k].name))
		opens.append("[b]%s unsealed in %s:[/b] %s." % ["A new card is" if fresh.size() == 1 else "%d new cards are" % fresh.size(), whose, ", ".join(names.slice(0, 12)) + (" and %d more" % (names.size() - 12) if names.size() > 12 else "")])
	if Run.guest and not Unlocks.own.get("pending_unlocks", []).is_empty():
		# co-op shares unlock progress (2026-12-09): the guest's own save earns its own cards, shown at home
		var n: int = Unlocks.own.pending_unlocks.size()
		opens.append("[b]Your own Ledger: %s.[/b] You will see %s after your next descent at home." % ["1 new card" if n == 1 else "%d new cards" % n, "it" if n == 1 else "them"])
	home += Run.r.get("gift_lines", [])
	home += Run.r.get("home_lines", [])
	# the road's last words, without the cards: they are named once, above
	var said: Array = Run.r.log.filter(func(t): return not String(t).begins_with("Lucan will want to hear of this") and not String(t).begins_with("The company swears "))   # a vow sworn at a waystone opens nothing
	opens += said.slice(max(0, said.size() - 4))
	# one ink for all of it, red only for a loss
	var tint := RegEx.create_from_string("\\[color=#(?!9c3d2b)[0-9a-fA-F]{6}\\]([^\\[]*)\\[/color\\]")
	home = home.map(func(t): return tint.sub(String(t), "$1", true))
	opens = opens.map(func(t): return tint.sub(String(t), "$1", true))
	if laid:       # the end of a descent is a place, not a sheet (Cole, 2026-12-30)
		var seen0 := fresh.duplicate()
		var why0: Dictionary = Run.r.get("new_card_why", {})
		var e := {"won": won, "turned": turned, "ostia": o, "home": home, "opens": opens, "fresh": fresh, "why": why0, "lost": lost,
			"title": "Home Again" if won else ("The Company Turns Back" if turned else "No One Walks Home" if Run.r.heroes.all(func(h): return h.get("dead", false)) else "The Descent Is Lost"),
			"sub": ("%s, cleared" % Run.world_name()) if won and Run.shape_id() == "hunt" else "%s, layer %d of %d" % [Run.world_name(), depth, Run.layers()],
			"said": "%s, depth %d of %d. %s won." % [Run.shape().name, depth, Run.layers(), SettingOutPages.plural(int(Run.r.elites_won), "elite")],
			"back": func(): Run.r = {}; main._show_menu(), "cards": func(): Run.r = {}; show_unlocks(seen0, why0, 0)}
		if Endless.on():
			e.title = EndlessUi.end_title(won, turned)
			e.sub = EndlessUi.end_sub().get_slice("  \u00b7  ", 1)
			e.said = EndlessUi.end_sub()
		if Demo.active() and not won:
			e["more"] = ["Get the full game (free)", Demo.open_full_game, "All fifteen worlds, the rest of the abbey, nine callings and co-op. Free, for Windows and Mac."]
		HomePage.open(self, e)
		if demo_end and not bool(Run.meta.get("demo_done", false)):
			Run.meta.demo_done = true
			Run.meta_save()
			_demo_complete()
		return
	var hs: Array = Run.r.heroes
	var x := 800 - hs.size() * 110
	if not Run.r.get("opened", []).filter(func(w): return Demo.world_in_demo(w)).is_empty():
		get_tree().create_timer(0.55).timeout.connect(UiFeel.unseal.bind(Vector2(1136, 118), 92.0, false, "door.unlock"))   # a door's seal gives
	for h in hs:
		_oval(h, Vector2(x + 56, 184), 108)
		if h.get("dead", false):
			_lbl("fallen", Vector2(x, 338), Vector2(220, 24), 17, UiStyle.font_it, UiStyle.RED_D).horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		x += 220
	# what it paid, in the middle, where the eye goes first
	var ot := "+%d" % o
	var ow: float = UiStyle.font_sc.get_string_size(ot, HORIZONTAL_ALIGNMENT_LEFT, -1, 38).x
	var tail := "ostia, %d in all" % Run.meta.ostia
	var tw: float = UiStyle.font_it.get_string_size(tail, HORIZONTAL_ALIGNMENT_LEFT, -1, 20).x
	var ox := 800.0 - (60.0 + ow + 12.0 + tw) / 2.0
	screen.add_child(UiStyle.icon_rect("ostia", Vector2(ox, 370), 50))
	_lbl(ot, Vector2(ox + 60, 370), Vector2(ow + 8, 50), 38, UiStyle.font_sc, UiStyle.RED_D).autowrap_mode = TextServer.AUTOWRAP_OFF
	_lbl(tail, Vector2(ox + 72 + ow, 384), Vector2(tw + 8, 30), 20, UiStyle.font_it, UiStyle.BROWN).autowrap_mode = TextServer.AUTOWRAP_OFF
	var two := not home.is_empty() and not opens.is_empty()
	var lw := 610.0 if two else 800.0
	if not home.is_empty():
		_end_list("Come home", home, Vector2(160.0 if two else 400.0, 436), lw)
	if not opens.is_empty():
		_end_list("What it opens" if not fresh.is_empty() or won else "The end of the road", opens, Vector2(830.0 if two else 400.0, 436), lw)
	if fresh.is_empty():
		_go("Return to the abbey", Vector2(580, FOOT_Y - 6), Vector2(440, 62), func(): Run.r = {}; main._show_menu())
	else:
		var seen := fresh.duplicate()
		var why: Dictionary = Run.r.get("new_card_why", {})
		if seen.size() == 1:
			_go("See the new card  \u203a", Vector2(580, FOOT_Y - 6), Vector2(440, 62), func(): Run.r = {}; show_unlocks(seen, why, 0))
		else:
			# one at a time with how each was earned, or all of them laid out at once (Cole, 2026-12-21)
			_go("See each new card  \u203a", Vector2(580, FOOT_Y - 6), Vector2(440, 62), func(): Run.r = {}; show_unlocks(seen, why, 0))
			_btn("Take them all", Vector2(1080, FOOT_Y - 8), Vector2(280, 52), func(): Run.r = {}; show_unlock_summary(seen, why), null, "Lay every new card out on one sheet.")
	if Demo.active() and not won:   # most of the demo's players never see its last sheet: the way on is here too
		_btn("Get the full game (free)", Vector2(200, FOOT_Y - 8), Vector2(320, 52), Demo.open_full_game, null, "All fifteen worlds, the rest of the abbey, nine callings and co-op. Free, for Windows and Mac.")
	if demo_end:
		if not bool(Run.meta.get("demo_done", false)):
			Run.meta.demo_done = true
			Run.meta_save()
			_demo_complete()
		else:
			_rich("[center]The next door, and thirteen after it, are in the full game.[/center]", Vector2(250, 800), Vector2(1100, 26), 17)

## A headed list on the homecoming's sheet, each line with its red lozenge, set smaller when there is much to say.
func _end_list(head: String, lines: Array, pos: Vector2, w: float) -> void:
	_section(head, pos, w)
	var fs := 21
	var made := []
	for tries in 4:
		for r in made:
			r.queue_free()
		made = []
		var y := pos.y + 42.0
		for t in lines:
			var r := _rich(String(t), Vector2(pos.x + 26, y), Vector2(w - 26, 30), fs)
			var hgt: float = r.get_content_height()
			r.size.y = hgt + 4.0
			var lz := ColorRect.new()
			lz.color = UiStyle.RED_D
			lz.size = Vector2(7, 7)
			lz.pivot_offset = Vector2(3.5, 3.5)
			lz.rotation = PI / 4
			lz.position = Vector2(pos.x + 6, y + fs * 0.62)
			lz.mouse_filter = Control.MOUSE_FILTER_IGNORE
			screen.add_child(lz)
			made += [r, lz]
			y += hgt + 7.0
		if y <= 806.0:
			break
		fs -= 2

## The card unlock screen (Cole, 2026-12-09): after a descent, each card it unsealed is shown one at a time, full size,
## with what the company did to earn it. Then home.
const RARITY_NAME := {"C": "Common", "U": "Uncommon", "R": "Rare", "X": "Path card", "L": "Legendary", "S": "Starter"}

## `calm`: this card follows another one, so the sheet stays as it lies and only the card and its lines change.
## `back`: opened from the page of all the cards (show_unlock_summary), on that page number; the foot goes back to it.
func show_unlocks(cards: Array, why: Dictionary, i: int, calm := false, back := -1) -> void:
	if i >= cards.size():
		Tutor.offer.call_deferred("ledger")
		main._show_menu()
		return
	Telemetry.where("descent: unlocks")
	if SealedCards.ready_for(cards):
		SealedCards.open(self, cards, why, int(i / SealedCards.PER))
		return
	var cid: String = cards[i]
	var c: Dictionary = Data.CARDS[cid]
	_calm = calm
	_writ("Unsealed in the Ledger", "A new card can now be found" + (" · %d of %d" % [i + 1, cards.size()] if cards.size() > 1 else ""))
	_calm = false
	Sfx.play("card.pick")
	# the card itself, full size, on the left of the sheet
	var cv := _card(cid, Vector2(210, 200), 2.35)
	cv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if back < 0:   # it lay under the order's seal
		UiFeel.unseal(Vector2(210, 200) + Vector2(UiCard.W, UiCard.H * 1.16) * 2.35 / 2.0, 170.0, calm)
	# what it is, and what was done to earn it: on a leaf of their own, so a following card can bring them in together
	var leaf := Control.new()
	leaf.size = size
	leaf.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen.add_child(leaf)
	var cls := String(c.get("cls", ""))
	var kind := String(RARITY_NAME.get(c.get("rarity", ""), ""))
	var sub := String(c.get("sub", ""))
	if sub != "" and Data.HEROES.has(cls) and Data.HEROES[cls].subclasses.has(sub):
		kind += ", " + String(Data.HEROES[cls].subclasses[sub])
	var who := String(Data.HEROES[cls].name) if Data.HEROES.has(cls) else ""
	const LX := 730.0
	const LW := 720.0
	var tx := LX
	if ResourceLoader.exists("res://assets/art/ui/portraits/%s_oval.png" % cls):   # whose card it is
		var por := TextureRect.new()
		por.texture = load("res://assets/art/ui/portraits/%s_oval.png" % cls)
		por.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		por.position = Vector2(LX, 200)
		por.size = Vector2(90, 108)
		por.mouse_filter = Control.MOUSE_FILTER_IGNORE
		leaf.add_child(por)
		tx = LX + 112.0
	var big: Array = [_lbl(c.name, Vector2(tx, 206), Vector2(LX + LW - tx, 52), 40, UiStyle.font_sc, UiStyle.RED_D, leaf)]
	_lbl("%s · %s" % [who, kind], Vector2(tx, 262), Vector2(LX + LW - tx, 28), 20, UiStyle.font_it, UiStyle.BROWN, leaf)
	# how it was earned, on its own slip
	var t: Dictionary = Unlocks.tasks().get(Unlocks.base_id(cid), {})
	var earned := String(why.get(cid, t.get("text", "")))
	_panel(Vector2(LX, 334), Vector2(LW, 116), leaf)
	_lbl("How it was earned", Vector2(LX + 24, 346), Vector2(LW - 48, 26), 18, UiStyle.font_sc, UiStyle.BROWN, leaf)
	var el := _lbl(earned, Vector2(LX + 24, 374), Vector2(LW - 48, 64), 26 if earned.length() < 58 else 21, UiStyle.font_rm, UiStyle.INK, leaf)
	el.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	el.add_theme_constant_override("line_spacing", -3)
	big.append(el)
	# where it turns up from now on, and beside it the card as it can become
	var has_up: bool = Data.CARDS.has(cid + "+")
	var iw := 400.0 if has_up else LW
	_lbl("Where it is found", Vector2(LX, 484), Vector2(iw, 28), 20, UiStyle.font_sc, UiStyle.RED_D, leaf)
	_rich("It can now turn up among the spoils and in the merchant's stock for the %s." % who, Vector2(LX, 516), Vector2(iw, 90), 19, leaf)
	if has_up:
		_lbl("Upgraded", Vector2(LX, 612), Vector2(iw, 28), 20, UiStyle.font_sc, UiStyle.RED_D, leaf)
		var upt := String((c.get("up", {}) as Dictionary).get("text", ""))
		_rich(UiStyle.rules_links(upt) if upt != "" else _upgrade_diff(cid), Vector2(LX, 644), Vector2(iw, 130), 19, leaf)
		var uv := UiCard.new()
		uv.setup(main, -1, -1, cid + "+")
		uv.scale = Vector2(1.27, 1.27)
		uv.position = Vector2(LX + LW - UiCard.W * 1.27 - 8, 474)
		uv.base_y = uv.position.y
		leaf.add_child(uv)
		_no_mouse(uv)
		_no_mouse.call_deferred(uv)
	if calm:
		# the next card is dealt onto the sheet from the right and its lines come up after it, in one quiet motion
		for l in big:
			l.set_meta("no_flair", true)   # no ink front running over each line as well
		_deal_in(cv, leaf)
	if back >= 0:
		_go("Back to all the cards", Vector2(870, FOOT_Y - 6), Vector2(440, 62), func(): show_unlock_summary(cards, why, back, true))
		return
	var last := i + 1 >= cards.size()
	_go("Return to the abbey" if last else "Next card  \u203a", Vector2(870, FOOT_Y - 6), Vector2(440, 62), func(): show_unlocks(cards, why, i + 1, true))
	if cards.size() - i > 2:
		_btn("Take the rest at once", Vector2(260, FOOT_Y - 8), Vector2(336, 50), func(): show_unlock_summary(cards, why, 0, true), null, "Lay every new card out on one sheet.")

## One card set down on a sheet that is already lying there, and the lines beside it: a short slide and fade, eased,
## nothing else on the screen moving.
func _deal_in(cv: Control, leaf: Control) -> void:
	var home := cv.position
	cv.position = home + Vector2(46, -6)
	cv.rotation = deg_to_rad(2.2)
	cv.modulate.a = 0.0
	var tw := cv.create_tween().set_parallel(true)
	tw.tween_property(cv, "position", home, 0.34).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tw.tween_property(cv, "rotation", 0.0, 0.34).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tw.tween_property(cv, "modulate:a", 1.0, 0.2)
	leaf.modulate.a = 0.0
	leaf.position = Vector2(18, 0)
	var tl := leaf.create_tween().set_parallel(true)
	tl.tween_property(leaf, "modulate:a", 1.0, 0.26).set_delay(0.08)
	tl.tween_property(leaf, "position", Vector2.ZERO, 0.32).set_delay(0.08).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)

## Every card a descent unsealed, laid out on one sheet (Cole, 2026-12-21: "a claim all button ... a summary screen of
## just the cards ... so you don't have to click through every single one"). Twelve to a sheet, as large as they fit;
## a card lifts under the pointer and its keywords explain themselves; a click opens that card with how it was
## earned, and comes back here. More than twelve turn like pages.
const SUMMARY_PER := 12

func show_unlock_summary(cards: Array, why: Dictionary, pg := 0, calm := false) -> void:
	if cards.is_empty():
		main._show_menu()
		return
	Telemetry.where("descent: unlocks")
	if SealedCards.ready_for(cards):
		SealedCards.open(self, cards, why, pg)
		return
	var n := cards.size()
	var pages := int(ceil(n / float(SUMMARY_PER)))
	pg = clampi(pg, 0, pages - 1)
	_calm = calm
	_writ("Unsealed in the Ledger", ("%d new cards can now be found" % n if n > 1 else "A new card can now be found") + (" · sheet %d of %d" % [pg + 1, pages] if pages > 1 else ""))
	_calm = false
	var first := pg * SUMMARY_PER
	var shown: Array = cards.slice(first, min(n, first + SUMMARY_PER))
	var k := shown.size()
	var rows := 1 if k <= 5 else 2
	var cols := k if rows == 1 else int(ceil(k / 2.0))
	# as large as the sheet allows: the cards' room is 1300 across and 580 down, between the title and the foot
	var gap := 26.0
	var sc: float = min((1300.0 - (cols - 1) * gap) / (cols * UiCard.W), (580.0 - (rows - 1) * gap) / (rows * UiCard.H))
	sc = min(sc, 1.7)
	var cw := UiCard.W * sc
	var ch := UiCard.H * sc
	var y0 := 202.0 + (580.0 - (rows * ch + (rows - 1) * gap)) / 2.0
	for j in k:
		var row := int(j / cols)
		var in_row: int = cols if row < rows - 1 else k - cols * (rows - 1)
		var x0 := 800.0 - (in_row * cw + (in_row - 1) * gap) / 2.0
		var at := Vector2(x0 + (j % cols) * (cw + gap), y0 + row * (ch + gap))
		var idx := first + j
		var cv := _card(String(shown[j]), at, sc, func(): show_unlocks(cards, why, idx, true, pg))
		cv.tooltip_text = "How it was earned"
		if calm:
			# set down one after another, quickly, from a little above
			cv.modulate.a = 0.0
			cv.position = at + Vector2(0, -14)
			var tw := cv.create_tween().set_parallel(true)
			tw.tween_property(cv, "modulate:a", 1.0, 0.18).set_delay(0.025 * j)
			tw.tween_property(cv, "position", at, 0.26).set_delay(0.025 * j).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	if pages > 1:
		if pg > 0:
			_btn("\u2039  Earlier sheet", Vector2(SHEET_L + 40, FOOT_Y), Vector2(250, 50), func(): show_unlock_summary(cards, why, pg - 1, true))
		if pg < pages - 1:
			_btn("Next sheet  \u203a", Vector2(SHEET_R - 290, FOOT_Y), Vector2(250, 50), func(): show_unlock_summary(cards, why, pg + 1, true))
	_go("Return to the abbey", Vector2(580, FOOT_Y - 6), Vector2(440, 62), func(): Tutor.offer.call_deferred("ledger"); main._show_menu())

## The end of the browser demo (Cole, 2026-12-06): shown over the homecoming the first time a Drowned ruler falls.
## Says plainly that this was a slice and where the rest is; the player can keep playing the first world.
func _demo_complete() -> void:
	var dim := _dusk()
	var p := _panel(Vector2(300, 170), Vector2(1000, 640))
	p.mouse_filter = Control.MOUSE_FILTER_STOP
	var parts: Array = [dim, p]
	parts.append(_lbl("The end of the demo", Vector2(340, 196), Vector2(920, 56), 40, UiStyle.font_bl, UiStyle.RED_D))
	parts[-1].horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	parts.append(_rich("[center]You cleared the Drowned Kingdom and brought its Tooth home. That was the first world of fifteen.\n\n"
		+ "The full game opens the abbey around the church, where the keepers fit gear, heal the company and sign recruits, "
		+ "and the next door with the thirteen after it: rulers, foes and world cards you have not met, the rest of the story, "
		+ "the callings you have not unlocked yet, and co-op for up to four players. It is free to download for Windows and Mac, "
		+ "and the itch app keeps it up to date.\n\n"
		+ "Did you enjoy it? A rating on its itch page helps other players find it.\n\n"
		+ "[i]Your progress here stays in this browser. The download starts its own save.[/i][/center]", Vector2(350, 270), Vector2(900, 300), 20))
	var close := func(): _sink(parts)
	parts.append(_go("Get the full game (free)", Vector2(370, 600), Vector2(420, 70), Demo.open_full_game))
	parts.append(_btn("Join the Discord", Vector2(810, 600), Vector2(420, 70), func(): OS.shell_open(Demo.DISCORD), null, "Bug reports, feedback, co-op partners and every build's patch notes"))
	parts.append(_btn("Keep playing the demo", Vector2(590, 700), Vector2(420, 56), close, null, "Back to the homecoming. The Drowned Kingdom stays open for more descents."))


# ================================================================== co-op: a course drawn on the map
var map_ink: Control = null

func map_strokes_changed() -> void:
	if map_ink != null and is_instance_valid(map_ink):
		map_ink.rebuild()

## The chart's drawing layer in a co-op descent: drag to draw a line in your ink, right-click to wipe your own lines.
## Lines belong to the room the company stands in; they are gone once it moves on. Rooms to click sit above this.
class _ChartInk extends Control:
	var ui: Node
	var live := PackedVector2Array()
	var _live_nodes: Array = []
	## Only the chart's sheet takes the pen (Cole, 2026-12-07: the layer covered the whole screen and swallowed clicks on
	## The company and Scout above the chart); the rest of the screen's buttons work as ever.
	const SHEET := Rect2(20, 104, 1560, 812)
	func _ready() -> void:
		mouse_filter = Control.MOUSE_FILTER_STOP
		mouse_default_cursor_shape = Control.CURSOR_CROSS
		rebuild()
	func _has_point(p: Vector2) -> bool:
		return SHEET.has_point(p)
	func _gui_input(ev: InputEvent) -> void:
		var co: Coop = ui.main.coop
		if ev is InputEventMouseButton:
			if ev.button_index == MOUSE_BUTTON_LEFT:
				if ev.pressed:
					live = PackedVector2Array([ev.position])
				elif live.size() > 1:
					co.stroke(live)
					live = PackedVector2Array()
				else:
					live = PackedVector2Array()
				_redraw_live()
			elif ev.button_index == MOUSE_BUTTON_RIGHT and ev.pressed:
				co.wipe_strokes()
		elif ev is InputEventMouseMotion and not live.is_empty() and (ev.button_mask & MOUSE_BUTTON_MASK_LEFT) != 0:
			if live[live.size() - 1].distance_to(ev.position) > 4.0 and live.size() < 400:
				live.append(ev.position)
				_redraw_live()
	## Every finished line for the room the company stands in.
	func rebuild() -> void:
		for c in get_children():
			if not _live_nodes.has(c):
				c.queue_free()
		var co: Coop = ui.main.coop
		var at := String(Run.r.get("at", ""))
		var wk := String(Run.r.get("world", "drowned"))
		for st in co.strokes:
			if String(st.at) == at and (st.pts as PackedVector2Array).size() > 1:
				for l in quill(st.pts, WorldMap.coop_ink(wk, co.slot_ink(int(st.slot))), WorldMap.coop_base(wk)):
					add_child(l)
	func _redraw_live() -> void:
		for c in _live_nodes:
			c.queue_free()
		_live_nodes = []
		var wk := String(Run.r.get("world", "drowned"))
		if live.size() > 1:
			for l in quill(live, WorldMap.coop_ink(wk, ui.main.coop.slot_ink(ui.main.coop.my_slot)), WorldMap.coop_base(wk)):
				add_child(l)
				_live_nodes.append(l)
	## A quill line, not a digital pen (Cole, 2026-12-02): iron-gall ink tinted with the player's colour; the stroke
	## swells where the hand moved slowly and pinches where it ran, the nib runs drier along it, the ink bleeds a
	## little into the paper, and it blots where the nib touched down and lifted. Seeded from the stroke, so it looks
	## the same on every redraw and on every machine.
	static func quill(pts: PackedVector2Array, col: Color, base := Color("2b1d12")) -> Array:
		var ink := col.lerp(base, 0.35)
		var rng := RandomNumberGenerator.new()
		rng.seed = int(pts[0].x * 73.0 + pts[0].y * 131.0) + pts.size()
		var sm := pts
		for pass_ in 2:   # smooth the hand's points (Chaikin), keeping the ends
			var o := PackedVector2Array([sm[0]])
			for i in sm.size() - 1:
				o.append(sm[i].lerp(sm[i + 1], 0.25))
				o.append(sm[i].lerp(sm[i + 1], 0.75))
			o.append(sm[sm.size() - 1])
			sm = o
		var n := sm.size()
		var total := 0.0
		for i in n - 1:
			total += sm[i].distance_to(sm[i + 1])
		var width := Curve.new()
		var tone := Gradient.new()
		tone.remove_point(1)
		var wob := 0.0
		var load_ := 1.0
		var run := 0.0
		var step := maxi(1, n / 48)   # a curve keeps a few dozen points
		for i in range(0, n, step):
			var t: float = run / maxf(1.0, total)
			var seg: float = sm[i].distance_to(sm[mini(i + step, n - 1)]) / step
			wob = clampf(wob + rng.randf_range(-0.45, 0.45), -1.0, 1.0)
			load_ = clampf(load_ - seg * 0.01 + (0.08 if seg < 2.5 else 0.0), 0.5, 1.0)
			var press: float = clampf(1.15 - seg * 0.06, 0.45, 1.0) * (0.78 + 0.22 * wob)
			press *= minf(1.0, 0.55 + t * 6.0) * minf(1.0, 0.35 + (1.0 - t) * 4.0)   # the nib settles in, and lifts off
			width.add_point(Vector2(t, clampf(press, 0.15, 1.0)))
			tone.add_point(t, Color(ink, 0.6 + 0.32 * load_))
			for k in step:
				if i + k < n - 1:
					run += sm[i + k].distance_to(sm[i + k + 1])
		tone.remove_point(0)
		var out := []
		var bleed := Line2D.new()
		bleed.points = sm
		bleed.width = 8.5
		bleed.width_curve = width
		bleed.default_color = Color(ink, 0.12)
		bleed.joint_mode = Line2D.LINE_JOINT_ROUND
		bleed.begin_cap_mode = Line2D.LINE_CAP_ROUND
		bleed.end_cap_mode = Line2D.LINE_CAP_ROUND
		bleed.antialiased = true
		out.append(bleed)
		var line := Line2D.new()
		line.points = sm
		line.width = 5.4
		line.width_curve = width
		line.gradient = tone
		line.joint_mode = Line2D.LINE_JOINT_ROUND
		line.begin_cap_mode = Line2D.LINE_CAP_ROUND
		line.end_cap_mode = Line2D.LINE_CAP_ROUND
		line.antialiased = true
		out.append(line)
		# blots where the nib touched down and lifted, and now and then a spatter
		for e in [sm[0], sm[n - 1]]:
			var blot := Polygon2D.new()
			var r := rng.randf_range(2.2, 3.4)
			var poly := PackedVector2Array()
			for a in 10:
				var ang := a * TAU / 10.0
				poly.append(e + Vector2(cos(ang), sin(ang)) * r * rng.randf_range(0.75, 1.2))
			blot.polygon = poly
			blot.color = Color(ink, 0.82)
			blot.antialiased = true
			out.append(blot)
		return out
