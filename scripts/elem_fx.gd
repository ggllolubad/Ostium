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
		var pts := PackedVector2Array()
		var n := int(clamp(from.distance_to(to) / 12.0, 5, 18))
		var side := (to - from).orthogonal().normalized()
		var L := from.distance_to(to)
		for i in n + 1:
			var t := float(i) / n
			var off := 0.0 if i == 0 or i == n else randf_range(-1, 1) * L * jag * sin(PI * t)
			pts.append(from.lerp(to, t) + side * off)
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

# ------------------------------------------------------------------ the six courses' hits
## A course landing on a target. Short (well under a second): several can land in one action.
static func element(layer: Node, pos: Vector2, e: String, big := false) -> void:
	var m := 1.5 if big else 1.0
	match e:
		"fire":
			_fire(layer, pos, m)
		"frost":
			_frost(layer, pos, m)
		"lightning":
			_lightning(layer, pos, m)
		"water":
			_water(layer, pos, m)
		"toxin":
			_toxin(layer, pos, m)
		"void":
			_void(layer, pos, m)
		_:
			Vfx.burst(layer, pos, Vfx.EL.get(e, Vfx.EL.physical), {"amount": int(20 * m)})

## Fire: a flash, a tongue of flame licking upward, embers, a breath of smoke.
static func _fire(layer: Node, pos: Vector2, m: float) -> void:
	var fire: Color = Vfx.EL.fire
	glow(layer, pos, fire, 14, 70 * m, 0.4, true, 1.0, 0.75)
	spray(layer, pos + Vector2(0, 14), [Color(1, 0.95, 0.75), fire, Color(0.55, 0.12, 0.04, 0.0)], {"n": int(26 * m), "flame": true, "box": Vector2(22 * m, 8), "dir": Vector2(0, -1), "spread": 18, "vmin": 120, "vmax": 230 * m, "grav": Vector2(0, -260), "damp": 80.0, "life": 0.5, "size": 0.9 * m, "explode": 0.55})
	spray(layer, pos + Vector2(0, 10), [Color(1, 0.97, 0.85), Color(fire, 0.0)], {"n": int(10 * m), "flame": true, "box": Vector2(12 * m, 6), "dir": Vector2(0, -1), "spread": 10, "vmin": 100, "vmax": 180 * m, "grav": Vector2(0, -200), "life": 0.35, "size": 0.55 * m, "explode": 0.6, "add": true})
	spray(layer, pos, [EMBER, fire, Color(fire, 0.0)], {"n": int(14 * m), "vmin": 90, "vmax": 260 * m, "damp": 160.0, "grav": Vector2(0, -90), "life": 0.8, "size": 0.05, "add": true})
	await _wait(layer, 0.18)
	spray(layer, pos + Vector2(0, -30), [Color(0.16, 0.11, 0.08, 0.0), Color(0.2, 0.14, 0.1, 0.4), Color(0, 0, 0, 0.0)], {"n": int(6 * m), "puff": true, "r": 14.0, "dir": Vector2(0, -1), "spread": 25, "vmin": 20, "vmax": 50, "grav": Vector2(0, -40), "life": 0.9, "size": 0.6 * m, "grow": 2.0, "explode": 0.5})

## Frost: the target rimes white, the ice cracks and chips fly, a cold mist sinks.
static func _frost(layer: Node, pos: Vector2, m: float) -> void:
	glow(layer, pos, ICE, 10, 60 * m, 0.3, true, 1.0, 0.6)
	ring(layer, pos, Color(ICE, 0.8), 8, 58 * m, 0.3, 2.5, 1.0)
	crystals(layer, pos, ICE.lerp(ICE_D, 0.2), int(6 * m), Vector2(26, 40) * m, 7, 14 * m, 0.22)
	cracks(layer, pos, Color(1, 1, 1, 0.95), int(5 * m), 40 * m, 0.5, 2.0)
	shards(layer, pos, ICE, int(8 * m), {"vmin": 120.0, "vmax": 280.0 * m, "grav": 900.0, "smax": 8.0, "life": 0.7})
	spray(layer, pos, [Color(1, 1, 1, 0.0), Color(1, 1, 1, 0.95), Color(ICE, 0.0)], {"n": int(16 * m), "r": 30.0 * m, "vmin": 10, "vmax": 40, "life": 0.7, "size": 0.05, "add": true, "explode": 0.6})
	spray(layer, pos + Vector2(0, 10), [Color(ICE, 0.0), Color(ICE, 0.4), Color(ICE, 0.0)], {"n": int(6 * m), "puff": true, "r": 20.0, "dir": Vector2(0, 1), "spread": 60, "vmin": 10, "vmax": 30, "grav": Vector2(0, 30), "life": 0.8, "size": 0.7 * m, "grow": 2.0, "explode": 0.6})

