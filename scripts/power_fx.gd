extends RefCounted
## What the heroes' wards, powers and curses are made of, each out of what that hero carries (2027-01-01; before, six of nine shared the same rings and dots): the Oracle's sand, the
## Hexweaver's red yarn and pins, the Pursuivant's writs, the Alchemist's fumes, the Vessel's light, the Billman's haft and whetstone. BlowFx.guard, boon and bane call them. Everything is
## lit by the room (shaders/fx_lit.gdshader), goes round whoever it is for and not into him, weighs something, and frees itself. Used by preload.

const LIT := preload("res://shaders/fx_lit.gdshader")
const YARN := Color(0.47, 0.065, 0.06)
const DUN := [Color(0.42, 0.32, 0.20), Color(0.61, 0.49, 0.32), Color(0.82, 0.71, 0.50)]
const LightThreads := preload("res://scripts/light_threads.gd")

static func _lit(n: CanvasItem, keeps := 0.0) -> void:
	var m := RoomLight.material(LIT)
	m.set_shader_parameter("keeps", keeps)
	n.material = m

## Half the size of whoever it goes round, and how tall he is.
static func girth(tv) -> Vector2:
	return Vector2(clampf(tv.sprite_size.x * 0.30, 62.0, 96.0) * 1.30, clampf(tv.sprite_size.y * 0.62, 130.0, 230.0))

# ------------------------------------------------------------------ sand
## Sand that goes round someone, slows until every grain hangs still in the air, and then falls all at once and lies about his feet (the Oracle). `up`: it rises off the floor by
## itself first and does not go round (her own hour, held).
class Sand extends Node2D:
	var twin: Sand = null      # what passes before him; this one draws what passes behind
	var bits: Array = []       # [angle, radius, height, speed, size, colour, y speed, late]
	var ropes: Array = []      # [height, angle it came in at, colour]
	var feet := Vector2.ZERO
	var size := Vector2(100, 170)
	var t := 0.0
	var up := false
	var hang := 0.62
	var front := false
	var a0 := 0.0
	var way := 1.0
	static func when_still(t_: float, hang_: float) -> float:      # its own clock: it runs down like a top, stands, and never goes back
		var u := clampf(t_ / hang_, 0.0, 1.0)
		return hang_ * (u - u * u * 0.5) * 1.15
	func _process(delta: float) -> void:
		if not front:
			t += delta
			for b in bits:
				if t > hang + 0.20 + float(b[7]) * 0.16 and float(b[2]) > 0.0:
					b[6] = float(b[6]) + 1150.0 * delta
					b[2] = float(b[2]) - float(b[6]) * delta
					if float(b[2]) <= 0.0:
						b[2] = 0.0
						b[1] = float(b[1]) + randf_range(-9.0, 9.0)
			if twin != null:
				twin.t = t
				twin.queue_redraw()
			if t > hang + 1.75:
				if twin != null and is_instance_valid(twin):
					twin.queue_free()
				queue_free()
		queue_redraw()
	func _place(b: Array, when: float) -> Vector2:
		var c := when_still(when - float(b[7]) * 0.20, hang)
		var a := float(b[0]) + way * float(b[3]) * c
		var r := float(b[1]) * (0.86 + 0.14 * smoothstep(0.0, 0.3, when))
		var h := float(b[2]) * (smoothstep(0.0, 1.0, clampf((when - float(b[7]) * 0.20) / (hang * 0.8), 0.0, 1.0)) if up else 1.0)
		return feet + Vector2(cos(a) * r, sin(a) * r * 0.21 - h)
	func _draw() -> void:
		var gone := 1.0 - smoothstep(hang + 1.05, hang + 1.7, t)
		if not up and not ropes.is_empty():      # the dust the ropes of it go in: soft, and it stands a moment after the grains have dropped
			var k := smoothstep(0.0, 0.2, t) * (1.0 - smoothstep(hang + 0.10, hang + 0.55, t))
			for r in ropes:
				var run := PackedVector2Array()
				var cols := PackedColorArray()
				for i in 25:
					var a := (PI if not front else 0.0) + PI * i / 24.0
					var here := clampf(when_still(t, hang) * 9.0 - absf(wrapf((a - float(r[1])) * way, 0.0, TAU)), 0.0, 1.0)
					run.append(feet + Vector2(cos(a) * size.x, sin(a) * size.x * 0.21 - float(r[0]) + 3.0 * sin(a * 3.0 + t * 4.0)))
					cols.append(Color(r[2], 0.15 * k * here * (0.7 + 0.3 * sin(a * 7.0 - t * 9.0))))
				draw_polyline_colors(run, cols, 17.0, true)
				draw_polyline_colors(run, cols, 8.0, true)
		var pts := [PackedVector2Array(), PackedVector2Array(), PackedVector2Array()]
		var tint := [PackedColorArray(), PackedColorArray(), PackedColorArray()]
		for b in bits:
			var come := clampf((t - float(b[7]) * 0.20) * 9.0, 0.0, 1.0)
			if come <= 0.0:
				continue
			var c := when_still(t - float(b[7]) * 0.20, hang)
			var a := float(b[0]) + way * float(b[3]) * c
			if (sin(a) >= 0.0) != front:
				continue
			var p := _place(b, t)
			var d := p - _place(b, maxf(0.0, t - 0.018))
			if float(b[6]) > 0.0 and float(b[2]) > 0.0:
				d = Vector2(0, minf(float(b[6]) * 0.012, 5.0))
			var s := float(b[4])
			var g := 0 if s < 1.15 else (1 if s < 1.5 else 2)
			pts[g].append(p - (d.limit_length(5.0) if d.length() > s else Vector2(s, 0.0)))
			pts[g].append(p)
			tint[g].append(Color(b[5], gone * come))
		for g in 3:
			if not pts[g].is_empty():
				draw_multiline_colors(pts[g], tint[g], [0.9, 1.25, 1.7][g])

