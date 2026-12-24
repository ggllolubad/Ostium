class_name TableCellarium
extends TableView
## Godric's counter. On his side of the chalk line the stores, each with its tag: a press brings one across. On yours, one by one, everything that goes
## down with you; what you bought today has a chalk cross by it, and a press sends that very piece back. The slate keeps the count.
## Everything the panel did (ShopPanel._build_cellarium) is done here.

const KEYS := ["food", "light", "medicine", "tools"]
const USUAL := {"food": 8, "light": 6, "medicine": 2, "tools": 2}
const WAYS := {"food": 9, "light": 7, "medicine": 6, "tools": 5}      # how many different ones are drawn (provisions.py): no two alike side by side
const WORKS := {"food": ["provisioner", 2], "light": ["lamplighter", 2], "medicine": ["surgeon", 1]}

var rows := {}               # key -> the pieces bought today, each by its own number: the one that is pressed is the one that goes
var next_no := 100

static func works(key: String) -> int:
	return int(WORKS[key][1]) if WORKS.has(key) and Run.meta.unlocked.has(WORKS[key][0]) else 0

static func given(key: String) -> int:      # what the abbey sends with every company
	return int(USUAL[key]) + works(key)

## Which of its kind a piece is: what the abbey sends is counted from the first, what is bought goes on after the last that can be sent.
static func kind(key: String, no: int) -> int:
	return (no if no < 100 else no - 100 + int(USUAL[key]) + (int(WORKS[key][1]) if WORKS.has(key) else 0)) % int(WAYS[key])

static func spot(J: Dictionary, i: int, q: int) -> Vector2:
	var r: Dictionary = J.rows[KEYS[i]]
	var c := int(r.cols)
	return Vector2(J.lanes[i] + r.at[0] + (q % c) * r.step[0], r.at[1] + (q / c) * r.step[1])

static func goods(k: TableSet, v := {}) -> Array:
	var J := k.J
	var out := []
	for i in KEYS.size():
		var key: String = KEYS[i]
		var own := given(key)
		var nos: Array = (v.get("rows", {}) as Dictionary).get(key, range(100, 100 + int(Run.meta.provisions[key])))
		var sz := Vector2(J.rows[key].step[0], J.rows[key].step[1])
		if int(J.rows[key].cols) == 1:
			sz.x = J.lane - 12
		for q in own + nos.size():
			var no: int = q if q < own else nos[q - own]
			var at := spot(J, i, q)
			out.append({"key": "%s:%d" % [key, no], "place": key, "id": "one_%s_%d" % [key, kind(key, no)], "at": at, "rect": Rect2(at - sz / 2.0, sz), "good": key, "no": no, "mine": q >= own})
	return out

func _view() -> Dictionary:
	for key in KEYS:
		var l: Array = rows.get(key, [])
		var n := int(Run.meta.provisions[key])
		while l.size() > n:
			l.pop_back()
		while l.size() < n:
			l.append(next_no)
			next_no += 1
		rows[key] = l
	return {"rows": rows}

func store(i: int) -> Vector2:
	return Vector2(kit.J.lanes[i] + kit.J.lane / 2.0, kit.J.store)

func goods_now() -> Array:
	var J := kit.J
	var ostia := int(Run.meta.ostia)
	var out := goods(kit, _view())
	for w in out:
		var x: Dictionary = w
		var c: Dictionary = Abbey.A.cellarium[w.good]
		w.from = store(KEYS.find(w.good))
		if w.mine:
			w.tip = "%s\nBought for this descent. Click to put it back on his side: %d ostia returned." % [c.text, int(c.price)]
			w.cb = func():
				(rows[x.good] as Array).erase(x.no)
				away[x.key] = x.from
				act(Abbey.provision(x.good, -1))
		else:
			w.tip = "%s\nThe abbey sends this with every company." % c.text
	for i in KEYS.size():
		var key: String = KEYS[i]
		var c: Dictionary = Abbey.A.cellarium[key]
		var left := int(c.cap) - int(Run.meta.provisions[key])
		var tg: Array = J.tag
		var x0: float = J.lanes[i]
		out.append({"key": "buy:" + key, "place": "things", "id": ("buy_" if left > 0 else "out_") + key, "rect": Rect2(x0 + 8, J.store - 100, J.lane - 14, tg[1] + tg[3] + 100 - J.store + 4),
			"tag": Rect2(x0 + tg[0], tg[1] + 2, tg[2], tg[3] - 4), "name": c.name if left > 0 else "No more of these", "price": int(c.price) if left > 0 else 0, "off": left <= 0 or ostia < int(c.price),
			"tip": "%s\n%s" % [c.text, ("Click to take one for %d ostia. Up to %d more." % [int(c.price), left]) if left > 0 else "Godric will not let more leave the cellar."],
			"cb": func(): act(Abbey.provision(key, 1))})
	out.append({"key": "dish", "place": "things", "id": _heap(purse_shown if purse_shown >= 0 else ostia), "rect": Rect2(J.dish[0] - 72, J.dish[1] - 62, 144, 118), "tip": "Your ostia: %d. Lead wafers of the order, the abbey's coin." % ostia})
	out.append({"key": "till", "place": "things", "id": _till(), "rect": Rect2(J.till[0] - 66, J.till[1] - 66, 132, 116), "tip": "Godric's till: the foot of a brandy keg."})
	return out

