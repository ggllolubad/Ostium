class_name BlowFx
extends RefCounted
## What a blow does where it lands, and what a hero's own power looks like (2026-12-30). Before, every weapon landed as the same three strokes
## and 468 of the 945 cards as the same plain rings. Here the mark follows the weapon (a cut opens along the blade's real path, a point bursts
## out of the far side, a weight throws dust off the floor) and each calling has a hand of its own (STYLE). Drawn by shaders/ink_blow.gdshader;
## smoke, sparks and embers by ElemFx's kit. Everything frees itself.

const SH := preload("res://shaders/ink_blow.gdshader")
const AIR := preload("res://shaders/air_shock.gdshader")
const BLOOD := Color("5c100c")
const WET := Color("b8574a")
const INK := Color("17100c")

## calling -> how its blows and powers look. core and body colour the marks; "guard", "boon", "bane" name its own shows.
const STYLE := {
	"duelist": {"core": Color("f4e6d4"), "body": Color("8e1a16"), "guard": "steel", "boon": "flourish", "bane": "scorn"},
	"bulwark": {"core": Color("ffe9c4"), "body": Color("a8804c"), "guard": "door", "boon": "oath", "bane": "challenge"},
	"elementalist": {"core": Color("fff8e0"), "body": Color("e0883a"), "guard": "circle", "boon": "circle", "bane": "circle"},
	"foe": {"core": Color("e8dcc4"), "body": Color("7a1a14"), "guard": "", "boon": "", "bane": ""},
	"thrall": {"core": Color("dfeee8"), "body": Color("3f6f6a"), "guard": "", "boon": "", "bane": ""},
	"barnacle_knight": {"core": Color("eef0ea"), "body": Color("7a1a14"), "guard": "shell", "boon": "", "bane": ""},
	"siren": {"core": Color("dff2f4"), "body": Color("4b86a0"), "guard": "", "boon": "", "bane": "song", "cast": "song"},
}

static func style_of(v) -> Dictionary:
	var k := String(v.bone.key).split("__")[0] if v != null and v.bone != null else ""
	return STYLE.get(k, STYLE.foe)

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
	tw.tween_method(func(t: float) -> void: m.set_shader_parameter("t", t), 0.0, 1.0, dur)
	tw.tween_callback(r.queue_free)

## The air bent outward by a heavy blow.
static func shock(layer: Node, pos: Vector2, size: float, dur := 0.42, much := 0.035) -> void:
	if not is_instance_valid(layer) or UiStyle.reduced_motion() or Gfx.value("gfx_fx") != "full":
		return
	var r := ColorRect.new()
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.size = Vector2(size, size)
	r.position = pos - r.size * 0.5
	var m := ShaderMaterial.new()
	m.shader = AIR
	m.set_shader_parameter("much", much)
	r.material = m
	layer.add_child(r)
	var tw := r.create_tween()
	tw.tween_method(func(t: float) -> void: m.set_shader_parameter("t", t), 0.0, 1.0, dur)
	tw.tween_callback(r.queue_free)

static func sparks(layer: Node, pos: Vector2, way: Vector2, n: int, col := Color("ffd48a"), hard := 1.0) -> void:
	var p := ElemFx.spray(layer, pos, [Color(1, 1, 0.92, 1), col, Color(col.darkened(0.5), 0.0)], {"n": n, "life": 0.34, "dir": way, "spread": 42.0, "vmin": 170.0 * hard,
		"vmax": 620.0 * hard, "grav": Vector2(0, 900), "damp": 120.0, "size": 0.1, "add": true, "explode": 0.96})
	if p != null:
		p.texture = ElemFx._flame()
		p.particle_flag_align_y = true
		p.scale_amount_min = 0.12
		p.scale_amount_max = 0.42

static func gore(layer: Node, pos: Vector2, way: Vector2, n: int) -> void:
	ElemFx.spray(layer, pos, [Color("a3170f"), Color("6d0f0a"), Color("3a0705", 0.0)], {"n": n, "life": 0.6, "dir": way, "spread": 26.0, "vmin": 90.0, "vmax": 430.0,
		"grav": Vector2(0, 1100), "size": 0.13, "explode": 0.93})

static func dust(layer: Node, feet: Vector2, size: float, col := Color("a08c6c")) -> void:
	mark(layer, 2, feet, Vector2(size, size), 0.0, 0.62, col.lightened(0.25), col, {"flat": 0.3, "ink": col.darkened(0.6), "a": 0.85})
	for s in [-1.0, 1.0]:
		ElemFx.spray(layer, feet + Vector2(s * size * 0.12, -4), [Color(col, 0.6), Color(col.darkened(0.25), 0.35), Color(col, 0.0)], {"n": 9, "life": 0.8, "puff": true,
			"dir": Vector2(s, -0.28), "spread": 16.0, "vmin": 40.0, "vmax": size * 0.95, "damp": 190.0, "size": 0.75, "grow": 2.0, "grav": Vector2(0, -26), "spin": 60.0})