static func sand_round(layer: Node, back: Node, feet_: Vector2, size: Vector2, n: int, dir := -1.0, up := false, cols: Array = DUN) -> void:
	if not Elements.ok(layer) or not Elements.ok(back):
		return
	var bits := []
	for i in Gfx.particles(n):
		var k := randf()
		# three ropes of it at different heights, and what strays between them
		var rope := float(i % 3)
		var h := (size.y * (0.30 + 0.26 * rope) + randfn(0.0, 7.0)) if i % 5 != 0 else randf_range(0.1, 1.0) * size.y
		if up:
			h = pow(randf(), 1.3) * size.y * 1.05
		bits.append([randf() * TAU if up or i % 5 == 0 else (PI if dir < 0.0 else 0.0) - (-dir) * randf() * 2.6 + rope * 1.9, size.x * (randf_range(0.55, 1.15) if up else randfn(1.0, 0.045)), h, randf_range(0.2, 0.7) if up else randf_range(8.0, 10.5),
			lerpf(0.9, 1.7, k * k), (cols[mini(2, int(k * 3.0))] as Color).lerp(cols[randi() % 3], 0.3), 0.0, randf() if up else randf() * 0.8])
	var a := Sand.new()
	var b := Sand.new()
	for s in [a, b]:
		s.bits = bits
		s.feet = feet_
		s.size = size
		s.up = up
		s.way = 1.0 if dir < 0.0 else -1.0
		if not up:
			s.ropes = [[size.y * 0.30, PI if dir < 0.0 else 0.0, cols[1]], [size.y * 0.56, (PI if dir < 0.0 else 0.0) + 1.9, cols[1]], [size.y * 0.82, (PI if dir < 0.0 else 0.0) + 3.8, cols[0]]]
		_lit(s, 0.05)
	b.front = true
	a.twin = b
	back.add_child(a)
	layer.add_child(b)

# ------------------------------------------------------------------ yarn
## A length of spun yarn: a dark edge, its colour, and the twist of it in short pale strokes across.
class Pen extends RefCounted:
	static func strand(on: CanvasItem, pts: PackedVector2Array, w: float, a := 1.0) -> void:
		if pts.size() < 2 or a <= 0.0:
			return
		on.draw_polyline(pts, Color(0.13, 0.03, 0.03, 0.95 * a), w + 1.9, true)
		on.draw_polyline(pts, Color(0.47, 0.065, 0.06, a), w, true)
		var far := 0.0
		for i in range(1, pts.size()):
			var d := pts[i] - pts[i - 1]
			var L := d.length()
			if L < 0.01:
				continue
			d /= L
			while far < L:
				var p := pts[i - 1] + d * far
				on.draw_line(p - d * 1.3 - d.orthogonal() * w * 0.34, p + d * 1.3 + d.orthogonal() * w * 0.34, Color(0.74, 0.25, 0.20, 0.50 * a), 1.0, true)
				far += 5.2
			far -= L

