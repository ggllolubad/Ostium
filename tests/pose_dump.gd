extends SceneTree
# prints, for every tile of foe_strip's sheet, the angles and shifts of the rig
const FPS := 30.0
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	for key in a.slice(1):
		await _one(a[0], key)
	quit()
func _dump(r: BoneRig, n: String, o: Array) -> void:
	var sh := {}
	for k in r.shifts: sh[k] = [r.shifts[k].x, r.shifts[k].y]
	var x := {}
	var cache := {}
	for b in r.rig.bones:
		var t: Transform2D = r.bone_xform(b, cache)
		x[b] = [t.x.x, t.x.y, t.y.x, t.y.y, t.origin.x, t.origin.y]
	o.append({"name": n, "angles": r.angles.duplicate(), "shifts": sh, "x": x})
func _one(out: String, key: String) -> void:
	var vp := SubViewport.new()
	vp.size = Vector2i(620, 560)
	root.add_child(vp)
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	var r := BoneRig.new()
	r.setup(key, Vector2(j.canvas[0], j.canvas[1]))
	r.size = Vector2(vp.size)
	vp.add_child(r)
	var mp := MotionPlayer.new()
	if not mp.setup(Motion.set_name_for(key, "hero"), 1.0, 0.0, r):   # heroes face right (scripts/ui_unit.gd setup). Until 2026-12-31 this was -1: every hero's motions were judged mirrored
		print("NO MOTION"); return
	var o := []
	mp.t_idle = 0.0
	mp.apply(r, 0.0)
	_dump(r, "rest", o)
	var clips := []
	for k in mp.set_d:
		if mp.has_clip(k) and not String(k).begins_with("idle") and not clips.has(k): clips.append(k)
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
			at = [int(dur * FPS * 0.5), int(dur * FPS) - 1] if String(cn).contains("death") else [int(imp * FPS)]
		for i in int(at.max()) + 1:
			mp.apply(r, 0.0 if i == 0 else 1.0 / FPS)
			if at.has(i): _dump(r, cn, o)
	var f := FileAccess.open(out + "/ang_" + key + ".json", FileAccess.WRITE)
	f.store_string(JSON.stringify(o))
	f.close()
	print("saved ", key, " ", o.size())
