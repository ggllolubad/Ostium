class_name TableChapter
extends TableView
## The Prior's ledger table. Four great books: three lie shut in a row before him, a press opens one and the open one goes back to its place. The Works and the Vows lie open in the
## middle: a press on a line has it sealed in red wax. The Callings and the Decks lie open to the left, and the cards they speak of are dealt out beside them as cards; under the
## pointer a card comes up to be read. What is paid is stood in stacks in his coffer.
## Everything the panel did (ShopPanel._build_chapter and its tabs) is done here. chapter_tab is the old one: "charter" is the book of works.

const BOOKS := ["works", "vows", "callings", "decks"]
const TAB := {"works": "charter", "vows": "vows", "callings": "callings", "decks": "decks"}
## What is said of a book: on its tip, and by him when it is opened.
const TIPS := {"works": "What the order may build, and what it has.", "vows": "What binds every descent, and what it pays.",
	"callings": "Every calling of the order, and the deed that brings it to the abbey.", "decks": "The starting decks, one for each path."}
const READ := 1.62                 # a card taken up, against its own size
const ROWS_WORKS := 5              # to the left page; the rest stand on the right
const ROWS_VOWS := 8
const ROWS_DECKS := 9

var dealt: Node2D                  # the cards that lie there
var lies: Array = []               # [{id, lie, at, w, yaw}]
var dealt_for := ""                # whose cards they are

## The table's camera for things measured in metres MAG times as large: a card made for the floor of a fight keeps its bends and its shadow in proportion here.
class Near:
	const MAG := 2.45
	var cam: TableSet.Cam
	func see(p: Vector3) -> Vector2:
		return cam.see(p / MAG)

func _ready() -> void:
	dealt = Node2D.new()
	super._ready()
	add_child(dealt)
	move_child(dealt, things.get_index() + 1)
	things.y_sort_enabled = false       # a seal lies on its page

func _settle(want: Array) -> void:
	super._settle(want)
	for k in ["seal:", "vow:", "deck:"]:
		TableGuesthouse._settle_shades(self, k)

static func open_book(t: String) -> String:
	return "works" if t == "charter" else t

static func side(k: String) -> String:
	return "l" if k == "callings" or k == "decks" else "c"

## Where line i of the works stands: [page, y].
static func work_at(J: Dictionary, i: int) -> Vector2:
	var p: Array = J.book.c.left if i < ROWS_WORKS else J.book.c.right
	return Vector2(p[0], p[1] + 44 + (i if i < ROWS_WORKS else i - ROWS_WORKS) * 74)

static func vow_at(J: Dictionary, i: int) -> Vector2:
	var p: Array = J.book.c.left if i < ROWS_VOWS else J.book.c.right
	return Vector2(p[0], p[1] + 40 + (i if i < ROWS_VOWS else i - ROWS_VOWS) * 48)

static func goods(k: TableSet, v := {}) -> Array:
	var J := k.J
	var out := []
	var b := open_book(String(v.get("tab", "charter")))
	var hand := Vector2(J.hands[1][0], 250)
	if b == "works":
		var us := Abbey.all_unlocks().keys()
		for i in us.size():
			if Run.meta.unlocked.has(us[i]):
				var a := work_at(J, i)
				out.append({"key": "seal:" + String(us[i]), "place": "seal", "id": "wax_%d" % (i % 3), "at": a + Vector2(288, 30), "from": hand})
	elif b == "vows":
		for i in Run.C.ascension.size():
			if Run.meta.vows.has(Run.C.ascension[i].id):
				out.append({"key": "vow:" + String(Run.C.ascension[i].id), "place": "seal", "id": "wax_%d" % (i % 3), "at": vow_at(J, i) + Vector2(20, 22), "from": hand})
	elif b == "decks":
		var id := String((v.get("sel", {}) as Dictionary).get("id", ""))
		if id != "" and StarterDecks.owned(id):
			out.append({"key": "deck:" + id, "place": "seal", "id": "wax_1", "at": deck_seal(J), "from": hand})
	return out