## Red yarn: thrown round someone in loops that draw tight an arm's length off him and are tied (a ward), or from the doll to whoever it stands for, slack at first, then taut.
class Yarn extends Node2D:
	var loops: Array = []      # ward: [height, tilt, late, radius]
	var feet := Vector2.ZERO
	var t := 0.0
	var front := false
	var twin: Yarn = null
	var dur := 1.35
	var a0 := 0.0
	var way := 1.0
	var charms: Array = []      # [loop, angle, kind]
	func _process(delta: float) -> void:
		if not front:
			t += delta
			if twin != null:
				twin.t = t
				twin.queue_redraw()
			if t > dur + 0.5:
				if twin != null and is_instance_valid(twin):
					twin.queue_free()
				queue_free()
		queue_redraw()
	func _pt(l: Array, a: float) -> Vector2:
		var late: float = t - float(l[2])
		var tight := 1.0 - 0.16 * smoothstep(0.32, 0.50, late)
		var drop := 0.0
		var loose := t - dur + 0.12 * float(l[0]) / 200.0
		if loose > 0.0:      # cut: it goes slack and falls
			drop = 900.0 * loose * loose * 0.5
		var shiver := sin(late * 62.0) * 3.0 * exp(-maxf(0.0, late - 0.50) * 12.0) * step_(late, 0.50)
		var h := maxf(2.0 * sin(a * 5.0), float(l[0]) + sin(a + float(l[1]) * 3.0) * float(l[1]) * 30.0 + shiver * sin(a * 3.0) - drop)
		return feet + Vector2(cos(a) * float(l[3]) * tight, sin(a) * float(l[3]) * tight * 0.21 - h)
	static func step_(x: float, e: float) -> float:
		return 1.0 if x >= e else 0.0
	func _draw() -> void:
		var gone := 1.0 - smoothstep(dur + 0.22, dur + 0.45, t)
		for i in loops.size():
			var l: Array = loops[i]
			var u := clampf((t - float(l[2])) / 0.34, 0.0, 1.0)
			u = u * (2.0 - u)
			if u <= 0.0:
				continue
			var run := PackedVector2Array()
			var steps := 46
			for k in steps + 1:
				var f := float(k) / steps
				if f > u:
					break
				var a := a0 + way * TAU * 1.04 * f
				if (sin(a) >= 0.0) == front:
					run.append(_pt(l, a))
				elif run.size() > 1:
					Pen.strand(self, run, 2.6, gone)
					run = PackedVector2Array()
				else:
					run = PackedVector2Array()
			if run.size() > 1:
				Pen.strand(self, run, 2.6, gone)
			if u < 1.0:      # the needle that draws it
				var a1 := a0 + way * TAU * 1.04 * u
				if (sin(a1) >= 0.0) == front:
					var p := _pt(l, a1)
					var d := (p - _pt(l, a1 - way * 0.05)).normalized()
					draw_line(p, p + d * 15.0, Color(0.10, 0.08, 0.07), 4.0, true)
					draw_line(p, p + d * 14.0, Color(0.88, 0.84, 0.74), 2.0, true)
		for c in charms:
			var l: Array = loops[int(c[0])]
			var late: float = t - float(l[2]) - 0.34
			if late <= 0.0 or (sin(float(c[1])) >= 0.0) != front:
				continue
			var p := _pt(l, float(c[1]))
			var sw := sin(late * 11.0) * 0.5 * exp(-late * 2.2)
			var d := Vector2(0, 1).rotated(sw)
			var s := d.orthogonal()
			var q := p + d * 11.0
			var k := minf(1.0, late * 8.0) * gone
			draw_line(p, q, Color(YARN_, k), 1.6, true)
			var bone := Color(0.84, 0.78, 0.64, k)
			var ink := Color(0.10, 0.07, 0.05, k)
			if int(c[2]) == 0:      # a knuckle
				draw_line(q - d * 1.0, q + d * 15.0, ink, 8.5, true)
				for e in [q, q + d * 14.0]:
					draw_circle(e + s * 2.6, 4.4, ink)
					draw_circle(e - s * 2.6, 4.4, ink)
				draw_line(q, q + d * 14.0, bone, 4.6, true)
				for e in [q, q + d * 14.0]:
					draw_circle(e + s * 2.6, 2.9, bone)
					draw_circle(e - s * 2.6, 2.9, bone)
			else:      # a stone with a hole in it
				draw_circle(q + d * 7.0, 8.6, ink)
				draw_circle(q + d * 7.0, 7.0, Color(0.48, 0.47, 0.44, k))
				draw_circle(q + d * 5.4 - s * 1.6, 4.2, Color(0.62, 0.61, 0.57, k))
				draw_circle(q + d * 6.4, 2.5, ink)
	const YARN_ := Color(0.47, 0.065, 0.06)

