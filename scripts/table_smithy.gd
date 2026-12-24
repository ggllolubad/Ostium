class_name TableSmithy
extends TableView
## Mother Hild's bench round the anvil. Left, on her old apron, the company's gear, a row to a hero; right, on a horse blanket, the armoury; before the
## anvil the order (what the piece is), her tools with their tags (what she can do with it) and the rune tablet; at her own hand her till and three
## stones she will cut. The piece in hand lies in the middle of the picture, what can be done with it right under it (Cole: the eye rests there).
## Everything the panel did (ShopPanel._build_smithy) is done here by taking hold of the thing itself.

const PER := 12                # places on the blanket
const ROWS := 4                # heroes to a page
const RUNES := ["r_iron", "r_blood", "r_wrath", "r_eye", "r_salt", "r_ward", "r_thorn", "r_haste"]

static func heroes() -> Array:
	var list: Array = Run.meta.roster.duplicate()
	list.sort_custom(func(a, b): return int(Run.meta.party.has(a.id)) > int(Run.meta.party.has(b.id)))
	return list

static func pages(n: int, per: int) -> int:
	return maxi(1, ceili(n / float(per)))

## The piece on the anvil and who wears it: [item, hero or {}]. Empty when nothing is chosen, or the chosen thing is no longer there.
static func chosen(s: Dictionary) -> Array:
	match String(s.get("kind", "")):
		"armoury":
			for it in Run.meta.armoury:
				if is_same(it, s.get("item")):
					return [it, {}]
			for it in Run.meta.armoury:      # the save was read anew (co-op): the like of it
				if it == s.get("item"):
					return [it, {}]
		"worn":
			var h := Abbey.hero(int(s.get("hero", -1)))
			if not h.is_empty() and not (h.gear[s.slot] as Dictionary).is_empty():
				return [h.gear[s.slot], h]
	return [{}, {}]

static func pocket(J: Dictionary, i: int, j: int) -> Rect2:
	var r: Dictionary = J.gear.rows[i]
	return Rect2(r.at[0] + j * r.cell, r.at[1] + J.gear.pocket, r.d, r.d)

static func hook(J: Dictionary, i: int) -> Rect2:
	var r: Dictionary = J.rack.rows[i / 3]
	return Rect2(r.at[0] + (i % 3) * r.cell, r.at[1], r.cell, 160)

static func goods(k: TableSet, v := {}) -> Array:
	var J := k.J
	var out := []
	var s: Dictionary = v.get("sel", {})
	var on_anvil: Dictionary = chosen(s)[0]
	var list := heroes()
	var p0: int = clampi(int(v.get("page", 0)), 0, pages(list.size(), ROWS) - 1) * ROWS
	for i in range(p0, mini(list.size(), p0 + ROWS)):
		for j in Run.SLOTS.size():
			var it: Dictionary = list[i].gear[Run.SLOTS[j]]
			if not it.is_empty() and not (not on_anvil.is_empty() and is_same(it, on_anvil)):
				var r := pocket(J, i - p0, j)
				out.append({"key": "gear", "ref": it, "place": "gear_f" if i - p0 < 2 else "gear_n", "id": it.id, "at": r.get_center(), "rect": r, "hero": int(list[i].id), "slot": Run.SLOTS[j]})
	var arm: Array = Run.meta.armoury
	var q0: int = clampi(int(v.get("page2", 0)), 0, pages(arm.size(), PER) - 1) * PER
	for i in range(q0, mini(arm.size(), q0 + PER)):
		var it: Dictionary = arm[i]
		if not on_anvil.is_empty() and is_same(it, on_anvil):
			continue
		var r := hook(J, i - q0)
		out.append({"key": "rack", "ref": it, "place": "rack_f" if i - q0 < 6 else "rack_n", "id": it.id, "at": Vector2(r.get_center().x, r.position.y + J.rack.mid), "rect": r})
	if not on_anvil.is_empty():
		var a := Vector2(J.anvil[0], J.anvil[1])
		out.append({"key": "anvil", "ref": on_anvil, "place": "anvil", "id": on_anvil.id, "at": a, "rect": Rect2(a - Vector2(150, 100), Vector2(300, 188))})
	for i in RUNES.size():
		if Run.meta.runes.has(RUNES[i]):
			var t := Vector2(J.tray.at[i][0], J.tray.at[i][1])
			out.append({"key": "tray:" + RUNES[i], "place": "tray", "id": RUNES[i], "at": t, "rect": Rect2(t - Vector2(39, 34), Vector2(78, 104)), "was": "stock"})
	var stock: Array = Run.meta.stock.get("runes", [])
	for i in mini(stock.size(), J.stock.at.size()):
		var t := Vector2(J.stock.at[i][0], J.stock.at[i][1])
		out.append({"key": "stock:%s:%d" % [stock[i], stock.slice(0, i).count(stock[i])], "place": "stock", "id": stock[i], "at": t, "rect": Rect2(t - Vector2(40, 34), Vector2(80, 88)), "i": i})
	return out