## Lightning: it strikes down out of the air, forks, and throws sparks off the target.
static func _lightning(layer: Node, pos: Vector2, m: float) -> void:
	var bolt: Color = Vfx.EL.lightning
	for i in int(2 * m):
		arc(layer, pos + Vector2(randf_range(-40, 40), -150), pos + Vector2(randf_range(-14, 14), randf_range(-14, 20)), bolt, {"flicks": 3, "w": 2.6, "jag": 0.14, "delay": i * 0.05})
	glow(layer, pos, bolt.lerp(Color.WHITE, 0.4), 10, 70 * m, 0.25, true, 1.0, 1.0)
	spray(layer, pos, [Color.WHITE, bolt, Color(bolt, 0.0)], {"n": int(20 * m), "vmin": 150, "vmax": 360 * m, "damp": 420.0, "grav": Vector2(0, 260), "life": 0.4, "size": 0.05, "add": true})
	await _wait(layer, 0.12)
	arc(layer, pos + Vector2(-26, -24), pos + Vector2(24, 18), bolt, {"flicks": 1, "w": 1.6, "jag": 0.35, "fork": false})

## Water: a splash thrown up off the target that falls back, a ripple, a little foam.
static func _water(layer: Node, pos: Vector2, m: float) -> void:
	var water: Color = Vfx.EL.water
	glow(layer, pos, water.lightened(0.2), 14, 60 * m, 0.3, false, 1.0, 0.35)
	spray(layer, pos, [water.lightened(0.6), water.lightened(0.2), Color(water, 0.0)], {"n": int(34 * m), "dir": Vector2(0, -1), "spread": 70, "vmin": 150, "vmax": 360 * m, "grav": Vector2(0, 950), "life": 0.65, "size": 0.2})
	for i in int(5 * m):
		var a := -PI / 2 + randf_range(-0.9, 0.9)
		var tip := pos + Vector2.from_angle(a) * randf_range(40, 70) * m
		var jet := Line2D.new()
		jet.points = PackedVector2Array([pos, pos.lerp(tip, 0.5) + Vector2(0, -8), tip])
		jet.width = 5.0
		var wc := Curve.new()
		wc.add_point(Vector2(0, 1))
		wc.add_point(Vector2(1, 0.2))
		jet.width_curve = wc
		jet.default_color = water.lightened(0.55)
		jet.scale = Vector2(1, 1)
		layer.add_child(jet)
		var tw := jet.create_tween()
		tw.tween_property(jet, "modulate:a", 0.0, 0.25).set_delay(0.08)
		_free_after(jet, 0.4)
	spray(layer, pos, [Color(1, 1, 1, 0.0), Color(water.lightened(0.7), 0.55), Color(water, 0.0)], {"n": int(6 * m), "puff": true, "r": 14.0, "vmin": 40, "vmax": 90, "damp": 120.0, "life": 0.4, "size": 0.7 * m, "grow": 2.0})
	shards(layer, pos, water.lightened(0.3), int(6 * m), {"vmin": 140.0, "vmax": 300.0 * m, "grav": 1000.0, "smin": 3.0, "smax": 5.0, "spread": 1.0, "life": 0.6})
	ring(layer, pos + Vector2(0, 40), water.lightened(0.35), 10, 62 * m, 0.5, 2.5)
	bubbles(layer, pos + Vector2(0, 14), Color(1, 1, 1, 0.8), int(4 * m), 22, 30, 0.5)

## Toxin: a puff of sickly gas, spat droplets, bubbles that burst.
static func _toxin(layer: Node, pos: Vector2, m: float) -> void:
	glow(layer, pos, VENOM, 14, 60 * m, 0.5, true, 1.0, 0.3)
	spray(layer, pos, [Color(VENOM, 0.0), Color(VENOM, 0.65), Color(VENOM_D, 0.0)], {"n": int(14 * m), "puff": true, "r": 26.0, "vmin": 20, "vmax": 70 * m, "grav": Vector2(0, -30), "damp": 40.0, "life": 1.0, "size": 0.95 * m, "grow": 2.0, "spin": 40.0, "explode": 0.85})
	spray(layer, pos, [VENOM.lightened(0.3), Color(VENOM, 0.0)], {"n": int(14 * m), "dir": Vector2(0, -1), "spread": 80, "vmin": 80, "vmax": 200 * m, "grav": Vector2(0, 700), "life": 0.5, "size": 0.07})
	bubbles(layer, pos + Vector2(0, 10), VENOM.lightened(0.4), int(6 * m), 30, 50, 0.8)

