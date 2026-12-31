class_name RoomSea
extends ColorRect
## The sea of a coast room (2026-12-31; Cole: "moving water instead of still water", and no drawing is bent). The painted sea is covered by one that is worked out in the room's own
## space (shaders/room_sea.gdshader). data: "sea" in data/rooms/<room>_move.json, made by tools/art/room_sea.py. RoomAlive makes it, keeps its time and frees it.

const SH := preload("res://shaders/room_sea.gdshader")
const RIPPLES := preload("res://assets/fx/ripples.png")
var data := {}
var _m: ShaderMaterial
var _fell := [-1.0, -1.0]      # when each of the two breakers was last seen to fall (its turn)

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
	s._m.set_shader_parameter("sea", _v4(d.sea))
	s._m.set_shader_parameter("out_there", Vector2(d.out[0], d.out[1]))
	s._m.set_shader_parameter("dir", Vector2(d.dir[0], d.dir[1]).normalized())
	s._m.set_shader_parameter("far_z", float(d.far))
	s._m.set_shader_parameter("airz", Vector3(d.airz[0], d.airz[1], d.airz[2]))
	s._m.set_shader_parameter("bright", Vector4(d.bright[0], d.bright[1], d.bright[2], 0.0))
	for k in ["deep", "thin", "pale", "white", "air"]:
		if d.has(k):
			s._m.set_shader_parameter(k, Vector3(d[k][0], d[k][1], d[k][2]))
	if d.has("under"):
		s._m.set_shader_parameter("under", Vector2(d.under[0], d.under[1]))
	if d.has("melt"):
		s._m.set_shader_parameter("melt", Vector2(d.melt[0], d.melt[1]))
	s._m.set_shader_parameter("far_foam", float(d.get("far_foam", 0.25)))
	s._m.set_shader_parameter("flat_from", float(d.get("flat", 34.0)))
	s._m.set_shader_parameter("froth", float(d.get("froth", 1.0)))
	if d.has("breaker"):
		s._m.set_shader_parameter("breaker", _v4(d.breaker))
	return s

static func _v4(a: Array) -> Vector4:
	return Vector4(a[0], a[1], a[2], a[3])

static func _clear() -> Texture2D:
	var im := Image.create(2, 2, false, Image.FORMAT_RGBA8)
	im.fill(Color(0, 0, 0, 0))
	return ImageTexture.create_from_image(im)

func tick(t: float) -> void:
	_m.set_shader_parameter("now", t)
	if not data.has("breaker"):
		return
	# where the breaker falls, spray stands over it and hangs (the same reckoning as roller() in the shader)
	var b: Array = data.breaker
	for i in 2:
		var turn := t / float(b[3]) + 0.5 * i
		for j in 6:
			var x := maxf(float(b[2]) + 1.4, -4.0) + (0.9 if float(b[2]) > -4.0 else 1.9) * j
			var u := turn - 0.030 * (x - float(b[2]))
			var id := floorf(u) * 6.0 + j
			if fposmod(u, 1.0) > 0.63 and fposmod(u, 1.0) < 0.75 and id > float(_fell[i]):
				_fell[i] = id
				var z := float(b[1]) - 0.7
				var k := 652.0 / z * clampf(float(b[0]) / 1.5, 0.4, 1.0)      # as large as the wave that throws it
				var at := RoomAlive.seen(x + randf_range(-0.2, 0.2), float(data.sea[0]) + 0.5 * float(b[0]), z)
				_spray(at - position, k)
				Elements.smoke(self, at - position, 1.9 * k, 1.5, Color(0.86, 0.91, 0.92, 0.42), {"rise": Vector2(randf_range(-6.0, 6.0), -26.0), "from": 3.0})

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
