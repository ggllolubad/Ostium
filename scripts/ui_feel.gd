class_name UiFeel
extends RefCounted
## What an act on a screen feels like (Cole, 2026-12-23: "a little bit more feedback and flair ... without being too
## much"). One small gesture for each act, tied to what happens in this world: coins leave the purse for the price, a
## bought thing drops into the company's satchel, a seal is pressed on what is signed, a struck card burns, a refused
## price shakes. What each act does and how to call it from a screen: docs/DEVELOPMENT.md, "Interaction feedback".
##
## How it holds together:
##   - everything is drawn on one layer of its own over the screens, so a screen redrawn by the act never cuts it, and
##     nothing on it ever takes the mouse;
##   - an act is called BEFORE the screen redraws itself; where things stand (the purse, a price) is read off the new
##     screen one frame later;
##   - one medium effect at a time: a new one hurries the last away, and a repeat inside a second is smaller;
##   - figures that change roll to the new value through count(); the screen always ends on the true number;
##   - Settings, Game, "Interface effects: Subtle" (or Reduced motion) keeps the rolling figures and the tints only.
## Pictures: assets/art/ui/feel (tools/art/ui/feel.py). Test: tests/feel_test.gd.

const DIR := "res://assets/art/ui/feel/"
const PURSE_KEYS := ["gold", "ostia"]
const REPEAT_MS := 1000        # a medium act this soon after another is a repeat, and smaller
const MONEY_S := 3.0           # a sum this soon after another is heard softer
const LATE_MS := 4000          # a press older than this did not cause what is happening now
const GOOD := [Color("37602c"), Color("b4dca2")]    # the tint of a figure that rose: on parchment, on a dark ground
const BAD := [Color("a5231a"), Color("f08a74")]

static var _tree: SceneTree
static var _main: Node             # the game's main scene, for a card's ghost and co-op
static var _layer: CanvasLayer
static var _stage: Node2D
static var _press := {}            # the last press: rect, at, t, ctrl, cid
static var _seen := {}             # figure key -> the last value shown
static var _roll := {}             # figure key -> {to, now, until}: a roll under way, taken up again by a redrawn screen
static var _where := {}            # figure key -> weakref of the label that shows it
static var _last_ms := -100000
static var _streak := 0
static var _groups: Array = []     # the gestures on show
static var _pack: Node2D           # the satchel, while it is up
static var _pack_tw: Tween
static var _bag_end: Tween
static var _money_n := 0            # sums heard in a row
static var _money_t := -100.0       # when, by the game's own clock (so that a film hears what a player hears)
static var _sum := {}               # the last sum heard: {amount, ostia, at, frame, from: when the first piece leaves, cut: when the next act came, or -1}
static var _bags := [[], []]        # takes not yet heard, gold and ostia
static var _bag_last := -1
static var _clock := 0.0
static var _hush := -1
static var _mine := true
static var _sent := [-1, -1]
static var _shop_was := 0

# ================================================================== setting up, and the last press
## Watches presses from now on. `main` is the game's main scene.
static func install(tree: SceneTree, main: Node = null) -> void:
	_tree = tree
	if main != null:
		_main = main
	_ensure()

static func _ensure() -> bool:
	if _tree == null:
		_tree = Engine.get_main_loop() as SceneTree
	if _tree == null:
		return false
	if _layer == null or not is_instance_valid(_layer):
		_layer = CanvasLayer.new()
		_layer.name = "UiFeel"
		_layer.layer = 92          # over the ink wipe (90): the act is seen through the change of screen
		_layer.follow_viewport_enabled = true
		_stage = Node2D.new()
		_layer.add_child(_stage)
		_layer.add_child(_Watch.new())
		_tree.root.add_child.call_deferred(_layer)
	return true

## True for the whole gestures; false when the player asked for less.
static func full() -> bool:
	return String(UiStyle.settings.get("ui_effects", "full")) != "subtle" and not UiStyle.reduced_motion()

## Reads every press before the interface does: where it was and on what. Any press also ends a large effect early.
class _Watch extends Node:
	func _ready() -> void:
		process_mode = Node.PROCESS_MODE_ALWAYS
	func _process(dt: float) -> void:
		UiFeel._clock += dt
	func _input(ev: InputEvent) -> void:
		if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT:
			UiFeel._pressed(get_viewport(), (ev as InputEventMouseButton).position)
		elif ev is InputEventKey and ev.pressed:
			UiFeel._end_large()

static func _pressed(vp: Viewport, where: Vector2) -> void:
	_end_large()
	var c: Node = vp.gui_get_hovered_control()
	while c != null and not (c is BaseButton or c is UiCard):   # a keyword on a card, a label in a button
		c = c.get_parent() if c.get_parent() is Control or c.get_parent() is CanvasGroup else null
	var at: Vector2 = vp.get_canvas_transform().affine_inverse() * where
	if c == null:
		_press = {"rect": Rect2(at, Vector2.ZERO), "at": at, "t": Time.get_ticks_msec(), "ctrl": null, "cid": ""}
		return
	touch(c as Control)
	_press.at = at
	if c is BaseButton and (c as BaseButton).disabled:
		denied(c as Control)

## Names the control an act came from (the watcher does this for every real press; tests and shortcuts may call it).
static func touch(c: Control) -> void:
	var r := c.get_global_rect()
	_press = {"rect": r, "at": r.get_center(), "t": Time.get_ticks_msec(), "ctrl": weakref(c), "cid": c.card_id if c is UiCard else ""}

static func _fresh() -> bool:
	return not _press.is_empty() and Time.get_ticks_msec() - int(_press.t) < LATE_MS

## Co-op: whose press is this? A player sees only their own gestures (coop.gd calls these two as a press leaves this
## machine and as it is played on every machine).
static func sent(serial: int, idx: int) -> void:
	_sent = [serial, idx]

static func heard(serial: int, idx: int) -> void:
	_mine = _sent[0] == serial and _sent[1] == idx
	if _mine:
		_sent = [-1, -1]
		if not _press.is_empty():
			_press.t = Time.get_ticks_msec()   # however long the wire took, this is that press

## A point above the control last pressed (the portrait over a "Give to" button).
static func pressed_top(up := 0.0) -> Vector2:
	return Vector2(_press.rect.get_center().x, _press.rect.position.y - up) if _fresh() else Vector2(-1, -1)

static func _my_act() -> bool:
	if _main != null and is_instance_valid(_main) and _main.get("coop") != null and _main.coop.in_run:
		return _mine
	return true

## The act has a sound of its own: the plain button sound of the same press stays silent (audio.gd asks).
static func hushed() -> bool:
	return _hush == Engine.get_process_frames()

