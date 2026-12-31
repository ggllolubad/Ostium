extends SceneTree
## Every foe in the poses its motions reach, one sheet a foe: rest, the moment each attack lands, the worst of the hit, and the death half way and at its end.
## For looking at redrawn figures in one go (2026-12-23).   godot --path . --rendering-driver opengl3 --script res://tests/foe_strip.gd -- <outdir> key [key ...]
const FPS := 30.0
const W := 620
const H := 560
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var out: String = a[0]
	DirAccess.make_dir_recursive_absolute(out)
	for key in a.slice(1):
		await _one(out, key)
	quit()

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
	var ink: Array = j.get("ink", [0, 0, j.canvas[0], j.canvas[1]])   # [x, y, w, h]: the drawn body fills the tile, with room for a raised arm
	var sc := minf(330.0 / maxf(1.0, float(j.ground) - float(ink[1])), 400.0 / float(ink[2]))
	var gl := ColorRect.new()
	gl.color = Color(0.3, 0.29, 0.27)
	gl.size = Vector2(W, 2)
	gl.position = Vector2(0, 480)
	vp.add_child(gl)
	var r := BoneRig.new()
	r.setup(key, Vector2(j.canvas[0], j.canvas[1]) * sc)
	r.size = Vector2(vp.size)
	r.base_offset = Vector2(W / 2.0 - (float(ink[0]) + float(ink[2]) / 2.0) * sc, 480 - float(j.ground) * sc)
	r.offset = r.base_offset
	vp.add_child(r)
	var mp := MotionPlayer.new()
	var sn := Motion.set_name_for(key, OS.get_environment("SIDE") if OS.get_environment("SIDE") != "" else "foe")   # SIDE=hero for the heroes
	if not mp.setup(sn, 1.0 if OS.get_environment("SIDE") == "hero" else -1.0, 0.0, r):
		print("NO MOTION SET ", key)
		vp.queue_free()
		return
	var tiles := []
	var names := []
	mp.t_idle = 0.0
	mp.apply(r, 0.0)
	await process_frame
	await process_frame
	tiles.append(vp.get_texture().get_image())
	names.append("rest")
	var clips := []
	for k in mp.set_d:
		if mp.has_clip(k) and not String(k).begins_with("idle") and not clips.has(k):
			clips.append(k)
	clips.sort()
	for cn in clips:
		mp.act = {}
		mp.hit = {}
		mp.t_idle = 0.0
		var dur := float(mp.set_d[cn].dur)
		var at := []
		if String(cn).begins_with("hit"):
			mp.play_hit(cn == "hit_heavy")
			at = [int(dur * FPS * 0.3)]
		else:
			var imp := mp.play(cn)
			at = [int(dur * FPS * 0.5), int(dur * FPS) - 1] if String(cn).contains("death") or String(cn).contains("die") else [int(imp * FPS)]
		for i in int(at.max()) + 1:
			mp.apply(r, 0.0 if i == 0 else 1.0 / FPS)
			if at.has(i):
				await process_frame
				await process_frame
				tiles.append(vp.get_texture().get_image())
				names.append(cn)
	var C := 5
	var o := Image.create(W * C, H * int(ceil(tiles.size() / float(C))), false, Image.FORMAT_RGB8)
	for i in tiles.size():
		tiles[i].convert(Image.FORMAT_RGB8)
		o.blit_rect(tiles[i], Rect2i(0, 0, W, H), Vector2i((i % C) * W, (i / C) * H))
	o.save_jpg("%s/%s.jpg" % [out, key], 0.88)
	print(key, " (", sn, "): ", ", ".join(names))
	vp.queue_free()
	await process_frame