func _view() -> Dictionary:
	return {"sel": sel, "page": page / ROWS, "page2": page2}

func goods_now() -> Array:
	var J := kit.J
	var out := goods(kit, _view())
	var ch := chosen(sel)
	var it: Dictionary = ch[0]
	var ostia := int(Run.meta.ostia)
	var sm: Dictionary = Abbey.A.smithy
	for w in out:
		var x: Dictionary = w
		match String(w.key).get_slice(":", 0):
			"gear":
				w.tip = _item_tip(w.ref) + "\n\nClick to lay it on the anvil."
				w.cb = func(): _take({"kind": "worn", "hero": x.hero, "slot": x.slot}, x.hero)
			"rack":
				w.tip = _item_tip(w.ref) + "\n\nClick to lay it on the anvil."
				w.cb = func(): _take({"kind": "armoury", "item": x.ref})
			"anvil":
				w.tip = _item_tip(w.ref) + "\n\nClick to put it back where it was."
				w.cb = func(): _take({})
			"tray":
				var rn: Dictionary = Run.C.runes[w.id]
				var free: bool = not it.is_empty() and it.get("runes", []).size() < Abbey.sockets(it)
				w.price = int(sm.set.price)
				w.tip = "%s\n%s\n%s" % [rn.name, rn.text, ("Cut it into %s for %d ostia." % [Abbey.item_name(it), int(sm.set.price)]) if free else ("%s has no free socket." % Abbey.item_name(it) if not it.is_empty() else "Lay a piece with a free socket on the anvil, then take the stone.")]
				w.cb = func():
					if free:
						act(Abbey.set_rune(it, x.id))
					else:
						_say(String(x.tip).get_slice("\n", 2))
			"stock":
				var rn: Dictionary = Run.C.runes[w.id]
				w.tip = "%s: %s\nBuy it for the tablet, %d ostia." % [rn.name, rn.text, int(sm.rune_price)]
				w.off = ostia < int(sm.rune_price)
				w.cb = func(): act(Abbey.buy_rune(x.i))
	# her tools
	for t in ["temper", "socket", "strip", "give"]:
		out.append(_tool(t, it, ch[1], ostia))
	out.append({"key": "dish", "place": "things", "id": _heap(purse_shown if purse_shown >= 0 else ostia), "rect": Rect2(J.dish[0] - 62, J.dish[1] - 52, 124, 100), "tip": "Your ostia: %d. Lead wafers of the order, the abbey's coin." % ostia})
	out.append({"key": "till", "place": "things", "id": _till(), "rect": Rect2(J.till[0] - 62, J.till[1] - 70, 124, 110), "tip": "Mother Hild's till."})
	return out

