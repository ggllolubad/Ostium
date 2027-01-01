class_name StopPage
extends RefCounted
## The shrine and the hidden strongbox as places (2027-01-01): they stand in a room of the world the company is in, as the waystone does, the company sitting by with its lantern; what may be done there, and what comes of it,
## lies on the blanket before them. RunUI.show_shrine and show_cache ask for it; the rules are Run.shrine and Run.hidden_cache. Things: art/abbey_mock/ink3/stop_things.py -> assets/art/ui/stop.
##   Offer blood: the bowl is emptied into the font, the water clouds red, and the relic comes up out of it.   Gaze: two pale eyes open in the water; what they leave comes up after them.
##   Pray: the coins go to the saint's dish and every candle catches.   The strongbox: an iron bar in its seam, two heaves, and the lid is thrown back.

const INK := Color("2e1c14")
const REDINK := Color("84190f")
const CREAM := Color("f3e8cb")
## Where they sit, so that the middle is clear: for the shrine (the font at its left) and for the box.
const ROUND := {"shrine": [Vector2(140, 446), Vector2(380, 436), Vector2(1196, 436), Vector2(1446, 446)], "chest": [Vector2(130, 446), Vector2(330, 436), Vector2(1216, 436), Vector2(1452, 446)], "waystone": [Vector2(130, 446), Vector2(372, 436), Vector2(1212, 436), Vector2(1456, 446)]}
const TAKEN := [[], [2], [0, 2], [0, 2, 3], [0, 1, 2, 3]]
const LAMP := {"shrine": Vector2(986, 496), "chest": Vector2(990, 497), "waystone": Vector2(1002, 497)}

## What a world has laid on its stones (stop_things.py `wear`): snow, ash, moss; the others leave them bare. A room can differ from its world.
const WEAR := {"rime": "snow", "silence": "snow", "fleet_ice": "snow", "foundry": "ash", "pyre": "ash", "pits": "ash", "drowned": "moss", "mire": "moss", "garden": "moss", "barrow": "moss", "coast": "moss", "baths": "moss"}

static func on() -> bool:
	return WrittenOn.known("shrine") and CampScene.table().has("blanket_wide") and not OS.get_cmdline_user_args().has("--old-stops")

# ================================================================== the place
## {ui, c: CampScene, words, nets, hits, co: {hero key: {h, hp, st, hpl, stl, dl, at}}, pics: {name: Node2D}}
static func _place(ui: RunUI, what: String, title: String, sub: String, tip: String, more := []) -> Dictionary:
	ui._screen("", "", "res://assets/art/paper.png", true)
	ui.screen.theme = CampView._note_theme()
	UiFlair.wipe(ui.get_tree(), "%s:%s" % [what, Run.r.get("at", "")])
	var c := CampScene.new()
	ui.screen.add_child(c)
	c.pivot_offset = Vector2(800, 500)
	c.chairs = ROUND[what]
	c.pitch_lantern(BagView.here())
	c._into_the_dark(86.0)
	var hs := Run.living()
	c.taken = TAKEN[mini(hs.size(), 4)]
	c.sit(hs)
	c.fire.position = LAMP[what]
	var S := {"ui": ui, "c": c, "pics": {}, "nets": [], "tint": _in_room(c)}
	S.wear = String(WEAR.get(BagView.here(), WEAR.get(String(Run.r.get("world", "")), "")))
	if S.wear == "ash":                                   # smoke has been at the stone
		S.tint = S.tint * Color(0.80, 0.77, 0.76)
	S.words = WrittenOn.sheet(ui.screen)
	S.hits = WrittenOn.sheet(ui.screen)
	# the board that hangs in from above: where we are
	var T := WrittenOn.things()
	var g := WrittenOn.thing("sign", Color(0.86, 0.88, 0.95), false)
	g.position += SIGN
	g.scale = Vector2(0.84, 0.84)
	c.shadows.add_child(g)
	WrittenOn.lay(S.words, S.nets, WrittenOn.net(T.sign.face, c.far, SIGN, Vector2(T.sign.at[0], T.sign.at[1]), 0.84), [[title, 27, Color("f0dfb4")], [sub, 19, Color("d3bd8c"), true]] + more, 1.0)
	WaystonePage._note(S.hits, WrittenOn.box("sign", g.position, 0.84), tip)
	S.co = _company(S, hs)
	S.first = S.nets.size()
	return S

const SIGN := Vector2(-52, -94)

## The room's own light on what stands in it: its hue, held back, and dimmer where the room is dark.
static func _in_room(c: CampScene) -> Color:
	var l := c.room_light
	var g := maxf(maxf(l.r, l.g), maxf(l.b, 0.01))
	var t := Color.WHITE.lerp(Color(l.r / g, l.g / g, l.b / g), 0.64) * clampf(0.72 + 0.42 * g, 0.76, 1.0)
	t.a = 1.0
	return t

