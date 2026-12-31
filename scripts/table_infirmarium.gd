class_name TableInfirmarium
extends TableView
## Sister Wenna's treatment table. At your left her patients, the worst off first: what each had on them when they were carried in, and a slip with
## their name; what the chosen one carries is laid on their sheet. In the middle the sheet of the one that is
## chosen, the Wound Man on it with every hurt washed red and its name in the margin; before it, on boiled linen, her three remedies. What is paid lies in
## her old mortar. Everything the panel did (ShopPanel._build_infirmarium, _anatomy) is done here.

const KINDS := ["shaken", "broken_ribs", "festering", "broken_arm", "torn_tendon"]      # as their slips lie down the margin
const HURT := Color(0.52, 0.06, 0.03)

var washes := {}             # hurt -> the red over it: it brightens while its slip is under the pointer

static var last := -1        # whose sheet lay here last: it still lies there when the player is back in the room

## Whose sheet lies there: the one laid out last while anything ails them, else the worst off. The room and the table must agree, or it changes as one leans in.
static func whose() -> int:
	if Run.meta.roster.is_empty():
		return -1
	var h := Abbey.hero(last)
	return last if not h.is_empty() and need(h) > 0 else int(sick()[0].id)

func _ready() -> void:
	if focus < 0:
		focus = whose()
	super._ready()

static func sick() -> Array:
	var l: Array = Run.meta.roster.duplicate()
	l.sort_custom(func(a, b): return need(a) > need(b))
	return l

static func need(h: Dictionary) -> int:
	return int(h.stress) + 50 * h.injuries.size() + 40 * Run.dread_count(h.deck) + (200 if not Abbey.can_descend(h) else 0)

static func goods(k: TableSet, v := {}) -> Array:
	var J := k.J
	var B: Dictionary = J.board
	var out := []
	var l := sick()
	var rows := int(B.rows)
	var q0: int = clampi(int(v.get("page", 0)), 0, maxi(0, (l.size() - 1) / rows)) * rows
	var pick := int(v.get("hero", whose()))
	for i in range(q0, mini(l.size(), q0 + rows)):
		var on := int(l[i].id) == pick
		var y: float = B.y + (i - q0) * B.row
		var at := Vector2(B.x - 1.2 * (i - q0), y)
		out.append({"key": "patient:%d" % int(l[i].id), "place": "ward", "id": ("ward_on_%d" if on else "ward_%d") % (int(l[i].id) % 4), "at": at,
			"rect": Rect2(B.own - 34.0, y - B.row / 2.0, B.x + 132.0 - B.own + 34.0, B.row), "hero": int(l[i].id)})
		if not on:
			out.append({"key": "own:%d" % int(l[i].id), "place": "own", "id": own_of(l[i]), "at": Vector2(B.own - 1.2 * (i - q0), y + (15.0 if l[i].key in ["vessel", "alchemist"] else 0.0))})      # what stands is placed by its foot
	for h in l:
		if int(h.id) == pick:
			var t := Vector2(J.theirs[0], J.theirs[1])
			out.append({"key": "own:%d" % pick, "place": "theirs", "id": own_of(h), "at": t, "rect": Rect2(t - Vector2(86, 80), Vector2(172, 160)), "theirs": pick})
	return out

## What their calling carries (tools/art/items3d/hands.py): the same thing lies before their cards in a fight.
static func own_of(h: Dictionary) -> String:
	return "hand_" + HandThing.thing_of(h)

func _view() -> Dictionary:
	if Abbey.hero(sel_hero).is_empty() and not Run.meta.roster.is_empty():
		sel_hero = whose()
	last = sel_hero
	page = clampi(page, 0, maxi(0, (Run.meta.roster.size() - 1) / int(kit.J.board.rows)))
	return {"page": page, "hero": sel_hero}

func _marks_of(h: Dictionary) -> String:
	var m := ["stress %d" % int(h.stress)]
	if not h.injuries.is_empty():
		m.append("%d injur%s" % [h.injuries.size(), "y" if h.injuries.size() == 1 else "ies"])
	var dr := Run.dread_count(h.deck)
	if dr > 0:
		m.append("%d Dread" % dr)
	if not Abbey.can_descend(h):
		m.append("Shattered")
	return " · ".join(m)