## Void: light and motes are pulled into the target, a dark hole closes, and it tears.
static func _void(layer: Node, pos: Vector2, m: float) -> void:
	spray(layer, pos, [Color(VIOLET, 0.0), VIOLET.lightened(0.4)], {"n": int(26 * m), "r": 70.0 * m, "radial": -300.0, "vmin": 0, "vmax": 10, "life": 0.35, "size": 0.06, "add": true, "explode": 0.9})
	glow(layer, pos, VIOLET, 80 * m, 10, 0.4, true, 1.0, 0.45)
	glow(layer, pos, VOID_D, 70 * m, 8, 0.4, false, 1.0, 0.9)
	spray(layer, pos, [Color(VOID_D, 0.0), Color(0.3, 0.16, 0.46, 0.85), Color(VOID_D, 0.0)], {"n": int(10 * m), "puff": true, "r": 60.0 * m, "radial": -240.0, "tang": 260.0, "vmin": 0, "vmax": 10, "life": 0.4, "size": 0.6 * m, "spin": 200.0, "explode": 0.9})
	ring(layer, pos, VIOLET, 80 * m, 6, 0.4, 3, 1.0)
	await _wait(layer, 0.3)
	glow(layer, pos, VIOLET, 6, 40 * m, 0.22, true, 1.0, 0.8)
	cracks(layer, pos, VOID_D, 4, 30 * m, 0.5, 2.5)

# ------------------------------------------------------------------ the fifteen
static func play(layer: Node, pos: Vector2, key: String, feet: Vector2) -> void:
	var ground := feet if feet != Vector2.INF else pos + Vector2(0, 110)
	match key:
		"void+water":
			await _drown(layer, pos, ground)
		"fire+frost":
			await _thermal_shock(layer, pos, ground)
		"fire+lightning":
			await _plasma(layer, pos, ground)
		"fire+water":
			await _scald(layer, pos, ground)
		"fire+toxin":
			await _combust(layer, pos, ground)
		"fire+void":
			await _hollow_flame(layer, pos, ground)
		"frost+lightning":
			await _lockdown(layer, pos, ground)
		"frost+water":
			await _freeze(layer, pos, ground)
		"frost+toxin":
			await _cryo_rot(layer, pos, ground)
		"frost+void":
			await _absolute_zero(layer, pos, ground)
		"lightning+water":
			await _electrocute(layer, pos, ground)
		"lightning+toxin":
			await _neurotoxin(layer, pos, ground)
		"lightning+void":
			await _discharge(layer, pos, ground)
		"toxin+water":
			await _toxic_pool(layer, pos, ground)
		"toxin+void":
			await _blight(layer, pos, ground)
		_:
			element(layer, pos, key.get_slice("+", 0), true)
			element(layer, pos, key.get_slice("+", 1), true)

## Drown: a weight of black water comes down over the target, pools at the feet and is pulled into a hole.
static func _drown(layer: Node, pos: Vector2, ground: Vector2) -> void:
	var water: Color = Vfx.EL.water
	streaks(layer, pos, water.darkened(0.2), 22, 34, 170, 0.35)
	spray(layer, pos + Vector2(0, -170), [Color(water.lightened(0.35), 0.9), Color(water, 0.85), Color(water.darkened(0.3), 0.0)], {"n": 22, "puff": true, "box": Vector2(34, 10), "dir": Vector2(0, 1), "spread": 8, "vmin": 320, "vmax": 460, "grav": Vector2(0, 900), "life": 0.38, "size": 0.9, "explode": 0.6, "spin": 60.0})
	glow(layer, pos + Vector2(0, -60), water.darkened(0.4), 30, 90, 0.4, false, 1.4, 0.55)
	await _wait(layer, 0.16)
	spray(layer, ground + Vector2(0, -6), [water.lightened(0.4), Color(water, 0.0)], {"n": 30, "dir": Vector2(0, -1), "spread": 70, "vmin": 120, "vmax": 300, "grav": Vector2(0, 900), "life": 0.6, "size": 0.12})
	pool(layer, ground, Color(water.darkened(0.45), 0.85), 64, 1.0, water.lightened(0.3))
	ring(layer, ground, water.lightened(0.3), 10, 80, 0.5, 4)
	await _wait(layer, 0.2)
	glow(layer, pos, VOID_D, 110, 8, 0.55, false, 1.0, 0.9)
	spray(layer, pos, [Color(water.lightened(0.2), 0.0), Color(water.darkened(0.1), 0.85), Color(VOID_D, 0.0)], {"n": 22, "puff": true, "r": 100.0, "radial": -260.0, "tang": 340.0, "vmin": 0, "vmax": 10, "life": 0.55, "size": 0.75, "spin": 220.0, "explode": 0.8})
	spray(layer, pos, [Color(VIOLET, 0.0), VIOLET.lightened(0.3), Color(VIOLET, 0.0)], {"n": 16, "r": 90.0, "radial": -300.0, "tang": 380.0, "vmin": 0, "vmax": 10, "life": 0.5, "size": 0.06, "add": true, "explode": 0.8})
	ring(layer, pos, VIOLET, 90, 6, 0.5, 3, 1.0)
	spray(layer, pos, [Color(water.lightened(0.5), 0.9), Color(water, 0.0)], {"n": 28, "r": 90.0, "radial": -260.0, "vmin": 0, "vmax": 10, "life": 0.5, "size": 0.1})
	bubbles(layer, pos + Vector2(0, 30), water.lightened(0.5), 9, 26, 120, 1.0)

