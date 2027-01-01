class_name EventPlace
extends SickbedView
## An event as a place (Cole, 2026-12-30: "clickable objects/ body parts that let you decide for events"): its picture fills the stage, and what can be done is done to the things in it. Pointed at, a thing
## is lit; what it costs is learnt by doing it; pressed, the picture changes to what that left behind, and what was won lies there. A choice that is only leaving is the hand at the lower right, always there.
## The pictures, who is seen where, and where the words lie: tools/art/events/kit2/place.py -> assets/art/events/places/<id>. The rules are the old ones: Run.apply_option.

const PLACES := "res://assets/art/events/places/"
const COIN := Color("e8c070")

var id := ""
var P := {}
var chosen := ""
var _links: Array = []
var _said := {}                          # things that were pressed and could not be paid

static func ready_for(e: Dictionary) -> bool:
	return ResourceLoader.exists(PLACES + String(e.id) + "/ground.webp") and not OS.get_cmdline_user_args().has("--old-events")

static func enter(run_ui: RunUI, node: Dictionary) -> EventPlace:
	var e_: Dictionary = Run.event_for(node)
	run_ui._next_place = "event:" + String(e_.id)
	run_ui._screen("", "", run_ui.STAGE_GROUND, true)
	for c in run_ui.screen.get_children():
		c.visible = false
	var v := EventPlace.new()
	v.ui = run_ui
	v.n = node
	v.e = e_
	v.id = String(e_.id)
	v.name = "EventPlace"
	v.size = Vector2(1600, 1000)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.P = Lighting._json(PLACES + v.id + "/place.json")
	run_ui.screen.add_child(v)
	v._stand({}, [])
	return v

func _pic(f: String, r: Array) -> TextureRect:
	var t := TextureRect.new()
	t.name = f
	var p := PLACES + id + "/" + f + ".webp"
	t.texture = load(p) if ResourceLoader.exists(p) else null
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	t.position = Vector2(r[0], r[1])
	t.size = Vector2(r[2], r[3])
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.set_meta("no_flair", true)
	add_child(t)
	return t

## `res`: what a choice did (Run.apply_option), once one is made.
func _stand(res: Dictionary, was: Array) -> void:
	for c in get_children():
		remove_child(c)
		c.queue_free()
	for b in _links:                       # these hang on the page, not on the picture
		if is_instance_valid(b):
			b.queue_free()
			b.visible = false
	_links = []
	lights = {}
	does = {}
	heroes = []
	vials = []
	_buttons = {}
	_pic("ground", P.ground)
	if not res.is_empty() and P.after.has(chosen):
		var a := _pic("after_" + chosen, P.after[chosen])
		if not TableView.still_eye():
			a.modulate.a = 0.0
			a.create_tween().tween_property(a, "modulate:a", 1.0, 0.45)
	if res.is_empty():
		for k in P.things:
			var l := _pic("lit_" + k, P.lit[k])
			var m := CanvasItemMaterial.new()
			m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
			l.material = m
			l.modulate.a = 0.0
			lights[k] = l
	_dusk()
	_sides()
	if not res.is_empty():
		_won(res.get("gains", []))
	words = Control.new()
	words.size = size
	words.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(words)
	var ink := LaidInk.new().setup(self, [words])
	ink.nets = P.said.values()
	ink.fine = 2.2
	ink.grain = 0.35
	ink.deaf = true
	add_child(ink)
	_tell(res)
	_company(false, was)
	if res.is_empty():
		_things()
	else:
		var go := func(): ui._done_node("")
		if res.get("fight", false):
			go = func():
				n.type = "combat"
				ui._fight(n)
		_go("Fight" if res.get("fight", false) else "Walk on", go)

func left() -> int:
	return 0 if chosen != "" else 1

func _box(k: String) -> Rect2:
	var f: Array = P.said[k].flat
	return Rect2(f[0], f[1], f[2], f[3])

