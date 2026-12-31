extends Node
## The interface by keyboard (2026-12-23). The whole game answers to the pointer, so the keys drive the pointer, as a
## controller does (pad.gd): Tab and the arrows step it from one thing that can be pressed to the next, Enter or Space
## presses, Esc is the way back. Whatever the pointer brings up (a card lifted, a price in red, a tip) the keys bring up
## too, and four gilt corners mark where they stand until the mouse is moved again.
## In a fight the keys keep their own work (scripts/keys.gd); this comes in only on a sheet laid over it.

const REACH := 5.0        # the corners stand this far off the thing
const GILT := Color("e8bf62")

var on := false           # the keys have the pointer
var at: Node = null       # the control they stand on
var spot := {}            # or a place that is no control: {key, name, rect: Callable}
var _was := Rect2()       # where that was, in stage px: a screen drawn again is taken up at the same place
var _was_text := ""
var _ours: Array = []     # where the keys have lately laid the pointer: a move that lands there is not the mouse's
var _lost := 0
var _marks: Control
var _shown := Rect2()

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	process_priority = 100   # after the screens have moved their things
	var l := CanvasLayer.new()
	l.layer = 126
	add_child(l)
	_marks = Control.new()
	_marks.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_marks.visible = false
	_marks.set_meta("no_flair", true)
	_marks.draw.connect(_draw_marks)
	l.add_child(_marks)

# ------------------------------------------------------------------ what can be stepped to
func _main() -> Node:
	return get_tree().root.get_node_or_null("Main") if get_tree().root.has_node("Main") else _find_main()

func _find_main() -> Node:   # a test hangs the scene on the window under a name of its own
	for c in get_tree().root.get_children():
		if c.has_method("open_church"):
			return c
	return null

## A fight has the keys: its board is up and no sheet of settings lies over it.
func _fighting(m: Node) -> bool:
	return m != null and m.board != null and m.board.visible and not m.s.is_empty() and (m.run_ui == null or not m.run_ui.visible) \
		and not (m.hub != null and m.hub.visible) and not _sheet_over(m)

static func _sheet_over(m: Node) -> bool:
	for c in m.get_children():
		if c is SettingsPanel and not c.is_queued_for_deletion():
			return true
	return false

static func _area(c: Control) -> Rect2:
	return LaidInk.place(c, c.get_global_transform() * Rect2(Vector2.ZERO, c.size))      # words on a leaf are marked where they are seen

static func _can(c: Control) -> bool:
	if c.has_meta("walk_skip"):
		return false
	if c is BaseButton:
		return not (c as BaseButton).disabled and c.mouse_filter != Control.MOUSE_FILTER_IGNORE
	if c is UiCard:
		return (c as UiCard).reward_cb.is_valid() and c.mouse_filter != Control.MOUSE_FILTER_IGNORE
	return (c is HSlider and (c as HSlider).editable) or (c is LineEdit and (c as LineEdit).editable)

## Every control in view, as they are drawn, the last on top: [control, its place on the stage, its height].
func _gather() -> Array:
	var out := []
	_walk(get_tree().root, 0, 0, 1.0, Rect2(-Stage.off, Stage.vs), out)
	for i in out.size():
		out[i].append(i)
	out.sort_custom(func(a, b): return a[2] < b[2] if a[2] != b[2] else a[3] < b[3])
	return out

func _walk(n: Node, layer: int, z: int, a: float, clip: Rect2, out: Array) -> void:
	if n.is_queued_for_deletion() or n == self:
		return
	if n is CanvasLayer:
		if not (n as CanvasLayer).visible or (n as CanvasLayer).layer == 128:   # the fill round the stage (stage.gd)
			return
		layer = (n as CanvasLayer).layer
		z = 0
	elif n is Window and n != get_tree().root:
		return
	elif n is CanvasItem:
		var ci := n as CanvasItem
		a *= ci.modulate.a
		if not ci.visible or (a < 0.06 and not ci.has_meta("keys_reach")):   # (a card that lies on a table waits unseen over its own picture)
			return
		z = (z if ci.z_as_relative else 0) + ci.z_index
		if ci is Control:
			var c := ci as Control
			var r := _area(c)
			if c.mouse_filter == Control.MOUSE_FILTER_STOP or _can(c):
				var seen := r.intersection(clip)
				if seen.size.x > 3.0 and seen.size.y > 3.0:
					out.append([c, seen, layer * 10000 + z])
			if c.clip_contents or c is ScrollContainer:
				clip = clip.intersection(r)
				if clip.size.x <= 0.0 or clip.size.y <= 0.0:
					return
	for k in n.get_children():
		_walk(k, layer, z, a, clip, out)

