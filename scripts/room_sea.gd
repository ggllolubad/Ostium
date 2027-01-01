class_name RoomSea
extends ColorRect
## The sea of a coast room (2026-12-31; Cole: "moving water instead of still water", and no drawing is bent). The painted sea is covered by one that is worked out in the room's own
## space (shaders/room_sea.gdshader). data: "sea" in data/rooms/<room>_move.json, made by tools/art/room_sea.py. RoomAlive makes it, keeps its time and frees it.

const SH := preload("res://shaders/room_sea.gdshader")
const RIPPLES := preload("res://assets/fx/ripples.png")
var data := {}
var _m: ShaderMaterial
var _noise: Image
var _fell := {}      # which wave was last seen to fall at each place along the shore

static func of(room: String, d: Dictionary) -> RoomSea:
	var z := "res://assets/art/rooms/%s_seaz.webp" % room
	if not ResourceLoader.exists(z):
		return null
	var s := RoomSea.new()
	s.data = d
	s.mouse_filter = Control.MOUSE_FILTER_IGNORE
	s.set_meta("no_flair", true)
	s.position = Vector2(0.0, float(d.rows[0]) * 470.0 / 480.0)
	s.size = Vector2(1480.0, (float(d.rows[1]) - float(d.rows[0])) * 470.0 / 480.0)
	s._m = RoomLight.material(SH)
	s.material = s._m
	s._m.set_shader_parameter("depth", load(z))
	var p := "res://assets/art/rooms/%s_sea.webp" % room
	s._m.set_shader_parameter("plate", load(p) if d.get("plate", false) and ResourceLoader.exists(p) else _clear())
	s._m.set_shader_parameter("ripples", RIPPLES)
	s._m.set_shader_parameter("box", Vector4(0.0, d.rows[0], 1480.0, float(d.rows[1]) - float(d.rows[0])))
	for k in ["swell", "tall", "breaker", "runup"]:
		if d.has(k):
			s._m.set_shader_parameter(k, _v4(d[k]))
	for k in ["level", "slant", "ragged", "wild", "awash", "froth", "pen", "glitter"]:
		if d.has(k):
			s._m.set_shader_parameter(k, float(d[k]))
	s._m.set_shader_parameter("far_z", float(d.far))
	s._m.set_shader_parameter("bright", Vector4(d.bright[0], d.bright[1], d.bright[2], 0.0))
	for k in ["deep", "thin", "pale", "white", "air", "airz", "calm", "shade"]:
		if d.has(k):
			s._m.set_shader_parameter(k, Vector3(d[k][0], d[k][1], d[k][2]))
	for k in ["under", "melt"]:
		if d.has(k):
			s._m.set_shader_parameter(k, Vector2(d[k][0], d[k][1]))
	if d.has("breaker"):
		s._noise = RIPPLES.get_image()
		if s._noise != null and s._noise.is_compressed():
			s._noise.decompress()
	return s

static func _v4(a: Array) -> Vector4:
	return Vector4(a[0], a[1], a[2], a[3])

static func _clear() -> Texture2D:
	var im := Image.create(2, 2, false, Image.FORMAT_RGBA8)
	im.fill(Color(0, 0, 0, 0))
	return ImageTexture.create_from_image(im)

## Where the wave stands that is `u` waves out, and the shader's own noise: both as in room_sea.gdshader, or the spray flies where nothing falls.
func _far_of(u: float) -> float:
	var w: Array = data.swell
	return float(w[0]) + float(w[1]) * (exp(float(w[2]) * u) - 1.0) / float(w[2])

func _hump(x: float, y: float) -> float:
	if _noise == null:
		return 0.0
	var n := _noise.get_size()
	return _noise.get_pixel(posmod(int(x / 7.0 * n.x), n.x), posmod(int(y / 7.0 * n.y), n.y)).b * 2.0 - 1.0

func tick(t: float) -> void:
	_m.set_shader_parameter("now", t)
	if not data.has("breaker"):
		return
	# where the breaker falls, spray stands over it and hangs
	var b: Array = data.breaker
	var turn := t / float(data.swell[3])
	var first := maxf(float(b[2]) + 0.8 * float(b[3]), -5.0)
	for i in 4:
		var id := floorf(turn) + i
		var z := _far_of(i - fposmod(turn, 1.0))
		if z - float(b[1]) > 2.5 or z < float(b[1]) - 2.5:
			continue
		for j in 7:
			var x := first + 1.15 * j
			var d := z - float(b[1]) + 1.5 * _hump(x * 0.11 + id * 4.4, id * 3.3)
			if d > 0.55 or float(_fell.get(j, -1.0)) >= id:
				continue
			_fell[j] = id
			if d < -0.6:      # (it had fallen before anyone looked)
				continue
			var k := 652.0 / z * clampf(float(b[0]) / 1.5, 0.4, 1.0)      # as large as the wave that throws it
			var at := RoomAlive.seen(x + randf_range(-0.3, 0.3), float(data.level) + 0.72 * float(b[0]), z)
			_spray(at - position, k)
			_fine(at - position, k)

## Drops thrown up where it breaks: they go up with it, hang and come down.
func _spray(at: Vector2, k: float) -> void:
	if DisplayServer.get_name() == "headless":
		return
	var p := CPUParticles2D.new()
	p.position = at
	p.amount = Gfx.particles(34)
	p.one_shot = true
	p.explosiveness = 0.72
	p.lifetime = 1.0
	p.lifetime_randomness = 0.4
	p.texture = Elements.streak()
	p.particle_flag_align_y = true
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	p.emission_rect_extents = Vector2(0.55 * k, 0.12 * k)
	p.direction = Vector2(-0.12, -1.0)
	p.spread = 26.0
	p.initial_velocity_min = 1.2 * k
	p.initial_velocity_max = 4.3 * k
	p.gravity = Vector2(-0.5 * k, 8.6 * k)      # metres and seconds, as everything here
	p.scale_amount_min = 0.10
	p.scale_amount_max = 0.28
	var w := Color(0.80, 0.87, 0.88)
	p.color_ramp = Elements.ramp([Color(w, 0.0), Color(w, 0.85), Color(w, 0.75), Color(w, 0.0)])
	add_child(p)
	p.emitting = true
	Elements._free(p, 1.8)


## And a fine white dust of it that is thrown higher, hangs a moment longer and blows off with the wind. (A puff of smoke stood for it: it took the colour of the sand, and was read as smoke.)
func _fine(at: Vector2, k: float) -> void:
	if DisplayServer.get_name() == "headless":
		return
	var p := CPUParticles2D.new()
	p.position = at
	p.amount = Gfx.particles(70)
	p.one_shot = true
	p.explosiveness = 0.5
	p.lifetime = 0.9
	p.lifetime_randomness = 0.5
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	p.emission_rect_extents = Vector2(0.75 * k, 0.10 * k)
	p.direction = Vector2(-0.2, -1.0)
	p.spread = 34.0
	p.initial_velocity_min = 0.8 * k
	p.initial_velocity_max = 3.4 * k
	p.damping_min = 0.8 * k
	p.damping_max = 1.6 * k
	p.gravity = Vector2(-0.9 * k, 7.5 * k)
	p.scale_amount_min = 0.5
	p.scale_amount_max = 1.2
	var w := Color(0.88, 0.94, 0.95)
	p.color_ramp = Elements.ramp([Color(w, 0.0), Color(w, 0.8), Color(w, 0.5), Color(w, 0.0)])
	add_child(p)
	p.emitting = true
	Elements._free(p, 2.6)