func _tell(res: Dictionary) -> void:
	var b := _box("head")
	var mid := b.get_center().x
	_say(String(e.title), Vector2(mid, b.position.y), 44, UiStyle.font_sc, GOLD, b.size.x)
	var l := _say("", Vector2(mid, b.position.y + 58), 27, UiStyle.font_it, PALE, b.size.x)
	l.name = "Said"
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.size = Vector2(b.size.x, 150)
	l.text = String(e.text) if res.is_empty() else String(res.text)
	if not res.is_empty():
		var bad := []
		for t in res.notes:                             # first what it cost, now that it is done
			var s := String(t)
			if s.begins_with("-") and (s.ends_with(" gold") or Run.r.supplies.has(s.get_slice(" ", 1))):
				var many := s.get_slice(" ", 0).substr(1)
				var what := s.get_slice(" ", 1)
				bad.append("It cost %s %s." % [many, what if what == "gold" else what.capitalize().trim_suffix("s") + ("s" if what == "tools" and many != "1" else "")])
		for t in res.notes:                             # what it did to the company; what was won lies there to be seen
			var s := String(t)
			if s.contains("HP") or s.contains("stress") or s.contains("doom") or s.contains("curse") or s.contains("experience"):
				bad.append(s.replace("(" + ", ".join(Run.living().map(func(h): return String(h.name))) + ")", "to every hero").replace("(", "to ").replace(")", ""))
		for i in bad.size():
			var s := String(bad[i])
			var good := s.contains("experience") or (s.contains("HP") and s.begins_with("+")) or (s.contains("stress") and s.begins_with("-")) or s.contains("doom -")
			_say(s, Vector2(mid, b.position.y + 150 + 32 * i), 25, UiStyle.font_it, PALE if s.begins_with("It cost") else LEAF if good else Color("e8876a"), b.size.x)
		return
	for k in P.things:
		var r := _box(k)
		var o: Dictionary = e.options[int(P.things[k])]
		var parts := _split(String(o.label))
		var nm := _say(parts[0], Vector2(r.get_center().x, r.position.y), 33, UiStyle.font_sc, GOLD, r.size.x)      # its name only: what it costs is learnt by doing it (Cole, 2026-12-31)
		nm.add_theme_font_override("font", wide())
		var half := wide().get_string_size(parts[0], HORIZONTAL_ALIGNMENT_LEFT, -1, 33).x / 2.0
		_lozenge(nm, Vector2(r.size.x / 2.0 - half - 17.0, nm.size.y * 0.56), 7.0, RED)

## "Chip her free (1 Tools)" -> its name, and what is said when it is pressed and cannot be paid.
func _split(t: String) -> Array:
	var i := t.find(" (")
	if i < 0 or not t.ends_with(")"):
		return [t, ""]
	var price := t.substr(i + 2, t.length() - i - 3)
	for k in Run.r.supplies:
		if price.to_lower().ends_with(" " + String(k)):
			return [t.left(i), "You need %s, and have %d." % [price, int(Run.r.supplies[k])]]
	if price.ends_with(" gold"):
		return [t.left(i), "You need %s, and have %d." % [price, int(Run.r.gold)]]
	return [t.left(i), price]

func _things() -> void:
	var img: Image = (load(PLACES + id + "/hit.png") as Texture2D).get_image()
	if img.is_compressed():
		img.decompress()
	var i := 0
	for k in P.things:
		i += 1
		var o: Dictionary = e.options[int(P.things[k])]
		var kk: String = k
		_buttons[k] = []
		for r in [Rect2(P.box[k][0] - 24, P.box[k][1] - 24, P.box[k][2] + 48, P.box[k][3] + 48), _seen(k)]:
			var b := ui._btn(String(o.label), r.position, r.size, func(): _choose(kk), self, "")
			if _buttons[k].is_empty():
				b.set_script(preload("res://scripts/shape_btn.gd"))
				b.map = img
				b.who = i
				b.off = r.position + Vector2(160, 100)
			else:
				b.set_meta("walk_skip", true)
			CampView._clear(b)
			b.mouse_entered.connect(point.bind(kk, true))
			b.mouse_exited.connect(point.bind(kk, false))
			_buttons[k].append(b)
	for j in e.options.size():                                   # a choice that is no thing: to go
		if not P.things.values().any(func(q): return int(q) == j):
			_go(String(e.options[j].label), func(): _choose("", j))

## Where the words of a thing are seen.
func _seen(k: String) -> Rect2:
	var p: Array = P.said[k].p
	var r := Rect2(Vector2(p[0], p[1]), Vector2.ZERO)
	for q in range(2, p.size(), 2):
		r = r.expand(Vector2(p[q], p[q + 1]))
	return r.grow_individual(-40, 0, -40, 0)

func _choose(k: String, j := -1) -> void:
	if chosen != "":
		return
	var o: Dictionary = e.options[int(P.things[k]) if j < 0 else j]
	if not Run.option_ok(o):                       # it cannot be paid: that is said there, and nothing is done
		_short(k, "The company can carry no more relics." if Run.option_relic_lost(o) else _split(String(o.label))[1])
		return
	chosen = k if k != "" else "-"
	var was := Run.living().map(func(q): return [int(q.hp), int(q.stress)])
	var res := Run.apply_option(o)
	Sfx.play("card.pick")
	Telemetry.event("event_place", id + ":" + chosen)
	_stand(res, was)

