class_name ElemFx
extends RefCounted
## The six courses' hits and the fifteen Conjunctions (quality pass, 2026-12-04). A Conjunction plays in beats over about a second, built
## from a few layered pieces: soft glows (added light for fire, lightning and frost flashes), drifting smoke and steam,
## shards and droplets thrown on real arcs, crawling arcs of lightning, ground pools and rings flattened onto the floor.
## Everything spawns on `layer` and frees itself. Called from Vfx.element, Vfx.bolt and Vfx.conjunction.

const ICE := Color("d8eef6")
const ICE_D := Color("7fb0c8")
const STEAM := Color(0.93, 0.93, 0.95)
const EMBER := Color("ffcf6a")
const VOID_D := Color("1a0f26")
const VIOLET := Color("8a5cc8")
const VENOM := Color("8fbf3a")
const VENOM_D := Color("3e5a1c")

static var _glow_tex: Texture2D
static var _puff_tex: Texture2D
static var _flame_tex: Texture2D
static var _add: CanvasItemMaterial

static func _glow() -> Texture2D:
	if _glow_tex == null:
		var g := GradientTexture2D.new()
		g.width = 128
		g.height = 128
		g.fill = GradientTexture2D.FILL_RADIAL
		g.fill_from = Vector2(0.5, 0.5)
		g.fill_to = Vector2(0.5, 0.0)
		var gr := Gradient.new()
		gr.offsets = PackedFloat32Array([0.0, 0.25, 0.6, 1.0])
		gr.colors = PackedColorArray([Color(1, 1, 1, 1), Color(1, 1, 1, 0.75), Color(1, 1, 1, 0.22), Color(1, 1, 1, 0)])
		g.gradient = gr
		_glow_tex = g
	return _glow_tex

## A soft, lumpy blob for smoke, steam and spores (noise in the alpha, so puffs never read as discs).
static func _puff() -> Texture2D:
	if _puff_tex == null:
		var n := FastNoiseLite.new()
		n.seed = 7
		n.frequency = 0.09
		var img := Image.create(64, 64, false, Image.FORMAT_RGBA8)
		for y in 64:
			for x in 64:
				var d := Vector2(x - 31.5, y - 31.5).length() / 32.0
				var a: float = clamp(1.0 - d, 0.0, 1.0)
				a = a * a * (0.55 + 0.45 * (n.get_noise_2d(x, y) * 0.5 + 0.5))
				img.set_pixel(x, y, Color(1, 1, 1, clamp(a * 1.6, 0.0, 1.0)))
		_puff_tex = ImageTexture.create_from_image(img)
	return _puff_tex

## A tongue of flame: wide soft base, tapering tip. Drawn tip-down because particles align their +Y to their velocity.
static func _flame() -> Texture2D:
	if _flame_tex == null:
		var img := Image.create(32, 64, false, Image.FORMAT_RGBA8)
		for y in 64:
			var v := y / 63.0
			var hw: float = 14.0 * pow(1.0 - v, 0.55) * smoothstep(0.0, 0.18, v + 0.04)
			for x in 32:
				var a := 0.0
				if hw > 0.01:
					a = clamp(1.0 - abs(x - 15.5) / hw, 0.0, 1.0)
				a = pow(a, 1.3) * (1.0 - v * 0.25)
				img.set_pixel(x, y, Color(1, 1, 1, a))
		_flame_tex = ImageTexture.create_from_image(img)
	return _flame_tex

static func _additive() -> CanvasItemMaterial:
	if _add == null:
		_add = CanvasItemMaterial.new()
		_add.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	return _add

static func _ok(layer: Node) -> bool:
	return is_instance_valid(layer) and layer.is_inside_tree()

static func _wait(layer: Node, t: float) -> void:
	if not _ok(layer):
		return
	await layer.get_tree().create_timer(t).timeout

static func _free_after(n: Node, t: float) -> void:
	var tw := n.create_tween()
	tw.tween_interval(t)
	tw.tween_callback(n.queue_free)

