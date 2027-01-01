extends FireBed
## One candle's flame in a painted room (shaders/candle.gdshader): `at` is the wick, `high` how tall it was painted (the painting's units). RoomAlive keeps it with its other fires.

const SHADER := preload("res://shaders/candle.gdshader")
var _mat: ShaderMaterial

func stand(at: Vector2, high: float, map: Texture2D, far: float) -> FireBed:
	var tall := clampf(high, 3.6, 15.0) * 2.5      # (the quad: the flame fills a little over half of it, its glow the rest)
	var r := ColorRect.new()
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.set_meta("no_flair", true)
	r.size = Vector2(tall, tall)
	r.position = at - Vector2(0.5, 0.86) * tall
	_mat = RoomLight.material(SHADER)
	_mat.set_shader_parameter("seed", fposmod(at.x * 0.137 + at.y * 0.311, 1.0) * 9.0)
	_mat.set_shader_parameter("move_map", map)
	_mat.set_shader_parameter("stands", far)
	r.material = _mat
	add_child(r)
	return self

func tick(_dt: float, t: float) -> void:
	_mat.set_shader_parameter("now", t * (0.4 if calm else 1.0))