func _write() -> void:
	var J := kit.J
	var spent_all := 0
	for i in KEYS.size():
		var key: String = KEYS[i]
		var have := int(Run.meta.provisions[key])
		var c: float = J.lanes[i] + J.lane / 2.0
		spent_all += have * int(Abbey.A.cellarium[key].price)
		_shadow(_lbl("%d" % (given(key) + have), Vector2(c - 60, J.num[0]), Vector2(120, J.num[1]), 40, UiStyle.font_bl, Color("f4e2b4"), HORIZONTAL_ALIGNMENT_CENTER, words))
		var w := works(key)
		_shadow(_lbl("%d usual%s · +%d bought" % [USUAL[key], (" · +%d works" % w) if w > 0 else "", have], Vector2(c - J.lane / 2.0, J.note[0]), Vector2(J.lane, J.note[1]), 18, UiStyle.font_it, Color("f6e8c8"), HORIZONTAL_ALIGNMENT_CENTER, words))
		for q in range(given(key), given(key) + have):      # a chalk cross by what was bought today
			var at := spot(J, i, q) + Vector2(J.rows[key].cross[0], J.rows[key].cross[1])
			_shadow(_lbl("+", at - Vector2(10, 12), Vector2(20, 22), 20, UiStyle.font_sc, Color("f0ead8"), HORIZONTAL_ALIGNMENT_CENTER, words))
	_slate(spent_all)

## His count for the next descent, in chalk.
func _slate(cost: int) -> void:
	var s: Array = kit.J.slate
	var p: Dictionary = Run.meta.provisions
	var x := float(s[0]) + 18.0
	var wd := float(s[2]) - 38.0
	var y := [float(s[1]) + 20.0]      # in a box, so that the line below can move it on
	var put := func(a: String, b: String, h: float, fs := 18) -> void:
		var bw := 0.0
		if b != "":
			bw = UiStyle.font_it.get_string_size(b, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x + 4.0
			_lbl(b, Vector2(x + wd - bw, y[0]), Vector2(bw, 26), fs, UiStyle.font_it, CHALK, HORIZONTAL_ALIGNMENT_RIGHT, words)
		var f := fs
		while f > 14 and UiStyle.font_it.get_string_size(a, HORIZONTAL_ALIGNMENT_LEFT, -1, f).x > wd - bw - 4.0:
			f -= 1
		_lbl(a, Vector2(x, y[0]), Vector2(wd - bw, 26), f, UiStyle.font_it, CHALK, HORIZONTAL_ALIGNMENT_CENTER if b == "" else HORIZONTAL_ALIGNMENT_LEFT, words)
		y[0] += h
	put.call("For the next descent", "", 40.0, 19)
	for key in KEYS:
		put.call(Abbey.A.cellarium[key].name, "%d" % (given(key) + int(p[key])), 32.0)
	y[0] += 14.0
	put.call("Flasks on the belt", "", 25.0)
	put.call("%d of %d" % [p.belt.size(), int(Run.meta.belt_max)], "", 36.0)
	put.call("Relics carried", "", 25.0)
	put.call("%d of %d" % [Run.meta.carried.size(), Abbey.carry_cap()], "", 44.0)
	put.call("Chalked to the order", "", 25.0)
	put.call("%d ostia" % cost, "", 30.0, 20)
