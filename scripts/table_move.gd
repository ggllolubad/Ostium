class_name TableMove
extends ColorRect
## The camera going from a room to its keeper's table, and back: pictures drawn from the room's own scene (24 steps), each carried on to the very
## moment shown by where its parts go (shaders/table_move.gdshader), so it runs at the player's own frame rate without blur.

var kit: TableSet
var live: Texture2D            # the room as it stood when it was left, keeper and all: the first picture of the way
var live_rect := Rect2()       # where that picture lies on the stage
var _m: ShaderMaterial
var _i := -1

func setup(k: TableSet) -> TableMove:
	kit = k
	position = Vector2(-160, -100)
	size = Vector2(1920, 1200)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	_m = ShaderMaterial.new()
	_m.shader = load("res://shaders/table_move.gdshader")
	material = _m
	return self

## Shows the moment u of the way: 0 the room, 1 the table.
func show_at(u: float) -> void:
	var x := clampf(u, 0.0, 1.0) * kit.steps
	var i := clampi(int(x), 0, kit.steps - 1)
	if i != _i:
		_i = i
		var first := i == 0
		var a: Texture2D = live if first and live != null else (kit.tex(kit.dir() + "room/room.webp") if first else kit.tex(kit.frame_path(i)))
		_m.set_shader_parameter("a", a)
		_m.set_shader_parameter("crisp_a", 0.0 if first else 0.6)
		_m.set_shader_parameter("b", kit.tex(kit.frame_path(i + 1)))
		_m.set_shader_parameter("fa", kit.tex(kit.flow_path(i)))
		_m.set_shader_parameter("fb", kit.tex(kit.flow_path(i + 1)))
		_m.set_shader_parameter("ra", float(kit.reach.get("%02d" % i, 1.0)))
		_m.set_shader_parameter("rb", float(kit.reach.get("%02d" % (i + 1), 1.0)))
		var r := Rect2(live_rect.position - Vector2(-160, -100), live_rect.size) if first and live != null else Rect2(Vector2.ZERO, size)
		_m.set_shader_parameter("a_rect", Vector4(r.position.x, r.position.y, r.size.x, r.size.y))
	_m.set_shader_parameter("s", x - i)
