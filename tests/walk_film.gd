extends SceneTree
## How figures go to the one they strike: one to a row, each its own blow, over a floor with marks on it so that a sliding foot shows (docs/MOVEMENT_RULES.md).
## OUT=<folder of pictures> xvfb-run godot --path . --rendering-driver opengl3 --fixed-fps 30 --script res://tests/walk_film.gd -- <rig[:clip],rig[:clip],...> [how far, px]
var rows := []
var view := SubViewport.new()
var shot := 0
var t := 0.0
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var keys := String(a[0]).split(",")
	var far := float(a[1]) if a.size() > 1 else 560.0
	var cols := 2
	var W := 640.0
	var H := 300.0
	view.size = Vector2i(1280, 900)
	view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(view)
	for i in keys.size():
		var key := String(keys[i]).get_slice(":", 0)
		var vp := Control.new()
		vp.position = Vector2(W * (i % cols), H * (i / cols))
		vp.size = Vector2(W, H)
		vp.clip_contents = true
		view.add_child(vp)
		var bg := ColorRect.new()
		bg.color = Color(0.40, 0.40, 0.37)
		bg.size = Vector2(W, H)
		vp.add_child(bg)
		var x0 := 0.0
		var gy := H - 22.0
		for k in 33:
			var m := ColorRect.new()
			m.position = Vector2(x0 + k * 20.0, gy)
			m.size = Vector2(2, 10 if k % 5 == 0 else 5)
			m.color = Color(0.1, 0.1, 0.1)
			vp.add_child(m)
		var j: Dictionary = Data._load_json(BoneRig.path_for(key))
		var hero: bool = Data.HEROES.has(key.get_slice("__", 0))
		var f := 1.0 if hero else -1.0
		var sc := 330.0 / 492.0 * minf(1.0, H / 380.0)
		var rig := BoneRig.new()
		rig.setup(key, Vector2(j.canvas[0], j.canvas[1]) * sc)
		rig.base_offset = Vector2((x0 + 110.0 if hero else x0 + W - 120.0) - j.canvas[0] * sc * 0.5, gy - float(j.ground) * sc)
		rig.offset = rig.base_offset
		rig.material = null
		rig.size = Vector2(W, H)
		vp.add_child(rig)
		var mp := MotionPlayer.new()
		mp.setup(Motion.set_name_for(key, "hero" if hero else "foe"), f, 0.0, rig)
		var clip := String(keys[i]).get_slice(":", 1) if String(keys[i]).contains(":") else ""
		if clip == "":
			for c in ["heavy", "strike", "crush", "swipe", "bite", "sweep"]:
				if mp.has_clip(c) and MotionPlayer.BLOWS.has(String(mp.set_d[c].get("fx", ""))):
					clip = c
					break
		var l := Label.new()
		l.text = "%s  %s  %s  %.1f" % [key, clip, mp.temper, mp.mass]
		l.position = Vector2(x0 + 8, 4)
		l.add_theme_font_size_override("font_size", 15)
		vp.add_child(l)
		rows.append([mp, rig, clip, far * minf(1.0, H / 380.0), false])

func _process(delta: float) -> bool:
	t += delta
	var busy := t < 0.5
	for r in rows:
		var mp: MotionPlayer = r[0]
		if t > 0.4 and not r[4] and mp.has_clip(r[2]):
			r[4] = true
			mp.play(r[2])
			mp.reach_px = r[3]
		mp.apply(r[1], delta)
		busy = busy or not mp.act.is_empty()
	if t > 0.36:      # the picture is taken here, not by the movie writer, which took only one view of several
		view.get_texture().get_image().save_jpg("%s/%04d.jpg" % [OS.get_environment("OUT"), shot], 0.92)
		shot += 1
	return not busy or t > 5.0
