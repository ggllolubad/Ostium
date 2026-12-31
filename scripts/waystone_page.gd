class_name WaystonePage
extends RefCounted
## The waystone at the end of a world of the endless descent (Cole, 2026-12-30): the company rests before it on its own blanket, and three vows lie there written out and sealed, and on the lower half of each leaf what is given for it.
## One is pressed and sworn, or they climb home. EndlessUi.mark asks for it; the rules are in scripts/endless.gd. Things: art/abbey_mock/ink3/menus_things.py.

const CREAM := Color("f3e8cb")
const SOFT := Color("d6c49e")
const GILT := Color("f0c672")
const INK := Color("2e1c14")
const REDINK := Color("84190f")
const NTH := ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth", "Eleventh", "Twelfth", "Thirteenth", "Fourteenth", "Fifteenth"]
static var _sel := -1
static var _of := ""

static func on() -> bool:
	return WrittenOn.known("waystone") and WrittenOn.things().vow_0.has("face2") and not OS.get_cmdline_user_args().has("--old-mark")

## What lies there for a reward: [thing of the camp's set, how far to the side, how far down, size].
static func things_of(rw: Dictionary) -> Array:
	match String(rw.kind):
		"purse": return [["purse_open", 0.0, 6.0, 0.80]]
		"larder": return [["food_3", 0.0, 6.0, 0.56]]
		"whet": return [["whetstone", 0.0, 4.0, 0.72]]
		"gear": return [["a_hauberk", 14.0, -8.0, 0.80], ["w_notched_rapier", -4.0, 18.0, 0.74]]
		"hone": return [["whetstone", 0.0, 14.0, 0.54], ["cull", -4.0, -14.0, 0.54]]
		"mend": return [["medicine_3", 0.0, 6.0, 0.54]]
		"raise": return [["rl_hour_candle", 0.0, 6.0, 1.25]]
		"relic": return [[String(rw.relics[0]), 0.0, 6.0, 1.45]]
		"relics": return [[String(rw.relics[0]), -24.0, -16.0, 1.15], [String(rw.relics[1]) if rw.relics.size() > 1 else "", 18.0, 22.0, 1.15]]
	return []

static func open(ui: RunUI) -> void:
	var r := Run.r
	var e := Endless.d()
	var n := int(e.cleared)
	var id := "%d:%d" % [int(r.seed), n]
	if _of != id:
		_of = id
		_sel = -1
	var place := "waystone:" + id
	ui._next_place = place
	ui._screen("", "", "res://assets/art/paper.png", true)
	ui.screen.theme = CampView._note_theme()
	UiFlair.wipe(ui.get_tree(), place)
	var c := CampScene.new()
	ui.screen.add_child(c)
	c.pitch_lantern(BagView.here())
	c._into_the_dark(86.0)
	var hs := Run.living()
	c.sit(hs)
	var T := WrittenOn.things()
	# --- the stone, and what is behind the company
	var stone := WrittenOn.thing("waystone", Color(0.96, 0.97, 1.0), false)
	c.ground.add_child(stone)
	var g := WrittenOn.thing("sign", Color(0.86, 0.88, 0.95), false)
	var high := Vector2(-34, -62)
	g.position += high
	g.scale = Vector2(0.84, 0.84)
	c.shadows.add_child(g)
	var words := WrittenOn.sheet(ui.screen)
	var hits := WrittenOn.sheet(ui.screen)
	var nets := []
	var next := String(e.road[0])
	var wd: Dictionary = Data.WORLDS[next]
	var gone: Array = r.heroes.filter(func(h): return h.get("dead", false)).map(func(h): return String(h.name).get_slice(" ", 0))
	WrittenOn.lay(words, nets, WrittenOn.net(T.sign.face, c.far, high, Vector2(T.sign.at[0], T.sign.at[1]), 0.84),
		[["The %s Waystone" % NTH[n - 1] if n <= NTH.size() else "Waystone %d" % n, 25, Color("f0dfb4")], ["next: %s" % String(wd.name), 18, Color("d3bd8c"), true]] + ([] if gone.is_empty() else [["%s %s fallen" % [" and ".join(gone), "has" if gone.size() == 1 else "have"], 18, Color("ef8a74"), true]]), 1.0)
	_note(hits, WrittenOn.box("sign", g.position, 0.84), "All the company holds is banked here, and nothing banked can be lost by going on.\n\nNext: %s, of %s and %s. %d layers. The foes there are fiercer." % [String(wd.name), String(wd.pair[0]), String(wd.pair[1]), Endless.LAYERS])
	var sworn := Endless.sworn().map(func(o): return "%s%s: %s" % [String(Endless.vow(o[0]).name), "" if o[1] == 1 else " \u00d7%d" % o[1], Endless.vow_text(o[0])])
	_note(hits, WrittenOn.box("waystone", stone.position).grow(-10.0), "%s and %s behind the company.\n\n%s" % [SettingOutPages.plural(n, "world"), SettingOutPages.plural(int(e.rooms), "room"), "No vows sworn yet." if sworn.is_empty() else "Sworn so far\n" + "\n".join(sworn)])
	_under_them(ui, c, hs)
	# --- three vows, each with what is given for it before it
	for i in mini(3, e.offer.size()):
		_vow(ui, c, words, hits, nets, i, e.offer[i])
	# --- on, or home
	var k := _sel
	var go := ui._go("Swear it and go on" if k >= 0 else "Choose a vow", Vector2(1212, 924), Vector2(344, 54), func():
		var err := Endless.go_on(k)
		if err != "":
			ui._toast(err)
			return
		_sel = -1
		WorldMap.forget()
		WorldMap.warm(String(Run.r.world))
		UiFeel.seal(104.0, Vector2(-1, -1), 0.06)
		Sfx.play("door.open")
		ui.show_map())
	go.add_theme_font_size_override("font_size", 26)
	go.disabled = go.disabled or k < 0
	var up := int(round((Endless.raise(int(e.rooms), n) - 1.0) * 100))
	var home := ui._btn("Climb home with %d Ostia" % Endless.worth_now(), Vector2(40, 936), Vector2(420, 42), ui.show_end, null,
		"End here. The company climbs home with everything it holds, and nobody is Shattered for it.\n\n+%d%% Ostia for the rooms and worlds behind%s." % [up, "" if r.asc.is_empty() else ", +%d%% for vows" % int(round((Run.vow_mult("ostia") - 1.0) * 100))])
	home.add_theme_font_size_override("font_size", 27)
	Ink.link(home, true, true)
	home.size.x = home.get_combined_minimum_size().x + 16
	var ink := LaidInk.new().setup(ui.screen, [words])
	ink.fine = 1.6
	ink.anew = true
	ink.nets = nets
	ui.screen.add_child(ink)
	hits.move_to_front()
	go.move_to_front()
	home.move_to_front()

