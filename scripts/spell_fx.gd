class_name SpellFx
extends RefCounted
## Courses thrown from the hand (2026-12-30). Each course gathers in the hand its own way while the arm winds up, and crosses to the foe its own
## way: before, five of the six were one glowing dot in different colours. Fire is a torn comet, frost a volley of splinters that turn in the air and
## strike together, lightning a feeler and then the stroke, water one winding stream (Stream), toxin a heavy gob that drips as it falls, void a hole that is
## in one place and then in another. Pieces from ElemFx and BlowFx; everything frees itself.

const FLAME := preload("res://shaders/flame_body.gdshader")
const HUES := {   # hot, mid, cool, ink of a burning body in each course
	"fire": [Color("fff2b8"), Color("ff9226"), Color("b02a0a"), Color("220a04")],
	"frost": [Color("ffffff"), Color("a9dcf2"), Color("3f7ea6"), Color("0d2433")],
	"lightning": [Color("ffffff"), Color("ffe97a"), Color("b78a1c"), Color("2a1e05")],
	"water": [Color("e4f6ff"), Color("5aa9dc"), Color("1d4f80"), Color("071a2c")],
	"toxin": [Color("f0ffb4"), Color("9bcf3e"), Color("40661a"), Color("121f06")],
	"void": [Color("d9b8ff"), Color("7a44c4"), Color("2b124e"), Color("08030f")],
}

static func _hues(e: String) -> Array:
	return HUES.get(e, HUES.fire)

static func body(e: String, size: Vector2) -> ColorRect:
	var h := _hues(e)
	var r := ColorRect.new()
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.size = size
	r.pivot_offset = Vector2(size.x * 0.5, size.y)
	r.position = -r.pivot_offset
	var m := ShaderMaterial.new()
	m.shader = FLAME
	m.set_shader_parameter("hot", h[0])
	m.set_shader_parameter("mid", h[1])
	m.set_shader_parameter("cool", h[2])
	m.set_shader_parameter("ink", h[3])
	m.set_shader_parameter("seed", randf() * 20.0)
	r.material = m
	return r

## The course drawn into the hand while the arm winds up; `at` is asked for the hand's place every frame.
static func gather(layer: Node, at: Callable, e: String, dur: float, big := false) -> void:
	if not ElemFx._ok(layer):
		return
	var h := _hues(e)
	var n := Node2D.new()
	layer.add_child(n)
	n.position = at.call()
	var k := 1.5 if big else 1.0
	var p := CPUParticles2D.new()      # motes pulled in from all round
	p.amount = Gfx.particles(int(30 * k))
	p.lifetime = 0.32
	p.texture = ElemFx._glow()
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_SPHERE_SURFACE
	p.emission_sphere_radius = 74.0 * k
	p.gravity = Vector2.ZERO
	p.radial_accel_min = -1500.0 * k
	p.radial_accel_max = -1100.0 * k
	p.tangential_accel_min = 260.0
	p.tangential_accel_max = 520.0
	p.initial_velocity_max = 10.0
	p.scale_amount_min = 0.05
	p.scale_amount_max = 0.15
	var ramp := Gradient.new()
	ramp.colors = PackedColorArray([Color(h[1], 0.0), h[1], h[0]])
	ramp.offsets = PackedFloat32Array([0.0, 0.4, 1.0])
	p.color_ramp = ramp
	p.material = ElemFx._additive()
	n.add_child(p)
	var g := Sprite2D.new()
	g.texture = ElemFx._glow()
	g.material = ElemFx._additive()
	g.modulate = Color(h[1], 0.0)
	n.add_child(g)
	if big:
		BlowFx.mark(n, 3, Vector2(0, -34), Vector2(250, 250), 0.0, dur + 0.25, h[0], h[1], {"a": 0.62})   # above him: the face stays to be seen
	var lid := "gather%d" % n.get_instance_id()
	var tw := n.create_tween()
	tw.tween_method(func(t: float) -> void:
		n.position = at.call()
		g.modulate.a = 0.75 * t
		g.scale = Vector2.ONE * (0.25 + 0.95 * k * t * t) * randf_range(0.93, 1.07)
		if RoomLight.active:
			RoomLight.fx_set(lid, n.global_position, h[1], 0.9 * t * k, 300.0), 0.0, 1.0, maxf(0.05, dur))
	tw.tween_callback(func() -> void:
		p.emitting = false
		RoomLight.fx_clear(lid))
	tw.tween_property(g, "modulate:a", 0.0, 0.12)
	tw.tween_interval(0.35)
	tw.tween_callback(n.queue_free)

