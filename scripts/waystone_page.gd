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
		"purse": return []                         # the full purse of stop_things.py
		"larder": return [["food_3", 0.0, 6.0, 0.56]]
		"whet": return [["whetstone", 0.0, 4.0, 0.72]]
		"gear": return [["a_hauberk", 14.0, -8.0, 0.80], ["w_notched_rapier", -4.0, 18.0, 0.74]]
		"hone": return [["whetstone", 0.0, 14.0, 0.54], ["cull", -4.0, -14.0, 0.54]]
		"mend": return [["medicine_3", 0.0, 6.0, 0.54]]
		"raise": return [["rl_hour_candle", 0.0, 6.0, 1.25]]
		"relic": return [[String(rw.relics[0]), 0.0, 6.0, 1.45]]
		"relics": return [[String(rw.relics[0]), -24.0, -16.0, 1.15], [String(rw.relics[1]) if rw.relics.size() > 1 else "", 18.0, 20.0, 1.15]]
	return []

static func open(ui: RunUI) -> void:
	var r := Run.r
	var e := Endless.d()
	var n := int(e.cleared)
	var id := "%d:%d" % [int(r.seed), n]
	if _of != id:
		_of = id
		_sel = -1
	ui._next_place = "waystone:" + id
	var next := String(e.road[0])
	var wd: Dictionary = Data.WORLDS[next]
	var gone: Array = r.heroes.filter(func(h): return h.get("dead", false)).map(func(h): return String(h.name).get_slice(" ", 0))
	var sworn := Endless.sworn().map(func(o): return "%s%s: %s" % [String(Endless.vow(o[0]).name), "" if o[1] == 1 else " \u00d7%d" % o[1], Endless.vow_text(o[0])])
	# the same place as the shrine's and the strongbox's: a room of this world, the stone in the middle, the company to both sides of it
	var S := StopPage._place(ui, "waystone", "The %s Waystone" % NTH[n - 1] if n <= NTH.size() else "Waystone %d" % n, "next: %s" % String(wd.name),
		"All the company holds is banked here, and nothing banked can be lost by going on.\n\nNext: %s, of %s and %s. %d layers. The foes there are fiercer." % [String(wd.name), String(wd.pair[0]), String(wd.pair[1]), Endless.LAYERS],
		[] if gone.is_empty() else [["%s %s fallen" % [" and ".join(gone), "has" if gone.size() == 1 else "have"], 23, Color("ff9c84"), true]])
	var c: CampScene = S.c
	StopPage._stand(S, "waystone")
	_note(S.hits, WrittenOn.box("waystone", Vector2(WrittenOn.things().waystone.at[0], WrittenOn.things().waystone.at[1])).grow(-10.0), "%s and %s behind the company.\n\n%s" % [SettingOutPages.plural(n, "world"), SettingOutPages.plural(int(e.rooms), "room"), "No vows sworn yet." if sworn.is_empty() else "Sworn so far\n" + "\n".join(sworn)])
	var words: Control = S.words
	var hits: Control = S.hits
	var nets: Array = S.nets
	# --- three vows, each with what is given for it before it
	for i in mini(3, e.offer.size()):
		_vow(ui, c, words, hits, nets, i, e.offer[i])
	# --- on, or home
	var k := _sel
	var go := ui._btn("Swear it and go on" if k >= 0 else "Choose a vow", Vector2.ZERO, Vector2(344, 60), func():
		var err := Endless.go_on(k)
		if err != "":
			ui._toast(err)
			return
		_sel = -1
		WorldMap.forget()
		WorldMap.warm(String(Run.r.world))
		UiFeel.seal(104.0, Vector2(-1, -1), 0.06)
		Sfx.play("door.open")
		ui.show_map(), hits)
	go.disabled = go.disabled or k < 0
	go.set_meta("key_first", true)
	WrittenOn.ribbon(go, Vector2(1368, 916), c.shadows, words, nets, c.far, 0.80, 30.0)
	var up := int(round((Endless.raise(int(e.rooms), n) - 1.0) * 100))
	var home := ui._btn("Climb home with %d Ostia" % Endless.worth_now(), Vector2(40, 936), Vector2(420, 42), ui.show_end, null,
		"End here. The company climbs home with everything it holds, and nobody is Shattered for it.\n\n+%d%% Ostia for the rooms and worlds behind%s." % [up, "" if r.asc.is_empty() else ", +%d%% for vows" % int(round((Run.vow_mult("ostia") - 1.0) * 100))])
	home.add_theme_font_size_override("font_size", 27)
	Ink.link(home, true, true)
	home.size.x = home.get_combined_minimum_size().x + 16
	StopPage._ink(S)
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
	_line(f, nm, Rect2(0, 0, w, h * 0.31), mini(37, int(37.0 * (w - 22.0) / maxf(1.0, UiStyle.font_sc.get_string_size(nm, HORIZONTAL_ALIGNMENT_LEFT, -1, 39).x))), UiStyle.font_sc, REDINK)
	_line(f, String(EndlessUi.WEIGHTS[int(Endless.WEIGHT[String(o.vow)])]).to_lower().trim_suffix("."), Rect2(0, h * 0.295, w, h * 0.19), 25, UiStyle.font_it, Color("4a2a1c"))      # the wax says the same: the darker, the graver
	_line(f, Endless.vow_text(String(o.vow)), Rect2(4, h * 0.505, w - 8, h * 0.495), 26, UiStyle.font_rm, INK)
	# and under the penwork what is given for it, which lies there on the paper
	var leaf2 := WrittenOn.leaf(nets, WrittenOn.net(T["vow_%d" % i].face2, c.far), 1.12)
	var f2 := WrittenOn.frame(words, leaf2)
	var two: bool = String(rw.kind) == "relics"
	var said := "\n".join(rw.relics.map(func(q): return String(Run.C.relics[q].name))) if two else Endless.reward_text(rw)
	if said.length() >= 130:                                            # what stands in brackets is on the note
		said = RegEx.create_from_string(" \\([^)]*\\)").sub(said, "", true)
	_line(f2, _for(rw), Rect2(0, 0, leaf2.size.x, leaf2.size.y * 0.25), mini(31, int(31.0 * (leaf2.size.x - 20.0) / maxf(1.0, UiStyle.font_sc.get_string_size(_for(rw), HORIZONTAL_ALIGNMENT_LEFT, -1, 31).x))), UiStyle.font_sc, REDINK)
	_line(f2, said, Rect2(2, leaf2.size.y * 0.25, leaf2.size.x - 8, leaf2.size.y * 0.66), 24, UiStyle.font_rm, INK)
	var laid: Array = []
	var m: Array = T["vow_%d" % i].face2[36]                    # beside the words, above the seal
	var at := c.far.see(Vector3(m[0], m[1], m[2])) + Vector2(-54, -16)
	if String(rw.kind) == "legend":
		var b := WrittenOn.thing("tome", tint)
		b.position = at + Vector2(0, 8)
		b.scale = Vector2(0.62, 0.62)
		c.shadows.add_child(b)
	if String(rw.kind) == "purse":
		var b := WrittenOn.thing("purse", tint)
		b.position = at + Vector2(0, 26)
		b.scale = Vector2(0.64, 0.64)
		c.shadows.add_child(b)
	for q in things_of(rw):
		if q[0] != "":
			var t := c.put(q[0], at + Vector2(q[1], q[2]), false, q[3])
			var room := Vector2(100, 76) if not two else Vector2(70, 50)         # whatever it is, it stays in its own place: beside the words, on the sheet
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