static func deck_seal(J: Dictionary) -> Vector2:
	var p: Array = J.book.l.right
	return Vector2(p[0] + p[2] / 2.0, p[1] + 330)

func goods_now() -> Array:
	var J := kit.J
	var open := open_book(chapter_tab)
	var ostia := int(Run.meta.ostia)
	var out := goods(kit, {"tab": chapter_tab, "sel": sel})
	var mid := Vector2(J.book[side(open)].at[0], J.book[side(open)].at[1])
	for k in BOOKS:
		var s: Array = J.shelf[k]
		if k == open:
			var o := {"key": "open:" + k, "place": "things", "id": "open_" + k, "from": Vector2(s[0], s[1])}
			out.push_front(o)
			away["shut:" + k] = mid
		else:
			var kk: String = k
			away["open:" + k] = Vector2(s[0], s[1])
			out.append({"key": "shut:" + k, "place": "things", "id": "shut_" + k, "rect": Rect2(s[0] - J.shelf.size[0] / 2.0, s[1] - J.shelf.size[1] / 2.0, J.shelf.size[0], J.shelf.size[1] + 34), "from": Vector2(J.book[side(k)].at[0], J.book[side(k)].at[1]),
				"tip": "%s\nClick to open it." % TIPS[k], "cb": func(): _open_book(kk)})
	var aside := side(open) == "l"
	if not aside:
		out.append({"key": "plan", "place": "things", "id": "plan", "from": Vector2(-260, 520)})
		out.append({"key": "note", "place": "things", "id": "note", "from": Vector2(1860, 520)})
		out.append({"key": "tools", "place": "things", "id": "tools", "from": Vector2(1860, 800)})
		out.append({"key": "pen", "place": "things", "id": "pen", "from": Vector2(-260, 800)})
	else:
		for q in [["plan", -260.0], ["pen", -260.0], ["note", 1860.0], ["tools", 1860.0]]:
			away[q[0]] = Vector2(q[1], J[{"plan": "note_l", "note": "note_r", "tools": "tools", "pen": "pen"}[q[0]]][1])
		if open == "callings" and sel.get("kind", "") == "calling" and not _calling_hidden(String(sel.key)):
			out.append({"key": "slip", "place": "things", "id": "slip"})
	out.append({"key": "dish", "place": "things", "id": _heap(purse_shown if purse_shown >= 0 else ostia), "rect": Rect2(J.dish[0] - 66, J.dish[1] - 54, 132, 104), "tip": "Your ostia: %d. Lead wafers of the order, the abbey's coin." % ostia})
	out.append({"key": "till", "place": "things", "id": _till(), "rect": Rect2(J.till[0] - 106, J.till[1] - 112, 212, 186), "tip": "The order's coffer. Three locks, three keepers, one book."})
	return out

func _open_book(k: String) -> void:
	Sfx.play("ui.tab")
	msg = TIPS[k]
	chapter_tab = TAB[k]
	page = 0
	sel = {}
	refresh()

func _write() -> void:
	var keep := body
	body = words          # what the shared helpers lay on the panel belongs to the words here, and goes with them
	var J := kit.J
	var open := open_book(chapter_tab)
	for k in BOOKS:
		if k != open:
			_named(J.names[k], J.shelf[k][0], J.shelf.name, 150, 18, CREAM)
	match open:
		"works":
			_works()
		"vows":
			_vows()
		"callings":
			_callings()
		"decks":
			_decks()
	_deal(_cards_wanted(open))
	body = keep

