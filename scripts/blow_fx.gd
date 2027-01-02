class_name BlowFx
extends RefCounted
## What a blow does where it lands, and what a hero's own power looks like (2026-12-30). Before, every weapon landed as the same three strokes
## and 468 of the 945 cards as the same plain rings. Here the mark follows the weapon (a cut opens along the blade's real path, a point bursts
## out of the far side, a weight throws dust off the floor) and each calling has a hand of its own (STYLE). Drawn by shaders/ink_blow.gdshader;
## smoke, sparks and embers by ElemFx's kit. Everything frees itself.

const SH := preload("res://shaders/ink_blow.gdshader")
const PowerFx := preload("res://scripts/power_fx.gd")
const SteelFx := preload("res://scripts/steel_fx.gd")
const LightThreads := preload("res://scripts/light_threads.gd")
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
	if v != null and v.mp != null and not v.mp.act.is_empty():
		st = st.duplicate()
		st.act = String(v.mp.act.get("name", ""))
		st.tip = tip_of(v)
		if String((v.mp.act.clip.get("strike", {}) as Dictionary).get("bone", "")) == "door":
			st.wood = true      # planks, not iron
	if v != null and v.mp != null and v.mp.bites_for() > 0.0:      # the edge stops in them and stays: see land()
		st = st.duplicate()
		st.bites = v.mp.bites_for()
	return st

## The far end of what he strikes with, as it is now.
static func tip_of(v) -> Vector2:
	if v == null or v.mp == null or v.bone == null:
		return Vector2.INF
	var e: Array = v.mp.edge(v.bone, "")
	if e.size() < 3 or String(e[0]) == "" or not v.bone.bones().has(e[0]):
		return Vector2.INF
	return v.position + v.sprite.position + v.mp.point_now(v.bone, [e[0], e[2]])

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
	for i in (1 if n < 12 else 2):      # a sheet of it that tears, no two alike ...
		Elements.spurt(layer, pos + Vector2(0, 5 * i), (70.0 + n * 2.1) * (1.0 - 0.34 * i), way.angle() + randf_range(-0.25, 0.15) - 0.42 * i, randf_range(0.46, 0.60), Elements.BLOOD, 0.03 * i, randf_range(0.0, 2.0))
	Elements.fling(layer, pos, int(n * 2.6) + 6, (way.normalized() + Vector2(0, -0.35)).normalized(), 330.0 + 6.0 * n, foot.y, Elements.BLOOD, 0.62)      # ... and fine drops, far ahead of it, that lie where they fall
	for i in maxi(2, int(n / 7.0)):
		Elements.drip(layer, pos + Vector2(randf_range(-12, 12), randf_range(0, 20)), foot.y + randf_range(-2, 7), randf_range(0.3, 1.1), Elements.BLOOD)
	if n >= 6:
		_lies(layer, foot + Vector2(side * 62, 3), 0.15 + n * 0.005)

