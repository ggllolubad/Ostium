extends SubViewport
## The white water of a breaker: its handfuls of foam (shaders/room_foam.gdshader), drawn into a picture of their own that shaders/room_sea.gdshader lights as one body. Made and kept by RoomSea;
## the rig (tools/anim/rig/sea.gd.txt) loads this same file, so nothing here may name another class of the game.

const FINE := 2.0
var mat: ShaderMaterial

func build(d: Dictionary, shader: Shader, ripples: Texture2D, many: int) -> void:
	var rows := Vector2(d.rows[0], d.rows[1])
	size = Vector2i(int(1480.0 * FINE), int((rows.y - rows.x) * FINE))
	transparent_bg = true
	disable_3d = true
	render_target_update_mode = SubViewport.UPDATE_ALWAYS
	mat = ShaderMaterial.new()
	mat.shader = shader
	mat.set_shader_parameter("ripples", ripples)
	mat.set_shader_parameter("box", Vector4(0.0, rows.x, 1480.0, rows.y - rows.x))
	mat.set_shader_parameter("fine", FINE)
	mat.set_shader_parameter("grow", sqrt(float(d.get("handfuls", many)) / maxf(many, 1.0)))      # (fewer handfuls where the settings ask for less: each larger, so that the heap stays closed)
	for k in ["swell", "tall", "breaker"]:
		mat.set_shader_parameter(k, Vector4(d[k][0], d[k][1], d[k][2], d[k][3]))
	for k in ["level", "slant", "ragged", "wild"]:
		if d.has(k):
			mat.set_shader_parameter(k, float(d[k]))
	mat.set_shader_parameter("far_z", float(d.far))
	if d.has("along"):
		mat.set_shader_parameter("along", Vector2(d.along[0], d.along[1]))
	var q := QuadMesh.new()
	q.size = Vector2(1.0, 1.0)
	var m := MultiMesh.new()
	m.transform_format = MultiMesh.TRANSFORM_2D
	m.use_custom_data = true
	m.use_colors = true
	m.mesh = q
	m.instance_count = many
	var rng := RandomNumberGenerator.new()
	rng.seed = 7
	for i in many:
		m.set_instance_transform_2d(i, Transform2D.IDENTITY)
		m.set_instance_custom_data(i, Color(rng.randf(), rng.randf(), rng.randf(), rng.randf()))
		m.set_instance_color(i, Color(rng.randf(), rng.randf(), rng.randf(), rng.randf()))
	var n := MultiMeshInstance2D.new()
	n.multimesh = m
	n.material = mat
	add_child(n)

func tick(t: float) -> void:
	mat.set_shader_parameter("now", t)
