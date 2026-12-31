class_name EndlessUi
extends RefCounted
## The endless descent's own pages, laid on the run's sheets (scripts/run_ui.gd): its column on the Prepare screen, the
## mark between two worlds, and its lines at the homecoming. Rules: scripts/endless.gd. The first two are now places of their
## own (SettingOutPages.endless, WaystonePage); the sheets here are what is shown if a picture of those is missing.

const WEIGHTS := {1: "A light vow", 2: "A hard vow", 3: "A grievous vow"}

static func _count(n: int, one: String) -> String:
	return "%d %s%s" % [n, one, "" if n == 1 else "s"]

## "world 3 · 26 rooms behind", for the map's header and the pack.
static func where() -> String:
	var e := Endless.d()
	return "world %d of the endless descent" % int(e.world) + ("" if int(e.rooms) == 0 else ", %s behind" % _count(int(e.rooms), "room"))

# ------------------------------------------------------------------ setting out
## The Prepare screen's left column. Returns the writ for its right one: [head, words, facts].
static func prepare(ui: RunUI, x: float, y: float, w: float) -> Array:
	var facts := [
		["Worlds", "World after world, in shuffled order. Each is %d layers long, and a ruler waits at its end." % Endless.LAYERS],
		["Waystones", "Every ruler slain opens one: a save point. The company rests, and all it holds is banked."],
		["Go home", "From any waystone the company may climb home with everything."],
		["Or go on", "Swear one of three vows, take the reward beside it, and enter the next world. Vows last to the end of the run."],
		["A fall", "Costs what was found since the last waystone. The fallen come home Shattered. All Ostia is still paid."]]
	for f in facts:
		ui._lbl(f[0], Vector2(x, y), Vector2(104, 26), 18, UiStyle.font_sc, UiStyle.RED_D)
		var l := ui._lbl(f[1], Vector2(x + 112, y + 1), Vector2(w - 112, 24), 17, UiStyle.font_rm, UiStyle.INK)
		y += maxf(28.0, l.get_line_count() * l.get_line_height()) + 14.0
	y += 8.0
	ui._section("The furthest yet", Vector2(x, y), w)
	var b := Endless.best()
	var far := "No company has walked it."
	if int(b.get("rooms", 0)) > 0 or int(b.get("worlds", 0)) > 0:
		far = "%s and %s cleared, over %s." % [_count(int(b.worlds), "world"), _count(int(b.rooms), "room"), _count(maxi(1, int(b.get("runs", 0))), "descent")]
	ui._lbl(far, Vector2(x, y + 42), Vector2(w, 26), 18, UiStyle.font_it, UiStyle.INK)
	return ["What it pays", "Every room cleared raises the whole descent's Ostia by %d%%, and every world by %d%%." % [int(round(Endless.ROOM_OSTIA * 100)), int(round(Endless.WORLD_OSTIA * 100))],
		"The foes begin at a strength that suits the company's level, and grow fiercer with each world. No Tooth is won and no door opens: the story waits at the doors."]