## The stain comes when the blood does, and where.
static func _lies(layer: Node, at: Vector2, r: float) -> void:
	await Elements.wait(layer, 0.34)
	if Elements.ok(layer):
		for i in 4:
			Elements.plop(layer, at + Vector2(randf_range(-46, 46), randf_range(-6, 8)), randf_range(12.0, 30.0), 0.05 * i, Elements.BLOOD)
		Elements.ground(layer, "blood", at, r, 9.0)      # it lies there a good while after the blow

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
	var act_ := String(st.get("act", ""))
	if st.get("guard", "") == "steel" and act_ == "sweep_cut":      # a fine red spray that goes with the blade and hangs
		for i in 3:
			Elements.smoke(layer, pos + way * (26.0 * i), 130.0 - 16.0 * i, 0.95 + 0.15 * i, Color(0.33, 0.030, 0.022, 0.46), {"rise": way * (90.0 - 20.0 * i) + Vector2(0, -14), "from": 2.0, "thick": 0.7, "delay": 0.03 + 0.03 * i})
		Elements.fling(layer, pos, 26, (way + Vector2(0, -0.3)).normalized(), 420.0, feet.y, Elements.BLOOD, 0.34)
	elif st.get("guard", "") == "steel" and act_ == "dagger_stab" and not wounds:
		_spill(layer, pos, 12, 0.10, on)
	if not wounds:   # taken on a shield or a shell: iron on iron, no blood
		if st.get("tip", Vector2.INF) != Vector2.INF and pos.distance_to(st.tip) < 190.0:      # where the head of it is in this very picture
			pos = st.tip
		var board: bool = on != null and is_instance_valid(on) and on.bone != null and (on.bone.bones().has("door") or on.bone.bones().has("shield"))
		sparks(layer, pos, -way + Vector2(0, -0.5), int((18 if board else 12) * k), Color("ffd48a"), 1.05)
		if board:      # a board with what has grown on it: splinters, crumbs of shell, and a dust of both
			ElemFx.shards(layer, pos, Color("6b4527"), int(7 * k), {"dir": (-way).angle() - 0.5 * signf(-way.x), "spread": 0.9, "vmin": 70.0, "vmax": 300.0, "smin": 2.0, "smax": 6.5, "floor": feet.y + 6.0})
			ElemFx.shards(layer, pos, Color("a9b0a4"), int(6 * k), {"dir": -PI / 2, "spread": 1.3, "vmin": 50.0, "vmax": 230.0, "smin": 1.5, "smax": 4.0, "floor": feet.y + 6.0})
			Elements.smoke(layer, pos, 74.0 * k, 0.55, Color(0.62, 0.60, 0.54, 0.40), {"rise": -way * 34.0 + Vector2(0, -8), "from": 2.0, "thick": 0.7})
			SteelFx.on(layer).scar(on, pos - on.core_point() - way.rotated(0.9) * 15.0, pos - on.core_point() + way.rotated(0.9) * 15.0, 0.02, 2.2)
		if kind == "crush":
			dust(layer, feet, 380.0 * k)
			Elements.smoke(layer, pos + way * 10.0, 120.0, 0.7, Color(0.60, 0.56, 0.50, 0.42), {"rise": -way * 40.0 + Vector2(0, -20), "from": 3.0, "thick": 0.8})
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
			_bleed(layer, pos + way * 26.0, way, int(30 * bl), late, on)
		"crush":
			_bleed(layer, pos + way * 8.0, way, int(20 * bl), late, on)
			dust(layer, feet, 420.0 * k)
			if not st.get("wood", false):
				sparks(layer, pos, way + Vector2(0, -0.9), int(14 * k), Color("ffc06a"), 1.0)
			else:      # wood on a man: dust out of his clothes
				Elements.smoke(layer, pos, 170.0 * k, 0.8, Color(0.60, 0.56, 0.49, 0.5), {"rise": way * 60.0, "from": 2.0, "thick": 0.9})
			if big and not st.get("wood", false):
				ElemFx.shards(layer, feet, Color(0.46, 0.44, 0.40), int(7 * k), {"dir": -PI / 2, "spread": 1.0, "vmin": 90.0, "vmax": 300.0, "smin": 2.5, "smax": 6.0, "from": 46.0})
			mark(layer, 6, feet, Vector2(420, 420) * k, 0.0, 1.3, Color("d9ccb4"), INK, {"flat": 0.3, "under": true})
		_:
			var a := way.angle()
			var stays := float(st.get("bites", 0.0))
			var goes_on := stays <= 0.0
			if goes_on and act_ == "":      # nobody's weapon left a stroke of its own (BlowTrail): one clean arc through the wound
				SteelFx.on(layer).arc(pos - way.orthogonal() * 120.0, 120.0, way.orthogonal().angle() - 0.9, way.orthogonal().angle() + 0.9, 0.12, {"wide": 22.0 * k})
			# a stroke that goes on takes the blood with it; out of a blade that has stopped in them it comes up round the edge, back toward whoever holds it (2026-12-31)
			# (a little at first; the rest when it is pulled out)
			if stays > 0.0 and on != null and is_instance_valid(on):
				_spill(layer, pos, 3, late, on)
				_spill(layer, pos, int(15 * bl), stays + 0.05, on)
			else:
				_bleed(layer, pos, way, int(26 * bl), late, on)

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

