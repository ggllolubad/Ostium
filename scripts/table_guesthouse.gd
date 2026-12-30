class_name TableGuesthouse
extends TableView
## The Hosteller's board. In the middle the guest book lies open: at the left the guests, a press on a line turns to that guest; at the right that guest, whole. Over it a
## letter from every stranger at the gate, its price pinned to it: a press signs them in. At your left his key-board, a hook to a bed: the key while it is free, the guest's slip
## when it is taken. At your right, on his travelling-cloth, what the chosen guest wears, and the two slips that take them into the company or send them away.
## Everything the panel did (ShopPanel._build_guesthouse) is done here. A press on what they wear, or on an empty place, turns the right page to what the
## armoury holds for that place (Cole, 2026-12-29): a press on a line puts it on, and what was worn goes back to the armoury.

const PER := 8              # beds to a key-board, lines to a page
const LETTERS := 3
const FIT := 6              # lines of the armoury to a page

var fit_slot := ""          # the place being filled from the armoury: the right page shows what fits it ("": the guest)
var fit_page := 0
var seat_of := {}           # a stranger's id -> where their letter lies: it stays there when another is signed

static func goods(k: TableSet, v := {}) -> Array:
	var J := k.J
	var out := []
	var id: int = int(v.get("hero", int(Run.meta.roster[0].id) if not Run.meta.roster.is_empty() else -1))
	var h := Abbey.hero(id)
	if not h.is_empty():
		for i in Run.SLOTS.size():
			var it: Dictionary = h.gear[Run.SLOTS[i]]
			if not it.is_empty():
				var at := Vector2(J.gear.at[i][0], J.gear.at[i][1])
				out.append({"key": "gear:%s" % Run.SLOTS[i], "ref": it, "place": "gear", "id": it.id, "at": at, "rect": Rect2(at - Vector2(70, 62), Vector2(140, 134))})
	return out

func _ready() -> void:
	super._ready()
	things.y_sort_enabled = false       # a tag lies on its letter: they lie in the order they were laid
	_settle_shades(self, "price")

func _settle(want: Array) -> void:
	super._settle(want)
	_settle_shades(self, "price")

## A thing that lies on another thing throws its shadow on that, not under it.
static func _settle_shades(v: TableView, key: String) -> void:
	for p in v.pieces:
		if String(p.key).begins_with(key) and p.shade != null and p.shade.get_parent() == v.shadows:
			p.shade.reparent(v.things, false)
			v.things.move_child(p.shade, p.get_index())

func _pages() -> int:
	return TableSmithy.pages(maxi(Run.meta.roster.size(), mini(Abbey.beds(), PER)), PER)

func _seats() -> Dictionary:
	var rec: Array = Run.meta.recruits
	var now := {}
	for i in rec.size():
		var id := int(rec[i].hero.id)
		if seat_of.has(id):
			now[id] = seat_of[id]
	for i in rec.size():
		var id := int(rec[i].hero.id)
		if not now.has(id):
			var s := 0
			while now.values().has(s):
				s += 1
			now[id] = s
	seat_of = now
	return now

