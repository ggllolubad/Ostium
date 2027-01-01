class_name SettingOutPages
extends RefCounted
## What stands written on the table before the door, and what a press on each thing does (scripts/setting_out.gd is the table itself): setting out, a hero's starting decks, and pressing on. RunUI asks for them in
## show_prepare and show_threshold; where a door's pictures are missing it draws its old sheet.

const CREAM := Color("f3e8cb")
const GILT := Color("f0c672")
const INK := Color("2e1c14")
const REDINK := Color("84190f")

static func first(h: Dictionary) -> String:
	return String(h.name).get_slice(" ", 0)

static func plural(n: int, one: String, many := "") -> String:
	return "%d %s" % [n, one if n == 1 else (many if many != "" else one + "s")]

## The hall, the company and the table stay from one press to the next: only what is said on it is written anew.
static func _open(ui: RunUI, world: String, kind: String, hs: Array) -> SettingOut:
	var sig := "%s|%s" % [world, str(hs.map(func(h): return [h.get("id", h.name), h.key, h.get("subclass", ""), h.get("attuned", 0), h.get("dead", false)]))]
	var old: SettingOut = ui.setting if ui.setting != null and is_instance_valid(ui.setting) else null
	var place := "setting:%s:%s" % [kind, world]
	var bgp := "res://assets/art/rooms/%s_far.webp" % Data.WORLDS[world].rooms[1] if Data.WORLDS.has(world) else RunUI.CHURCH_T + "room.webp"
	if old != null and old.get_parent() != null:
		old.get_parent().remove_child(old)
	ui._next_place = place
	ui._screen("", "", bgp, true)
	UiFlair.wipe(ui.get_tree(), place)
	var s := SettingOut.new().setup(ui, world, kind)
	if old != null and old.get_meta("sig", "") == sig:
		s.back.queue_free()
		s.back = old.back
		old.remove_child(old.back)
		s.add_child(s.back)
		s.move_child(s.back, 0)
	else:
		s.company(hs)
	if old != null:
		old.queue_free()
	s.set_meta("sig", sig)
	ui.setting = s
	ui.screen.add_child(s)
	return s

static func _may(ui: RunUI, h: Dictionary) -> bool:
	var co: Coop = ui.main.coop
	return co == null or not co.session() or co.is_host or co.owner_of_hero(h) == co.my_slot

static func _link(ui: RunUI, t: String, at: Vector2, cb: Callable, tip := "") -> Button:
	var b := ui._btn(t, at, Vector2(300, 40), cb, ui.setting.hits, tip)
	b.add_theme_font_size_override("font_size", 25)
	Ink.link(b, true, true)
	b.size.x = b.get_combined_minimum_size().x + 16
	return b

# ================================================================== setting out
static func prepare(ui: RunUI) -> void:
	var w: Dictionary = Data.WORLDS[ui.hub_world]
	var party := Abbey.party_heroes()
	var s := _open(ui, ui.hub_world, "full", party)
	s.lay_table()
	s.begin_words()
	if Demo.active() or not Data.SHAPES.shapes.has(ui.hub_obj):
		ui.hub_obj = "hunt"
	s.write("sign", [[String(w.name), 29, Color("f0dfb4")], ["Door %s, of %s and %s" % [RunUI.ROMAN[int(w.story)], String(w.pair[0]).capitalize(), String(w.pair[1]).capitalize()], 20, Color("d3bd8c"), true]], 1.0)
	_note(s, s.spot("sign"), "%s\n%s and %s, the %s.\n\n%s" % [w.act_name, String(w.pair[0]).capitalize(), String(w.pair[1]).capitalize(), w.conjunction, w.get("blurb", "")])
	# --- the company
	for i in party.size():
		_seat(ui, s, party[i], SettingOut.seat(i, party.size()))
	# --- the five commissions, and the Prior's seal on those he has posted
	var board := {}
	for b in Run.meta.get("board", []):
		board[String(b.shape)] = String(b.bonus)
	_shapes(ui, s, ui.hub_obj, board, func(k): ui.hub_obj = k; ui.show_prepare(), ["hunt"] if Demo.active() else Data.SHAPES.order, true)
	# --- which ruler, for a Hunt
	if ui.hub_obj == "hunt":
		var coms: Array = Data.COMMISSIONS.get(ui.hub_world, [])
		if Demo.active():
			coms = coms.filter(func(c): return String(c.ruler) == Demo.RULER)
		if not coms.is_empty():
			if not coms.any(func(c): return c.ruler == ui.hub_commission):
				ui.hub_commission = coms[0].ruler
			_rulers(ui, s, coms, ui.hub_commission, func(r): ui.hub_commission = r; ui.show_prepare(), true)
	_vows(s)
	_carried(s, ui.hub_obj)
	_descend(ui, s, party)
	_link(ui, "Back to the doors", Vector2(24, 954), ui.show_hub)
	_link(ui, "Back to the yard", Vector2(300, 954), func(): ui.main._show_menu())
	s.end_words()
	if Demo.active() and ui.hub_obj == "hunt":
		ui.msg = ui.msg if ui.msg != "" else Demo.RULER_NOTE