## A thing that stands there, with the other states it can pass into lying over it, unseen.
static func _stand(S: Dictionary, name: String, more := []) -> void:
	for n in [name] + more:
		var p := WrittenOn.thing(n, S.tint, n == name)
		p.get_node("pic").modulate.a = 1.0 if n == name else 0.0
		S.c.ground.add_child(p)
		S.pics[n] = p.get_node("pic")
	for n in [name, name + "_bare"]:                      # and over them what the world has laid on it
		if S.wear != "" and WrittenOn.known("%s_%s" % [n, S.wear]):
			var q := WrittenOn.thing("%s_%s" % [n, S.wear], S.tint.lerp(Color.WHITE, 0.35), false)
			S.c.ground.add_child(q)
			S.pics[n + "_wear"] = q.get_node("pic")
			S.pics[n + "_wear"].modulate.a = 1.0 if n == name else 0.0

static func _ink(S: Dictionary) -> void:
	var ink := LaidInk.new().setup(S.ui.screen, [S.words])
	ink.fine = 1.6
	ink.anew = true
	ink.nets = S.nets
	S.ui.screen.add_child(ink)
	S.ink = ink
	S.hits.move_to_front()

## Name, ampoules and a line for what becomes of them, under everyone who sits there.
static func _company(S: Dictionary, hs: Array) -> Dictionary:
	var c: CampScene = S.c
	var X := []                                        # where each begins and how wide it is; neighbours never touch
	for i in hs.size():
		var w0 := minf(120.0, UiStyle.font_sc.get_string_size(String(hs[i].name).get_slice(" ", 0), HORIZONTAL_ALIGNMENT_LEFT, -1, 24).x + 4.0) + 172.0
		X.append([clampf(c.middle_of(i) - w0 * 0.5, 12.0 if c.middle_of(i) < 800.0 else 1048.0, 1588.0 - w0), w0, i])
	X.sort_custom(func(a, b): return a[0] < b[0])
	for k in range(1, X.size()):
		var over_: float = X[k - 1][0] + X[k - 1][1] + 14.0 - X[k][0]
		if over_ > 0.0:
			var give := minf(over_, 1588.0 - X[k][0] - X[k][1])
			X[k][0] += give
			X[k - 1][0] -= over_ - give
	var start := {}
	for q in X:
		start[q[2]] = q[0]
	var ui: RunUI = S.ui
	var out := {}
	for i in hs.size():
		var h: Dictionary = hs[i]
		var said := String(h.name).get_slice(" ", 0)
		var w := minf(120.0, UiStyle.font_sc.get_string_size(said, HORIZONTAL_ALIGNMENT_LEFT, -1, 24).x + 4.0)
		var all := w + 172.0
		var x: float = start[i]
		var g := Sprite2D.new()
		g.texture = load("res://assets/art/ui/shop/light.png")
		g.position = Vector2(x + all * 0.5, 484)
		g.scale = Vector2(all * 1.7, 150) / g.texture.get_size()
		g.modulate = Color(0.02, 0.018, 0.022, 0.82)
		ui.screen.add_child(g)
		c.say(said, Vector2(x + w, 447), 24, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_RIGHT, ui.screen, w).clip_text = true
		var a := c.ampoules(h, Vector2(x + w + 8.0, 444), ui.screen)
		a[1].add_theme_color_override("font_color", Color("dccff6"))
		var gd := g.duplicate() as Sprite2D                 # what becomes of them is written wholly on the blanket, in a shade of its own, not across its hem
		gd.position = Vector2(x + all * 0.5, 535)
		gd.scale = Vector2(all * 1.15, 74) / g.texture.get_size()
		gd.visible = false
		ui.screen.add_child(gd)
		var dl := c.say("", Vector2(x + all * 0.5, 516), 24, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER, ui.screen, 320.0)
		out[String(h.key) + str(i)] = {"h": h, "key": String(h.key), "hp": a[0].get_meta("bar"), "st": a[1].get_meta("bar"), "hpl": a[0], "stl": a[1], "dl": dl, "gd": gd}
	return out