## Crosses from the hand to the target; awaitable, and ends as it strikes.
static func fly(layer: Node, from: Vector2, to: Vector2, e: String, big := false) -> void:
	if not ElemFx._ok(layer):
		return
	var h := _hues(e)
	var k := 1.5 if big else 1.0
	var way := (to - from).normalized()
	var L := from.distance_to(to)
	# the hand kicks: a flash and a torn burst thrown forward
	if e != "lightning":
		BlowFx.mark(layer, 1, from, Vector2(260, 190) * k, way.angle(), 0.3, h[0], h[1], {"ink": h[2], "way": 0.9})
	Vfx.glow(layer, from, h[1], 1.1 * k, 320.0, 0.16)
	match e:
		"lightning":
			# a feeler runs out, the air holds, then the stroke; it comes to ground behind the foe
			for i in 3:
				ElemFx.arc(layer, from, from.lerp(to, 0.35 + 0.2 * i) + Vector2(0, randf_range(-46, 46)), h[1], {"flicks": 1, "w": 1.2, "jag": 0.2, "delay": 0.02 * i, "fork": false})
			await layer.get_tree().create_timer(0.09).timeout
			if not ElemFx._ok(layer):
				return
			ElemFx.arc(layer, from, to, h[1], {"flicks": 2, "w": 3.4 * k, "jag": 0.09, "gap": 0.075})
			for i in (3 if big else 1):
				ElemFx.arc(layer, from.lerp(to, randf_range(0.2, 0.85)), to + Vector2(randf_range(-90, 90), randf_range(60, 130)), h[1], {"flicks": 1, "w": 1.6, "jag": 0.2, "delay": 0.05 * i, "fork": false})
			ElemFx.glow(layer, to, h[1], 14.0, 80.0 * k, 0.22, true, 1.0, 0.6)
			BlowFx.mark(layer, 6, to, Vector2(260, 280) * k, randf() * TAU, 0.55, h[1], h[1], {"ink": h[0]})      # it runs over him in burning veins
			BlowFx.sparks(layer, to, Vector2(way.x * 0.4, -1), int(22 * k), h[1], 0.9)
			Vfx.glow(layer, to, h[0], 1.7 * k, 620.0, 0.2)
			return
		"water":
			var s := Stream.new()
			s.a = from
			s.b = to
			s.k = k
			layer.add_child(s)
			await layer.get_tree().create_timer(s.reach).timeout
			return
		"frost":
			var n := 9 if big else 6
			var dur := clampf(L / 2300.0, 0.2, 0.34)
			for i in n:
				_splinter(layer, from, to, h, i, n, dur, k)
			ElemFx.spray(layer, from, [Color(1, 1, 1, 0.5), Color(h[1], 0.35), Color(h[1], 0.0)], {"n": 16, "life": 0.7, "puff": true, "dir": way, "spread": 20.0, "vmin": 80.0, "vmax": 460.0, "damp": 300.0, "size": 0.6, "grow": 2.0})
			await layer.get_tree().create_timer(dur + 0.09).timeout
			return
		"void":
			# it does not cross the space between
			var hops := 4
			for i in hops:
				var at := from.lerp(to, float(i + 1) / hops) + Vector2(0, (randf_range(-54, 54) if i < hops - 1 else 0.0))
				BlowFx.mark(layer, 1, at, Vector2(120, 120) * k * (0.8 + 0.25 * i), randf() * TAU, 0.34, Color("050208"), Color("1a0a2e"), {"ink": Color("8a4ce0")})
				ElemFx.spray(layer, at, [Color(h[0], 0.0), h[1], Color("0a0412")], {"n": 14, "life": 0.3, "r": 60.0 * k, "radial": -900.0, "vmin": 0.0, "vmax": 12.0, "size": 0.12, "explode": 0.7})
				Vfx.glow(layer, at, h[1], 0.8, 260.0, 0.14)
				await layer.get_tree().create_timer(0.062).timeout
				if not ElemFx._ok(layer):
					return
			return
	var dur := clampf(L / (1500.0 if e == "toxin" else 2000.0), 0.24, 0.46)
	var node := Node2D.new()
	node.position = from
	layer.add_child(node)
	var trail := CPUParticles2D.new()
	trail.local_coords = false
	trail.amount = Gfx.particles(int(46 * k))
	trail.lifetime = 0.42
	trail.texture = ElemFx._puff()
	trail.spread = 28.0
	trail.direction = -way
	trail.initial_velocity_min = 20.0
	trail.initial_velocity_max = 110.0
	trail.angle_max = 360.0
	trail.gravity = Vector2(0, -90) if e == "fire" else Vector2(0, 520)
	trail.scale_amount_min = 0.18 * k
	trail.scale_amount_max = 0.5 * k
	trail.emission_shape = CPUParticles2D.EMISSION_SHAPE_SPHERE
	trail.emission_sphere_radius = 12.0 * k
	var ramp := Gradient.new()
	ramp.offsets = PackedFloat32Array([0.0, 0.25, 0.6, 1.0])
	ramp.colors = PackedColorArray([h[0], h[1], Color(h[2], 0.7), Color(h[3], 0.0)])
	trail.color_ramp = ramp
	node.add_child(trail)
	var bodies: Array = []
	var sizes := [Vector2(96, 210), Vector2(60, 150)] if e == "fire" else ([Vector2(56, 260), Vector2(46, 230), Vector2(38, 200)] if e == "water" else [Vector2(96, 130)])
	for sz in sizes:
		var b := body(e, (sz as Vector2) * k)
		node.add_child(b)
		bodies.append(b)
	var heart := Sprite2D.new()
	heart.texture = ElemFx._glow()
	heart.modulate = h[0]
	heart.material = ElemFx._additive()
	heart.scale = Vector2.ONE * 0.5 * k
	node.add_child(heart)
	var up := -190.0 if e == "toxin" else (-50.0 if e == "fire" else -20.0)
	var mid := (from + to) * 0.5 + Vector2(0, up)
	var lid := "spell%d" % node.get_instance_id()
	var side := way.orthogonal()
	var tw := node.create_tween()
	tw.tween_method(func(t: float) -> void:
		var x := t * t * (1.6 - 0.6 * t)            # it leaves heavily and arrives fast
		var here := from.lerp(mid, x).lerp(mid.lerp(to, x), x)
		var nx := minf(1.0, x + 0.02)
		var next := from.lerp(mid, nx).lerp(mid.lerp(to, nx), nx)
		var dir := (next - here).angle() if next != here else way.angle()
		node.position = here
		for i in bodies.size():
			var b: ColorRect = bodies[i]
			# the tongues stream out behind: a body stands on its root and reaches up, so up is turned to face back
			b.rotation = dir - PI / 2.0 + (0.0 if e != "water" else 0.5 * sin(t * 22.0 + i * 2.1))
			b.position = -b.pivot_offset + (side * sin(t * 24.0 + i * 2.1) * 20.0 * k if e == "water" else Vector2.ZERO)
			(b.material as ShaderMaterial).set_shader_parameter("clock", t * dur * 3.0 + i)
		heart.scale = Vector2.ONE * 0.5 * k * randf_range(0.85, 1.15)
		if RoomLight.active:
			RoomLight.fx_set(lid, node.global_position, h[1], 1.3 * k, 420.0), 0.0, 1.0, dur)
	tw.tween_callback(func() -> void:
		trail.emitting = false
		heart.visible = false
		for b in bodies:
			b.visible = false
		RoomLight.fx_clear(lid))
	tw.tween_interval(0.5)
	tw.tween_callback(node.queue_free)
	await layer.get_tree().create_timer(dur).timeout