func goods_now() -> Array:
	var J := kit.J
	var out := goods(kit, {"hero": sel_hero})
	for w in out:
		var place := String(w.key).trim_prefix("gear:")
		w.tip = _item_tip(w.ref) + "\n\nClick to change it for something from the armoury, or take it off."
		w.cb = func(): _turn_slot(place)
	var ostia := int(Run.meta.ostia)
	var ros: Array = Run.meta.roster
	var beds: int = Abbey.beds()
	# the key-board
	var p0 := clampi(page, 0, _pages() - 1) * PER
	for k in PER:
		var hk: Array = J.rack.hooks[k]
		var r := Rect2(hk[0] - 64, hk[1] - 4, 128, 80)
		var n := p0 + k
		if n < ros.size():
			var h: Dictionary = ros[n]
			var id := int(h.id)
			out.append({"key": "bed:%d:%d" % [k, id], "place": "things", "id": "slip_%d" % k, "rect": r, "tip": "%s\nClick to turn to them in the book." % _hero_line(h), "cb": func(): _turn_to(id)})
		elif n < beds:
			out.append({"key": "bed:%d" % k, "place": "things", "id": "key_%d" % k, "rect": r, "tip": "The key of a free bed, aired and waiting."})
	# the strangers' letters
	var rec: Array = Run.meta.recruits
	var st := _seats()
	var q0 := clampi(page2, 0, TableSmithy.pages(rec.size(), LETTERS) - 1) * LETTERS
	for i in rec.size():
		var c: Dictionary = rec[i]
		var h: Dictionary = c.hero
		var s: int = st[int(h.id)] - q0
		if s < 0 or s >= LETTERS:
			continue
		var at := Vector2(J.letters.at[s][0], J.letters.at[s][1])
		var sz := Vector2(J.letters.size[0], J.letters.size[1])
		var ok := Run.class_unlocked(h.key)
		var tip := "%s\n%s\n%s" % [Data.HEROES[h.key].blurb, Abbey.A.reasons[h.reason].text, Abbey.reason_rule(h)]
		if not ok:
			tip += "\nThe Chapter has not sanctioned this calling yet."
		elif ros.size() >= beds:
			tip += "\nEvery bed is taken."
		var off: bool = not ok or ostia < int(c.price) or ros.size() >= beds
		var idx := i
		var cb := func(): _sign(idx, s)
		out.append({"key": "letter:%d" % s, "ref": h, "place": "things", "id": "letter_%d" % s, "rect": Rect2(at - sz / 2.0, sz), "off": off, "tip": "Sign them into the book for %d ostia.\n%s" % [int(c.price), tip], "cb": cb})
		var t: Array = J.letters.tag
		var r := Rect2(at.x + t[0], at.y + t[1] - 9, t[2], t[3])
		out.append({"key": "price:%d" % s, "place": "things", "id": "price_%d" % s, "rect": r, "tag": r, "name": "" if int(c.price) > 0 else "free", "price": int(c.price), "fs": 19, "off": off, "tip": "Sign them into the book for %d ostia.\n%s" % [int(c.price), tip], "cb": cb})
	# what is done with the chosen guest
	var h := Abbey.hero(sel_hero)
	if not h.is_empty():
		var id := int(h.id)
		var inp: bool = Run.meta.party.has(h.id)
		out.append(_slip("take", "Leave behind" if inp else "Take into the company", inp or Abbey.can_descend(h), "The company: %d of %d." % [Run.meta.party.size(), int(Abbey.A.party_max)] if inp or Abbey.can_descend(h) else "%s is Shattered. Sister Wenna must mend them first." % h.name, func(): act(Abbey.toggle_party(id))))
		out.append(_slip("away", "Send away", ros.size() > int(Abbey.A.party_min), "They leave by the gate. Their gear stays in the armoury.", func(): act(Abbey.dismiss(id))))
	out.append({"key": "dish", "place": "things", "id": _heap(purse_shown if purse_shown >= 0 else ostia), "rect": Rect2(J.dish[0] - 74, J.dish[1] - 64, 148, 122), "tip": "Your ostia: %d. Lead wafers of the order, the abbey's coin." % ostia})
	out.append({"key": "till", "place": "things", "id": _till(), "rect": Rect2(J.till[0] - 98, J.till[1] - 116, 196, 190), "tip": "The Hosteller's cash-box. What a bed costs, the order gets."})
	return out

func _slip(k: String, t: String, on: bool, tip: String, cb: Callable) -> Dictionary:
	var a: Array = kit.J.tags[k]
	return {"key": k, "place": "things", "id": k, "rect": Rect2(a[0], a[1] - 2, a[2], a[3] + 4), "tag": Rect2(a[0], a[1] + 1, a[2], a[3] - 2), "name": t, "fs": 20 if k == "take" else 18, "off": not on, "tip": tip, "cb": cb}

## "Send away" is written in red: it is for good.
func _tag_words(b: Button, w: Dictionary) -> void:
	super._tag_words(b, w)
	if w.key == "away" and not b.disabled:
		_red(b)

func _over(b: Button, on: bool) -> void:
	super._over(b, on)
	if b != null and not b.disabled and b.has_meta("piece") and is_instance_valid(b.get_meta("piece")) and (b.get_meta("piece") as TablePiece).key == "away":
		_red(b)

