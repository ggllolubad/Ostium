class_name BlowFx
extends RefCounted
## What a blow does where it lands, and what a hero's own power looks like (2026-12-30). Before, every weapon landed as the same three strokes
## and 468 of the 945 cards as the same plain rings. Here the mark follows the weapon (a cut opens along the blade's real path, a point bursts
## out of the far side, a weight throws dust off the floor) and each calling has a hand of its own (STYLE). Drawn by shaders/ink_blow.gdshader;
## smoke, sparks and embers by ElemFx's kit. Everything frees itself.

const SH := preload("res://shaders/ink_blow.gdshader")
const PowerFx := preload("res://scripts/power_fx.gd")
const BLOOD := Color("5c100c")
const WET := Color("b8574a")
const INK := Color("17100c")

## calling -> how its blows and powers look. core and body colour the marks; "guard", "boon", "bane" name its own shows.
const STYLE := {
	"duelist": {"core": Color("f4e6d4"), "body": Color("8e1a16"), "guard": "steel", "boon": "flourish", "bane": "scorn"},
	"bulwark": {"core": Color("ffe9c4"), "body": Color("a8804c"), "guard": "door", "boon": "oath", "bane": "challenge"},
	"elementalist": {"core": Color("fff8e0"), "body": Color("e0883a"), "guard": "circle", "boon": "circle", "bane": "circle"},
	"billman": {"core": Color("e8dcc4"), "body": Color("7a1a14"), "guard": "haft", "boon": "whet", "bane": ""},
	"hexweaver": {"core": Color("e8dcc4"), "body": Color("7a1a14"), "guard": "yarn", "boon": "candles", "bane": "pin", "sends_hex": 0.15},
	"oracle": {"core": Color("e8dcc4"), "body": Color("7a1a14"), "guard": "sand", "boon": "hour", "bane": "omen", "sends_hex": 0.05, "sends_ward": 0.05},
	"pursuivant": {"core": Color("e8dcc4"), "body": Color("7a1a14"), "guard": "pavise", "boon": "windlass", "bane": "writ", "sends_hex": 0.05},
	"alchemist": {"core": Color("e8dcc4"), "body": Color("7a1a14"), "guard": "fumes", "boon": "draught", "bane": "waft", "sends_hex": 0.05},
	"vessel": {"core": Color("fff0cc"), "body": Color("d8a850"), "guard": "light", "boon": "filled", "bane": "halt", "sends_hex": 0.05, "sends_ward": 0.05},
	"foe": {"core": Color("e8dcc4"), "body": Color("7a1a14"), "guard": "", "boon": "", "bane": ""},
	"thrall": {"core": Color("dfeee8"), "body": Color("3f6f6a"), "guard": "", "boon": "", "bane": ""},
	"barnacle_knight": {"core": Color("eef0ea"), "body": Color("7a1a14"), "guard": "shell", "boon": "", "bane": ""},
	"siren": {"core": Color("dff2f4"), "body": Color("4b86a0"), "guard": "", "boon": "", "bane": "song", "cast": "song"},
}

static func style_of(v) -> Dictionary:
	var k := String(v.bone.key).split("__")[0] if v != null and v.bone != null else ""
	var st: Dictionary = STYLE.get(k, STYLE.foe)
	if v != null and v.mp != null and v.mp.bites_for() > 0.0:      # the edge stops in them and stays: see land()
		st = st.duplicate()
		st.bites = v.mp.bites_for()
	return st

