extends SceneTree
## The great door unlocks and opens on the endless descent: the frames of art/abbey_mock/ink3/great_door.py with the swirl behind them.
##   xvfb-run godot --path . --fixed-fps 24 --script res://tests/door_clip.gd -- <frames> <out> [stills]
var pics: Array = []
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	root.size = Vector2i(1600, 1000)
	DirAccess.make_dir_recursive_absolute(a[1])
	var sw := ColorRect.new()
	sw.size = Vector2(1600, 1000)
	sw.color = Color.BLACK
	var g := Node2D.new()             # the window would stretch a control that hung on it alone
	root.add_child(g)
	g.add_child(sw)
	var r := ColorRect.new()
	r.position = Vector2(630, 230)
	r.size = Vector2(340, 572)
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/door_swirl.gdshader")
	m.set_shader_parameter("noise", load("res://assets/art/ui/noise.png") if ResourceLoader.exists("res://assets/art/ui/noise.png") else UiCard.NOISE)
	m.set_shader_parameter("aspect", 340.0 / 572.0)
	r.material = m
	g.add_child(r)
	var t := TextureRect.new()
	t.size = Vector2(1600, 1000)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	g.add_child(t)
	var names := Array(DirAccess.get_files_at(a[0])).filter(func(x): return x.begins_with("f_") and x.ends_with(".png"))
	names.sort()
	for n in names:
		pics.append(ImageTexture.create_from_image(Image.load_from_file(a[0].path_join(n))))
	var k := 0
	for i in 20 + pics.size() * 2 + 120:
		var f := clampi((i - 20) / 2, 0, pics.size() - 1)
		t.texture = pics[f]
		m.set_shader_parameter("strength", clampf((i - 100) / 60.0, 0.0, 1.0) * (1.0 + 0.05 * sin(i * 0.21)))
		var shake := 0.0
		if f in [31, 32, 36, 37]:
			shake = 3.0 if i % 2 else -2.0
		var u := smoothstep(70.0, 190.0, float(i))       # we step nearer as it opens
		g.scale = Vector2.ONE * lerpf(1.0, 1.34, u)
		g.position = Vector2(800, 520) * (1.0 - g.scale.x) + Vector2(0, shake)
		await process_frame
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_jpg(a[1].path_join("d_%04d.jpg" % k), 0.92)
		k += 1
	print("frames ", k)
	quit()
