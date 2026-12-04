extends SceneTree
## Renders motion clips frame by frame for review.
## godot --path . --rendering-driver opengl3 --script res://tests/motion_preview.gd -- <out_dir> <rig_key> <side> <clip> [clip ...]
## Writes <out_dir>/<rig>_<clip>_NNN.png at 30 fps (idle underneath, as in the fight) and <rig>_<clip>_strip.png, a
## strip of every fourth frame with the impact frame outlined red. side is hero or foe; "all" renders every clip.

const FPS := 30.0
const W := 560
const H := 600

func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var out: String = a[0]
	var key: String = a[1]
	var side: String = a[2]
	var clips: Array = a.slice(3)
	DirAccess.make_dir_recursive_absolute(out)
	var vp := SubViewport.new()
	vp.size = Vector2i(W, H)
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(vp)
	var bg := ColorRect.new()
	bg.color = Color(0.92, 0.89, 0.81)
	bg.size = Vector2(vp.size)
	vp.add_child(bg)
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	var sc := 440.0 / float(j.canvas[1])
	var gl := ColorRect.new()
	gl.color = Color(0.55, 0.47, 0.38)
	gl.size = Vector2(W, 2)
	gl.position = Vector2(0, 60 + float(j.ground) * sc)
	vp.add_child(gl)
	var r := BoneRig.new()
	r.setup(key, Vector2(j.canvas[0], j.canvas[1]) * sc)
	r.size = Vector2(vp.size)
	r.base_offset = Vector2((W - j.canvas[0] * sc) / 2.0, 60)
	r.offset = r.base_offset
	vp.add_child(r)
	var mp := MotionPlayer.new()
	var f := 1.0 if side == "hero" else -1.0
	var sn := Motion.set_name_for(key, side)
	if not mp.setup(sn, f, 0.0, r):
		push_error("no motion set for " + key)
		quit(1)
		return
	if clips.size() == 1 and clips[0] == "all":
		clips = []
		for k in mp.set_d:
			if mp.has_clip(k):
				clips.append(k)
	print("set ", sn, " clips ", clips)
	for cn in clips:
		if not mp.has_clip(cn):
			print("skip ", cn, ": not in ", sn)
			continue
		var frames: Array = []
		var impact_i := -1
		mp.act = {}
		mp.hit = {}
		mp.dd = cn == "idle_dd"
		mp.t_idle = 0.0
		var dur := 0.0
		if cn.begins_with("idle"):
			dur = float(mp.set_d[cn].dur)
		elif cn.begins_with("hit"):
			mp.play_hit(cn == "hit_heavy")
			dur = float(mp.set_d[cn].dur) + 0.15
		else:
			var imp := mp.play(cn)
			dur = float(mp.set_d[cn].dur) + 0.15
			impact_i = int(round(imp * FPS))
		var n := int(ceil(dur * FPS))
		for i in n:
			mp.apply(r, 0.0 if i == 0 else 1.0 / FPS)
			await process_frame
			await process_frame
			var img := vp.get_texture().get_image()
			img.save_png("%s/%s_%s_%03d.png" % [out, key, cn, i])
			frames.append(img)
		# strip of every fourth frame, impact frame marked
		var picks: Array = []
		for i in range(0, n, 4):
			picks.append(i)
		if impact_i >= 0 and not picks.has(impact_i):
			picks.append(impact_i)
			picks.sort()
		var tw := 280
		var th := 300
		var strip := Image.create(tw * picks.size(), th, false, Image.FORMAT_RGBA8)
		for pi in picks.size():
			var im: Image = frames[picks[pi]].duplicate()
			im.resize(tw, th, Image.INTERPOLATE_BILINEAR)
			if picks[pi] == impact_i:
				for x in tw:
					for y in [0, 1, 2, th - 1, th - 2, th - 3]:
						im.set_pixel(x, y, Color.RED)
			strip.blit_rect(im, Rect2i(0, 0, tw, th), Vector2i(pi * tw, 0))
		strip.save_png("%s/%s_%s_strip.png" % [out, key, cn])
		print("rendered ", cn, " ", n, " frames")
	quit()