## One painted mark: `size` px across, turned to `ang`, living `dur` seconds.
static func mark(layer: Node, kind: int, pos: Vector2, size: Vector2, ang: float, dur: float, core: Color, body: Color, o := {}) -> void:
	if not is_instance_valid(layer) or not layer.is_inside_tree():
		return
	var r := ColorRect.new()
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.size = size
	r.position = pos - size * 0.5
	r.pivot_offset = size * 0.5
	r.rotation = ang
	if o.has("flat"):   # lying on the floor
		r.scale = Vector2(1.0, float(o.flat))
	var m := ShaderMaterial.new()
	m.shader = SH
	m.set_shader_parameter("kind", kind)
	m.set_shader_parameter("core", core)
	m.set_shader_parameter("body", body)
	m.set_shader_parameter("ink", o.get("ink", INK))
	m.set_shader_parameter("seed", randf() * 30.0)
	m.set_shader_parameter("bend", float(o.get("bend", 0.3)))
	m.set_shader_parameter("way", float(o.get("way", 0.0)))
	m.set_shader_parameter("t", 0.0)
	r.material = m
	r.modulate.a = float(o.get("a", 1.0))
	layer.add_child(r)
	if o.get("under", false):
		layer.move_child(r, 0)
	var tw := r.create_tween()
	if float(o.get("wait", 0.0)) > 0.0:
		r.visible = false
		tw.tween_interval(float(o.wait))
		tw.tween_callback(r.show)
	var on: Variant = o.get("on")      # a wound goes with the one who has it
	var from: Vector2 = on.core_point() if on != null and is_instance_valid(on) else Vector2.ZERO
	var home := r.position
	tw.tween_method(func(t: float) -> void:
		m.set_shader_parameter("t", t)
		if on != null and is_instance_valid(on):
			r.position = home + on.core_point() - from, 0.0, 1.0, dur)
	tw.tween_callback(r.queue_free)

static func sparks(layer: Node, pos: Vector2, way: Vector2, n: int, col := Color("ffd48a"), hard := 1.0) -> void:
	var u := Elements.who(layer, pos)
	Elements.sparks(layer, pos, n, Elements.feet(layer, pos, u).y + 8.0, hard * 1.1, way.normalized(), col)

## Blood is a liquid like any other (Elements): it is thrown the way the weapon went, falls on the stones and runs.
static func gore(layer: Node, pos: Vector2, way: Vector2, n: int) -> void:
	var u := Elements.who(layer, pos)
	var foot := Elements.feet(layer, pos, u)
	var side := 1.0 if way.x >= 0.0 else -1.0
	for i in (1 if n < 14 else 2):
		Elements.spurt(layer, pos + Vector2(0, 5 * i), 92.0 + n * 2.6 - 20.0 * i, way.angle() + randf_range(-0.25, 0.1) - 0.3 * i)
	for i in maxi(2, int(n / 7.0)):
		Elements.plop(layer, foot + Vector2(side * randf_range(0, 110), randf_range(-3, 11)), randf_range(13.0, 28.0), randf_range(0.24, 0.5), Elements.BLOOD)
		Elements.drip(layer, pos + Vector2(randf_range(-12, 12), randf_range(0, 20)), foot.y + randf_range(-2, 7), randf_range(0.3, 1.1), Elements.BLOOD)
	if n >= 6:
		Elements.ground(layer, "blood", foot + Vector2(side * 40, 3), 0.15 + n * 0.005, 9.0)      # it lies there a good while after the blow

## Dust off the stones: it goes out low along the floor both ways, and hangs.
static func dust(layer: Node, feet: Vector2, size: float, col := Color("a08c6c")) -> void:
	var c := Color(col.lerp(Color(0.6, 0.58, 0.55), 0.35), 0.42)
	for s in [-1.0, 1.0]:
		Elements.smoke(layer, feet + Vector2(s * size * 0.10, 4), size * 0.62, 1.05, c, {"rise": Vector2(s * size * 0.34, -4), "flat": 0.34, "thick": 0.8})
	Elements.smoke(layer, feet + Vector2(0, 0), size * 0.70, 1.3, c, {"rise": Vector2(0, -12), "flat": 0.42, "thick": 0.55, "delay": 0.05})

## What a heavy foot throws up as it comes down.
static func step(layer: Node, feet: Vector2, size: float, col := Color("8f7d62")) -> void:
	Elements.smoke(layer, feet + Vector2(0, 3), size * 0.85, 0.75, Color(col.lerp(Color(0.6, 0.58, 0.55), 0.35), 0.34), {"rise": Vector2(0, -5), "flat": 0.34, "thick": 0.7})

