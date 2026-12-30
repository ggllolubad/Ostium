class_name FightSheets
extends RefCounted
## The sheets read over a fight: the Paths, the Conjunctions and the Chronicle's two leaves (main.gd opens and closes
## them). Each has its title at the head, how to put it away beside it, and its matter in columns.

const PAD := Vector2(38, 28)

## A sheet of parchment over the fight with its title and how to close it; `body` is where the matter goes. A click
## anywhere on it calls `close`.
static func _sheet(host: Node, title: String, how: String, key: String, w: float, close: Callable) -> Array:
	UiStyle.load_fonts()
	var p := Panel.new()
	p.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14))
	p.z_index = 60
	p.mouse_filter = Control.MOUSE_FILTER_STOP
	p.gui_input.connect(func(ev): if ev is InputEventMouseButton and ev.pressed: close.call())
	host.add_child(p)
	p.size.x = w
	_label(p, title, PAD + Vector2(0, -8), 360.0, 34, UiStyle.font_bl, UiStyle.RED_D)
	_label(p, "Click, or press %s, to close" % key, Vector2(w - PAD.x - 420.0, PAD.y + 4), 420.0, 17, UiStyle.font_it, UiStyle.BROWN).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	var y := PAD.y + 42.0
	if how != "":
		var r := _rich(p, how, Vector2(PAD.x, y), w - PAD.x * 2.0, 17)
		y += r.size.y + 12.0
	_line(p, Vector2(PAD.x, y), w - PAD.x * 2.0)
	return [p, y + 16.0]

static func _label(on: Control, t: String, pos: Vector2, w: float, fs: int, font: FontFile, col: Color) -> Label:
	var l := UiStyle.label(t, fs, font, col)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	on.add_child(l)
	l.position = pos
	l.size = Vector2(w, 10)
	return l

static func _rich(on: Control, t: String, pos: Vector2, w: float, fs: int) -> RichTextLabel:
	var r := UiStyle.rich(fs)
	r.fit_content = false
	r.scroll_active = false
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	on.add_child(r)
	r.position = pos
	r.size = Vector2(w, 10)
	r.text = t
	r.size = Vector2(w, r.get_content_height() + 2.0)
	return r

static func _line(on: Control, at: Vector2, length: float, down := false) -> void:
	var c := ColorRect.new()
	c.color = Color(UiStyle.INK, 0.35)
	c.position = at
	c.size = Vector2(1, length) if down else Vector2(length, 1)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	on.add_child(c)

static func _centre(p: Control, h: float) -> void:
	p.size.y = h
	p.position = ((Vector2(1600, 1000) - p.size) / 2.0).max(Vector2(8, 8)).round()
	UiFlair.appear(p)