## The vows sworn at the Chapter House, as a sealed slip.
static func _vows(s: SettingOut) -> void:
	var vows: Array = Run.meta.vows.filter(func(v): return Abbey._vow_index(v) < Run.asc_max())
	if not vows.is_empty():
		s.piece("vow")
		s.shine(s.spot("slip_vow").merge(s.spot("vow_0")), 0.16, s.glow)      # the candle beside them reaches both
		var ns := []
		var tip := ""
		for a in Run.C.ascension:
			if vows.has(a.id):
				ns.append(String(a.name))
				tip += "%s. %s\n" % [a.name, a.text]
		var pay := int(round((Run.vow_mult("ostia", vows.size()) - 1.0) * 100))
		s.write("slip_vow", [[ns[0] if ns.size() == 1 else "%d vows sworn" % ns.size(), 23, INK], ["+%d%% Ostia" % pay, 20, INK, true]])
		_note(s, SettingOut.join(s.spot("vow_0"), s.spot("slip_vow")), tip + "\nVows pay: +%d%% Ostia, +%d%% experience." % [pay, int(round((Run.vow_mult("xp", vows.size()) - 1.0) * 100))])

## What is carried down: the order's issue and what was bought.
static func _carried(s: SettingOut, shape: String) -> void:
	var vows: Array = Run.meta.vows.filter(func(v): return Abbey._vow_index(v) < Run.asc_max())
	var p: Dictionary = Run.meta.provisions
	var sd: Dictionary = Run.start_supplies_detail(vows, shape)
	s.piece("sup")
	for q in [["food", int(sd.total.food), "bread", "bread", "food"], ["light", int(sd.total.light), "candle", "candles", "light"], ["fl", maxi(1, p.belt.size()), "flask", "flasks", ""], ["tools", int(sd.total.tools), "tool", "tools", "tools"], ["medicine", int(sd.total.medicine), "tincture", "tinctures", "medicine"]]:
		s.write("note_" + q[0], [[plural(q[1], q[2], q[3]), 22, INK]])
		var tip := "Carried down: %s." % plural(q[1], q[2], q[3])
		if q[4] != "":
			tip += "\n%d issued by the order%s." % [int(sd.base[q[4]]), ", %d bought in the Cellarium" % int(sd.bought[q[4]]) if int(sd.bought[q[4]]) > 0 else ""]
		elif Run.meta.carried.size() > 0:
			tip += "\nAnd %s from the Sacristy." % plural(Run.meta.carried.size(), "relic")
		_note(s, SettingOut.join(s.spot("sup_" + q[0]), s.spot("note_" + q[0]), 0.0), tip)

