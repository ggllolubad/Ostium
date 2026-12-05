extends SceneTree
# A sheet of a rig in each of its layer variants (the Elementalists' signs per course), to check them by eye.
# xvfb-run godot --path . --rendering-driver opengl3 --script res://tests/variant_shot.gd -- <out.png> <rig> [rig ...]
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var out: String = a[0]
	var keys: Array = a.slice(1)
	var cw := 230.0
	var ch := 330.0
	var vp := SubViewport.new()
	vp.size = Vector2i(int(cw * 6), int(ch * keys.size()))
	vp.transparent_bg = false
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(vp)
	var bg := ColorRect.new()
	bg.color = Color(0.92, 0.89, 0.81)
	bg.size = Vector2(vp.size)
	vp.add_child(bg)
	for row in keys.size():
		var key: String = keys[row]
		var j: Dictionary = Data._load_json(BoneRig.path_for(key))
		var sc := (ch - 20.0) / float(j.canvas[1])
		for col in Data.ELEMENTS.size():
			var r := BoneRig.new()
			r.setup(key, Vector2(j.canvas[0], j.canvas[1]) * sc)
			r.size = Vector2(cw, ch)
			r.position = Vector2(col * cw, row * ch)
			r.base_offset = Vector2((cw - j.canvas[0] * sc) / 2.0, 10)
			r.offset = r.base_offset
			vp.add_child(r)
			r.set_variant(Data.ELEMENTS[col])
			var l := Label.new()
			l.text = "%s · %s" % [key.replace("elementalist__", ""), Data.ELEMENTS[col]]
			l.position = Vector2(col * cw + 6, row * ch + 4)
			l.add_theme_color_override("font_color", Color(0.2, 0.14, 0.08))
			vp.add_child(l)
	for i in 4:
		await process_frame
	await RenderingServer.frame_post_draw
	vp.get_texture().get_image().save_png(out)
	quit()