## A rapier's guard is made of the rapier: the point goes once round before him, a light runs up the blade, and there it stays. `slow`: drawn, not struck.
static func _steel_guard(layer: Node, v, tv, feet: Vector2, f: float, act: String) -> void:
	var n := SteelFx.on(layer)
	var hand := func() -> Vector2: return v.position + v.hand_point() if is_instance_valid(v) else feet + Vector2(0, -150)
	var tip := tip_of(v)
	var h0: Vector2 = hand.call()
	var r := clampf(h0.distance_to(tip), 70.0, 190.0) if tip != Vector2.INF else 120.0
	var a := (tip - h0).angle() if tip != Vector2.INF else (-0.6 if f > 0.0 else PI + 0.6)
	if act == "en_garde":      # the line he draws before his feet, and the point that settles on it
		n.arc(feet + Vector2(20 * f, 2), 96.0, PI * 0.5 - 1.7 * f, PI * 0.5 + 1.5 * f, 0.42, {"flat": 0.24, "wide": 9.0, "a": 0.55, "tail": 2.2})
		n.arc(hand, r, a - 0.95 * f, a, 0.24, {"late": 0.06, "wide": 38.0, "a": 0.95, "tail": 1.4})
		step(layer, feet + Vector2(44 * f, 0), 130.0)
	else:      # a beat: round, and back against whatever came
		n.arc(hand, r, a - 1.9 * f, a + 0.25 * f, 0.15, {"wide": 44.0, "a": 1.0, "tail": 1.6})
		n.arc(hand, r * 0.94, a + 0.25 * f, a - 1.1 * f, 0.16, {"late": 0.15, "wide": 34.0, "a": 0.85, "tail": 1.3})
		Vfx.glow(layer, h0 + Vector2(f * 40.0, -40.0), Color(0.95, 0.97, 1.0), 0.8, 300.0, 0.16)
	for i in 7:      # the light runs up the blade, guard to point
		await Elements.wait(layer, 0.018)
		if not Elements.ok(layer) or not is_instance_valid(v):
			return
		var t1 := tip_of(v)
		if t1 == Vector2.INF:
			return
		var p: Vector2 = (hand.call() as Vector2).lerp(t1, 0.25 + 0.12 * i)
		sparks(layer, p, (t1 - p).orthogonal() * f, 1 if act == "en_garde" else 3, Color("ffe2a8"), 0.5)
		if i == 4:
			Vfx.glow(layer, p, Color(0.95, 0.97, 1.0), 0.7, 220.0, 0.14)
	if tv != v:
		SteelFx.on(layer).arc(tv.position + tv.body_point() + Vector2(10 * f, 0), 96.0, -1.3 if f > 0.0 else PI + 1.3, 1.2 if f > 0.0 else PI - 1.2, 0.20, {"wide": 15.0, "a": 0.6})

## He is not where they strike: what was meant for him goes by behind him, and his heels scrape.
static func _slips(layer: Node, v, tv, feet: Vector2) -> void:
	var f: float = tv.facing
	var at: Vector2 = tv.position + tv.body_point()
	var n := SteelFx.on(Elements.behind(tv))
	for i in 3:
		n.arc(at + Vector2(f * (146.0 - 20.0 * i), -120.0 + 70.0 * i), 230.0, (PI - 0.75) if f > 0.0 else 0.75, (PI + 0.65) if f > 0.0 else -0.65, 0.15, {"late": 0.07 * i, "wide": 26.0, "a": 0.70, "tilt": -0.35 * f + 0.45 * f * i, "tail": 0.9})
	for i in 3:
		Elements.smoke(layer, feet + Vector2(-f * (14.0 + 30.0 * i), 3), 96.0 + 18.0 * i, 0.75, Color(0.60, 0.57, 0.50, 0.38), {"rise": Vector2(-f * 44.0, -5), "flat": 0.36, "thick": 0.75, "from": 2.0, "delay": 0.05 * i})

## The point says who is next: one cut in the air leaves his blade, crosses the hall and is found on them as two thin scratches. Nobody bleeds of a word.
## Where he takes from what they have bled already (salute), it is drawn off them and over to the one it mends.
static func _scorn(layer: Node, v, tv, act: String) -> void:
	var at: Vector2 = tv.position + tv.body_point() + Vector2(0, -26)
	var n := SteelFx.on(layer)
	if act == "salute" and v != null and is_instance_valid(v):
		var to: UiUnit = null
		var low := 2.0
		for u in layer.get_tree().get_nodes_in_group("fighters"):
			if u is UiUnit and u.side == v.side and u.hp > 0 and float(u.hp) / maxf(1.0, float(u.max_hp)) < low:
				low = float(u.hp) / maxf(1.0, float(u.max_hp))
				to = u
		if to != null:
			_carried(layer, tv, to)
		return
	if v != null and is_instance_valid(v):
		var h: Vector2 = v.position + v.hand_point()
		var tip := tip_of(v)
		var r := clampf(h.distance_to(tip), 70.0, 190.0) if tip != Vector2.INF else 120.0
		var f: float = v.facing
		n.arc(h, r, (-1.5 if f > 0.0 else PI + 1.5), (0.5 if f > 0.0 else PI - 0.5), 0.12, {"wide": 24.0, "a": 0.8})
		var start := h + Vector2(f * 30.0, 0)
		n.arc(start, 92.0, (-0.9 if f > 0.0 else PI + 0.9), (0.75 if f > 0.0 else PI - 0.75), 0.24, {"late": 0.07, "wide": 15.0, "a": 0.62, "fly": at - start - Vector2(f * 70.0, 0), "tail": 1.5})
		await Elements.wait(layer, 0.24)
		if not Elements.ok(layer) or not is_instance_valid(tv):
			return
	var c: Vector2 = at - tv.position - tv.body_point() + (tv.position + tv.body_point() - tv.core_point())
	n = SteelFx.on(layer)
	n.scar(tv, c + Vector2(-42, -44), c + Vector2(40, 46), 0.0, 1.8)
	n.scar(tv, c + Vector2(43, -40), c + Vector2(-38, 44), 0.08, 1.8)
	Elements.smoke(layer, at, 62.0, 0.5, Color(0.66, 0.63, 0.56, 0.34), {"rise": Vector2(0, -6), "from": 2.0, "thick": 0.6})

