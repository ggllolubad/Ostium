extends Node2D
## Steam, smoke, haze and light that drift in a painted room (shaders/room_mist.gdshader). list: "mist" in data/rooms/<room>_move.json, from tools/art/room_mist.py. Kept by RoomAlive.

const SH := preload("res://shaders/room_mist.gdshader")
var _m: Array[ShaderMaterial] = []

func build(list: Array, map: Texture2D) -> Node2D:
	scale = Vector2(1.0, 470.0 / 480.0)
	for q in list:
		var r := ColorRect.new()
		r.mouse_filter = Control.MOUSE_FILTER_IGNORE
		r.set_meta("no_flair", true)
		var x0 := minf(float(q.top[0]), float(q.foot[0]))
		var x1 := maxf(float(q.top[1]), float(q.foot[1]))
		r.position = Vector2(x0, q.rows[0])
		r.size = Vector2(x1 - x0, float(q.rows[1]) - float(q.rows[0]))
		var m := ShaderMaterial.new()
		m.shader = SH
		m.set_shader_parameter("box", Vector4(x0, q.rows[0], r.size.x, r.size.y))
		m.set_shader_parameter("quad", Vector4(q.top[0], q.top[1], q.foot[0], q.foot[1]))
		m.set_shader_parameter("soft", Vector4(q.soft[0], q.soft[1], q.soft[2], q.soft[3]))
		m.set_shader_parameter("way", Vector2(q.way[0], q.way[1]))
		m.set_shader_parameter("grain", Vector2(q.grain[0], q.grain[1]))
		m.set_shader_parameter("pale", Vector3(q.pale[0], q.pale[1], q.pale[2]))
		m.set_shader_parameter("dark", Vector3(q.dark[0], q.dark[1], q.dark[2]))
		for k in ["much", "kind"]:
			m.set_shader_parameter(k, float(q[k]))
		m.set_shader_parameter("stands", float(q.z))
		m.set_shader_parameter("deep", map != null)
		if map != null:
			m.set_shader_parameter("move_map", map)
		r.material = m
		add_child(r)
		_m.append(m)
	return self

func tick(t: float) -> void:
	for m in _m:
		m.set_shader_parameter("now", t)