## One of her tools and its tag. With nothing on the anvil the tags say what they are for, and wait.
func _tool(t: String, it: Dictionary, owner_: Dictionary, ostia: int) -> Dictionary:
	var J := kit.J
	var sm: Dictionary = Abbey.A.smithy
	var at: Array = J.tools[t]
	var sz: Array = J.tools.size
	var tg: Array = J.tools.tag
	var w := {"key": "tool:" + t, "place": "things", "id": "tool_" + t, "rect": Rect2(at[0], at[1], sz[0], sz[1]), "tag": Rect2(at[0] + tg[0], at[1] + tg[1] + 2, tg[2], tg[3] - 4), "off": true, "price": 0}
	var none := it.is_empty()
	var wait := "Lay a piece on the anvil first."
	match t:
		"temper":
			var can := not none and int(it.get("temper", 0)) < int(sm.temper.max)
			w.name = "Temper" if none or can else "Fully tempered"
			w.price = Abbey.temper_price(it) if can else 0
			w.off = not can or ostia < int(w.price)
			w.tip = wait if none else ("Fold the steel again: +1 to its main stat." if can else "Hild can do no more with it.")
			w.cb = func(): act(Abbey.temper(it))
		"socket":
			var can := not none and Abbey.sockets(it) < int(sm.socket.max)
			w.name = "Cut a socket" if none or can else "No room for more"
			w.price = int(sm.socket.price) if can else 0
			w.off = not can or ostia < int(w.price)
			w.tip = wait if none else ("A new socket for a rune." if can else "No room on it for another letter.")
			w.cb = func(): act(Abbey.cut_socket(it))
		"strip":
			var can: bool = not none and not it.get("runes", []).is_empty()
			w.name = "Strip a rune"
			w.off = not can
			w.tip = wait if none else ("Prise out the last rune set; it goes back on the tablet." if can else "No rune is set in it.")
			w.cb = func(): act(Abbey.strip_rune(it, it.runes.size() - 1))
		"give":
			if not owner_.is_empty():
				var oid := int(owner_.id)
				var slot: String = sel.slot
				w.name = "Back on the rack"
				w.off = false
				w.tip = "Take it from %s and lay it on the blanket." % owner_.name
				w.cb = func(): sel = {}; act(Abbey.unequip(Abbey.hero(oid), slot))
			else:
				var h := Abbey.hero(sel_hero)
				var g: Dictionary = Run.C.gear[it.id] if not none else {}
				var ok: bool = not none and not h.is_empty() and (g.cls == null or g.cls == h.key)
				w.name = "Give to %s" % String(h.get("name", "a hero")).split(" ")[0]
				w.off = not ok
				w.tip = wait if none else (("%s takes it up." % h.name) if ok else ("Only the %s can use that." % Data.HEROES[g.cls].name if g.cls != null else "Choose a hero."))
				w.cb = func(): sel = {}; act(Abbey.equip(h, it))
	return w

func _take(s: Dictionary, hero := -1) -> void:
	sel = s
	if hero >= 0:
		sel_hero = hero
	Sfx.play("hub.hero.select", {"vol_db": -5.0})
	refresh()

func _say(t: String) -> void:
	msg = t
	refresh()

func _worked() -> void:
	if UiFeel.full():
		var a := Vector2(kit.J.anvil[0], kit.J.anvil[1])
		get_tree().create_timer(0.1).timeout.connect(func():
			if is_instance_valid(self) and going == 0:
				UiFeel._sparks(things, a + Vector2(0, 8), 7))

# ================================================================== what is written
func _write() -> void:
	var J := kit.J
	var ch := chosen(sel)
	var it: Dictionary = ch[0]
	var list := heroes()
	var hp := pages(list.size(), ROWS)
	var p0: int = clampi(page / ROWS, 0, hp - 1) * ROWS
	_over_head(J.gear.head, "The company's gear", hp, p0 / ROWS, func(d): page = (p0 / ROWS + d) * ROWS; refresh())
	for i in range(p0, mini(list.size(), p0 + ROWS)):
		_hero(list[i], i - p0, it)
	var arm: Array = Run.meta.armoury
	var ap := pages(arm.size(), PER)
	var q0: int = clampi(page2, 0, ap - 1) * PER
	_over_head(J.rack.head, "The armoury", ap, q0 / PER, func(d): page2 = q0 / PER + d; refresh())
	for i in range(q0, mini(arm.size(), q0 + PER)):
		var r := hook(J, i - q0)
		var away := not it.is_empty() and is_same(arm[i], it)
		if away:
			marks.add_child(TablePiece.mark(kit, "rack_f" if i - q0 < 6 else "rack_n", arm[i].id, Vector2(r.get_center().x, r.position.y + J.rack.mid)))
		var l := _lbl(Abbey.item_name(arm[i]), Vector2(r.position.x + 1, r.position.y + J.rack.name), Vector2(r.size.x - 2, 34), 14, UiStyle.font_sc, _name_col(arm[i], 0.7 if away else 1.0), HORIZONTAL_ALIGNMENT_CENTER, words)
		l.add_theme_constant_override("line_spacing", -4)
		_shadow(l)
	if arm.is_empty():
		var r := hook(J, 4)
		_shadow(_lbl("The blanket is bare. Brother Fenn sells gear; the road gives it.", Vector2(r.position.x - 120, r.position.y + 10), Vector2(370, 60), 18, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER, words))
	_order(it, ch[1])
	var st: Array = Run.meta.stock.get("runes", [])
	var sl: Array = J.stock.label
	_shadow(_lbl("Hild will cut:" if not st.is_empty() else "She has cut all she will.", Vector2(sl[0], sl[1]), Vector2(sl[2], sl[3]), 17, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER, words))
	var sp := int(Abbey.A.smithy.rune_price)
	for i in mini(st.size(), J.stock.at.size()):
		var t := Vector2(J.stock.at[i][0], J.stock.at[i][1])
		var can := int(Run.meta.ostia) >= sp
		_shadow(_lbl(_rune_word(st[i]), t + Vector2(-41, J.stock.name), Vector2(82, 20), 15, UiStyle.font_sc, CREAM if can else Color("a3a4aa"), HORIZONTAL_ALIGNMENT_CENTER, words))
		_price(t + Vector2(0, J.stock.price + 10), sp, can)
	for i in RUNES.size():
		var t := Vector2(J.tray.at[i][0], J.tray.at[i][1])
		var n: int = Run.meta.runes.count(RUNES[i])
		var nm := _rune_word(RUNES[i])
		_shadow(_lbl(nm + (" ×%d" % n if n > 1 else ""), t + Vector2(-42, J.tray.name), Vector2(84, 20), 15, UiStyle.font_sc, CREAM if n > 0 else Color("a3a4aa"), HORIZONTAL_ALIGNMENT_CENTER, words))
		if n > 0:
			var free: bool = not it.is_empty() and it.get("runes", []).size() < Abbey.sockets(it)
			_price(t + Vector2(0, J.tray.price + 10), int(Abbey.A.smithy.set.price), free)