## Drops lifted off one and carried over to another, in a loose string; where they arrive he mends.
static func _carried(layer: Node, from: Variant, to: Variant) -> void:
	var n := preload("res://scripts/carried_fx.gd").new()
	n.from = from
	n.to = to
	n.material = RoomLight.material(SteelFx.LIT)
	n.z_index = 3
	layer.add_child(n)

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
				"light": LightThreads.send(layer, from, tv.position + tv.floor_point() + Vector2(0, -g.y * 1.34), 0.28, false, false, true)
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
				if String(st.get("elem", "")) in Data.ELEMENTS:      # he wills a course on them: that is what crosses (light first, and then a black hole over it, was two cards at once)
					SpellFx.fly(layer, from, at, st.elem, false, 0.8)
					last = clampf(from.distance_to(at) / 1700.0, 0.28, 0.46)
				else:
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
	if String(st.guard) != "":
		tv.set_meta("braced", RoomLight.clock)      # (his block is shown by this; when the number comes up it is not shown a second time)
	var at: Vector2 = tv.position + tv.body_point()
	var feet: Vector2 = tv.position + tv.floor_point()
	var f: float = tv.facing
	match String(st.guard):
		"door":
			if tv != v:      # he cannot stand before everyone: he drives the door into the floor where he is, it runs there under the stones, and they stand up before her
				var own_feet: Vector2 = v.position + v.floor_point() + Vector2(60.0 * v.facing, 0)
				dust(layer, own_feet, 380.0, Color("9a8464"))
				ElemFx.shards(layer, own_feet, Color(0.46, 0.45, 0.41), 6, {"dir": -PI / 2, "spread": 1.1, "vmin": 80.0, "vmax": 240.0, "smin": 2.5, "smax": 5.5, "from": 30.0, "floor": own_feet.y + 6.0})
				PowerFx.slabs(layer, own_feet, feet, f, clampf(tv.sprite_size.y * 0.52, 110.0, 190.0))
				return true
			# the door comes down like a gate: the floor jumps under it
			dust(layer, feet + Vector2(70 * f, 0), 420.0, Color("9a8464"))
			mark(layer, 6, feet + Vector2(76 * f, 0), Vector2(380, 380), 0.0, 1.2, Color("d9ccb4"), INK, {"flat": 0.28, "under": true})
			ElemFx.shards(layer, feet + Vector2(76 * f, 2), Color(0.46, 0.45, 0.41), 8, {"dir": -PI / 2, "spread": 1.25, "vmin": 80.0, "vmax": 260.0, "smin": 2.5, "smax": 6.0, "from": 34.0, "floor": feet.y + 6.0})
			for s in [-1.0, 1.0]:      # the stones give their dust from under its whole foot
				Elements.smoke(layer, feet + Vector2(76 * f + s * 34.0, 2), 210.0, 1.2, Color(0.62, 0.58, 0.50, 0.55), {"rise": Vector2(s * 120.0, -10), "flat": 0.45, "thick": 0.9, "from": 2.0})
			Vfx.glow(layer, at, Color("ffdf9e"), 0.8, 320.0, 0.35)
		"shell":
			# the shell closes: barnacles crust over whoever it guards and the stones take the weight
			dust(layer, feet, 380.0, Color("8a9a94"))
			ElemFx.crystals(layer, at + Vector2(30 * f, 10), Color("b9c4bb"), 16, Vector2(62, 96), 7.0, 17.0, 0.5)
			mark(layer, 6, at, Vector2(260, 330), randf() * TAU, 1.1, Color("eaf6ee"), Color("6fa79c"), {"ink": Color("c9dcd2")})
		"steel":
			_steel_guard(layer, v, tv, feet, f, String(st.get("act", "")))
		"circle":
			var e: String = v.held_course() if v.course != null else "frost"
			var wide := clampf(tv.sprite_size.x * 0.30, 62.0, 96.0)
			var tall := clampf(tv.sprite_size.y * 0.62, 130.0, 230.0)
			if tv != v:      # it came to him from a friend: it closes about him, it does not stand up before his face
				Elements.embrace(layer, Elements.behind(tv), feet, e, wide, tall, signf(v.position.x + v.body_point().x - at.x))
			else:
				if v.course != null:
					v.course.spent = 0.5
				Elements.wall(layer, feet, f, e, clampf(tv.sprite_size.y * 0.62, 150.0, 260.0), SpellFx.held_at(v))
		"haft":
			# the butt goes into the floor and the ash takes the blow: grit, a split of wood, iron that rings
			if String(st.get("act", "")) == "dodge":      # he only steps in beside them: boots on stone
				step(layer, feet, 190.0)
				return true
			var down := feet + Vector2(26 * f, -4)
			if tv == v:
				var g: Vector2 = v.position + v.hand_point()
				var t_ := tip_of(v)
				if t_ != Vector2.INF and g.y - t_.y > 20.0:      # down the shaft from its head through his hand to the floor
					var d := (g - t_).normalized()
					down = Vector2(clampf(g.x + d.x * (feet.y - g.y) / maxf(d.y, 0.2), feet.x - 170.0, feet.x + 170.0), feet.y - 2.0)
			dust(layer, down + Vector2(0, 3), 300.0, Color("9a8464"))
			ElemFx.shards(layer, down, Color(0.46, 0.45, 0.41), 9, {"dir": -PI / 2 + 0.2 * f, "spread": 0.9, "vmin": 100.0, "vmax": 320.0, "smin": 2.0, "smax": 6.0, "floor": feet.y + 6.0})
			sparks(layer, down, Vector2(f * 0.6, -0.8), 8, Color("ffc878"), 0.8)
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
			if tv != v and String(st.get("act", "")).begins_with("give_back"):      # and what was lent comes back: out of the friend's breast to the giver's hands
				_comes_back(layer, v, tv)
		_:
			return false
	return true