## The paths (Cole, 2026-12-09): a column for each calling in the fight, with its paths' riders and masteries shown
## from the start and its hybrids as they are found; the rest are only counted. The path a hero walks is marked.
static func paths(host: Node, heroes: Array, close: Callable) -> Control:
	var by := {}
	for h in heroes:
		var cls := String(h.get("key", ""))
		if Data.HEROES.has(cls) and not by.has(cls):
			by[cls] = h
	var n: int = maxi(1, by.size())
	var gap := 40.0
	var w: float = [0.0, 760.0, 1000.0, 1300.0, 1540.0][mini(n, 4)]
	var made := _sheet(host, "Paths", "[i]At level 4 a hero takes a path: its cards in the deck are upgraded, and each gains the path's rider. A deck that matches the path runs the passive a tier ahead and earns its mastery at level 10; a deck of another path gives a hybrid instead.[/i]", Keys.name_of("paths"), w, close)
	var p: Panel = made[0]
	var top: float = made[1]
	var cw := (w - PAD.x * 2.0 - gap * (n - 1)) / n
	var foot := top
	var seen: Array = Run.meta.get("hybrids_seen", []) if not Run.meta.is_empty() else []
	var i := 0
	for cls in by:
		var x := PAD.x + i * (cw + gap)
		var y := top
		var hd: Dictionary = Data.HEROES[cls]
		var ov := "res://assets/art/ui/portraits/%s_oval.png" % cls
		var tx := x
		if ResourceLoader.exists(ov):
			var tr := TextureRect.new()
			tr.texture = load(ov)
			tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			tr.position = Vector2(x, y)
			tr.size = Vector2(70, 84)
			tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
			p.add_child(tr)
			tx += 86.0
		_label(p, hd.name, Vector2(tx, y + 24), cw - (tx - x), 25, UiStyle.font_sc, UiStyle.INK)
		y += 96.0
		var walks := String(by[cls].get("path", ""))
		for sk in hd.subclasses:
			var pd := Paths.path(sk)
			var md: Dictionary = pd.get("mastery", {})
			_label(p, String(hd.subclasses[sk]), Vector2(x, y), cw, 20, UiStyle.font_sc, UiStyle.RED_D)
			if walks == sk:
				_label(p, "walked now", Vector2(x, y + 3), cw, 16, UiStyle.font_it, UiStyle.RED_D).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
			y += 27.0
			var r := _rich(p, "%s\n[i][color=#%s]Mastery, %s:[/color][/i] %s" % [_upper(String(pd.get("rider", {}).get("text", ""))),
				UiStyle.BROWN.to_html(false), md.get("name", ""), _upper(String(md.get("text", "")))], Vector2(x, y), cw, 16)
			y += r.size.y + 14.0
		_line(p, Vector2(x, y), cw)
		y += 10.0
		var left := 0
		for a in hd.subclasses:
			for b in hd.subclasses:
				if a == b:
					continue
				var hk := "%s>%s" % [a, b]
				if not seen.has(hk):
					left += 1
					continue
				var hr := _rich(p, "[i]%s deck, %s path:[/i] %s" % [hd.subclasses[a], hd.subclasses[b], Paths.hybrid_text(hk)], Vector2(x, y), cw, 16)
				y += hr.size.y + 6.0
		if left > 0:
			_label(p, "%d hybrid%s not yet found" % [left, "" if left == 1 else "s"], Vector2(x, y), cw, 16, UiStyle.font_it, UiStyle.BROWN)
			y += 26.0
		foot = maxf(foot, y)
		i += 1
	for k in range(1, by.size()):
		_line(p, Vector2(PAD.x + k * (cw + gap) - gap / 2.0, top), foot - top, true)
	_centre(p, foot + PAD.y - 6.0)
	return p

## Every card a hero has in this fight, one of each with how many, and how many of them are out of it. In name order, so
## it never says which are left to draw.
static func deck_of(h: Dictionary) -> Array:
	var all := {}
	for pile in ["draw", "hand", "discard", "next_hand", "exhaust"]:
		for cid in h.get(pile, []):
			var id := String(cid)
			if not all.has(id):
				all[id] = {"id": id, "n": 0, "out": 0}
			all[id].n += 1
			if pile == "exhaust":
				all[id].out += 1
	var out: Array = all.values()
	out.sort_custom(func(a, b):
		var x := String(Data.CARDS[a.id].name)
		var y := String(Data.CARDS[b.id].name)
		return a.id < b.id if x == y else x.naturalnocasecmp_to(y) < 0)
	return out