func _heading(p: Array, t: String, sub := "") -> void:
	_lbl(t, Vector2(p[0], p[1] - 8), Vector2(p[2], 36), 28, UiStyle.font_bl, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
	if sub != "":
		_lbl(sub, Vector2(p[0], p[1] + 24), Vector2(p[2], 22), 15, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)

## A ring ruled in ink with the order's cross in it, waiting for its seal; `n`: the price written under it.
func _ring(c: Vector2, n: int, lit: bool, r := 19.0) -> void:
	var g := Control.new()
	g.position = c - Vector2(30, 30)
	g.size = Vector2(60, 60)
	g.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var a := 1.0 if lit else 0.35
	g.draw.connect(func():
		g.draw_arc(Vector2(30, 30), r, 0.2, TAU - 0.1, 40, Color(0.16, 0.09, 0.05, 0.85 * a), 1.8, true)
		var red := Color(0.54, 0.1, 0.08, 0.62 * a)
		g.draw_line(Vector2(30, 30 - r * 0.62), Vector2(30, 30 + r * 0.66), red, 1.6, true)
		g.draw_line(Vector2(30 - r * 0.42, 30 - r * 0.16), Vector2(30 + r * 0.42, 30 - r * 0.16), red, 1.6, true))
	words.add_child(g)
	if n > 0:
		var w := TextureRect.new()
		w.texture = load(SHOP_UI + "wafer.png")
		w.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		w.size = Vector2(17, 17)
		w.position = c + Vector2(4, r + 5)
		w.modulate = Color(0.95, 0.9, 0.8) if lit else Color(0.7, 0.66, 0.58, 0.7)
		w.mouse_filter = Control.MOUSE_FILTER_IGNORE
		words.add_child(w)
		var l := _lbl("%d" % n, c + Vector2(-42, r + 3), Vector2(43, 21), 18, UiStyle.font_sc, INK if lit else Color("6a5a44"), HORIZONTAL_ALIGNMENT_RIGHT)
		l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER

func _sheet(t: String, sub: String) -> void:
	var n: Array = kit.J.note_r
	_lbl(t, Vector2(n[0] + 26, n[1] + 30), Vector2(n[2] - 50, 150), 19, UiStyle.font_it, TAG_INK, HORIZONTAL_ALIGNMENT_LEFT)
	_lbl(sub, Vector2(n[0] + 26, n[1] + 184), Vector2(n[2] - 50, 76), 17, UiStyle.font_it, RUBRIC, HORIZONTAL_ALIGNMENT_LEFT)

# ------------------------------------------------------------------ the works
func _works() -> void:
	var J := kit.J
	var us := Abbey.all_unlocks()
	var ids := us.keys()
	_heading(J.book.c.left, "Works of the Abbey")
	_heading(J.book.c.right, "Still to be raised" if ids.any(func(i): return not Run.meta.unlocked.has(i)) else "All is raised")
	for i in ids.size():
		var id: String = ids[i]
		var u: Dictionary = us[id]
		var have: bool = Run.meta.unlocked.has(id)
		var a := work_at(J, i)
		var can: bool = int(Run.meta.ostia) >= int(u.cost)
		if not have:
			var r := _row(a + Vector2(-8, 0), Vector2(332, 68), func(): act(Abbey.buy_unlock(id)), false, "Have Aldric sign it into the charter for %d ostia." % int(u.cost) if can else "%d ostia. The dish does not hold so much." % int(u.cost))
			r.button_down.connect(func(): _pressed_at(r))
			r.disabled = not can
			_ring(a + Vector2(288, 24), int(u.cost), can, 18.0)
		_lbl(u.name, a + Vector2(4, 3), Vector2(252, 26), 20, UiStyle.font_sc, INK if not have else Color("6a4a0c"))
		var l := _lbl(u.get("text", ""), a + Vector2(4, 27), Vector2(252, 40), 15, UiStyle.font_it, BROWN)
		l.add_theme_constant_override("line_spacing", -3)
	var n := ids.filter(func(i): return Run.meta.unlocked.has(i)).size()
	_sheet("What is signed in this book stands for every company that goes down after.", "%d of %d signed." % [n, ids.size()])

# ------------------------------------------------------------------ the vows
func _vows() -> void:
	var J := kit.J
	_heading(J.book.c.left, "The Vows")
	_heading(J.book.c.right, "to the Fifteenth")
	for i in Run.C.ascension.size():
		var v: Dictionary = Run.C.ascension[i]
		var sworn: bool = Run.meta.vows.has(v.id)
		var open: bool = i < Run.asc_max()
		var vid: String = v.id
		var a := vow_at(J, i)
		var r := _row(a + Vector2(-8, 1), Vector2(332, 45), func(): act(Abbey.toggle_vow(vid)), sworn, v.text if open else "Win a descent to be trusted with this vow.")
		r.button_down.connect(func(): _pressed_at(r))
		r.disabled = not open
		if not sworn:
			_ring(a + Vector2(20, 22), 0, open, 13.0)
		_lbl("%s · %s" % [ROMAN[i], v.name], a + Vector2(46, 1), Vector2(274, 25), 19, UiStyle.font_sc, (RUBRIC if sworn else INK) if open else Color("7a664c"))
		_lbl(v.text, a + Vector2(46, 23), Vector2(274, 22), _fit_it(v.text, 272.0, 15), UiStyle.font_it, BROWN if open else Color(0.36, 0.28, 0.21, 0.8))
	var nv: int = Run.meta.vows.filter(func(v): return Abbey._vow_index(v) < Run.asc_max()).size()
	_sheet("Taken here, they bind every descent. %d of 15 may be sworn." % Run.asc_max(),
		"%d sworn: +%d%% Ostia and +%d%% experience from every descent." % [nv, int(round((Run.vow_mult("ostia", nv) - 1.0) * 100)), int(round((Run.vow_mult("xp", nv) - 1.0) * 100))] if nv > 0 else "Each vow adds 10% Ostia and 6% experience. Some cards are earned only under vows.")

static func _fit_it(t: String, w: float, fs: int) -> int:
	while fs > 12 and UiStyle.font_it.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > w:
		fs -= 1
	return fs

# ------------------------------------------------------------------ the callings
func _callings() -> void:
	var lp: Array = kit.J.book.l.left
	var rp: Array = kit.J.book.l.right
	var keys: Array = Data.CLASS_ORDER.duplicate()
	_heading(lp, "The Callings", "%d of %d have come to the abbey" % [keys.filter(func(k): return Run.class_unlocked(k)).size(), keys.size()])
	var y: float = lp[1] + 50
	for k in keys:
		var t := Run.calling_task(k)
		var hidden := _calling_hidden(k)
		var have := Run.class_unlocked(k)
		var kk: String = k
		_row(Vector2(lp[0] - 8, y), Vector2(lp[2] + 12, 40), func(): sel = {"kind": "calling", "key": kk}; Sfx.play("ui.toggle"); refresh(), sel.get("key", "") == k, "Secret, until it comes." if hidden else String(Data.HEROES[k].blurb))
		_lbl("a calling not yet known" if hidden else String(Data.HEROES[k].name), Vector2(lp[0] + 4, y + 7), Vector2(200, 26), 19, UiStyle.font_sc, INK if have else BROWN)
		_lbl("in the order" if have else ("not yet known" if hidden else "%d / %d" % [min(Unlocks.progress(t), int(t.need)), int(t.need)]), Vector2(lp[0] + 196, y + 9), Vector2(lp[2] - 202, 24), 15, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_RIGHT)
		y += 41
	if sel.get("kind", "") != "calling":
		_lbl("Every calling of the order is written here, with what it brings and the deed that brings it to the abbey. Choose a calling.", Vector2(rp[0] + 16, rp[1] + 120), Vector2(rp[2] - 32, 160), 20, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		return
	_calling(String(sel.key), rp)

func _calling(k: String, rp: Array) -> void:
	var hd: Dictionary = Data.HEROES[k]
	var t := Run.calling_task(k)
	var have := Run.class_unlocked(k)
	var x: float = rp[0]
	var y: float = rp[1]
	var w: float = rp[2]
	if _calling_hidden(k):
		_heading(rp, "not yet known")
		_rich("[center][i]%s[/i][/center]" % String(t.get("text", "")), Vector2(x + 10, y + 130), Vector2(w - 20, 160), 20, BROWN)
		return
	_heading(rp, String(hd.name))
	_portrait(k, Vector2(x + 4, y + 36), Vector2(92, 110), true, null, not have)
	var ranks := {}
	for cid in hd.deck:
		for r in Data.CARDS[cid].get("use", [1, 2, 3, 4]):
			ranks[int(r)] = true
	var rk: Array = ranks.keys()
	rk.sort()
	var rtxt := "rank %d" % rk[0] if rk.size() == 1 else "ranks %d to %d" % [rk[0], rk[-1]]
	_rich("[b]Health[/b] %d\n[b]Armour[/b] %d   [b]Grit[/b] %d\nFights from %s." % [int(hd.hp), int(hd.armor), int(hd.grit), rtxt], Vector2(x + 112, y + 44), Vector2(w - 114, 90), 18)
	_rich("[i]%s[/i]" % String(hd.blurb), Vector2(x + 2, y + 154), Vector2(w - 4, 78), 15, BROWN)
	var kt := []
	for cid in hd.get("kit", []):
		if Data.CARDS.has(cid):
			kt.append("[b]%s[/b]: %s" % [Data.CARDS[cid].name, UiStyle.rules_links(String(Data.CARDS[cid].text))])
	_rich("[b]Kit[/b], always in hand: %s" % (", ".join(kt) if not kt.is_empty() else "none"), Vector2(x + 2, y + 234), Vector2(w - 4, 84), 15)
	if t.is_empty():
		_lbl("One of the three callings the order began with.", Vector2(x, y + 346), Vector2(w, 50), 17, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		return
	var need := int(t.need)
	var got: int = min(Unlocks.progress(t), need) if not have else need
	_rich("[center][b]To bring them to the abbey:[/b] %s[/center]" % String(t.text), Vector2(x + 2, y + 322), Vector2(w - 4, 48), 16)
	if have:
		_lbl("Come to the abbey. Recruits of this calling can wait at the Guesthouse gate.", Vector2(x, y + 374), Vector2(w, 44), 15, UiStyle.font_it, Color("6a4a0c"), HORIZONTAL_ALIGNMENT_CENTER)
	elif need > 1:
		_bar(Vector2(x + 50, y + 384), w - 100, got / float(need), Color(0.7, 0.4, 0.2), 11)
		_lbl("%d of %d" % [got, need], Vector2(x, y + 398), Vector2(w, 22), 15, UiStyle.font_sc, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	else:
		_lbl("Not yet done. It is counted at the end of a descent.", Vector2(x, y + 380), Vector2(w, 24), 15, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	return

## The three paths, on the slip under the cards.
func _paths(k: String) -> void:
	var s: Array = kit.J.slip
	var hd: Dictionary = Data.HEROES[k]
	var pl := []
	for sk in hd.subclasses:
		var pd := Paths.path(sk)
		pl.append("[b]%s[/b]: [color=#%s]%s[/color]" % [hd.subclasses[sk], pd.get("ink", "5a3a2a"), UiStyle.rules_links(String(pd.get("rider", {}).get("text", "")))])
	_lbl("Paths, chosen at level 4", Vector2(s[0], s[1] + 8), Vector2(s[2], 22), 16, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
	_rich("\n".join(pl), Vector2(s[0] + 22, s[1] + 30), Vector2(s[2] - 44, 72), 15)

# ------------------------------------------------------------------ the starting decks
func _decks() -> void:
	var lp: Array = kit.J.book.l.left
	var rp: Array = kit.J.book.l.right
	var ids := []
	for k in Data.CLASS_ORDER:
		if deck_cls == "" or deck_cls == k:
			ids += StarterDecks.for_calling(k)
	_heading(lp, "Starting Decks", "%d of %d in the charter" % [ids.filter(func(id): return StarterDecks.owned(id)).size(), ids.size()])
	_calling_row(Vector2(lp[0], lp[1] + 42), lp[2], Data.CLASS_ORDER.filter(func(k): return not StarterDecks.for_calling(k).is_empty()), deck_cls, func(k): deck_cls = k; page = 0; sel = {}; refresh())
	var pages := TableSmithy.pages(ids.size(), ROWS_DECKS)
	page = clampi(page, 0, pages - 1)
	var y: float = lp[1] + 94
	for i in range(page * ROWS_DECKS, mini(ids.size(), (page + 1) * ROWS_DECKS)):
		var id: String = ids[i]
		var d := StarterDecks.deck(id)
		var t := StarterDecks.task(id)
		var owned := StarterDecks.owned(id)
		var done := StarterDecks.task_done(id)
		_row(Vector2(lp[0] - 8, y), Vector2(lp[2] + 12, 34), func(): sel = {"kind": "deck", "id": id}; Sfx.play("ui.toggle"); refresh(), sel.get("id", "") == id, "%s.\n%s." % [d.get("theme", ""), t.get("text", "")])
		var right := "in the charter" if owned else ("%d ostia" % int(d.cost) if done else "%d / %d" % [min(Unlocks.progress(t), int(t.need)), int(t.need)])
		var rw: float = UiStyle.font_it.get_string_size(right, HORIZONTAL_ALIGNMENT_LEFT, -1, 14).x + 6.0
		var nm := "%s · %s" % [String(Data.HEROES[d.cls].name).trim_prefix("The "), StarterDecks.name_of(id)]
		_lbl(nm, Vector2(lp[0] + 4, y + 5), Vector2(lp[2] - rw - 10, 26), _fit_fs(nm, lp[2] - rw - 14, 18, 13), UiStyle.font_sc, INK if owned or done else BROWN)
		_lbl(right, Vector2(lp[0] + lp[2] - rw, y + 7), Vector2(rw, 24), 14, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_RIGHT)
		y += 34
	if pages > 1:
		_leaf(Vector2(lp[0], lp[1] - 16), -1, page > 0, func(): page -= 1; refresh())
		_leaf(Vector2(lp[0] + lp[2] - 34, lp[1] - 16), 1, page < pages - 1, func(): page += 1; refresh())
		_lbl("%d / %d" % [page + 1, pages], Vector2(lp[0], lp[1] + 402), Vector2(lp[2], 20), 14, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	if sel.get("kind", "") != "deck":
		_lbl("Each path has its own way into the deep. Earn a deck by the deed written against it, then have Aldric sign it into the charter. Choose a deck.", Vector2(rp[0] + 16, rp[1] + 120), Vector2(rp[2] - 32, 160), 20, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		return
	_deck(String(sel.id), rp)

func _leaf(at: Vector2, d: int, on: bool, cb: Callable) -> void:
	var b := _spot_button()
	b.text = "‹" if d < 0 else "›"
	b.add_theme_font_override("font", UiStyle.font_sc)
	b.add_theme_font_size_override("font_size", 34)
	for k in ["font_color", "font_pressed_color"]:
		b.add_theme_color_override(k, INK)
	b.add_theme_color_override("font_hover_color", RUBRIC)
	b.add_theme_color_override("font_disabled_color", Color(INK, 0.25))
	b.position = at
	b.size = Vector2(34, 44)
	b.disabled = not on
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	b.tooltip_text = "The page before." if d < 0 else "The next page."
	b.pressed.connect(cb)
	words.add_child(b)

func _deck(id: String, rp: Array) -> void:
	var d := StarterDecks.deck(id)
	var t := StarterDecks.task(id)
	var owned := StarterDecks.owned(id)
	var done := StarterDecks.task_done(id)
	var x: float = rp[0]
	var y: float = rp[1]
	var w: float = rp[2]
	_heading(rp, StarterDecks.name_of(id), "%s · starting deck of ten" % Data.HEROES[d.cls].name)
	_portrait(d.cls, Vector2(x + w / 2.0 - 42, y + 56), Vector2(84, 101), true, null, not Run.class_unlocked(d.cls))
	_rich("[center][i]%s.[/i][/center]" % String(d.get("theme", "")), Vector2(x + 8, y + 172), Vector2(w - 16, 48), 17, BROWN)
	_rich("[center]%s[/center]" % String(t.get("text", "")), Vector2(x + 6, y + 224), Vector2(w - 12, 52), 19)
	var need := int(t.need)
	var p: int = min(Unlocks.progress(t), need)
	if not owned and not done:
		_bar(Vector2(x + 50, y + 284), w - 100, p / float(need), Color(0.7, 0.4, 0.2), 11)
	var line := "In the charter: any %s may bring it, chosen on the Prepare screen." % String(Data.HEROES[d.cls].name).trim_prefix("The ") if owned else \
		("Earned. Aldric will sign it in for %d ostia." % int(d.cost) if done else ("Done once: not yet." if need == 1 else "%d of %d · %d to go" % [p, need, need - p]))
	_lbl(line, Vector2(x + 6, y + (372 if owned or done else 304)), Vector2(w - 12, 50), 17, UiStyle.font_sc, INK if owned else RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
	if not owned and done:
		var c := deck_seal(kit.J)
		var can: bool = int(Run.meta.ostia) >= int(d.cost)
		var r := _row(c - Vector2(110, 36), Vector2(220, 72), func(): _buy_deck(id), false, "Have Aldric sign it into the charter for %d ostia." % int(d.cost))
		r.button_down.connect(func(): _pressed_at(r))
		r.disabled = not can
		_ring(c - Vector2(0, 6), int(d.cost), can, 20.0)

# ------------------------------------------------------------------ the cards that are dealt
func _cards_wanted(open: String) -> Array:
	if open == "decks" and sel.get("kind", "") == "deck":
		return [String(sel.id), StarterDecks.deck(String(sel.id)).cards]
	if open == "callings" and sel.get("kind", "") == "calling" and not _calling_hidden(String(sel.key)):
		_paths(String(sel.key))
		return [String(sel.key), Data.HEROES[sel.key].deck]
	return ["", []]

## Lays the deck out, one card of each with its copies under it: two rows, turned a little each, dealt from his hand.
func _deal(want: Array) -> void:
	var who: String = want[0]
	if who != dealt_for or dealt == null:
		for l in lies:
			(l.lie as Node).queue_free()
			for q in l.under:
				(q as Node).queue_free()
		lies = []
		dealt_for = who
		if who != "" and DisplayServer.get_name() != "headless":
			_lay_out(want[1])
	if who == "":
		return
	var tally := _tally(want[1])
	var spots := _spots(tally.size())
	for i in tally.size():
		var id: String = tally[i][0]
		var n: int = tally[i][1]
		var r := Rect2(spots[i][0] - spots[i][1] / 2.0, spots[i][1])
		if n > 1:
			_shadow(_lbl("×%d" % n, Vector2(r.end.x - 44, r.position.y - 24), Vector2(44, 24), 20, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_RIGHT))
		_reader(i, id, n, r)

func _tally(deck: Array) -> Array:
	var out := []
	for c in deck:
		var hit := out.filter(func(q): return q[0] == c)
		if hit.is_empty():
			out.append([String(c), 1])
		else:
			hit[0][1] += 1
	return out

## Where n cards lie: [middle, size] in stage px.
func _spots(n: int) -> Array:
	var C: Array = kit.J.cards
	var per := maxi(3, ceili(n / 2.0))
	var step: float = minf(float(C[2]) / per, 190.0)
	var w := minf(step - 20.0, 146.0)
	var h := w * UiCard.H / UiCard.W * 0.92
	var out := []
	for i in n:
		var row := i / per
		var in_row := per if row == 0 else n - per
		out.append([Vector2(C[0] + C[2] / 2.0 + (i % per - (in_row - 1) / 2.0) * step, C[1] + 22 + h / 2.0 + row * (h + 34.0)), Vector2(w, h)])
	return out

func _lay_out(deck: Array) -> void:
	var tally := _tally(deck)
	var spots := _spots(tally.size())
	var g := Near.MAG
	var eye := Near.new()
	eye.cam = kit.table
	var light := {"lamp": Vector3(kit.J.light.lamps[0][0][0], kit.J.light.lamps[0][0][1], kit.J.light.lamps[0][0][2]) * g, "color": Color("ffdcae"), "power": 1.25, "reach": 1.9 * g, "fill": 0.26}
	var hand := kit.table.at(Vector2(kit.J.hands[1][0], 200), kit.top + 0.05) * g
	for i in tally.size():
		var r := RandomNumberGenerator.new()
		r.seed = hash(tally[i][0]) + i
		var p: Vector2 = spots[i][0]
		var at := kit.table.at(p, kit.top + 0.003)
		var w: float = spots[i][1].x / kit.table.scale_at(at) * g
		at *= g
		var yaw := r.randf_range(-0.035, 0.035)
		var under := []
		for q in mini(tally[i][1] - 1, 3):
			var b := CardLie.new()
			dealt.add_child(b)
			b.lay(hub.main, "", {"cam": eye, "at": at + Vector3(0.011 * (q + 1), 0, 0.013 * (q + 1)), "yaw": yaw + r.randf_range(-0.03, 0.03), "w": w, "seed": i * 7 + q, "light": light, "wear": 0.5})
			under.push_front(b)
		var c := CardLie.new()
		dealt.add_child(c)
		var from := hand if _built and u >= 1.0 and not still_eye() else at
		c.lay(hub.main, tally[i][0], {"cam": eye, "at": from, "yaw": yaw, "w": w, "seed": hash(tally[i][0]), "light": light, "wear": 0.7, "late": 2 + i if from != at else 0})
		if from != at:
			c.go(at + Vector3(0, 0.006, 0), yaw, w, 0.30, true, 0.045 * i)
			for b in under:
				b.modulate.a = 0.0
				var tw: Tween = b.create_tween()
				tw.tween_interval(0.045 * i + 0.24)
				tw.tween_property(b, "modulate:a", 1.0, 0.06)
		lies.append({"id": tally[i][0], "lie": c, "under": under})

## The game's own card stands ready over the one that lies there: it takes the pointer, and is what you read once it is up.
func _reader(i: int, id: String, n: int, r: Rect2) -> void:
	var up := Vector2(UiCard.W, UiCard.H) * READ
	var to := Rect2(Vector2(clampf(r.get_center().x - up.x / 2.0, 8.0, 1592.0 - up.x), clampf(r.get_center().y - up.y / 2.0, 90.0, 930.0 - up.y)), up)
	var cv := UiCard.new()
	cv.setup(hub.main, -1, -1, id)
	cv.reward_cb = func(): pass
	cv.tooltip_text = "%s%s: %s" % [("%d copies. " % n) if n > 1 else "", Data.CARDS[id].name, Data.CARDS[id].text]
	cv.set_meta("no_flair", true)
	cv.set_meta("keys_reach", true)
	cv.modulate.a = 0.0
	var low := Vector2(r.size.x / UiCard.W, r.size.y / UiCard.H)
	cv.scale = low
	cv.position = r.position
	cv.base_y = r.position.y
	words.add_child(cv)
	var pose := func(yes: bool):
		if not is_instance_valid(cv) or i >= lies.size() or not is_instance_valid(lies[i].lie):
			return
		var lie: CardLie = lies[i].lie
		cv.scale = Vector2.ONE * READ if yes else low
		cv.base_y = (to.position.y + 18.0) if yes else r.position.y      # UiCard rises 18 under the pointer
		cv.position = to.position if yes else r.position
		dealt.z_index = 5 if yes else 0
		lie.z_index = 1 if yes else 0
		var tw := lie.raise(to if yes else Rect2(), 0.13 if yes else 0.16)
		if yes:
			tw.tween_callback(func():
				if is_instance_valid(cv) and cv._hover:
					cv.modulate.a = 1.0
					cv.z_index = 7)
		else:
			cv.modulate.a = 0.0
			cv.z_index = 0
	cv.mouse_entered.connect(func(): pose.call(true))
	cv.mouse_exited.connect(func(): pose.call(false))

func _at(v: float) -> void:
	super._at(v)
	if dealt != null:
		dealt.modulate.a = smoothstep(0.94, 1.0, u)