static func _first_up(t: String) -> String:
	return t.left(1).to_upper() + t.substr(1)

## Where a hurt is written: its own place in the margin, beside the part of the body; one the sheet does not know takes a place that is free.
func _slots(h: Dictionary) -> Dictionary:
	var o := {}
	for n in h.injuries:
		if KINDS.has(n):
			o[n] = KINDS.find(n)
	for n in h.injuries:
		if not o.has(n):
			for i in KINDS.size():
				if not o.values().has(i):
					o[n] = i
					break
	return o

func goods_now() -> Array:
	var J := kit.J
	var out := goods(kit, _view())
	var ostia := int(Run.meta.ostia)
	for w in out:
		if w.has("theirs"):
			w.tip = "What %s had on them when they were carried in. Wenna keeps it by their sheet." % Abbey.hero(w.theirs).name
		if not w.has("hero"):
			continue
		var h := Abbey.hero(w.hero)
		var id: int = w.hero
		w.tip = "%s\n%s\n%s.\n%s" % [h.name, _hero_line(h), _first_up(_marks_of(h)), "Their sheet lies before you." if id == sel_hero else "Click and Wenna lays their sheet before you."]
		w.cb = func():
			sel_hero = id
			act("")
	var h := Abbey.hero(sel_hero)
	var I: Dictionary = Abbey.A.infirmarium
	if not h.is_empty():
		var tp := int(I.treat.price)
		var hid := int(h.id)
		var sl := _slots(h)
		for n in sl:
			var s: Dictionary = J.slots[KINDS[sl[n]]]
			var r := Rect2(s.tag[0], s.tag[1] + 1, s.tag[2], s.tag[3] - 2)
			var nn: String = n
			out.append({"key": "treat:" + n, "place": "things", "id": "treat_%d" % sl[n], "rect": Rect2(J.sheet.mend_x - 6, s.y - 4, r.end.x - J.sheet.mend_x + 12, 80), "tag": r, "name": "", "price": tp, "fs": 19,
				"off": ostia < tp, "tip": "%s\n%s\nClick and Wenna sets and stitches it, for %d ostia." % [Run.C.injuries[n].name, Run.C.injuries[n].text, tp], "cb": func(): act(Abbey.treat(Abbey.hero(hid), nn))})
	for k in ["ease", "dread", "mend"]:
		var s: Dictionary = I[k]
		var at: Array = J.services[k].at
		var tg: Array = J.services[k].tag
		var can := not h.is_empty()
		var why := ""
		if can:
			match k:
				"ease":
					can = int(h.stress) > 0
					why = "%s carries no stress." % h.name
				"dread":
					can = Run.dread_count(h.deck) > 0
					why = "There is no Dread in %s's deck." % h.name
				"mend":
					can = not Abbey.can_descend(h)
					why = "%s is fit to descend." % h.name
		var key: String = k
		var hid: int = -1 if h.is_empty() else int(h.id)
		# the hero is looked up when it is pressed, never through a dictionary kept from before: a save read anew in between left the old copy behind
		out.append({"key": "remedy:" + k, "place": "things", "id": k, "rect": Rect2(at[0] - 140, at[1] - 66, 280, tg[1] + tg[3] - at[1] + 72), "tag": Rect2(tg[0], tg[1] + 2, tg[2], tg[3] - 4), "name": s.name, "price": int(s.price), "fs": 20,
			"off": not can or ostia < int(s.price), "tip": "%s\n%s" % [s.text, ("Click to do it for %s: %d ostia." % [h.name, int(s.price)]) if can else why], "cb": func(): act(_infirm(key, Abbey.hero(hid)))})
	out.append({"key": "dish", "place": "things", "id": _heap(purse_shown if purse_shown >= 0 else ostia), "rect": Rect2(J.dish[0] - 76, J.dish[1] - 66, 152, 126), "tip": "Your ostia: %d. Lead wafers of the order, the abbey's coin." % ostia})
	out.append({"key": "till", "place": "things", "id": _till(), "rect": Rect2(J.till[0] - 60, J.till[1] - 62, 120, 90), "tip": "Wenna's old mortar. Too stained to pound in, good enough for ostia."})
	return out