static func _descend(ui: RunUI, s: SettingOut, party: Array) -> void:
	var few := party.size() < int(Abbey.A.party_min)
	ui.sugg_key = "go"
	ui.sugg_label = "setting out now"
	_key(ui, s, "Descend", ui._begin_run, few, "Too few" if few else "", ui._suggested("go").replace("Suggested by ", "Ready to descend: "))
	if few:
		s.paint("Choose the company at the cross in the garth.", Vector2(800, 872), 19, Color("ef8a74"), HORIZONTAL_ALIGNMENT_CENTER, true, 520)

# ================================================================== setting out on the endless road
## The same table before the great door in the middle of the church, and what turns behind it. No ruler is chosen and no commission: a road of worlds and waystones lies there instead.
static func endless(ui: RunUI) -> void:
	var party := Abbey.party_heroes()
	var s := _open(ui, "great", "road", party)
	s.lay_table("desk_road")
	s.begin_words()
	s.write("sign", [[String(Data.SHAPES.shapes[Endless.SHAPE].name), 29, Color("f0dfb4")], ["every world, in shuffled order", 20, Color("d3bd8c"), true]], 1.0)
	_note(s, s.spot("sign"), "Every world in shuffled order, for as far as the company can go.\n\nThe foes begin at a strength that suits the company's level, and grow fiercer with each world. No Tooth is won and no door opens: the story waits at the doors.")
	for i in party.size():
		_seat(ui, s, party[i], SettingOut.seat(i, party.size()))
	var world := "Each world is %d layers long, and a ruler waits at its end." % Endless.LAYERS
	var stone := "Every ruler slain opens a waystone: a save point. The company rests, and all it holds is banked.\nFrom there it may climb home with everything, or swear one of three vows, take the reward beside it and enter the next world. Vows last to the end of the run."
	for i in 7:
		s.write("road_%d" % i, [["world" if i % 2 == 0 else "waystone", 20, Color("4a2a1c"), true]], 1.0)
		_note(s, s.spot("road_%d" % i).grow_individual(4, 62, 4, 6), stone if i % 2 else world)
	var b := Endless.best()
	var far := "no company has walked this road"
	if int(b.get("worlds", 0)) > 0:
		far = "the furthest yet: " + plural(int(b.worlds), "world")
	elif int(b.get("rooms", 0)) > 0:
		far = "the furthest yet: " + plural(int(b.rooms), "room")
	s.write("road_best", [[far, 23, REDINK, true]], 1.0)
	_note(s, s.spot("road_best").grow(4), "No company has walked it." if int(b.get("rooms", 0)) == 0 and int(b.get("worlds", 0)) == 0 else "The furthest yet: %s and %s cleared, over %s." % [plural(int(b.worlds), "world"), plural(int(b.rooms), "room"), plural(maxi(1, int(b.get("runs", 0))), "descent")])
	_vows(s)
	_carried(s, Endless.SHAPE)
	_descend(ui, s, party)
	_link(ui, "Back to the doors", Vector2(24, 954), func(): ui.hub_endless = false; ui.show_hub())
	_link(ui, "Back to the yard", Vector2(300, 954), func(): ui.main._show_menu())
	s.end_words()

static func _note(s: SettingOut, r: Rect2, tip: String) -> Control:
	var c := Control.new()
	c.position = r.position
	c.size = r.size
	c.tooltip_text = tip
	s.hits.add_child(c)
	return c