## Thermal Shock: frost seizes the target, cracks run through the ice, and heat bursts out of the cracks as steam.
static func _thermal_shock(layer: Node, pos: Vector2, ground: Vector2) -> void:
	var fire: Color = Vfx.EL.fire
	glow(layer, pos, ICE, 40, 80, 0.3, true, 1.2, 0.6)
	ring(layer, pos, ICE, 90, 40, 0.18, 5, 1.0)
	await _wait(layer, 0.14)
	cracks(layer, pos, Color.WHITE, 7, 70, 0.6, 2.4)
	await _wait(layer, 0.1)
	glow(layer, pos, fire, 20, 110, 0.4, true, 1.0, 0.9)
	spray(layer, pos, [EMBER, fire, Color(fire.darkened(0.4), 0.0)], {"n": 40, "vmin": 160, "vmax": 360, "damp": 220.0, "life": 0.55, "size": 0.14, "add": true})
	shards(layer, pos, ICE, 14, {"vmin": 180.0, "vmax": 360.0, "grav": 800.0})
	await _wait(layer, 0.12)
	spray(layer, pos + Vector2(0, -10), [Color(STEAM, 0.0), Color(STEAM, 0.55), Color(STEAM, 0.0)], {"n": 18, "puff": true, "dir": Vector2(0, -1), "spread": 40, "vmin": 30, "vmax": 90, "grav": Vector2(0, -60), "damp": 20.0, "life": 1.3, "size": 1.3, "grow": 2.0, "explode": 0.5, "r": 30.0, "spin": 40.0})

## Plasma: a white-hot core forms, throws arcs in every direction, and bursts in sparks.
static func _plasma(layer: Node, pos: Vector2, ground: Vector2) -> void:
	var fire: Color = Vfx.EL.fire
	var bolt: Color = Vfx.EL.lightning
	glow(layer, pos, Color(1, 0.95, 0.85), 10, 60, 0.25, true, 1.0, 1.0)
	await _wait(layer, 0.12)
	for i in 7:
		var a := TAU * i / 7.0 + randf() * 0.6
		arc(layer, pos, pos + Vector2.from_angle(a) * randf_range(90, 150), bolt, {"flicks": 3, "w": 2.6, "delay": randf() * 0.08})
	glow(layer, pos, fire, 30, 150, 0.5, true, 1.0, 0.85)
	spray(layer, pos, [Color.WHITE, EMBER, Color(fire, 0.0)], {"n": 50, "vmin": 220, "vmax": 460, "damp": 380.0, "life": 0.45, "size": 0.1, "add": true})
	ring(layer, pos, EMBER, 10, 130, 0.35, 3, 1.0, true)
	await _wait(layer, 0.25)
	spray(layer, pos, [Color(fire.darkened(0.6), 0.5), Color(0.1, 0.08, 0.06, 0.0)], {"n": 10, "puff": true, "vmin": 20, "vmax": 50, "grav": Vector2(0, -40), "life": 0.9, "size": 0.9, "grow": 2.0, "r": 20.0})

## Scald: the water on the target flashes to a cloud of boiling steam.
static func _scald(layer: Node, pos: Vector2, ground: Vector2) -> void:
	var fire: Color = Vfx.EL.fire
	var water: Color = Vfx.EL.water
	spray(layer, pos, [water.lightened(0.3), Color(water, 0.0)], {"n": 26, "vmin": 140, "vmax": 300, "grav": Vector2(0, 700), "life": 0.5, "size": 0.12})
	glow(layer, pos, fire, 20, 90, 0.35, true, 1.0, 0.5)
	await _wait(layer, 0.06)
	spray(layer, pos + Vector2(0, 10), [Color(STEAM, 0.0), Color(STEAM, 0.85), Color(STEAM, 0.0)], {"n": 34, "puff": true, "dir": Vector2(0, -1), "spread": 70, "vmin": 60, "vmax": 170, "grav": Vector2(0, -90), "damp": 50.0, "life": 1.3, "size": 1.5, "grow": 2.0, "explode": 0.8, "r": 36.0, "spin": 50.0})
	bubbles(layer, pos + Vector2(0, 20), Color(1, 1, 1, 0.9), 8, 30, 60, 0.6)
	await _wait(layer, 0.3)
	spray(layer, pos + Vector2(0, -30), [Color(STEAM, 0.0), Color(STEAM, 0.4), Color(STEAM, 0.0)], {"n": 12, "puff": true, "dir": Vector2(0, -1), "spread": 30, "vmin": 30, "vmax": 70, "grav": Vector2(0, -50), "life": 1.2, "size": 1.6, "grow": 2.0, "explode": 0.3, "r": 26.0})