static func _rune_word(id: String) -> String:
	return String(Run.C.runes[id].name).replace("Rune of ", "").replace("the ", "").capitalize()

func _price(c: Vector2, n: int, lit: bool) -> void:
	var l := _lbl("%d" % n, c + Vector2(-32, -11), Vector2(28, 22), 16, UiStyle.font_sc, CREAM if lit else Color("b9b2a2"), HORIZONTAL_ALIGNMENT_RIGHT, words)
	_shadow(l)
	UiFeel.price(l)
	var w := TextureRect.new()
	w.texture = load(SHOP_UI + "wafer.png")
	w.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	w.size = Vector2(18, 18)
	w.position = c + Vector2(1, -8)
	w.modulate = Color(0.95, 0.9, 0.8) if lit else Color(0.62, 0.6, 0.56)
	w.mouse_filter = Control.MOUSE_FILTER_IGNORE
	words.add_child(w)

func _name_col(it: Dictionary, a := 1.0) -> Color:
	return Color({"C": Color("e2d6be"), "U": Color("a9c3e4"), "R": Color("eccb76")}[Run.C.gear[it.id].rarity], a)

func _over_head(r: Array, t: String, n: int, at: int, turn: Callable) -> void:
	var tw: float = UiStyle.font_sc.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 20).x
	_shadow(_lbl(t, Vector2(r[0], r[1]), Vector2(r[2], r[3]), 20, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_CENTER, words))
	if n <= 1:
		return
	var c: float = r[0] + r[2] / 2.0
	_shadow(_lbl("%d of %d" % [at + 1, n], Vector2(c + tw / 2.0 + 40, r[1] + 3), Vector2(64, 24), 15, UiStyle.font_it, PENCIL, HORIZONTAL_ALIGNMENT_LEFT, words))
	for d in [-1, 1]:
		var b := _spot_button()
		b.text = "‹" if d < 0 else "›"
		b.add_theme_font_override("font", UiStyle.font_sc)
		b.add_theme_font_size_override("font_size", 34)
		for k in ["font_color", "font_pressed_color"]:
			b.add_theme_color_override(k, CREAM)
		b.add_theme_color_override("font_hover_color", Color("ffd890"))
		b.add_theme_color_override("font_disabled_color", Color(CREAM, 0.25))
		b.position = Vector2(c - tw / 2.0 - 42 if d < 0 else c + tw / 2.0 + 6, r[1] - 10)
		b.size = Vector2(34, 44)
		b.disabled = at + d < 0 or at + d >= n
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		b.tooltip_text = "The page before." if d < 0 else "The next page."
		b.pressed.connect(turn.bind(d))
		words.add_child(b)

