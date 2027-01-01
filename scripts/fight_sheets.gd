class_name FightSheets
extends RefCounted
## What the books and the table read over a fight are written with (the sheets of parchment they were went on 2026-12-31: the Paths are in the Tips
## book, scripts/tips_book.gd; the Chronicle is scripts/chronicle_book.gd; a hero's deck lies on scripts/deck_table.gd).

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

static func _upper(t: String) -> String:
	return t if t == "" else t.substr(0, 1).to_upper() + t.substr(1)

## A course's colour as ink on parchment: the same hue, dark enough to read (lightning's yellow was not).
static func course_ink(el: String) -> Color:
	var c: Color = Data.ELEMENT_COLOR[el]
	while c.get_luminance() > 0.13:
		c = c.darkened(0.08)
	return c