func _red(b: Button) -> void:
	for l in b.find_children("*", "Label", true, false):
		(l as Label).add_theme_color_override("font_color", RUBRIC)

func _turn_to(id: int) -> void:
	sel_hero = id
	fit_slot = ""
	refresh()

## The right page turns to what the armoury has for this place, and back again at a second press.
func _turn_slot(slot: String) -> void:
	fit_slot = "" if fit_slot == slot else slot
	fit_page = 0
	Sfx.play("ui.tab")
	refresh()

## What of the armoury this hero could wear in this place.
static func fitting(h: Dictionary, slot: String) -> Array:
	var kind := "trinket" if slot.begins_with("trinket") else slot
	return Run.meta.armoury.filter(func(it):
		var g: Dictionary = Run.C.gear[it.id]
		return g.slot == kind and (g.cls == null or g.cls == h.key))

func _put_on(id: int, slot: String, it: Dictionary) -> void:
	var h := Abbey.hero(id)
	var i: int = Run.meta.armoury.find(it)      # in co-op the save may have been read anew since: the like of it
	if h.is_empty() or i < 0:
		refresh()
		return
	fit_slot = ""
	act(Abbey.equip(h, Run.meta.armoury[i], slot))

func _take_off(id: int, slot: String) -> void:
	var h := Abbey.hero(id)
	fit_slot = ""
	act(Abbey.unequip(h, slot) if not h.is_empty() else "")

## Signed: the letter goes into the book, the key leaves its hook, and the book turns to the new guest.
func _sign(i: int, s: int) -> void:
	var id := int(Run.meta.recruits[i].hero.id)
	var n: int = Run.meta.roster.size()
	for k in ["letter:%d", "price:%d"]:
		away[k % s] = Vector2(640, 560)
	away["bed:%d" % (n % PER)] = Vector2(kit.J.hands[0][0], 170)
	var line := Abbey.recruit(i)
	if not Abbey.hero(id).is_empty():
		sel_hero = id
		fit_slot = ""
		page = n / PER
	act(line)

func _write() -> void:
	var keep := body
	body = words          # what the shared helpers lay on the panel belongs to the words here, and goes with them
	_guests()
	_guest()
	_strangers()
	_wears()
	body = keep