## Something that may be done: the thing on the blanket, the card before it, and the button over both. Returns {nodes, b, glow}.
static func _ask(S: Dictionary, i: int, thing_: Node2D, head: String, line: String, label: String, cb: Callable, ok: bool, tip: String) -> Dictionary:
	var c: CampScene = S.c
	var T := WrittenOn.things()
	var id := "card_%d" % i
	var dim := Color.WHITE if ok else Color(0.56, 0.54, 0.56)
	var at := Vector2(T[id].at[0], T[id].at[1])
	var box := WrittenOn.box(id, at)
	var glow := SettingOut.glow_at(box.grow(14.0))
	glow.modulate.a = 0.0
	c.shadows.add_child(glow)
	if thing_ != null and thing_.get_parent() == null:
		c.shadows.add_child(thing_)
	if thing_ != null and not ok:
		thing_.modulate = dim
	var card := WrittenOn.thing(id, dim)
	c.shadows.add_child(card)
	var leaf := WrittenOn.leaf(S.nets, WrittenOn.net(T[id].face, c.far), 1.0)
	var f := WrittenOn.frame(S.words, leaf)
	WaystonePage._line(f, head, Rect2(4, leaf.size.y * 0.02, leaf.size.x - 8, leaf.size.y * 0.46), 36, UiStyle.font_sc, REDINK if ok else Color(REDINK, 0.6))
	WaystonePage._line(f, line, Rect2(6, leaf.size.y * 0.47, leaf.size.x - 12, leaf.size.y * 0.52), 25, UiStyle.font_it, INK if ok else Color(INK, 0.7))
	var r := box.merge(Rect2(box.position + Vector2(box.size.x * 0.2, -96), Vector2(box.size.x * 0.6, 96)))
	var b: Button = S.ui._btn(label, r.position, r.size, cb, S.hits, tip)
	CampView._clear(b)
	b.disabled = b.disabled or not ok
	if not ok:
		b.mouse_default_cursor_shape = Control.CURSOR_ARROW
	b.mouse_entered.connect(func(): if not b.disabled: glow.create_tween().tween_property(glow, "modulate:a", 0.34, 0.12))
	b.mouse_exited.connect(func(): if is_instance_valid(glow): glow.create_tween().tween_property(glow, "modulate:a", 0.0, 0.2))
	return {"nodes": [glow, card, f] + ([thing_] if thing_ != null else []), "b": b}

static func _clear_asks(S: Dictionary) -> void:
	for a in S.asks:
		a.b.disabled = true
		a.b.mouse_filter = Control.MOUSE_FILTER_IGNORE
		for n in a.nodes:
			if is_instance_valid(n):
				n.create_tween().tween_property(n, "modulate:a", 0.0, 0.25)
	if S.has("away"):
		S.away.disabled = true
		S.away.create_tween().tween_property(S.away, "modulate:a", 0.0, 0.25)

## The way past it, at the left below, as on the waystone.
static func _away(S: Dictionary, t: String, cb: Callable) -> void:
	var b: Button = S.ui._btn(t, Vector2(40, 936), Vector2(420, 42), cb)
	b.add_theme_font_size_override("font_size", 27)
	Ink.link(b, true, true)
	b.size.x = b.get_combined_minimum_size().x + 16
	S.away = b

## More is written: on the same sheet, by the same ink (two inks over one another would write every word twice).
static func _more_ink(S: Dictionary) -> void:
	S.ink.nets = S.nets

static func _onward(S: Dictionary, wait: float) -> void:
	var ui: RunUI = S.ui
	var b := ui._btn("Onward", Vector2.ZERO, Vector2(300, 60), func(): ui._done_node(""), S.hits)
	var had: int = S.words.get_child_count()
	var g := WrittenOn.ribbon(b, Vector2(1368, 916), S.c.shadows, S.words, S.nets, S.c.far, 0.80, 33.0)
	_more_ink(S)
	if wait > 0.0:
		for n in [g] + S.words.get_children().slice(had):
			n.modulate.a = 0.0
			n.create_tween().tween_property(n, "modulate:a", 1.0, 0.3).set_delay(wait)

# ================================================================== what was found
## Lies on the blanket, each thing with a card before it: its name, and what it does. `from`: it comes up out of there. `says`: nothing was found, this is what happened.
static func _found(S: Dictionary, gains: Array, from := Vector2(-1, -1), says := "") -> void:
	var c: CampScene = S.c
	var ui: RunUI = S.ui
	var T := WrittenOn.things()
	var n := maxi(1, mini(gains.size(), 3))
	for a in S.asks:                                  # their words have faded: the sheet is free again
		for q in a.nodes:
			if is_instance_valid(q) and q is Control:
				q.queue_free()
	var nets: Array = S.nets.slice(0, S.first)
	S.nets = nets
	var words: Control = S.words
	var id: String = ["won", "wons", "card_1"][n - 1]
	var late: Array = []
	for i in n:
		var x: float = [0.0, [-262.0, 262.0][i % 2], [-430.0, 0.0, 430.0][i]][n - 1]
		var home := Vector2(T[id].at[0], T[id].at[1])
		var card := WrittenOn.thing(id)
		card.position = home + Vector2(x, 14)
		c.shadows.add_child(card)
		var leaf := WrittenOn.leaf(nets, WrittenOn.net(T[id].face, c.far, Vector2(x, 14), home), 1.0)
		var f := WrittenOn.frame(words, leaf)
		late.append([f, 0.42 + 0.22 * i])
		if gains.is_empty():
			if S.has("token"):                         # nothing was found, something was done: its thing stands there
				var tk: Node2D = S.token
				tk.position = Vector2(800, WrittenOn.box(id, card.position).position.y + 10.0) - Vector2(WrittenOn.box("ask_4", Vector2.ZERO).get_center().x, WrittenOn.box("ask_4", Vector2.ZERO).end.y)
				c.shadows.add_child(tk)
				c.shadows.move_child(tk, card.get_index())
				late.append([tk, 0.42])
			WaystonePage._line(f, says, Rect2(10, 2, leaf.size.x - 20, leaf.size.y - 4), 31, UiStyle.font_it, INK)
			late.append([card, 0.42])
			break
		var g: Dictionary = gains[i]
		WaystonePage._line(f, String(g.name), Rect2(4, 0, leaf.size.x - 8, leaf.size.y * 0.38), 35, UiStyle.font_sc, REDINK)
		WaystonePage._line(f, String(g.text), Rect2(10, leaf.size.y * 0.36, leaf.size.x - 20, leaf.size.y * 0.63), 25, UiStyle.font_rm, INK)
		late.append([card, 0.42 + 0.22 * i])
		_lay_find(S, g, Vector2(800.0 + x, WrittenOn.box(id, card.position).position.y + 6.0), from, 0.22 * i)
		WaystonePage._note(S.hits, WrittenOn.box(id, card.position).grow_individual(-30, 90, -30, 0), "%s\n%s" % [g.name, g.text])
	_more_ink(S)
	if from.x >= 0.0:
		for q in late:
			q[0].modulate.a = 0.0
			q[0].create_tween().tween_property(q[0], "modulate:a", 1.0, 0.3).set_delay(q[1])
	S.hits.move_to_front()

