class_name TableScriptorium
extends TableView
## Brother Lucan's writing desk. The Codex lies open on the slope, a giant of a book: at the left what there is to read, at the right what was chosen.
## A leather tongue at the fore-edge opens each of its parts; those turned past lie at the left, as in any book. A lifted corner turns to more of a list.
## Where there is something to be done (a study, a tip to hear again) a slip of paper lies on the page. The Album lies shut beside it.
## Everything the panel did (ShopPanel._codex_*) is done here, in larger letters and without anything to scroll: a long account has a second part.

const PARTS := [["bestiary", "Bestiary"], ["ledger", "Ledger"], ["worlds", "The Worlds"], ["truth", "The Truth"], ["chronicle", "Chronicle"], ["lessons", "Tips"]]
const KINDS := {"foe": "foe", "elite": "elite", "boss": "ruler"}
const HEAD := "[color=#8a1a14]%s[/color]"      # a heading in an account, in red
const TOOLED := Color("f3d9a0")

var over := false            # the right-hand page shows the second part of a long account
var more := false            # there is a second part
var pages_n := 1             # how many leaves the list runs to, and the one that is open
var page_at := 0
var per := 14
var slip := {}               # what lies on the page to be done: {name, price, off, tip, cb}
var leaf: Leaf = null
var _was_at := ""            # part, list page and leaf as they were drawn last

## The book lies open at the foe the company met last.
func _ready() -> void:
	var met: Dictionary = Run.meta.get("codex", {}).get("foes", {})
	var foes := _foes()
	var last := ""
	for k in met:
		if foes.has(k) and Abbey.codex_depth(k) > 0:
			last = k
	if last != "":
		sel = {"kind": "foe", "key": last}
		page = foes.find(last)
	super._ready()

## Every foe of the worlds whose doors are open, in the order of the road.
static func _foes() -> Array:
	var foes := []
	var opened: Array = Run.meta.get("doors", ["drowned"])
	for wk in Data.STORY.order:
		if not (opened.has(wk) or Run.all_cleared()):
			continue
		var w: Dictionary = Data.WORLDS[wk]
		for k in w.foes + w.elites + w.bosses:
			if not foes.has(k):
				foes.append(k)
	return foes

static func goods(_kit: TableSet, _v := {}) -> Array:
	return []                # all of it lies in the room's own picture

func _part() -> int:
	for i in PARTS.size():
		if PARTS[i][0] == tab:
			return i
	return 0

func goods_now() -> Array:
	var J := kit.J
	var out := []
	var T: Dictionary = J.tabs
	var B: Dictionary = J.book
	var now := _part()
	for i in PARTS.size():
		var how := "on" if i == now else ("l" if i < now else "r")
		var w: float = T.on if i == now else T.w
		var y: float = T.y[i]
		var r := Rect2(float(B.x0) - float(T.wl), y - 4, float(T.wl) - 2, float(T.h) + 8) if how == "l" else Rect2(float(B.x1) + 2, y - 4, w - 2, float(T.h) + 8)
		var key: String = PARTS[i][0]
		var t := {"key": "tab:%s:%s" % [key, how], "place": "things", "id": "tab_%d_%s" % [i, how], "rect": r, "tongue": PARTS[i][1], "side": how}
		if i != now:
			t.cb = func(): _open_part(key)
		else:
			t.tip = "This part lies open."
		out.append(t)
	for q in ["a", "b", "c"]:          # each part has its own ivy and its own beast in the margins
		out.append({"key": "limning:%d%s" % [now, q], "place": "things", "id": "limning_%d%s" % [now, q]})
	var A: Dictionary = J.album
	var ar: Array = A.rect
	var at: Array = A.tag
	out.append({"key": "album", "place": "things", "id": "album", "rect": Rect2(ar[0], ar[1], ar[2], ar[3]), "tag": Rect2(at[0], at[1], at[2], at[3]), "name": "The Album", "price": 0, "fs": 19,
		"tip": "Every card of the order, set down leaf by leaf.", "cb": func(): open_album()})
	var d: float = J.curl.d
	if page_at > 0:
		out.append({"key": "back", "place": "things", "id": "curl_l", "rect": Rect2(J.curl.l[0] - 4, J.curl.l[1] - d - 4, d + 12, d + 10), "tip": "Turn back.", "cb": func(): _turn_list(-1)})
	if page_at < pages_n - 1:
		out.append({"key": "next", "place": "things", "id": "curl_r", "rect": Rect2(J.curl.r[0] - d - 8, J.curl.r[1] - d - 4, d + 12, d + 10), "tip": "Turn the leaf: the list goes on.", "cb": func(): _turn_list(1)})
	if not slip.is_empty():
		var s: Array = J.slip
		var sr := Rect2(s[0], s[1], s[2], s[3])
		out.append({"key": "slip", "place": "things", "id": "slip_%d" % (0 if slip.get("price", 0) > 0 else 1), "rect": sr.grow(3), "tag": sr, "name": slip.name, "price": slip.get("price", 0), "fs": 20, "off": slip.get("off", false), "tip": slip.tip, "cb": slip.cb})
	var ostia := int(Run.meta.ostia)
	out.append({"key": "dish", "place": "things", "id": _heap(purse_shown if purse_shown >= 0 else ostia), "rect": Rect2(J.dish[0] - 74, J.dish[1] - 60, 148, 120), "tip": "Your ostia: %d. Lead wafers of the order, the abbey's coin." % ostia})
	out.append({"key": "till", "place": "things", "id": _till(), "rect": Rect2(J.till[0] - 68, J.till[1] - 44, 136, 88), "tip": "Lucan's pounce box. What a study costs goes in; the order buys his vellum with it."})
	return out