# ------------------------------------------------------------------ pieces
## A soft light that swells and fades. squash < 1 flattens it onto the floor.
static func glow(layer: Node, pos: Vector2, col: Color, r0: float, r1: float, dur: float, add := true, squash := 1.0, peak := 1.0) -> void:
	if not _ok(layer):
		return
	var s := Sprite2D.new()
	s.texture = _glow()
	s.position = pos
	s.modulate = Color(col, 0.0)
	if add:
		s.material = _additive()
	var k := 1.0 / 64.0
	s.scale = Vector2(r0 * k, r0 * k * squash)
	layer.add_child(s)
	var tw := s.create_tween().set_parallel(true)
	tw.tween_property(s, "scale", Vector2(r1 * k, r1 * k * squash), dur).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tw.tween_property(s, "modulate:a", peak, dur * 0.2)
	tw.chain().tween_property(s, "modulate:a", 0.0, dur * 0.8).set_ease(Tween.EASE_IN)
	_free_after(s, dur + 0.05)

## Particles from a texture, with a colour ramp and a size curve (grow, then thin away).
static func spray(layer: Node, pos: Vector2, cols: Array, o := {}) -> CPUParticles2D:
	if not _ok(layer):
		return null
	var p := CPUParticles2D.new()
	p.position = pos
	p.amount = Gfx.particles(int(o.get("n", 24)))
	p.lifetime = float(o.get("life", 0.7))
	p.one_shot = true
	p.explosiveness = float(o.get("explode", 0.9))
	p.texture = _puff() if o.get("puff", false) else _glow()
	if o.get("flame", false):
		p.texture = _flame()
		p.particle_flag_align_y = true
	p.direction = o.get("dir", Vector2(0, -1))
	p.spread = float(o.get("spread", 180.0))
	p.initial_velocity_min = float(o.get("vmin", 40.0))
	p.initial_velocity_max = float(o.get("vmax", 160.0))
	p.gravity = o.get("grav", Vector2.ZERO)
	p.damping_min = float(o.get("damp", 0.0))
	p.damping_max = float(o.get("damp", 0.0)) * 1.4
	p.radial_accel_min = float(o.get("radial", 0.0))
	p.radial_accel_max = float(o.get("radial", 0.0))
	p.tangential_accel_min = float(o.get("tang", 0.0))
	p.tangential_accel_max = float(o.get("tang", 0.0)) * 1.3
	p.angle_min = 0.0
	p.angle_max = 360.0 if o.get("puff", false) else 0.0
	p.angular_velocity_min = -float(o.get("spin", 0.0))
	p.angular_velocity_max = float(o.get("spin", 0.0))
	var sz: float = float(o.get("size", 0.25))
	p.scale_amount_min = sz * 0.6
	p.scale_amount_max = sz
	var sc := Curve.new()
	var grow: float = float(o.get("grow", 1.0))
	sc.add_point(Vector2(0.0, 1.0 if grow <= 1.0 else 0.45))
	sc.add_point(Vector2(0.5, 1.0))
	sc.add_point(Vector2(1.0, 0.25 if grow <= 1.0 else 1.0))
	p.scale_amount_curve = sc
	var ramp := Gradient.new()
	var cs := PackedColorArray()
	var off := PackedFloat32Array()
	for i in cols.size():
		cs.append(cols[i])
		off.append(float(i) / max(1, cols.size() - 1))
	ramp.offsets = off
	ramp.colors = cs
	p.color_ramp = ramp
	if o.has("r"):
		p.emission_shape = CPUParticles2D.EMISSION_SHAPE_SPHERE
		p.emission_sphere_radius = float(o.r)
	if o.has("box"):
		p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
		p.emission_rect_extents = o.box
	if o.get("add", false):
		p.material = _additive()
	layer.add_child(p)
	p.emitting = true
	_free_after(p, p.lifetime + 0.4)
	return p

