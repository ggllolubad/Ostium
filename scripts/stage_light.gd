class_name StageLight
extends RefCounted
## The light that really stands where the fighters stand (Cole, 2026-12-23: "they look pasted in, not like they're really within that scene").
## The fight rooms are built in space with real lamps, sun and shadows; tools/art/stage_light.py measures there, over the plane the figures stand
## on, what light comes from each side, how lit the air is, what the floor is like, and writes data/rooms/<room>_stage.json. This class turns
## that into two small pictures and a strip, and hands them to the shaders: rig_lit (form), unit_lit (rim, air, ground, black point), stage_floor
## (contact, cast shadows, wet reflection). A room without a measurement keeps the older look (RoomLight's lights read off the painting).
##
## All of it is laid out once, when the room is set; nothing here runs per frame except one line that hands over the time.

const ROOM := Vector2(1480, 480)       # the painting's own units
## The figures stand this far into the room (metres), a little behind the painting's front line, so that the floor shows before their shoes.
const FEET_ROOM_Y := 424.2             # 300 + 1.2 * 652 / 6.3
static var data := {}
static var tex: ImageTexture
static var floor_tex: ImageTexture
static var front_tex: ImageTexture
static var xf := Transform2D()         # painting units -> canvas px
static var on := false

static func load_room(room: String, layer: Control) -> void:
	on = false
	var path := "res://data/rooms/%s_stage.json" % room
	if not FileAccess.file_exists(path) or OS.get_environment("OSTIUM_FLAT") != "" or OS.get_environment("OSTIUM_STAGE") == "0":
		return
	var d = JSON.parse_string(FileAccess.get_file_as_string(path))
	if not d is Dictionary:
		return
	data = d
	tex = _half(d.tex)
	floor_tex = _half(d.floor)
	var im := Image.new()
	if tex == null or floor_tex == null or im.load_png_from_buffer(Marshalls.base64_to_raw(d.front)) != OK:
		return
	front_tex = ImageTexture.create_from_image(im)
	xf = layer.get_global_transform() * Transform2D(0.0, layer.size / ROOM, 0.0, Vector2.ZERO)
	on = true

static func clear() -> void:
	on = false
	stains = []

## Half floats, deflated and written as text (so that they travel inside the .json files every export already takes).
static func _half(t: Dictionary) -> ImageTexture:
	var raw := Marshalls.base64_to_raw(t.z).decompress(int(t.n), FileAccess.COMPRESSION_DEFLATE)
	if raw.size() != int(t.n):
		return null
	return ImageTexture.create_from_image(Image.create_from_data(int(t.w), int(t.h), false, Image.FORMAT_RGBAH, raw))

## The room's part of a lit material's settings (RoomLight._push).
static func push(m: ShaderMaterial) -> void:
	m.set_shader_parameter("stage_on", on)
	if not on:
		return
	var inv := xf.affine_inverse()
	m.set_shader_parameter("stage_tex", tex)
	m.set_shader_parameter("stage_xf", Vector4(inv.origin.x, inv.origin.y, inv.x.x, inv.y.y))
	m.set_shader_parameter("stage_y", Vector2(data.y[0], data.y[1]))
	m.set_shader_parameter("room_ink", _c(data.ink))
	m.set_shader_parameter("room_sat", float(data.sat))
	m.set_shader_parameter("front_tex", front_tex)
	m.set_shader_parameter("front_y", Vector2(FEET_ROOM_Y + data.ry[0], FEET_ROOM_Y + data.ry[1]))
	m.set_shader_parameter("feet_room_y", FEET_ROOM_Y)

static func _c(a: Array) -> Vector3:
	return Vector3(a[0], a[1], a[2])