## A hero's deck, laid out as cards (Cole, 2026-12-29). The company's portraits stand down the left; a card pointed at
## is shown large beside itself.
static func deck(host: Node, id: int, close: Callable) -> Control:
	var h: Dictionary = Combat.find(host.s, id)
	var rows := deck_of(h)
	var total := 0
	var gone := 0
	for r in rows:
		total += int(r.n)
		gone += int(r.out)
	var w := 1500.0
	var says := "[i]%d cards, in the order of their names.%s[/i]" % [total, " %d exhausted: out of this fight, and back in the deck after it." % gone if gone > 0 else ""]
	var made := _sheet(host, "%s's deck" % h.name, says, Keys.name_of("deck"), w, close)
	var p: Panel = made[0]
	var top: float = made[1]
	var foot := 900.0
	var y := top + 4.0
	for o in host.s.heroes:
		var on: bool = int(o.id) == id
		var b := Button.new()
		b.flat = true
		b.focus_mode = Control.FOCUS_NONE
		b.set_meta("ink", true)
		b.position = Vector2(PAD.x, y)
		b.size = Vector2(112, 134)
		b.tooltip_text = "" if on else "%s's deck." % o.name
		b.mouse_default_cursor_shape = Control.CURSOR_ARROW if on else Control.CURSOR_POINTING_HAND
		for st in ["normal", "hover", "pressed", "focus", "disabled"]:
			b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
		p.add_child(b)
		var ov := "res://assets/art/ui/portraits/%s_oval.png" % o.key
		if ResourceLoader.exists(ov):
			var tr := TextureRect.new()
			tr.texture = load(ov)
			tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			tr.position = Vector2(16, 0)
			tr.size = Vector2(80, 96)
			tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
			tr.modulate = Color.WHITE if on else Color(0.72, 0.68, 0.62)
			b.add_child(tr)
			b.mouse_entered.connect(func(): tr.modulate = Color.WHITE)
			b.mouse_exited.connect(func(): tr.modulate = Color.WHITE if on else Color(0.72, 0.68, 0.62))
		var l := _label(b, String(o.name).get_slice(" ", 0), Vector2(0, 100), 112.0, 18, UiStyle.font_sc, UiStyle.RED_D if on else UiStyle.INK)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		if not on:
			var oid := int(o.id)
			b.pressed.connect(func(): Sfx.play("ui.press"); host.turn_deck(oid))
		y += 146.0
	_line(p, Vector2(PAD.x + 128.0, top), foot - top - PAD.y, true)
	var area := Rect2(PAD.x + 146.0, top, w - PAD.x * 2.0 - 146.0, foot - top - PAD.y)
	var g := CampView.grid(maxi(1, rows.size()), area)
	var k: float = float(g[1]) / UiCard.W
	for i in rows.size():
		var r: Dictionary = rows[i]
		var at: Vector2 = g[0][i] - Vector2(UiCard.W, UiCard.H) * k / 2.0
		var cv := UiCard.new()
		cv.setup(host, -1, -1, r.id)
		cv.scale = Vector2(k, k)
		cv.position = at
		cv.base_y = at.y
		cv.reward_cb = func(): pass
		cv.set_meta("walk_skip", true)
		p.add_child(cv)
		if int(r.out) >= int(r.n):
			cv.modulate = Color(0.5, 0.46, 0.42)
		_beside(p, cv)
		var words := []
		if int(r.n) > 1:
			words.append("×%d" % int(r.n))
		if int(r.out) > 0:
			words.append("exhausted" if int(r.out) >= int(r.n) else "%d exhausted" % int(r.out))
		if not words.is_empty():
			var l := _label(p, " · ".join(words), Vector2(at.x, at.y + UiCard.H * k - 2.0), UiCard.W * k, 18, UiStyle.font_sc, UiStyle.RED_D)
			l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_centre(p, foot)
	return p

## A small card pointed at is shown at reading size beside itself.
static func _beside(p: Control, cv: UiCard) -> void:
	if cv.scale.x >= 0.95:
		return   # it is at reading size where it lies
	var big := [null]
	cv.mouse_entered.connect(func():
		if is_instance_valid(big[0]):
			big[0].queue_free()
		var m := UiCard.new()
		m.setup(cv.main, -1, -1, cv.card_id)
		m.scale = Vector2(1.3, 1.3)
		var sz := Vector2(UiCard.W, UiCard.H) * 1.3
		var r := Rect2(cv.position, Vector2(UiCard.W, UiCard.H) * cv.scale.x)
		var x := r.end.x + 14.0 if r.end.x + 14.0 + sz.x < p.size.x - 12.0 else r.position.x - 14.0 - sz.x
		m.position = Vector2(x, clampf(r.get_center().y - sz.y / 2.0, 12.0, p.size.y - sz.y - 12.0))
		m.base_y = m.position.y
		m.z_index = 5
		p.add_child(m)
		RunUI._no_mouse(m)
		RunUI._no_mouse.call_deferred(m)   # the card builds its parts when it enters the tree
		big[0] = m)
	var away := func():
		if is_instance_valid(big[0]):
			big[0].queue_free()
		big[0] = null
	cv.mouse_exited.connect(away)
	cv.tree_exiting.connect(away)

static func _upper(t: String) -> String:
	return t if t == "" else t.substr(0, 1).to_upper() + t.substr(1)

## A course's colour as ink on parchment: the same hue, dark enough to read (lightning's yellow was not).
static func course_ink(el: String) -> Color:
	var c: Color = Data.ELEMENT_COLOR[el]
	while c.get_luminance() > 0.13:
		c = c.darkened(0.08)
	return c

