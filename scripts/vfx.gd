class_name Vfx
extends RefCounted
## One-shot visual effects built from particles, lines and polygons. Every function spawns nodes on `layer`
## (a Control above the fighters) that free themselves when done.

const EL := {
	"fire": Color("f08a3c"), "frost": Color("bfe0f0"), "lightning": Color("f4dc78"), "water": Color("5f9ac8"),
	"toxin": Color("9ac060"), "void": Color("9a7ac8"), "physical": Color("e8dcc0"), "blood": Color("8a1a12"),
}

static func _free_after(n: Node, t: float) -> void:
	var tw := n.create_tween()
	tw.tween_interval(t)
	tw.tween_callback(n.queue_free)

static func _dot_tex() -> Texture2D:
	var g := GradientTexture2D.new()
	g.width = 32
	g.height = 32
	g.fill = GradientTexture2D.FILL_RADIAL
	g.fill_from = Vector2(0.5, 0.5)
	g.fill_to = Vector2(0.5, 0.0)
	var gr := Gradient.new()
	gr.set_color(0, Color(1, 1, 1, 1))
	gr.set_color(1, Color(1, 1, 1, 0))
	g.gradient = gr
	return g

static var DOT: Texture2D = _dot_tex()

## The light an effect throws on the figures (scripts/room_light.gd fx: Cole, 2026-12-07), at a point in `layer`.
static func glow(layer: Node, pos: Vector2, col: Color, I: float, rng: float, dur: float) -> void:
	if layer is CanvasItem and RoomLight.active:
		RoomLight.fx_flash((layer as CanvasItem).get_global_transform() * pos, col, I, rng, dur)

## Generic particle burst.
static func burst(layer: Node, pos: Vector2, col: Color, o := {}) -> CPUParticles2D:
	var p := CPUParticles2D.new()
	p.position = pos
	p.amount = Gfx.particles(int(o.get("amount", 28)))
	p.lifetime = float(o.get("life", 0.7))
	p.one_shot = true
	p.explosiveness = float(o.get("explode", 0.92))
	p.texture = DOT
	p.direction = o.get("dir", Vector2(0, -1))
	p.spread = float(o.get("spread", 180.0))
	p.initial_velocity_min = float(o.get("vmin", 60.0))
	p.initial_velocity_max = float(o.get("vmax", 220.0))
	p.gravity = o.get("gravity", Vector2(0, 260))
	p.scale_amount_min = float(o.get("smin", 0.25))
	p.scale_amount_max = float(o.get("smax", 0.7))
	p.radial_accel_min = float(o.get("radial", 0.0))
	p.radial_accel_max = float(o.get("radial", 0.0))
	p.damping_min = float(o.get("damp", 0.0))
	p.damping_max = float(o.get("damp", 0.0))
	var ramp := Gradient.new()
	ramp.set_color(0, col)
	ramp.set_color(1, Color(col, 0.0))
	p.color_ramp = ramp
	if o.has("emit_r"):
		p.emission_shape = CPUParticles2D.EMISSION_SHAPE_SPHERE
		p.emission_sphere_radius = float(o.emit_r)
	layer.add_child(p)
	p.emitting = true
	_free_after(p, p.lifetime + 0.3)
	return p

static func ring(layer: Node, pos: Vector2, col: Color, r0: float, r1: float, dur := 0.4, width := 4.0) -> void:
	var l := Line2D.new()
	var pts := PackedVector2Array()
	for i in 41:
		var a := TAU * i / 40.0
		pts.append(Vector2(cos(a), sin(a) * 0.55))
	l.points = pts
	l.width = width
	l.default_color = col
	l.position = pos
	l.scale = Vector2(r0, r0)
	l.width = width / max(1.0, r0)
	layer.add_child(l)
	# scale and width move together, so the line keeps the width asked for all the way out
	var tw := l.create_tween().set_parallel(true)
	tw.tween_method(func(t: float) -> void:
		var r: float = lerp(r0, r1, 1.0 - pow(1.0 - t, 3.0))
		l.scale = Vector2(r, r)
		l.width = width / max(1.0, r), 0.0, 1.0, dur)
	tw.tween_property(l, "modulate:a", 0.0, dur)
	_free_after(l, dur + 0.05)