static func yarn_round(layer: Node, back: Node, feet_: Vector2, size: Vector2, dir := -1.0, n := 4) -> void:
	if not Elements.ok(layer) or not Elements.ok(back):
		return
	var loops := []
	for i in n:
		loops.append([size.y * (0.20 + 0.62 * i / maxf(1.0, n - 1)), (0.5 if i % 2 == 0 else -0.55) * randf_range(0.7, 1.1), 0.10 * i, size.x * randf_range(0.96, 1.08)])
	var a := Yarn.new()
	var b := Yarn.new()
	var charms := [[1 % n, 0.9, 0], [2 % n, 2.0, 1], [n - 1, 1.3, 0], [0, 2.4, 0]]
	for s in [a, b]:
		s.loops = loops
		s.charms = charms
		s.feet = feet_
		s.a0 = PI if dir < 0.0 else 0.0
		s.way = 1.0 if dir < 0.0 else -1.0
		_lit(s, 0.12)
	b.front = true
	a.twin = b
	back.add_child(a)
	layer.add_child(b)

## From the doll to the one it stands for: the yarn leaps across, slack, snaps tight, thrums, and a pin comes out of him where she put it in. Then it parts and falls.
class Tie extends Node2D:
	var from: Callable
	var on: Variant = null
	var at := Vector2.ZERO
	var t := 0.0
	var t_cut := 0.62
	var pins: Array = []      # [place on him, angle, late, length]
	var floor_y := 0.0
	var front := false      # the pins are before him, the yarn goes behind everyone
	var fell := PackedVector2Array()
	var vel := PackedFloat32Array()
	func _core() -> Vector2:
		return on.core_point() + at if on != null and is_instance_valid(on) else at
	func _process(delta: float) -> void:
		t += delta
		if t > t_cut:
			if fell.is_empty():
				fell = _line()
				var ph := randf() * TAU
				for i in fell.size():
					vel.append(26.0 * sin(i * 0.45 + ph) + 16.0 * sin(i * 0.19))
			for i in fell.size():
				vel[i] += 1000.0 * delta
				fell[i].y = minf(fell[i].y + vel[i] * delta, floor_y + 6.0 * sin(i * 0.55))
		if t > t_cut + 1.0:
			queue_free()
		queue_redraw()
	func _line() -> PackedVector2Array:
		var a: Vector2 = from.call()
		var b := _core()
		var L := a.distance_to(b)
		var go := clampf(t / 0.10, 0.0, 1.0)
		var taut := smoothstep(0.08, 0.15, t)
		var up := lerpf(-L * 0.20 - 26.0 * sin(t * 40.0), L * 0.022 + 5.0, taut)      # (even taut it hangs a little: a ruled red line was a beam of light)
		var th := 10.0 * exp(-maxf(0.0, t - 0.15) * 9.0) * sin(t * 105.0) * taut
		var out := PackedVector2Array()
		for i in 37:
			var u := i / 36.0
			if u > go:
				break
			out.append(a.lerp(b, u) + Vector2(0, up * 4.0 * u * (1.0 - u) + th * sin(u * PI * 2.0) + 5.0 * (1.0 - taut) * sin(u * 17.0 + t * 30.0)))
		return out
	func _draw() -> void:
		var gone := 1.0 - smoothstep(t_cut + 0.55, t_cut + 0.95, t)
		if not front:
			Pen.strand(self, fell if not fell.is_empty() else _line(), 1.9, gone)
			return
		if on == null or not is_instance_valid(on):
			return
		for p in pins:
			var late := t - float(p[2])
			var k := smoothstep(0.0, 0.07, late) * (1.0 - smoothstep(0.55, 0.75, late))
			if k <= 0.01:
				continue
			var d := Vector2.from_angle(float(p[1]))
			var q: Vector2 = on.core_point() + (p[0] as Vector2)
			var tip := q + d * float(p[3]) * k
			var n := d.orthogonal()
			draw_colored_polygon(PackedVector2Array([q + n * 2.7, tip + d * 2.0, q - n * 2.7]), Color(0.06, 0.05, 0.05))
			draw_colored_polygon(PackedVector2Array([q + n * 1.5, tip - d * 2.0, q - n * 1.5]), Color(0.36, 0.36, 0.38))
			draw_colored_polygon(PackedVector2Array([q + n * 1.2, tip - d * 5.0, q + n * 0.2]), Color(0.74, 0.76, 0.78))
			draw_colored_polygon(PackedVector2Array([q + n * 3.4 - d * 2.0, q + n * 1.7 + d * 6.0, q + d * 3.0, q - n * 1.8 + d * 9.0, q - n * 3.3 - d * 2.0]), Color(0.33, 0.015, 0.015))