## The things that can be pressed now, in reading order: those the pointer would really reach, nothing lying over their
## middle. Each {node, rect} or {key, rect} (a house in the yard, a thing in a room of the abbey).
func things() -> Array:
	var all := _gather()
	var out := []
	for i in all.size():
		var c: Control = all[i][0]
		if not _can(c):
			continue
		var r: Rect2 = all[i][1]
		var mid := r.get_center()
		var clear := true
		for j in range(i + 1, all.size()):
			var o: Control = all[j][0]
			if o.mouse_filter == Control.MOUSE_FILTER_STOP and (all[j][1] as Rect2).has_point(mid) and not c.is_ancestor_of(o) and not o.is_ancestor_of(c):
				clear = false
				break
		if clear:
			out.append({"node": c, "rect": r})
	out.sort_custom(func(p, q):
		var a: Rect2 = p.rect
		var b: Rect2 = q.rect
		if absf(a.get_center().y - b.get_center().y) > minf(a.size.y, b.size.y) * 0.5:
			return a.get_center().y < b.get_center().y
		return a.position.x < b.position.x)
	return _places() + out

## The abbey's own places: the houses round the yard, the keeper and the door of a room.
func _places() -> Array:
	var m := _main()
	if m == null or m.hub == null:
		return []
	var hub: Hub = m.hub
	if not hub.visible or not hub.input_on or hub.panel != null or hub.title_ui != null or hub.get_children().any(func(c): return c is Welcome or c is PatchNotes or c is SettingsPanel):
		return []
	var out := []
	if hub.ring != null and hub.ring.is_visible_in_tree():
		var ring: AbbeyRing = hub.ring
		var ks: Array = ring._meta.get("buildings", {}).keys().filter(func(k): return AbbeyRing.NAMES.has(k) and (ring.lock == "" or k == ring.lock))
		ks.sort_custom(func(x, y): return fposmod(float(ring._meta.buildings[x].az), TAU) < fposmod(float(ring._meta.buildings[y].az), TAU))
		for k in ks:
			out.append({"key": k, "house": true, "rect": ring.rect_of(k)})
	else:
		for s in hub.spots:
			var b := Rect2(s.poly[0], Vector2.ZERO)
			for p in s.poly:
				b = b.expand(p)
			out.append({"key": String(s.id), "rect": Rect2(b.position + (hub.world.position if hub.still_room else Vector2.ZERO), b.size)})
	return out

# ------------------------------------------------------------------ the keys
func _input(ev: InputEvent) -> void:
	if on and not LaidInk.passing and ev is InputEventMouse and not _ours.any(func(q): return (ev as InputEventMouse).position.distance_to(q) < 4.0):
		_let_go()   # the mouse was moved: the pointer is its own again
	if not (ev is InputEventKey) or not ev.pressed or SettingsPanel.capturing:
		return
	var k := ev as InputEventKey
	if k.ctrl_pressed or k.alt_pressed or k.meta_pressed:
		return
	var m := _main()
	if m == null or m.entering_fight or _fighting(m) or _popup():
		return
	var typing := get_viewport().gui_get_focus_owner()
	if typing is LineEdit and not k.keycode in [KEY_TAB, KEY_ESCAPE]:
		return
	var used := true
	match k.keycode:
		KEY_TAB:
			if typing != null:
				typing.release_focus()
			_step(-1 if k.shift_pressed else 1)
		KEY_LEFT, KEY_RIGHT, KEY_UP, KEY_DOWN:
			used = _arrow({KEY_LEFT: Vector2.LEFT, KEY_RIGHT: Vector2.RIGHT, KEY_UP: Vector2.UP, KEY_DOWN: Vector2.DOWN}[k.keycode], m)
		KEY_ENTER, KEY_KP_ENTER, KEY_SPACE:
			used = on and not k.echo
			if used:
				_press()
			elif on:
				used = true   # held down: once is once
		KEY_ESCAPE:
			used = not k.echo and _back(m)
		_:
			used = false
	if used:
		get_viewport().set_input_as_handled()

func _popup() -> bool:
	for w in get_tree().root.get_embedded_subwindows():
		if w is PopupMenu and w.visible:   # a menu takes the keys itself; a tip under the pointer does not
			return true
	return false