## Three curved strokes sweeping across the target.
static func slash(layer: Node, pos: Vector2, col: Color, facing: float, big := false) -> void:
	glow(layer, pos, Color(1.0, 0.86, 0.62), 0.55 if big else 0.4, 220.0, 0.16)   # the spark of the blow landing
	for k in 3:
		var l := Line2D.new()
		var pts := PackedVector2Array()
		var r := (70.0 if big else 52.0) + k * 10
		for i in 13:
			var a: float = lerp(-1.1, 1.1, i / 12.0)
			pts.append(Vector2(-facing * cos(a) * r * 0.4 + facing * 10 * k, sin(a) * r))
		l.points = pts
		l.width = 7.0 - k * 1.8
		var wc := Curve.new()
		wc.add_point(Vector2(0, 0.1))
		wc.add_point(Vector2(0.5, 1))
		wc.add_point(Vector2(1, 0.1))
		l.width_curve = wc
		l.default_color = col if k == 0 else Color("2b1d12", 0.8)
		l.position = pos + Vector2(0, -10)
		l.rotation = facing * 0.5
		l.modulate.a = 0.0
		layer.add_child(l)
		var tw := l.create_tween()
		tw.tween_interval(k * 0.04)
		tw.tween_property(l, "modulate:a", 1.0, 0.04)
		tw.tween_interval(0.12)
		tw.tween_property(l, "modulate:a", 0.0, 0.25)
		_free_after(l, 0.6)

static func bolt(layer: Node, from: Vector2, to: Vector2, col: Color) -> void:
	glow(layer, to, col.lerp(Color.WHITE, 0.4), 1.6, 420.0, 0.22)   # the light it throws on the figures
	ElemFx.arc(layer, from, to, col, {"flicks": 3, "w": 3.0, "jag": 0.12})
	ElemFx.glow(layer, to, col, 8, 50, 0.25, true, 1.0, 0.9)

## A glowing projectile with a trail; awaitable.
static func projectile(layer: Node, from: Vector2, to: Vector2, col: Color, dur := 0.26) -> void:
	var n := Node2D.new()
	n.position = from
	layer.add_child(n)
	var core := Sprite2D.new()
	core.texture = DOT
	core.modulate = col
	core.scale = Vector2(1.1, 1.1)
	n.add_child(core)
	var hot := Sprite2D.new()
	hot.texture = DOT
	hot.scale = Vector2(0.45, 0.45)
	n.add_child(hot)
	var trail := CPUParticles2D.new()
	trail.amount = 30
	trail.lifetime = 0.35
	trail.texture = DOT
	trail.spread = 25
	trail.initial_velocity_min = 5
	trail.initial_velocity_max = 30
	trail.gravity = Vector2.ZERO
	trail.scale_amount_min = 0.2
	trail.scale_amount_max = 0.5
	var ramp := Gradient.new()
	ramp.set_color(0, col)
	ramp.set_color(1, Color(col, 0))
	trail.color_ramp = ramp
	trail.local_coords = false
	n.add_child(trail)
	var mid := (from + to) / 2 + Vector2(0, -60)
	var tw := n.create_tween()
	var lid := "proj%d" % n.get_instance_id()
	tw.tween_method(func(t):
		n.position = from.lerp(mid, t).lerp(mid.lerp(to, t), t)
		if RoomLight.active:
			RoomLight.fx_set(lid, n.global_position, col, 0.9, 340.0), 0.0, 1.0, dur)   # it lights what it passes
	tw.tween_callback(func(): core.visible = false; hot.visible = false; trail.emitting = false; RoomLight.fx_clear(lid))
	_free_after(n, dur + 0.5)
	await n.get_tree().create_timer(dur).timeout

## Element signature effects: each course's own hit (quality pass, 2026-12-04, in ElemFx). big is the heavier version.
static func element(layer: Node, pos: Vector2, e: String, big := false) -> void:
	var c: Color = EL.get(e, EL.physical)
	var m := 1.6 if big else 1.0
	# the burst lights those round it in its own colour (void darkens nothing: it throws a dim violet)
	glow(layer, pos, c, (0.5 if e == "void" else 1.2) * m, 380.0 * m, 0.55)
	ElemFx.element(layer, pos, e, big)

static func blood(layer: Node, pos: Vector2, amount := 22) -> void:
	burst(layer, pos, EL.blood, {"amount": amount, "gravity": Vector2(0, 700), "vmin": 80, "vmax": 260, "dir": Vector2(0, -1), "spread": 80, "smin": 0.15, "smax": 0.5})

