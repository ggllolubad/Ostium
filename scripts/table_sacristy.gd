class_name TableSacristy
extends TableView
## Sister Ide's cope chest. In the middle the relic case, six by three on crimson: what came home still tied in its veil until she has handled it, the
## rest to be taken up and laid on the altar cloth before you, where it goes down with the company; in the arcade of its lid the fifteen Teeth; at your
## right what she will part with. What is paid rings in her silver bowl. Everything the panel did (ShopPanel._build_sacristy) is done here.

const PER := 18
const INK_LINEN := Color("1a0e07")

var gone := {}               # seat -> what lay there, for the chalk line
var under: Node2D
var seats: Array = []        # what she sells keeps its place when the other is sold: [id, seat]

static func owned() -> Array:
	return Run.meta.relics.keys()

static func pages() -> int:
	return maxi(1, ceili(owned().size() / float(PER)))

static func carried() -> Array:
	return Run.meta.carried.filter(func(i): return Run.meta.relics.has(i))

## The squares on the altar cloth: the middle one first, then to either side.
static func pall(J: Dictionary, i: int) -> Vector2:
	var at: Array = J.cloth.at[mini(i, J.cloth.at.size() - 1)]
	return Vector2(at[0], at[1])

## A relic under its veil says nothing of what it is; no two that lie beside or above one another are alike.
static func veil(i: int) -> String:
	return "veil_%d" % ((i * 5 + i / 6 * 3) % 6)

static func goods(k: TableSet, v := {}) -> Array:
	var J := k.J
	var out := []
	var cl: Array = Run.meta.get("cleared", [])
	var order: Array = Data.STORY.order
	for i in mini(15, order.size()):
		if cl.has(order[i]):
			var at := Vector2(J.niche[i][0], J.niche[i][1])
			out.append({"key": "tooth:%d" % i, "place": "tooth", "id": "tooth_%02d" % i, "at": at, "rect": Rect2(at - Vector2(26, 58), Vector2(52, 116))})
	var ids := owned()
	var on := carried()
	var q0: int = clampi(int(v.get("page", 0)), 0, pages() - 1) * PER
	for i in range(q0, mini(ids.size(), q0 + PER)):
		if on.has(ids[i]):
			continue
		var c: Array = J.cells[i - q0]
		var at := Vector2(c[0], c[1])
		out.append({"key": "relic:" + ids[i], "place": "relic", "id": veil(i) if Run.meta.relics[ids[i]] == "veiled" else ids[i], "at": at,
			"rect": Rect2(at.x - c[3] / 2.0 - 3, at.y - 52, c[3] + 6, c[2] - at.y + 86), "was": "sale:", "rid": ids[i]})
	for i in on.size():
		var at := pall(J, i)
		out.append({"key": "relic:" + on[i], "place": "relic", "id": on[i], "at": at, "rect": Rect2(at - Vector2(74, 50), Vector2(148, 164)), "rid": on[i], "on": true})
	var st: Array = Run.meta.stock.get("relics", [])
	var sit: Array = v.get("seats", range(st.size()))
	for i in mini(st.size(), J.sale.at.size()):
		var at := Vector2(J.sale.at[sit[i]][0], J.sale.at[sit[i]][1])
		out.append({"key": "sale:%d" % sit[i], "place": "relic", "id": st[i].id, "at": at, "rect": Rect2(at - Vector2(100, 72), Vector2(200, 250)), "rid": st[i].id, "i": i, "seat": sit[i]})
	return out

func _view() -> Dictionary:
	page = clampi(page, 0, pages() - 1)
	var now := []
	var used := []
	var st: Array = Run.meta.stock.get("relics", [])
	for g in st:
		for k in seats:
			if k[0] == g.id and not used.has(k[1]):
				used.append(k[1])
				now.append([g.id, k[1]])
				break
	for g in st:
		if not now.any(func(k): return k[0] == g.id):
			var s := 0
			while used.has(s):
				s += 1
			used.append(s)
			now.append([g.id, s])
	now.sort_custom(func(a, b): return _nth(st, a[0]) < _nth(st, b[0]))
	for k in seats:
		if not used.has(k[1]):
			gone[k[1]] = k[0]
	for s in used:
		gone.erase(s)
	seats = now
	return {"page": page, "seats": now.map(func(k): return k[1])}