## A blow lands. way: where the weapon was going; feet: the floor under whoever it hits; big: a heavy one.
static func land(layer: Node, kind: String, pos: Vector2, way: Vector2, feet: Vector2, st: Dictionary, elem_col: Color, big: bool, hurt := 8, on: Variant = null) -> void:
	var k := 1.35 if big else 1.0
	var wounds := hurt > 0
	# as much blood as there is wound, and a moment after: first the weapon is seen on the body (2026-12-30)
	var bl := clampf(0.5 + hurt * 0.035, 0.55, 1.15)
	var late := 0.085
	var core: Color = st.core
	var body: Color = elem_col if elem_col.a > 0.0 else st.body
	# what flies out is blood, whatever the blow carries; the course has its own show (Vfx.element)
	Vfx.glow(layer, pos, core, 0.9 * k, 280.0 * k, 0.18)
	if not wounds:   # taken on a shield or a shell: iron on iron, no blood
		sparks(layer, pos - way * 20.0, -way + Vector2(0, -0.5), int(20 * k), Color("ffd48a"), 1.1)
		if kind == "crush":
			dust(layer, feet, 300.0 * k)
		return
	if on != null and is_instance_valid(on) and on.bone != null and (on.bone.bones().has("door") or on.bone.bones().has("shield")) and (pos.x - on.core_point().x) * on.facing > 16.0:
		# it came down on the door or the shield and what is behind it was hurt through it: wood and sparks here, the blood where he is
		sparks(layer, pos - way * 8.0, -way + Vector2(0, -0.6), int(16 * k))
		ElemFx.shards(layer, pos, Color("6b4527"), int(7 * k), {"dir": -PI / 2, "spread": 1.2, "vmin": 90.0, "vmax": 300.0, "smin": 3.0, "smax": 7.0})
		if kind == "crush" or big:
			dust(layer, feet, 320.0 * k)
		_bleed(layer, Vector2(on.core_point().x + on.facing * 6.0, clampf(pos.y, on.core_point().y - 62.0, on.core_point().y + 10.0)), Vector2(signf(way.x if absf(way.x) > 0.05 else -on.facing), -0.15), int(12 * bl), late, on)
		return
	match kind:
		"pierce":
			# in at the front as a needle that ends where the blade goes in, out at the back as a torn spray
			mark(layer, 0, pos - way * 62.0, Vector2(150, 30) * k, way.angle(), 0.24, core, body.lerp(Color("cfc8bc"), 0.5), {"bend": 0.0})
			_bleed(layer, pos + way * 26.0, way, int(30 * bl), late, on)
			sparks(layer, pos, -way + Vector2(0, -0.4), int(8 * k))
		"crush":
			_bleed(layer, pos + way * 8.0, way, int(20 * bl), late, on)
			dust(layer, feet, 420.0 * k)
			sparks(layer, pos, way + Vector2(0, -0.9), int(20 * k), Color("ffc06a"), 1.1)
			ElemFx.shards(layer, feet + Vector2(0, -6), Color("6b5a47"), int(9 * k), {"dir": -PI / 2, "spread": 1.1, "vmin": 160.0, "vmax": 420.0, "smin": 3.0, "smax": 8.0})
			mark(layer, 6, feet, Vector2(420, 420) * k, 0.0, 1.3, Color("d9ccb4"), INK, {"flat": 0.3, "under": true})
		_:
			var a := way.angle()
			var steel := body if elem_col.a > 0.0 else Color("a9a59c")      # the stroke is the blade's, not the blood's
			var stays := float(st.get("bites", 0.0))
			var goes_on := stays <= 0.0
			if goes_on:
				mark(layer, 0, pos, Vector2(270, 84) * k, a, 0.24, core, steel, {"a": 0.6, "bend": 0.42 * signf(way.y if absf(way.y) > 0.1 else 1.0)})
			if big and goes_on:
				mark(layer, 0, pos + Vector2(0, 14), Vector2(270, 64) * k, a + 0.5, 0.24, core, steel, {"a": 0.5, "bend": -0.3, "wait": 0.05})
			# a stroke that goes on takes the blood with it; out of a blade that has stopped in them it comes up round the edge, back toward whoever holds it (2026-12-31)
			# (a little at first; the rest when it is pulled out)
			if stays > 0.0 and on != null and is_instance_valid(on):
				_spill(layer, pos, 3, late, on)
				_spill(layer, pos, int(15 * bl), stays + 0.05, on)
			else:
				_bleed(layer, pos, way, int(26 * bl), late, on)
			sparks(layer, pos, way, int(9 * k))