## Under the name of a thing: what they would need for it.
func _short(k: String, t: String) -> void:
	Sfx.play("ui.error")
	if _said.has(k):
		return
	var r := _box(k)
	_said[k] = _say(t, Vector2(r.get_center().x, r.position.y + 38), 25, UiStyle.font_it, Color("e8876a"), r.size.x)

# ------------------------------------------------------------------ what was won lies there
const LOOKS := {"gold": "coins_gold", "food": "food", "light": "light", "medicine": "medicine", "tools": "tools"}

func _won(gains: Array) -> void:
	var c0 = P.get("won", [800, 760])                          # where what was won lies: one place, or one for each choice
	var c: Array = c0.get(chosen, [800, 760]) if c0 is Dictionary else c0
	var tint := Color(String(P.get("tint", "f0ebe6")))         # the light it lies in
	var low = P.get("won_name", 62)
	var b0 = P.get("won_big", 0.82)
	var big := float(b0.get(chosen, 0.82) if b0 is Dictionary else b0)
	var in_ := Control.new()                                   # what stands inside something is hidden below its rim (`won_clip`: how far down it can be seen)
	in_.size = Vector2(size.x, float(P.get("won_clip", size.y)))
	in_.clip_contents = P.has("won_clip")
	in_.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(in_)
	var sh := Node2D.new()
	in_.add_child(sh)
	_laid(gains, Vector2(c[0], c[1]), self, {"in": in_, "shade": sh, "tint": tint, "big": big, "low": float(low.get(chosen, 62) if low is Dictionary else low)})

## What was won, lying on the ground side by side round `mid`, each with its name below it. o: in (what the things stand in), shade (what their shadows
## lie in), tint (the light there), big, low (how far below a thing its name is), step (from one to the next), from (they are flung from there, a beat
## apart), told (what each does is written under its name).
static func _laid(gains: Array, mid: Vector2, on: Control, o := {}) -> void:
	var in_: Control = o.get("in", on)
	var sh: Node2D = o.get("shade")
	if sh == null:
		sh = Node2D.new()
		in_.add_child(sh)
	var step := float(o.get("step", 190.0))
	var n_ := gains.size()
	for i in n_:
		var g: Dictionary = gains[i]
		var at := mid + Vector2((i - (n_ - 1) * 0.5) * step, 14.0 if i % 2 else 0.0)
		var glow := SettingOut.glow_at(Rect2(at - Vector2(150, 95), Vector2(300, 190)))
		glow.modulate.a = 0.42
		sh.add_child(glow)
		var t := SpoilsThing.new()
		var what := String(LOOKS.get(g.icon, g.icon))
		var k: float = float(o.get("big", 0.82)) * (1.0 if SpoilsThing.known(what) else 0.84)
		t.lay(what, at, k, [-7.0, 5.0, -3.0][i % 3], o.get("tint", Color("f0ebe6")), sh)
		in_.add_child(t)
		var l := LaidInk.paint(UiStyle.label(String(g.name), 27, UiStyle.font_sc, COIN))
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		l.size = Vector2(240, 34)
		l.position = at + Vector2(-120, float(o.get("low", 62.0)))
		on.add_child(l)
		var late: Array = [glow, l]
		if o.get("told", false):
			var d := LaidInk.paint(UiStyle.label(String(g.text), 20, UiStyle.font_it, PALE))
			d.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			d.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			d.custom_minimum_size = Vector2(step - 24.0, 0)
			d.size = Vector2(step - 24.0, 60)
			d.position = Vector2(at.x - (step - 24.0) / 2.0, l.position.y + 34.0)
			on.add_child(d)
			late.append(d)
		var b := Control.new()
		b.position = at - Vector2(80, 70)
		b.size = Vector2(160, 170)
		b.tooltip_text = "%s\n%s" % [g.name, g.text]
		on.add_child(b)
		if o.has("from") and not TableView.still_eye():
			for x in late:
				var a0: float = x.modulate.a
				x.modulate.a = 0.0
				x.create_tween().tween_property(x, "modulate:a", a0, 0.3).set_delay(0.5 + 0.22 * i)
			t.visible = false
			t.shade.visible = false
			var tw := t.create_tween()
			tw.tween_interval(0.22 * i + 0.01)
			tw.tween_callback(func():
				Sfx.play("relic.gain", {"vol_db": -6.0}) if String(g.icon) != "gold" else UiFeel.money_sound(int(String(g.name)))
				t.put(o.from, k * 0.35)
				t.visible = true
				t.shade.visible = true
				t.glide(at, k, t.pic.modulate, 0.5, 7.0))

func _go(t: String, cb: Callable) -> void:
	var w := UiStyle.font_it.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 30).x + 66.0
	var b := _link(t, cb)
	b.position.x = minf(1368.0, 1578.0 - w)
	b.size.x = w
	_links.append(b)