## A hero gathers himself or lifts the company.
## Iron beaten on iron, three strokes: each throws its sparks where the head of it is at that moment, rings through the floor, and the heat of it lights him from there.
static func _struck_iron(layer: Node, v, tv, feet: Vector2) -> void:
	for i in 3:
		if not Elements.ok(layer) or not is_instance_valid(v):
			return
		var at := tip_of(v)
		if at == Vector2.INF:
			at = v.position + v.hand_point()
		Elements.light(layer, at, "fire", 2.6 - 0.4 * i, 420.0, 0.16, true)
		Elements.sparks(layer, at, 26 - 4 * i, feet.y + 8.0, 1.0, Vector2(0.5 * v.facing, -1), Color("ffc878"))
		Elements.embers(layer, at, 9, 0.8, Vector2(0.3 * v.facing, -1), 75.0)
		dust(layer, feet, 250.0 + 60.0 * i, Color("9a8464"))
		if i == 0:
			tv.touched("glint", at)
		await Elements.wait(layer, 0.15)

## A weapon beaten on his own shield: wood and iron, twice, and the noise of it goes along the floor to every foe; their heads come round.
static func beat(layer: Node, v, foes: Array) -> void:
	for i in 2:
		if not Elements.ok(layer) or not is_instance_valid(v):
			return
		var feet: Vector2 = v.position + v.floor_point()
		var at: Vector2 = v.position + v.body_point() + Vector2(66.0 * v.facing, -34.0 + 16.0 * i)
		ElemFx.shards(layer, at, Color(0.42, 0.28, 0.16), 4, {"dir": 0.0 if v.facing > 0.0 else PI, "spread": 1.0, "vmin": 70.0, "vmax": 210.0, "smin": 1.6, "smax": 3.6, "floor": feet.y + 6.0})
		sparks(layer, at, Vector2(v.facing, -0.6), 9, Color("ffc878"), 0.8)
		Elements.smoke(layer, at, 130.0, 0.7, Color(0.62, 0.56, 0.47, 0.5), {"rise": Vector2(70.0 * v.facing, -14), "from": 2.0, "thick": 0.8})
		dust(layer, feet + Vector2(50.0 * v.facing, 0), 300.0, Color("9a8464"))
		Vfx.shake(layer.get_parent(), 3.0, 0.12)
		for tv in foes:
			_rumble(layer, feet, tv)
		await Elements.wait(layer, 0.24)