## Blood out of a wound that something was pulled from: it does not fly, it runs out and falls, drop by drop, and lies there.
static func _spill(layer: Node, pos: Vector2, n: int, late: float, on: Variant) -> void:
	var from: Vector2 = on.core_point()
	on.set_meta("bled", RoomLight.clock)
	await Elements.wait(layer, late)
	if not Elements.ok(layer) or not is_instance_valid(on):
		return
	var at: Vector2 = pos + on.core_point() - from
	var foot := Elements.feet(layer, at, Elements.who(layer, at))
	for i in n:
		Elements.drip(layer, at + Vector2(on.facing * randf_range(-6.0, 34.0), randf_range(-8.0, 26.0)), foot.y + randf_range(-2.0, 9.0), 0.45 * pow(float(i) / n, 1.4) + randf() * 0.04, Elements.BLOOD)
	if n > 6:
		Elements.spurt(layer, at + Vector2(0, 6), 74.0, Vector2(on.facing, 0.15).angle())
		for i in 3:
			Elements.plop(layer, foot + Vector2(on.facing * randf_range(0.0, 44.0), randf_range(-3, 9)), randf_range(12.0, 22.0), randf_range(0.34, 0.6), Elements.BLOOD)
		Elements.ground(layer, "blood", foot + Vector2(on.facing * 16.0, 3), 0.22, 9.0)

## A moment after the blow, from where the wound is by then.
static func _bleed(layer: Node, pos: Vector2, way: Vector2, n: int, late: float, on: Variant) -> void:
	var from: Vector2 = on.core_point() if on != null and is_instance_valid(on) else Vector2.ZERO
	if on != null and is_instance_valid(on):
		on.set_meta("bled", RoomLight.clock)
	await Elements.wait(layer, late)
	if Elements.ok(layer):
		gore(layer, pos + ((on.core_point() - from) if on != null and is_instance_valid(on) else Vector2.ZERO), way, n)

## What a figure's power does from the moment it begins (the Siren's song goes out from her mouth before it reaches anyone).
static func cast(layer: Node, v, st: Dictionary, till: float) -> void:
	if String(st.get("cast", "")) != "song" or v.mp == null or String(v.mp.act.get("name", "")) != "song":
		return
	var at := func() -> Vector2: return v.position + v.sprite.position + v.bone.bone_point("jaw")
	await layer.get_tree().create_timer(till * 0.82).timeout
	# a cold breath that comes out thin, thickens, sinks and rolls along the floor to them: sea fog, grey, lit by the room and not by itself
	for i in 11:
		if not is_instance_valid(v) or not is_instance_valid(layer):
			return
		var p: Vector2 = at.call()
		var u := i / 10.0
		var fall := randf_range(-10.0, 90.0) * (0.4 + u)
		Elements.smoke(layer, p + Vector2(v.facing * randf_range(10.0, 34.0), randf_range(-8, 10)), randf_range(70.0, 130.0) + 90.0 * u, randf_range(1.2, 1.7),
			Color(0.70, 0.77, 0.79, randf_range(0.42, 0.62)), {"rise": Vector2(v.facing * randf_range(420.0, 760.0), fall), "from": 2.0 + 5.0 * randf(), "thick": 0.7})
		if i % 3 == 0:
			Elements.plop(layer, p + Vector2(v.facing * randf_range(40.0, 90.0), 14), randf_range(22.0, 36.0), 0.0)
		await layer.get_tree().create_timer(0.06).timeout

const BREATH := Color(0.74, 0.71, 0.60, 0.50)      # what the Alchemist burns: pale, a little yellow

## How many seconds before the blow lands something has to leave (-1: nothing crosses the room). A ward for himself crosses nothing.
static func sends(st: Dictionary, fx: String, v, targets: Array, friends: bool) -> float:
	if fx.begins_with("hex") and not friends:
		return float(st.get("sends_hex", -1.0))
	if fx in ["ward", "heal"] and friends and targets.any(func(tv): return tv != v):
		return float(st.get("sends_ward", -1.0))
	return -1.0