static func hush() -> void:
	_hush = Engine.get_process_frames()

# ================================================================== figures that change
## Shows `value` in a figure just made, rolling to it from what was last shown under the same key, with a brief tint
## (green for better, red for worse). `text`: a format with one %d, or a Callable(int) -> String. `good`: 1 when more
## is better, -1 when less is (stress), 0 for no tint. Returns the change since it was last shown.
static func count(l: Control, key: String, value: int, text: Variant = "%d", good := 1, delay := 0.0) -> int:
	_where[key] = weakref(l)
	var put := func(v: int) -> void:
		l.set("text", (text as Callable).call(v) if text is Callable else (String(text) % v))
	put.call(value)
	var old := int(_seen.get(key, value))
	_seen[key] = value
	var from := old
	if _roll.has(key) and int(_roll[key].to) == value and Time.get_ticks_msec() < int(_roll[key].until):
		from = int(_roll[key].now)            # the screen was drawn again in the middle of a roll: go on from there
	if from == value or not l.is_inside_tree():
		return value - old
	var dur := clampf(0.22 + absi(value - from) / 160.0, 0.22, 0.6) if full() else 0.2
	if key in PURSE_KEYS and full() and _sum_fresh():
		dur = maxf(dur, float(_sum.at[-1]) + 0.2)      # it counts as long as the coins run
	var roll := {"to": value, "now": from, "until": Time.get_ticks_msec() + int((delay + dur) * 1000.0)}
	_roll[key] = roll
	put.call(from)
	var start := from
	var tw := l.create_tween()
	if delay > 0.0:
		tw.tween_interval(delay)
	tw.tween_method(func(u: float):
		roll.now = roundi(lerpf(float(start), float(value), _ease(u)))
		put.call(roll.now), 0.0, 1.0, dur)
	tw.tween_callback(func():
		roll.now = value
		put.call(value))
	if l is Label and good != 0:
		var col := l.get_theme_color("font_color")
		var pair: Array = GOOD if (value > from) == (good > 0) else BAD
		var hot: Color = pair[1] if col.get_luminance() > 0.45 else pair[0]
		var tt := l.create_tween()
		if delay > 0.0:
			tt.tween_interval(delay)
		tt.tween_method(func(u: float): l.add_theme_color_override("font_color", hot.lerp(col, u)), 0.0, 1.0, dur + 0.45).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	return value - old

static func _ease(u: float) -> float:
	return 1.0 - pow(1.0 - clampf(u, 0.0, 1.0), 2.0)

## Several figures inside one line of rich text: {key: [token with %d, value]}; each token is found in the text and rolled.
static func count_in(rt: RichTextLabel, figures: Dictionary, delay := 0.0) -> void:
	var whole := rt.text
	var from := {}
	var moved := false
	for k in figures:
		var v := int(figures[k][1])
		from[k] = int(_seen.get(k, v))
		moved = moved or int(from[k]) != v
		_seen[k] = v
		_where[k] = weakref(rt)
	if not moved or not rt.is_inside_tree():
		return
	var put := func(u: float) -> void:
		var t := whole
		for k in figures:
			var tok := String(figures[k][0])
			var v := roundi(lerpf(float(from[k]), float(figures[k][1]), _ease(u)))
			var at := t.find(tok % int(figures[k][1]))
			if at >= 0:
				t = t.substr(0, at) + (tok % v) + t.substr(at + (tok % int(figures[k][1])).length())
		rt.text = t
	put.call(0.0)
	var tw := rt.create_tween()
	if delay > 0.0:
		tw.tween_interval(delay)
	tw.tween_method(put, 0.0, 1.0, 0.5 if full() else 0.2)
	tw.tween_callback(func(): rt.text = whole)

## A figure another effect has already counted over: the next screen shows it still.
static func seen(key: String, value: int) -> void:
	_seen[key] = value

## A new descent, another save: figures start afresh and nothing rolls from the last one's.
static func forget(prefix := "") -> void:
	for d in [_seen, _roll, _where]:
		for k in d.keys():
			if prefix == "" or String(k).begins_with(prefix):
				d.erase(k)

static func _purse(key: String) -> Vector2:
	var w: WeakRef = _where.get(key)
	var l: Control = w.get_ref() if w != null else null
	if l == null or not l.is_inside_tree():
		return Vector2(-1, -1)
	var r := l.get_global_rect()
	if l is Label:
		var f := l.get_theme_font("font").get_string_size((l as Label).text, HORIZONTAL_ALIGNMENT_LEFT, -1, l.get_theme_font_size("font_size"))
		var x := r.get_center().x if (l as Label).horizontal_alignment == HORIZONTAL_ALIGNMENT_CENTER else r.position.x + f.x * 0.5 - 24.0
		return Vector2(x, r.position.y + minf(r.size.y, f.y) * 0.5)
	return r.position + Vector2(30, 16)

# ================================================================== prices
## Marks a label (or a small box) as the price of what stands beside it, so a refusal knows what to shake.
static func price(c: CanvasItem) -> void:
	c.add_to_group("feel_price")

static func _price_near(r: Rect2, reach := 80.0) -> Control:
	var best: Control = null
	var bd := reach
	for n in _tree.get_nodes_in_group("feel_price"):
		var c := n as Control
		if c == null or not c.is_visible_in_tree() or c.is_queued_for_deletion():
			continue
		var p := c.get_global_rect().get_center()
		var d := p.distance_to(p.clamp(r.position, r.end))
		if d <= bd:             # the newest wins: a screen on its way out may still show its own
			bd = d
			best = c
	return best

## Not enough to pay: the price shakes, dull and red.
static func refused() -> void:
	hush()
	if not _ensure() or not _fresh() or not _my_act():
		return
	var r: Rect2 = _press.rect
	await _tree.process_frame
	var c := _price_near(r)
	if c != null:
		_flush(c)
		_shake(c, 5.0)

## A thing that is locked, or cannot be paid for, was pressed: it holds. One low knock, a 3 px shake, its price in red.
static func denied(c: Control) -> void:
	if c.has_meta("feel_quiet") or Time.get_ticks_msec() - int(c.get_meta("feel_denied", -1000)) < 350:
		return
	c.set_meta("feel_denied", Time.get_ticks_msec())
	Sfx.play("ui.error", {"vol_db": -7.0})
	var p: Control = null
	for k in c.get_children():
		if k is Label and (k as Label).text.is_valid_int():
			p = k
	if p != null:
		_flush(p)
	_shake(p if p != null else c, 3.0)

## A card in the hand that cannot be played now: the card itself holds (its body only; the fan keeps its place).
static func card_denied() -> void:
	if not _fresh() or _press.cid == "":
		return
	var c: UiCard = _press.ctrl.get_ref()
	if c != null and c.body != null and Time.get_ticks_msec() - int(_press.t) < 200:
		_shake(c.body, 3.0)