## A hero's place on the table: their pack in their own colour, and a slip with their name.
static func _seat(ui: RunUI, s: SettingOut, h: Dictionary, k: int, vials := false) -> void:
	s.piece("hero_%d" % k, "", Color(String(Data.HEROES[h.key].get("color", "808080"))))
	var tunes: bool = Data.HEROES[h.key].has("attuned") and not vials
	var ids: Array = StarterDecks.choices(h) if not vials else []
	var now := String(h.get("start_deck", ""))
	if not ids.has(now):
		now = ""
	var second := String(Data.HEROES[h.key].name)
	if String(h.get("subclass", "")) != "":
		second = String(Paths.path(String(h.subclass)).get("name", second))
	var inj: Array = h.get("injuries", [])
	var tip := "%s\n%s, level %d" % [h.name, Data.HEROES[h.key].name, int(h.level)]
	if String(h.get("subclass", "")) != "":
		tip += ", %s" % second
	if not vials:
		if h.get("lent", false):
			second = "lent by the Prior"
			tip += "\nLent by the Prior for this descent."
		elif ids.size() > 1:
			second = StarterDecks.name_of(now) + " deck"
		if tunes:
			var el := String(Data.ELEMENTS[int(h.get("attuned", Data.HEROES[h.key].attuned))]).capitalize()
			second = ("%s, %s first" % [StarterDecks.name_of(now), el]) if ids.size() > 1 else "%s first" % el
			tip += "\nBegins the descent attuned to %s." % el
		if String(h.get("reason", "")) != "" and not h.get("lent", false):
			tip += "\nWalks for %s." % String(h.reason).to_lower()
	tip += "\nStress %d of 200." % int(h.stress)
	for q in inj:
		tip += "\nWounded: %s." % String(Run.C.injuries[q].name if Run.C.get("injuries", {}) is Dictionary and Run.C.injuries.has(q) else q)
	var dead: bool = h.get("dead", false)
	var lines := [[first(h), 27, INK], ["fallen" if dead else second, 23, REDINK if dead else INK, true]]
	if not inj.is_empty() and not dead:
		lines.append([plural(inj.size(), "wound"), 21, REDINK, true])
	s.write("slip_%d" % k, lines)
	var r := s.spot("slip_%d" % k)
	var at := Vector2(r.get_center().x - 64, r.end.y + 1)
	if vials and not dead:
		s.glass("hp", at, float(h.hp) / Run.max_hp(h), "%d/%d" % [int(h.hp), Run.max_hp(h)])
		at.y += 20
	if not dead:
		s.glass("stress", at, float(h.stress) / 200.0, str(int(h.stress)))
	var place := SettingOut.join(s.spot("deck_%d" % k), r)
	if tunes or ids.size() > 1:
		var may := _may(ui, h)
		var b := Button.new()
		b.text = "%s: the starting deck" % h.name
		b.focus_mode = Control.FOCUS_NONE
		b.tooltip_text = tip + ("\n\nPress to look through the decks they may bring." if may else "\n\n%s chooses for this hero. Press to look." % ui.main.coop.slot_name(ui.main.coop.owner_of_hero(h)))
		var hid := int(h.id)
		b.pressed.connect(func(): ui.deck_view = {"hero": hid, "sel": now}; Sfx.play("ui.press"); ui.show_prepare())
		s.hits.add_child(b)
		s.hand(b, place)
	else:
		_note(s, place, tip)

static func _shapes(ui: RunUI, s: SettingOut, chosen: String, board: Dictionary, pick: Callable, order: Array, asks: bool) -> void:
	for k in Data.SHAPES.order:
		if not s.J["full"].spots.has("com_" + k):
			continue
		var sh: Dictionary = Data.SHAPES.shapes[k]
		var on: bool = k == chosen
		var open: bool = order.has(k)
		var r := SettingOut.join(s.spot("com_" + k), s.spot("tag_" + k), 2.0)
		if on:
			s.shine(r, 0.62)
		var sg := ui._suggested("shape:" + k) if asks else ""
		var says := [[String(sh.name), 20, REDINK if on else (INK if open else Color(INK, 0.5))]]
		if board.has(k):                          # what the Prior pays for it, and his seal under it
			says.append(["pays " + String(Data.SHAPES.board.bonuses[board[k]].text), 17, REDINK, true])
		s.write("tag_" + k, says)
		var tip: String = "%s\n%s\n%d layers. Best for: %s." % [sh.name, sh.text, Run.layers_of(k) if not asks else int(sh.layers), sh.focus]
		if not String(sh.get("final_name", "")).is_empty() and k != "hunt":
			tip += "\nEnds at %s. No ruler waits: the world is not cleared and no door opens." % sh.final_name
		if board.has(k):
			tip += "\n\nPosted by the Prior: " + String(Data.SHAPES.board.bonuses[board[k]].long)
			_seal(s, s.spot("tag_" + k).end + Vector2(-3, 4), String(Data.SHAPES.board.bonuses[board[k]].text))
		if sg != "":
			tip += "\n" + sg
			s.paint(sg.replace("Suggested by ", ""), Vector2(r.get_center().x, r.position.y - 14), 17, Color("ef8a74"), HORIZONTAL_ALIGNMENT_CENTER, true, 140)
		if asks:
			ui.sugg_key = "shape:" + k
			ui.sugg_label = String(sh.name)
		var kk: String = k
		if open:
			s.hand(ui._btn(String(sh.name), r.position, r.size, func(): pick.call(kk), s.hits, tip), r)
		else:
			_note(s, r, tip + "\nThe demo is one Hunt.")

