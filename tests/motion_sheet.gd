extends SceneTree
## A figure's clips as rows of pictures, to look them over: ten moments of each clip, the one where it lands outlined red, on one sheet a rig.
## The clip runs at a foe standing 300 px off (a grey post) if it has "dash", and the weapon's stroke is drawn.
## xvfb-run godot --path . --rendering-driver opengl3 --fixed-fps 60 --script res://tests/motion_sheet.gd -- <out.png> <rig> <hero|foe> <clip ...>
const W := 620
const H := 470
const N := 9

func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var key: String = a[1]
	var f := 1.0 if a[2] == "hero" else -1.0
	var vp := SubViewport.new()
	vp.size = Vector2i(W, H)
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(vp)
	var bg := ColorRect.new()
	bg.color = Color(0.36, 0.33, 0.3)
	bg.size = vp.size
	vp.add_child(bg)
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	var sc := 330.0 / 492.0
	var gy := 420.0
	for r in [[Rect2(0, gy, W, 2), Color(0.15, 0.12, 0.1)]]:
		var c := ColorRect.new()
		c.position = r[0].position
		c.size = r[0].size
		c.color = r[1]
		vp.add_child(c)
	# someone to strike: a hero for a foe, the Drowned Thrall for a hero
	var fk := "thrall" if f > 0 else "duelist"
	var fj: Dictionary = Data._load_json(BoneRig.path_for(fk))
	var foe := BoneRig.new()
	foe.setup(fk, Vector2(fj.canvas[0], fj.canvas[1]) * sc)
	foe.base_offset = Vector2((190.0 + 290.0 if f > 0 else W - 190.0 - 290.0) - fj.canvas[0] * sc * 0.5, gy - float(fj.ground) * sc)
	foe.offset = foe.base_offset
	foe.material = null
	foe.size = Vector2(W, H)
	foe.modulate = Color(0.75, 0.75, 0.78)
	vp.add_child(foe)
	var fm := MotionPlayer.new()
	fm.setup(Motion.set_name_for(fk, "foe" if f > 0 else "hero"), -f, 0.0, foe)
	fm.apply(foe, 0.0)
	var rig := BoneRig.new()
	rig.setup(key, Vector2(j.canvas[0], j.canvas[1]) * sc)
	rig.base_offset = Vector2((190.0 if f > 0 else W - 190.0) - j.canvas[0] * sc * 0.5, gy - float(j.ground) * sc)
	rig.offset = rig.base_offset
	rig.material = null
	rig.size = Vector2(W, H)
	vp.add_child(rig)
	var tr := BlowTrail.new()
	vp.add_child(tr)
	var mp := MotionPlayer.new()
	mp.setup(Motion.set_name_for(key, a[2]), f, 0.0, rig)
	var clips: Array = a.slice(3)
	var out := Image.create(W * N / 2, (H / 2) * clips.size(), false, Image.FORMAT_RGB8)
	for row in clips.size():
		var c: String = clips[row]
		if not mp.has_clip(c):
			print("no ", c)
			continue
		mp.act = {}
		mp.hit = {}
		mp.life = null
		tr.pts.clear()
		var keep: Variant = mp.set_d.get("life")
		mp.set_d = mp.set_d.duplicate()
		mp.set_d.erase("life")
		var loop: bool = mp.set_d[c].get("loop", false)
		var idle: Variant = mp.set_d.get("idle")
		if loop:
			mp.set_d["idle"] = mp.set_d[c]
			mp.t_idle = -40.0 / 60.0
		for i in 40:
			mp.apply(rig, 1.0 / 60.0)
		var dur := float(mp.set_d[c].dur)
		if not loop:
			if c.begins_with("hit"):
				mp.play_hit(c == "hit_heavy")
			else:
				mp.play(c)
				if mp.goes():
					mp.reach_px = 290.0
					if MotionPlayer.BLOWS.has(String(mp.set_d[c].get("fx", ""))):
						mp.meet(rig, foe.profile(f), Vector2.ZERO)
		var frames := int(ceil(dur * 60.0))
		var land := int(round(float(mp.set_d[c].get("impact", 0.0)) * frames))
		var shots := []
		for k in N:
			shots.append(int(round(float(k) * frames / (N - 1 if not loop else N))))
		if land > 0:   # the landing itself is one of them
			var best := 1
			for k in range(1, N - 1):
				if absi(shots[k] - land) < absi(shots[best] - land):
					best = k
			shots[best] = land
		for i in frames + 1:
			if i > 0:
				mp.apply(rig, 1.0 / 60.0)
				var act_on := mp.striking()
				var e: Array = mp.edge(rig, String((mp.act.clip.get("edge", {}) as Dictionary).get("bone", "")) if not mp.act.is_empty() else "")
				if String(e[0]) != "":
					var xf: Transform2D = rig._root() * rig.bone_xform(String(e[0]), {})
					tr.feed(xf * (e[1] as Vector2), xf * (e[2] as Vector2), 1.0 / 60.0, act_on)
			var k := shots.find(i)
			if k >= 0:
				await process_frame
				await RenderingServer.frame_post_draw
				var im := vp.get_texture().get_image()
				im.convert(Image.FORMAT_RGB8)
				im.resize(W / 2, H / 2, Image.INTERPOLATE_LANCZOS)
				if i == land and land > 0:
					im.fill_rect(Rect2i(0, 0, W / 2, 4), Color(0.9, 0.1, 0.1))
				im.fill_rect(Rect2i(0, 0, 1, H / 2), Color(0.1, 0.1, 0.1))
				out.blit_rect(im, Rect2i(0, 0, W / 2, H / 2), Vector2i(k * W / 2, row * H / 2))
		if keep != null:
			mp.set_d["life"] = keep
		mp.set_d["idle"] = idle
		print("done ", c)
	out.save_png(a[0])
	quit()