## The act was refused for another reason than money (the belt is full, a calling not yet earned): what was pressed holds.
static func holds() -> void:
	hush()
	var c: Control = _press.ctrl.get_ref() if _fresh() and _press.ctrl != null else null
	if c != null:
		denied(c)
	else:
		Sfx.play("ui.error", {"vol_db": -7.0})

static func _shake(c: CanvasItem, px: float) -> void:
	if not full() or c.has_meta("feel_shake"):
		return
	var rest: Vector2 = c.position
	c.set_meta("feel_shake", true)
	var tw := c.create_tween()
	for x in [-1.0, 0.9, -0.6, 0.35, 0.0]:
		tw.tween_property(c, "position", rest + Vector2(px * x, 0), 0.042).set_trans(Tween.TRANS_SINE)
	tw.tween_callback(func(): c.position = rest; c.remove_meta("feel_shake"))

static func _flush(c: CanvasItem) -> void:
	for l in ([c] if c is Label else c.find_children("*", "Label", true, false)):
		var col: Color = l.get_theme_color("font_color")
		var hot: Color = BAD[1] if col.get_luminance() > 0.45 else Color("d2281a")
		if l.has_meta("feel_col"):
			col = l.get_meta("feel_col")
		l.set_meta("feel_col", col)
		var tw: Tween = l.create_tween()
		tw.tween_method(func(u: float): l.add_theme_color_override("font_color", hot.lerp(col, u)), 0.0, 1.0, 0.55).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)

# ================================================================== the gestures' own ground
## Opens a medium gesture: hurries the last one away and says how large this one may be (1, then 0.6 and 0.4 when acts
## follow within a second). 0 when nothing should be drawn.
static func _begin() -> float:
	if not _ensure() or not full() or not _my_act():
		return 0.0
	var now := Time.get_ticks_msec()
	_streak = _streak + 1 if now - _last_ms < REPEAT_MS else 0
	_last_ms = now
	for g in _groups.duplicate():
		_hurry(g)
	return [1.0, 0.6, 0.4][mini(_streak, 2)]

static func _group(life: float, large := false) -> Node2D:
	var g := Node2D.new()
	g.set_meta("no_flair", true)
	g.set_meta("large", large)
	_stage.add_child(g)
	_groups.append(g)
	if g.is_inside_tree():
		g.create_tween().tween_interval(life).finished.connect(_close.bind(g))
	else:
		g.tree_entered.connect(func(): g.create_tween().tween_interval(life).finished.connect(_close.bind(g)), CONNECT_ONE_SHOT)
	return g

static func _close(g: Node2D) -> void:
	_groups.erase(g)
	if is_instance_valid(g):
		g.queue_free()

## Pieces of money: hurried, those in the air still land (and are heard), those not yet out of the purse stay in it.
static func _coin_group(life: float) -> Node2D:
	var g := _group(life)
	g.set_meta("sum", _sum if _sum_fresh() else {})
	return g

static func _hurry(g: Node2D, dur := 0.08) -> void:
	_groups.erase(g)
	if is_instance_valid(g) and g.has_meta("sum"):
		(g.get_meta("sum") as Dictionary)["cut"] = _clock
		for c in g.get_children():
			if (c as CanvasItem).modulate.a <= 0.0:
				c.queue_free()
		return
	if not is_instance_valid(g):
		return
	if not g.is_inside_tree():
		g.queue_free()
		return
	var tw := g.create_tween()
	tw.tween_property(g, "modulate:a", 0.0, dur)
	tw.tween_callback(g.queue_free)

static func _end_large() -> void:
	for g in _groups.duplicate():
		if is_instance_valid(g) and g.get_meta("large"):
			_hurry(g, 0.12)

## Gestures on show now, and the nodes they are made of (tests).
static func alive() -> int:
	return _stage.find_children("*", "", true, false).size() if _stage != null and is_instance_valid(_stage) else 0

# ================================================================== the pieces
static func _sprite(g: Node, file: String, at: Vector2, k: float, frames := 1) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = load(DIR + file)
	s.hframes = frames
	s.position = at
	s.scale = Vector2(k, k)
	g.add_child(s)
	return s

## Money that crosses from any point to any point (a purse on a table, a dish, a hand, a price), for any screen.
## `amount`: what it is worth; more of it is more pieces, over a longer time (see money_sound, whose beat they keep when it
## is called for the same sum just before). Returns how many were sent. Points are in the space of the node the pieces are
## laid on. `opts`, all optional:
##   heard: true to have it heard as well (money_sound)          ostia: true for the order's clay wafers instead of gold
##   on: the node to lay them on (default: UiFeel's own layer)   n: how many pieces, if not by amount
##   froms: a point for each piece to leave from                 each: a Callable(i) called as piece i leaves
##   spread: how far apart they land, Vector2                    size: a piece's width in px (default 29)
##   lift: how high the arc goes (default by distance)           sound: an event id heard as the first one lands
##   keep: true and they stay lying where they land; they are then the caller's, in the group "feel_coins" of `on`
##   landed: a Callable called as the last one lands
##   count: [label, key, value, text]: the figure rolls to its new value as they land (or leave, with `leave`: true)
## With the Subtle setting, or another player's act in co-op, nothing crosses: the sound, the figure, `each` and `landed` still come.
static func send(from: Vector2, to: Vector2, amount: int, opts := {}) -> int:
	var ostia := bool(opts.get("ostia", false))
	if opts.get("heard", false):
		money_sound(amount, ostia)
	var at := _beat(amount, ostia)
	if opts.has("n"):
		at = rhythm(maxi(1, int(opts.n)))
	var fig: Array = opts.get("count", [])
	if not fig.is_empty():
		count(fig[0], fig[1], fig[2], fig[3] if fig.size() > 3 else "%d", 1, 0.0 if opts.get("leave", false) else ARRIVE)
	var seen_ := _begin() > 0.0 and not at.is_empty()
	if seen_:
		_coins(opts.on if opts.has("on") else _coin_group(ARRIVE + at[-1] + 0.4), from, to, at, ostia, opts)
	if _ensure() and (opts.has("sound") or opts.has("landed") or opts.has("each")):
		var tw := _tree.create_tween()
		if opts.has("each"):
			var go := _tree.create_tween()
			for i in at.size():
				go.tween_interval(maxf(0.001, at[i] - (at[i - 1] if i > 0 else 0.0)) if seen_ else 0.001)
				go.tween_callback(func(): if (opts.each as Callable).is_valid(): (opts.each as Callable).call(i))
		tw.tween_interval(ARRIVE if seen_ else 0.01)
		tw.tween_callback(func(): if opts.has("sound"): Sfx.play(String(opts.sound)))
		tw.tween_interval((at[-1] if seen_ else 0.0) + 0.01)
		tw.tween_callback(func(): if opts.has("landed") and (opts.landed as Callable).is_valid(): (opts.landed as Callable).call())
	return at.size() if seen_ else 0