func _aim(b: Button, w: Dictionary) -> void:
	super._aim(b, w)
	b.set_meta("tongue", w.has("tongue"))
	if not w.has("tongue"):
		return
	var lit: bool = w.side == "on"
	var x := 6.0 if w.side == "l" else 2.0
	var fs := 20                 # one size for the set
	for t in PARTS:
		fs = mini(fs, _fit_fs(t[1], float(kit.J.tabs.wl) - 14.0, 20, 14))
	var l := _lbl(w.tongue, Vector2(x, 2), Vector2(b.size.x - 8.0, b.size.y - 4), fs, UiStyle.font_sc, Color("ffe9b8") if lit else TOOLED, HORIZONTAL_ALIGNMENT_CENTER, b)
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.autowrap_mode = TextServer.AUTOWRAP_OFF
	l.add_theme_color_override("font_outline_color", Color("1c0d08"))
	l.add_theme_constant_override("outline_size", 5)

func _over(b: Button, on: bool) -> void:
	super._over(b, on)
	if b != null and b.get_meta("tongue", false):
		for l in b.find_children("*", "Label", true, false):
			(l as Label).add_theme_color_override("font_color", Color("fff3d0") if on else TOOLED)

# ================================================================== turning
func _open_part(k: String) -> void:
	var from := _part()
	_turn(func():
		tab = k
		page = 0
		over = false
		sel = {}, 1 if _index_of(k) > from else -1)

func _index_of(k: String) -> int:
	for i in PARTS.size():
		if PARTS[i][0] == k:
			return i
	return 0

func _turn_list(d: int) -> void:
	if page_at + d < 0 or page_at + d >= pages_n:
		return
	_turn(func(): page = (page_at + d) * per, d)

## A long account has two parts; the list beside it stays, so no leaf is turned.
func _turn_over() -> void:
	Sfx.play("ui.toggle")
	over = not over
	refresh()

## A leaf is taken by its edge and laid over; `what` changes the page meanwhile.
func _turn(what: Callable, d: int) -> void:
	Sfx.play("ui.tab")
	if still_eye() or u < 1.0 or going != 0:
		what.call()
		refresh()
		return
	if leaf != null:
		leaf.queue_free()
	var was := Leaf.taken(self, d)
	what.call()
	refresh()
	leaf = was
	if leaf != null:
		add_child(leaf)

func choose(s: Dictionary) -> void:
	sel = s
	over = false
	refresh()

func _gui_input(ev: InputEvent) -> void:
	super._gui_input(ev)
	if going == 0 and ev is InputEventMouseButton and ev.pressed and leaf == null:
		if ev.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			_turn_list(1)
		elif ev.button_index == MOUSE_BUTTON_WHEEL_UP:
			_turn_list(-1)

func open_album(section := "") -> void:
	if album != null:
		return
	super.open_album(section)
	album.z_index = 6         # over what is written here and what is lifted

func refresh() -> void:
	# what is written says what lies on the page (a slip, a corner), so it is reckoned before the things are laid
	slip = {}
	more = false
	pages_n = 1
	page_at = 0
	for c in words.get_children():      # a card is printed over some frames: it goes when that is done
		if c is CardLie:
			c.reparent(self)
			c.visible = false
			c.create_tween().tween_callback(c.queue_free).set_delay(0.5)
	super.refresh()
	_settle(goods_now())
	if u < 1.0:
		_at(u)

# ================================================================== the writing
func _write() -> void:
	call("_page_" + tab)

func _lp() -> Array: return kit.J.left
func _rp() -> Array: return kit.J.right

func _t(text: String, pos: Vector2, sz: Vector2, fs: int, font: FontFile, col: Color, align := HORIZONTAL_ALIGNMENT_LEFT) -> Label:
	return _lbl(text, pos, sz, fs, font, col, align, words)

func _title(text: String, p: Array, fs := 36) -> void:
	while fs > 24 and UiStyle.font_bl.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > p[2]:
		fs -= 1
	_t(text, Vector2(p[0], p[1] - 2 + (36 - fs) / 2), Vector2(p[2], 48), fs, UiStyle.font_bl, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)

func _under(text: String, p: Array, y := 45.0, fs := 17) -> void:
	while fs > 15 and UiStyle.font_it.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > p[2]:
		fs -= 1
	_t(text, Vector2(p[0], p[1] + y), Vector2(p[2], 24), fs, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)

func _quiet(text: String) -> void:      # what an empty page says
	var r := _rp()
	_t(text, Vector2(r[0] + 40, r[1] + 230), Vector2(r[2] - 80, 110), 22, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)