static func tie(layer: Node, v, tv, n := 1, blood := true) -> void:
	if not Elements.ok(layer):
		return
	var s := Tie.new()
	s.from = func() -> Vector2: return v.position + v.hand_point() if is_instance_valid(v) else Vector2.ZERO
	s.on = tv
	s.at = Vector2(-tv.facing * -8.0, 6.0)
	s.floor_y = tv.position.y + tv.floor_point().y
	for i in n:
		s.pins.append([Vector2(tv.facing * randf_range(-2.0, 16.0), randf_range(-34.0, 40.0)) if i > 0 else Vector2(tv.facing * 10.0, 4.0), (0.0 if tv.facing > 0.0 else PI) + randf_range(-0.5, 0.5), 0.13 + 0.06 * i, randf_range(26.0, 40.0)])
	_lit(s, 0.12)
	var far := Elements.behind(v, 2.4)      # at the back of the whole line
	far.get_parent().move_child(far, 0)
	far.add_child(s)
	var f := Tie.new()
	f.front = true
	f.from = s.from
	f.on = tv
	f.pins = s.pins
	_lit(f, 0.12)
	layer.add_child(f)
	await Elements.wait(layer, 0.16)
	if not Elements.ok(layer) or not is_instance_valid(tv):
		return
	if blood:
		for i in n:
			var p: Vector2 = tv.core_point() + (s.pins[i][0] as Vector2 if is_instance_valid(s) else Vector2.ZERO)
			for k in 4:
				Elements.drip(layer, p + Vector2(tv.facing * randf_range(4.0, 22.0), randf_range(-2.0, 6.0)), tv.position.y + tv.floor_point().y + randf_range(-2.0, 7.0), 0.06 * k + 0.05 * i, Elements.BLOOD)

# ------------------------------------------------------------------ paper
## A writ with its seal: it flies over, turning, lies flat on him, and burns from its lower edge (shaders/fx_paper.gdshader).
class Writ extends Node2D:
	const BOX := Vector2(120, 130)
	const BURNS := 0.85
	const WAIT := 0.30
	var a := Vector2.ZERO
	var on: Variant = null
	var off := Vector2.ZERO
	var b := Vector2.ZERO
	var dur := 0.34
	var t := 0.0
	var seed_ := 0.0
	var last_ember := 0.0
	var sheet: ShaderMaterial
	func _ready() -> void:
		seed_ = randf()
		sheet = RoomLight.material(preload("res://shaders/fx_paper.gdshader"))
		sheet.set_shader_parameter("seed", seed_)
		material = sheet
	func _goal() -> Vector2:
		return on.core_point() + off if on != null and is_instance_valid(on) else b
	func _process(delta: float) -> void:
		t += delta
		var burn := (t - dur - WAIT) / BURNS
		if burn > 1.05:
			queue_free()
			return
		var u := clampf(t / dur, 0.0, 1.0)
		var g := _goal()
		var mid := (a + g) * 0.5 + Vector2(0, -50.0 - a.distance_to(g) * 0.16)
		position = a.lerp(mid, u).lerp(mid.lerp(g, u), u)
		var fly := 1.0 - smoothstep(0.86, 1.0, u)
		rotation = lerpf(-0.08, sin(u * 9.0) * 0.5, fly)
		scale = Vector2.ONE * lerpf(0.55, 1.0, smoothstep(0.0, 0.35, u))
		sheet.set_shader_parameter("turn", (1.0 - u) * 7.5 + 0.10)      # about its upright: it shows its edge, its back, its face
		sheet.set_shader_parameter("curl", fly + 0.06 * (1.0 - fly))
		sheet.set_shader_parameter("way", t * (16.0 if u < 1.0 else 3.0))
		sheet.set_shader_parameter("burn", clampf(burn, 0.0, 1.0))
		if burn > 0.06 and burn < 0.84 and t - last_ember > 0.06 and get_parent() != null:
			last_ember = t
			var y := lerpf(0.5, -0.5, burn) * 62.0
			Elements.embers(get_parent(), position + Vector2(randf_range(-0.4, 0.4) * 42.0, y), 1, 0.2, Vector2(0, -1), 40.0)
			Elements.flame(get_parent(), position + Vector2(randf_range(-0.42, 0.42) * 42.0, y + 5.0), randf_range(20.0, 34.0), 0.22, {"smoke": 0.25, "torn": false})
	func _draw() -> void:
		draw_texture_rect(_white(), Rect2(-BOX * 0.5, BOX), false)
	static var _w: Texture2D
	static func _white() -> Texture2D:
		if _w == null:
			var im := Image.create(4, 4, false, Image.FORMAT_RGBA8)
			im.fill(Color.WHITE)
			_w = ImageTexture.create_from_image(im)
		return _w

