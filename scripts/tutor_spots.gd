class_name TutorSpots
extends RefCounted
## What the tips point at outside a fight (2026-12-30): the things on the keepers' tables, the rooms on the map, the
## choices of an event, the cards on the floor. Every place is found fresh each frame from what stands on the screen, in
## stage px. Tutor.SOON means the camera is still on its way, however slow the machine, and the tip waits for it; an empty
## Rect2 that it is not there.
## A tip that points at nothing stands in the middle of the screen, over the very thing it speaks of: give it a target.
## The fight's own are in main.gd (_tutor_targets), the yard's and the keepers' in hub.gd.

static var _memo := []      # the last table asked for: [its id, what, when, the place]

static func install(main: Node) -> void:
	Tutor.provide("table", func(what: String) -> Rect2: return table(main.hub, what))
	Tutor.provide("company", func(_x: String) -> Rect2: return company(main.hub))
	Tutor.provide("run", func(what: String) -> Rect2: return run(main, what))

## Things on the open keeper's table by the names their pieces carry (table_*.gd, "key"), several with commas:
## "table:letter,price". "cells" is Sister Ide's case, which may be empty, and the
## cloth before it.
const UNDER := {"almonry": 80.0, "infirmarium": 26.0}      # what is written under the last row belongs to it
static func table(hub: Node, what: String) -> Rect2:
	if hub == null or not is_instance_valid(hub.panel) or hub.panel.is_queued_for_deletion():
		return Rect2()
	var t := hub.panel as TableView
	if t == null:
		return company(hub, true)      # the old panel (the setting "shop_tables" off): its left page
	if t.going != 0:
		return Tutor.SOON
	if not t.is_visible_in_tree():
		return Rect2()
	if _memo.size() == 4 and _memo[0] == t.get_instance_id() and _memo[1] == what and Time.get_ticks_msec() - int(_memo[2]) < 250:
		return _memo[3]      # asked every frame; the table does not change that fast
	var out := Rect2()
	var names := what.split(",")
	for w in t.goods_now():
		if names.has(String(w.key).get_slice(":", 0)):
			for k in ["rect", "tag"]:
				if w.has(k):
					out = _with(out, w[k])
	if names.has("cells") and t.kit.J.has("cells"):
		for c in t.kit.J.cells:
			out = _with(out, Rect2(Vector2(c[0], c[1]) - Vector2(48, 40), Vector2(96, 80)))
		var cl: Array = t.kit.J.cloth.rect
		out = _with(out, Rect2(cl[0], cl[1], cl[2], cl[3]))
	if out.size != Vector2.ZERO:
		out.size.y += float(UNDER.get(t.shop, 0.0))
	if out.size != Vector2.ZERO:
		out = t.get_global_transform() * out
	_memo = [t.get_instance_id(), what, Time.get_ticks_msec(), out]
	return out

## The four places at the head of the company's page (`page`: the whole of it).
static func company(hub: Node, page := false) -> Rect2:
	if hub == null or not is_instance_valid(hub.panel) or hub.panel.is_queued_for_deletion() or not hub.panel.L.has("left"):
		return Rect2()
	var l: Array = hub.panel.L.left
	return hub.panel.get_global_transform() * Rect2(l[0], l[1] + (0.0 if page else 50.0), l[2], float(l[3]) if page and l.size() > 3 else 178.0)

## The church, the road and what is won on it.
static func run(main: Node, what: String) -> Rect2:
	var ui = main.run_ui
	match what:
		"cards":       # on the floor after a fight: a descent's, or the crypt's (main's overlay)
			var v = main.overlay if is_instance_valid(main.overlay) and main.overlay is SpoilsHall else ui.spoils
			if v == null or not is_instance_valid(v):
				return Rect2(300, 200, 1000, 480) if ui.visible else Rect2()      # the old sheets
			if v.going:
				return Tutor.SOON
			return Rect2(306, 236, 1000, 536 if v is SpoilsHall else 494)
	if ui == null or not ui.visible or ui.screen == null or not is_instance_valid(ui.screen):
		return Rect2()
	match what:
		"rooms":       # the rooms the company may enter next
			return _buttons(ui.screen, func(b, _r): return b is TextureButton and not b.disabled)
		"stores":      # the strip over the map: gold, food, light, doom
			return Rect2(14, 8, 1160, 88)
		"shapes":
			return Rect2(100, 214, 460, 5 * 67.0 if not Demo.active() else 67.0)
		"choices":     # an event's, a shrine's or a cache's slips
			return _buttons(ui.screen, func(_b, r): return r.size.x > 280.0 and r.size.y > 60.0 and (r.position.x > 700.0 or r.position.y > 800.0))
		"blanket":     # what lies by the camp's fire
			return _buttons(ui.screen, func(_b, r): return r.get_center().y > 560.0 and r.get_center().y < 860.0 and r.size.x > 90.0)
		"purse":       # at the merchant's table, once he has been looked at and the eye has come down to it
			if ui.stall != null and is_instance_valid(ui.stall) and ui.stall.u < 1.0:
				return Tutor.SOON
			return Rect2(1140, 826, 436, 138)
	return Rect2()

static func _with(a: Rect2, b: Rect2) -> Rect2:
	return b if a.size == Vector2.ZERO else a.merge(b)

static func _buttons(on: Node, fits: Callable) -> Rect2:
	var out := Rect2()
	for b in on.find_children("*", "BaseButton", true, false):
		if b.is_visible_in_tree() and not b.is_queued_for_deletion():
			var r: Rect2 = b.get_global_rect()
			if fits.call(b, r):
				out = _with(out, r)
	return out