## Small flat pieces (ice, glass, sparks of slag) thrown on ballistic arcs, turning as they fly.
static func shards(layer: Node, pos: Vector2, col: Color, n: int, o := {}) -> void:
	if not _ok(layer):
		return
	for i in n:
		var poly := Polygon2D.new()
		var s: float = randf_range(float(o.get("smin", 4.0)), float(o.get("smax", 10.0)))
		poly.polygon = PackedVector2Array([Vector2(0, -s * 1.6), Vector2(s * 0.6, s * 0.4), Vector2(-s * 0.5, s * 0.7)])
		poly.polygon = PackedVector2Array([Vector2(randf_range(-0.2, 0.2) * s, -s * randf_range(1.2, 1.9)), Vector2(s * randf_range(0.35, 0.7), -s * 0.1), Vector2(s * randf_range(0.2, 0.5), s * 0.6), Vector2(-s * randf_range(0.3, 0.6), s * randf_range(0.4, 0.8))])
		poly.color = col.darkened(randf_range(0.1, 0.45))
		var lit := Polygon2D.new()      # one face catches the light, and ink holds the edge
		lit.polygon = PackedVector2Array([poly.polygon[0], poly.polygon[1], Vector2.ZERO])
		lit.color = col.lerp(Color.WHITE, 0.45)
		poly.add_child(lit)
		var edge := Line2D.new()
		edge.points = poly.polygon
		edge.closed = true
		edge.width = 1.4
		edge.default_color = Color(col.darkened(0.82), 0.9)
		poly.add_child(edge)
		poly.position = pos + Vector2(randf_range(-8, 8), randf_range(-8, 8))
		poly.rotation = randf() * TAU
		if o.get("add", false):
			poly.material = _additive()
		layer.add_child(poly)
		var a: float = float(o.get("dir", -PI / 2)) + randf_range(-1, 1) * float(o.get("spread", PI))
		var v := Vector2.from_angle(a) * randf_range(float(o.get("vmin", 120.0)), float(o.get("vmax", 320.0)))
		var g: float = float(o.get("grav", 700.0))
		var dur: float = randf_range(0.45, float(o.get("life", 0.8)))
		var p0 := poly.position
		var spin := randf_range(-9, 9)
		var r0 := poly.rotation
		var tw := poly.create_tween().set_parallel(true)
		tw.tween_method(func(t: float) -> void:
			poly.position = p0 + v * t + Vector2(0, 0.5 * g * t * t)
			poly.rotation = r0 + spin * t, 0.0, dur, dur)
		tw.tween_property(poly, "modulate:a", 0.0, dur * 0.4).set_delay(dur * 0.6)
		_free_after(poly, dur + 0.05)

## A forked arc of lightning between two points: a wide soft glow under a bright core, re-struck a few times.
static func arc(layer: Node, from: Vector2, to: Vector2, col: Color, o := {}) -> void:
	if not _ok(layer):
		return
	var flicks: int = int(o.get("flicks", 2))
	var jag: float = float(o.get("jag", 0.16))
	var w: float = float(o.get("w", 3.0))
	for f in flicks:
		var side := (to - from).orthogonal().normalized()
		var L := from.distance_to(to)
		# broken the way lightning breaks (2026-12-30): halved and pushed aside, each half again by less, so it has long runs and small shivers
		var line: Array = [from, to]
		var amp := L * jag
		while line.size() < 33 and L / (line.size() - 1) > 9.0:
			var finer: Array = [line[0]]
			for q in range(1, line.size()):
				var at_mid: Vector2 = (line[q - 1] as Vector2).lerp(line[q], randf_range(0.36, 0.64))
				finer.append(at_mid + side * randf_range(-1.0, 1.0) * amp + (to - from).normalized() * randf_range(-0.3, 0.3) * amp)
				finer.append(line[q])
			line = finer
			amp *= 0.56
		var pts := PackedVector2Array(line)
		var n := pts.size() - 1
		# a pale burnt glow, the stroke's own dark edge, and a thin broken core (2026-12-30: it was a clean neon line)
		var thin := Curve.new()
		for q in 9:
			thin.add_point(Vector2(q / 8.0, randf_range(0.25, 1.0)))
		for k in 3:
			var l := Line2D.new()
			l.points = pts
			l.width = w * [4.5, 2.6, 1.25][k]
			l.width_curve = thin
			l.default_color = [Color(col, 0.2), Color("1b130a", 0.8), Color(1.0, 0.97, 0.88, 0.95).lerp(col, 0.3)][k]
			l.joint_mode = Line2D.LINE_JOINT_ROUND
			if k == 0:
				l.material = _additive()
			l.modulate.a = 0.0
			layer.add_child(l)
			var tw := l.create_tween()
			tw.tween_interval(f * float(o.get("gap", 0.07)) + float(o.get("delay", 0.0)))
			tw.tween_property(l, "modulate:a", 1.0, 0.01)
			tw.tween_interval(0.05)
			tw.tween_property(l, "modulate:a", 0.0, 0.12)
			_free_after(l, f * float(o.get("gap", 0.07)) + float(o.get("delay", 0.0)) + 0.35)
		# a short fork off the main bolt
		if o.get("fork", true) and n > 5:
			var at := pts[int(n * randf_range(0.35, 0.65))]
			var dir := (to - from).normalized().rotated(randf_range(-0.9, 0.9))
			var fl := Line2D.new()
			fl.points = PackedVector2Array([at, at + dir * L * 0.25 + side * randf_range(-10, 10), at + dir * L * 0.4])
			fl.width = w * 0.7
			fl.default_color = Color(1, 1, 1, 0.8).lerp(col, 0.4)
			fl.modulate.a = 0.0
			layer.add_child(fl)
			var tw2 := fl.create_tween()
			tw2.tween_interval(f * float(o.get("gap", 0.07)) + float(o.get("delay", 0.0)))
			tw2.tween_property(fl, "modulate:a", 1.0, 0.01)
			tw2.tween_interval(0.04)
			tw2.tween_property(fl, "modulate:a", 0.0, 0.1)
			_free_after(fl, f * float(o.get("gap", 0.07)) + float(o.get("delay", 0.0)) + 0.35)