static func writ(layer: Node, from: Vector2, tv, dur := 0.34) -> void:
	if not Elements.ok(layer):
		return
	var w := Writ.new()
	w.a = from
	w.position = from
	w.on = tv
	w.off = Vector2(tv.facing * 12.0, -14.0)
	w.dur = dur
	w.z_index = 5
	layer.add_child(w)
	await Elements.wait(layer, dur)

# ------------------------------------------------------------------ fumes
## A bank of vapour that stands up round someone, behind him and before him, and lies down again (the Alchemist's broken vial).
static func fumes_round(layer: Node, back: Node, feet_: Vector2, size: Vector2, col: Color) -> void:
	for i in 9:
		var a := TAU * i / 9.0 + randf() * 0.3
		var on: Node = back if sin(a) < 0.0 else layer
		var q := feet_ + Vector2(cos(a) * size.x * 1.05, sin(a) * size.x * 0.20 - 10.0)
		Elements.smoke(on, q, randf_range(150.0, 210.0), randf_range(1.5, 2.1), Color(col, col.a * (1.0 if sin(a) < 0.0 else 0.55)), {"delay": 0.03 * (i % 4), "rise": Vector2(cos(a) * 16.0, -randf_range(34.0, 62.0)), "from": 2.0, "thick": 0.8})

## Vapour sent from one to another: it comes out thin, thickens, and closes about the head.
static func waft(layer: Node, from: Vector2, head: Vector2, col: Color, dur := 0.5) -> void:
	for i in 8:
		if not Elements.ok(layer):
			return
		var u := i / 7.0
		var d := head - from
		Elements.smoke(layer, from + Vector2(randf_range(-4, 4), randf_range(-5, 5)), randf_range(64.0, 92.0) + 60.0 * u, dur * 1.7, Color(col, col.a * randf_range(0.75, 1.0)),
			{"rise": d / (dur * 1.7) * randf_range(0.82, 1.02) + Vector2(0, randf_range(-16, 16)), "from": 1.0 + 3.0 * randf(), "thick": 0.9})
		await Elements.wait(layer, dur * 0.075)

# ------------------------------------------------------------------ glass
## A flask that breaks on someone: thin curved pieces that flash as they turn, what was in it thrown over him, and the rest running down.
static func glass(layer: Node, pos: Vector2, way: float, wet: Dictionary, floor_y: float) -> void:
	if not Elements.ok(layer):
		return
	if not wet.is_empty():
		Elements.splash(layer, pos, 210.0, way, wet, 0.8, 2.0)
	for i in (3 if not wet.is_empty() else 0):
		Elements.drip(layer, pos + Vector2(randf_range(-18, 18), randf_range(0, 40)), floor_y + randf_range(-2, 8), randf_range(0.35, 0.9), wet)
	var s := Shards.new()
	s.floor_y = floor_y
	for i in 15:
		var an := randf_range(-PI, 0.15) if way > 0.0 else randf_range(-PI - 0.15, 0.0)
		s.bits.append([pos + Vector2(randf_range(-9, 9), randf_range(-9, 9)), Vector2.from_angle(an) * randf_range(110.0, 380.0), randf() * TAU, randf_range(-16, 16), randf_range(4.0, 10.5), randf() * TAU, randf_range(0.55, 0.95)])
	_lit(s, 0.2)
	layer.add_child(s)