static func _rumble(layer: Node, from: Vector2, tv) -> void:
	var to: Vector2 = tv.position + tv.floor_point()
	var n := clampi(int(from.distance_to(to) / 70.0), 2, 9)
	for i in range(1, n + 1):
		if not Elements.ok(layer):
			return
		step(layer, from.lerp(to, float(i) / n), 92.0 + 8.0 * i, Color("9a8f7c"))
		await Elements.wait(layer, 0.022)
	if is_instance_valid(tv):
		tv.touched("glint", tv.position + tv.body_point())
		if tv.mp != null and tv.mp.act.is_empty():
			tv.mp.play_hit(false, 0.4)

static func boon(layer: Node, v, tv, st: Dictionary, col: Color) -> bool:
	var at: Vector2 = tv.position + tv.body_point()
	var feet: Vector2 = tv.position + tv.floor_point()
	match String(st.boon):
		"oath":
			# struck iron: the floor answers, and heat stands off him
			dust(layer, feet, 340.0, Color("9a8464"))
			_struck_iron(layer, v, tv, feet)
		"flourish":
			_slips(layer, v, tv, feet)
		"circle":
			# what he holds goes round whoever he lifts; round himself it begins at his feet and climbs
			var e: String = v.held_course() if v.course != null else (tv.held_course() if tv.course != null else "fire")
			var wide := clampf(tv.sprite_size.x * 0.30, 62.0, 96.0)
			var tall := clampf(tv.sprite_size.y * 0.62, 130.0, 230.0)
			if tv != v:
				Elements.embrace(layer, Elements.behind(tv), feet, e, wide, tall, signf(v.position.x + v.body_point().x - at.x))
				return true
			if v.course != null:
				v.course.spent = 0.55
			SpellFx.round_himself(layer, v, feet, e, wide * 0.86, tall)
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
			PowerFx.gather(layer, func() -> Vector2: return v.position + v.hand_point() if is_instance_valid(v) else Vector2.INF, 22, 210.0, {"over": 0.55, "dur": 0.50})
			Elements.light(layer, v.position + v.hand_point(), "fire", 1.2, 300.0, 0.9, true)
			Vfx.glow(layer, v.position + v.hand_point(), Color(1.0, 0.86, 0.55), 1.1, 340.0, 0.9)
			tv.touched("mend", v.position + v.hand_point(), 0.9)
		_:
			return false
	return true

static func _comes_back(layer: Node, v, tv) -> void:
	await Elements.wait(layer, 0.42)
	if Elements.ok(layer) and is_instance_valid(v) and is_instance_valid(tv):
		PowerFx.gather(layer, func() -> Vector2: return v.position + v.hand_point() if is_instance_valid(v) else Vector2.INF, 11, 0.0, {"out_of": tv.core_point(), "over": 0.35, "dur": 0.42})
		await Elements.wait(layer, 0.45)
		if Elements.ok(layer) and is_instance_valid(v):
			v.touched("mend", v.position + v.hand_point(), 0.8)

## A hero marks a foe without wounding it.
static func bane(layer: Node, tv, st: Dictionary, col: Color, way: float, v: Variant = null) -> bool:
	var at: Vector2 = tv.position + tv.body_point()
	match String(st.bane):
		"challenge":
			# the beat of iron on iron goes over the foes as a wave
			for i in 2:
				mark(layer, 2, at, Vector2(300 + 90 * i, 300 + 90 * i), 0.0, 0.5, Color("ffdf9e"), Color("b87a34"), {"wait": 0.1 * i, "ink": Color("4a2a10"), "a": 0.8})
		"song":
			Elements.smoke(layer, at + Vector2(0, -78), 120.0, 1.3, Color(0.13, 0.17, 0.21, 0.6), {"rise": Vector2(0, -8), "from": 5.0})      # it closes round their heads
		"scorn":
			_scorn(layer, v, tv, String(st.get("act", "")))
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
			if String(st.get("elem", "")) == "":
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
