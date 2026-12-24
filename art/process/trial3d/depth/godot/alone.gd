extends SceneTree
# him alone on nothing: alone.gd -- <out dir> <now|depth|turn> [px high]
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var H := float(a[2]) if a.size() > 2 else 1400.0
	var key := "barrow_thane"
	root.size = Vector2i(400, 200)
	var j: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/rigs_li/%s.json" % key))
	var k := H / (float(j.ink[3]) - float(j.ink[1]) + 12.0)
	for t in ([0.0] if a[1] != "turn" else Array(a.slice(3)).map(func(s): return float(s))):
		var v := SubViewport.new()
		v.size = Vector2i(int((j.canvas[0] + 24) * k), int(H))
		v.transparent_bg = true
		v.disable_3d = true
		v.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		root.add_child(v)
		var b = BoneRig.new() if a[1] == "now" else load("res://depth3d/rig3d.gd").new()
		b.setup(key, Vector2(j.canvas[0], j.canvas[1]) * k)
		b.base_offset = Vector2(12.0, 6.0 - float(j.ink[1])) * k
		b.offset = b.base_offset
		if a[1] != "now":
			b.turn = t
			b.material.set_shader_parameter("show", int(OS.get_environment("SHOW")))
			if OS.get_environment("SHADE") != "": b.material.set_shader_parameter("shade_k", float(OS.get_environment("SHADE")))
		var cg := CanvasGroup.new()
		v.add_child(cg)
		cg.add_child(b)
		for i in 4:
			await process_frame
		await RenderingServer.frame_post_draw
		var im := v.get_texture().get_image()
		im.save_png("%s/alone_%s%s.png" % [a[0], a[1], "" if a[1] != "turn" else "_%d" % int(t)])
		print("saved ", a[1], " ", t, " ", im.get_size())
		v.queue_free()
	quit()
