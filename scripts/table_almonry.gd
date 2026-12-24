class_name TableAlmonry
extends TableView
## Brother Fenn's counter. In the middle, on green baize, the gear he sells, each with its price tied to it; before him his flasks in straw; at your left
## the belt they go on; at your right, on sacking, your armoury, which he buys. A press on a thing trades it. What is paid stands in his counting board.
## Everything the panel did (ShopPanel._build_almonry) is done here.

const PER := 8

var seats := {}              # what lies on the baize keeps its place when another is sold: [item, seat]
var flask_seats: Array = []
var gone := {}               # seat -> what lay there, for the chalk line

static func goods(k: TableSet, v := {}) -> Array:
	var J := k.J
	var out := []
	var st: Array = Run.meta.stock.get("gear", [])
	var sit: Array = v.get("seats", range(st.size()))
	for i in mini(st.size(), J.goods.at.size()):
		var at := Vector2(J.goods.at[sit[i]][0], J.goods.at[sit[i]][1])
		out.append({"key": "good:%d" % sit[i], "ref": st[i].item, "place": "good", "id": st[i].item.id, "at": at, "rect": Rect2(at - Vector2(92, 74), Vector2(184, 192)), "i": i, "seat": sit[i]})
	var fl: Array = Run.meta.stock.get("flasks", [])
	var fs: Array = v.get("flask_seats", range(fl.size()))
	for i in mini(fl.size(), J.flasks.at.size()):
		var at := Vector2(J.flasks.at[fs[i]][0], J.flasks.at[fs[i]][1])
		out.append({"key": "flask:%d" % fs[i], "place": "flask", "id": fl[i], "at": at, "rect": Rect2(at - Vector2(47, 50), Vector2(94, 96)), "i": i})
	var belt: Array = Run.meta.provisions.belt
	for i in mini(belt.size(), 4):
		var at := Vector2(J.belt.x + (i + 0.5) * J.belt.cell, J.belt.y)
		out.append({"key": "belt:%d" % i, "place": "belt", "id": belt[i], "at": at, "rect": Rect2(at - Vector2(30, 34), Vector2(60, 68)), "was": "flask:"})
	var arm: Array = Run.meta.armoury
	var q0: int = clampi(int(v.get("page2", 0)), 0, TableSmithy.pages(arm.size(), PER) - 1) * PER
	for i in range(q0, mini(arm.size(), q0 + PER)):
		var r: int = (i - q0) / 2
		var at := Vector2(J.arm.x[(i - q0) % 2] + J.arm.slant * r, J.arm.y + J.arm.row * r)
		out.append({"key": "arm", "ref": arm[i], "place": "arm", "id": arm[i].id, "at": at, "rect": Rect2(at - Vector2(62, 56), Vector2(124, 154))})
	return out

func _view() -> Dictionary:
	var st: Array = Run.meta.stock.get("gear", [])
	var known := seats.get("l", []) as Array
	var now := []
	var used := []
	for g in st:
		var s := -1
		for k in known:
			if is_same(k[0], g.item) or (s < 0 and k[0] == g.item and not used.has(k[1])):      # the save read anew (co-op): the like of it
				s = k[1]
				if is_same(k[0], g.item):
					break
		if s < 0 or used.has(s):
			s = 0
			while used.has(s) or known.any(func(k): return k[1] == s):
				s += 1
			if s >= kit.J.goods.at.size():
				s = range(kit.J.goods.at.size()).filter(func(q): return not used.has(q)).front()
		used.append(s)
		now.append([g.item, s])
	for k in known:
		if not used.has(k[1]):
			gone[k[1]] = k[0].id
	for s in used:
		gone.erase(s)
	seats["l"] = now
	var n: int = Run.meta.stock.get("flasks", []).size()
	if flask_seats.size() != n:
		flask_seats = range(n)
	return {"seats": now.map(func(k): return k[1]), "flask_seats": flask_seats, "page2": page2}

