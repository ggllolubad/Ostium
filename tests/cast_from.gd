extends SceneTree
## Lists where every foe's casts leave from (MotionPlayer.cast_from), for a look over.
## godot --headless --path . --script res://tests/cast_from.gd
func _initialize() -> void:
	var n := {}
	for k in Data.ENEMIES:
		if not BoneRig.has_rig(k):
			continue
		var j: Dictionary = Data._load_json(BoneRig.path_for(k))
		var r := BoneRig.new()
		r.setup(k, Vector2(j.canvas[0], j.canvas[1]) * 0.58)
		var mp := MotionPlayer.new()
		if not mp.setup(Motion.set_name_for(k, "foe"), -1.0, 0.0, r):
			continue
		var out := []
		for c in mp.set_d:
			if mp.has_clip(c) and ["bolt", "wave", "hex", "sand", "light", "flask"].any(func(f): return String(mp.set_d[c].get("fx", "")).begins_with(f)):
				mp.play(c)
				var o := mp.cast_from(r)
				var b := String(o[0]) if not o.is_empty() else "NOTHING"
				n[b] = int(n.get(b, 0)) + 1
				out.append("%s:%s" % [c, b])
		if not out.is_empty():
			print(k, "  ", " ".join(out))
		r.free()
	print("== ", n)
	quit()