static func _nth(st: Array, id: String) -> int:
	for i in st.size():
		if st[i].id == id:
			return i
	return 99

func goods_now() -> Array:
	var J := kit.J
	var out := goods(kit, _view())
	var ostia := int(Run.meta.ostia)
	var ip := int(Abbey.A.sacristy.identify)
	var order: Array = Data.STORY.order
	for w in out:
		var x: Dictionary = w
		var rl: Dictionary = Run.C.relics[w.rid] if w.has("rid") else {}
		match String(w.key).get_slice(":", 0):
			"tooth":
				w.tip = "The Tooth of %s. It is warm." % Data.WORLDS[order[int(String(w.key).get_slice(":", 1))]].name
			"sale":
				var price := int(Run.meta.stock.relics[w.i].price)
				w.tip = "%s\n%s\nClick to buy it for %d ostia. It is laid in the case." % [rl.name, rl.text, price]
				w.off = ostia < price
				w.cb = func():
					page = Run.meta.relics.size() / PER          # the tray it is laid in
					act(Abbey.buy_relic(x.i))
			"relic":
				if Run.meta.relics[w.rid] == "veiled":
					w.tip = "A veiled relic. Sister Ide must handle it before anyone carries it.\nClick and she will tell you what it is, for %d ostia." % ip
					w.off = ostia < ip
					w.cb = func(): act(Abbey.identify(x.rid))
				else:
					w.tip = "%s\n%s\n%s" % [rl.name, rl.text, "Carried into the next descent. Click to leave it in the case." if w.has("on") else "Click to carry it into the next descent."]
					w.cb = func():
						away[x.key] = Vector2(J.cells[8][0], J.cells[8][1])
						act(Abbey.toggle_carry(x.rid))
	for g in out.filter(func(w): return String(w.key).begins_with("sale:")):
		var t: Array = J.sale.tag
		var r := Rect2(g.at.x + t[0], g.at.y + t[1] + 1, t[2], t[3] - 2)
		out.append({"key": "price:%d" % g.seat, "place": "things", "id": "price_%d" % g.seat, "rect": r, "tag": r, "name": "", "price": int(Run.meta.stock.relics[g.i].price), "fs": 19, "off": g.off, "tip": g.tip, "cb": g.cb})
	out.append({"key": "palls", "place": "things", "id": "palls_%d" % clampi(Abbey.carry_cap(), 1, 5)})
	out.append({"key": "dish", "place": "things", "id": _heap(purse_shown if purse_shown >= 0 else ostia), "rect": Rect2(J.dish[0] - 76, J.dish[1] - 68, 152, 128), "tip": "Your ostia: %d. Lead wafers of the order, the abbey's coin." % ostia})
	out.append({"key": "till", "place": "things", "id": _till(), "rect": Rect2(J.till[0] - 58, J.till[1] - 62, 116, 82), "tip": "Ide's silver bowl. She does not see what is laid in it. She hears it."})
	return out

## The squares lie under the relics' own shadows, whatever stands nearer.
func _settle(want: Array) -> void:
	super._settle(want)
	if under == null:
		under = Node2D.new()
		add_child(under)
		move_child(under, marks.get_index())
	for p in pieces:
		if p.key == "palls" and p.get_parent() != under:
			p.shade.reparent(under, false)      # their own shadow goes down first, or it would lie on them
			var gone_with: Array = p.tree_exiting.get_connections()      # moving it must not take its shadow for one that left
			for c in gone_with:
				p.tree_exiting.disconnect(c.callable)
			p.reparent(under, false)
			for c in gone_with:
				p.tree_exiting.connect(c.callable)