# ------------------------------------------------------------------ the mark
static func mark(ui: RunUI) -> void:
	Telemetry.where("descent: endless mark")
	Endless.reach_mark()
	if WaystonePage.on():
		WaystonePage.open(ui)
		return
	var r := Run.r                       # the sheet it was before its place was drawn
	var e := Endless.d()
	var n := int(e.cleared)
	ui._writ("World %d Cleared" % n, "A waystone stands past %s. The company rests, and all it holds is banked." % Run.world_name().replace("The ", "the "))
	var L: float = RunUI.SHEET_L
	var R: float = RunUI.SHEET_R
	# the company as it stands, rested, and what going home would pay
	var hs: Array = r.heroes
	var hw := 176.0
	for i in hs.size():
		var h: Dictionary = hs[i]
		var hx: float = L + i * hw
		ui._oval(h, Vector2(hx, 184), 72, false)
		ui._lbl(String(h.name).get_slice(" ", 0), Vector2(hx + 80, 192), Vector2(hw - 84, 26), 19, UiStyle.font_sc, UiStyle.INK).clip_text = true
		var sl := ui._lbl("fallen" if h.get("dead", false) else "HP %d of %d\nstress %d" % [int(h.hp), Run.max_hp(h), int(h.stress)], Vector2(hx + 80, 217), Vector2(hw - 80, 48), 16, UiStyle.font_it,
			UiStyle.RED_D if h.get("dead", false) else UiStyle.BROWN)
		sl.add_theme_constant_override("line_spacing", -2)
	var tx := R - 560.0
	var tally := ui._lbl("%s and %s cleared" % [_count(n, "world"), _count(int(e.rooms), "room")], Vector2(tx, 190), Vector2(560, 28), 21, UiStyle.font_sc, UiStyle.INK)
	tally.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	var sworn := Endless.sworn().map(func(o): return String(Endless.vow(o[0]).name) + ("" if o[1] == 1 else " \u00d7%d" % o[1]))
	var vl := ui._lbl("No vows sworn yet." if sworn.is_empty() else "Sworn: " + ", ".join(sworn) + ".", Vector2(tx, 220), Vector2(560, 48), 16, UiStyle.font_it, UiStyle.BROWN)
	vl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	ui._rule(Vector2(L, 286), R - L, 1)
	# the way on: three vows, each with what is given for it
	var next := String(e.road[0])
	var wd: Dictionary = Data.WORLDS[next]
	var hd := ui._lbl("Swear one vow and go on", Vector2(L, 296), Vector2(R - L, 32), 25, UiStyle.font_sc, UiStyle.INK)
	hd.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var nx := ui._lbl("Next: %s, of %s and %s. %d layers. The foes there are fiercer." % [String(wd.name), String(wd.pair[0]), String(wd.pair[1]), Endless.LAYERS], Vector2(L, 328), Vector2(R - L, 24), 17, UiStyle.font_it, UiStyle.BROWN)
	nx.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	const PW := 436.0
	const TOP := 364.0
	const PH := 440.0
	for i in e.offer.size():
		var o: Dictionary = e.offer[i]
		var px: float = L + i * (PW + 26.0)
		var cx: float = px + 24.0
		var cw := PW - 48.0
		var v := Endless.vow(String(o.vow))
		ui._panel(Vector2(px, TOP), Vector2(PW, PH))
		ui._tex("res://assets/art/ui/seal_door.png", Vector2(px + PW - 74, TOP + 14), Vector2(54, 54))
		ui._lbl(WEIGHTS[int(Endless.WEIGHT[String(o.vow)])], Vector2(cx, TOP + 14), Vector2(cw - 60, 24), 16, UiStyle.font_it, UiStyle.BROWN)
		ui._lbl(String(v.name) + ("" if int(o.again) == 0 else ", again"), Vector2(cx, TOP + 36), Vector2(cw - 56, 34), 25, UiStyle.font_sc, UiStyle.RED_D)
		ui._lbl(Endless.vow_text(String(o.vow)), Vector2(cx, TOP + 78), Vector2(cw, 52), 19, UiStyle.font_rm, UiStyle.INK)
		ui._rule(Vector2(cx, TOP + 142), cw, 1)
		ui._lbl("In return", Vector2(cx, TOP + 152), Vector2(cw, 22), 16, UiStyle.font_it, UiStyle.BROWN)
		var rw: Dictionary = o.reward
		var pics: Array = rw.get("relics", []) if rw.has("relics") else [_pic(String(rw.kind))]
		if rw.has("relics"):
			# each relic with its own picture and words
			var ry := TOP + 180.0
			for id in pics:
				ui.screen.add_child(UiStyle.icon_rect(String(id), Vector2(cx, ry), 64))
				ui._lbl(String(Run.C.relics[id].name), Vector2(cx + 78, ry - 2), Vector2(cw - 78, 26), 20 if pics.size() == 1 else 18, UiStyle.font_sc, UiStyle.INK)
				ui._lbl(String(Run.C.relics[id].text), Vector2(cx + 78, ry + 24), Vector2(cw - 78, 62), 16, UiStyle.font_rm, UiStyle.INK)
				ry += 94.0
		else:
			ui.screen.add_child(UiStyle.icon_rect(String(pics[0]), Vector2(cx, TOP + 184), 78))
			ui._lbl(Endless.reward_name(rw), Vector2(cx + 94, TOP + 184), Vector2(cw - 94, 30), 22, UiStyle.font_sc, UiStyle.INK)
			ui._lbl(Endless.reward_text(rw), Vector2(cx + 94, TOP + 216), Vector2(cw - 94, 90), 18, UiStyle.font_rm, UiStyle.INK)
		var k: int = i
		ui._go("Swear it and go on", Vector2(px + 58, TOP + PH - 64), Vector2(PW - 116, 54), func():
			var err := Endless.go_on(k)
			if err != "":
				ui._toast(err)
				return
			WorldMap.forget()
			WorldMap.warm(String(Run.r.world))
			UiFeel.seal(104.0, Vector2(-1, -1), 0.06)
			Sfx.play("door.open")
			ui.show_map())
	# the way home, at the foot with what it pays
	ui._btn("Go home", Vector2(L, RunUI.FOOT_Y + 4), Vector2(200, 58), ui.show_end, null, "End here. The company climbs home with everything it holds, and nobody is Shattered for it.")
	ui._lbl("Going home now pays %d Ostia: %s for the rooms and worlds behind%s. Nothing banked can be lost by going on." % [Endless.worth_now(), "+%d%%" % int(round((Endless.raise(int(e.rooms), n) - 1.0) * 100)),
		"" if r.asc.is_empty() else ", +%d%% for vows" % int(round((Run.vow_mult("ostia") - 1.0) * 100))], Vector2(L + 224, RunUI.FOOT_Y + 20), Vector2(R - L - 224, 26), 18, UiStyle.font_it, UiStyle.INK)

static func _pic(kind: String) -> String:
	return String({"purse": "gold", "larder": "food", "whet": "sharp", "gear": "w_notched_rapier", "hone": "cull", "legend": "studied", "mend": "medicine", "raise": "s_regen"}.get(kind, "gold"))

# ------------------------------------------------------------------ the end
static func end_title(won: bool, turned: bool) -> String:
	return "The Company Climbs Home" if won else ("The Company Turns Back" if turned else "The Road Goes On")

static func end_sub() -> String:
	var q: Dictionary = Endless.d().get("result", {})
	return "The Endless Descent  \u00b7  %s and %s cleared%s" % [_count(int(q.get("worlds", 0)), "world"), _count(int(q.get("rooms", 0)), "room"), "  \u00b7  the furthest yet" if bool(q.get("record", false)) else ""]

static func end_lines() -> Array:
	var q: Dictionary = Endless.d().get("result", {})
	var out := ["%d ostia earned below, raised %d%% for %s and %s%s." % [int(q.base), int(round((float(q.raise) - 1.0) * 100)), _count(int(q.rooms), "room"), _count(int(q.worlds), "world"),
		"" if float(q.vows) <= 1.0 else ", then %d%% for vows" % int(round((float(q.vows) - 1.0) * 100))]]
	if not bool(q.home):
		out.append("[color=#9c3d2b]What was found since the last waystone stays below.[/color]" if int(q.worlds) > 0 else "[color=#9c3d2b]No waystone was reached: nothing found below comes home.[/color]")
	return out