func _prose(text: String, r: Rect2, fs: int, col := INK) -> RichTextLabel:
	var l := _rich(text, r.position, r.size, fs, col)
	l.reparent(words, false)
	l.add_theme_constant_override("line_separation", 1)
	return l

## Paragraphs set into `r`; what does not go in is its second part (`r2`, the whole page), and a hand at the foot shows the way there.
func _flow(paras: Array, r: Rect2, r2: Rect2, fs: int, big := 0) -> void:
	var l := _prose("\n".join(paras), r2 if over else r, fs)
	while not over and fs < big and _tall_at(l, paras, fs + 1) <= r.size.y:      # a short page is written larger
		fs += 1
	if not over:
		_tall_at(l, paras, fs)
	var n := paras.size()
	while n > 1 and _tall(l, paras.slice(0, n)) > r.size.y:
		n -= 1
	more = n < paras.size()
	if not more:
		over = false
		l.text = "\n".join(paras)
		l.position = r.position
		l.size = r.size
		return
	while n > 1 and paras[n - 1] == "":
		n -= 1
	# a heading is not left alone at the foot
	if n > 1 and String(paras[n - 1]).begins_with(HEAD.left(8)):
		n -= 1
	var rest := paras.slice(n)
	while not rest.is_empty() and rest[0] == "":
		rest.pop_front()
	l.text = "\n".join(rest if over else paras.slice(0, n))
	l.position = r2.position if over else r.position
	l.size = r2.size if over else r.size

func _tall_at(l: RichTextLabel, p: Array, fs: int) -> float:
	for k in ["normal_font_size", "italics_font_size", "bold_font_size"]:
		l.add_theme_font_size_override(k, fs)
	return _tall(l, p)

func _tall(l: RichTextLabel, p: Array) -> float:
	l.size = Vector2(l.size.x, 10)
	l.text = "\n".join(p)
	return l.get_content_height()

func _overleaf(y: float) -> void:
	if not more:
		return
	var r := _rp()
	var b := Button.new()
	b.text = "from the beginning" if over else "it goes on"
	b.add_theme_font_size_override("font_size", 20)
	b.focus_mode = Control.FOCUS_NONE
	b.tooltip_text = "Back to the first part of it." if over else "The rest of what is written of it."
	b.size = Vector2(230, 36)
	b.position = Vector2(r[0] if over else r[0] + r[2] - 230, y)
	Ink.link(b, true, false, not over)
	b.pressed.connect(_turn_over)
	words.add_child(b)

## A list on the left-hand page, a line to an entry; the leaves it runs to are turned by the corners.
func _list(items: Array, y0: float, rows: int, pitch: float, label: Callable, pick: Callable, is_sel: Callable) -> void:
	var p := _lp()
	per = rows
	pages_n = maxi(1, ceili(items.size() / float(rows)))
	page_at = clampi(page / rows, 0, pages_n - 1)
	var a := page_at * rows
	for i in range(a, mini(items.size(), a + rows)):
		var it = items[i]
		var y: float = p[1] + y0 + (i - a) * pitch
		var b := _row(Vector2(p[0] - 4, y), Vector2(p[2] + 8, pitch - 1), func(): pick.call(it), is_sel.call(it))
		b.reparent(words, false)
		var lab: Array = label.call(it)
		var how: String = lab[3] if lab.size() > 3 else ""
		var rw: float = UiStyle.font_it.get_string_size(lab[2], HORIZONTAL_ALIGNMENT_LEFT, -1, 17).x + 4.0
		if how != "":
			rw = _stands(how, Rect2(p[0], y, p[2] - 8, pitch - 2), {"text": lab[2], "of": lab[4], "need": lab[5] if lab.size() > 5 else 2})
		var nw: float = p[2] - 30.0 - rw
		var fs := _fit_fs(lab[0], nw, 21, 17)
		var n := _t(lab[0], Vector2(p[0] + 12, y), Vector2(nw, pitch - 2), fs, UiStyle.font_sc, lab[1])
		n.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		if how != "":
			continue
		var e := _t(lab[2], Vector2(p[0] + p[2] - 8 - rw, y + 1), Vector2(rw, pitch - 2), 17, UiStyle.font_it, TODO_INK, HORIZONTAL_ALIGNMENT_RIGHT)
		e.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	if pages_n > 1:
		_t("leaf %d of %d" % [page_at + 1, pages_n], Vector2(p[0] + p[2] / 2.0 - 90, p[1] + p[3] - 32), Vector2(180, 26), 17, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)