func _step(dir: int) -> void:
	var t := things()
	if t.is_empty():
		return
	var i := _index(t)
	if i < 0:
		_stand(_first(t))
	else:
		_stand(t[posmod(i + dir, t.size())])

func _index(t: Array) -> int:
	if not on:
		return -1
	for i in t.size():
		if (t[i].has("node") and t[i].node == at and at != null) or (t[i].has("key") and at == null and spot.get("key", "") == t[i].key):
			return i
	return -1

## Where the keys come in: the red ribbon if there is one (what the screen is for), else the first thing on it.
func _first(t: Array) -> Dictionary:
	var m := _main()
	if m != null and m.run_ui != null and m.run_ui.spoils != null and is_instance_valid(m.run_ui.spoils):   # on the floor after a fight: the cards that lie there
		for x in t:
			if x.has("node") and x.node is UiCard:
				return x
	for x in t:   # a thing in a place that is the way on (the key on its cushion)
		if x.has("node") and x.node.has_meta("key_first"):
			return x
	for x in t:
		if x.has("node") and x.node.has_meta("ink") and String(x.node.get_meta("ink")).begins_with("banner"):
			return x
	for x in t:   # on the chart, the rooms that can be entered
		if x.has("node") and x.node.has_meta("sfx_press") and String(x.node.get_meta("sfx_press")) == "map.node.select":
			return x
	return t[0]

func _arrow(d: Vector2, m: Node) -> bool:
	if on and at is HSlider and d.y == 0.0:
		var s := at as HSlider
		s.value += d.x * (s.max_value - s.min_value) / 20.0
		s.drag_ended.emit(true)
		return true
	var hub: Hub = m.hub
	if d.y == 0.0 and hub != null and hub.visible and hub.panel == null and hub.title_ui == null and hub.input_on and hub.ring != null and hub.ring.is_visible_in_tree():
		return false   # the yard turns with the arrows
	if d.y == 0.0 and _album(get_tree().root) != null:
		return false   # and the album turns its leaves
	var t := things()
	if t.is_empty():
		return false
	var i := _index(t)
	if i < 0:
		_stand(_first(t))
		return true
	var from: Rect2 = t[i].rect
	var best := -1
	var least := 1e9
	for j in t.size():
		if j == i:
			continue
		var r: Rect2 = t[j].rect
		var ahead: float
		var aside: float
		if d.x != 0.0:
			ahead = (r.position.x - from.end.x) if d.x > 0.0 else (from.position.x - r.end.x)
			aside = maxf(0.0, maxf(r.position.y - from.end.y, from.position.y - r.end.y))
			if (r.get_center().x - from.get_center().x) * d.x <= 1.0:
				continue
		else:
			ahead = (r.position.y - from.end.y) if d.y > 0.0 else (from.position.y - r.end.y)
			aside = maxf(0.0, maxf(r.position.x - from.end.x, from.position.x - r.end.x))
			if (r.get_center().y - from.get_center().y) * d.y <= 1.0:
				continue
		if ahead < -minf(from.size.length(), r.size.length()) * 0.5:
			continue
		var far := maxf(ahead, 0.0) + aside * 2.5 + absf((r.get_center() - from.get_center()).dot(Vector2(d.y, d.x).abs())) * 0.15
		if far < least:
			least = far
			best = j
	if best >= 0:
		_stand(t[best])
	return true

static func _album(n: Node) -> Node:
	for c in n.get_children():
		if c is CardAlbum and not c.is_queued_for_deletion():
			return c
		if c is Control or c is CanvasLayer:
			var f := _album(c)
			if f != null:
				return f
	return null

func _press() -> void:
	if at is LineEdit:
		(at as LineEdit).grab_focus()
		return
	_click(true)
	await get_tree().process_frame
	await get_tree().process_frame
	_click(false)

## Esc: the button that goes back, if the screen has one; on a screen that only asks for a choice, the settings, as in a
## fight. Never one that ends something (Leave, Take nothing, Turn back). False: whoever is there answers Esc itself.
const BACK := ["keep the descent", "step back", "back", "close", "not now", "cancel", "back to the cards", "back to all the cards", "back to the market", "back to the camp", "back to the fire", "put it back", "back to their things", "back to the map", "another card", "back to the doors", "back to the yard"]
func _back(m: Node) -> bool:
	var typing := get_viewport().gui_get_focus_owner()
	if typing is LineEdit:
		typing.release_focus()
		return true
	if _album(get_tree().root) != null or (m.hub != null and m.hub.visible and m.hub.panel != null):
		return false
	var t := things()
	var pick: BaseButton = null
	var rank := BACK.size()
	for x in t:
		if x.has("node") and x.node is Button:
			var i := BACK.find((x.node as Button).text.strip_edges().to_lower())
			if i >= 0 and i < rank:
				rank = i
				pick = x.node
	if pick != null:
		pick.pressed.emit()
		return true
	if m.run_ui == null or not m.run_ui.visible or _sheet_over(m):
		return false
	SettingsPanel.open(m)
	return true

