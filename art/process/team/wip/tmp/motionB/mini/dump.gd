extends SceneTree
## dump.gd -- <out.json dir> [clip:frame,clip:frame|std|all] key...
const FPS := 30.0
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	for key in a.slice(2):
		_one(a[0], a[1], key)
	quit()
func snap(r: BoneRig, n: String, res: Array) -> void:
	r._sort_layers()
	var root := r._root()
	var fx := Transform2D(0.0, Vector2(r.offset.x, r.base_offset.y))
	var c := {}
	var L := []
	for l in r.order:
		if r.hide_layers.has(l.name): continue
		var x: Transform2D = root * r.bone_xform(String(l.bone), c) if r.rig.bones.has(l.bone) else fx
		L.append([l.name, x.x.x, x.x.y, x.y.x, x.y.y, x.origin.x, x.origin.y])
	res.append({"n": n, "L": L, "ang": r.angles.duplicate()})
func _one(out: String, what: String, key: String) -> void:
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	var r := BoneRig.new()
	r.setup(key, Vector2(j.canvas[0], j.canvas[1]))
	var hero := FileAccess.file_exists("res://data/motions/hero_%s.json" % key.split("__")[0])
	var sn := Motion.set_name_for(key, "hero" if hero else "foe")
	var mp := MotionPlayer.new()
	if not mp.setup(sn, 1.0 if hero else -1.0, 0.0, r):
		print("NO SET ", key); return
	var res := []
	mp.apply(r, 0.0)
	snap(r, "rest", res)
	var clips := []
	var ask := {}
	if what != "std" and what != "all":
		for q in what.split(","):
			var qq: PackedStringArray = q.split(":")
			ask[qq[0]] = []
			for z in qq.slice(1): ask[qq[0]].append(int(z))
	for k in mp.set_d:
		if mp.has_clip(k) and not String(k).begins_with("idle") and not clips.has(k):
			if ask.is_empty() or ask.has(k): clips.append(k)
	clips.sort()
	for cn in clips:
		mp.act = {}; mp.hit = {}; mp.t_idle = 0.0
		mp.feet = {}; mp._prop_fix = {}; mp._lift = 0.0
		for b in mp.dyn: mp.dyn[b].phi = NAN
		var dur := float(mp.set_d[cn].dur)
		var at := []
		var heavyhit := false
		if String(cn).begins_with("hit"):
			mp.play_hit(cn == "hit_heavy"); at = [int(dur * FPS * 0.3)]
		else:
			var imp := mp.play(cn)
			at = [int(dur * FPS * 0.5), int(dur * FPS) - 1] if String(cn).contains("death") or String(cn).contains("die") else [int(imp * FPS)]
		if what == "all": at = range(0, int(dur * FPS), 2)
		if ask.has(cn) and not ask[cn].is_empty(): at = ask[cn]
		for i in int(at.max()) + 1:
			mp.apply(r, 0.0 if i == 0 else 1.0 / FPS)
			if at.has(i): snap(r, cn + ":" + str(i), res)
	var f := FileAccess.open(out + "/" + key + ".json", FileAccess.WRITE)
	f.store_string(JSON.stringify({"set": sn, "ground": j.ground, "canvas": j.canvas, "poses": res, "grips": mp.grips.map(func(g): return [g.prop, g.side]), "dyn": mp.dyn.keys()}))
	print(key, " ", sn, " grips ", mp.grips.map(func(g): return [g.prop, g.side]), " dyn ", mp.dyn.keys())
	r.free()
