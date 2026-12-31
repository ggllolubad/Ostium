extends SceneTree
# Heroes and paths standing at ease (data/hub_poses.json), each alone on a clear ground, for mockups of scenes they stand in (art/abbey_mock/ink3/menus_mock.py).
# xvfb-run godot ... --script res://tests/ease_still.gd -- <out dir> <key>[:which pose] ...     1.5 px a rig px, 40 px round it: ground at (474 + 40) * 1.5
const K := 1.5
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	DirAccess.make_dir_recursive_absolute(a[0])
	for q in a.slice(1):
		var key: String = q.get_slice(":", 0)
		var j: Dictionary = Data._load_json(BoneRig.path_for(key))
		var vp := SubViewport.new()
		vp.transparent_bg = true
		vp.size = Vector2i((Vector2(j.canvas[0], j.canvas[1]) + Vector2(80, 80)) * K)
		vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		var b := BoneRig.new()
		b.setup(key, Vector2(j.canvas[0], j.canvas[1]) * K)
		b.base_offset = Vector2(40, 40) * K
		b.offset = b.base_offset
		if j.has("variants"):
			b.set_variant(Data.ELEMENTS[0])
		vp.add_child(b)
		root.add_child(vp)
		var list: Array = Data._load_json("res://data/hub_poses.json").get(key, [])
		if not list.is_empty():
			var p: Dictionary = list[(int(q.get_slice(":", 1)) if ":" in q else 0) % list.size()]
			b.angles = p.get("angles", {})
			b.lean = float(p.get("lean", 0.0))
			b.offset += Vector2(0, float(p.get("offset_y", 0.0)) * K)
		b.queue_redraw()
		for i in 6:
			await process_frame
		await RenderingServer.frame_post_draw
		vp.get_texture().get_image().save_png("%s/%s.png" % [a[0], q.replace(":", "_")])
		print("saved ", q, " of ", list.size())
		vp.queue_free()
	quit()