## The pieces themselves, each leaving at its time in `at`: a low arc, turning, and flat where it lands.
static func _coins(g: Node, from: Vector2, to: Vector2, at: Array, ostia := false, opts := {}) -> void:
	var sp: Vector2 = opts.get("spread", Vector2(9, 5))
	var size := float(opts.get("size", 29.0)) / 72.0
	var froms: Array = opts.get("froms", [])
	for i in at.size():
		var a: Vector2 = (froms[i] if i < froms.size() else from) + Vector2(randf_range(-5, 5), randf_range(-3, 3))
		var b := to + Vector2(randf_range(-sp.x, sp.x), randf_range(-sp.y, sp.y))
		var mid := (a + b) * 0.5 - Vector2(0, float(opts.get("lift", clampf(a.distance_to(b) * 0.16, 26.0, 90.0))) + randf() * 14.0)
		var s := _sprite(g, "wafer.png" if ostia else "coin.png", a, size, 8)
		s.modulate.a = 0.0
		var spin := randi() % 8
		var tw := s.create_tween()
		tw.tween_interval(maxf(0.001, at[i]))
		tw.tween_callback(func(): s.modulate.a = 1.0)
		tw.tween_method(func(u: float):
			s.position = a.lerp(mid, u).lerp(mid.lerp(b, u), u)
			s.frame = (spin + int(u * 11.0)) % 8, 0.0, 1.0, ARRIVE).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
		tw.tween_callback(func(): s.frame = 0)
		tw.tween_property(s, "scale", Vector2(size * 0.86, size * 0.76), 0.05)
		if opts.get("keep", false):
			s.add_to_group("feel_coins")
			continue
		tw.tween_property(s, "modulate:a", 0.0, 0.16)
		tw.tween_callback(s.queue_free)

## A little dust pressed out from under something set down.
static func _dust(g: Node2D, at: Vector2, w: float, n := 5, tint := Color(1, 1, 1), alpha := 0.6) -> void:
	for i in n:
		var a := TAU * (i + randf() * 0.7) / n
		var out := Vector2(cos(a), sin(a) * 0.55)
		var s := _sprite(g, "puff.png", at + out * w * 0.34, 0.12, 4)
		s.frame = i % 4
		s.rotation = randf_range(-0.5, 0.5)
		s.modulate = Color(tint, alpha)
		s.z_index = -1
		var tw := s.create_tween().set_parallel(true)
		tw.tween_property(s, "position", at + out * w * 0.62 + Vector2(0, -5), 0.4).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
		tw.tween_property(s, "scale", Vector2.ONE * (0.2 + w / 520.0), 0.4).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
		tw.tween_property(s, "modulate:a", 0.0, 0.4).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)

## A few sparks struck off iron: short streaks that fall and cool.
static func _sparks(g: Node2D, at: Vector2, n := 6) -> void:
	for i in n:
		var l := Line2D.new()
		l.width = 3.0
		l.points = PackedVector2Array([Vector2(-15, 0), Vector2(4, 0)])
		var gr := Gradient.new()
		gr.set_color(0, Color(0.7, 0.18, 0.04, 0.0))
		gr.set_color(1, Color(1.0, 0.93, 0.68))
		l.gradient = gr
		l.position = at
		g.add_child(l)
		var v := Vector2.from_angle(randf_range(-2.75, -0.4)) * randf_range(190.0, 380.0)
		var dur := randf_range(0.3, 0.46)
		var tw := l.create_tween()
		tw.tween_method(func(u: float):
			var t := u * dur
			l.position = at + v * t + Vector2(0, 460.0 * t * t)
			l.rotation = (v + Vector2(0, 920.0 * t)).angle()
			l.modulate = Color(1, 1.0 - 0.5 * u, 1.0 - 0.7 * u, 1.0 - u * u), 0.0, 1.0, dur)

## The copy of a card or a thing that moves in its place.
static func _ghost(g: Node2D, what: Dictionary, r: Rect2) -> Node2D:
	var h := Node2D.new()
	h.position = r.get_center()
	g.add_child(h)
	var own: Node2D = ghost_of.call(what) if ghost_of.is_valid() and not what.has("card") else null
	if own != null:
		h.add_child(own)
	elif String(what.get("card", "")) != "":
		var c := UiCard.new()
		c.setup(_main if _main != null and is_instance_valid(_main) else h, -1, -1, String(what.card))
		c.mouse_filter = Control.MOUSE_FILTER_IGNORE
		for n in c.find_children("*", "Control", true, false):
			(n as Control).mouse_filter = Control.MOUSE_FILTER_IGNORE
		var k := r.size.x / UiCard.W if r.size.x > 40.0 else 0.8
		c.scale = Vector2(k, k)
		c.position = -Vector2(UiCard.W, UiCard.H) * k * 0.5
		h.add_child(c)
		h.set_meta("card", c)
	else:
		var s := Sprite2D.new()
		s.texture = UiStyle.icon(String(what.get("icon", "gold")))
		var px := float(what.get("px", 52.0))
		if s.texture != null:
			s.scale = Vector2.ONE * px / float(s.texture.get_width())
		h.add_child(s)
	return h

## Where a thing for sale lies on the control that was pressed: a card is the whole control, a ware is the icon at its left.
static func _lies(what: Dictionary, r: Rect2) -> Rect2:
	if what.has("at"):
		return Rect2(what.at, Vector2.ZERO)
	if what.has("card"):
		return r
	return Rect2(r.position + Vector2(24, r.size.y * 0.5), Vector2.ZERO) if r.size.x > r.size.y * 2.0 else Rect2(r.get_center(), Vector2.ZERO)

# ------------------------------------------------------------------ the satchel
## The company's bag (art/party/ink3d/panels/satchel.py: modelled leather in twelve frames). It is swung in on its strap, set
## down at the window's foot, its flap thrown open; what was bought drops in and the leather gives; the flap falls shut and it
## is swung away. More bought in the meantime and it stays open. bag_front.webp is only its front hide: what drops in goes
## between the two.
const BAG_ORIGIN := Vector2(166, 330)     # where it stands, in a frame of 340 x 392
const BAG_K := 0.8                        # its size on the stage
const BAG_MOUTH := Vector2(0, -112)       # the middle of its mouth, from where it stands
const BAG_HAND := 272.0                   # how high above the ground the hand holds the strap
const BAG_HOLD := 0.34                    # it waits this long after the last thing went in