## A ring on the floor (or in the air, squash 1): expands or contracts, thinning as it goes.
static func ring(layer: Node, pos: Vector2, col: Color, r0: float, r1: float, dur: float, w := 4.0, squash := 0.42, add := false) -> void:
	if not _ok(layer):
		return
	# a brushed ring (2026-12-30), not a clean ellipse: rough, broken, thinning as it dries
	var r := ColorRect.new()
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.size = Vector2(256, 256)
	r.pivot_offset = r.size * 0.5
	r.position = pos - r.size * 0.5
	var m := ShaderMaterial.new()
	m.shader = BlowFx.SH
	m.set_shader_parameter("kind", 5)
	m.set_shader_parameter("core", Color(col.lerp(Color.WHITE, 0.45), 1.0))
	m.set_shader_parameter("body", Color(col, 1.0))
	m.set_shader_parameter("ink", Color(col.darkened(0.7), 1.0))
	m.set_shader_parameter("seed", randf() * 30.0)
	r.material = m
	r.modulate.a = clampf(col.a * (0.65 + w * 0.07), 0.0, 1.0)
	layer.add_child(r)
	var tw := r.create_tween()
	tw.tween_method(func(t: float) -> void:
		var e := 1.0 - pow(1.0 - t, 3.0)
		var k: float = lerpf(r0, r1, e) / 110.0
		r.scale = Vector2(k, k * squash)
		m.set_shader_parameter("t", 0.3 + 0.7 * t), 0.0, 1.0, dur)
	_free_after(r, dur + 0.05)

## A flat pool on the floor that spreads, holds and soaks away.
static func pool(layer: Node, pos: Vector2, col: Color, r: float, dur: float, edge := Color(0, 0, 0, 0)) -> void:
	if not _ok(layer):
		return
	var poly := Polygon2D.new()
	var pts := PackedVector2Array()
	var n := FastNoiseLite.new()
	n.seed = randi()
	for i in 40:
		var a := TAU * i / 40.0
		var k := 1.0 + 0.18 * n.get_noise_1d(i * 6.0)
		pts.append(Vector2(cos(a) * k, sin(a) * k * 0.32))
	poly.polygon = pts
	poly.color = col
	poly.position = pos
	poly.scale = Vector2(r * 0.15, r * 0.15)
	layer.add_child(poly)
	if edge.a > 0.0:
		var l := Line2D.new()
		l.points = pts
		l.closed = true
		l.width = 0.035
		l.default_color = Color(edge, edge.a * 0.6)
		poly.add_child(l)
	var tw := poly.create_tween()
	tw.tween_property(poly, "scale", Vector2(r, r), dur * 0.3).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tw.tween_interval(dur * 0.35)
	tw.tween_property(poly, "modulate:a", 0.0, dur * 0.35)
	_free_after(poly, dur + 0.05)

