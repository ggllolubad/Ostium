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
	p.amount = int(o.get("amount", 28))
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
	var tw := l.create_tween().set_parallel(true)
	tw.tween_property(l, "scale", Vector2(r1, r1), dur).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tw.tween_property(l, "modulate:a", 0.0, dur)
	tw.tween_property(l, "width", width / max(1.0, r1), dur)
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
	glow(layer, to, col.lerp(Color.WHITE, 0.4), 1.6, 420.0, 0.22)
	for flick in 2:
		var l := Line2D.new()
		var pts := PackedVector2Array()
		var n := 10
		for i in n + 1:
			var t := i / float(n)
			var off := Vector2.ZERO if i == 0 or i == n else Vector2(randf_range(-14, 14), randf_range(-14, 14))
			pts.append(from.lerp(to, t) + off)
		l.points = pts
		l.width = 4.0 - flick * 1.5
		l.default_color = col if flick == 0 else Color(1, 1, 1, 0.9)
		layer.add_child(l)
		var tw := l.create_tween()
		tw.tween_interval(0.06 + flick * 0.04)
		tw.tween_property(l, "modulate:a", 0.0, 0.18)
		_free_after(l, 0.35)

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

## Element signature effects.
static func element(layer: Node, pos: Vector2, e: String, big := false) -> void:
	var c: Color = EL.get(e, EL.physical)
	var m := 1.6 if big else 1.0
	# the burst lights those round it in its own colour (void darkens nothing: it throws a dim violet)
	glow(layer, pos, c, (0.5 if e == "void" else 1.2) * m, 380.0 * m, 0.55)
	match e:
		"fire":
			burst(layer, pos, c, {"amount": int(36 * m), "gravity": Vector2(0, -260), "vmin": 30, "vmax": 160 * m, "dir": Vector2(0, -1), "spread": 70, "smax": 0.9, "life": 0.8})
			burst(layer, pos, Color("f6d27a"), {"amount": int(16 * m), "gravity": Vector2(0, -200), "vmax": 90 * m, "spread": 40, "smax": 0.5})
		"frost":
			burst(layer, pos, c, {"amount": int(30 * m), "gravity": Vector2(0, 320), "vmin": 80, "vmax": 260 * m, "smin": 0.15, "smax": 0.4})
			ring(layer, pos, Color("e8f4f8"), 10, 70 * m, 0.45, 5)
		"lightning":
			for i in int(3 * m):
				bolt(layer, pos + Vector2(randf_range(-40, 40), -120), pos + Vector2(randf_range(-20, 20), randf_range(-10, 30)), c)
			burst(layer, pos, c, {"amount": int(24 * m), "gravity": Vector2.ZERO, "vmin": 120, "vmax": 300 * m, "smin": 0.1, "smax": 0.3, "life": 0.35})
		"water":
			burst(layer, pos, c, {"amount": int(34 * m), "gravity": Vector2(0, 600), "dir": Vector2(0, -1), "spread": 60, "vmin": 150, "vmax": 340 * m, "smax": 0.55})
			ring(layer, pos + Vector2(0, 40), c, 10, 60 * m, 0.5, 4)
		"toxin":
			burst(layer, pos, c, {"amount": int(26 * m), "gravity": Vector2(0, -60), "vmin": 10, "vmax": 80 * m, "smin": 0.3, "smax": 0.9, "life": 1.2, "emit_r": 30.0, "explode": 0.4})
		"void":
			burst(layer, pos, c, {"amount": int(40 * m), "gravity": Vector2.ZERO, "radial": -260.0, "vmin": 0, "vmax": 10, "emit_r": 70.0 * m, "life": 0.6, "smax": 0.6})
			ring(layer, pos, Color("2a1a3a"), 80 * m, 6, 0.55, 6)
		_:
			burst(layer, pos, c, {"amount": int(20 * m)})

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
	var base := node.position
	var tw := node.create_tween()
	var steps := int(dur / 0.03)
	for i in steps:
		var k := 1.0 - float(i) / steps
		tw.tween_property(node, "position", base + Vector2(randf_range(-1, 1), randf_range(-1, 1)) * strength * k, 0.03)
	tw.tween_property(node, "position", base, 0.03)



# ------------------------------------------------------------------ for the keyframed motions (2026-12-04)
## A held thing thrown in an arc, turning as it flies (the Alchemist's flask); awaitable. Falls back to a dot.
static func thrown(layer: Node, from: Vector2, to: Vector2, tex: Texture2D, dur := 0.45, height := 110.0) -> void:
	var n := Sprite2D.new()
	n.texture = tex if tex != null else DOT
	n.scale = Vector2(0.55, 0.55) if tex != null else Vector2(0.8, 0.8)
	n.position = from
	layer.add_child(n)
	var spin := 4.0 * signf(to.x - from.x + 0.01)
	var tw := n.create_tween()
	tw.tween_method(func(t):
		n.position = from.lerp(to, t) + Vector2(0, -4.0 * height * t * (1.0 - t))
		n.rotation = spin * t * TAU * 0.5, 0.0, 1.0, dur)
	tw.tween_callback(n.queue_free)
	await n.get_tree().create_timer(dur).timeout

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