## It crosses the room, to each of them; awaitable, and ends as it arrives.
static func send(layer: Node, v, targets: Array, st: Dictionary, friends: bool) -> void:
	var from: Vector2 = v.position + v.hand_point()
	var last := 0.0
	for tv in targets:
		if tv == v:
			continue
		var at: Vector2 = tv.position + tv.body_point()
		if friends:      # to his side, never into his back
			var g := PowerFx.girth(tv)
			var beside: Vector2 = tv.position + tv.floor_point() + Vector2(signf(v.position.x + v.body_point().x - at.x) * g.x, -g.y * 0.8)
			match String(st.guard):
				"sand": Vfx.sand(layer, from, beside, 0.28)
				"light": Vfx.light(layer, from, tv.position + tv.floor_point() + Vector2(0, -g.y * 1.30), 0.28)
			last = 0.30
			continue
		match String(st.bane):
			"pin":
				PowerFx.tie(layer, v, tv, 1)
				last = 0.15
			"omen":
				Vfx.sand(layer, from, tv.crown_point() + Vector2(0, -62), 0.26)
				last = 0.26
			"writ":
				PowerFx.writ(layer, from, tv, 0.34)
				last = 0.34
			"waft":
				PowerFx.waft(layer, from, tv.crown_point() + Vector2(0, 26), Color(0.42, 0.46, 0.17, 0.60), 0.46)
				last = 0.42
			"halt":
				Vfx.light(layer, from, at + Vector2(0, -30), 0.26, true)
				last = 0.28
	if last > 0.0:
		await Elements.wait(layer, last)

## One of several pricks (the pin put in the doll three times). True when this hero's power shows itself so.
static func prick(layer: Node, v, tv, st: Dictionary, first: bool) -> bool:
	if String(st.get("bane", "")) != "pin" or not is_instance_valid(tv):
		return false
	if first:
		PowerFx.tie(layer, v, tv, 3)
	else:
		var p: Vector2 = tv.core_point() + Vector2(tv.facing * randf_range(0.0, 14.0), randf_range(-26.0, 30.0))
		for k in 3:
			Elements.drip(layer, p + Vector2(tv.facing * randf_range(2.0, 20.0), 0), tv.position.y + tv.floor_point().y + randf_range(-2.0, 7.0), 0.05 * k, Elements.BLOOD)
	return true