func goods_now() -> Array:
	var J := kit.J
	var out := goods(kit, _view())
	var ostia := int(Run.meta.ostia)
	var fp := int(Abbey.A.almonry.flask_price)
	var full: bool = Run.meta.provisions.belt.size() >= int(Run.meta.belt_max)
	var till := Vector2(J.till[0], J.till[1])
	for w in out:
		var x: Dictionary = w
		match String(w.key).get_slice(":", 0):
			"good":
				var g: Dictionary = Run.meta.stock.gear[w.i]
				w.tip = "%s\n\nClick to buy it for %d ostia. It waits in the armoury." % [_item_tip(w.ref), int(g.price)]
				w.off = ostia < int(g.price)
				w.cb = func(): act(Abbey.buy_gear(x.i))
			"flask":
				var c: Dictionary = Data.CARDS[w.id]
				w.tip = "%s\n%s\n%s" % [c.name, c.text, "The belt is full: widen it, or the flask waits here." if full else "Click to buy it for %d ostia. It goes on the belt." % fp]
				w.off = full or ostia < fp
				w.cb = func():
					flask_seats.remove_at(x.i)
					act(Abbey.buy_flask(x.i))
			"belt":
				w.tip = "%s\n%s" % [Data.CARDS[w.id].name, Data.CARDS[w.id].text]
			"arm":
				var v := Abbey.sell_value(w.ref)
				var t := "Click and Fenn takes it for %d ostia." % v
				if not (w.ref as Dictionary).get("runes", []).is_empty():
					t += " Its runes go back to your pouch."
				if w.ref.has("paid_gold"):
					t += " Bought with gold on the road: he pays no more than the gold was worth."
				w.tip = _item_tip(w.ref) + "\n\n" + t
				w.cb = func():
					away["arm"] = till + Vector2(-150, 40)      # into his hand
					act(Abbey.sell(x.ref))
	for g in out.filter(func(w): return String(w.key).begins_with("good:")):
		var t: Array = J.goods.tag
		var r := Rect2(g.at.x + t[0], g.at.y + t[1] + 1, t[2], t[3] - 2)
		out.append({"key": "price:%d" % g.seat, "place": "things", "id": "price_%d" % g.seat, "rect": r, "tag": r, "name": "", "price": int(Run.meta.stock.gear[g.i].price), "fs": 19, "off": g.off, "tip": g.tip, "cb": g.cb})
	var wide := int(Run.meta.belt_max) < int(Abbey.A.almonry.belt.max)
	var bp := Abbey.belt_price()
	var wd: Array = J.belt.widen
	out.append({"key": "belt_strap", "place": "things", "id": "belt_%d" % clampi(int(Run.meta.belt_max), 2, 4)})
	out.append({"key": "widen", "place": "things", "id": "widen_on" if wide else "widen_off", "rect": Rect2(wd[0], wd[1] - 2, wd[2], wd[3] + 4), "tag": Rect2(wd[0] + 44, wd[1] + 2, wd[2] - 44, wd[3] - 4),
		"name": "A wider belt" if wide else "The widest belt", "price": bp if wide else 0, "off": not wide or ostia < bp, "tip": "One more flask loop for every descent.", "cb": func(): act(Abbey.widen_belt())})
	out.append({"key": "dish", "place": "things", "id": _heap(purse_shown if purse_shown >= 0 else ostia), "rect": Rect2(J.dish[0] - 74, J.dish[1] - 64, 148, 118), "tip": "Your ostia: %d. Lead wafers of the order, the abbey's coin." % ostia})
	out.append({"key": "till", "place": "things", "id": _till(), "rect": Rect2(J.till[0] - 112, J.till[1] - 46, 224, 92), "tip": "Fenn's counting board. Every wafer goes back to the order. He keeps very good books."})
	return out