static func _bag_up() -> Vector2:
	var rest := Vector2(186, Stage.SIZE.y + maxf(Stage.off.y, 0.0) - 34.0)
	var fresh := _pack == null or not is_instance_valid(_pack)
	if fresh:
		_pack = Node2D.new()
		_pack.set_meta("no_flair", true)
		_stage.add_child(_pack)
		for n in ["Hide", "In", "Front"]:
			var c: Node2D = Node2D.new() if n == "In" else Sprite2D.new()
			c.name = n
			if c is Sprite2D:
				c.texture = load(DIR + ("bag.webp" if n == "Hide" else "bag_front.webp"))
				c.hframes = 4
				c.vframes = 3
				c.centered = false
				c.offset = -BAG_ORIGIN * 2.0
				c.scale = Vector2.ONE * 0.5 * BAG_K
			_pack.add_child(c)
	var st := String(_pack.get_meta("state", "away"))
	if st == "open":
		return rest
	if _pack_tw != null and _pack_tw.is_valid():
		_pack_tw.kill()
	_pack.set_meta("state", "open")
	_pack_tw = _pack.create_tween()
	if fresh:
		_bag_frame(0)
		_bag_swing(0.0, rest)
		_pack_tw.tween_method(_bag_swing.bind(rest), 0.0, 1.0, 0.21)
		_pack_tw.tween_callback(_bag_frame.bind(1))
		_pack_tw.tween_property(_pack, "scale", Vector2(1.035, 0.95), 0.03)     # it lands with its weight
	else:                                                                      # caught as it was closing or leaving
		_pack_tw.tween_property(_pack, "position", rest, 0.06)
		_pack_tw.parallel().tween_property(_pack, "rotation", 0.0, 0.06)
	for f in [3, 4, 5, 6, 7]:
		_pack_tw.tween_callback(_bag_frame.bind(f))
		if f == 3:
			_pack_tw.tween_property(_pack, "scale", Vector2.ONE, 0.036)
		else:
			_pack_tw.tween_interval(0.036)
	return rest

static func _bag_frame(f: int) -> void:
	if _pack != null and is_instance_valid(_pack):
		(_pack.get_node("Hide") as Sprite2D).frame = f
		(_pack.get_node("Front") as Sprite2D).frame = f

## The bag hangs from the hand and trails it: the hand rises into view, the bag swings past and back under it. u 0 below the
## window, 1 standing.
static func _bag_swing(u: float, rest: Vector2) -> void:
	if _pack == null or not is_instance_valid(_pack):
		return
	var arm := BAG_HAND * BAG_K
	var e := 1.0 - pow(1.0 - u, 2.2)
	var hand := rest + Vector2(-30.0 * (1.0 - e), 330.0 * (1.0 - e) - arm)
	var a := deg_to_rad(46.0 * pow(1.0 - u, 0.9) * cos(PI * 0.5 * u / 0.7))      # out to one side, through, a little past, still
	_pack.rotation = a
	_pack.position = hand + Vector2(0, arm).rotated(a)

## Something went in: the leather gives, and the bag waits a little longer.
static func _bag_took() -> void:
	if _pack == null or not is_instance_valid(_pack) or String(_pack.get_meta("state", "")) != "open":
		return
	var g := _pack.create_tween()
	g.tween_callback(_bag_frame.bind(8))
	g.tween_property(_pack, "scale", Vector2(1.03, 0.965), 0.04)
	g.tween_property(_pack, "scale", Vector2.ONE, 0.08)
	g.tween_callback(func(): if String(_pack.get_meta("state", "")) == "open": _bag_frame(7))
	_bag_wait(BAG_HOLD)

static func _bag_wait(t: float) -> void:
	if _bag_end != null and _bag_end.is_valid():
		_bag_end.kill()
	_bag_end = _pack.create_tween()
	_bag_end.tween_interval(t)
	_bag_end.tween_callback(_bag_shut)

static func _bag_shut() -> void:
	if _pack == null or not is_instance_valid(_pack):
		return
	if _pack_tw != null and _pack_tw.is_valid():
		_pack_tw.kill()
	var bag := _pack
	bag.set_meta("state", "shut")
	bag.scale = Vector2.ONE
	var rest := bag.position
	_pack_tw = bag.create_tween()
	for f in [[9, 0.045], [10, 0.045], [2, 0.03], [11, 0.045], [2, 0.05], [1, 0.03], [0, 0.0]]:   # it falls shut, puffs, and is lifted
		_pack_tw.tween_callback(_bag_frame.bind(f[0]))
		_pack_tw.tween_interval(maxf(float(f[1]), 0.001))
	_pack_tw.tween_method(func(u: float): _bag_swing(1.0 - u, rest), 0.0, 1.0, 0.2)
	_pack_tw.tween_callback(func():
		bag.queue_free()
		if _pack == bag:
			_pack = null)

static func _into_pack(what: Dictionary, r: Rect2) -> void:
	var rest := _bag_up()
	var bag: Node2D = _pack.get_node("In")
	var h := _ghost(bag, what, Rect2(Vector2.ZERO, r.size))
	var a := r.get_center()        # it goes its own way while the bag swings in under it: placed against the bag each frame
	var b := rest + BAG_MOUTH * BAG_K + Vector2(randf_range(-26, 26), 0)
	var mid := Vector2(lerpf(a.x, b.x, 0.6), minf(a.y, b.y - 190.0) - 24.0)
	var small := 0.27 if what.has("card") else 36.0 / float(what.get("px", 52.0))
	h.global_position = a
	_bag_wait(1.2)
	var tw := h.create_tween()
	tw.tween_method(func(u: float):
		h.global_position = a.lerp(mid, u).lerp(mid.lerp(b, u), u)
		h.global_rotation = 0.35 * u * signf(a.x - b.x) * -1.0
		h.scale = Vector2.ONE * lerpf(1.0, small, minf(u * 1.35, 1.0)), 0.0, 1.0, 0.44).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	tw.tween_property(h, "position", Vector2(b.x - rest.x, -34.0 * BAG_K), 0.08).set_ease(Tween.EASE_IN)
	tw.tween_callback(_bag_took)
	tw.tween_callback(h.queue_free)