## Crack lines spreading out from a point (ice splitting, the void tearing).
static func cracks(layer: Node, pos: Vector2, col: Color, n: int, length: float, dur: float, w := 2.0, squash := 1.0) -> void:
	if not _ok(layer):
		return
	for i in n:
		var a := TAU * i / n + randf_range(-0.3, 0.3)
		var pts := PackedVector2Array([Vector2.ZERO])
		var p := Vector2.ZERO
		var segs := 4
		for s in segs:
			var da := a + randf_range(-0.5, 0.5)
			p += Vector2(cos(da), sin(da) * squash) * length / segs * randf_range(0.7, 1.2)
			pts.append(p)
		var l := Line2D.new()
		l.points = PackedVector2Array([Vector2.ZERO, Vector2.ZERO])
		l.width = w
		l.default_color = col
		l.position = pos
		layer.add_child(l)
		var full := pts
		var tw := l.create_tween()
		tw.tween_method(func(t: float) -> void:
			var k := int(t * (full.size() - 1))
			var f := t * (full.size() - 1) - k
			var out := PackedVector2Array()
			for j in k + 1:
				out.append(full[j])
			if k + 1 < full.size():
				out.append(full[k].lerp(full[k + 1], f))
			l.points = out, 0.0, 1.0, dur * 0.25)
		tw.tween_interval(dur * 0.45)
		tw.tween_property(l, "modulate:a", 0.0, dur * 0.3)
		_free_after(l, dur + 0.05)

## Ice spikes growing up out of the floor round a point, then breaking.
static func spikes(layer: Node, feet: Vector2, n: int, r: float, h: float, col: Color, hold: float) -> void:
	if not _ok(layer):
		return
	for i in n:
		var a := PI * (0.05 + 0.9 * float(i) / maxi(1, n - 1))
		var base := feet + Vector2(cos(a) * r * (i % 2 * 0.25 + 0.85), -sin(a) * r * 0.28 + 6)
		var hh := h * randf_range(0.6, 1.1)
		var w := hh * randf_range(0.18, 0.26)
		var lean := (base.x - feet.x) / r * 0.35
		var poly := Polygon2D.new()
		var tip := Vector2(lean * hh, -hh)
		poly.polygon = PackedVector2Array([Vector2(-w, 0), tip, Vector2(w, 0)])
		poly.color = col.lerp(Color.WHITE, randf() * 0.3)
		poly.position = base
		poly.scale = Vector2(1, 0.01)
		var facet := Polygon2D.new()
		facet.polygon = PackedVector2Array([tip, Vector2(w, 0), Vector2(w * 0.15, 0)])
		facet.color = Color(ICE_D, 0.55)
		poly.add_child(facet)
		var edge := Line2D.new()
		edge.points = PackedVector2Array([Vector2(-w, 0), tip, Vector2(w, 0)])
		edge.width = 1.4
		edge.default_color = Color(1, 1, 1, 0.8)
		poly.add_child(edge)
		layer.add_child(poly)
		var tw := poly.create_tween()
		tw.tween_interval(i * 0.025)
		tw.tween_property(poly, "scale", Vector2(1, 1), 0.12).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		tw.tween_interval(hold)
		tw.tween_callback(func() -> void: shards(layer, base + Vector2(0, -hh * 0.5), col, 3, {"vmin": 60.0, "vmax": 160.0, "grav": 900.0, "smax": 7.0}))
		tw.tween_property(poly, "modulate:a", 0.0, 0.08)
		_free_after(poly, hold + 0.4 + i * 0.03)