func _write() -> void:
	var J := kit.J
	var G: Dictionary = J.goods
	var hd: Array = G.head
	_shadow(_lbl("Goods for the road", Vector2(hd[0], hd[1]), Vector2(hd[2], hd[3]), 21, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_CENTER, words))
	var st: Array = Run.meta.stock.get("gear", [])
	for i in mini(st.size(), G.at.size()):
		var it: Dictionary = st[i].item
		var gd: Dictionary = Run.C.gear[it.id]
		var s: int = seats.l[i][1]
		var c := float(G.at[s][0])
		var y := float(G.at[s][1])
		var nm := _named(Abbey.item_name(it), c, y + G.name[0], G.name[1], 19, TableSmithy._rar(it))
		var ny := 24.0 if UiStyle.font_sc.get_multiline_string_size(nm.text, HORIZONTAL_ALIGNMENT_CENTER, G.name[1], nm.get_theme_font_size("font_size")).y < 34.0 else 44.0
		var l := _lbl(gd.text + ((" For the %s." % Data.HEROES[gd.cls].name) if gd.cls != null else ""), Vector2(c - G.text[1] / 2.0, y + G.name[0] + ny), Vector2(G.text[1], 88), 16, UiStyle.font_it, Color("f0e4c8"), HORIZONTAL_ALIGNMENT_CENTER, words)
		l.add_theme_constant_override("line_spacing", -3)
		_shadow(l)
	for s in gone:
		if int(s) < G.at.size():
			marks.add_child(TablePiece.mark(kit, "good", gone[s], Vector2(G.at[s][0], G.at[s][1])))
	if st.is_empty():
		_shadow(_lbl("Fenn's shelves are bare until the next descent.", Vector2(500, 560), Vector2(600, 30), 20, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER, words))
	# his flasks
	var F: Dictionary = J.flasks
	var fl: Array = Run.meta.stock.get("flasks", [])
	_shadow(_lbl("Flasks, brewed by the Alchemists · %d each" % int(Abbey.A.almonry.flask_price), Vector2(F.head[0], F.head[1]), Vector2(F.head[2], F.head[3]), 18, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_CENTER, words))
	for i in mini(fl.size(), F.at.size()):
		_named(Data.CARDS[fl[i]].name, F.at[flask_seats[i]][0], F.name, F.cell, 16, Color("f0e4c8"))
	# the belt
	var B: Dictionary = J.belt
	var on: int = Run.meta.provisions.belt.size()
	_shadow(_lbl("The belt · %d of %d" % [on, int(Run.meta.belt_max)], Vector2(B.head[0], B.head[1]), Vector2(B.head[2], B.head[3]), 20, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_CENTER, words))
	var why := ""
	if on >= int(Run.meta.belt_max) and not fl.is_empty():
		why = "The belt is full: widen it, or the flasks wait in their straw."
	elif on == 0:
		why = "A Wineskin is given free if the belt goes out bare."
	_shadow(_lbl(why, Vector2(B.widen[0] - 4, B.widen[1] + 52), Vector2(B.widen[2] + 8, 48), 16, UiStyle.font_it, Color("e9dcc0"), HORIZONTAL_ALIGNMENT_CENTER, words))
	var n: Array = J.note
	_lbl("Alms given at the gate this season: bread to the road-folk, salt to the drowned villages. The goods here are what is left over, and they are not free.", Vector2(n[0] + 20, n[1] + 18), Vector2(n[2] - 38, n[3] - 30), 17, UiStyle.font_it, TAG_INK, HORIZONTAL_ALIGNMENT_LEFT, words)
	# what you bring
	var A: Dictionary = J.arm
	var arm: Array = Run.meta.armoury
	var ap := TableSmithy.pages(arm.size(), PER)
	var q0: int = clampi(page2, 0, ap - 1) * PER
	_pager(A.head, "Your armoury", ap, q0 / PER, func(d): page2 = q0 / PER + d; refresh())
	_shadow(_lbl("Fenn buys back at %d in the hundred." % int(round(float(Abbey.A.almonry.sell_rate) * 100)), Vector2(A.sub[0], A.sub[1]), Vector2(A.sub[2], A.sub[3]), 16, UiStyle.font_it, Color("e9dcc0"), HORIZONTAL_ALIGNMENT_CENTER, words))
	for i in range(q0, mini(arm.size(), q0 + PER)):
		var r: int = (i - q0) / 2
		var c: float = A.x[(i - q0) % 2] + A.slant * r
		var y: float = A.y + A.row * r
		_named(Abbey.item_name(arm[i]), c, y + A.name, A.cell, 16, TableSmithy._rar(arm[i]), 13)
		_price(Vector2(c, y + A.price), Abbey.sell_value(arm[i]), true)
	if arm.is_empty():
		_shadow(_lbl("Nothing hangs in the armoury. Gear found on the road comes home here.", Vector2(A.sub[0] + 14, 300), Vector2(A.sub[2] - 28, 120), 18, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER, words))