# ------------------------------------------------------------------ what money sounds like
## A sum is so many single pieces, and what is heard and what is seen are the same ones: money_sound() says when each lands,
## and the coins drawn for the same sum in the same moment (send, paid, shop_act) keep that beat. A bigger sum is more
## pieces and takes longer, never louder. Pieces: shop.gold and shop.ostia, fourteen takes each (tools/audio/coins.py).
const ARRIVE := 0.36                 # a piece is this long in the air
const GOLD_PIECES := [[0, 1.0], [12, 1.4], [25, 2.4], [45, 3.7], [70, 5.2], [100, 7.0], [150, 9.6], [220, 12.0]]   # prices run from 10 (bread) to 330 (a rare relic, dear)
const OSTIA_PIECES := [[0, 1.0], [5, 1.0], [10, 1.6], [20, 2.7], [30, 3.7], [50, 5.3], [70, 7.2], [100, 10.0], [160, 12.0]]   # from 2 (a loaf) to 160 (a starting deck)

static func pieces(amount: int, ostia := false) -> int:
	amount = absi(amount)
	if amount == 0:
		return 0
	var t: Array = OSTIA_PIECES if ostia else GOLD_PIECES
	for i in range(1, t.size()):
		if amount <= t[i][0]:
			return maxi(1, roundi(remap(amount, t[i - 1][0], t[i][0], t[i - 1][1], t[i][1])))
	return int(t[-1][1])

## When each of n pieces lands, in seconds after the first: the first ones quick, the last ones slower, no two gaps alike.
static func rhythm(n: int) -> Array:
	if n <= 0:
		return []
	var at := [0.0]
	var gaps := []
	var whole := 0.0
	for i in n - 1:
		gaps.append((0.62 + 0.9 * pow(float(i) / maxf(1.0, n - 2), 1.6)) * randf_range(0.8, 1.2))
		whole += gaps[-1]
	var span := minf(0.84, 0.095 * pow(maxf(n - 1, 0), 0.93))
	for g in gaps:
		at.append(at[-1] + g * span / whole)
	return at

## Hears a sum paid or gained, and says when its pieces land (seconds after the first; empty for nothing). `delay`: when the
## first lands (never before a piece could have crossed). Sums within three seconds of one another are softer and shorter
## each time, so buying a stall out is one long murmur and not eight rattles.
static func money_sound(amount: int, ostia := false, delay := ARRIVE) -> Array:
	var n := pieces(amount, ostia)
	if n == 0 or not _ensure():
		return []
	_money_n = _money_n + 1 if _clock - _money_t < MONEY_S else 0
	_money_t = _clock
	n = maxi(1, roundi(n * [1.0, 0.7, 0.55, 0.45][mini(_money_n, 3)]))
	var at := rhythm(n)
	var first := maxf(delay, ARRIVE) if full() else 0.001
	var sum := {"amount": absi(amount), "ostia": ostia, "at": at, "frame": Engine.get_process_frames(), "from": _clock + first - ARRIVE, "cut": -1.0}
	_sum = sum
	var bag: Array = _bags[1 if ostia else 0]
	if bag.size() < n:               # those heard longest ago last, so no take comes twice in one sum
		var heard := range(14).filter(func(t): return not bag.has(t))
		heard.shuffle()
		if bag.is_empty() and heard[-1] == _bag_last:
			heard.push_front(heard.pop_back())
		_bags[1 if ostia else 0] = heard + bag
	var tw := _tree.create_tween()
	tw.tween_interval(first)
	for i in n:
		if i > 0:
			tw.tween_interval(at[i] - at[i - 1])
		# as many as there are, together no louder than one; the first is the surest, the last two only settle
		var db := -2.2 * mini(_money_n, 3) - 5.6 * log(n) / log(10.0) + (0.0 if i == 0 else randf_range(-4.0, -1.0)) - (2.0 if n > 3 and i >= n - 2 else 0.0)
		tw.tween_callback(func():
			if sum.cut < 0.0 or sum.from + at[i] <= sum.cut:      # what was in the air when the next act came still lands
				_piece_heard(ostia, db))
	return at

## One piece landing. The takes are drawn from a shuffled bag, so none comes again before the others have been heard.
static func _piece_heard(ostia: bool, db: float) -> void:
	var bag: Array = _bags[1 if ostia else 0]
	_bag_last = bag.pop_back() if not bag.is_empty() else (_bag_last + 1 + randi() % 13) % 14
	Sfx.play("shop.ostia" if ostia else "shop.gold", {"vol_db": db, "take": _bag_last})

## The beat of a sum just heard, for the pieces that are drawn for it; a beat of its own when nothing was heard.
static func _beat(amount: int, ostia: bool) -> Array:
	if _sum_fresh() and int(_sum.amount) == absi(amount) and bool(_sum.ostia) == ostia:
		return _sum.at
	return rhythm(pieces(amount, ostia))

static func _sum_fresh() -> bool:
	return not _sum.is_empty() and Engine.get_process_frames() - int(_sum.frame) <= 2

# ================================================================== the acts
## Bought at a stall: coins from the purse to the price, the thing into the satchel. `what`: {"icon": id} or {"card": id}.
## Set by a scene that shows where money goes (a keeper's box) and what the things bought look like there: a point of the stage, and a Callable(what) -> Node2D or null.
static var till := Vector2(-1, -1)
static var ghost_of := Callable()

static func paid(what := {}, purse := "gold") -> void:
	hush()
	var has := int(Run.r.get("gold", 0)) if purse == "gold" else int(Run.meta.get("ostia", 0))
	var at := money_sound(int(_seen.get(purse, has)) - has, purse == "ostia")      # what left the purse since its figure was last shown
	var k := _begin()
	if k <= 0.0 or not _fresh():
		return
	var r: Rect2 = _press.rect
	var near := _price_near(r)
	var to := near.get_global_rect().get_center() if near != null else Vector2(r.end.x - 40.0, r.get_center().y)
	if till.x >= 0.0:
		to = till
	await _tree.process_frame
	if not _ensure():
		return
	var from := _purse(purse)
	if from.x >= 0.0 and not at.is_empty():
		_coins(_coin_group(ARRIVE + at[-1] + 0.4), from, to, at, purse == "ostia")
	if not what.is_empty():
		_into_pack(what, _lies(what, r))

## Taken without paying: the card slides to its hero (`to`, a point on the screen), anything else into the satchel.
static func taken(what: Dictionary, to := Vector2(-1, -1)) -> void:
	hush()
	Sfx.play("reward.card" if what.has("card") else "relic.gain")
	if _begin() <= 0.0 or not _fresh():
		return
	var r := _lies(what, _press.rect)
	if to.x < 0.0:
		_into_pack(what, r)
		return
	var g := _group(0.6)
	_slide(_ghost(g, what, r), to, 0.42)