# ------------------------------------------------------------------ the floor under them
## One more, small, look at the figures alone: a viewport that shares the fight's own world but sees only what is marked LAYER (each figure's
## body), so every pose, throw and fall is in it without a line of code per figure. The floor's shader reads their shape from it for the shadows
## and their picture for the wet floor's reflection.
const LAYER := 2                       # bit of CanvasItem.visibility_layer
const VIEW := Rect2(0, 96, 1600, 568)  # the part of the stage it covers, canvas px
const VIEW_LARGE := Rect2(-60, 60, 1720, 680)   # the same on the larger stage (main.gd _fit_stage)
const SCALE := 0.5
const FLOOR_SH := preload("res://shaders/stage_floor.gdshader")

static func make_view(host: Control) -> SubViewport:
	var v := SubViewport.new()
	v.name = "FigureView"
	v.size = Vector2i(VIEW.size * SCALE)
	v.transparent_bg = true
	v.disable_3d = true
	v.world_2d = host.get_viewport().find_world_2d()
	v.canvas_cull_mask = LAYER
	v.gui_disable_input = true
	v.render_target_update_mode = SubViewport.UPDATE_DISABLED
	v.add_to_group("gfx_floor")
	host.add_child(v)
	v.canvas_transform = Transform2D(0.0, Vector2(SCALE, SCALE), 0.0, -VIEW.position * SCALE)
	return v

## The strip of floor the figures' shadows and reflections fall on (over the painted room, under the figures).
static func make_floor(view: SubViewport) -> ColorRect:
	var r := ColorRect.new()
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.position = Vector2(-240, 560)
	r.size = Vector2(2080, 240)
	var m := ShaderMaterial.new()
	m.shader = FLOOR_SH
	m.set_shader_parameter("figures", view.get_texture())
	m.set_shader_parameter("view_rect", Vector4(VIEW.position.x, VIEW.position.y, VIEW.size.x, VIEW.size.y))
	r.material = m
	r.set_meta("no_flair", true)
	r.visible = false
	return r

## The view and the strip follow the stage's size.
static func fit_view(v: SubViewport, r: ColorRect, k: float) -> void:
	var w := VIEW if k <= 1.0 else VIEW_LARGE
	v.size = Vector2i(w.size * SCALE)
	v.canvas_transform = Transform2D(0.0, Vector2(SCALE, SCALE), 0.0, -w.position * SCALE)
	(r.material as ShaderMaterial).set_shader_parameter("view_rect", Vector4(w.position.x, w.position.y, w.size.x, w.size.y))
	r.position.y = 560.0 if k <= 1.0 else 600.0
	r.size.y = 240.0 if k <= 1.0 else 270.0

## How far down the floor goes: the picture ends at row 480; where the room is drawn on below it (<room>_low.webp) shadows and reflections run on with it.
static func floor_to(r: ColorRect, low: bool) -> void:
	(r.material as ShaderMaterial).set_shader_parameter("floor_end", 584.0 if low else 480.0)

## The figures' view draws only while a fight is on screen (main.gd: the board's visibility).
static func wake(r: ColorRect, view: SubViewport, fight: bool) -> void:
	var how: String = Gfx.value("gfx_floor")   # the player's graphics setting (scripts/gfx.gd)
	var live := on and fight and how != "off"
	view.set_meta("floor", r)
	view.set_meta("fight", fight)
	view.set_meta("live", live)
	r.visible = live
	view.render_target_update_mode = SubViewport.UPDATE_ALWAYS if live and how == "full" else (SubViewport.UPDATE_ONCE if live else SubViewport.UPDATE_DISABLED)

static func set_floor(r: ColorRect, view: SubViewport) -> void:
	wake(r, view, true)
	if not on:
		return
	var m: ShaderMaterial = r.material
	push(m)
	m.set_shader_parameter("floor_tex", floor_tex)
	m.set_shader_parameter("floor_y", Vector2(data.fy[0], data.fy[1]))
	m.set_shader_parameter("plane_z", float(data.z))
	for i in 3:
		var p := Vector4.ZERO   # xyz the lamp's place or the sun's way, w 0 none, 1 lamp, 2 sun
		var s := 0.0
		if i < data.casters.size():
			var c: Dictionary = data.casters[i]
			var a: Array = c.dir if c.kind == "sun" else c.pos
			p = Vector4(a[0], a[1], a[2], 2.0 if c.kind == "sun" else 1.0)
			s = float(c.get("soft", 0.07))
		m.set_shader_parameter("caster%d" % i, p)
		m.set_shader_parameter("soft%d" % i, s)

