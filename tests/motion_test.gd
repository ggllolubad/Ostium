extends SceneTree
## Every rig gets a motion set and every clip of it plays: no missing sets, no NaN poses, and the bones a clip keys
## exist on the rig (a typo in a bone name would silently do nothing). Also checks that every card maps to a clip
## in its calling's set. godot --headless --path . --script res://tests/motion_test.gd

func _initialize() -> void:
	var fails := 0
	var plans := {}
	var no_reach := []
	var d := DirAccess.open("res://data/rigs_li")
	var keys := []
	for f in d.get_files():
		if f.ends_with(".json"):
			keys.append(f.get_basename())
	keys.sort()
	const HEROES := ["alchemist", "bulwark", "duelist", "elementalist", "hexweaver", "oracle", "vessel"]
	for k in keys:
		if OS.get_environment("MT_VERBOSE") != "":
			print("rig ", k)
		var side := "hero" if HEROES.has(k.split("__")[0]) else "foe"
		var sn := Motion.set_name_for(k, side)
		if sn == "":
			print("FAIL no motion set: ", k)
			fails += 1
			continue
		plans[sn] = plans.get(sn, 0) + 1
		var r := BoneRig.new()
		r.setup(k, Vector2(360, 492))
		var mp := MotionPlayer.new()
		if not mp.setup(sn, 1.0 if side == "hero" else -1.0, 0.0, r):
			print("FAIL set did not load: ", sn, " for ", k)
			fails += 1
			r.free()
			continue
		if side == "foe" and mp.groups.get("reach", []).is_empty():
			no_reach.append(k)
		var B := r.bones()
		for cn in mp.set_d:
			if not mp.has_clip(cn):
				continue
			var c: Dictionary = mp.set_d[cn]
			if side == "hero":
				for ch in c._tracks:
					if String(ch).begins_with("b:") and not B.has(String(ch).substr(2)):
						print("FAIL ", k, " clip ", cn, " keys a bone the rig lacks: ", String(ch).substr(2))
						fails += 1
			mp.act = {}
			if cn.begins_with("hit"):
				mp.play_hit(cn == "hit_heavy")
			elif not cn.begins_with("idle"):
				mp.play(cn)
			for i in 12:
				mp.apply(r, float(c.dur) / 11.0)
				for b in r.angles:
					if is_nan(float(r.angles[b])):
						print("FAIL NaN ", k, " ", cn, " ", b)
						fails += 1
		r.free()
	# every card of a calling reaches a clip of that calling's set
	var missing := 0
	for cid in Data.CARDS:
		var c: Dictionary = Data.CARDS[cid]
		var cls := String(c.get("cls", ""))
		if not HEROES.has(cls):
			continue
		var sd := Motion.load_set("hero_" + cls)
		if CardMotion.clip_for(cid, sd) == "":
			print("FAIL card without a motion: ", cid, " (", CardMotion.slot_for(c), ")")
			missing += 1
	fails += missing
	print("sets used: ", plans)
	print("foes with no striking chain (they lunge with the whole body): ", no_reach.size(), " ", no_reach.slice(0, 30))
	print("motion_test: ", "OK" if fails == 0 else "%d FAILURES" % fails)
	quit(1 if fails > 0 else 0)