## What a heavy foot throws up as it comes down.
static func step(layer: Node, feet: Vector2, size: float, col := Color("8f7d62")) -> void:
	for s in [-1.0, 1.0]:
		ElemFx.spray(layer, feet + Vector2(s * size * 0.1, -3), [Color(col, 0.5), Color(col.darkened(0.25), 0.28), Color(col, 0.0)], {"n": 5, "life": 0.55, "puff": true,
			"dir": Vector2(s, -0.22), "spread": 14.0, "vmin": 30.0, "vmax": size * 1.4, "damp": 260.0, "size": 0.4, "grow": 1.8, "grav": Vector2(0, -16), "spin": 60.0})

## A blow lands. way: where the weapon was going; feet: the floor under whoever it hits; big: a heavy one.
static func land(layer: Node, kind: String, pos: Vector2, way: Vector2, feet: Vector2, st: Dictionary, elem_col: Color, big: bool, wounds := true) -> void:
	var k := 1.35 if big else 1.0
	var core: Color = st.core
	var body: Color = elem_col if elem_col.a > 0.0 else st.body
	# what flies out is blood, whatever the blow carries; the course has its own show (Vfx.element)
	Vfx.glow(layer, pos, core, 0.9 * k, 280.0 * k, 0.18)
	if not wounds:   # taken on a shield or a shell: iron on iron, no blood
		shock(layer, pos, 260.0 * k, 0.3, 0.02)
		sparks(layer, pos - way * 20.0, -way + Vector2(0, -0.5), int(20 * k), Color("ffd48a"), 1.1)
		if kind == "crush":
			dust(layer, feet, 300.0 * k)
		return
	match kind:
		"pierce":
			# in at the front as a needle, out at the back as a torn spray
			mark(layer, 0, pos + way * 20.0, Vector2(300, 40) * k, way.angle(), 0.24, core, body.lerp(Color("cfc8bc"), 0.5), {"bend": 0.0})
			mark(layer, 1, pos - way * 18.0, Vector2(270, 220) * k, way.angle(), 0.5, WET, BLOOD, {"way": 1.0, "ink": Color("1d0403")})
			gore(layer, pos + way * 34.0, way, int(30 * k))
			sparks(layer, pos, -way + Vector2(0, -0.4), int(8 * k))
		"crush":
			shock(layer, pos, 520.0 * k)
			mark(layer, 1, pos, Vector2(300, 260) * k, way.angle(), 0.45, WET, BLOOD, {"way": 0.55, "ink": Color("1d0403"), "a": 0.92})
			dust(layer, feet, 420.0 * k)
			sparks(layer, pos, way + Vector2(0, -0.9), int(20 * k), Color("ffc06a"), 1.1)
			ElemFx.shards(layer, feet + Vector2(0, -6), Color("6b5a47"), int(9 * k), {"dir": -PI / 2, "spread": 1.1, "vmin": 160.0, "vmax": 420.0, "smin": 3.0, "smax": 8.0})
			mark(layer, 6, feet, Vector2(420, 420) * k, 0.0, 1.3, Color("d9ccb4"), INK, {"flat": 0.3, "under": true})
		_:
			var a := way.angle()
			mark(layer, 0, pos, Vector2(300, 120) * k, a, 0.32, core, body, {"bend": 0.42 * signf(way.y if absf(way.y) > 0.1 else 1.0)})
			if big:
				mark(layer, 0, pos + Vector2(0, 14), Vector2(300, 90) * k, a + 0.5, 0.32, core, body, {"bend": -0.3, "wait": 0.05})
			mark(layer, 1, pos + way * 10.0, Vector2(330, 240) * k, a, 0.5, WET, BLOOD, {"way": 0.85, "ink": Color("1d0403"), "wait": 0.03})
			gore(layer, pos, way, int(24 * k))
			sparks(layer, pos, way, int(9 * k))