class Shards extends Node2D:
	var bits: Array = []      # [place, speed, angle, spin, size, tilt, life]
	var col := Color(0.62, 0.76, 0.72)
	var floor_y := INF
	var t := 0.0
	func _process(delta: float) -> void:
		t += delta
		for b in bits:
			b[1] = (b[1] as Vector2) + Vector2(0, 1150.0) * delta
			b[0] = (b[0] as Vector2) + (b[1] as Vector2) * delta
			b[2] = float(b[2]) + float(b[3]) * delta
			b[5] = float(b[5]) + float(b[3]) * 0.8 * delta
			if b[0].y > floor_y and b[1].y > 0.0:
				b[0].y = floor_y
				b[1] = Vector2(b[1].x * 0.45, -b[1].y * 0.28)
				b[3] = float(b[3]) * 0.5
		if t > 1.1:
			queue_free()
		queue_redraw()
	func _draw() -> void:
		for b in bits:
			var k := 1.0 - smoothstep(float(b[6]) * 0.75, float(b[6]) + 0.12, t)
			if k <= 0.0:
				continue
			var s := float(b[4])
			var flat := maxf(0.34, absf(cos(float(b[5]))))      # (thinner than that they were needles)
			var X := Transform2D(float(b[2]), b[0]) * Transform2D(0.0, Vector2(1.0, flat), 0.0, Vector2.ZERO)
			var q := float(b[6]) * 9.0      # each broken its own way: long, curved, pointed
			var v := PackedVector2Array([X * Vector2(-s * 0.95, -s * 0.10), X * Vector2(-s * 0.2, -s * (0.55 + 0.30 * sin(q))), X * Vector2(s * (0.9 + 0.35 * sin(q * 1.7)), -s * 0.30), X * Vector2(s * 0.25, s * (0.50 + 0.30 * cos(q)))])
			var lit := pow(absf(sin(float(b[5]) + 0.6)), 10.0)
			draw_colored_polygon(v, Color(col, (0.24 + 0.50 * lit) * k))
			var body := smoothstep(0.16, 0.55, flat) * smoothstep(2.0, 6.0, s)      # (seen on its edge, or small, it is a glint and no more: with the full line round it, it was a black stick)
			draw_polyline(PackedVector2Array([v[2], v[3], v[0]]), Color(col.r * 0.30, col.g * 0.34, col.b * 0.35, 0.55 * k * body), 0.9, true)
			draw_polyline(PackedVector2Array([v[0], v[1], v[2]]), Color(col.lightened(0.45), (0.45 + 0.55 * lit) * k), 0.9, true)

# ------------------------------------------------------------------ whetstone, windlass
## Steel drawn along stone, twice: sparks that leave the edge the way the stone goes, and fall.
static func whet(layer: Node, at: Callable, way: Vector2, floor_y: float, times := 2, n := 16) -> void:
	for k in times:
		for i in 5:
			if not Elements.ok(layer):
				return
			var p: Vector2 = at.call()
			Elements.sparks(layer, p + way.orthogonal() * randf_range(-3.0, 3.0) + way * 5.0 * i, maxi(2, n / 5), floor_y, 0.55, way.rotated(0.25), Color("ffc878"))
			if i % 2 == 0:
				Elements.light(layer, p, "fire", 0.9, 240.0, 0.10, true)
			await Elements.wait(layer, 0.028)
		await Elements.wait(layer, 0.13)