## The left page: a line to every guest.
func _guests() -> void:
	var J := kit.J
	var lp: Array = J.book.left
	var ros: Array = Run.meta.roster
	var pages := _pages()
	page = clampi(page, 0, pages - 1)
	var hd := _lbl("The Book of Guests", Vector2(lp[0], lp[1] - 6), Vector2(lp[2], 34), 27, UiStyle.font_bl, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
	hd.set_meta("no_flair", true)
	var y: float = lp[1] + 30
	for i in range(page * PER, mini(ros.size(), page * PER + PER)):
		var h: Dictionary = ros[i]
		var id := int(h.id)
		var on := id == sel_hero
		_row(Vector2(lp[0] - 8, y - 1), Vector2(lp[2] + 14, 49), func(): _turn_to(id), on, Abbey.reason_rule(h))
		_portrait(h.key, Vector2(lp[0] + 2, y + 3), Vector2(35, 42), false, null, not Abbey.can_descend(h))
		var st := _status(h)
		var sw: float = UiStyle.font_it.get_string_size(st[0], HORIZONTAL_ALIGNMENT_LEFT, -1, 14).x + 4.0
		var fs := _fit_fs(h.name, lp[2] - 46 - sw - 8, 20, 14)
		_lbl(h.name, Vector2(lp[0] + 45, y + 1), Vector2(lp[2] - 45 - sw - 4, 26), fs, UiStyle.font_sc, INK)
		_lbl("%s · level %d · %s" % [String(Data.HEROES[h.key].name).trim_prefix("The "), int(h.level), h.get("reason", "")], Vector2(lp[0] + 45, y + 25), Vector2(lp[2] - 47, 22), 15, UiStyle.font_it, BROWN)
		_lbl(st[0], Vector2(lp[0] + lp[2] - sw, y + 4), Vector2(sw, 20), 14, UiStyle.font_it, st[1], HORIZONTAL_ALIGNMENT_RIGHT)
		y += 50
	if pages > 1:
		for d in [-1, 1]:
			var b := _turn(d, page + d >= 0 and page + d < pages, func(): page += d; refresh())
			b.position = Vector2(lp[0] + (lp[2] - 34 if d > 0 else 0), lp[1] - 14)
	elif ros.is_empty():
		_lbl("Nobody sleeps here yet.", Vector2(lp[0], y + 40), Vector2(lp[2], 30), 18, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)

## A page is turned at its corner, in ink.
func _turn(d: int, on: bool, cb: Callable) -> Button:
	var b := _spot_button()
	b.text = "‹" if d < 0 else "›"
	b.add_theme_font_override("font", UiStyle.font_sc)
	b.add_theme_font_size_override("font_size", 34)
	for k in ["font_color", "font_pressed_color"]:
		b.add_theme_color_override(k, INK)
	b.add_theme_color_override("font_hover_color", RUBRIC)
	b.add_theme_color_override("font_disabled_color", Color(INK, 0.25))
	b.size = Vector2(34, 44)
	b.disabled = not on
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	b.tooltip_text = "The page before." if d < 0 else "The next page."
	b.pressed.connect(cb)
	words.add_child(b)
	return b

## The right page: the chosen guest, whole.
func _guest() -> void:
	var rp: Array = kit.J.book.right
	var x: float = rp[0]
	var y: float = rp[1]
	var w: float = rp[2]
	var h := Abbey.hero(sel_hero)
	if h.is_empty():
		_lbl("Choose a name in the book.", Vector2(x, y + 150), Vector2(w, 30), 19, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		return
	if fit_slot != "":
		_armoury(h, x, y, w)
		return
	_portrait(h.key, Vector2(x + 4, y + 6), Vector2(106, 127), true, null, not Abbey.can_descend(h))
	var tx := x + 126
	var tw := w - 126
	var fs := 27
	while fs > 17 and UiStyle.font_bl.get_string_size(h.name, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > tw:
		fs -= 1
	_lbl(h.name, Vector2(tx, y + 2), Vector2(tw, 36), fs, UiStyle.font_bl, RUBRIC)
	_lbl("%s, level %d" % [Data.HEROES[h.key].name, int(h.level)], Vector2(tx, y + 38), Vector2(tw, 24), 17, UiStyle.font_sc, INK)
	_lbl("%d descent%s" % [int(h.get("descents", 0)), "" if int(h.get("descents", 0)) == 1 else "s"], Vector2(tx, y + 61), Vector2(tw, 22), 16, UiStyle.font_it, BROWN)
	_lbl("Health %d · Armor %d" % [Run.max_hp(h), max(0, int(Data.HEROES[h.key].armor) + int(Run.stats(h).get("armor", 0)))], Vector2(tx, y + 84), Vector2(tw, 22), 16, UiStyle.font_sc, BROWN)
	_lbl("Grit %d" % Run.grit(h), Vector2(tx, y + 105), Vector2(tw, 22), 16, UiStyle.font_sc, BROWN)
	_rich("[i]Reason:[/i] [b]%s[/b]. %s [color=#5a4030]%s[/color]" % [h.reason, Abbey.A.reasons[h.reason].text, Abbey.reason_rule(h)], Vector2(x + 2, y + 152), Vector2(w - 4, 82), 19)
	_lbl("Stress %d" % int(h.stress), Vector2(x + 2, y + 246), Vector2(96, 28), 19, UiStyle.font_sc, RUBRIC)
	_bar(Vector2(x + 100, y + 255), w - 108, int(h.stress) / 200.0, Color("8a1a14"))
	var notes := []
	for inj in h.injuries:
		notes.append(Run.C.injuries[inj].name)
	var dr: int = Run.dread_count(h.deck)
	if dr > 0:
		notes.append("%d Dread" % dr)
	if not Abbey.can_descend(h):
		notes.append("Shattered: %d descent%s to recover, or Wenna's mending" % [int(h.shattered), "" if int(h.shattered) == 1 else "s"])
	_lbl(("Wounds: " + ", ".join(notes)) if not notes.is_empty() else "No wounds that show.", Vector2(x + 2, y + 288), Vector2(w - 4, 76), 19, UiStyle.font_it, RUBRIC if not notes.is_empty() else BROWN)
	var worn := Run.SLOTS.filter(func(s): return not h.gear[s].is_empty()).size()
	_lbl("%d cards in the deck%s.\nGear worn: %d of 4." % [h.deck.size(), (" · " + Run.C.subclass_text.get(h.subclass, [""])[0]) if h.subclass != "" else "", worn], Vector2(x + 2, y + 370), Vector2(w - 4, 56), 19, UiStyle.font_it, BROWN)

## The right page turned to the armoury: what fits the chosen place, a line each.
func _armoury(h: Dictionary, x: float, y: float, w: float) -> void:
	var slot := fit_slot
	var id := int(h.id)
	var worn: Dictionary = h.gear[slot]
	var hd := _lbl("From the armoury", Vector2(x, y - 6), Vector2(w, 34), 27, UiStyle.font_bl, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
	hd.set_meta("no_flair", true)
	_lbl("%s for %s · now %s" % [String(SLOT_NAMES[slot]), String(h.name).get_slice(" ", 0), Abbey.item_name(worn) if not worn.is_empty() else "empty"], Vector2(x, y + 28), Vector2(w, 22), 15, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	var list := fitting(h, slot)
	var pages := TableSmithy.pages(list.size(), FIT)
	fit_page = clampi(fit_page, 0, pages - 1)
	var ry := y + 56
	for i in range(fit_page * FIT, mini(list.size(), fit_page * FIT + FIT)):
		var it: Dictionary = list[i]
		_row(Vector2(x - 6, ry - 1), Vector2(w + 12, 49), func(): _put_on(id, slot, it), false, _item_tip(it) + "\n\nClick to put it on.")
		_icon(it.id, Vector2(x + 2, ry + 3), Vector2(42, 42))
		var nm := Abbey.item_name(it)
		_lbl(nm, Vector2(x + 50, ry + 1), Vector2(w - 52, 26), _fit_fs(nm, w - 54, 19, 14), UiStyle.font_sc, _rar_col(it))
		var l := _lbl(String(Run.C.gear[it.id].text), Vector2(x + 50, ry + 25), Vector2(w - 52, 22), 14, UiStyle.font_it, BROWN)
		l.clip_text = true
		l.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		ry += 51
	if list.is_empty():
		_lbl("Nothing in the armoury fits here. Gear found below comes home to it, and Fenn sells more at the Almonry.", Vector2(x + 10, y + 130), Vector2(w - 20, 90), 18, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	if pages > 1:
		for d in [-1, 1]:
			var b := _turn(d, fit_page + d >= 0 and fit_page + d < pages, func(): fit_page += d; refresh())
			b.position = Vector2(x + (w - 34 if d > 0 else 0), y - 14)
	_margin("Back to %s" % String(h.name).get_slice(" ", 0), Vector2(x, y + 388), 150.0, func(): _turn_slot(slot), "The guest's own page.", true)
	if not worn.is_empty():
		_margin("Take it off", Vector2(x + w - 120, y + 388), 120.0, func(): _take_off(id, slot), "%s goes back to the armoury." % Abbey.item_name(worn), false)

## A word written at the foot of the page.
func _margin(t: String, at: Vector2, w: float, cb: Callable, tip: String, back: bool) -> void:
	var b := Button.new()
	b.text = t
	b.position = at
	b.size = Vector2(w, 30)
	b.focus_mode = Control.FOCUS_NONE
	b.add_theme_font_size_override("font_size", 18)
	b.tooltip_text = tip
	Ink.link(b, back)
	b.pressed.connect(cb)
	words.add_child(b)

func _strangers() -> void:
	var L_: Dictionary = kit.J.letters
	var rec: Array = Run.meta.recruits
	var pages := TableSmithy.pages(rec.size(), LETTERS)
	page2 = clampi(page2, 0, pages - 1)
	_pager(L_.head, "Strangers at the gate", pages, page2, func(d): page2 += d; refresh())
	if rec.is_empty():
		_shadow(_lbl("No one waits at the gate. Come back after the next descent.", Vector2(L_.head[0] - 60, 226), Vector2(L_.head[2] + 120, 60), 20, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER))
	var st := _seats()
	for c in rec:
		var h: Dictionary = c.hero
		var s: int = st[int(h.id)] - page2 * LETTERS
		if s < 0 or s >= LETTERS:
			continue
		var ok := Run.class_unlocked(h.key)
		var a := Vector2(L_.at[s][0] - L_.size[0] / 2.0 + 14, L_.at[s][1] - L_.size[1] / 2.0 + 14)
		_portrait(h.key, a + Vector2(2, 6), Vector2(74, 89), true, null, not ok)
		var x := a.x + 88
		var w: float = L_.size[0] - 112
		var l := _lbl(h.name, Vector2(x, a.y), Vector2(w, 46), 18, UiStyle.font_sc, INK)
		l.add_theme_constant_override("line_spacing", -4)
		var two := UiStyle.font_sc.get_string_size(h.name, HORIZONTAL_ALIGNMENT_LEFT, -1, 18).x > w
		var y := a.y + (42 if two else 24)
		_lbl("%s · level %d" % [String(Data.HEROES[h.key].name).trim_prefix("The "), int(h.level)], Vector2(x, y), Vector2(w, 21), 16, UiStyle.font_it, Color("4a3222"))
		_lbl("Reason: %s" % h.reason, Vector2(x, y + 20), Vector2(w, 21), 16, UiStyle.font_it, Color("4a3222"))
		if not ok:
			_lbl("not sanctioned", Vector2(a.x + 36, a.y + 116), Vector2(110, 20), 14, UiStyle.font_it, RUBRIC)

func _wears() -> void:
	var J := kit.J
	var R: Dictionary = J.rack
	_shadow(_lbl("Beds taken: %d of %d" % [Run.meta.roster.size(), Abbey.beds()], Vector2(R.head[0], R.head[1]), Vector2(R.head[2], R.head[3]), 19, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_CENTER))
	for k in PER:       # the names on the slips
		var n := page * PER + k
		if n < Run.meta.roster.size():
			var h: Dictionary = Run.meta.roster[n]
			var nm := String(h.name).get_slice(" ", 0)
			var hk: Array = R.hooks[k]
			var l := _lbl(nm, Vector2(hk[0] - 54, hk[1] + 22), Vector2(108, 30), _fit_fs(nm, 104, 19, 13), UiStyle.font_sc, RUBRIC if int(h.id) == sel_hero else INK, HORIZONTAL_ALIGNMENT_CENTER)
			l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	var G: Dictionary = J.gear
	var h := Abbey.hero(sel_hero)
	if h.is_empty():
		return
	_shadow(_lbl("What %s wears" % String(h.name).get_slice(" ", 0), Vector2(G.head[0], G.head[1]), Vector2(G.head[2], G.head[3]), 19, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_CENTER))
	for i in Run.SLOTS.size():
		var it: Dictionary = h.gear[Run.SLOTS[i]]
		var at := Vector2(G.at[i][0], G.at[i][1])
		if it.is_empty():
			var s: String = SLOT_NAMES[Run.SLOTS[i]]
			_shadow(_lbl("no %s" % s.to_lower(), at - Vector2(66, 12), Vector2(132, 24), 16, UiStyle.font_it, Color("b9ac92"), HORIZONTAL_ALIGNMENT_CENTER))
			var b := _spot_button()
			b.position = at - Vector2(66, 40)
			b.size = Vector2(132, 80)
			b.tooltip_text = "%s: empty.\nClick to see what the armoury has for it." % s
			b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
			var place: String = Run.SLOTS[i]
			b.pressed.connect(func(): _turn_slot(place))
			words.add_child(b)
		else:
			_named(Abbey.item_name(it), at.x, at.y + G.name, G.cell - 4, 16, TableSmithy._rar(it), 13)
	_shadow(_lbl("The company: %d of %d" % [Run.meta.party.size(), int(Abbey.A.party_max)], Vector2(J.tags.take[0], J.tags.take[1] - 37), Vector2(J.tags.take[2], 26), 18, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER))