## Combust: the poison gathers as a green haze, catches, and goes up in a fireball that rolls into foul smoke.
static func _combust(layer: Node, pos: Vector2, ground: Vector2) -> void:
	var fire: Color = Vfx.EL.fire
	spray(layer, pos, [Color(VENOM, 0.0), Color(VENOM, 0.6), Color(VENOM, 0.0)], {"n": 16, "puff": true, "r": 50.0, "radial": -60.0, "vmin": 0, "vmax": 10, "life": 0.35, "size": 0.9, "explode": 1.0})
	await _wait(layer, 0.2)
	glow(layer, pos, fire.lerp(Color.WHITE, 0.3), 30, 120, 0.4, true, 1.0, 0.8)
	spray(layer, pos, [Color(1, 0.92, 0.65), fire, Color(0.45, 0.1, 0.03, 0.0)], {"n": 34, "puff": true, "r": 20.0, "vmin": 120, "vmax": 250, "damp": 280.0, "grav": Vector2(0, -170), "life": 0.65, "size": 1.0, "grow": 1.0, "spin": 90.0})
	spray(layer, pos + Vector2(0, 10), [Color(1, 0.95, 0.75), fire, Color(0.5, 0.1, 0.03, 0.0)], {"n": 16, "flame": true, "r": 24.0, "dir": Vector2(0, -1), "spread": 25, "vmin": 180, "vmax": 300, "grav": Vector2(0, -200), "life": 0.5, "size": 1.2, "explode": 0.7})
	spray(layer, pos, [EMBER, Color(fire, 0.0)], {"n": 30, "vmin": 200, "vmax": 420, "grav": Vector2(0, 300), "life": 0.7, "size": 0.08, "add": true})
	ring(layer, pos, EMBER, 20, 140, 0.35, 3, 1.0, true)
	await _wait(layer, 0.3)
	spray(layer, pos + Vector2(0, -20), [Color(VENOM_D.darkened(0.3), 0.0), Color(VENOM_D.darkened(0.4), 0.75), Color(0.08, 0.08, 0.05, 0.0)], {"n": 18, "puff": true, "dir": Vector2(0, -1), "spread": 60, "vmin": 30, "vmax": 80, "grav": Vector2(0, -70), "damp": 20.0, "life": 1.4, "size": 1.4, "grow": 2.0, "explode": 0.4, "r": 30.0, "spin": 30.0})

## Hollow Flame: the target burns with a black fire that pulls light into it instead of giving it off.
static func _hollow_flame(layer: Node, pos: Vector2, ground: Vector2) -> void:
	var fire: Color = Vfx.EL.fire
	glow(layer, pos, VIOLET, 40, 120, 0.9, true, 1.3, 0.45)
	glow(layer, pos, VOID_D, 40, 110, 0.9, false, 1.3, 0.7)
	spray(layer, ground + Vector2(0, -10), [Color(0.38, 0.22, 0.58, 0.95), Color(0.1, 0.03, 0.16, 0.95), Color(0.02, 0.0, 0.04, 0.0)], {"n": 46, "flame": true, "box": Vector2(40, 8), "dir": Vector2(0, -1), "spread": 10, "vmin": 200, "vmax": 320, "damp": 40.0, "grav": Vector2(0, -120), "life": 0.75, "size": 1.3, "explode": 0.1})
	spray(layer, ground + Vector2(0, -10), [Color(0.7, 0.5, 1.0, 0.7), Color(VIOLET, 0.0)], {"n": 14, "flame": true, "box": Vector2(44, 6), "dir": Vector2(0, -1), "spread": 8, "vmin": 160, "vmax": 260, "grav": Vector2(0, -100), "life": 0.5, "size": 0.7, "explode": 0.1, "add": true})
	spray(layer, pos, [Color(fire, 0.0), fire, EMBER], {"n": 30, "r": 120.0, "radial": -320.0, "vmin": 0, "vmax": 10, "life": 0.5, "size": 0.09, "add": true, "explode": 0.3})
	await _wait(layer, 0.25)
	ring(layer, pos, VIOLET.darkened(0.3), 120, 10, 0.5, 3, 1.0)
	await _wait(layer, 0.3)
	spray(layer, pos + Vector2(0, -40), [Color(0.2, 0.1, 0.3, 0.0), Color(0.15, 0.08, 0.2, 0.6), Color(0, 0, 0, 0.0)], {"n": 10, "puff": true, "dir": Vector2(0, -1), "spread": 25, "vmin": 40, "vmax": 80, "grav": Vector2(0, -50), "life": 1.1, "size": 1.0, "grow": 2.0})