## One of a volley of ice splinters: thrown wide, it turns its point in the air and comes in.
static func _splinter(layer: Node, from: Vector2, to: Vector2, h: Array, i: int, n: int, dur: float, k: float) -> void:
	var s := Node2D.new()
	layer.add_child(s)
	s.position = from
	var ln := randf_range(26.0, 44.0) * k
	var a := Polygon2D.new()
	a.polygon = PackedVector2Array([Vector2(ln, 0), Vector2(-ln * 0.2, -ln * 0.17), Vector2(-ln * 0.75, 0), Vector2(-ln * 0.2, ln * 0.17)])
	a.color = Color(h[2]).lerp(h[1], 0.5)
	s.add_child(a)
	var lit := Polygon2D.new()     # the facet the light catches
	lit.polygon = PackedVector2Array([Vector2(ln, 0), Vector2(-ln * 0.2, -ln * 0.17), Vector2(-ln * 0.75, 0)])
	lit.color = Color(1, 1, 1, 0.85)
	s.add_child(lit)
	var rim := Line2D.new()
	rim.points = a.polygon
	rim.closed = true
	rim.width = 2.0
	rim.default_color = Color(h[3], 0.85)
	s.add_child(rim)
	var spread := (float(i) / maxf(1.0, n - 1) - 0.5) * 2.0
	var ctrl := from.lerp(to, 0.42) + Vector2(0, spread * 150.0 - 30.0)
	var end := to + Vector2(randf_range(-16, 16), spread * 34.0)
	var tw := s.create_tween()
	tw.tween_interval(0.012 * i)
	tw.tween_method(func(t: float) -> void:
		var x := t * t * (2.0 - t)
		var here := from.lerp(ctrl, x).lerp(ctrl.lerp(end, x), x)
		s.rotation = (here - s.position).angle() if here.distance_to(s.position) > 0.5 else (ctrl - from).angle()
		s.position = here, 0.0, 1.0, dur)
	tw.tween_callback(func() -> void:
		ElemFx.shards(layer, end, h[1], 3, {"dir": (to - from).angle() + PI, "spread": 1.2, "vmin": 120.0, "vmax": 360.0, "smax": 8.0})
		s.queue_free())

