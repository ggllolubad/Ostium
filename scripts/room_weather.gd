class_name RoomWeather
extends Node2D
## Rain, snow, dust and sparks that fall in a fight room (2026-12-31). They used to be painted into the picture and hung there; tools/art/room_weather.py took them off, drop by
## drop, and data/rooms/<room>_move.json ("falling") keeps where they were, so the same rain now falls. Two of these stand in a fight: one behind the fighters, one before them.

const SH := preload("res://shaders/room_weather.gdshader")
var side := 0.0
var _mats: Array[ShaderMaterial] = []

func _init(which := 0.0) -> void:
	side = which

func set_falls(list: Array, map: Texture2D) -> void:
	for c in get_children():
		c.queue_free()
	_mats.clear()
	for q in list:
		var n := Gfx.particles(int(q.n))
		if q.has("emit"):
			var m := _add(n, map, q, 1)
			m.set_shader_parameter("from", Vector4(q.emit[0], q.emit[1], q.emit[2], q.emit[3]))
			m.set_shader_parameter("how", Vector4(float(q.get("lean", 0.0)), float(q.get("g", 3.0)), float(q.get("dt", 0.05)), float(q.get("floor", 0.0))))
			continue
		var f := Vector3(q.fall[0], q.fall[1], q.fall[2])
		var long := f.length()
		if long > 0.1 and long <= 0.3 and f.x == 0.0:
			n = maxi(4, n / 6)
		var m := _add(n, map, q, 0)
		_box(m, q.box)
		m.set_shader_parameter("fall", f)
		# what it is, by how long the painter drew it: rain, snow before the wind, snow, and what only hangs in the light
		var drip := long > 0.1 and long <= 0.3 and f.x == 0.0      # water that drips from a vault: few, and as fast as water falls
		var rain := (long > 0.3 and absf(f.y) > absf(f.x)) or drip
		m.set_shader_parameter("speed", (4.5 if drip else 8.0) if rain else (5.0 if long > 0.3 else (0.75 if long > 0.055 else 0.07)))
		m.set_shader_parameter("sway", 0.0 if long > 0.3 else (0.10 if long > 0.055 else 0.13))
		if rain and float(q.box[2]) < 0.2:
			var s := _add(maxi(8, int(n * (0.4 if float(q.box[1]) - float(q.box[0]) > 5.0 else 0.2))), map, q, 2)
			_box(s, [q.box[0], q.box[1], 0.0, 1.0, q.box[4], minf(float(q.box[5]), 16.0)])

func _box(m: ShaderMaterial, b: Array) -> void:
	m.set_shader_parameter("lo", Vector3(b[0], b[2], b[4]))
	m.set_shader_parameter("hi", Vector3(b[1], b[3], b[5]))

func _add(n: int, map: Texture2D, q: Dictionary, kind: int) -> ShaderMaterial:
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_2D
	mm.use_custom_data = true
	var mesh := QuadMesh.new()
	mesh.size = Vector2(2, 2)
	mm.mesh = mesh
	mm.instance_count = n
	var r := RandomNumberGenerator.new()
	r.seed = int(q.get("seed", 1)) * 7 + kind
	for i in n:
		mm.set_instance_transform_2d(i, Transform2D.IDENTITY)
		mm.set_instance_custom_data(i, Color(r.randf(), r.randf(), r.randf(), r.randf()))
	var node := MultiMeshInstance2D.new()
	node.multimesh = mm
	var m := ShaderMaterial.new()
	m.shader = SH
	m.set_shader_parameter("kind", kind)
	m.set_shader_parameter("side", side)
	m.set_shader_parameter("move_map", map)
	m.set_shader_parameter("wide", float(q.w))
	m.set_shader_parameter("petal", q.has("petal"))
	if q.has("on") and kind != 1:
		var on := StageLight._half(q.on)
		if on != null:
			m.set_shader_parameter("roofed", true)
			m.set_shader_parameter("on_map", on)
			m.set_shader_parameter("on_at", Vector4(q.on.at[0], q.on.at[1], q.on.at[2], q.on.at[3]))
	if q.has("fall"):
		m.set_shader_parameter("fall", Vector3(q.fall[0], q.fall[1], q.fall[2]))
	var c := Color(String(q.col))
	var a := float(q.get("a", 0.5)) * (0.75 if kind == 2 else 1.0)
	if q.has("fall") and float(q.box[1]) - float(q.box[0]) <= 5.0:      # it comes in through a roof: the room's own light is on it, not only the sky's
		var in_ := RoomLight.look.ambient_col as Color
		c = c.lerp(c * in_ / maxf(maxf(in_.r, in_.g), maxf(in_.b, 0.1)), 0.7)
		a *= 0.78
	m.set_shader_parameter("col", Vector4(c.r, c.g, c.b, a))
	node.material = m
	add_child(node)
	RenderingServer.canvas_item_set_custom_rect(node.get_canvas_item(), true, Rect2(-200, -400, 1880, 1300))      # the drops are placed by the shader: the engine would think it stood outside the screen
	_mats.append(m)
	return m

## Where a breaker stands up no drop draws its ring: it would lie on the upright face of the wave.
func no_rings(surf: Vector3) -> void:
	for m in _mats:
		m.set_shader_parameter("surf", surf)

func tick(t: float) -> void:
	for m in _mats:
		m.set_shader_parameter("now", t)