## Lockdown: frost locks the target's feet to the floor and bars of lightning slam down round it like a cage.
static func _lockdown(layer: Node, pos: Vector2, ground: Vector2) -> void:
	var bolt: Color = Vfx.EL.lightning
	pool(layer, ground, Color(ICE, 0.8), 60, 1.0, Color.WHITE)
	ring(layer, ground, ICE, 90, 50, 0.25, 5)
	await _wait(layer, 0.1)
	var top := pos.y - 120.0
	for i in 5:
		var x := pos.x - 64.0 + i * 32.0
		var y0 := ground.y - 2.0 - absi(i - 2) * 6.0
		arc(layer, Vector2(x, top), Vector2(x, y0), bolt, {"flicks": 4, "w": 2.8, "jag": 0.06, "gap": 0.09, "delay": i * 0.03, "fork": false})
		glow(layer, Vector2(x, y0), bolt, 6, 30, 0.35, true, 0.4, 0.8)
	glow(layer, pos, bolt, 40, 120, 0.5, true, 1.4, 0.35)
	await _wait(layer, 0.35)
	shards(layer, ground + Vector2(0, -10), ICE, 10, {"vmin": 60.0, "vmax": 180.0, "grav": 900.0, "smax": 7.0})

## Freeze: water at the target's feet turns to ice that grows up round it in spikes, holds, and breaks.
static func _freeze(layer: Node, pos: Vector2, ground: Vector2) -> void:
	var water: Color = Vfx.EL.water
	pool(layer, ground, Color(water, 0.7), 70, 0.9)
	await _wait(layer, 0.08)
	pool(layer, ground, Color(ICE, 0.85), 74, 1.0, Color.WHITE)
	spikes(layer, ground, 9, 70, 110, ICE.lerp(ICE_D, 0.25), 0.45)
	glow(layer, pos, ICE, 30, 110, 0.6, true, 1.3, 0.55)
	spray(layer, pos, [Color(1, 1, 1, 0.0), Color(1, 1, 1, 0.9), Color(ICE, 0.0)], {"n": 26, "r": 60.0, "vmin": 5, "vmax": 30, "life": 0.9, "size": 0.06, "add": true, "explode": 0.4})
	await _wait(layer, 0.5)
	spray(layer, ground + Vector2(0, -10), [Color(ICE, 0.0), Color(ICE, 0.45), Color(ICE, 0.0)], {"n": 10, "puff": true, "box": Vector2(60, 6), "dir": Vector2(0, -1), "spread": 20, "vmin": 10, "vmax": 30, "life": 1.0, "size": 1.0, "grow": 2.0})

## Cryo-rot: a sick pale frost creeps over the target in crystals and drops a slow, sour snow.
static func _cryo_rot(layer: Node, pos: Vector2, ground: Vector2) -> void:
	var rot := ICE.lerp(VENOM, 0.45)
	glow(layer, pos, rot, 30, 110, 0.8, false, 1.4, 0.35)
	for i in 8:
		var at := pos + Vector2(randf_range(-40, 40), randf_range(-60, 50))
		var c := Polygon2D.new()
		var s := randf_range(6, 12)
		c.polygon = PackedVector2Array([Vector2(0, -s), Vector2(s * 0.5, 0), Vector2(0, s), Vector2(-s * 0.5, 0)])
		c.color = rot.lerp(Color.WHITE, randf() * 0.3)
		c.position = at
		c.rotation = randf() * TAU
		c.scale = Vector2.ZERO
		layer.add_child(c)
		var tw := c.create_tween()
		tw.tween_interval(i * 0.05)
		tw.tween_property(c, "scale", Vector2.ONE, 0.18).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		tw.tween_interval(0.5)
		tw.tween_property(c, "modulate:a", 0.0, 0.3)
		_free_after(c, 1.2)
	cracks(layer, pos, rot.darkened(0.3), 5, 50, 0.9, 1.6)
	crystals(layer, pos, rot, 10, Vector2(38, 60), 8, 16, 0.6)
	glow(layer, pos, rot, 20, 100, 0.8, true, 1.3, 0.35)
	await _wait(layer, 0.25)
	spray(layer, pos + Vector2(0, -90), [Color(rot, 0.0), Color(rot.lightened(0.3), 0.95), Color(rot, 0.0)], {"n": 36, "box": Vector2(70, 10), "dir": Vector2(0, 1), "spread": 25, "vmin": 20, "vmax": 50, "grav": Vector2(0, 40), "life": 1.4, "size": 0.07, "explode": 0.2})
	spray(layer, ground + Vector2(0, -20), [Color(rot, 0.0), Color(rot, 0.4), Color(rot, 0.0)], {"n": 10, "puff": true, "box": Vector2(60, 10), "dir": Vector2(1, 0), "spread": 180, "vmin": 10, "vmax": 30, "life": 1.3, "size": 1.2, "grow": 2.0, "explode": 0.3})