## Water thrown from a hand: one body of it that leaves the hand, winds through the air and breaks on whoever it meets. Its edge is ragged, foam
## runs along its back and it rains as it goes (2026-12-30: it had been straight blades, and read as ice).
class Stream extends Node2D:
	var a := Vector2.ZERO
	var b := Vector2.ZERO
	var k := 1.0
	var t := 0.0
	var reach := 0.3
	var rng := RandomNumberGenerator.new()
	var drops: Array = []       # [place, speed, size, age]
	var seed0 := 0.0
	const LAST := 0.42          # how long it goes on pouring after the head of it has struck

	func _ready() -> void:
		rng.randomize()
		seed0 = rng.randf() * 50.0
		reach = clampf(a.distance_to(b) / 1700.0, 0.26, 0.46)

	func _on(s: float) -> Vector2:
		var mid := (a + b) * 0.5 + Vector2(0, -46.0 - a.distance_to(b) * 0.07)
		var p := a.lerp(mid, s).lerp(mid.lerp(b, s), s)
		var side := (b - a).orthogonal().normalized()
		var free := sin(PI * clampf(s, 0.0, 1.0))      # held at the hand and at the body, loose between
		return p + side * free * (sin(s * 9.0 - t * 17.0 + seed0) * 13.0 + sin(s * 17.0 - t * 27.0) * 5.0) * k

	static func _n(x: float) -> float:
		var i := floorf(x)
		var f := x - i
		f = f * f * (3.0 - 2.0 * f)
		return lerpf(fposmod(sin(i * 127.1) * 43758.5453, 1.0), fposmod(sin((i + 1.0) * 127.1) * 43758.5453, 1.0), f)

	func _process(delta: float) -> void:
		t += delta
		if t > reach + LAST + 0.6:
			queue_free()
			return
		var head := clampf(t / reach, 0.0, 1.0)
		var tail := clampf((t - LAST) / reach, 0.0, 1.0)
		if head > tail:
			for i in Gfx.particles(3):
				var s := rng.randf_range(tail, head)
				drops.append([_on(s) + Vector2(0, 6), Vector2(rng.randf_range(-40, 90) * signf(b.x - a.x), rng.randf_range(-150, 30)), rng.randf_range(1.8, 5.5) * k, 0.0])
			if head >= 1.0:       # where it breaks on them
				for i in Gfx.particles(4):
					var w := rng.randf_range(-PI, 0.0) + rng.randf_range(-0.3, 0.3)
					drops.append([b, Vector2(cos(w), sin(w)) * rng.randf_range(110.0, 390.0), rng.randf_range(2.0, 6.0) * k, 0.0])
		for d in drops:
			d[3] += delta
			d[1] += Vector2(0, 1150) * delta
			d[0] += d[1] * delta
		drops = drops.filter(func(d): return float(d[3]) < 0.55)
		queue_redraw()

	func _draw() -> void:
		var head := clampf(t / reach, 0.0, 1.0)
		var tail := clampf((t - LAST) / reach, 0.0, 1.0)
		if head - tail > 0.02:
			var n := 44
			var mid: Array = []
			var up: Array = []
			var dn: Array = []
			for i in n + 1:
				var s := lerpf(tail, head, float(i) / n)
				var p := _on(s)
				var dir := (_on(minf(1.0, s + 0.012)) - _on(maxf(0.0, s - 0.012))).normalized()
				var side := Vector2(dir.y, -dir.x)
				if side.y > 0.0:
					side = -side      # "up" is the side toward the ceiling
				var ends := smoothstep(0.0, 0.1, float(i) / n) * (1.0 - 0.75 * smoothstep(0.93, 1.0, float(i) / n))
				var w := (4.0 + 15.0 * pow(_n(s * 8.0 - t * 12.0 + seed0), 1.6) + 9.0 * smoothstep(0.6, 0.95, float(i) / n)) * 0.72 * k * maxf(0.12, ends)
				mid.append(p)
				# its back stands up in crests that run along it; underneath it hangs in threads
				up.append(side * (w + 19.0 * k * ends * pow(_n(s * 19.0 - t * 21.0 + 7.0), 3.0)) + dir * 13.0 * k * ends * pow(_n(s * 19.0 - t * 21.0 + 7.0), 3.0))
				dn.append(-side * (w * 0.8 + 22.0 * k * ends * pow(_n(s * 23.0 - t * 15.0 + 31.0), 4.0)) - dir * 10.0 * k * ends * pow(_n(s * 23.0 - t * 15.0 + 31.0), 4.0))
			_band(mid, up, dn, 1.0, 1.0, 2.6, Color("0a161b"))
			_band(mid, up, dn, 1.0, 1.0, 0.0, Color("1b3d49"))
			_band(mid, up, dn, 0.72, 0.42, 0.0, Color("2a5866"))
			_band(mid, up, dn, 0.62, -0.02, 0.0, Color("4f8794"))
			_band(mid, up, dn, 0.98, -0.72, 0.0, Color("c4d9d6"))      # the foam on its back
			for q in 5:      # long threads of light and dark drawn out along it
				var i0 := int(fposmod(q * 0.23 + t * (0.9 + 0.17 * q), 1.0) * (n - 8))
				var line := PackedVector2Array()
				for i in range(i0, mini(n, i0 + 7 + q * 2)):
					var f := [-0.35, 0.25, 0.5, -0.05, 0.4][q] as float
					line.append((mid[i] as Vector2) + ((up[i] as Vector2) * f if f >= 0.0 else (dn[i] as Vector2) * -f))
				if line.size() > 2:
					draw_polyline(line, [Color("122d37"), Color("93bcc0"), Color("d5e6e2"), Color("18363f"), Color("7fb0b6")][q], 1.7 * k, true)
			# the head of it is all foam, turning over
			var at: Vector2 = mid[n]
			var fwd := (_on(head) - _on(maxf(0.0, head - 0.03))).normalized()
			for pass_i in 4:
				for q in 11:
					var u := fposmod(q * 0.381 + t * 2.6, 1.0)
					var ang := q * 2.4 + t * 9.0
					var c := at - fwd * (30.0 * u - 7.0) * k + Vector2(cos(ang), sin(ang)) * (5.0 + 6.0 * u) * k
					var rad := (4.5 + 7.5 * _n(q * 5.3 + 2.0)) * (1.0 - 0.45 * absf(u * 2.0 - 1.0)) * 0.72 * k
					match pass_i:
						0:
							draw_circle(c, rad + 2.0, Color("0a161b"))
						1:
							draw_circle(c, rad, Color("2a5866"))
						2:
							draw_circle(c + Vector2(-0.12, -0.2) * rad, rad * 0.78, Color("7fb0b6"))
						3:
							draw_circle(c + Vector2(-0.2, -0.36) * rad, rad * 0.5, Color("dbeae6"))
		for d in drops:
			var fade := 1.0 - smoothstep(0.35, 0.55, float(d[3]))
			var v: Vector2 = d[1]
			var long := v.normalized() * minf(12.0, v.length() * 0.018)
			draw_line((d[0] as Vector2) - long, d[0], Color("0a161b", fade), float(d[2]) + 1.8, true)
			draw_circle(d[0], float(d[2]) * 0.5 + 0.9, Color("0a161b", fade))
			draw_line((d[0] as Vector2) - long * 0.8, d[0], Color("6fa3ac", fade), float(d[2]), true)
			draw_circle(d[0], float(d[2]) * 0.5, Color("a3c7c8", fade))

	## A strip of it, from `hi` of the way to its upper edge down to `lo` of the way to its lower one (less than nothing: above the middle).
	func _band(mid: Array, up: Array, dn: Array, hi: float, lo: float, grow: float, c: Color) -> void:
		var pts := PackedVector2Array()
		var idx := PackedInt32Array()
		for i in mid.size():
			var u: Vector2 = up[i]
			var d: Vector2 = dn[i]
			pts.append((mid[i] as Vector2) + u * hi + u.normalized() * grow)
			pts.append((mid[i] as Vector2) + (d * lo if lo >= 0.0 else u * -lo) + d.normalized() * grow)
			if i > 0:
				var j := i * 2
				idx.append_array([j - 2, j - 1, j, j - 1, j + 1, j])
		var cols := PackedColorArray([])
		cols.resize(pts.size())
		cols.fill(c)
		RenderingServer.canvas_item_add_triangle_array(get_canvas_item(), idx, pts, cols)