func _page_bestiary() -> void:
	var l := _lp()
	var r := _rp()
	var foes := _foes()
	var seen := foes.filter(func(k): return Abbey.codex_depth(k) > 0).size()
	_title("Bestiary", l)
	_under("%d of %d entries begun" % [seen, foes.size()], l)
	_list(foes, 74, 14, 40, func(k):
		var d := Abbey.codex_depth(k)
		return [Data.ENEMIES[k].name, INK, "%s · met %d" % [KINDS.get(Data.ENEMIES[k].get("tier", "foe"), "foe"), int(Abbey.codex_foe(k)[0])]] if d > 0 else ["· unrecorded ·", Color("513c27"), ""],
		func(k): choose({"kind": "foe", "key": k}), func(k): return sel.get("key", "") == k)
	if sel.get("kind", "") != "foe":
		_quiet("Brother Lucan writes down everything the company meets. Choose an entry.")
		return
	var k: String = sel.key
	var e: Dictionary = Data.ENEMIES[k]
	var d := Abbey.codex_depth(k)
	if d == 0:
		_quiet("No one has come back from meeting this.")
		return
	var fk: Array = Abbey.codex_foe(k)
	_title(e.name, r)
	_under("%s · %s · met %d, slain %d" % [Data.WORLDS.get(e.world, {}).get("name", "The Crypt"), KINDS.get(e.get("tier", "foe"), "foe"), int(fk[0]), int(fk[1])], r)
	var paras: Array = Array(_codex_moves(e, d).split("\n")).map(func(t): return HEAD % t if t in ["[b]Moves[/b]", "[b]Traits[/b]", "[b]Phases[/b]"] else t)
	var foot := 620.0 if d >= 3 else 588.0
	var tall := 0.0              # what the account leaves free goes to the drawing
	if not over:
		var probe := _prose("", Rect2(r[0] + 4, 0, r[2] - 8, 10), 18)
		tall = clampf(foot - 322 - 40 - _tall(probe, paras), 0.0, 96.0)
		probe.free()
		_figure(k, d, Rect2(r[0], r[1] + 78, 240, 232 + tall))
		var x: float = r[0] + 256
		var w: float = r[2] - 256
		var y: float = r[1] + 78
		var facts := [["Health", int(e.hp)], ["Armor", int(e.armor)]]
		if int(e.get("ward", 0)) > 0:
			facts.append(["Ward", int(e.ward)])
		var fx := x
		for f in facts:
			_t(f[0], Vector2(fx, y), Vector2(84, 24), 18, UiStyle.font_sc, BROWN)
			_t(str(f[1]), Vector2(fx, y + 20), Vector2(76, 36), 28, UiStyle.font_sc, INK)
			fx += 84
		var lore: String = "[i]%s[/i]" % e.get("lore", "") if d >= 2 else "[i][color=#5a4030]Slay one, and Lucan can write what it is and what it does.[/color][/i]"
		_prose(lore, Rect2(x, y + 66, w, 172), 19)
	_flow(paras, Rect2(r[0] + 4, r[1] + 320 + tall, r[2] - 8, foot - 320 - tall - (0 if tall > 0.0 else 40)), Rect2(r[0] + 4, r[1] + 84, r[2] - 8, foot - 84 - 40), 18, 21)
	if more:       # the hand takes a line of its own at the foot
		_overleaf(r[1] + foot - 38)
	if d >= 3:
		var res: Dictionary = e.get("resist", {})
		var parts := []
		for el in res:
			var how := str(res[el])
			if res[el] is float or res[el] is int:
				how = "resist" if float(res[el]) < 1.0 else "weak"
			parts.append(String({"resist": "it resists %s", "weak": "it is weak to %s", "immune": "%s does nothing"}.get(how, "%s: " + how)) % str(el).capitalize())
		var c := _t("Courses: " + (("; ".join(parts) + ".") if not parts.is_empty() else "no element troubles it more than another."), Vector2(r[0] + 46, r[1] + 624), Vector2(r[2] - 92, 50), 18, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)
		c.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		c.add_theme_constant_override("line_spacing", -4)
	else:
		_t("Its courses%s are unknown: slay %d, or commission a study." % [" and phases" if not e.get("phases", []).is_empty() else "", int(Abbey.A.scriptorium.reveal_kills)], Vector2(r[0], r[1] + 594), Vector2(r[2], 26), 17, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
		var cost := int(Abbey.A.scriptorium.study)
		slip = {"name": "Commission a study", "price": cost, "off": int(Run.meta.ostia) < cost, "tip": "Lucan writes out everything the order knows of it." + ("" if int(Run.meta.ostia) >= cost else " You have not the ostia for it."), "cb": func(): act(Abbey.study(k))}

## Lucan's drawing of a foe, in his brown ink on the page; a shadow of it only, until one has been slain.
func _figure(k: String, d: int, r: Rect2) -> void:
	var fp := "res://assets/art/rigs_li/%s/full.webp" % k
	if not ResourceLoader.exists(fp):
		fp = "res://assets/art/rigs/%s/full.png" % k
	if not ResourceLoader.exists(fp):
		return
	var dr := TextureRect.new()
	var tx: Texture2D = load(fp)
	dr.texture = tx
	var J: Dictionary = Lighting._json("res://data/rigs_li/%s.json" % k)      # how much of its sheet the drawing fills
	if fp.contains("rigs_li") and J.has("ink") and J.has("canvas"):
		var at := AtlasTexture.new()
		at.atlas = tx
		var q := Vector2(tx.get_width() / float(J.canvas[0]), tx.get_height() / float(J.canvas[1]))
		at.region = Rect2(J.ink[0] * q.x, J.ink[1] * q.y, (J.ink[2] - J.ink[0]) * q.x, (J.ink[3] - J.ink[1]) * q.y).grow(4)
		dr.texture = at
	dr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	dr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	dr.position = r.position
	dr.size = r.size
	dr.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	var m := ShaderMaterial.new()
	m.shader = SEPIA
	m.set_shader_parameter("known", 1.0 if d >= 2 else 0.0)
	dr.material = m
	dr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	words.add_child(dr)
const SEPIA := preload("res://shaders/codex_sepia.gdshader")

func _page_ledger() -> void:
	var l := _lp()
	var r := _rp()
	var all := Unlocks.ledger(ledger_cls)
	var earned := all.filter(func(id): return not Unlocks.is_locked(id)).size()
	_title("Ledger", l)
	_under("%d of %d cards earned" % [earned, all.size()], l)
	var n := body.get_child_count()
	_calling_row(Vector2(l[0], l[1] + 66), l[2], Data.CLASS_ORDER.filter(func(k): return Unlocks.ledger(k).size() > 0), ledger_cls, func(k): _turn(func(): ledger_cls = k; page = 0; over = false; sel = {}, 1))
	for c in body.get_children().slice(n):
		c.reparent(words, false)
	_list(all, 124, 12, 42, func(id):
		var t: Dictionary = Unlocks.tasks()[id]
		var locked := Unlocks.is_locked(id)
		var right := "earned"
		if locked:
			right = "a mystery" if t.get("mystery", false) else ("best %d / %d" if String(t.kind) == "fight" else "%d / %d") % [mini(Unlocks.progress(t), int(t.need)), int(t.need)]
		return [Data.CARDS[id].name, TODO_INK if locked else INK, right, "done" if not locked else ("" if t.get("mystery", false) else "todo"), Unlocks.progress(t) / float(maxi(1, int(t.need))), int(t.need)],
		func(id): choose({"kind": "card", "id": id}), func(id): return sel.get("id", "") == id)
	if sel.get("kind", "") != "card":
		_quiet("Every deed of the order is written here, and what it earns. Choose a card.")
		return
	var id: String = sel.id
	var t: Dictionary = Unlocks.tasks()[id]
	var locked := Unlocks.is_locked(id)
	var mystery: bool = locked and t.get("mystery", false)
	_title(Data.CARDS[id].name, r)
	var tier: String = {"early": "Early", "progress": "Steady", "hard": "Hard"}.get(String(t.get("tier", "")), "")
	_under("%s · %s%s" % [Data.HEROES[t.cls].name, (tier + " task · ") if tier != "" else "", "earned" if not locked else "not yet earned"], r)
	# the card itself, laid on the page
	var c := CardLie.new()
	stand.add_child(c)          # a card that lies on the page, not a drawing of one
	var cam := Slope.new(kit)
	var L0: Array = kit.J.light.lamps[0][0]
	c.lay(self, id, {"cam": cam, "at": cam.on(Vector2(r[0] + r[2] / 2.0, r[1] + 272), 0.0585), "yaw": 0.012, "w": 0.345, "light": {"lamp": cam.flat(Vector3(L0[0], L0[1], L0[2])), "color": Color("ffe6bd"), "power": 1.06, "reach": 3.0, "fill": 0.42}})
	if locked:
		c.modulate = Color(0.56, 0.51, 0.46)      # it still lies in Lucan's locked press: this is his copy of it
	var y: float = r[1] + 486
	if mystery:
		_prose("[center][i]“%s”[/i][/center]" % t.get("hint", ""), Rect2(r[0] + 14, y, r[2] - 28, 90), 21)
		_t("A mystery: Lucan has only rumour of what earns it.", Vector2(r[0], y + 112), Vector2(r[2], 28), 18, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_CENTER)
	else:
		_prose("[center]%s[/center]" % t.text, Rect2(r[0] + 14, y, r[2] - 28, 90), 21)
		var p: int = mini(Unlocks.progress(t), int(t.need))
		var line := "Earned." if not locked else ("Done once: not yet." if int(t.need) == 1 else "%d of %d · %d to go" % [p, int(t.need), int(t.need) - p])
		if locked and String(t.kind) == "fight":
			line = "Best in one fight so far: %d of %d" % [p, int(t.need)]
		_t(line, Vector2(r[0], y + 108), Vector2(r[2], 30), 21, UiStyle.font_sc, RUBRIC if locked else INK, HORIZONTAL_ALIGNMENT_CENTER)

func _page_worlds() -> void:
	var l := _lp()
	var r := _rp()
	var ws: Array = Data.STORY.order
	_title("The Worlds", l)
	_under("%d of %d cleared" % [Run.meta.get("cleared", []).size(), ws.size()], l)
	_list(ws, 74, 15, 38, func(wk):
		var open: bool = Run.door_open(wk)
		return ["%s · %s" % [ROMAN[ws.find(wk)], Data.WORLDS[wk].name if open else "Sealed"], INK if open else Color("513c27"), "cleared" if Run.meta.cleared.has(wk) else ("open" if open else "")],
		func(wk): choose({"kind": "world", "key": wk}), func(wk): return sel.get("key", "") == wk)
	if sel.get("kind", "") != "world":
		_quiet("Fifteen doors, one road. Choose a world.")
		return
	var wk: String = sel.key
	var w: Dictionary = Data.WORLDS[wk]
	if not Run.door_open(wk):
		_title("Sealed", r)
		_quiet("Clear %s to open it." % Data.WORLDS[Run.prev_on_road(wk)].name)
		return
	_title(w.name, r)
	_under("Act %s, %s" % [ROMAN[int(w.act) - 1], w.act_name], r)
	_under("%s and %s · %s" % [str(w.pair[0]).capitalize(), str(w.pair[1]).capitalize(), w.conjunction], r, 66)
	_miniature("nave" if wk == "drowned" else String(w.rooms[0]), Rect2(r[0] + 6, r[1] + 106, r[2] - 12, 244))
	_prose("%s\n\n[color=#7a2a1a][i]The road: %s[/i][/color]" % [w.blurb, w.lead], Rect2(r[0] + 8, r[1] + 368, r[2] - 16, 230), 21)
	var rulers: Array = w.bosses.map(func(k): return Data.ENEMIES[k].name if Abbey.codex_depth(k) > 0 else "unrecorded")
	_t(("Rulers: " if rulers.size() > 1 else "Ruler: ") + ", ".join(rulers), Vector2(r[0], r[1] + 606), Vector2(r[2], 60), 20, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER)

## The limner's small picture of a place, laid on the vellum in thin colour.
func _miniature(room: String, r: Rect2) -> void:
	var fp := "res://assets/art/hub/vistas/%s.webp" % room
	if not ResourceLoader.exists(fp):
		return
	var tx: Texture2D = load(fp)
	var at := AtlasTexture.new()
	at.atlas = tx
	var h := float(tx.get_height())
	var w := h * r.size.x / r.size.y
	at.region = Rect2((tx.get_width() - w) / 2.0, 0, w, h)
	var t := TextureRect.new()
	t.texture = at
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.position = r.position
	t.size = r.size
	t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var m := ShaderMaterial.new()
	m.shader = MINIATURE
	m.set_shader_parameter("noise", UiFlair.NOISE)
	var ts := tx.get_size()
	m.set_shader_parameter("part", Vector4(at.region.position.x / ts.x, 0.0, at.region.size.x / ts.x, 1.0))
	m.set_shader_parameter("size", r.size)
	t.material = m
	words.add_child(t)
const MINIATURE := preload("res://shaders/codex_miniature.gdshader")

func _page_truth() -> void:
	var l := _lp()
	var r := _rp()
	var ws: Array = Data.STORY.order
	var cl: Array = Run.meta.get("cleared", [])
	_title("Pages of the Truth", l)
	_under("%d of %d written" % [ws.filter(func(k): return cl.has(k)).size(), ws.size()], l)
	_list(ws, 74, 15, 38, func(wk): return ["Page %s" % ROMAN[ws.find(wk)], INK if cl.has(wk) else Color("513c27"), "written" if cl.has(wk) else "blank"],
		func(wk): choose({"kind": "page", "key": wk}), func(wk): return sel.get("key", "") == wk)
	if sel.get("kind", "") != "page":
		_quiet("Every Tooth brought home, Lucan writes one sentence more.")
		return
	var wk: String = sel.key
	_title("Page %s" % ROMAN[ws.find(wk)], r)
	if cl.has(wk):
		_prose("[i]%s[/i]" % UiFlair.initial(Abbey.A.pages[wk], 58), Rect2(r[0] + 22, r[1] + 96, r[2] - 44, 520), 27)
	else:
		_quiet("The page is ruled and blank. Its Tooth is still out in the worlds.")

func _page_chronicle() -> void:
	var l := _lp()
	var r := _rp()
	var m: Dictionary = Run.meta
	_title("The Chronicle", l)
	var y: float = l[1] + 84
	for f in [["Descents begun", str(int(m.get("runs", 0)))], ["Worlds cleared", "%d of 15" % m.get("cleared", []).size()], ["Deepest step", str(int(m.get("best_depth", 0)))],
			["Victories", str(int(m.get("wins", 0)))], ["Cards set down by Lucan", str(m.codex.cards.size())], ["Foes recorded", str(m.codex.foes.size())]]:
		_t(f[0], Vector2(l[0] + 26, y), Vector2(320, 34), 24, UiStyle.font_sc, INK)
		_t(f[1], Vector2(l[0] + l[2] - 176, y), Vector2(150, 34), 24, UiStyle.font_sc, RUBRIC, HORIZONTAL_ALIGNMENT_RIGHT)
		y += 54
	_title("The Guests", r)
	y = r[1] + 58
	for h in m.roster.slice(0, 10):
		var t := "%s, %s" % [h.name, _hero_line(h)]
		var fs := 19
		while fs > 16 and UiStyle.font_rm.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > r[2] - 12:
			fs -= 1
		_t(t, Vector2(r[0] + 6, y), Vector2(r[2] - 12, 28), fs, UiStyle.font_rm, INK)
		var dn := int(h.get("descents", 0))
		_t("1 descent" if dn == 1 else "%d descents" % dn, Vector2(r[0] + 6, y + 25), Vector2(r[2] - 12, 24), 17, UiStyle.font_it, BROWN)
		y += 61

func _page_lessons() -> void:
	var l := _lp()
	var r := _rp()
	var ids: Array = Tutor.data().get("order", [])
	_title("Tips", l)
	_under("%d of %d seen" % [ids.filter(func(id): return Tutor.is_done(id)).size(), ids.size()], l)
	var on := Tutor.enabled()
	var lw: float = UiStyle.font_sc.get_string_size("Tips:", HORIZONTAL_ALIGNMENT_LEFT, -1, 21).x
	var ow: float = UiStyle.font_it.get_string_size("on  ·  off", HORIZONTAL_ALIGNMENT_LEFT, -1, 21).x + 30.0
	var lx: float = l[0] + (l[2] - lw - 12.0 - ow) / 2.0
	_t("Tips:", Vector2(lx, l[1] + 66), Vector2(lw + 4, 30), 21, UiStyle.font_sc, BROWN)
	Ink.choice_row(words, Vector2(lx + lw + 12.0, l[1] + 62), [[true, "on", "Each tip plays once, when its moment comes."], [false, "off", "When off, no tip plays."]], on, func(v): Tutor.set_enabled(v); refresh(), 21, false, "·")
	_list(ids, 108, 13, 40, func(id):
		var t := Tutor.lesson_of(id)
		return [t.get("title", id), INK if Tutor.is_done(id) else Color("513c27"), t.get("group", "")],
		func(id): choose({"kind": "lesson", "id": id}), func(id): return sel.get("id", "") == id)
	if sel.get("kind", "") != "lesson":
		_quiet("Every tip, at more length. Choose one.")
		return
	var id: String = sel.id
	var t := Tutor.lesson_of(id)
	_title(t.get("title", id), r)
	_under("%s · %s" % [Tutor.speaker(String(t.get("speaker", ""))), t.get("group", "")], r)
	var parts := []
	var generic := {"{card}": "a card", "{card_id}": "", "{foe}": "The foe", "{foe_id}": "", "{elem}": "a course", "{elem2}": "another course", "{hero}": "A hero", "{hero_id}": ""}
	for m in t.get("more", []):
		var s := Tutor.keys_in(String(m))
		for k in generic:
			s = s.replace(k, generic[k])
		if not parts.is_empty():
			parts.append("")
		parts.append(s)
	var box := Rect2(r[0] + 6, r[1] + 88, r[2] - 12, 486)
	_flow(parts, box, box, 20, 22)
	_overleaf(r[1] + 578)
	slip = {"name": "Play it again", "price": 0, "tip": "Plays the next time you reach it (a room, a screen, or a moment in a fight).", "cb": func(): Tutor.replay(id); act("It will play again the next time its moment comes.")}

# ================================================================== the slope
## The table's camera for what lies on the slope: x across, y out of the wood, z up it, metres. (table_scriptorium.py builds the desk in the same measure.)
class Slope:
	var cam: TableSet.Cam
	var o: Vector3
	var n: Vector3
	var v: Vector3

	func _init(k: TableSet) -> void:
		cam = k.table
		var s: Dictionary = k.J.slope
		var a := deg_to_rad(float(s.deg))
		o = Vector3(0, s.y0, s.z0)
		n = Vector3(0, cos(a), -sin(a))
		v = Vector3(0, sin(a), cos(a))

	func see(p: Vector3) -> Vector2:
		return cam.see(o + Vector3(p.x, 0, 0) + n * p.y + v * p.z)

	func flat(w: Vector3) -> Vector3:
		var q := w - o
		return Vector3(q.x, q.dot(n), q.dot(v))

	## the point at height h over the wood that the stage pixel s sees
	func on(s: Vector2, h: float) -> Vector3:
		var d: Vector3 = cam._r * ((s.x - 800.0) / cam.fl) + cam._u * (-(s.y - cam.hz) / cam.fl) + cam._f
		var e := o + n * h
		var p := cam.eye + d * ((e - cam.eye).dot(n) / d.dot(n))
		return flat(p)

# ================================================================== a leaf on its way over
## The page as it was, taken by its edge: it rises, bends, and falls on the other side with its bare back up. Under it the book is already as it will be.
class Leaf:
	extends Node2D
	const T := 0.46
	const N := 26
	var d := 1                  # 1: from right to left
	var t := 0.0
	var gone: Texture2D         # the window as it was
	var win: Rect2
	var vellum: Texture2D
	var B: Dictionary
	var host: TableScriptorium

	static func taken(h: TableScriptorium, dir: int) -> Leaf:
		var img := h.get_viewport().get_texture().get_image()
		if img == null or img.is_empty():
			return null
		var l := Leaf.new()
		l.host = h
		l.d = dir
		l.gone = ImageTexture.create_from_image(img)
		l.win = Stage.window_in(h)
		l.vellum = h.kit.tex(h.kit.dir() + "table.webp")
		l.B = h.kit.J.book
		l.z_index = 4
		return l

	func _process(dt: float) -> void:
		t += minf(dt, 0.04) / T
		if t >= 1.45:
			if is_instance_valid(host) and host.leaf == self:
				host.leaf = null
			queue_free()
			return
		queue_redraw()

	static func _e(x: float) -> float:
		var q := clampf(x, 0.0, 1.0)
		return q * q * (3.0 - 2.0 * q)

	func _was(p: Vector2) -> Vector2:
		return (p - win.position) / win.size

	func _bare(p: Vector2) -> Vector2:      # the still picture is 2400 x 1250 about the stage's middle
		return Vector2((p.x + 400.0) / 2400.0, (p.y + 125.0) / 1250.0)

	func _draw() -> void:
		var g := float(B.gutter)
		var y0 := float(B.y0)
		var y1 := float(B.y1)
		var w := (float(B.x1) - g) if d > 0 else (g - float(B.x0))
		var w2 := (g - float(B.x0)) if d > 0 else (float(B.x1) - g)
		var far := g - d * w2       # the edge it falls toward
		if t >= 1.0:                # it lies: bare vellum, on which the writing comes up
			var a := 1.0 - _e((t - 1.0) / 0.45)
			_quad(far, g, y0, y1, vellum, true, Color(1, 1, 1, a))
			return
		# the sheet: hinged at the gutter, its free edge a little behind
		var a0 := PI * _e(t * 1.12)
		var a1 := PI * _e(t * 1.30 - 0.30)
		var X := PackedFloat32Array([0.0])
		var H := PackedFloat32Array([0.0])
		for i in N:
			var a := lerpf(a0, a1, (i + 0.5) / N)
			X.append(X[i] + cos(a) / N)
			H.append(H[i] + sin(a) / N)
		# what the leaf has not yet covered on the far side is still the old page
		var reach := 0.0
		for i in N + 1:
			reach = maxf(reach, -X[i])
		var cut := g - d * minf(reach, 1.0) * w2
		if absf(cut - far) > 1.0:
			_quad(far, cut, y0, y1, gone, false, Color.WHITE)
		# its shadow on both sides
		var tall: float = H[N / 2 + 6]
		for s in [1, -1]:
			var e := 0.0
			for i in N + 1:
				e = maxf(e, X[i] * s)
			if e > 0.01:
				var x: float = g + d * s * e * w
				var o: float = x + d * s * (20.0 + 120.0 * tall)
				var dark := Color(0.05, 0.03, 0.02, 0.42 * minf(1.0, tall * 2.0))
				var none := Color(dark, 0.0)
				var lim: float = g + d * s * (w if s > 0 else w2)
				o = clampf(o, minf(g, lim), maxf(g, lim))
				draw_polygon(PackedVector2Array([Vector2(g, y0), Vector2(x, y0), Vector2(x, y1), Vector2(g, y1)]), PackedColorArray([dark, dark, dark, dark]))
				draw_polygon(PackedVector2Array([Vector2(x, y0), Vector2(o, y0), Vector2(o, y1), Vector2(x, y1)]), PackedColorArray([dark, none, none, dark]))
		for front in [false, true]:
			for i in N:
				if (X[i + 1] > X[i]) != front:
					continue
				var q := PackedVector2Array([_up(g + d * X[i] * w, y0, H[i] * w), _up(g + d * X[i + 1] * w, y0, H[i + 1] * w), _up(g + d * X[i + 1] * w, y1, H[i + 1] * w), _up(g + d * X[i] * w, y1, H[i] * w)])
				var s0 := float(i) / N
				var s1 := float(i + 1) / N
				var c := absf(X[i + 1] - X[i]) * N          # how squarely it faces the lamp
				var lit := lerpf(0.50, 1.0, c) if front else lerpf(0.42, 0.97, c)
				var col := Color(lit, lit * 0.985, lit * 0.96)
				var uv := PackedVector2Array()
				if front:
					for p in [Vector2(g + d * s0 * w, y0), Vector2(g + d * s1 * w, y0), Vector2(g + d * s1 * w, y1), Vector2(g + d * s0 * w, y1)]:
						uv.append(_was(p))
				else:
					for p in [Vector2(g - d * s0 * w2, y0), Vector2(g - d * s1 * w2, y0), Vector2(g - d * s1 * w2, y1), Vector2(g - d * s0 * w2, y1)]:
						uv.append(_bare(p))
				draw_primitive(q, PackedColorArray([col, col, col, col]), uv, gone if front else vellum)
		var e0 := _up(g + d * X[N] * w, y0, H[N] * w)
		var e1 := _up(g + d * X[N] * w, y1, H[N] * w)
		draw_line(e0, e1, Color("2a1c10"), 1.6, true)
		draw_line(_up(g, y0, 0), e0, Color(0.16, 0.10, 0.06, 0.0), 1.0)

	## nearer the eye is larger
	func _up(x: float, y: float, h: float) -> Vector2:
		var k := 1800.0 / (1800.0 - h)
		return Vector2(800.0 + (x - 800.0) * k, 500.0 + (y - 500.0) * k)

	func _quad(xa: float, xb: float, y0: float, y1: float, tx: Texture2D, bare: bool, c: Color) -> void:
		var q := PackedVector2Array([Vector2(xa, y0), Vector2(xb, y0), Vector2(xb, y1), Vector2(xa, y1)])
		var uv := PackedVector2Array()
		for p in q:
			uv.append(_bare(p) if bare else _was(p))
		draw_primitive(q, PackedColorArray([c, c, c, c]), uv, tx)