func _write() -> void:
	var J := kit.J
	var ids := owned()
	var on := carried()
	var ip := int(Abbey.A.sacristy.identify)
	var lit := int(Run.meta.ostia) >= ip
	_pager(J.head, "The relic case", pages(), page, func(d): page += d; refresh())
	for i in range(page * PER, mini(ids.size(), page * PER + PER)):
		var c: Array = J.cells[i - page * PER]
		var id: String = ids[i]
		if on.has(id):
			_shadow(_lbl("on the cloth", Vector2(c[0] - c[3] / 2.0, c[1] - 6), Vector2(c[3], 24), 16, UiStyle.font_it, Color("c9a99a"), HORIZONTAL_ALIGNMENT_CENTER, words))
		elif Run.meta.relics[id] == "veiled":
			_named("Veiled", c[4] - 26, c[2] + 6, 80, 17, CREAM)
			_price(Vector2(c[4] + 34, c[2] + 18), ip, lit)
		else:
			var l := _named(Run.C.relics[id].name, c[4], c[2] + 6, c[3], 17, CREAM, 14)
			if _lines(l) > 1:
				l.position.y -= 13
	if ids.is_empty():
		_shadow(_lbl("The case is empty. Relics come home from the worlds, veiled.", Vector2(500, 462), Vector2(600, 40), 21, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER, words))
	var order: Array = Data.STORY.order          # a niche that is still empty says whose Tooth it waits for
	for i in mini(order.size(), J.niche.size()):
		if not Run.meta.get("cleared", []).has(order[i]):
			var b := _spot_button()
			b.position = Vector2(J.niche[i][0] - 26, J.niche[i][1] - 58)
			b.size = Vector2(52, 116)
			b.mouse_default_cursor_shape = Control.CURSOR_ARROW
			b.tooltip_text = "%s · %s\nIts Tooth is still in its ruler's keeping." % [ROMAN[i], Data.WORLDS[order[i]].name]
			words.add_child(b)
	# the altar cloth
	var A: Dictionary = J.cloth
	var cap := Abbey.carry_cap()
	_shadow(_lbl("Carried into the next descent · %d of %d" % [on.size(), cap], Vector2(A.head[0], A.head[1]), Vector2(A.head[2], A.head[3]), 21, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_CENTER, words))
	for i in on.size():
		var at := pall(J, i)
		var rl: Dictionary = Run.C.relics[on[i]]
		var y: float = at.y + A.text[0]
		var f := UiStyle.font_sc
		var fs := 19
		while fs > 14 and f.get_string_size(rl.name, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > A.text[1] + 4:
			fs -= 1
		_lbl(rl.name, Vector2(at.x - A.text[1] / 2.0 - 4, y - 4), Vector2(A.text[1] + 8, 24), fs, f, INK_LINEN, HORIZONTAL_ALIGNMENT_CENTER, words)
	if on.is_empty() and not ids.is_empty():
		_shadow(_lbl("Nothing. Click a relic in the case to lay it on the cloth.", Vector2(500, float(A.at[0][1]) - 14), Vector2(600, 28), 19, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER, words))
	# what she will part with
	var G: Dictionary = J.sale
	var st: Array = Run.meta.stock.get("relics", [])
	_shadow(_lbl("Ide will part with", Vector2(G.head[0], G.head[1]), Vector2(G.head[2], G.head[3]), 20, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_CENTER, words))
	for i in mini(st.size(), G.at.size()):
		var rl: Dictionary = Run.C.relics[st[i].id]
		var s: int = seats[i][1]
		var c := float(G.at[s][0])
		var y := float(G.at[s][1])
		var nm := _named(rl.name, c, y + G.name[0], G.name[1], 19, Color("f4d890"))
		var l := _lbl(rl.text, Vector2(c - G.text[1] / 2.0, y + G.text[0] + (17 if _lines(nm) > 1 else 0)), Vector2(G.text[1], 66), 17, UiStyle.font_it, Color("fbf2dc"), HORIZONTAL_ALIGNMENT_CENTER, words)
		l.add_theme_constant_override("line_spacing", -3)
		_shadow(l)
	for s in gone:
		if int(s) < G.at.size():
			marks.add_child(TablePiece.mark(kit, "relic", gone[s], Vector2(G.at[s][0], G.at[s][1])))
	if st.is_empty():
		_shadow(_lbl("Nothing more until the next descent.", Vector2(G.head[0] + 10, 520), Vector2(G.head[2] - 20, 60), 18, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER, words))
	var t: Array = J.note
	_lbl("They come home as they were found, tied in a veil. Ide must hold a thing before anyone carries it. She asks %d ostia, and she is never wrong." % ip, Vector2(t[0] + 20, t[1] + 16), Vector2(t[2] - 38, t[3] - 28), 17, UiStyle.font_it, TAG_INK, HORIZONTAL_ALIGNMENT_LEFT, words)