## Absolute Zero: all warmth is pulled out of the target into one still point; a beat of nothing; a white flash.
static func _absolute_zero(layer: Node, pos: Vector2, ground: Vector2) -> void:
	spray(layer, pos, [Color(ICE, 0.0), Color(1, 1, 1, 0.95)], {"n": 50, "r": 130.0, "radial": -420.0, "vmin": 0, "vmax": 10, "life": 0.35, "size": 0.08, "add": true, "explode": 0.9})
	glow(layer, pos, VOID_D, 140, 10, 0.4, false, 1.0, 0.9)
	ring(layer, pos, ICE, 130, 6, 0.38, 4, 1.0)
	await _wait(layer, 0.45)
	glow(layer, pos, ICE.lerp(Color.WHITE, 0.5), 10, 110, 0.4, true, 1.0, 0.85)
	ring(layer, pos, Color.WHITE, 6, 150, 0.35, 4, 1.0, true)
	crystals(layer, pos, ICE, 12, Vector2(40, 60), 8, 16, 0.35)
	ring(layer, ground, ICE, 10, 110, 0.6, 4)
	shards(layer, pos, ICE, 16, {"vmin": 80.0, "vmax": 220.0, "grav": 200.0, "life": 1.0})
	cracks(layer, pos, Color(1, 1, 1, 0.9), 9, 80, 0.7, 2.0)

## Electrocute: the water on and under the target carries the charge: arcs leap from the wet floor into the body.
static func _electrocute(layer: Node, pos: Vector2, ground: Vector2) -> void:
	var bolt: Color = Vfx.EL.lightning
	var water: Color = Vfx.EL.water
	pool(layer, ground, Color(water, 0.7), 66, 0.9, water.lightened(0.4))
	glow(layer, ground, bolt, 20, 90, 0.5, true, 0.32, 0.8)
	for i in 6:
		var a := ground + Vector2(randf_range(-60, 60), randf_range(-8, 8))
		arc(layer, a, pos + Vector2(randf_range(-20, 20), randf_range(-40, 30)), bolt, {"flicks": 3, "w": 2.4, "jag": 0.22, "delay": i * 0.05})
	await _wait(layer, 0.15)
	glow(layer, pos, bolt, 30, 110, 0.35, true, 1.3, 0.8)
	spray(layer, pos, [Color.WHITE, bolt, Color(bolt, 0.0)], {"n": 30, "r": 30.0, "vmin": 150, "vmax": 320, "damp": 300.0, "life": 0.35, "size": 0.07, "add": true})
	await _wait(layer, 0.15)
	for i in 3:
		arc(layer, pos + Vector2(randf_range(-30, 30), -50), pos + Vector2(randf_range(-30, 30), 40), bolt, {"flicks": 2, "w": 1.8, "jag": 0.3, "delay": i * 0.06})
	ring(layer, ground, water.lightened(0.4), 20, 100, 0.5, 2.5)

## Neurotoxin: green sparks crawl over the target and its body jerks with them.
static func _neurotoxin(layer: Node, pos: Vector2, ground: Vector2) -> void:
	var bolt: Color = Vfx.EL.lightning.lerp(VENOM, 0.6)
	spray(layer, pos, [Color(VENOM, 0.0), Color(VENOM, 0.45), Color(VENOM, 0.0)], {"n": 14, "puff": true, "r": 40.0, "vmin": 5, "vmax": 25, "life": 1.0, "size": 1.0, "grow": 2.0, "explode": 0.5})
	for i in 11:
		var a := pos + Vector2(randf_range(-45, 45), randf_range(-80, 60))
		var b := a + Vector2.from_angle(randf() * TAU) * randf_range(35, 70)
		arc(layer, a, b, bolt, {"flicks": 2, "w": 2.2, "jag": 0.35, "delay": i * 0.06})
		glow(layer, a, bolt, 4, 22, 0.25, true, 1.0, 0.8)
	await _wait(layer, 0.2)
	spray(layer, pos, [bolt.lightened(0.3), Color(bolt, 0.0)], {"n": 26, "r": 50.0, "vmin": 60, "vmax": 160, "damp": 200.0, "life": 0.5, "size": 0.06, "add": true, "explode": 0.3})