## One hero's row: who they are, their pockets.
func _hero(h: Dictionary, i: int, it: Dictionary) -> void:
	var J := kit.J
	var r: Dictionary = J.gear.rows[i]
	var at := Vector2(r.at[0], r.at[1])
	var id := int(h.id)
	var on := id == sel_hero
	var pz := Vector2(J.gear.portrait[0], J.gear.portrait[1])
	var pt := _portrait(h.key, at, pz, true, words, not Abbey.can_descend(h))
	var g: Dictionary = Run.C.gear[it.id] if not it.is_empty() else {}
	var fits: bool = not g.is_empty() and sel.get("kind", "") == "armoury" and (g.cls == null or g.cls == h.key)
	var nl := _lbl(h.name, at + Vector2(84, 12), Vector2(J.gear.width - 84, 26), 20, UiStyle.font_sc, Color("ffd890") if on else CREAM, HORIZONTAL_ALIGNMENT_LEFT, words)
	_shadow(nl)
	_shadow(_lbl(_hero_line(h), at + Vector2(84, 40), Vector2(J.gear.width - 78, 22), 15, UiStyle.font_it, Color("e0ceac"), HORIZONTAL_ALIGNMENT_LEFT, words))
	var b := _spot_button()
	_aim(b, {"rect": Rect2(at + Vector2(-6, -4), Vector2(J.gear.width + 8, 88)), "tip": "%s\n%s" % [h.name, "Your things go to them. " + Abbey.reason_rule(h)] if on else "Choose %s to give gear to." % h.name, "cb": func(): _pick_hero(id)})
	b.mouse_entered.connect(func(): nl.add_theme_color_override("font_color", Color("ffd890")); pt.self_modulate = Color(1.18, 1.14, 1.05))
	b.mouse_exited.connect(func(): nl.add_theme_color_override("font_color", Color("ffd890") if on else CREAM); pt.self_modulate = Color.WHITE)
	words.add_child(b)
	for j in Run.SLOTS.size():
		var slot: String = Run.SLOTS[j]
		var w: Dictionary = h.gear[slot]
		var q := pocket(J, i, j)
		if not w.is_empty():
			if not it.is_empty() and is_same(w, it):
				marks.add_child(TablePiece.mark(kit, "gear_f" if i < 2 else "gear_n", w.id, q.get_center()))
			continue
		var kind: String = "trinket" if slot.begins_with("trinket") else slot
		var room_: bool = fits and String(g.slot) == kind
		_shadow(_lbl(SLOT_NAMES[slot], q.position + Vector2(-2, q.size.y / 2.0 - 10), Vector2(q.size.x + 4, 20), 14, UiStyle.font_sc, Color("ffd890") if room_ else Color("bfa077"), HORIZONTAL_ALIGNMENT_CENTER, words))
		var e := _spot_button()
		_aim(e, {"rect": q, "tip": ("Put %s here." % Abbey.item_name(it)) if room_ else "%s: empty" % SLOT_NAMES[slot], "cb": func():
			if room_:
				sel = {}
				sel_hero = id
				act(Abbey.equip(Abbey.hero(id), it, slot))
			else:
				_pick_hero(id)})
		words.add_child(e)

## The slip before the anvil: what lies on it, what it does, what is cut into it.
func _order(it: Dictionary, owner_: Dictionary) -> void:
	var s: Array = kit.J.slip
	if it.is_empty():
		_lbl("Take up a piece, and lay it on the anvil.", Vector2(s[0] + 20, s[1] + 34), Vector2(s[2] - 40, 34), 22, UiStyle.font_it, TAG_INK, HORIZONTAL_ALIGNMENT_CENTER, words)
		return
	var nm := Abbey.item_name(it)
	var fs := 28
	while fs > 20 and UiStyle.font_bl.get_string_size(nm, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > float(s[2]) - 50.0:
		fs -= 1
	_lbl(nm, Vector2(s[0] + 10, s[1] + 5), Vector2(s[2] - 20, 40), fs, UiStyle.font_bl, RUBRIC, HORIZONTAL_ALIGNMENT_CENTER, words)
	var g: Dictionary = Run.C.gear[it.id]
	var a := String(g.text)
	var ts := Abbey.temper_stats(it)
	for k in ts:
		a += "  ·  tempered +%d %s" % [ts[k], k.replace("_", " ")]
	if g.cls != null:
		a += "  ·  %s only" % Data.HEROES[g.cls].name
	var rn: Array = it.get("runes", [])
	var b := "Sockets %d: %s" % [Abbey.sockets(it), ", ".join(rn.map(func(r): return Run.C.runes[r].name)) if not rn.is_empty() else "none set"]
	if not owner_.is_empty():
		b += "  ·  worn by " + owner_.name
	for i in 2:
		var t: String = [a, b][i]
		var f := 17
		while f > 13 and UiStyle.font_it.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, f).x > float(s[2]) - 24.0:
			f -= 1
		_lbl(t, Vector2(s[0] + 8, s[1] + 45 + i * 23), Vector2(s[2] - 16, 26), f, UiStyle.font_it, TAG_INK, HORIZONTAL_ALIGNMENT_CENTER, words)