## The Conjunctions (playtest 2026-12-01): all fifteen pairs, their names and what they do.
static func conjunctions(host: Node, close: Callable) -> Control:
	var w := 1300.0
	var made := _sheet(host, "Conjunctions", "[i]A [color=#a3261b]Volatile[/color] course that lands on a unit carrying a different course sets off their Conjunction at once and spends the stacks: more stacks, more power. If it meets none, it stays Volatile until the round ends. [color=#3f4c58]Stable[/color] courses wait.[/i]", Keys.name_of("glossary"), w, close)
	var p: Panel = made[0]
	var keys: Array = Data.REACTIONS.keys()
	keys.sort_custom(func(a, b): return String(Data.REACTIONS[a].name) < String(Data.REACTIONS[b].name))
	var gap := 34.0
	var cw := (w - PAD.x * 2.0 - gap * 2.0) / 3.0
	var y: float = made[1]
	for row in range(0, keys.size(), 3):
		var tall := 0.0
		for k in mini(3, keys.size() - row):
			var key := String(keys[row + k])
			var r: Dictionary = Data.REACTIONS[key]
			var pair := key.split("+")
			var x := PAD.x + k * (cw + gap)
			for e in 2:   # the two courses' own marks, then the name
				p.add_child(UiStyle.icon_rect("e_" + pair[e], Vector2(x + e * 26.0, y), 30))
			_label(p, String(r.name), Vector2(x + 66, y + 2), cw - 66.0, 20, UiStyle.font_sc, UiStyle.INK)
			var t := _rich(p, "[i][color=#%s]%s[/color] and [color=#%s]%s[/color].[/i] %s" % [course_ink(pair[0]).to_html(false), pair[0].capitalize(),
				course_ink(pair[1]).to_html(false), pair[1].capitalize(), r.desc], Vector2(x, y + 33), cw, 16)
			tall = maxf(tall, 33.0 + t.size.y)
		y += tall + 14.0
	_centre(p, y + PAD.y - 16.0)
	return p

## The Chronicle and the order summary, two leaves side by side: a head on each, and no taller than what is written.
## Call it each time they are opened, once they are visible and their text is set.
static func record(plan: PanelContainer, plan_r: RichTextLabel, log: PanelContainer, log_r: RichTextLabel) -> void:
	UiStyle.load_fonts()
	var tall := 0.0
	for pair in [[plan, plan_r, "The Ordo as it stands", ""], [log, log_r, "What has happened", "Press %s to close" % Keys.name_of("log")]]:
		var p: PanelContainer = pair[0]
		var r: RichTextLabel = pair[1]
		if not p.has_meta("headed"):   # the first time: the text goes under a head
			p.set_meta("headed", true)
			p.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14, Vector2(30, 20)))
			p.remove_child(r)
			var v := VBoxContainer.new()
			v.add_theme_constant_override("separation", 8)
			p.add_child(v)
			var row := HBoxContainer.new()
			v.add_child(row)
			var h := UiStyle.label(pair[2], 28, UiStyle.font_bl, UiStyle.RED_D)
			h.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			row.add_child(h)
			if pair[3] != "":
				var how := UiStyle.label(pair[3], 16, UiStyle.font_it, UiStyle.BROWN)
				how.size_flags_vertical = Control.SIZE_SHRINK_CENTER
				how.name = "How"
				row.add_child(how)
			var ln := ColorRect.new()
			ln.color = Color(UiStyle.INK, 0.35)
			ln.custom_minimum_size = Vector2(0, 1)
			v.add_child(ln)
			v.add_child(r)
			r.add_theme_font_size_override("normal_font_size", 18)
			r.add_theme_font_size_override("bold_font_size", 18)
			r.add_theme_font_size_override("italics_font_size", 18)
			r.size_flags_vertical = Control.SIZE_EXPAND_FILL
		r.custom_minimum_size = Vector2(550, 0)
		r.size.x = 550
		tall = maxf(tall, r.get_content_height())
	var h := clampf(tall + 108.0, 250.0, 508.0)
	for k in 2:
		var p: PanelContainer = [plan, log][k]
		p.custom_minimum_size = Vector2(610, h)
		p.size = Vector2(610, h)
		p.position = Vector2(184.0 + k * 622.0, 380.0 - h / 2.0)