## A slip that is pressed stays up under the pointer: the words written on it anew go up to it.
func _dress(p: TablePiece, w: Dictionary) -> void:
	super._dress(p, w)
	if p.lift > 0.0:
		p.pose(u)

## A patient's slip bears their name, and what ails them in Wenna's signs: her measure of the stress, a stitched gash for every injury, a black drop for
## every Dread; the signs go up with it. The words for them are in the tip.
func _aim(b: Button, w: Dictionary) -> void:
	super._aim(b, w)
	if not w.has("hero"):
		return
	var h := Abbey.hero(w.hero)
	var B: Dictionary = kit.J.board
	var o: Vector2 = Vector2(w.at.x + B.slip + 40, w.at.y - 25) - b.position
	var wd: float = B.w - 52.0
	if not Abbey.can_descend(h):
		var t := UiStyle.font_it.get_string_size("Shattered", HORIZONTAL_ALIGNMENT_LEFT, -1, 16).x + 2.0
		var sl := _lbl("Shattered", o + Vector2(wd - t, 4), Vector2(t, 22), 16, UiStyle.font_it, RUBRIC, HORIZONTAL_ALIGNMENT_RIGHT, b)
		sl.set_meta("rubric", true)
		wd -= t + 6.0
	var fs := 20
	while fs > 15 and UiStyle.font_sc.get_string_size(h.name, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > wd:
		fs -= 1
	_lbl(h.name, o + Vector2(0, 1), Vector2(wd, 25), fs, UiStyle.font_sc, TAG_INK, HORIZONTAL_ALIGNMENT_LEFT, b).clip_text = true
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.position = o + Vector2(0, 25)
	c.size = Vector2(B.w - 52.0, 20)
	var st := int(h.stress)
	var hurts: int = h.injuries.size()
	var dr := Run.dread_count(h.deck)
	c.draw.connect(func(): _signs(c, st, hurts, dr))
	b.add_child(c)

static func _signs(c: Control, st: int, hurts: int, dr: int) -> void:
	var ink := Color("3a2010")
	var red := Color(0.58, 0.07, 0.04)
	var f := UiStyle.font_sc
	var bar := 62.0
	c.draw_rect(Rect2(0, 5, bar, 12), Color(1, 0.95, 0.8, 0.28))
	c.draw_rect(Rect2(0, 5, bar * clampf(st / 200.0, 0.0, 1.0), 12), Color(red, 0.85 if st >= 100 else 0.6))
	c.draw_polyline(PackedVector2Array([Vector2(0, 3), Vector2(0, 17), Vector2(bar, 17), Vector2(bar, 3)]), ink, 1.6, true)
	c.draw_line(Vector2(bar / 2.0, 17), Vector2(bar / 2.0, 9), ink, 1.4, true)
	c.draw_string(f, Vector2(bar + 5, 18), str(st), HORIZONTAL_ALIGNMENT_LEFT, -1, 20, red if st >= 100 else ink)
	var x := bar + 44.0
	var step := 17.0 if hurts < 4 else 12.0
	for i in hurts:                    # a gash drawn together with three stitches
		c.draw_line(Vector2(x, 19), Vector2(x + 11, 3), red, 3.2, true)
		for q in 3:
			var m := Vector2(x, 19).lerp(Vector2(x + 11, 3), 0.2 + 0.3 * q)
			c.draw_line(m + Vector2(-4.4, -3.0), m + Vector2(4.4, 3.0), ink, 1.6, true)
		x += step
	if dr > 0:
		x += 5.0
		var shown := mini(dr, 2 if hurts < 3 else 1)
		for i in shown:
			var p := PackedVector2Array()
			for v in [[4, 1], [7.4, 8], [8, 11.5], [6.4, 14.6], [4, 15.6], [1.6, 14.6], [0, 11.5], [0.6, 8]]:
				p.append(Vector2(x + v[0] * 1.25, v[1] * 1.25))
			c.draw_colored_polygon(p, Color("0c070c"))
			x += 13.0
		if dr > shown:
			c.draw_string(f, Vector2(x, 18), str(dr), HORIZONTAL_ALIGNMENT_LEFT, -1, 18, ink)

func _over(b: Button, on: bool) -> void:
	super._over(b, on)
	for l in b.find_children("*", "Label", true, false) if b != null else []:
		if l.has_meta("rubric"):
			l.add_theme_color_override("font_color", RUBRIC)
	if b != null and b.has_meta("piece") and is_instance_valid(b.get_meta("piece")):
		var k := String((b.get_meta("piece") as TablePiece).key)
		if k.begins_with("treat:"):
			_burn(k.get_slice(":", 1), on)
		elif k.begins_with("patient:"):          # their own thing comes up with their slip
			for p in pieces:
				if p.key == "own:" + k.get_slice(":", 1) and p.place == "own":
					p.raise(on and going == 0)

func _burn(n: String, on: bool) -> void:
	if washes.has(n) and is_instance_valid(washes[n]):
		(washes[n] as CanvasItem).self_modulate = Color(1.6, 1.25, 1.2) if on else Color.WHITE

func _write() -> void:
	var J := kit.J
	var B: Dictionary = J.board
	var n: int = Run.meta.roster.size()
	var pages := maxi(1, ceili(n / float(B.rows)))
	_pager(B.head, "Patients", pages, page, func(d): page += d; refresh())
	if n == 0:
		_shadow(_lbl("Nobody lies here.", Vector2(B.head[0], B.y + 20), Vector2(B.head[2], 40), 19, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER, words))
	_daybook()
	washes = {}
	var h := Abbey.hero(sel_hero)
	for k in ["ease", "dread", "mend"]:
		var t: Array = J.services[k].text
		var l := _lbl(Abbey.A.infirmarium[k].text, Vector2(t[0], t[1]), Vector2(t[2], t[3]), 17, UiStyle.font_it, TAG_INK, HORIZONTAL_ALIGNMENT_CENTER, words)      # on pale linen: ink
		l.add_theme_constant_override("line_spacing", -3)
	if h.is_empty():
		return
	var S: Dictionary = J.sheet
	var fs := 30
	while fs > 18 and _bl(h.name).get_string_size(h.name, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > S.name[2]:
		fs -= 1
	_lbl(h.name, Vector2(S.name[0], S.name[1]), Vector2(S.name[2], S.name[3]), fs, _bl(h.name), RUBRIC, HORIZONTAL_ALIGNMENT_LEFT, words)
	var line := _hero_line(h)
	fs = 16
	while fs > 12 and UiStyle.font_it.get_string_size(line, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > S.line[2]:
		fs -= 1
	_lbl(line, Vector2(S.line[0], S.line[1]), Vector2(S.line[2], S.line[3]), fs, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_LEFT, words)
	_lbl("Stress  %d / 200" % int(h.stress), Vector2(S.stress[0], S.stress[1]), Vector2(S.stress[2], S.stress[3]), 18, UiStyle.font_sc, INK, HORIZONTAL_ALIGNMENT_LEFT, words)
	marks.add_child(_rule(Rect2(S.bar[0], S.bar[1], S.bar[2], S.bar[3]), clampf(int(h.stress) / 200.0, 0.0, 1.0)))
	var dr := Run.dread_count(h.deck)
	_lbl("Dread and afflictions in the deck: %d" % dr, Vector2(S.dread[0], S.dread[1]), Vector2(S.dread[2], S.dread[3]), 17, UiStyle.font_sc, RUBRIC if dr > 0 else INK, HORIZONTAL_ALIGNMENT_LEFT, words)
	_lbl(("Shattered. %d descent%s of rest, or mending." % [int(h.shattered), "" if int(h.shattered) == 1 else "s"]) if not Abbey.can_descend(h) else "Fit to descend.", Vector2(S.fit[0], S.fit[1]), Vector2(S.fit[2], S.fit[3]), 17, UiStyle.font_sc,
		RUBRIC if not Abbey.can_descend(h) else Color("3a5a2a"), HORIZONTAL_ALIGNMENT_LEFT, words)
	var sl := _slots(h)
	if sl.is_empty():
		_lbl("No injuries.\nThe body is whole, for now.", Vector2(S.mend_x + 10, 300), Vector2(260, 60), 18, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER, words)
	for id in sl:
		var d: Dictionary = Run.C.injuries[id]
		var y: float = J.slots[KINDS[sl[id]]].y
		_lbl(d.name, Vector2(S.mend_x, y), Vector2(S.mend_w, 24), 19, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_LEFT, words)
		var l := _lbl(d.text, Vector2(S.mend_x, y + 23), Vector2(S.mend_w, 48), 16, UiStyle.font_it, INK, HORIZONTAL_ALIGNMENT_LEFT, words)
		l.add_theme_constant_override("line_spacing", -4)
		_hurt(id, y, h)

## The state of the house in her words.
func _daybook() -> void:
	var l: Array = Run.meta.roster
	var hurt := l.filter(func(h): return not h.injuries.is_empty()).size()
	var shat := l.filter(func(h): return not Abbey.can_descend(h)).size()
	var strained := l.filter(func(h): return int(h.stress) >= 100).size()
	var d: Array = kit.J.daybook
	_lbl("Daybook", Vector2(d[0], d[1]), Vector2(d[2], 24), 18, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_LEFT, words)
	_lbl("%s\n%s\n%s" % [("%d nursing wounds." % hurt) if hurt > 0 else "No open wounds.", ("%d in Shattered rest." % shat) if shat > 0 else "None lying broken.",
		("%d near the edge of their nerve." % strained) if strained > 0 else "Nerves holding, for now."], Vector2(d[0], d[1] + 25), Vector2(d[2], d[3] - 24), 18, UiStyle.font_it, TAG_INK, HORIZONTAL_ALIGNMENT_LEFT, words)

## A ruled measure in ink, filled as far as the stress goes.
func _rule(r: Rect2, f: float) -> Node2D:
	var n := Node2D.new()
	n.draw.connect(func():
		var ink := Color("5a3420")
		n.draw_rect(Rect2(r.position + Vector2(0, 2), Vector2(r.size.x * f, r.size.y - 4)), Color(0.55, 0.10, 0.06, 0.62))
		for q in int(r.size.x * f / 4.0):
			var x := r.position.x + q * 4.0
			n.draw_line(Vector2(x, r.end.y - 2), Vector2(x + 5, r.position.y + 2), Color(0.32, 0.05, 0.03, 0.5), 1.0, true)
		n.draw_line(Vector2(r.position.x, r.end.y), Vector2(r.end.x, r.end.y - 0.8), ink, 1.6, true)
		for q in 21:
			var x := r.position.x + r.size.x * q / 20.0
			n.draw_line(Vector2(x, r.end.y), Vector2(x, r.end.y - (r.size.y if q % 10 == 0 else (9.0 if q % 5 == 0 else 5.0))), ink, 1.3, true))
	return n

## A hurt on the Wound Man: the part washed red, breathing; the mark of the hurt; a ring drawn by hand and a line out to its name. The part is pressed as well.
func _hurt(n: String, y: float, h: Dictionary) -> void:
	var J := kit.J
	var reg: Dictionary = J.hurt.get(n, J.hurt.festering)
	var bb := Rect2(Vector2(reg.c[0], reg.c[1]), Vector2.ZERO)
	for sh in reg.s:
		for q in _pts(sh.p):
			bb = bb.expand(q)
	var wash := Node2D.new()
	wash.draw.connect(func():
		for sh in reg.s:
			var p := _pts(sh.p)
			if sh.z:
				wash.draw_colored_polygon(p, Color(0.78, 0.1, 0.05, 0.42))
				p.append(p[0])
				wash.draw_polyline(p, Color(HURT, 0.95), 1.7, true)
			else:
				wash.draw_polyline(p, Color(0.78, 0.1, 0.05, 0.5), 5.0, true)
				wash.draw_polyline(p, Color(HURT, 0.95), 1.6, true))
	marks.add_child(wash)
	wash.add_to_group("aching")
	washes[n] = wash
	var c := Node2D.new()
	var at := Vector2(reg.c[0], reg.c[1])
	c.draw.connect(func(): _mark_of(c, n, at, bb, y))
	marks.add_child(c)
	var tp := int(Abbey.A.infirmarium.treat.price)
	var hid := int(h.id)
	var b := _spot_button()
	b.position = bb.position - Vector2(9, 9)
	b.size = bb.size + Vector2(18, 18)
	b.disabled = int(Run.meta.ostia) < tp
	b.mouse_default_cursor_shape = Control.CURSOR_ARROW if b.disabled else Control.CURSOR_POINTING_HAND
	b.tooltip_text = "%s\n%s\nClick and Wenna sets and stitches it, for %d ostia." % [Run.C.injuries[n].name, Run.C.injuries[n].text, tp]
	b.button_down.connect(func(): _pressed_at(b))
	b.pressed.connect(func(): act(Abbey.treat(Abbey.hero(hid), n)))
	b.mouse_entered.connect(_burn.bind(n, true))
	b.mouse_exited.connect(_burn.bind(n, false))
	words.add_child(b)

func _mark_of(c: Node2D, n: String, at: Vector2, bb: Rect2, y: float) -> void:
	var red := Color(HURT, 0.92)
	var rng := RandomNumberGenerator.new()
	rng.seed = hash(n)
	match n:
		"broken_ribs", "broken_arm":        # the break: a jagged crack across the bone
			var dirn := Vector2(1, -0.35).normalized() if n == "broken_arm" else Vector2(0.3, 1).normalized()
			var nrm := Vector2(-dirn.y, dirn.x)
			var crack := PackedVector2Array()
			for q in 7:
				crack.append(at + dirn * (-13 + q * 4.3) + nrm * (3.2 if q % 2 else -3.2))
			c.draw_polyline(crack, Color(0.16, 0.03, 0.02), 2.8, true)
			c.draw_polyline(crack, red, 1.2, true)
		"festering":                        # the weeping: stipple and a few runs down
			for q in 26:
				c.draw_circle(at + Vector2(rng.randf_range(-7, 7), rng.randf_range(-10, 10)), rng.randf_range(0.8, 1.8), Color(0.28, 0.24, 0.06, 0.85) if q % 3 == 0 else red)
			for q in 3:
				var x0 := at.x - 4 + q * 4
				c.draw_line(Vector2(x0, at.y + 8), Vector2(x0 + rng.randf_range(-1, 1), at.y + 16 + rng.randf() * 8), red, 1.2, true)
		"shaken":                           # the lines of the shaking, out from the skull
			for q in 9:
				var th := -PI + 0.15 + q * (PI - 0.3) / 8.0
				var d := Vector2(cos(th), sin(th))
				c.draw_line(at + d * Vector2(24, 29), at + d * Vector2(33, 38), red, 1.5, true)
		_:                                  # the torn cord: a frayed break
			for q in 5:
				var y0 := at.y - 14 + q * 2.2
				c.draw_line(Vector2(at.x - 9, y0), Vector2(at.x - 3, y0 + rng.randf_range(-2, 2)), red, 1.2, true)
				c.draw_line(Vector2(at.x + 1, y0 + 1), Vector2(at.x + 7, y0 + rng.randf_range(-1, 3)), red, 1.2, true)
	var rx: float = maxf(16.0, bb.size.x * 0.5 + 9)
	var ry: float = maxf(16.0, bb.size.y * 0.5 + 9)
	var mid := bb.get_center()
	var ring := PackedVector2Array()                       # its ends overrun
	for q in 40:
		var th := q / 36.0 * TAU
		ring.append(mid + Vector2(cos(th) * (rx + rng.randf_range(-1.2, 1.2)), sin(th) * (ry + rng.randf_range(-1.2, 1.2))))
	c.draw_polyline(ring, red, 1.8, true)
	var to := Vector2(float(kit.J.sheet.mend_x) - 6.0, y + 13.0)
	c.draw_polyline(PackedVector2Array([mid + Vector2(rx, 0), Vector2(lerpf(mid.x + rx, to.x, 0.75), lerpf(mid.y, to.y, 0.9)), to]), red, 1.4, true)