## A hero raises a guard.
static func guard(layer: Node, v, tv, st: Dictionary, col: Color) -> bool:
	var at: Vector2 = tv.position + tv.body_point()
	var feet: Vector2 = tv.position + tv.floor_point()
	var f: float = tv.facing
	match String(st.guard):
		"door":
			# the door comes down like a gate: the floor jumps, and an iron-strapped wall of light stands before whoever it covers
			dust(layer, feet + Vector2(70 * f, 0), 420.0, Color("9a8464"))
			mark(layer, 6, feet + Vector2(76 * f, 0), Vector2(380, 380), 0.0, 1.2, Color("d9ccb4"), INK, {"flat": 0.28, "under": true})
			ElemFx.shards(layer, feet + Vector2(76 * f, -4), Color("8a7a64"), 14, {"dir": -PI / 2, "spread": 0.95, "vmin": 150.0, "vmax": 480.0, "smin": 3.0, "smax": 9.0})
			ElemFx.shards(layer, at + Vector2(80 * f, 10), Color("6b4527"), 7, {"dir": -PI / 2 + 0.5 * f, "spread": 0.8, "vmin": 90.0, "vmax": 260.0, "smin": 3.0, "smax": 6.0})
			sparks(layer, feet + Vector2(80 * f, -6), Vector2(f, -0.7), 14)
			Vfx.glow(layer, at, Color("ffdf9e"), 0.8, 320.0, 0.35)
		"shell":
			# the shell closes: barnacles crust over whoever it guards and the stones take the weight
			dust(layer, feet, 380.0, Color("8a9a94"))
			ElemFx.crystals(layer, at + Vector2(30 * f, 10), Color("b9c4bb"), 16, Vector2(62, 96), 7.0, 17.0, 0.5)
			mark(layer, 6, at, Vector2(260, 330), randf() * TAU, 1.1, Color("eaf6ee"), Color("6fa79c"), {"ink": Color("c9dcd2")})
		"steel":
			# a blade's guard is a moment: two crossed strokes and a rain of sparks
			mark(layer, 0, at + Vector2(66 * f, -34), Vector2(260, 84), -1.05 * f, 0.36, Color.WHITE, Color("aeb8c4"), {"bend": 0.35})
			mark(layer, 0, at + Vector2(66 * f, -34), Vector2(230, 70), 0.85 * f, 0.34, Color.WHITE, st.body, {"bend": -0.3, "wait": 0.07})
			sparks(layer, at + Vector2(70 * f, -36), Vector2(f, -0.5), 22, Color("ffe2a8"), 1.0)
			Vfx.glow(layer, at + Vector2(60 * f, -30), Color.WHITE, 0.9, 260.0, 0.16)
		"circle":
			var e: String = v.held_course() if v.course != null else "frost"
			if tv != v:      # it came to him from a friend: it closes about him, it does not stand up before his face
				Elements.embrace(layer, Elements.behind(tv), feet, e, clampf(tv.sprite_size.x * 0.30, 62.0, 96.0), clampf(tv.sprite_size.y * 0.62, 130.0, 230.0), signf(v.position.x + v.body_point().x - at.x))
			else:
				Elements.wall(layer, feet, f, e, clampf(tv.sprite_size.y * 0.62, 150.0, 260.0))
		"haft":
			# the butt goes into the floor and the ash takes the blow: grit, a split of wood, iron that rings
			dust(layer, feet + Vector2(24 * f, 0), 330.0, Color("9a8464"))
			ElemFx.shards(layer, feet + Vector2(26 * f, -4), Color("6b5a47"), 9, {"dir": -PI / 2 + 0.2 * f, "spread": 0.9, "vmin": 130.0, "vmax": 360.0, "smin": 3.0, "smax": 7.0})
			sparks(layer, feet + Vector2(26 * f, -4), Vector2(f * 0.6, -0.8), 12, Color("ffc878"), 0.8)
			tv.touched("glint", at)
		"yarn":
			PowerFx.yarn_round(layer, Elements.behind(tv), feet, PowerFx.girth(tv), signf(v.position.x - tv.position.x) if tv != v else -f)
		"sand":
			PowerFx.sand_round(layer, Elements.behind(tv), feet, PowerFx.girth(tv), 420, signf(v.position.x - tv.position.x) if tv != v else -f)
		"pavise":
			# the board's spike goes into the floor before them: a thud, stone chips, old nails that jump
			dust(layer, feet + Vector2(58 * f, 2), 360.0, Color("8f8068"))
			ElemFx.shards(layer, feet + Vector2(60 * f, -4), Color("6b4527"), 8, {"dir": -PI / 2 + 0.3 * f, "spread": 0.8, "vmin": 110.0, "vmax": 300.0, "smin": 3.0, "smax": 8.0})
			ElemFx.shards(layer, feet + Vector2(60 * f, -4), Color("7d7466"), 8, {"dir": -PI / 2, "spread": 1.0, "vmin": 140.0, "vmax": 380.0, "smin": 2.5, "smax": 6.0})
			tv.touched("glint", at)
		"fumes":
			PowerFx.fumes_round(layer, Elements.behind(tv), feet, PowerFx.girth(tv), BREATH)
			Elements.plop(layer, feet + Vector2(30 * f, 4), 46.0, 0.0, Elements.VENOM)
		"light":
			PowerFx.mantle(layer, Elements.behind(tv), feet, PowerFx.girth(tv))
			Vfx.glow(layer, feet + Vector2(0, -PowerFx.girth(tv).y * 1.3), Color(1.0, 0.86, 0.55), 1.0, 420.0, 1.0)
			tv.touched("mend", feet + Vector2(0, -PowerFx.girth(tv).y * 1.1), 0.9)
		_:
			return false
	return true