## One thing, its foot on the blanket at `foot`, never larger than its place; it has come there out of `from` in an arc.
static func _lay_find(S: Dictionary, g: Dictionary, foot: Vector2, from: Vector2, wait: float) -> void:
	var c: CampScene = S.c
	var room := Vector2(250, 165)
	var t: Node2D
	var box: Rect2
	var k := 1.0
	var icon := String(g.icon)
	if icon == "gold" or WrittenOn.known(icon):           # the gold; a rune, stood up so that its mark is seen
		t = WrittenOn.thing("coins" if icon == "gold" else icon)
		var d: Dictionary = WrittenOn.things()["coins" if icon == "gold" else icon]
		box = Rect2(d.o[0], d.o[1], d.w[0], d.w[1])
		c.things.add_child(t)
	else:
		var q := c.put(icon, foot, false, 1.0)
		box = q.box
		c.laid.erase(q)                       # it lies where it is put here; the scene's eye does not move
		t = q
	k = minf(clampf((196.0 if icon.begins_with("rl_") or Run.C.relics.has(icon) else 150.0) / maxf(box.size.x, box.size.y), 1.75, 3.4), minf(room.x / box.size.x, room.y / box.size.y))
	var at := foot - Vector2(box.get_center().x, box.end.y) * k
	var shade: Node2D = t.shade if t is CampThing else null
	var put := func(p: Vector2, s: float):
		t.position = p
		t.scale = Vector2(s, s)
		if shade != null:
			shade.transform = Transform2D(0.0, Vector2(s, s), 0.0, p) * Transform2D(0.0, shade.get_meta("s"), 0.0, shade.get_meta("o"))
	var light := SettingOut.glow_at(Rect2(foot - Vector2(150, 130), Vector2(300, 190)))
	light.modulate.a = 0.34
	c.shadows.add_child(light)
	c.shadows.move_child(light, 0)
	put.call(at, k)
	if from.x < 0.0 or TableView.still_eye():
		return
	light.modulate.a = 0.0
	light.create_tween().tween_property(light, "modulate:a", 0.34, 0.5).set_delay(wait + 0.5)
	t.visible = false
	if shade != null:
		shade.visible = false
	var start := from - box.get_center() * 0.30 * k
	var tw := t.create_tween()
	tw.tween_interval(wait + 0.01)
	tw.tween_callback(func():
		if icon == "gold":
			UiFeel.money_sound(int(String(g.name)))
		else:
			Sfx.play("relic.gain", {"vol_db": -6.0})
		t.visible = true)
	tw.tween_method(func(v: float):
		var e := v * v * (3.0 - 2.0 * v)
		put.call(start.lerp(at, e) - Vector2(0, sin(PI * minf(1.0, v * 1.02)) * 130.0), lerpf(k * 0.30, k, e)), 0.0, 1.0, 0.62)
	tw.tween_callback(func():
		if shade != null:
			shade.visible = true
		put.call(at, k))

