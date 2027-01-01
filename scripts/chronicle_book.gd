class_name ChronicleBook
extends TipsBook
## The Chronicle, opened over a fight, a book of its own (Cole, 2026-12-31: "chronicle as a book of its own"): the company's day-book on a folded blanket
## (assets/art/ui/chronicle/book.webp, drawn by art/abbey_mock/ink3/table_chronicle.py). It opens at the last leaves: on the left the Ordo as it stands, on
## the right the newest of what has happened; what came before is found by turning back. Written and laid like the Tips book it is made from.

const ART := "res://assets/art/ui/chronicle/"
const MOST := 400                  # lines of the fight that are kept in it
const FS := 19
const HEAD := 44.0
const AIR := 14.0                  # above a round that begins under another's lines

var _pages: Array = []             # what has happened, a leaf each: [[words, is it a round's head, (continued)], ...]

static func lay(h: Node, close_: Callable) -> ChronicleBook:
	var b := ChronicleBook.new()
	b.host = h
	b.on_close = close_
	b.art = ART
	b.key = "log"
	b.z_index = 60
	h.add_child(b)
	return b

func _open_at() -> void:
	sec = "log"
	again(false)

func _tabs() -> void:
	pass

func _lets(_ev: InputEvent) -> bool:
	return false

## Written anew when the fight has gone on under it (a partner's round); it stays at the last leaves if it lay there.
func again(keep := true) -> void:
	var was_last := not keep or spread >= _spreads().size() - 1
	_cut()
	spread = _spreads().size() - 1 if was_last else mini(spread, _spreads().size() - 1)
	refresh()

func sections() -> Array:
	var out := []
	var n := _pages.size()
	var i := (n - 1) % 2                        # the older leaves lie in pairs up to the newest; an odd one begins on the right
	if i == 1:
		out.append(["", func(_x): pass, "What Has Happened", _past.bind(0)])
	while i < n - 1:
		out.append(["What Has Happened", _past.bind(i), "", _past.bind(i + 1)])
		i += 2
	out.append(["The Ordo as It Stands", _plan, "What Has Happened", _past.bind(n - 1)])
	return [["log", "Chronicle", out]]

## The fight's log cut into leaves from its last line back, so that the newest leaf is always full. A leaf that begins in the middle of a round says so.
func _cut() -> void:
	_pages = [[]]
	var log: Array = host.s.get("log", [])
	log = log.slice(maxi(0, log.size() - MOST))
	var room := FOOT - TOP - 14.0 - HEAD         # a head is always kept room for
	var y := 0.0
	for k in range(log.size() - 1, -1, -1):
		var t := String(log[k])
		var head := t.begins_with("\u2014")
		var high := HEAD + AIR if head else _high(t, W - 22.0, FS) + 6.0
		if y + high > room and not _pages[0].is_empty():
			_pages.push_front([])
			y = 0.0
		_pages[0].push_front([t, head])
		y += high
	var last := ""
	for g in _pages:
		if not g.is_empty() and not g[0][1] and last != "":
			g.push_front([last, true, "continued"])
		for q in g:
			if q[1]:
				last = q[0]

func _past(x: float, i: int) -> void:
	if _pages[i].is_empty():
		_text(body, "Nothing yet.", Vector2(x, TOP), W, 20, UiStyle.font_it, NOTE_C)
		return
	var y := TOP - 4.0
	for q in _pages[i]:
		if q[1]:
			if y > TOP:
				y += AIR
			_text(body, String(q[0]).replace("\u2014", "").strip_edges(), Vector2(x, y + 4.0), W, 26, UiStyle.font_bl, RUBRIC)
			if q.size() > 2:
				_text(body, q[2], Vector2(x, y + 2.0), W, 22, UiStyle.font_it, PEN, HORIZONTAL_ALIGNMENT_RIGHT)
			y += HEAD
		else:
			y += _say(q[0], Vector2(x + 22, y), W - 22.0, FS) + 6.0
	if _pages[i].all(func(q): return q[1]):          # the round has only begun: the leaf says so, and who keeps the book is drawn under it
		_text(body, "Nothing is written yet.", Vector2(x + 22, y), W - 22.0, 22, UiStyle.font_it, NOTE_C)
		_figure("keeper_lucan", Vector2(x + W * 0.5, FOOT - 14.0), 190.0)
		_ground(Vector2(x + W * 0.5, FOOT - 14.0), 120.0)

## What this round's Ordo will do, and what the foes still do after it (main.gd plan_told).
func _plan(x: float) -> void:
	var t: Dictionary = host.plan_told
	var y := TOP
	if t.is_empty():
		_begin("No card is set yet. Once you set one, what your whole Ordo will do is written here, and under it what the foes still do.", Vector2(x, y), W)
		return
	y += _say("[i]%s[/i]" % t.vigour, Vector2(x, y), W, 19) + 12.0
	var mine: Array = t.mine if not t.mine.is_empty() else ["[i]It changes nothing yet.[/i]"]
	var foes: Array = t.foes if not t.foes.is_empty() else ["[i]Nothing lands.[/i]"]
	var fs := 20
	var tall := func(f: int) -> float: return (mine + foes).reduce(func(a, q): return a + _high(_inked(q), W, f) + 8.0, 62.0)
	while fs > 13 and y + float(tall.call(fs)) > FOOT - 8.0:
		fs -= 1
	for q in mine:
		y += _say(_inked(q), Vector2(x, y), W, fs) + 8.0
	y += 12.0
	_text(body, "Then the foes", Vector2(x, y), W, 26, UiStyle.font_bl, RUBRIC)
	y += 42.0
	for q in foes:
		y += _say(_inked(q), Vector2(x, y), W, fs) + 8.0

## The summary's red and green, dark enough for a leaf.
func _inked(t: String) -> String:
	return t.replace("#9c3d2b", "#8a2015").replace("#4f7a3a", "#2c5a24")