## The Prior's seal beside a commission he has posted: a drop of the order's wax.
static func _seal(s: SettingOut, at: Vector2, _t: String) -> void:
	var g := Sprite2D.new()
	g.texture = load("res://assets/art/ui/seal_door.png")
	g.position = at
	g.scale = Vector2(33, 27) / g.texture.get_size()         # on the corner of the card it belongs to
	g.rotation = -0.2
	g.modulate = Color(0.92, 0.80, 0.72)
	s.table.add_child(g)

static func _rulers(ui: RunUI, s: SettingOut, coms: Array, chosen: String, pick: Callable, asks: bool) -> void:
	var at := [1] if coms.size() == 1 else [0, 1, 2]
	for i in mini(coms.size(), 3):
		var c: Dictionary = coms[i]
		var k: int = at[i]
		var on: bool = String(c.ruler) == chosen
		s.likeness(k, String(c.ruler), on)
		var r := SettingOut.join(s.spot("ruler_%d" % k), s.spot("plate_%d" % k), 2.0)
		if on:
			s.shine(r, 0.46)
		s.write("plate_%d" % k, [[String(c.name).trim_prefix("The "), 16, REDINK if on else Color("2a1608")]], 1.0)
		var sg := ui._suggested("ruler:" + String(c.ruler)) if asks else ""
		if asks:
			ui.sugg_key = "ruler:" + String(c.ruler)
			ui.sugg_label = String(c.name)
		var rr := String(c.ruler)
		s.hand(ui._btn(String(c.name), r.position, r.size, func(): pick.call(rr), s.hits, "%s\nRank %s of the world's rulers.\n\n\u201c%s\u201d%s" % [c.name, RunUI.ROMAN[i], c.text, "\n\n" + sg if sg != "" else ""]), r)

## The key on its cushion, and the ribbon that says where it leads.
static func _key(ui: RunUI, s: SettingOut, t: String, cb: Callable, shut := false, instead := "", over := "", tip := "") -> Button:
	var r := SettingOut.join(s.spot("pillow"), s.spot("begin"), 2.0)
	s.shine(Rect2(s.spot("pillow").position, s.spot("pillow").size), 0.0 if shut else 0.24)
	s.write("begin", [[instead if instead != "" else t, 40, Color(GILT, 0.55) if shut else GILT]], 1.12)
	if over != "":
		s.paint(over, Vector2(800, 892), 19, Color("ef8a74"), HORIZONTAL_ALIGNMENT_CENTER, false, 520)
	var b := ui._btn(t, r.position, r.size, cb, s.hits, tip)
	b.disabled = b.disabled or shut
	b.set_meta("key_first", true)
	return s.hand(b, r, 0.34)