# ================================================================== the shrine
static func shrine(ui: RunUI) -> void:
	var S := _place(ui, "shrine", "A Shrine", Run.world_name(), "A font of black water before a saint with no face. Something of %s has seeped into it." % Run.world_name().replace("The ", "the "))
	var c: CampScene = S.c
	_stand(S, "shrine", ["shrine_lit"])
	var M: Dictionary = WrittenOn.things().shrine.marks
	# the candles' own light, and a flame on every wick that burns
	var warm := SettingOut.glow_at(Rect2(Vector2(M.saint[0], M.saint[1]) - Vector2(110, 90), Vector2(220, 260)))
	warm.modulate = Color(1.0, 0.66, 0.32, 0.20)
	c.ground.add_child(warm)
	S.warm = warm
	S.flames = []
	S.dark = []
	for w in M.wicks:
		var f := _flame(c, Vector2(w[0], w[1]), float(w[2]))
		if int(w[3]) == 1:
			S.flames.append(f)
		else:
			f.visible = false
			S.dark.append(f)
	_stand(S, "font", ["font_red", "font_eyes"])
	# what may be done
	var hard: Dictionary = Run.hardiest()
	var can := Run.relic_left() and not hard.is_empty()
	var cost := Run.price(30)
	var rich: bool = int(Run.r.gold) >= cost
	var who := String(hard.get("name", "the hardiest")).get_slice(" ", 0)
	S.asks = []
	var acts := [
		["blood", "Offer blood", "%s gives 6 max HP\nfor a relic" % who if can else "the saint asks for nothing", "Offer blood (%s, 6 max HP): a relic" % String(hard.get("name", "the hardiest")), can, "" if can else "The company can carry no more relics; the saint asks for nothing."],
		["fear", "Gaze into the font", "18 stress for every hero\nfor a piece of gear", "Gaze into the font (18 stress, every hero): gear", true, ""],
		["prayer", "Pray", "%d gold: every hero heals 10\nand sheds 10 stress" % cost, "Pray (%d gold): heal 10, shed 10 stress" % cost, rich, "" if rich else "You cannot pay for this."]]
	ui._shrine_acts = {}
	ui._shrine_busy = false
	for i in 3:
		var a: Array = acts[i]
		var k: String = a[0]
		var go := func():
			if not ui._shrine_busy:
				_act(S, k)
		ui._shrine_acts[k] = go
		var q := _ask(S, i, WrittenOn.thing("ask_%d" % i), a[1], a[2], a[3], go, a[4], a[5])
		S.asks.append(q)
		if a[4]:
			q.b.mouse_entered.connect(func(): _foresee(S, k, cost))
			q.b.mouse_exited.connect(func(): _foresee(S, "", cost))
	ui._shrine_acts["leave"] = func(): ui._done_node("")
	# the purse, and what is in it
	var purse := WrittenOn.thing("purse")
	purse.position = Vector2(1494, 660)
	c.shadows.add_child(purse)
	S.gold = c.say("%d gold" % int(Run.r.gold), Vector2(1494, 694), 25, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_CENTER, ui.screen, 200.0)
	_away(S, "Walk on", ui._shrine_acts.leave)
	_ink(S)
	S.away.move_to_front()
	Tutor.offer.call_deferred("shrine")

static func _flame(c: CampScene, at: Vector2, scale_: float) -> Node2D:
	var d: Dictionary = WrittenOn.things().wick
	var f := WrittenOn.thing("wick", Color(1.12, 1.06, 1.0), false)
	var k := scale_ / float(c.far.scale_at(Vector3(d.m[0], d.m[1], d.m[2])))
	f.position = at
	f.scale = Vector2(k, k)
	c.ground.add_child(f)
	var g := SettingOut.glow_at(Rect2(-Vector2(13, 20), Vector2(26, 30)))
	g.modulate.a = 0.5
	f.add_child(g)
	if UiFeel.full():
		var tw := f.create_tween().set_loops()
		var s := randf_range(0.17, 0.30)
		tw.tween_property(f, "scale", Vector2(randf_range(0.90, 1.0), randf_range(1.02, 1.16)) * k, s).set_trans(Tween.TRANS_SINE)
		tw.tween_property(f, "scale", Vector2(randf_range(0.97, 1.07), randf_range(0.86, 0.96)) * k, s * 1.3).set_trans(Tween.TRANS_SINE)
	return f

## What an act would do, shown on the company before it is chosen.
static func _foresee(S: Dictionary, k: String, _cost: int) -> void:
	if S.ui._shrine_busy:
		return
	var hard: Dictionary = Run.hardiest()
	for q in S.co.values():
		var h: Dictionary = q.h
		var mx := float(maxi(1, Run.max_hp(h)))
		var hp1 := -1.0
		var st1 := -1.0
		var t := ""
		var col := CREAM
		match k:
			"blood":
				if String(hard.get("key", "")) == q.key:
					t = "max HP %d to %d" % [int(mx), int(mx) - 6]
					col = Color("f0907c")
					hp1 = minf(float(h.hp), mx - 6.0) / mx
			"fear":
				t = "+18 stress"
				col = Color("d8c2f2")
				st1 = clampf(float(h.stress + 18) / 200.0, 0.0, 1.0)
			"prayer":
				var up := int(minf(10.0, mx - float(h.hp)))
				var off := mini(10, int(h.stress))
				t = ", ".join(([] if up <= 0 else ["+%d HP" % up]) + ([] if off <= 0 else ["-%d stress" % off]))
				if t == "":
					t = "needs nothing"
				else:
					col = Color("b4dca6")
				hp1 = minf(float(h.hp) + 10.0, mx) / mx if up > 0 else -1.0
		q.hp.set_value(float(h.hp) / mx, hp1, false)
		q.st.set_value(clampf(float(h.stress) / 200.0, 0.0, 1.0), st1, false)
		q.dl.text = t
		q.gd.visible = t != ""
		q.dl.add_theme_color_override("font_color", col)