## A hero gathers himself or lifts the company.
static func boon(layer: Node, v, tv, st: Dictionary, col: Color) -> bool:
	var at: Vector2 = tv.position + tv.body_point()
	var feet: Vector2 = tv.position + tv.floor_point()
	match String(st.boon):
		"oath":
			# struck iron: the floor answers, and heat stands off him
			dust(layer, feet, 340.0, Color("9a8464"))
			mark(layer, 4, feet + Vector2(0, -160), Vector2(280, 340), 0.0, 0.95, Color("fff0cc"), Color("d8882c"), {"under": true})
			ElemFx.spray(layer, feet, [Color("ffe2a0"), Color("e08a2c"), Color("5a1c08", 0.0)], {"n": 26, "life": 0.95, "box": Vector2(66, 8), "dir": Vector2(0, -1), "spread": 12.0,
				"vmin": 90.0, "vmax": 300.0, "size": 0.12, "add": true, "explode": 0.35})
		"flourish":
			for i in 3:
				mark(layer, 0, at + Vector2(0, -20 + 22 * i), Vector2(250, 66), -0.5 + 0.45 * i, 0.36, Color("fff4ec"), st.body, {"bend": 0.55 if i % 2 == 0 else -0.55, "wait": 0.06 * i, "a": 0.9})
			sparks(layer, at + Vector2(40, -50), Vector2(0.4, -1), 10, Color("ffd9d0"), 0.6)
		"circle":
			# what he holds goes round whoever he lifts, close to the floor, and up
			var e: String = tv.held_course() if tv.course != null else "fire"
			if tv != v and v.course != null:
				Elements.embrace(layer, Elements.behind(tv), feet, v.held_course(), clampf(tv.sprite_size.x * 0.30, 62.0, 96.0), clampf(tv.sprite_size.y * 0.62, 130.0, 230.0), signf(v.position.x + v.body_point().x - at.x))
				return true
			Vfx.glow(layer, at, col, 0.9, 340.0, 0.6)
			for i in 5:
				var a := TAU * i / 5.0
				var q := feet + Vector2(cos(a) * 84.0, sin(a) * 15.0)
				match e:
					"fire": Elements.flame(layer, q, 74.0, 0.8, {"delay": 0.05 * i, "torn": false})
					"frost": Elements.spikes(layer, q, 58.0, 3, {"delay": 0.05 * i, "hold": 0.4})
					"lightning": Elements.stroke(layer, q, feet + Vector2(cos(a + 1.25) * 84.0, sin(a + 1.25) * 15.0 - 20.0 * i), {"w": 1.8, "jag": 0.14, "forks": 2, "last": 0.14, "delay": 0.06 * i})
					"water", "toxin": Elements.plop(layer, q, 62.0, 0.05 * i, Elements.CLEAR if e == "water" else Elements.VENOM)
			if e == "void":
				Elements.drawn_in(layer, at, 170.0, 34, 0.6)
			Elements.ground(layer, e, feet, 0.55, 1.6)
		"whet":
			# a stone along the edge, twice; or his hand on a friend's arm: then only the iron answers
			if tv == v and v.bone != null and v.bone.bones().has("bill"):
				PowerFx.whet(layer, func() -> Vector2: return v.position + v.sprite.position + v.mp.point_now(v.bone, ["bill", v.mp._far_point(v.bone, "bill").lerp(Vector2(v.bone.bones().bill.pivot[0], v.bone.bones().bill.pivot[1]), 0.16)]) + Vector2(13.0 * v.facing, 0) if is_instance_valid(v) else Vector2.ZERO, Vector2(0.45 * v.facing, 0.85), feet.y + 6.0)      # on the edge, and off it the way the stone goes
			else:
				dust(layer, feet, 240.0, Color("9a8464"))
			tv.touched("glint", at)
		"candles":
			# the three candles on her back flare and smoke
			var back := at
			for i in 3:
				var w: Vector2 = [Vector2(148, 221), Vector2(157, 202), Vector2(169.5, 223)][i]      # the wicks, in her drawing
				var q: Vector2 = v.position + v.sprite.position + v.bone._root() * (v.bone.bone_xform("torso", {}) * w) if v.bone != null and v.bone.bones().has("torso") else at
				back = q
				Elements.flame(layer, q + Vector2(0, 3), [34.0, 46.0, 36.0][i], 0.9, {"delay": 0.05 * i, "torn": false, "smoke": 0.1, "wind": Vector2(-0.10 * v.facing, 0), "turn": 0.0})
				Elements.smoke(layer, q + Vector2(0, -26), 62.0, 1.4, Color(0.15, 0.13, 0.14, 0.60), {"delay": 0.20 + 0.07 * i, "rise": Vector2(-12.0 * v.facing, -52), "from": 2.0, "thick": 0.7})
			Vfx.glow(layer, back, Color(1.0, 0.62, 0.28), 1.5, 380.0, 0.8)
			if tv != v:
				tv.touched("mend", at, 0.7)
		"hour":
			PowerFx.sand_round(layer, Elements.behind(tv), feet, PowerFx.girth(tv), 300, -1.0, true)
		"windlass":
			# the crank goes round: iron on iron, three teeth
			PowerFx.whet(layer, func() -> Vector2: return v.position + v.hand_point() if is_instance_valid(v) else Vector2.ZERO, Vector2(0.3 * v.facing, -0.9), feet.y + 6.0, 1, 12)
			tv.touched("glint", at)
		"draught":
			var q: Vector2 = tv.crown_point() + Vector2(20.0 * tv.facing, 42.0)
			for i in 4:
				Elements.smoke(layer, q + Vector2(randf_range(-5, 5), 0), randf_range(70.0, 110.0), randf_range(1.1, 1.6), Color(0.80, 0.80, 0.66, 0.42), {"delay": 0.07 * i, "rise": Vector2(tv.facing * randf_range(26.0, 54.0), -randf_range(20.0, 46.0)), "from": 2.0, "thick": 0.8})
			tv.touched("mend", q, 0.9)
		"filled":
			# the light comes back to the hands it was given from
			for i in 4:
				var a := TAU * (i + 0.5) / 4.0 + randf() * 0.5
				Vfx.LightThreads.send(layer, at + Vector2(cos(a) * 170.0, sin(a) * 60.0 - 40.0), v.position + v.hand_point(), 0.30 + 0.04 * i)
			Vfx.glow(layer, v.position + v.hand_point(), Color(1.0, 0.86, 0.55), 1.1, 340.0, 0.9)
			tv.touched("mend", v.position + v.hand_point(), 0.9)
		_:
			return false
	return true