## Discharge: the void draws the charge into the target, then lets it go all at once.
static func _discharge(layer: Node, pos: Vector2, ground: Vector2) -> void:
	var bolt := VIOLET.lerp(Color.WHITE, 0.35)
	spray(layer, pos, [Color(VIOLET, 0.0), bolt], {"n": 36, "r": 110.0, "radial": -360.0, "vmin": 0, "vmax": 10, "life": 0.3, "size": 0.08, "add": true, "explode": 0.9})
	glow(layer, pos, VOID_D, 90, 30, 0.3, false, 1.0, 0.8)
	await _wait(layer, 0.28)
	glow(layer, pos, bolt, 20, 150, 0.4, true, 1.0, 0.9)
	for i in 9:
		var a := TAU * i / 9.0 + randf() * 0.4
		arc(layer, pos, pos + Vector2.from_angle(a) * randf_range(120, 190), bolt, {"flicks": 3, "w": 2.8, "jag": 0.2, "delay": randf() * 0.05})
	ring(layer, pos, VIOLET.lerp(Color.WHITE, 0.2), 10, 170, 0.4, 3.5, 1.0, true)
	ring(layer, ground, VIOLET.darkened(0.2), 10, 120, 0.5, 2.5)

## Toxic Pool: the poison and the water run together into a green pool round the target's feet that bubbles and fumes.
static func _toxic_pool(layer: Node, pos: Vector2, ground: Vector2) -> void:
	var water: Color = Vfx.EL.water
	spray(layer, pos, [VENOM.lightened(0.2), Color(VENOM, 0.0)], {"n": 20, "dir": Vector2(0, 1), "spread": 40, "vmin": 60, "vmax": 160, "grav": Vector2(0, 700), "life": 0.4, "size": 0.1})
	await _wait(layer, 0.12)
	pool(layer, ground, Color(VENOM_D, 0.85), 92, 1.4, VENOM.lightened(0.2))
	pool(layer, ground, Color(VENOM, 0.55), 64, 1.3)
	ring(layer, ground, water.lerp(VENOM, 0.6), 10, 100, 0.6, 3)
	await _wait(layer, 0.15)
	bubbles(layer, ground + Vector2(0, -4), VENOM.lightened(0.4), 14, 60, 30, 1.0)
	spray(layer, ground + Vector2(0, -10), [Color(VENOM, 0.0), Color(VENOM, 0.5), Color(VENOM, 0.0)], {"n": 14, "puff": true, "box": Vector2(70, 6), "dir": Vector2(0, -1), "spread": 20, "vmin": 20, "vmax": 50, "grav": Vector2(0, -30), "life": 1.3, "size": 1.1, "grow": 2.0, "explode": 0.3})

## Blight: dark spores burst from the target and hang in the air, and black veins run out across the floor.
static func _blight(layer: Node, pos: Vector2, ground: Vector2) -> void:
	glow(layer, pos, VOID_D, 30, 120, 0.9, false, 1.0, 0.6)
	cracks(layer, ground, Color(0.32, 0.4, 0.12, 0.95), 8, 80, 1.1, 2.4, 0.35)
	await _wait(layer, 0.1)
	spray(layer, pos, [Color(0.36, 0.42, 0.13), Color(0.17, 0.13, 0.2, 0.95), Color(0.08, 0.06, 0.1, 0.0)], {"n": 60, "vmin": 40, "vmax": 170, "damp": 140.0, "grav": Vector2(0, 14), "life": 1.6, "size": 0.13, "explode": 0.85})
	spray(layer, pos, [Color(VENOM.lightened(0.3), 0.0), VENOM.lightened(0.3), Color(VENOM, 0.0)], {"n": 18, "r": 50.0, "vmin": 10, "vmax": 50, "damp": 30.0, "life": 1.4, "size": 0.05, "add": true, "explode": 0.5})
	spray(layer, pos, [Color(VENOM_D, 0.0), Color(VENOM_D.darkened(0.3), 0.55), Color(VENOM_D, 0.0)], {"n": 12, "puff": true, "r": 30.0, "vmin": 20, "vmax": 60, "damp": 30.0, "life": 1.4, "size": 1.2, "grow": 2.0, "spin": 30.0})
	ring(layer, pos, VIOLET.darkened(0.4), 10, 100, 0.7, 2.5, 1.0)