## A Conjunction's own effect (animation phase, 2026-12-04): each of the fifteen course pairs looks like what it does,
## built from its two courses' colours. key is Combat.reaction_key ("fire+frost"); feet is where the unit stands.
static func conjunction(layer: Node, pos: Vector2, key: String, feet := Vector2.INF) -> void:
	var a: String = key.get_slice("+", 0)
	var b: String = key.get_slice("+", 1)
	var ca: Color = EL.get(a, EL.physical)
	var cb: Color = EL.get(b, EL.physical)
	var ground := feet if feet != Vector2.INF else pos + Vector2(0, 90)
	match key:
		"void+water":   # Drown: a weight of water closes over the target and pulls inward
			burst(layer, pos + Vector2(0, -110), cb, {"amount": 46, "dir": Vector2(0, 1), "spread": 35, "vmin": 220, "vmax": 420, "gravity": Vector2(0, 700), "smax": 0.6})
			ring(layer, pos, ca, 110, 8, 0.6, 6)
			burst(layer, pos, cb.lightened(0.4), {"amount": 18, "gravity": Vector2(0, -160), "vmin": 10, "vmax": 50, "emit_r": 40.0, "life": 1.0, "explode": 0.3, "smax": 0.35})
		"fire+frost":   # Thermal Shock: the cold cracks, the heat bursts out of the cracks, steam after
			ring(layer, pos, ca.lightened(0.3), 8, 90, 0.35, 5)
			for k in 4:
				var d := Vector2.from_angle(TAU * k / 4.0 + 0.4) * 70
				bolt(layer, pos, pos + d, Color("e8f4f8"))
			burst(layer, pos, cb, {"amount": 30, "vmin": 120, "vmax": 280, "gravity": Vector2(0, -120), "life": 0.5})
			burst(layer, pos, Color(0.9, 0.9, 0.92, 0.7), {"amount": 22, "gravity": Vector2(0, -90), "vmin": 10, "vmax": 60, "emit_r": 40.0, "life": 1.3, "explode": 0.2, "smin": 0.5, "smax": 1.1})
		"fire+lightning":   # Plasma: a white-hot core, arcs thrown out of it
			burst(layer, pos, Color(1, 0.98, 0.9), {"amount": 30, "vmin": 40, "vmax": 160, "gravity": Vector2.ZERO, "life": 0.35, "smin": 0.5, "smax": 1.2})
			for k in 6:
				bolt(layer, pos, pos + Vector2.from_angle(TAU * k / 6.0 + randf() * 0.5) * randf_range(90, 140), cb)
			ring(layer, pos, ca, 10, 120, 0.4, 6)
		"fire+water":   # Scald: a cloud of steam bursts up off the target
			burst(layer, pos, Color(0.95, 0.95, 0.95, 0.8), {"amount": 40, "dir": Vector2(0, -1), "spread": 60, "gravity": Vector2(0, -140), "vmin": 40, "vmax": 160, "emit_r": 30.0, "life": 1.2, "smin": 0.6, "smax": 1.3})
			burst(layer, pos, cb, {"amount": 20, "gravity": Vector2(0, 500), "vmin": 120, "vmax": 260, "smax": 0.4})
			ring(layer, pos, ca, 10, 80, 0.35, 4)
		"fire+toxin":   # Combust: the poison catches, a ball of flame with green smoke rolling off it
			burst(layer, pos, ca, {"amount": 50, "vmin": 160, "vmax": 360, "gravity": Vector2(0, -100), "life": 0.55, "smax": 0.9})
			burst(layer, pos, Color("f6d27a"), {"amount": 20, "vmin": 60, "vmax": 200, "gravity": Vector2.ZERO, "life": 0.3})
			burst(layer, pos, cb.darkened(0.3), {"amount": 24, "gravity": Vector2(0, -70), "vmin": 20, "vmax": 70, "emit_r": 50.0, "life": 1.4, "explode": 0.3, "smin": 0.6, "smax": 1.2})
		"fire+void":   # Hollow Flame: flames burn dark and draw inward instead of out
			burst(layer, pos + Vector2(0, 30), cb.darkened(0.2), {"amount": 40, "gravity": Vector2(0, -280), "dir": Vector2(0, -1), "spread": 50, "vmin": 30, "vmax": 140, "life": 0.9, "smax": 0.9})
			burst(layer, pos, ca, {"amount": 18, "gravity": Vector2.ZERO, "radial": -240.0, "vmin": 0, "vmax": 10, "emit_r": 80.0, "life": 0.5})
			ring(layer, pos, Color("2a1a3a"), 100, 8, 0.55, 6)
		"frost+lightning":   # Lockdown: bars of lightning close round the target, ice ring locks them
			for k in 4:
				var x := -60.0 + k * 40.0
				bolt(layer, pos + Vector2(x, -110), pos + Vector2(x, 90), cb)
			ring(layer, pos, ca, 120, 50, 0.45, 6)
			burst(layer, pos, ca, {"amount": 20, "gravity": Vector2(0, 300), "vmin": 40, "vmax": 140, "smax": 0.35})
		"frost+water":   # Freeze: the water on the target turns to ice; shards fall
			ring(layer, ground, cb, 10, 90, 0.7, 6)
			burst(layer, pos, Color("e8f4f8"), {"amount": 36, "gravity": Vector2(0, 500), "vmin": 60, "vmax": 200, "smin": 0.2, "smax": 0.5, "life": 0.8})
			ring(layer, pos, ca.lightened(0.3), 10, 70, 0.5, 8)
		"frost+toxin":   # Cryo-rot: pale rot crystals settle slowly out of a cold mist
			burst(layer, pos, cb.lightened(0.3), {"amount": 30, "gravity": Vector2(0, 90), "vmin": 10, "vmax": 70, "emit_r": 60.0, "life": 1.4, "explode": 0.3, "smin": 0.2, "smax": 0.5})
			burst(layer, pos, Color(0.85, 0.92, 0.9, 0.6), {"amount": 18, "gravity": Vector2.ZERO, "vmin": 5, "vmax": 30, "emit_r": 70.0, "life": 1.2, "smin": 0.8, "smax": 1.4})
			ring(layer, pos, ca, 10, 80, 0.5, 4)
		"frost+void":   # Absolute Zero: everything is pulled into a still point, then a white flash
			burst(layer, pos, Color("e8f4f8"), {"amount": 44, "gravity": Vector2.ZERO, "radial": -320.0, "vmin": 0, "vmax": 10, "emit_r": 110.0, "life": 0.5})
			ring(layer, pos, cb.darkened(0.4), 120, 4, 0.5, 6)
			ring(layer, pos, Color(1, 1, 1), 4, 70, 0.3, 10)
		"lightning+water":   # Electrocute: lightning finds the wet target from every side, the water at its feet lights
			for k in 5:
				bolt(layer, pos + Vector2.from_angle(-PI * (0.15 + 0.7 * k / 4.0)) * 150, pos + Vector2(randf_range(-20, 20), randf_range(-20, 20)), ca)
			ring(layer, ground, cb.lightened(0.2), 10, 80, 0.4, 5)
			burst(layer, ground, ca, {"amount": 20, "gravity": Vector2.ZERO, "vmin": 100, "vmax": 240, "life": 0.3, "smax": 0.3})
		"lightning+toxin":   # Neurotoxin: green sparks crawl over the target, twitching
			for k in 3:
				bolt(layer, pos + Vector2(randf_range(-50, 50), randf_range(-60, 20)), pos + Vector2(randf_range(-50, 50), randf_range(-20, 60)), cb.lightened(0.2))
			burst(layer, pos, cb, {"amount": 34, "gravity": Vector2.ZERO, "vmin": 20, "vmax": 90, "emit_r": 50.0, "life": 0.9, "explode": 0.2, "smax": 0.35})
			burst(layer, pos, ca, {"amount": 14, "gravity": Vector2.ZERO, "vmin": 120, "vmax": 260, "life": 0.25, "smax": 0.25})
		"lightning+void":   # Discharge: the void lets go of the charge all at once
			ring(layer, pos, cb.darkened(0.3), 90, 10, 0.25, 6)
			for k in 7:
				bolt(layer, pos, pos + Vector2.from_angle(TAU * k / 7.0) * randf_range(110, 170), cb.lightened(0.3))
			ring(layer, pos, ca, 10, 140, 0.45, 5)
		"toxin+water":   # Toxic Pool: a green pool spreads under the target and bubbles
			ring(layer, ground, ca.darkened(0.1), 10, 110, 0.9, 10)
			ring(layer, ground, cb, 10, 80, 0.7, 4)
			burst(layer, ground, ca.lightened(0.2), {"amount": 24, "gravity": Vector2(0, -120), "dir": Vector2(0, -1), "spread": 30, "vmin": 20, "vmax": 80, "emit_r": 60.0, "life": 1.0, "explode": 0.2, "smax": 0.4})
		"toxin+void":   # Blight: dark spores bloom out and hang in the air
			burst(layer, pos, ca.darkened(0.35), {"amount": 44, "gravity": Vector2(0, 20), "vmin": 30, "vmax": 120, "damp": 60.0, "life": 1.5, "explode": 0.6, "smin": 0.3, "smax": 0.8})
			burst(layer, pos, cb, {"amount": 16, "gravity": Vector2.ZERO, "radial": -120.0, "emit_r": 60.0, "life": 0.6})
			ring(layer, pos, Color("2a1a3a"), 10, 90, 0.6, 5)
		_:
			element(layer, pos, a, true)
			element(layer, pos, b, true)
