extends SceneTree
## The heroes at rest by the fire as they really move: one row a figure: still, the breath at its height, and the gesture at five moments.
## Look for hands that slide off what they hold, tips that leave the ground, seams that open.
##   godot --path . --rendering-driver opengl3 --script res://tests/rest_strip.gd -- <outdir> rest_billman [...]
const W := 520
const H := 640
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var out: String = a[0]
	DirAccess.make_dir_recursive_absolute(out)
	for key in a.slice(1):
		await _one(out, key)
	quit()

func _shot(vp: SubViewport) -> Image:
	await process_frame
	await process_frame
	var i := vp.get_texture().get_image()
	i.convert(Image.FORMAT_RGB8)
	return i

func _one(out: String, key: String) -> void:
	var vp := SubViewport.new()
	vp.size = Vector2i(W, H)
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(vp)
	var bg := ColorRect.new()
	bg.color = Color(0.44, 0.435, 0.42)
	bg.size = Vector2(vp.size)
	vp.add_child(bg)
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	var sc := 1.25
	var r := BoneRig.new()
	r.setup(key, Vector2(j.canvas[0], j.canvas[1]) * sc)
	r.size = Vector2(vp.size)
	r.base_offset = Vector2(W / 2.0 - j.canvas[0] * sc / 2.0, H - 20 - float(j.ground) * sc)
	r.offset = r.base_offset
	vp.add_child(r)
	var mp := MotionPlayer.new()
	if not mp.setup(key, -1.0, 0.0, r):
		print("NO MOTION SET ", key)
		vp.queue_free()
		return
	var tiles := []
	mp.t_idle = 0.0
	mp.apply(r, 0.0)
	tiles.append(await _shot(vp))
	var steps := int(float(mp.set_d["idle"].dur) * 0.5 * 30.0)
	for i in steps:
		mp.apply(r, 1.0 / 30.0)
	tiles.append(await _shot(vp))
	mp.act = {}
	mp.t_idle = 0.0
	mp.play("gesture")
	var n := int(float(mp.set_d["gesture"].dur) * 30.0)
	var at := [int(n * 0.2), int(n * 0.36), int(n * 0.5), int(n * 0.66), int(n * 0.86)]
	for i in n:
		mp.apply(r, 0.0 if i == 0 else 1.0 / 30.0)
		if at.has(i):
			tiles.append(await _shot(vp))
	var o := Image.create(W * tiles.size(), H, false, Image.FORMAT_RGB8)
	for i in tiles.size():
		o.blit_rect(tiles[i], Rect2i(0, 0, W, H), Vector2i(i * W, 0))
	o.save_jpg("%s/%s.jpg" % [out, key], 0.88)
	print(key, " ", tiles.size())
	vp.queue_free()
	await process_frame