static func _note(on: Control, r: Rect2, tip: String) -> Control:
	var q := Control.new()
	q.position = r.position
	q.size = r.size
	q.tooltip_text = tip
	on.add_child(q)
	return q

static func _vow(ui: RunUI, c: CampScene, words: Control, hits: Control, nets: Array, i: int, o: Dictionary) -> void:
	var T := WrittenOn.things()
	var v := Endless.vow(String(o.vow))
	var rw: Dictionary = o.reward
	var lit: bool = _sel == i
	var dim: bool = _sel >= 0 and not lit
	var tint := Color(0.66, 0.65, 0.68) if dim else Color.WHITE
	var box := WrittenOn.box("vow_%d" % i, Vector2(T["vow_%d" % i].at[0], T["vow_%d" % i].at[1]))
	var glow := SettingOut.glow_at(box.grow(6.0))
	glow.modulate.a = 0.36 if lit else 0.0
	c.shadows.add_child(glow)
	c.shadows.add_child(WrittenOn.thing("vow_%d" % i, tint))
	# the vow
	var leaf := WrittenOn.leaf(nets, WrittenOn.net(T["vow_%d" % i].face, c.far), 1.12)
	var f := WrittenOn.frame(words, leaf)
	var w := leaf.size.x
	var h := leaf.size.y
	var nm := String(v.name) + ("" if int(o.again) == 0 else ", again")        # on one line, however long
	_line(f, nm, Rect2(0, 0, w, h * 0.42), mini(39, int(39.0 * (w - 22.0) / maxf(1.0, UiStyle.font_sc.get_string_size(nm, HORIZONTAL_ALIGNMENT_LEFT, -1, 39).x))), UiStyle.font_sc, REDINK)
	_line(f, Endless.vow_text(String(o.vow)), Rect2(4, h * 0.40, w - 8, h * 0.60), 28, UiStyle.font_rm, INK)
	# and under the penwork what is given for it, which lies there on the paper
	var leaf2 := WrittenOn.leaf(nets, WrittenOn.net(T["vow_%d" % i].face2, c.far), 1.12)
	var f2 := WrittenOn.frame(words, leaf2)
	var two: bool = String(rw.kind) == "relics"
	var short: bool = two or Endless.reward_text(rw).length() < 70          # a longer one starts higher, and ends above the seal
	_line(f2, _for(rw), Rect2(0, 0.0 if short else -leaf2.size.y * 0.03, leaf2.size.x, leaf2.size.y * (0.34 if short else 0.27)), mini(31 if short else 24, int(31.0 * (leaf2.size.x - 26.0) / maxf(1.0, UiStyle.font_sc.get_string_size(_for(rw), HORIZONTAL_ALIGNMENT_LEFT, -1, 31).x))), UiStyle.font_sc, REDINK)
	_line(f2, ", ".join(rw.relics.map(func(q): return String(Run.C.relics[q].name))) if two else (Endless.reward_text(rw) if Endless.reward_text(rw).length() < 105 else RegEx.create_from_string(" \\([^)]*\\)").sub(Endless.reward_text(rw), "", true)), Rect2(2, leaf2.size.y * (0.32 if short else (0.25 if Endless.reward_text(rw).length() < 105 else 0.205)), leaf2.size.x - 4, leaf2.size.y * (0.46 if short else 0.48)), 22 if two else 26, UiStyle.font_rm, INK)
	var laid: Array = []
	var m: Array = T["vow_%d" % i].face2[54]                    # beside the words, half way down
	var at := c.far.see(Vector3(m[0], m[1], m[2])) + Vector2(-56, 12)
	if String(rw.kind) == "legend":
		var b := WrittenOn.thing("tome", tint)
		b.position = at + Vector2(0, 8)
		b.scale = Vector2(0.62, 0.62)
		c.shadows.add_child(b)
	for q in things_of(rw):
		if q[0] != "":
			var t := c.put(q[0], at + Vector2(q[1], q[2]), false, q[3])
			var room := Vector2(100, 92) if not two else Vector2(74, 58)         # whatever it is, it stays in its own place: beside the words, on the sheet
			var fit := minf(1.0, minf(room.x / (t.box.size.x * float(q[3])), room.y / (t.box.size.y * float(q[3]))))
			var off := t.box.get_center() * float(q[3]) * fit                      # and in the middle of it, wherever its own point is
			c.take(t)
			t = c.put(q[0], at + Vector2(q[1], q[2]) - off + Vector2(0, 0 if two else 4), false, float(q[3]) * fit)
			t.tint = tint
			laid.append(t)
	# pressed: it is the one they mean to swear
	var mid := box.get_center().x                                # beside its neighbours, never over them
	if i == 1:
		box = Rect2(mid - 170.0, box.position.y, 340.0, box.size.y)
	elif i == 0:
		box.size.x = 800.0 - 176.0 - box.position.x
	else:
		box = Rect2(976.0, box.position.y, box.end.x - 976.0, box.size.y)
	var tip := "%s\n%s\n%s\n\nIn return: %s\n%s" % [v.name, EndlessUi.WEIGHTS[int(Endless.WEIGHT[String(o.vow)])], Endless.vow_text(String(o.vow)), Endless.reward_name(rw), Endless.reward_text(rw).replace("  ", "\n")]
	var b := ui._btn(String(v.name), box.position, box.size, func(): _sel = i; Sfx.play("ui.press"); ui.show_map(), hits, tip)
	CampView._clear(b)
	b.mouse_entered.connect(func():
		if not lit:
			glow.create_tween().tween_property(glow, "modulate:a", 0.20, 0.12)
		for t in laid:
			t.raise(true))
	b.mouse_exited.connect(func():
		if not lit:
			glow.create_tween().tween_property(glow, "modulate:a", 0.0, 0.2)
		for t in laid:
			t.raise(false))