## What a figure's power does from the moment it begins (the Siren's song goes out from her mouth before it reaches anyone).
static func cast(layer: Node, v, st: Dictionary, till: float) -> void:
	if String(st.get("cast", "")) != "song" or v.mp == null or String(v.mp.act.get("name", "")) != "song":
		return
	var at := func() -> Vector2: return v.position + v.sprite.position + v.bone.bone_point("jaw")
	await layer.get_tree().create_timer(till * 0.82).timeout
	for i in 5:
		if not is_instance_valid(v) or not is_instance_valid(layer):
			return
		var p: Vector2 = at.call()
		mark(layer, 5, p, Vector2(560 + 170 * i, 380 + 110 * i), randf_range(-0.2, 0.2), 1.0, st.core, st.body, {"ink": Color("0b1a22"), "a": 0.42})
		shock(layer, p, 560.0 + 190.0 * i, 0.95, 0.045)
		ElemFx.spray(layer, p, [Color(st.core, 0.9), Color(st.body, 0.5), Color(st.body, 0.0)], {"n": 12, "life": 0.9, "dir": Vector2(v.facing, -0.1), "spread": 50.0, "vmin": 160.0, "vmax": 520.0,
			"damp": 200.0, "size": 0.14, "tang": 220.0})
		Vfx.glow(layer, p, st.body, 0.7, 420.0, 0.2)
		await layer.get_tree().create_timer(0.13).timeout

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
			shock(layer, feet + Vector2(76 * f, -20), 460.0, 0.4, 0.028)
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
			mark(layer, 3, at + Vector2(54 * f, -8), Vector2(250, 290), 0.0, 0.95, col.lerp(Color.WHITE, 0.55), col)
			ElemFx.spray(layer, at + Vector2(54 * f, 0), [col.lightened(0.5), col, Color(col, 0.0)], {"n": 26, "life": 0.8, "r": 96.0, "radial": -60.0, "vmin": 4.0, "vmax": 26.0, "tang": 150.0,
				"size": 0.12, "add": true, "explode": 0.2})
			Vfx.glow(layer, at, col, 0.9, 330.0, 0.5)
		_:
			return false
	return true

## A hero gathers himself or lifts the company.
static func boon(layer: Node, tv, st: Dictionary, col: Color) -> bool:
	var at: Vector2 = tv.position + tv.body_point()
	var feet: Vector2 = tv.position + tv.floor_point()
	match String(st.boon):
		"oath":
			# struck iron: the floor answers, and heat stands off him
			dust(layer, feet, 340.0, Color("9a8464"))
			shock(layer, at, 460.0, 0.45, 0.026)
			mark(layer, 4, feet + Vector2(0, -160), Vector2(280, 340), 0.0, 0.95, Color("fff0cc"), Color("d8882c"), {"under": true})
			ElemFx.spray(layer, feet, [Color("ffe2a0"), Color("e08a2c"), Color("5a1c08", 0.0)], {"n": 26, "life": 0.95, "box": Vector2(66, 8), "dir": Vector2(0, -1), "spread": 12.0,
				"vmin": 90.0, "vmax": 300.0, "size": 0.12, "add": true, "explode": 0.35})
		"flourish":
			for i in 3:
				mark(layer, 0, at + Vector2(0, -20 + 22 * i), Vector2(250, 66), -0.5 + 0.45 * i, 0.36, Color("fff4ec"), st.body, {"bend": 0.55 if i % 2 == 0 else -0.55, "wait": 0.06 * i, "a": 0.9})
			sparks(layer, at + Vector2(40, -50), Vector2(0.4, -1), 10, Color("ffd9d0"), 0.6)
		"circle":
			mark(layer, 3, feet, Vector2(330, 330), 0.0, 1.0, col.lerp(Color.WHITE, 0.5), col, {"flat": 0.32, "under": true})
			ElemFx.spray(layer, feet, [col.lightened(0.55), col, Color(col, 0.0)], {"n": 34, "life": 1.0, "box": Vector2(100, 14), "dir": Vector2(0, -1), "spread": 8.0, "vmin": 60.0, "vmax": 240.0,
				"tang": 90.0, "size": 0.12, "add": true, "explode": 0.25})
			Vfx.glow(layer, at, col, 1.0, 340.0, 0.6)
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
			shock(layer, at + Vector2(0, -60), 230.0, 0.6, 0.04)      # it is heard, not seen: the air by the ear shivers and something dark is drawn out
			ElemFx.spray(layer, at + Vector2(0, -70), [Color(st.core, 0.0), st.body, Color("1a1026", 0.0)], {"n": 18, "life": 0.9, "r": 60.0, "tang": 320.0, "radial": -120.0, "vmin": 5.0, "vmax": 30.0, "size": 0.16, "explode": 0.3})
		"scorn":
			mark(layer, 0, at + Vector2(0, -34), Vector2(210, 52), -0.75 * way, 0.34, Color.WHITE, st.body, {"bend": 0.1})
			mark(layer, 0, at + Vector2(0, -34), Vector2(210, 52), 0.75 * way, 0.34, Color.WHITE, st.body, {"bend": -0.1, "wait": 0.08})
			gore(layer, at + Vector2(0, -34), Vector2(way, -0.4), 7)
		"circle":
			mark(layer, 3, at, Vector2(240, 240), 0.0, 0.85, col.lerp(Color.WHITE, 0.5), col)
			Vfx.glow(layer, at, col, 0.9, 300.0, 0.5)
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