# ================================================================== pressing on
static func threshold(ui: RunUI) -> void:
	var worlds := Run.press_on_worlds()
	if not worlds.has(ui.thr_world):
		ui.thr_world = String(Run.r.get("world", "drowned"))
		for q in worlds:
			if not Run.door_open(q):
				ui.thr_world = q      # the door this Hunt has just opened is offered first
	if not Data.SHAPES.shapes.has(ui.thr_shape):
		ui.thr_shape = "hunt"
	var w: Dictionary = Data.WORLDS[ui.thr_world]
	var hs: Array = Run.r.heroes
	var s := _open(ui, ui.thr_world, "press", hs.filter(func(h): return not h.dead))
	s.lay_table()
	s.begin_words()
	var how := "has just opened" if not Run.door_open(ui.thr_world) else ("again" if ui.thr_world == String(Run.r.get("world", "")) else "stands open")
	s.write("sign", [["The Threshold", 29, Color("f0dfb4")], ["%s %s" % [String(w.name), how], 20, Color("d3bd8c"), true]], 1.0)
	_note(s, s.spot("sign"), "The descent is won. The company can climb home, or press on into one more descent before it rests.\n\n%s\n%s and %s, the %s.\n%s%s" % [w.name, String(w.pair[0]).capitalize(), String(w.pair[1]).capitalize(), w.conjunction, (String(w.get("lead", "")) + "\n") if not Run.door_open(ui.thr_world) else "", w.get("blurb", "")])
	for i in hs.size():
		_seat(ui, s, hs[i], SettingOut.seat(i, hs.size()), true)
	_shapes(ui, s, ui.thr_shape, {}, func(k): ui.thr_shape = k; ui.show_threshold(), Data.SHAPES.order, false)
	var coms: Array = Data.COMMISSIONS.get(ui.thr_world, [])
	if ui.thr_shape == "hunt" and not coms.is_empty():
		if not coms.any(func(c): return String(c.ruler) == ui.thr_ruler):
			ui.thr_ruler = String(coms[0].ruler)
		_rulers(ui, s, coms, ui.thr_ruler, func(r): ui.thr_ruler = r; ui.show_threshold(), false)
	# --- what was won lies there, so many Ostia
	var won := Run.ostia_won()
	s.heap(won)
	s.piece("won")
	s.write("slip_won", [["%d Ostia won" % won, 25, INK], ["half is lost if you fall", 26, REDINK, true]])
	_note(s, s.spot("slip_won"), "Won below: %d Ostia.\nWin again, and both descents come home, the second paying half again the Ostia and a quarter more experience.\nFall, or turn back, and these are halved and nothing found below comes home.\nThis descent's Tooth and doors are kept whatever happens." % won)
	# --- the ring of the other doors' keys
	if worlds.size() > 1:
		s.piece("doors")
		var nx: String = worlds[(worlds.find(ui.thr_world) + 1) % worlds.size()]
		s.write("slip_doors", [["Another door", 25, INK]])
		s.point_to("slip_doors")
		var r := SettingOut.join(s.spot("key_drowned"), s.spot("key_foundry")).merge(s.spot("slip_doors"))
		s.hand(ui._btn("Another door", r.position, r.size, func(): ui.thr_world = nx; ui.show_threshold(), s.hits, "%s stand open. The next key is %s's." % [plural(worlds.size(), "door"), String(Data.WORLDS[nx].name)]), r)
	# --- the relic that waits
	var gift := Run.threshold_relic()
	if gift != "":
		var rd: Dictionary = Run.C.relics[gift]
		s.piece("gift")
		var g: Array = s.J.press.spots.gift
		var t := SpoilsThing.new()
		s.table.add_child(t)
		t.lay(gift, Vector2(g[0], g[1]), 0.80, 0.0, Color(1.0, 0.92, 0.80), s.table)
		if SpoilsThing.known(gift):                     # however tall it is, it stands behind its slip and clear of the name written there
			var bx: Dictionary = SpoilsThing._map[gift]
			var tall := minf(0.80, 104.0 / maxf(float(bx.w[1]), float(bx.w[0]) * 0.72))
			t.put(Vector2(s.spot("slip_gift").get_center().x - (float(bx.o[0]) + float(bx.w[0]) * 0.5) * tall, s.spot("slip_gift").position.y + 8.0 - (float(bx.o[1]) + float(bx.w[1])) * tall), tall)
		s.table.move_child(t, -1)
		s.write("slip_gift", [[String(rd.name), 23, INK], ["yours if you press on", 20, INK, true]])
		_note(s, Rect2(g[0] - 70, g[1] - 90, 140, 120).merge(s.spot("slip_gift")), "%s\n%s\n\nTaken up only by pressing on. It is lost if the company falls." % [rd.name, rd.text])
	# --- the lantern: the way home
	s.piece("home")
	s.lantern()
	s.write("slip_home", [["Go home", 27, INK], ["with all of it", 21, INK, true]])
	s.point_to("slip_home")
	var hr := s.spot("home").merge(s.spot("slip_home"))
	s.hand(ui._btn("Go home", hr.position, hr.size, ui.show_end, s.hits, "End here: the company climbs home with everything it has won."), hr)
	_key(ui, s, "Press on", func():
		var err := Run.press_on(ui.thr_shape, ui.thr_world, ui.thr_ruler)
		if err != "":
			ui._toast(err)
			return
		Sfx.play("door.open")
		ui.show_map(), false, "", "", "%s, %s.\nThe company %scarries everything down: decks, gear, gold, wounds and stress, with some fresh supplies. The foes stand a step fiercer." % [Data.SHAPES.shapes[ui.thr_shape].name, w.name, "takes up the relic and " if gift != "" else ""])
	s.end_words()