static func heal(layer: Node, pos: Vector2) -> void:
	burst(layer, pos, Color("c8e0a0"), {"amount": 26, "gravity": Vector2(0, -120), "vmin": 10, "vmax": 60, "emit_r": 40.0, "explode": 0.3, "life": 1.0, "smax": 0.45})
	burst(layer, pos, Color("f6e6a0"), {"amount": 12, "gravity": Vector2(0, -160), "vmin": 10, "vmax": 50, "emit_r": 30.0, "explode": 0.2, "life": 1.0, "smax": 0.3})

static func shield(layer: Node, pos: Vector2, col := Color("93b3da")) -> void:
	glow(layer, pos, col.lerp(Color.WHITE, 0.5), 0.6, 260.0, 0.3)
	ring(layer, pos, col, 20, 90, 0.5, 6)
	ring(layer, pos, Color(1, 1, 1, 0.8), 30, 75, 0.35, 3)

static func stress(layer: Node, pos: Vector2) -> void:
	burst(layer, pos + Vector2(0, -60), Color("3a2a4a", 0.9), {"amount": 24, "gravity": Vector2(0, -50), "vmin": 5, "vmax": 40, "emit_r": 40.0, "explode": 0.3, "life": 1.3, "smin": 0.6, "smax": 1.2})

static func buff(layer: Node, pos: Vector2, col: Color) -> void:
	ring(layer, pos, col, 60, 12, 0.4, 4)
	burst(layer, pos, col, {"amount": 14, "gravity": Vector2(0, -150), "vmin": 10, "vmax": 70, "emit_r": 35.0, "explode": 0.5, "life": 0.7, "smax": 0.4})

static func shake(node: Control, strength := 6.0, dur := 0.25) -> void:
	if UiStyle.reduced_motion():   # Settings: the screen holds still
		return
	var base := node.position
	var tw := node.create_tween()
	var steps := int(dur / 0.03)
	for i in steps:
		var k := 1.0 - float(i) / steps
		tw.tween_property(node, "position", base + Vector2(randf_range(-1, 1), randf_range(-1, 1)) * strength * k, 0.03)
	tw.tween_property(node, "position", base, 0.03)



# ------------------------------------------------------------------ for the keyframed motions (2026-12-04)
## A held thing thrown in an arc, turning as it flies (the Alchemist's flask); awaitable. Falls back to a dot.
static func thrown(layer: Node, from: Vector2, to: Vector2, tex: Texture2D, dur := 0.45, height := 110.0, px := 1.0) -> void:
	# px: the picture's density over its rig's own grid (BoneRig.density)
	var n := Sprite2D.new()
	n.texture = tex if tex != null else DOT
	n.scale = Vector2(0.55, 0.55) / px if tex != null else Vector2(0.8, 0.8)
	n.position = from
	layer.add_child(n)
	var spin := 4.0 * signf(to.x - from.x + 0.01)
	var tw := n.create_tween()
	tw.tween_method(func(t):
		n.position = from.lerp(to, t) + Vector2(0, -4.0 * height * t * (1.0 - t))
		n.rotation = spin * t * TAU * 0.5, 0.0, 1.0, dur)
	tw.tween_callback(n.queue_free)
	await n.get_tree().create_timer(dur).timeout

## A blunt weight lands: no cut, but dust knocked out of the foe and a few sparks off the iron.
static func crush(layer: Node, pos: Vector2, col: Color, facing: float) -> void:
	glow(layer, pos, Color(1.0, 0.85, 0.6), 0.6, 220.0, 0.12)
	burst(layer, pos, Color(0.72, 0.64, 0.52, 0.75), {"amount": 26, "vmin": 40.0, "vmax": 190.0, "life": 0.55, "smin": 0.35, "smax": 1.0, "dir": Vector2(facing, -0.25), "spread": 75.0, "gravity": Vector2(0, 90), "damp": 160.0})
	burst(layer, pos, Color("ffd890"), {"amount": 12, "vmin": 160.0, "vmax": 420.0, "life": 0.26, "smin": 0.04, "smax": 0.1, "dir": Vector2(facing, -0.5), "spread": 60.0, "gravity": Vector2(0, 700)})