# ------------------------------------------------------------------ standing on a thing
func _stand(x: Dictionary) -> void:
	on = true
	_lost = 0
	at = x.get("node")
	spot = {} if at != null else x
	if x.get("house", false):
		_main().hub.ring.face(String(x.key), 0.45)
	_was = x.rect
	_was_text = (at as Button).text if at is Button else ""
	Sfx.play("ui.hover", {"vol_db": -4.0})
	_point(true)

func _let_go() -> void:
	on = false
	at = null
	spot = {}
	_marks.visible = false

func _here() -> Rect2:
	if at != null and is_instance_valid(at):
		return _area(at as Control)
	if spot.get("house", false):
		var m := _main()
		return m.hub.ring.rect_of(String(spot.key)) if m != null and m.hub != null and m.hub.ring != null else Rect2()
	return spot.get("rect", Rect2())

## The pointer laid on the thing.
var _pointed := Vector2(-9999, -9999)
func _point(force := false) -> void:
	var r := _here()
	if r.size.x <= 0.0:
		return
	var vp := get_viewport()
	var seen := r.intersection(Rect2(-Stage.off, Stage.vs))
	var p := vp.canvas_transform * seen.get_center()
	if not force and p.distance_to(_pointed) < 6.0:
		return
	_pointed = p
	_ours.append(p)
	if _ours.size() > 6:
		_ours.pop_front()
	vp.warp_mouse(p)
	var mv := InputEventMouseMotion.new()
	mv.position = vp.get_final_transform() * p
	mv.global_position = mv.position
	Input.parse_input_event(mv)

func _click(down: bool) -> void:
	var b := InputEventMouseButton.new()
	b.button_index = MOUSE_BUTTON_LEFT
	b.pressed = down
	b.position = get_viewport().get_final_transform() * _pointed
	b.global_position = b.position
	Input.parse_input_event(b)

func _process(_dt: float) -> void:
	if not on:
		return
	var m := _main()
	if m == null or m.entering_fight or _fighting(m):
		_let_go()
		return
	if _lost == 0 and not _stands():
		at = null
		spot = {}
		_lost = 1
	if _lost > 0:
		_lost += 1
		_marks.visible = false
		if _lost % 8 == 4:   # the screen is being drawn again: taken up at the same place, or where the new one begins
			var t := things()
			if not t.is_empty():
				_stand(_again(t))
		elif _lost > 240:
			_let_go()
		return
	_was = _here()
	if at is UiCard or spot.get("house", false):
		_point()
	_marks.visible = _was.size.x > 0.0
	if _shown != _was:
		_shown = _was
		_marks.queue_redraw()

func _stands() -> bool:
	if not spot.is_empty():
		return _places().any(func(x): return x.key == spot.key)
	return is_instance_valid(at) and not at.is_queued_for_deletion() and (at as Control).is_visible_in_tree() and _can(at as Control)

func _again(t: Array) -> Dictionary:
	for x in t:
		if x.has("node") and x.node is Button and (x.rect as Rect2).get_center().distance_to(_was.get_center()) < 8.0:
			return x
	if _was_text != "":
		for x in t:
			if x.has("node") and x.node is Button and (x.node as Button).text == _was_text:
				return x
	return _first(t)

func _draw_marks() -> void:
	var r := _shown.grow(REACH)
	var l := clampf(minf(r.size.x, r.size.y) * 0.3, 9.0, 26.0)
	for pass_ in [[6.0, Color(0.06, 0.03, 0.02, 0.8)], [2.6, GILT]]:
		for c in 4:
			var p := Vector2(r.position.x if c % 2 == 0 else r.end.x, r.position.y if c < 2 else r.end.y)
			var sx := l if c % 2 == 0 else -l
			var sy := l if c < 2 else -l
			_marks.draw_polyline(PackedVector2Array([p + Vector2(sx, 0), p, p + Vector2(0, sy)]), pass_[1], pass_[0], true)