## What the fight leaves on the floor: water stands there and mirrors them, fire scorches it, cold whitens it, venom lies on it (scripts/elements.gd). `at`: canvas px,
## on the floor; `r` metres. The oldest goes when there is no room.
const STAIN := {"water": 1.0, "fire": 2.0, "lightning": 2.0, "frost": 3.0, "toxin": 4.0, "blood": 5.0}
static var stains: Array = []
static var _stained := false
static func stain(kind: String, at: Vector2, r: float, hold: float) -> void:
	if not on or not STAIN.has(kind):
		return
	var now := Time.get_ticks_msec() / 1000.0
	var m := _metres(at)
	for s in stains:      # what falls into what lies there already spreads it
		if s.kind == STAIN[kind] and Vector2(s.p).distance_to(m) < (float(s.r) + r) * 0.45:
			s.r = minf(1.35, sqrt(float(s.r) * float(s.r) + r * r * 0.5))
			s.end = maxf(float(s.end), now + hold)
			return
	if stains.size() >= 8:
		stains.pop_front()
	stains.append({"kind": STAIN[kind], "p": m, "r": r, "t": now, "end": now + hold})

static func _metres(at: Vector2) -> Vector2:      # a place on the floor: across, and into the room
	var rp: Vector2 = xf.affine_inverse() * at
	var z := 1.2 * 652.0 / maxf(rp.y - 300.0, 40.0)
	return Vector2((rp.x - 740.0) * z / 652.0, z)

## Every frame of a fight: the stains as they are now, and the strongest light an effect throws, for the shadows it casts (RoomLight.tick).
static func tick_floor(r: ColorRect) -> void:
	if not on or r == null or not r.visible:
		return
	var m: ShaderMaterial = r.material
	var now := Time.get_ticks_msec() / 1000.0
	stains = stains.filter(func(s): return now < float(s.end) + 1.6)
	if not stains.is_empty() or _stained:
		var a := PackedVector4Array()
		var k := PackedFloat32Array()
		for s in stains:
			var u := clampf((now - float(s.t)) / 0.35, 0.0, 1.0)
			a.append(Vector4(s.p.x, s.p.y, float(s.r) * (0.35 + 0.65 * sqrt(u)), s.kind))
			k.append(smoothstep(0.0, 0.3, u) * (1.0 - smoothstep(float(s.end), float(s.end) + 1.6, now)))
		a.resize(8)
		k.resize(8)
		m.set_shader_parameter("stain", a)
		m.set_shader_parameter("stain_k", k)
		m.set_shader_parameter("now", fmod(now, 1000.0))
	_stained = not stains.is_empty()
	var best := 0.0
	var L := {}
	for id in RoomLight.fx:
		var e: Dictionary = RoomLight.fx[id]
		var I: float = float(e.I) * RoomLight._fx_fade(e, now)
		if I > best:
			best = I
			L = e
	if best > 0.05:
		var rp: Vector2 = xf.affine_inverse() * (L.pos as Vector2)
		var z: float = float(data.z)
		m.set_shader_parameter("flash", Vector4((rp.x - 740.0) * z / 652.0, maxf(0.25, 1.2 - (rp.y - 300.0) * z / 652.0), z + 0.55, minf(best, 3.0)))
		m.set_shader_parameter("flash_col", Vector3(L.col.r, L.col.g, L.col.b))
	else:
		m.set_shader_parameter("flash", Vector4.ZERO)

## Marks a figure's own nodes (and what they hang from) so that the figure view sees them.
static func mark(n: CanvasItem) -> void:
	n.visibility_layer |= LAYER