## Glass bursting on a target.
static func shatter(layer: Node, pos: Vector2) -> void:
	burst(layer, pos, Color(0.85, 0.95, 0.9, 0.95), {"amount": 18, "vmin": 90.0, "vmax": 300.0, "life": 0.45, "smin": 0.06, "smax": 0.16, "gravity": Vector2(0, 700), "spread": 180.0})

## A thrust: a hard straight streak through the target and a spark where it lands.
static func pierce(layer: Node, pos: Vector2, col: Color, facing: float) -> void:
	var l := Line2D.new()
	l.points = PackedVector2Array([Vector2(-facing * 90, 0), Vector2(facing * 40, 0)])
	l.width = 5.0
	var wc := Curve.new()
	wc.add_point(Vector2(0, 0.05))
	wc.add_point(Vector2(0.8, 1))
	wc.add_point(Vector2(1, 0.2))
	l.width_curve = wc
	l.default_color = col
	l.position = pos + Vector2(0, -12)
	layer.add_child(l)
	var tw := l.create_tween()
	tw.tween_property(l, "modulate:a", 0.0, 0.22)
	_free_after(l, 0.3)
	glow(layer, pos, Color(1.0, 0.9, 0.7), 0.45, 200.0, 0.15)
	burst(layer, pos + Vector2(facing * 20, -12), Color("f6e6c0"), {"amount": 10, "vmin": 60.0, "vmax": 200.0, "life": 0.25, "smin": 0.05, "smax": 0.14, "dir": Vector2(facing, 0), "spread": 50.0, "gravity": Vector2(0, 200)})

## A curse taking hold: a ring of needle marks closing on the target.
static func hex_mark(layer: Node, pos: Vector2, col: Color) -> void:
	var n := Node2D.new()
	n.position = pos
	layer.add_child(n)
	for i in 8:
		var l := Line2D.new()
		var a := TAU * i / 8.0
		var d := Vector2(cos(a), sin(a) * 0.6)
		l.points = PackedVector2Array([d * 18.0, d * 34.0])
		l.width = 3.0
		l.default_color = col
		n.add_child(l)
	n.scale = Vector2(2.4, 2.4)
	var tw := n.create_tween().set_parallel(true)
	tw.tween_property(n, "scale", Vector2(0.6, 0.6), 0.45).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN)
	tw.tween_property(n, "rotation", 1.2, 0.45)
	tw.tween_property(n, "modulate:a", 0.0, 0.5).set_delay(0.15)
	_free_after(n, 0.6)
	burst(layer, pos, Color("2b1d2e", 0.9), {"amount": 16, "radial": -180.0, "vmin": 0.0, "vmax": 10.0, "emit_r": 60.0, "life": 0.45, "smax": 0.5, "gravity": Vector2.ZERO})

## Sand streaming from the Oracle's glass to the target; awaitable.
static func sand(layer: Node, from: Vector2, to: Vector2, dur := 0.3) -> void:
	await projectile(layer, from, to, Color("e8d6a0"), dur)

## A beam of gold light from an open palm; awaitable.
static func light(layer: Node, from: Vector2, to: Vector2, dur := 0.24) -> void:
	var l := Line2D.new()
	l.points = PackedVector2Array([from, from])
	l.width = 10.0
	l.default_color = Color(1.0, 0.88, 0.55, 0.85)
	layer.add_child(l)
	glow(layer, from, Color(1.0, 0.88, 0.55), 1.0, 320.0, dur + 0.3)
	glow(layer, to, Color(1.0, 0.88, 0.55), 1.2, 360.0, dur + 0.4)
	var tw := l.create_tween()
	tw.tween_method(func(t): l.points = PackedVector2Array([from, from.lerp(to, t)]), 0.0, 1.0, dur)
	tw.tween_property(l, "modulate:a", 0.0, 0.25)
	_free_after(l, dur + 0.3)
	await l.get_tree().create_timer(dur).timeout

## A Conjunction's own effect: each of the fifteen course pairs looks like what it does (quality pass, 2026-12-04, in
## ElemFx). key is Combat.reaction_key ("fire+frost"); feet is where the unit stands.
static func conjunction(layer: Node, pos: Vector2, key: String, feet := Vector2.INF) -> void:
	var a: Color = EL.get(key.get_slice("+", 0), EL.physical)
	var b: Color = EL.get(key.get_slice("+", 1), EL.physical)
	glow(layer, pos, a.lerp(b, 0.5), 1.8, 460.0, 0.9)   # the light it throws on the figures
	ElemFx.play(layer, pos, key, feet)