# ------------------------------------------------------------------ sand that runs down on someone, and light that comes down round him
## As through the neck of a glass: it falls on his head, breaks on it and on his shoulders, and runs off him to the floor.
class Pour extends Node2D:
	var on: Variant = null
	var top := 0.0        # his crown, from his core
	var floor_y := 0.0
	var dur := 0.55
	var bits: Array = []
	var t := 0.0
	var made := 0.0
	func _process(delta: float) -> void:
		t += delta
		if on == null or not is_instance_valid(on) or t > dur + 1.3:
			queue_free()
			return
		var c: Vector2 = on.core_point()
		if t < dur:
			made += delta * Gfx.particles(430)
			while made > 1.0:
				made -= 1.0
				var k := randf()
				bits.append([Vector2(c.x + randfn(0.0, 2.6), c.y + top - 74.0 - randf() * 9.0), Vector2(randfn(0.0, 5.0), 170.0), 0, DUN_[mini(2, int(k * 3.0))], lerpf(1.1, 2.0, k), randf_range(8.0, 34.0)])
		for b in bits:
			if int(b[2]) == 3:
				continue
			b[1] = (b[1] as Vector2) + Vector2(0, 900.0) * delta
			b[0] = (b[0] as Vector2) + (b[1] as Vector2) * delta
			if int(b[2]) == 0 and b[0].y > c.y + top + 2.0:      # the crown of him
				b[2] = 1
				b[1] = Vector2(randfn(0.0, 62.0), randf_range(-70.0, 20.0))
			elif int(b[2]) == 1 and b[0].y > c.y - 34.0 and absf(b[0].x - c.x) < float(b[5]):      # his shoulders
				b[2] = 2
				b[1] = Vector2(signf(b[0].x - c.x + randf_range(-4, 4)) * randf_range(30.0, 100.0), randf_range(-50.0, 30.0))
			if b[0].y > floor_y + randf() * 6.0:
				b[2] = 3
		queue_redraw()
	const DUN_ := [Color(0.42, 0.32, 0.20), Color(0.61, 0.49, 0.32), Color(0.82, 0.71, 0.50)]
	func _draw() -> void:
		var gone := 1.0 - smoothstep(dur + 0.75, dur + 1.25, t)
		for b in bits:
			var d := Vector2(2.0, 0.0) if int(b[2]) == 3 else ((b[1] as Vector2) * 0.016).limit_length(8.0)
			draw_line((b[0] as Vector2) - d, b[0], Color(b[3], gone), float(b[4]), false)

static func sand_on(layer: Node, tv, crown_y: float) -> void:
	if not Elements.ok(layer):
		return
	var s := Pour.new()
	s.on = tv
	s.top = crown_y - tv.core_point().y
	s.floor_y = tv.position.y + tv.floor_point().y
	_lit(s, 0.10)
	layer.add_child(s)

## Light that comes down round someone as a cope does: out of one point over his head, wide at the shoulders, to the floor, an arm's length off.
class Mantle extends Node2D:
	var feet := Vector2.ZERO
	var size := Vector2(100, 170)
	var t := 0.0
	var dur := 1.15
	var front := false
	var ways: Array = []      # [angle, late, width, wave]
	func _pt(w: Array, u: float) -> Vector2:
		var a := float(w[0]) + 0.5 * u
		var r := size.x * (0.10 + 0.96 * pow(smoothstep(0.0, 0.62, u), 0.75)) + 3.0 * sin(u * 14.0 + float(w[3]) + t * 5.0) * u
		return feet + Vector2(cos(a) * r, sin(a) * r * 0.21 - size.y * 1.34 * (1.0 - u * u * 0.35 - u * 0.65))
	func _process(delta: float) -> void:
		t += delta
		if t > dur + 0.1:
			queue_free()
		queue_redraw()
	func _draw() -> void:
		for w in ways:
			var x := (t - float(w[1])) / (dur - 0.2)
			var head := clampf(x * 2.1, 0.0, 1.0)
			var tail := clampf(x * 1.9 - 0.85, 0.0, 1.0)
			if head <= tail:
				continue
			var n := 20
			var run := PackedVector2Array()
			var c0 := PackedColorArray()
			var c1 := PackedColorArray()
			var k := 0.62 if front else 1.0
			for i in n + 1:
				var f := float(i) / n
				run.append(_pt(w, lerpf(tail, head, f)))
				var al := sin(PI * minf(1.0, f * 1.02)) * k
				c0.append(Color(1.0, 0.78, 0.40, 0.20 * al))
				c1.append(Color(1.0, 0.93, 0.74, 0.85 * al))
			draw_polyline_colors(run, c0, float(w[2]) * 4.6, true)
			draw_polyline_colors(run, c1, float(w[2]), true)

static func mantle(layer: Node, back: Node, feet_: Vector2, size: Vector2) -> void:
	if not Elements.ok(layer) or not Elements.ok(back):
		return
	for front in [false, true]:
		var m := Mantle.new()
		m.feet = feet_
		m.size = size
		m.front = front
		m.material = ElemFx._additive()
		for i in (7 if front else 9):
			m.ways.append([(0.0 if front else PI) + PI * (i + 0.5 + randf_range(-0.2, 0.2)) / (7 if front else 9), randf() * 0.16, randf_range(0.9, 1.7), randf() * TAU])
		(layer if front else back).add_child(m)