static func _slide(h: Node2D, to: Vector2, dur: float, delay := 0.0) -> void:
	var a := h.position
	var mid := (a + to) * 0.5 - Vector2(0, 46)
	var tw := h.create_tween()
	if delay > 0.0:
		tw.tween_interval(delay)
	tw.tween_method(func(u: float):
		h.position = a.lerp(mid, u).lerp(mid.lerp(to, u), u)
		h.rotation = -0.14 * sin(u * PI)
		h.scale = Vector2.ONE * lerpf(1.0, 0.26, u)
		h.modulate.a = clampf((1.0 - u) / 0.22, 0.0, 1.0), 0.0, 1.0, dur).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN_OUT)

## The order's seal pressed on what was just signed, sworn or chosen: it comes down, dust jumps, it sinks into the page.
## `hold`: how long it stays; short when the page it was pressed on is about to go.
static func seal(d := 0.0, at := Vector2(-1, -1), hold := 0.34) -> void:
	var k := _begin()
	if k <= 0.0 or (at.x < 0.0 and not _fresh()):
		return
	if at.x < 0.0:
		at = _press.rect.get_center()
	if d <= 0.0:
		var m: float = minf(_press.rect.size.x, _press.rect.size.y)
		d = clampf(m * 1.12, 46.0, 96.0)
	var g := _group(0.95)
	if hold <= 0.1:
		_kept_slip(g, _press.rect if _fresh() else Rect2())
		hold = 0.16
		if _fresh() and _press.rect.size.x > d * 1.8:   # at the end of the words, not over them
			at.x = _press.rect.end.x - d * 0.42
			if _press.rect.size.y > d * 1.6:
				at.y = _press.rect.end.y - d * 0.5
	_press_seal(g, at, d, hold * k, k == 1.0)

## The words just sealed, kept on show while their page goes: a cutting of the screen as it last stood.
static func _kept_slip(g: Node2D, r: Rect2) -> void:
	if DisplayServer.get_name() == "headless" or r.size.x < 20.0:
		return
	var im := _tree.root.get_texture().get_image()
	if im == null or im.is_empty():
		return
	r = r.grow(10.0)               # with the paper round them, torn off
	var vis := _tree.root.get_visible_rect().size
	var k := Vector2(im.get_size()) / vis
	var px := Rect2i(Rect2((_tree.root.canvas_transform * r.position) * k, r.size * k)).intersection(Rect2i(Vector2i.ZERO, im.get_size()))
	if px.size.x < 8 or px.size.y < 8:
		return
	var s := Sprite2D.new()
	s.texture = ImageTexture.create_from_image(im.get_region(px))
	s.scale = Vector2.ONE / k
	s.position = r.get_center()
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/torn_slip.gdshader")
	m.set_shader_parameter("noise", UiCard.NOISE)
	m.set_shader_parameter("box", r.size)
	s.material = m
	g.add_child(s)
	var tw := s.create_tween()
	tw.tween_interval(0.3)
	tw.tween_property(s, "modulate:a", 0.0, 0.2)

static func _press_seal(g: Node2D, at: Vector2, d: float, hold: float, dusty := true) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = load("res://assets/art/ui/seal_door.png")
	var k := d / 288.0 * 1.1
	s.position = at
	s.rotation = randf_range(-0.16, 0.16)
	s.scale = Vector2.ONE * k * 1.5
	s.modulate.a = 0.0
	g.add_child(s)
	var tw := s.create_tween()
	tw.tween_property(s, "modulate:a", 1.0, 0.06)
	tw.parallel().tween_property(s, "scale", Vector2.ONE * k * 0.95, 0.12).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	tw.tween_callback(func():
		if dusty:
			_dust(g, at + Vector2(0, d * 0.12), d * 1.15))
	tw.tween_property(s, "scale", Vector2.ONE * k, 0.09)
	tw.tween_interval(hold)
	tw.tween_property(s, "modulate:a", 0.0, 0.26 if hold > 0.1 else 0.18)
	return s

## A drop of ink where a choice was marked; it soaks in.
static func blot() -> void:
	if not _fresh() or _begin() <= 0.0:
		return
	var g := _group(0.55)
	var s := Sprite2D.new()
	s.texture = load("res://assets/art/ui/card/blot_%d.png" % (randi() % 4))
	s.position = _press.at
	s.rotation = randf() * TAU
	s.scale = Vector2.ONE * 0.04
	s.modulate = Color(UiStyle.INK, 0.85)
	g.add_child(s)
	var tw := s.create_tween()
	tw.tween_property(s, "scale", Vector2.ONE * 0.36, 0.1).set_trans(Tween.TRANS_EXPO).set_ease(Tween.EASE_OUT)
	tw.tween_property(s, "scale", Vector2.ONE * 0.42, 0.42)
	tw.parallel().tween_property(s, "modulate:a", 0.0, 0.42)

## Something set down in its place: a breath of dust, nothing more.
static func set_down(sound := "hub.hero.select") -> void:
	hush()
	if sound != "":
		Sfx.play(sound)
	if not _fresh() or _begin() <= 0.0:
		return
	var r: Rect2 = _press.rect
	_dust(_group(0.5), r.get_center() + Vector2(0, r.size.y * 0.3), clampf(r.size.x * 0.7, 50.0, 120.0), 4, Color(1, 1, 1), 0.45)

## A rune struck into its socket: it comes down on the iron and four sparks jump.
static func struck(icon: String) -> void:
	hush()
	Sfx.play("forge.upgrade")
	if not _fresh() or _begin() <= 0.0:
		return
	var g := _group(0.7)
	var h := _ghost(g, {"icon": icon, "px": 54.0}, Rect2(_press.rect.get_center(), Vector2.ZERO))
	h.scale = Vector2(1.6, 1.6)
	h.modulate.a = 0.0
	var tw := h.create_tween()
	tw.tween_property(h, "modulate:a", 1.0, 0.05)
	tw.parallel().tween_property(h, "scale", Vector2.ONE, 0.13).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	tw.tween_callback(func(): _sparks(g, h.position, 4))
	tw.tween_interval(0.2)
	tw.tween_property(h, "modulate:a", 0.0, 0.2)

## A card struck from a deck burns away where it lay.
static func burn(cid: String) -> void:
	hush()
	if not _fresh() or _begin() <= 0.0:
		Sfx.play("camp.rest", {"vol_db": -8.0, "pitch": 1.25})   # the fire takes it
		return
	if CardFate.ready_for(_main):                    # a knife pins it, and it burns from the wound
		CardFate.play(_group(CardFate.STRIKE_S, true), _main, cid, _press.rect, true)
		return
	Sfx.play("camp.rest", {"vol_db": -8.0, "pitch": 1.25})
	var h := _ghost(_group(0.95), {"card": cid}, _press.rect)
	(h.get_meta("card") as UiCard).burn_away(0.6)