## What the vow is sworn for, as it stands at the head of the slip.
static func _for(rw: Dictionary) -> String:
	var n := Endless.reward_name(rw)
	match String(rw.kind):
		"relic": return n
		"raise": return n
		"hone": return "to strike and to hone"
		"mend": return "to be made whole"
	return "for " + n.substr(0, 1).to_lower() + n.substr(1)

## Words in the middle of their place, over as many lines as they need, as large as it allows.
static func _line(on: Control, t: String, r: Rect2, most: int, font: Font, col: Color) -> void:
	for i in range(t.length() - 1, 0, -1):                       # a number stays with what it counts
		if t[i] == " " and t[i - 1].is_valid_int():
			t[i] = "\u00a0"
	var l := PathPage._hand(on, t, r, most, col, font)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER

## Names and ampoules under those who sit there. The fallen are named on the board.
static func _under_them(ui: RunUI, c: CampScene, hs: Array) -> void:
	for i in hs.size():
		var h: Dictionary = hs[i]
		var said := String(h.name).get_slice(" ", 0)
		var w := minf(146.0, UiStyle.font_sc.get_string_size(said, HORIZONTAL_ALIGNMENT_LEFT, -1, 24).x + 4.0)
		var all := w + 172.0
		var x := clampf(c.middle_of(i) - all * 0.5, 10.0, 1590.0 - all)
		if absf(x + all * 0.5 - 800.0) < all * 0.5 + 118.0:
			x = 682.0 - all if c.place_of(i).x < 800.0 else 918.0
		var g := Sprite2D.new()
		g.texture = load("res://assets/art/ui/shop/light.png")
		g.position = Vector2(x + all * 0.5, 472)
		g.scale = Vector2(all * 1.7, 112) / g.texture.get_size()
		g.modulate = Color(0.02, 0.018, 0.022, 0.80)
		ui.screen.add_child(g)
		c.say(said, Vector2(x + w, 447), 24, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_RIGHT, ui.screen, w).clip_text = true
		c.ampoules(h, Vector2(x + w + 8.0, 444), ui.screen)