## An act: the rules first (saved; the room is resolved, so a reload goes on to the map), then it is played out on the shrine, then the place as it now stands.
static func _act(S: Dictionary, k: String) -> void:
	var ui: RunUI = S.ui
	_foresee(S, "", 0)
	ui._shrine_busy = true
	_clear_asks(S)
	var c: CampScene = S.c
	var gold0 := int(Run.r.gold)
	var text := Run.shrine(k)
	var gains: Array = Run.gains.duplicate(true)
	var eff: Array = Run.effects.duplicate(true)
	Run.r.resolving = ""
	Run.save()
	var run: Array = WrittenOn.things().font.marks.run.map(func(p): return Vector2(p[0], p[1]))
	var water: Vector2 = run[4]
	var tw := c.create_tween()
	match k:
		"blood":
			Sfx.play("status.bleed")
			var bowl := WrittenOn.thing("bowl", S.tint, false)          # the clay bowl, emptied over the font
			c.ground.add_child(bowl)
			bowl.modulate.a = 0.0
			tw.tween_property(bowl, "modulate:a", 1.0, 0.22)
			for i in 3:
				tw.tween_callback(func():
					Sfx.play("hit.water", {"vol_db": -12.0})
					_ring(c, Vector2(WrittenOn.things().bowl.marks.falls[0], WrittenOn.things().bowl.marks.falls[1])))
				tw.tween_interval(0.24)
			bowl.create_tween().tween_property(bowl, "modulate:a", 0.0, 0.35).set_delay(1.35)
			tw.tween_property(S.pics.font_red, "modulate:a", 1.0, 0.8)
			tw.parallel().tween_callback(func():
				for f in S.flames:
					var z: Tween = f.create_tween()
					z.tween_property(f, "scale", f.scale * Vector2(1.25, 1.6), 0.15)
					z.tween_property(f, "scale", f.scale, 0.5))
		"fear":
			Sfx.play("stress.gain")
			var to := Vector2(800, 430) - (water - c.pivot_offset) * 1.55 - c.pivot_offset
			tw.tween_property(c, "scale", Vector2(1.55, 1.55), 0.7).set_trans(Tween.TRANS_SINE)
			tw.parallel().tween_property(c, "position", to, 0.7).set_trans(Tween.TRANS_SINE)
			tw.parallel().tween_callback(func(): _others(S, 0.0))
			tw.tween_property(S.pics.font_eyes, "modulate:a", 1.0, 0.5)
			tw.tween_interval(0.8)                                   # the cold light stays in it: the place is not as it was
			tw.parallel().tween_callback(func():
				for f in S.flames:                          # and half the candles go out
					if S.flames.find(f) % 2 == 0:
						f.create_tween().tween_property(f, "scale", f.scale * Vector2(0.7, 0.05), 0.25)
						f.create_tween().tween_property(f, "modulate:a", 0.0, 0.3)
						c.ground.add_child(HomePage.Wisp.new().at(f.position, 52.0, S.flames.find(f))))
			tw.tween_property(c, "scale", Vector2.ONE, 0.6).set_trans(Tween.TRANS_SINE)
			tw.parallel().tween_property(c, "position", Vector2.ZERO, 0.6).set_trans(Tween.TRANS_SINE)
			tw.parallel().tween_callback(func(): _others(S, 1.0))
		"prayer":
			Sfx.play("heal")
			var D: Array = WrittenOn.things().shrine.marks.dish
			var given := gold0 - int(Run.r.gold)
			tw.tween_callback(func(): UiFeel.send(Vector2(1494, 602), Vector2(D[0], D[1]), given, {"on": ui.screen, "heard": true, "spread": Vector2(9, 3), "size": 15.0, "lift": 90.0}))
			tw.tween_interval(0.36 + 0.1 * UiFeel.pieces(given))
			tw.tween_property(S.pics.shrine_lit, "modulate:a", 0.35, 0.15)                   # they lie in the dish: the lit picture has them
			tw.tween_method(func(v: float): S.gold.text = "%d gold" % int(round(v)), float(gold0), float(Run.r.gold), 0.5)
			UiFeel.seen("gold", int(Run.r.gold))      # counted over here: the map does not roll it again
			for f in S.dark:
				tw.tween_callback(func():
					var s: Vector2 = f.scale
					f.visible = true
					f.scale = s * 0.2
					f.create_tween().tween_property(f, "scale", s, 0.25).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT))
				tw.tween_interval(0.14)
			tw.tween_property(S.pics.shrine_lit, "modulate:a", 1.0, 0.8)
			tw.parallel().tween_property(S.warm, "modulate:a", 0.42, 0.8)
	tw.tween_callback(func():
		_settle(S, eff)
		if k == "fear":
			_ring(c, water)
		if k == "prayer":
			var healed := eff.any(func(e): return String(e.stat) == "hp" and int(e.after) > int(e.before))
			var calmed := eff.any(func(e): return String(e.stat) == "stress" and int(e.after) < int(e.before))
			text = "The coins are given, and every candle lit.\n" + ("Wounds close a little, and fear ebbs." if healed and calmed else "Wounds close a little." if healed else "Fear ebbs." if calmed else "The saint keeps what you gave.")
			S.token = WrittenOn.thing("ask_4")
			if WrittenOn.things().ask_4.has("marks"):
				var wk: Array = WrittenOn.things().ask_4.marks.wick
				var fl := _flame(c, Vector2.ZERO, float(wk[2]))
				fl.get_parent().remove_child(fl)
				fl.position = Vector2(wk[0], wk[1]) - Vector2(WrittenOn.things().ask_4.at[0], WrittenOn.things().ask_4.at[1])
				S.token.add_child(fl)
		_found(S, gains, water, text)
		_onward(S, 0.8))