## Small ice crystals that form on the target, hold, and break off.
static func crystals(layer: Node, pos: Vector2, col: Color, n: int, spread: Vector2, smin: float, smax: float, hold: float) -> void:
	if not _ok(layer):
		return
	for i in n:
		var c := Polygon2D.new()
		var s := randf_range(smin, smax)
		c.polygon = PackedVector2Array([Vector2(0, -s), Vector2(s * 0.42, 0), Vector2(0, s * 0.8), Vector2(-s * 0.42, 0)])
		c.color = col.lerp(Color.WHITE, randf() * 0.35)
		var edge := Line2D.new()
		edge.points = PackedVector2Array([Vector2(0, -s), Vector2(s * 0.42, 0), Vector2(0, s * 0.8)])
		edge.width = 1.2
		edge.default_color = Color(1, 1, 1, 0.85)
		c.add_child(edge)
		c.position = pos + Vector2(randf_range(-spread.x, spread.x), randf_range(-spread.y, spread.y))
		c.rotation = randf_range(-0.8, 0.8)
		c.scale = Vector2.ZERO
		layer.add_child(c)
		var tw := c.create_tween()
		tw.tween_interval(i * 0.03)
		tw.tween_property(c, "scale", Vector2.ONE, 0.12).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		tw.tween_interval(hold)
		tw.tween_property(c, "modulate:a", 0.0, 0.15)
		_free_after(c, hold + 0.4 + i * 0.03)

## Bubbles rising and popping (boiling, a toxic pool, the drowned).
static func bubbles(layer: Node, pos: Vector2, col: Color, n: int, spread: float, rise: float, dur: float) -> void:
	if not _ok(layer):
		return
	for i in n:
		var b := Line2D.new()
		var r := randf_range(3, 7)
		var pts := PackedVector2Array()
		for k in 13:
			var a := TAU * k / 12.0
			pts.append(Vector2(cos(a), sin(a)) * r)
		b.points = pts
		b.width = randf_range(1.0, 2.4)
		b.default_color = col.darkened(randf_range(0.15, 0.5))
		b.position = pos + Vector2(randf_range(-spread, spread), randf_range(-spread * 0.2, spread * 0.2))
		b.modulate.a = 0.0
		layer.add_child(b)
		var d := randf_range(0.1, dur * 0.5)
		var tw := b.create_tween()
		tw.tween_interval(d)
		tw.tween_property(b, "modulate:a", 1.0, 0.05)
		tw.parallel().tween_property(b, "position:y", b.position.y - rise * randf_range(0.5, 1.0), dur * 0.5)
		tw.tween_property(b, "scale", Vector2(1.6, 1.6), 0.06)
		tw.parallel().tween_property(b, "modulate:a", 0.0, 0.06)
		_free_after(b, d + dur * 0.5 + 0.2)

## Falling streaks (a weight of water coming down, rain of ash).
static func streaks(layer: Node, pos: Vector2, col: Color, n: int, width: float, height: float, dur: float) -> void:
	if not _ok(layer):
		return
	for i in n:
		var l := Line2D.new()
		var ln := randf_range(18, 40)
		l.points = PackedVector2Array([Vector2.ZERO, Vector2(0, ln)])
		l.width = randf_range(2.0, 4.0)
		l.default_color = col
		var x := randf_range(-width, width)
		l.position = pos + Vector2(x, -height - randf() * 30)
		layer.add_child(l)
		var tw := l.create_tween()
		tw.tween_interval(randf() * dur * 0.3)
		tw.tween_property(l, "position:y", pos.y - ln * 0.5, dur * 0.4).set_ease(Tween.EASE_IN)
		tw.tween_property(l, "modulate:a", 0.0, 0.05)
		_free_after(l, dur + 0.1)

# ------------------------------------------------------------------ the six courses' hits and the fifteen Conjunctions (scripts/elements.gd, 2026-12-30)
## A course landing on a target. Short (well under a second): several can land in one action.
static func element(layer: Node, pos: Vector2, e: String, big := false) -> void:
	if e in ["fire", "frost", "lightning", "water", "toxin", "void"]:
		Elements.hit(layer, pos, e, 1.45 if big else 1.0)
	else:
		Vfx.burst(layer, pos, Vfx.EL.get(e, Vfx.EL.physical), {"amount": 30 if big else 20})

static func play(layer: Node, pos: Vector2, key: String, feet: Vector2) -> void:
	await Elements.conj(layer, pos, key, feet if feet != Vector2.INF else pos + Vector2(0, 110))