# ================================================================== a hero's starting decks
static func has_packs() -> bool:
	return ResourceLoader.exists(SettingOut.DIR + "pack_bare.webp")

static func decks(ui: RunUI) -> bool:
	var h: Dictionary = {}
	for q in Abbey.party_heroes() + Run.meta.roster:
		if int(q.id) == int(ui.deck_view.hero):
			h = q
			break
	if h.is_empty():
		ui.deck_view = {}
		return false
	var ids := StarterDecks.choices(h)
	var now := String(h.get("start_deck", ""))
	if not ids.has(now):
		now = ""
	var sel := String(ui.deck_view.get("sel", now))
	if not ids.has(sel):
		sel = now
	var may := _may(ui, h)
	ui._next_place = "setting:packs:%s" % h.id
	ui._screen("", "", "res://assets/art/rooms/%s_far.webp" % Data.WORLDS[ui.hub_world].rooms[1], true)
	UiFlair.wipe(ui.get_tree(), "setting:packs:%s" % h.id)
	if ui.setting != null and is_instance_valid(ui.setting):
		ui.setting.queue_free()
	var s := SettingOut.new().setup_packs(ui)
	ui.setting = s
	ui.screen.add_child(s)
	var dye := Color(String(Data.HEROES[h.key].get("color", "808080")))
	s.dyed_ground(dye.lerp(Color(0.40, 0.36, 0.34), 0.45))      # a worn cloth, quieter than the cards on it
	s.tags_in = true
	s.begin_words()
	for i in mini(ids.size(), 4):
		var id: String = ids[i]
		var on := id == sel
		s.piece("pack_%d" % i, "open" if on else "tied", dye)
		var r := SettingOut.join(s.spot("pack_%d" % i, "tied"), s.spot("note_%d" % i, "tied"), 2.0)
		if on:
			s.shine(r, 0.34)
		s.write("note_%d" % i, [[StarterDecks.name_of(id) + (", chosen" if id == now else ""), 21, REDINK if on else INK]], 1.0)
		var b := Button.new()
		b.text = StarterDecks.name_of(id)
		b.focus_mode = Control.FOCUS_NONE
		b.pressed.connect(func(): ui.deck_view.sel = id; Sfx.play("ui.press"); ui.show_prepare())
		s.hits.add_child(b)
		s.hand(b, r)
	# what the deck is, on the sheet
	var theme := String(StarterDecks.deck(sel).get("theme", "")) if sel != "" else "The calling's own starter: a little of each path"
	var lines := [["%s, for %s" % [StarterDecks.name_of(sel), first(h)], 28, REDINK], [theme + ".", 20, INK, true]]
	var walk := String(h.get("subclass", ""))
	if walk != "" and int(h.level) >= 4:
		var dp := String(StarterDecks.deck(sel).get("path", "")) if sel != "" else ""
		var pn := String(Paths.path(walk).get("name", walk))
		if dp == "" or dp == walk:
			var md: Dictionary = Paths.path(walk).get("mastery", {})
			lines.append(["Matches the path of the %s: its passive runs a tier ahead, and level 10 brings %s." % [pn, md.get("name", "")], 20, INK, true])
			_note(s, s.spot("sheet", "bare"), "%s\n%s" % [md.get("name", ""), md.get("text", "")])
		else:
			var hk := dp + ">" + walk
			var seen: bool = Run.meta.get("hybrids_seen", []).has(hk)
			lines.append([("Crosses the path of the %s: %s" % [pn, Paths.hybrid_text(hk)]) if seen else "Crosses the path of the %s: a hybrid passive, found by walking it." % pn, 20, INK, true])
	s.write("sheet", lines, 1.0)
	# its cards, laid out on the hero's cloth
	var cards: Array = StarterDecks.deck(sel).get("cards", []) if sel != "" else Data.HEROES[h.key].deck
	var order := []
	var count := {}
	for c in cards:
		if not count.has(c):
			order.append(c)
		count[c] = int(count.get(c, 0)) + 1
	s.cards(order, count)
	# what an elementalist begins attuned to: six books, each with its own light
	if Data.HEROES[h.key].has("attuned"):
		var at := int(h.get("attuned", Data.HEROES[h.key].attuned))
		for i in Data.ELEMENTS.size():
			var el := String(Data.ELEMENTS[i])
			if not s.J_packs().tied.cut.has("el_" + el):
				continue
			s.piece("el_" + el, "tied")
			var r := SettingOut.join(s.spot("el_" + el, "tied"), s.spot("tune_" + el, "tied"), 2.0)
			if i == at:
				s.shine(r, 0.45)
			s.write("tune_" + el, [[el.capitalize(), 18, REDINK if i == at else INK]], 1.0)
			var b := Button.new()
			b.text = "Begin with %s" % el
			b.focus_mode = Control.FOCUS_NONE
			b.disabled = not may
			b.tooltip_text = ("Begins the descent attuned to %s." if i == at else "Begin the descent attuned to %s instead.") % el.capitalize() + "\nThe course carries from fight to fight below."
			var ii := i
			var hid := int(h.id)
			b.pressed.connect(func(): ui._set_attune(hid, ii))
			s.hits.add_child(b)
			s.hand(b, r)
	var close := Button.new()
	close.text = "Back to the table"
	close.add_theme_font_size_override("font_size", 25)
	close.focus_mode = Control.FOCUS_NONE
	close.position = Vector2(40, 944)
	close.size = Vector2(260, 40)
	Ink.link(close, true, true)
	close.pressed.connect(func(): ui.deck_view = {}; Sfx.play("ui.press"); ui.show_prepare())
	s.hits.add_child(close)
	if may and sel != now:             # the one they bring says so on its own slip
		var bring := Button.new()
		bring.text = "Bring this deck"
		bring.position = Vector2(1246, 914)
		bring.size = Vector2(300, 58)
		bring.focus_mode = Control.FOCUS_NONE
		bring.add_theme_font_size_override("font_size", 25)
		UiStyle.red_button(bring)
		var hid := int(h.id)
		bring.pressed.connect(func(): ui.deck_view = {}; ui._set_deck(hid, sel))
		s.hits.add_child(bring)
	elif not may:
		s.paint("%s chooses for this hero." % ui.main.coop.slot_name(ui.main.coop.owner_of_hero(h)), Vector2(1546, 930), 20, CREAM, HORIZONTAL_ALIGNMENT_RIGHT, true, 420)
	s.end_words()
	return true