## What drifts in the air before the figures: the room's own snow where it falls near them (the painting's streaks), else fine dust in its light.
static func set_motes(p: CPUParticles2D) -> void:
	p.texture = Vfx.DOT
	var snow: Dictionary = {}
	for q in (data.get("fall", []) if on else []):
		if not q.get("up", 0) and snow.is_empty():
			snow = q
	if snow.is_empty():
		p.position = Vector2(800, 330)
		p.emission_rect_extents = Vector2(740, 170)
		p.amount = 46
		p.lifetime = 9.0
		p.direction = Vector2(0.3, -1)
		p.spread = 60.0
		p.initial_velocity_min = 2.0
		p.initial_velocity_max = 10.0
		p.scale_amount_min = 0.04
		p.scale_amount_max = 0.08
		var c := dust_colour() if on else Color(0.85, 0.92, 0.88)
		p.color = Color(c, 0.28)
	else:
		var f: Array = snow.fall
		p.position = Vector2(800 - 260.0 * signf(f[0]), 40)
		p.emission_rect_extents = Vector2(1000, 60)
		p.amount = 70
		p.lifetime = 8.0
		p.direction = Vector2(f[0], -f[1]).normalized()
		p.spread = 8.0
		p.initial_velocity_min = 55.0
		p.initial_velocity_max = 95.0
		p.scale_amount_min = 0.09
		p.scale_amount_max = 0.24
		p.color = Color(Color.html(String(snow.col)), 0.75)
	p.preprocess = p.lifetime
	p.restart()

## Dust shows in the light that comes from behind it: that light's colour, as measured high in the middle of the stage.
static func dust_colour() -> Color:
	if not on:
		return Color.WHITE
	var im := tex.get_image()
	var c := im.get_pixel(im.get_width() / 2, int(5.4 * im.get_height() / 8.0))
	return Color(c.r, c.g, c.b) / maxf(maxf(c.r, c.g), maxf(c.b, 0.01)) * Color(0.8, 0.8, 0.8, 1.0) + Color(0, 0, 0, 1)

# ------------------------------------------------------------------ one figure in a place of the Abbey
## The same light for the figures outside the fights: the keepers in their rooms (data/stage/abbey_<room>.json, art/abbey_mock/ink3/stage.py) and the people of
## the yard (data/stage/yard.json, art/abbey_mock/yard3d/stage.py). Each of them is drawn by its rig into a picture of its own (shaders/rig_lit) and shown with
## the abbey's pen (shaders/figure_ink); both materials read the light here.
static func place(name: String) -> Dictionary:
	var path := "res://data/stage/%s.json" % name
	if not FileAccess.file_exists(path) or OS.get_environment("OSTIUM_STAGE") == "0":
		return {}
	var d = JSON.parse_string(FileAccess.get_file_as_string(path))
	return d if d is Dictionary else {}

## A keeper in a room: `canvas` is the rig's canvas in its own viewport (px), `vp` the viewport's size, `foot` the soles (0..1 down the canvas), `tall` its height in metres.
static func light_keeper(d: Dictionary, rig: ShaderMaterial, shown: ShaderMaterial, canvas: Rect2, vp: Vector2, foot: float, tall: float, mirror: bool) -> void:
	var t := _half(d.tex)
	if t == null:
		return
	for m in [rig, shown]:
		m.set_shader_parameter("stage_on", true)
		m.set_shader_parameter("stage_tex", t)
		m.set_shader_parameter("stage_flip", mirror)
		m.set_shader_parameter("stage_y", Vector2(0, 1))
		m.set_shader_parameter("light_count", 0)
	_frame(rig, shown, canvas, vp, foot, tall)
	shown.set_shader_parameter("room_ink", _c(d.ink))
	shown.set_shader_parameter("room_sat", float(d.sat))

static func _frame(rig: ShaderMaterial, shown: ShaderMaterial, canvas: Rect2, vp: Vector2, foot: float, tall: float) -> void:
	var k := Vector2(1480.0, 1.0) / canvas.size
	rig.set_shader_parameter("stage_xf", Vector4(-canvas.position.x * k.x, -canvas.position.y * k.y, k.x, k.y))
	shown.set_shader_parameter("stage_rect", Vector4(canvas.position.x / vp.x, canvas.position.y / vp.y, canvas.size.x / vp.x, canvas.size.y / vp.y))
	shown.set_shader_parameter("stage_foot", foot)
	shown.set_shader_parameter("stage_tall", tall)

