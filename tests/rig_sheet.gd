extends SceneTree
## Renders rigs at rest with bone pivots marked, for authoring motions.
## godot --path . --rendering-driver opengl3 --script res://tests/rig_sheet.gd -- <out.png> key1 key2 ...
class Marks extends Control:
	var r: BoneRig
	func _draw() -> void:
		var f := ThemeDB.fallback_font
		for b in r.bones():
			var p := r.bone_point(b)
			draw_circle(p, 3.0, Color(1, 0.1, 0.1))
			draw_string(f, p + Vector2(4, -2), String(b), HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color(0.05, 0.15, 0.9))

func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	var out: String = args[0]
	var keys := args.slice(1)
	var W := 520
	var H := 620
	var vp := SubViewport.new()
	vp.size = Vector2i(W * keys.size(), H)
	vp.transparent_bg = false
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(vp)
	var bg := ColorRect.new()
	bg.color = Color(0.93, 0.9, 0.82)
	bg.size = Vector2(vp.size)
	vp.add_child(bg)
	var i := 0
	for k in keys:
		var r := BoneRig.new()
		var j: Dictionary = Data._load_json(BoneRig.path_for(k))
		var sc := (H - 40) / float(j.canvas[1])
		r.setup(k, Vector2(j.canvas[0], j.canvas[1]) * sc)
		r.base_offset = Vector2(W * i + (W - j.canvas[0] * sc) / 2, 20)
		r.offset = r.base_offset
		r.size = Vector2(vp.size)
		vp.add_child(r)
		var m := Marks.new()
		m.r = r
		m.size = Vector2(vp.size)
		vp.add_child(m)
		i += 1
	for n in 8:
		await process_frame
	vp.get_texture().get_image().save_png(out)
	quit()