static func _others(S: Dictionary, a: float) -> void:
	for n in S.ui.screen.get_children():
		if n != S.c and n is CanvasItem and n != S.hits and n != S.words and n != S.get("away"):
			n.create_tween().tween_property(n, "modulate:a", a, 0.3)
	S.gold.create_tween().tween_property(S.gold, "modulate:a", a, 0.3)

## A ring going out over the water.
static func _ring(c: CampScene, at: Vector2) -> void:
	var l := Line2D.new()
	for i in 33:
		l.add_point(Vector2(cos(TAU * i / 32.0) * 26.0, sin(TAU * i / 32.0) * 6.0))
	l.width = 1.4
	l.default_color = Color(0.72, 0.84, 0.82, 0.7)
	l.position = at
	l.scale = Vector2(0.2, 0.2)
	c.ground.add_child(l)
	var t := l.create_tween().set_parallel(true)
	t.tween_property(l, "scale", Vector2.ONE, 0.7).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_QUAD)
	t.tween_property(l, "modulate:a", 0.0, 0.7)
	t.chain().tween_callback(l.queue_free)

## The price and the healing land on the company: every ampoule moves to where it now stands, and what changed is written under it.
static func _settle(S: Dictionary, eff: Array) -> void:
	for q in S.co.values():
		var h: Dictionary = q.h
		var mx := Run.max_hp(h)
		q.hp.set_value(float(h.hp) / float(maxi(1, mx)))
		q.st.set_value(clampf(float(h.stress) / 200.0, 0.0, 1.0))
		q.hpl.text = "%d/%d" % [int(h.hp), mx]
		q.stl.text = str(int(h.stress))
		var parts := []
		var col := CREAM
		for e in eff:
			if String(e.key) != q.key:
				continue
			var dv := int(e.after) - int(e.before)
			match String(e.stat):
				"max_hp":
					parts.append("max HP %d to %d" % [int(e.before), int(e.after)])
					col = Color("f0907c")
				"hp":
					if dv > 0:
						parts.append("+%d HP" % dv)
						col = Color("b4dca6")
				"stress":
					parts.append("%+d stress" % dv)
					if dv > 0:
						col = Color("d8c2f2")
					elif col == CREAM:
						col = Color("b4dca6")
		q.dl.text = ", ".join(parts)
		q.gd.visible = not parts.is_empty()
		q.dl.add_theme_color_override("font_color", col)
		q.dl.modulate.a = 0.0
		q.dl.create_tween().tween_property(q.dl, "modulate:a", 1.0, 0.3)

# ================================================================== the strongbox
static func cache(ui: RunUI, n: Dictionary) -> void:
	var opened: bool = n.has("cache_spoils")
	var S := _place(ui, "chest", "A Hidden Cache", Run.world_name(), "Behind a fall of loose stones, a strongbox sealed with rust and pitch. Someone meant to come back for it.")
	var c: CampScene = S.c
	_stand(S, "chest", ["chest_open", "chest_bare"])
	if opened:
		_open(S, true)
		S.asks = []
		_ink(S)
		_found(S, n.cache_spoils.gains)
		_onward(S, 0.0)
		return
	Tutor.offer.call_deferred("cache")
	var tools := int(Run.r.supplies.get("tools", 0))
	var bar := Run.has_relic("rl_pry_bar_tip")
	var ok := tools >= 1 or bar
	var holds := "gold and a rune" + (", and gear" if bool(Run.shape().get("cache_gear", false)) else "")
	var pry := func():
		if not (S.asks[0].b is Button) or S.asks[0].b.disabled:
			return
		_clear_asks(S)
		var text := Run.hidden_cache()
		n.cache_spoils = {"text": text, "gains": Run.gains.duplicate(true)}
		Run.save()
		_pry(S, n)
	ui._cache_pry_cb = pry
	var t := WrittenOn.thing("ask_3")
	t.position.y -= 26.0                   # the bar lies nearest to us: clear of the card before it
	S.asks = [_ask(S, 1, t, "Pry it open", ("the Pry-Bar Tip needs no tools" if bar else "for 1 of your %d tools" % tools if tools > 1 else "for your last tool") + ":\n" + holds + " inside" if ok else "you have no tools", "Pry it open (1 tool): %s" % holds, pry, ok,
		"" if ok else "The company has no tools. Merchants and the camp's market sell them.")]
	if ok:                                            # the box itself can be pressed as well; it warms a little under the pointer
		var b := ui._btn("", WrittenOn.box("chest", Vector2(WrittenOn.things().chest.at[0], WrittenOn.things().chest.at[1])).grow_individual(-130, 0, -50, -50).position, Vector2(470, 260), pry, S.hits, "Pry it open (1 tool)")
		CampView._clear(b)
		var lid: Sprite2D = S.pics.chest
		var was := lid.modulate
		b.mouse_entered.connect(func(): if not b.disabled: lid.modulate = Color(was.r * 1.14, was.g * 1.09, was.b * 1.0))
		b.mouse_exited.connect(func(): lid.modulate = Color(was, lid.modulate.a))
		S.asks.append({"b": b, "nodes": []})
	_away(S, "Leave it sealed", func(): ui._done_node(""))
	_ink(S)
	S.away.move_to_front()