## A figure that may walk: its light is handed over as twelve colours (light_walker), not as tiles.
static func ready_walker(rig: ShaderMaterial, shown: ShaderMaterial, canvas: Rect2, vp: Vector2, foot: float, tall: float) -> void:
	_frame(rig, shown, canvas, vp, foot, tall)
	var span := Vector2(foot - 1.45 / tall, foot - 0.45 / tall)   # the chest's row and the shins' row
	for m in [rig, shown]:
		m.set_shader_parameter("stage_on", true)
		m.set_shader_parameter("stage_at", true)
		m.set_shader_parameter("stage_y", span)
		m.set_shader_parameter("light_count", 0)
	shown.set_shader_parameter("room_ink", Vector3(0.045, 0.05, 0.075))
	shown.set_shader_parameter("room_sat", 0.3)

static func light_walker(rig: ShaderMaterial, shown: ShaderMaterial, k: PackedVector3Array, lean: Vector2, mirror: bool) -> void:
	for m in [rig, shown]:
		m.set_shader_parameter("stage_k", k)
		m.set_shader_parameter("stage_flip", mirror)
	shown.set_shader_parameter("stage_lean", lean)

## The yard's light on its metre grid.
class Ground extends RefCounted:
	var v := PackedFloat32Array()   # by height, row, column: 18 colours (+x -x above below +z -z), then the moon's share of the ground's light and that light
	var x0 := 0.0
	var z0 := 0.0
	var nx := 0
	var nz := 0

	static func read() -> Ground:
		var d := StageLight.place("yard")
		if d.is_empty():
			return null
		var raw := Marshalls.base64_to_raw(d.z).decompress(int(d.n), FileAccess.COMPRESSION_DEFLATE)
		if raw.size() != int(d.n):
			return null
		var g := Ground.new()
		g.x0 = d.x0
		g.z0 = d.z0
		g.nx = int(d.nx)
		g.nz = int(d.nz)
		g.v.resize(raw.size() / 2)
		for i in g.v.size():
			g.v[i] = raw.decode_half(i * 2)
		return g

	func _at(h: int, p: Vector2, c: int) -> float:
		var x := clampf(p.x - x0, 0.0, nx - 1.001)
		var z := clampf(p.y - z0, 0.0, nz - 1.001)
		var i := int(x)
		var j := int(z)
		var b := ((h * nz + j) * nx + i) * 20 + c
		var r := nx * 20
		return lerpf(lerpf(v[b], v[b + 20], x - i), lerpf(v[b + r], v[b + r + 20], x - i), z - j)

	func _col(h: int, p: Vector2, side: int) -> Vector3:
		return Vector3(_at(h, p, side * 3), _at(h, p, side * 3 + 1), _at(h, p, side * 3 + 2))

	## The twelve colours a figure at `p` takes when it is looked at along `away` (a unit vector on the ground, from the eye to it).
	func sides(p: Vector2, away: Vector2) -> PackedVector3Array:
		var out := PackedVector3Array()
		var right := Vector2(away.y, -away.x)
		for h in [1, 0]:
			var c := [_col(h, p, 0), _col(h, p, 1), _col(h, p, 2), _col(h, p, 3), _col(h, p, 4), _col(h, p, 5)]
			var toward := func(d: Vector2) -> Vector3:   # a face turned that way: its share of the two faces it lies between
				return c[0 if d.x > 0.0 else 1] * (d.x * d.x) + c[4 if d.y > 0.0 else 5] * (d.y * d.y)
			out.append(toward.call(right))
			out.append(toward.call(-right))
			out.append(c[2])
			out.append(c[3])
			out.append(toward.call(-away))
			out.append(toward.call(away))
		return out

	## x: how much of the ground's light is the moon's, y: how much light that is.
	func moon(p: Vector2) -> Vector2:
		return Vector2(_at(0, p, 18), _at(0, p, 19))