## A card upgraded (`cid`: what it is now): a hammer falls on it and it is the better card. `r`: where its old face stood; without the great effect the new one takes the seal at `r` and slides into the deck.
static func honed(cid: String, r: Rect2, to := Vector2(-1, -1), old := Rect2()) -> void:
	hush()
	if _begin() <= 0.0:
		Sfx.play("recruit", {"vol_db": -3.0})
		return
	if CardFate.ready_for(_main):
		CardFate.play(_group(CardFate.HONE_S, true), _main, cid, old if old.size.x > 0.0 else r, false)
		return
	Sfx.play("recruit", {"vol_db": -3.0})
	var g := _group(0.95)
	var h := _ghost(g, {"card": cid}, r)
	_press_seal(h, Vector2(r.size.x * 0.39, -r.size.y * 0.406), r.size.x * 0.2, 0.7)   # where the card wears it
	_slide(h, to if to.x >= 0.0 else Vector2(196, Stage.SIZE.y + 60.0), 0.4, 0.36)

## The seal over something newly opened cracks across and falls away. `soon`: one of several, half as long.
static func unseal(at: Vector2, d := 150.0, soon := false, sound := "ui.toggle") -> void:
	var k := _begin()
	if k <= 0.0:
		return
	var wait := 0.1 if soon else 0.34
	var g := _group(wait + 0.75, true)
	if not soon:
		# low candlelight on it as the wax gives
		var lt := Sprite2D.new()
		lt.texture = load("res://assets/art/ui/shop/light.png")
		var m := CanvasItemMaterial.new()
		m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		lt.material = m
		lt.position = at
		lt.scale = Vector2.ONE * d * 3.4 / float(lt.texture.get_width())
		lt.modulate = Color(1.0, 0.68, 0.34, 0.0)
		g.add_child(lt)
		var lw := lt.create_tween()
		lw.tween_property(lt, "modulate:a", 0.3, wait)
		lw.tween_property(lt, "modulate:a", 0.0, 0.6)
	for side in [-1.0, 1.0]:
		var s := _sprite(g, "seal_l.png" if side < 0.0 else "seal_r.png", at, d / 288.0 * 1.1)
		s.modulate.a = 0.0
		var tw := s.create_tween()
		tw.tween_property(s, "modulate:a", 1.0, 0.07)
		tw.tween_interval(wait)
		tw.tween_property(s, "position", at + Vector2(side * 4.0, 1.0), 0.04)
		tw.parallel().tween_property(s, "rotation", side * 0.05, 0.04)
		tw.tween_interval(0.07)
		tw.tween_property(s, "position", at + Vector2(side * 46.0, d * 1.5), 0.4).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
		tw.parallel().tween_property(s, "rotation", side * 0.7, 0.4).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
		tw.parallel().tween_property(s, "modulate:a", 0.0, 0.18).set_delay(0.22)
	var ct := g.create_tween()
	ct.tween_interval(wait + 0.07)
	ct.tween_callback(func():
		Sfx.play(sound, {"pitch": 0.8})
		_dust(g, at, d * 0.7, 4, Color(0.75, 0.4, 0.34), 0.5))

# ================================================================== the Abbey's shops
static func _shop_state() -> int:
	var m: Dictionary = Run.meta
	return hash([m.get("party", []), m.get("vows", []), m.get("carried", []), m.get("armoury", []).size(), m.get("unlocked", [])])

## A panel is opened: remember what the abbey holds, so an act can be told from a refusal.
static func shop_shown() -> void:
	_shop_was = _shop_state()

## After a shop's act and its redraw. `before`: the purse as the control was pressed; `dish`: where the wafers lie; `work`: where the smith's hammer falls.
static func shop_act(shop: String, before: int, dish: Vector2, at: Vector2, work := Vector2(-1, -1)) -> void:
	var now := int(Run.meta.ostia)
	var changed := _shop_state() != _shop_was
	shop_shown()
	if before < 0:
		before = now          # a row of the book, not a priced thing
	if now == before:
		if not changed:
			return
		if shop == "chapter":
			hush()
			Sfx.play("recruit", {"vol_db": -4.0})
			seal(38.0, _press.rect.position + Vector2(18, _press.rect.size.y * 0.5) if _fresh() else at, 0.2)
		else:
			set_down()
		return
	hush()
	var k := _begin()
	if k <= 0.0:
		return
	var beat := _beat(now - before, true)
	var g := _coin_group(ARRIVE + beat[-1] + 0.9)
	if now > before:
		_coins(g, at, dish, beat, true)
		return
	_coins(g, dish, at, beat, true)
	if k < 1.0 and shop != "smithy":
		return
	var after := g.create_tween()
	after.tween_interval(0.34)
	match shop:
		"smithy":
			after.tween_callback(func(): _sparks(g, work if work.x >= 0.0 else at, 8 if k == 1.0 else 4))
		"cellarium":
			after.tween_callback(func(): _dust(g, at + Vector2(0, -10), 70.0, 4, Color(0.95, 0.95, 0.9), 0.5))
		"infirmarium", "almonry", "sacristy":
			pass                  # the figures and the bar say it; a shelf closes up behind what was sold, so nothing is pressed there
		_:
			var d := clampf(minf(_press.rect.size.x, _press.rect.size.y) * 1.12, 46.0, 84.0) if _fresh() else 60.0
			after.tween_interval(beat[-1])       # when it is all there
			after.tween_callback(func(): _press_seal(g, at, d, 0.2))

## Ostia brought home: wafers drop into the dish, as many as the sum is worth, while its figure counts up.
static func earned(dish: Rect2, delay := 0.0, amount := 40) -> void:
	delay = maxf(delay, 0.06)
	var at := money_sound(amount, true, delay + 0.3)
	if _begin() <= 0.0 or at.is_empty():
		return
	var g := _coin_group(delay + at[-1] + 0.8)
	var c := dish.get_center()
	for i in at.size():
		var s := _sprite(g, "wafer.png", c + Vector2(randf_range(-16, 16), -110 - 16 * (i % 4)), 0.4, 8)
		s.modulate.a = 0.0
		var y := c.y + randf_range(-6, 6)
		var tw := s.create_tween()
		tw.tween_interval(delay + at[i])
		tw.tween_property(s, "modulate:a", 1.0, 0.05)
		tw.parallel().tween_property(s, "position:y", y, 0.3).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
		tw.parallel().tween_property(s, "frame", 7, 0.3)
		tw.tween_callback(func(): s.frame = 0)
		tw.tween_property(s, "position:y", y - 5.0, 0.05)
		tw.tween_property(s, "position:y", y, 0.06)
		tw.tween_property(s, "modulate:a", 0.0, 0.2)