## A hero marks a foe without wounding it.
static func bane(layer: Node, tv, st: Dictionary, col: Color, way: float) -> bool:
	var at: Vector2 = tv.position + tv.body_point()
	match String(st.bane):
		"challenge":
			# the beat of iron on iron goes over the foes as a wave
			for i in 2:
				mark(layer, 2, at, Vector2(300 + 90 * i, 300 + 90 * i), 0.0, 0.5, Color("ffdf9e"), Color("b87a34"), {"wait": 0.1 * i, "ink": Color("4a2a10"), "a": 0.8})
		"song":
			Elements.smoke(layer, at + Vector2(0, -78), 120.0, 1.3, Color(0.13, 0.17, 0.21, 0.6), {"rise": Vector2(0, -8), "from": 5.0})      # it closes round their heads
		"scorn":
			mark(layer, 0, at + Vector2(0, -34), Vector2(210, 52), -0.75 * way, 0.34, Color.WHITE, st.body, {"bend": 0.1})
			mark(layer, 0, at + Vector2(0, -34), Vector2(210, 52), 0.75 * way, 0.34, Color.WHITE, st.body, {"bend": -0.1, "wait": 0.08})
			gore(layer, at + Vector2(0, -34), Vector2(way, -0.4), 7)
		"circle":
			Vfx.glow(layer, at, col, 0.9, 300.0, 0.5)      # (what he threw has reached them: main.gd _send)
		"pin", "writ":
			pass      # it is there already (send)
		"omen":
			PowerFx.sand_on(layer, tv, tv.crown_point().y)
		"waft":
			for i in 3:
				Elements.smoke(layer, tv.crown_point() + Vector2(randf_range(-20, 20), 30 + randf_range(-10, 10)), randf_range(120.0, 170.0), randf_range(1.2, 1.7), Color(0.42, 0.46, 0.17, 0.55), {"delay": 0.05 * i, "rise": Vector2(randf_range(-10, 10), -8), "from": 5.0})
			tv.touched("toxin", tv.crown_point() + Vector2(0, 30), 0.5)
		"halt":
			Vfx.glow(layer, at, Color(1.0, 0.92, 0.72), 1.8, 420.0, 0.5)
			tv.touched("glint", at)
		_:
			return false
	return true

## The view leans into a heavy blow and lets go of it: a short push toward where it landed.
static func punch(node: Control, at: Vector2, much := 0.035, dur := 0.32) -> void:
	if UiStyle.reduced_motion() or not is_instance_valid(node) or node.has_meta("punched"):
		return
	node.set_meta("punched", true)
	var p0 := node.position
	var s0 := node.scale
	var set_ := func(k: float) -> void:
		var s := s0 * (1.0 + much * k)
		node.scale = s
		node.position = p0 - at * (s - s0)
	var tw := node.create_tween()
	tw.tween_method(set_, 0.0, 1.0, dur * 0.16).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_CUBIC)
	tw.tween_method(set_, 1.0, 0.0, dur * 0.84).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_CUBIC)
	tw.tween_callback(func() -> void:
		node.position = p0
		node.scale = s0
		node.remove_meta("punched"))
