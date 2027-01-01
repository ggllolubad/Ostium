class_name RoomSmoke
extends ColorRect
## Smoke that stands over a painted room and rises (shaders/room_smoke.gdshader). list: "smoke" in data/rooms/<room>_move.json: [x, y, z, thick, wider, leans, seed, dense], metres, the nearest first.

const SH := preload("res://shaders/room_smoke.gdshader")
var _m: ShaderMaterial

static func of(list: Array, map: Texture2D) -> RoomSmoke:
	if list.is_empty() or map == null:
		return null
	var s := RoomSmoke.new()
	s.mouse_filter = Control.MOUSE_FILTER_IGNORE
	s.set_meta("no_flair", true)
	s.size = Vector2(1480.0, 330.0 * 470.0 / 480.0)
	s._m = ShaderMaterial.new()
	s._m.shader = SH
	s.material = s._m
	var foot := PackedVector4Array()
	var way := PackedVector4Array()
	for q in list.slice(0, 8):
		foot.append(Vector4(q[0], q[1], q[2], q[3]))
		way.append(Vector4(q[4], q[5], q[6], q[7]))
	s._m.set_shader_parameter("n", foot.size())
	foot.resize(8)
	way.resize(8)
	s._m.set_shader_parameter("foot", foot)
	s._m.set_shader_parameter("way", way)
	s._m.set_shader_parameter("move_map", map)
	return s

func tick(t: float) -> void:
	_m.set_shader_parameter("now", t + 40.0)      # it has been burning a while