## The lid is up. `bare`: what it held has been taken out and lies on the blanket.
static func _open(S: Dictionary, bare := false) -> void:
	S.pics.chest.modulate.a = 0.0
	S.pics.chest_open.modulate.a = 0.0 if bare else 1.0
	S.pics.chest_bare.modulate.a = 1.0 if bare else 0.0
	for q in [["chest_wear", 0.0], ["chest_bare_wear", 1.0]]:
		if S.pics.has(q[0]):
			S.pics[q[0]].modulate.a = q[1]

## The bar slides in till its claw is in the seam, two heaves (the box rattles), then the third tears the hasp out and the lid is thrown back in a puff of dust.
static func _pry(S: Dictionary, n: Dictionary) -> void:
	var c: CampScene = S.c
	var ui: RunUI = S.ui
	var bar := WrittenOn.thing("bar", S.tint, false)
	c.ground.add_child(bar)
	var home := bar.position
	var far_ := home + Vector2(-330, 150)
	bar.position = far_
	bar.modulate.a = 0.0
	var box: Node2D = S.pics.chest.get_parent()
	var at := box.position
	var M: Dictionary = WrittenOn.things().chest.marks
	var seam := Vector2(M.seam[0], M.seam[1])
	var tw := c.create_tween()
	tw.tween_property(bar, "modulate:a", 1.0, 0.15)
	tw.parallel().tween_property(bar, "position", home, 0.38).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	tw.tween_callback(func(): Sfx.play("hit.blocked"))
	for k in 2:
		tw.tween_property(bar, "rotation", 0.05 + 0.03 * k, 0.17).set_trans(Tween.TRANS_SINE)      # the handle is borne down: the claw lifts
		tw.parallel().tween_property(box, "position", at + Vector2(0, -2 - 2 * k), 0.09)
		tw.tween_callback(func(): Sfx.play("hit.blunt", {"vol_db": -8.0}))
		tw.tween_property(box, "position", at, 0.06)
		tw.parallel().tween_property(bar, "rotation", 0.0, 0.22).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		tw.tween_interval(0.12)
	tw.tween_property(bar, "rotation", 0.16, 0.13).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	tw.tween_callback(func():
		Sfx.play("hit.blunt")
		_open(S)
		ui._cache_dust(seam - Vector2(150, 0), seam + Vector2(150, 0))
		var g := SettingOut.glow_at(Rect2(Vector2(M.mouth[0], M.mouth[1]) - Vector2(190, 40), Vector2(380, 90)))      # the lantern finds the gold
		g.modulate.a = 0.0
		c.ground.add_child(g)
		g.create_tween().tween_property(g, "modulate:a", 0.30, 0.5)
		if UiFeel.full():
			var j := c.create_tween()
			for i in 5:
				j.tween_property(c, "position", Vector2([5, -4, 3, -2, 0][i], [3, -3, 2, -1, 0][i]), 0.04)
		var fall := bar.create_tween().set_parallel(true)
		fall.tween_property(bar, "rotation", -0.35, 0.4).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
		fall.tween_property(bar, "position", far_ + Vector2(60, 90), 0.4).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
		fall.tween_property(bar, "modulate:a", 0.0, 0.3).set_delay(0.16))
	tw.tween_interval(0.45)
	tw.tween_callback(func():
		_found(S, n.cache_spoils.gains, Vector2(M.mouth[0], M.mouth[1]))
		S.pics.chest_bare.modulate.a = 1.0          # under the other: the gold is gone out of it as it is lifted
		S.pics.chest_open.create_tween().tween_property(S.pics.chest_open, "modulate:a", 0.0, 0.30)
		_onward(S, 0.5 + 0.2 * n.cache_spoils.gains.size()))
