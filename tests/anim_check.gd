extends SceneTree
## Asks of every figure what has gone wrong before (docs/ANIMATION_LESSONS.md, section 2: a rule that is broken twice becomes a tool, three times a question here).
## godot --headless --path . --script res://tests/anim_check.gd [-- everyone | key ...]      without a key: only those in data/motions/done.json, who must pass (part of the gate)
##   LOOSE  nobody has yet looked at the figure as a whole and listed what hangs on it (tools/anim/loose.py)
##   STILL  parts that never stir while it waits (the share of its pictures that do not move against the one they hang from)
##   MOUTH  a jaw that never opens or never shuts while it waits
##   HAND   a long weapon swung with one hand while the other hangs empty
##   JUMP   a joint that turns more than 60 degrees in a sixtieth of a second: the clip and the bone
##   ARM    a held weapon that lies against its own arm as it waits (less than 18 degrees from the forearm)
##   NAME   a clip hides or re-orders a layer the drawing no longer has (its flask stayed in his fist after the throw); write "@bone" instead
##   CAST   a spell with no hand, thing or mouth to come from, on a figure that has hands
const LONG := ["halberd", "polearm", "pike", "spear", "staff", "pole", "bill", "glaive", "scythe", "boat_hook", "harpoon", "trident", "lance", "crook", "greatsword", "maul", "partisan"]
func _initialize() -> void:
	var done: Array = JSON.parse_string(FileAccess.get_file_as_string("res://data/motions/done.json")).done
	var asked := OS.get_cmdline_user_args()
	var keys := []
	for h in Data.HEROES:
		keys.append(h)
	keys.append_array(Data.ENEMIES.keys())
	if asked.is_empty():
		keys = done
	elif asked[0] != "everyone":
		keys = Array(asked)
	var sum := {}
	var bad := 0
	for k in keys:
		if not BoneRig.has_rig(k):
			continue
		var f := look(k)
		for x in f:
			sum[x[0]] = int(sum.get(x[0], 0)) + 1
		if (not asked.is_empty() and asked[0] != "everyone") or (done.has(k) and not f.is_empty()):
			for x in f:
				print("%s %s  %s  %s" % ["FAIL" if done.has(k) else "    ", k, x[0], x[1]])
		if done.has(k):
			bad += f.size()
			if f.is_empty():
				print("ok   ", k)
	print("%d figures: " % keys.size(), sum)
	print("PASS anim_check" if bad == 0 else "FAIL %d findings on figures said to be done" % bad)
	quit(0 if bad == 0 else 1)

func look(k: String) -> Array:
	var out := []
	var hero: bool = Data.HEROES.has(k.get_slice("__", 0))      # (a path of a hero too: until 2027-01-01 the paths were asked as foes, with the clips every foe shares)
	var j: Dictionary = Data._load_json(BoneRig.path_for(k))
	var r := BoneRig.new()
	r.setup(k, Vector2(j.canvas[0], j.canvas[1]) * 0.6)
	var mp := MotionPlayer.new()
	if not mp.setup(Motion.set_name_for(k, "hero" if hero else "foe"), Motion.faces(k), 0.0, r):
		r.free()
		return [["SET", "no motions at all"]]
	if not Motion.load_set("loose").get("rigs", {}).has(k):
		out.append(["LOOSE", "not looked at as a whole yet"])
	var B: Dictionary = r.bones()
	var named := {}
	for l in r.rig.layers:
		named[l.name] = true
		named["@" + String(l.bone)] = true
	for n in mp.set_d:
		var c: Variant = mp.set_d[n]
		if not (c is Dictionary and c.has("keys")):
			continue
		for part in ["hide", "z"]:
			for w in (c[part] if c.get(part) is Array else []):
				for q in w[2]:
					if not named.has(String(q)):
						out.append(["NAME", "%s %s: no layer %s" % [n, part, q]])
	# ---- waiting, twelve seconds of it
	var lo := {}
	var hi := {}
	for i in 360:
		mp.apply(r, 1.0 / 30.0)
		for b in B:
			var a := float(r.angles.get(b, 0.0))
			lo[b] = minf(float(lo.get(b, a)), a)
			hi[b] = maxf(float(hi.get(b, a)), a)
	var still := []
	var parts := 0
	for b in B:
		if B[b].parent == null or String(b).begins_with("foot") or not (r.rig.layers as Array).any(func(l): return l.bone == b):
			continue
		parts += 1
		if float(hi[b]) - float(lo[b]) < 0.5 and not r.flow.has(b) and not r.loose.has(b):
			still.append(b)
	if parts > 0 and still.size() > parts * 0.25:
		out.append(["STILL", "%d of %d: %s" % [still.size(), parts, ", ".join(still)]])
	for b in B:
		if String(b) == "jaw" and float(hi[b]) - float(lo[b]) < 8.0:
			out.append(["MOUTH", "moves %.1f degrees" % (float(hi[b]) - float(lo[b]))])
	# ---- its weapon
	for b in B:
		if not str(B[b].parent).begins_with("hand"):
			continue
		var side := str(B[b].parent).right(1)
		var other := "f" if side == "n" else "n"
		if LONG.any(func(w): return w in String(b)) and B.has("hand_" + other) and mp.grips.is_empty():
			var full := false
			for q in B:
				full = full or str(B[q].parent) == "hand_" + other
			if not full:
				out.append(["HAND", "%s in one hand, the other is empty" % b])
		if not mp._long_props.has(b) and not ["sword", "rapier", "mace", "axe", "dagger", "sabre", "cutlass", "club", "cudgel", "hammer"].any(func(w): return w in String(b)):
			continue
		var fo := "forearm_" + side
		if B.has(fo):
			var tip := mp._far_point(r, String(b))
			var piv := Vector2(B[b].pivot[0], B[b].pivot[1])
			if piv.distance_to(tip) < 90.0:
				continue
			var wd: Vector2 = r.bone_xform(String(b), {}).basis_xform(tip - piv)
			var ad: Vector2 = r.bone_xform(fo, {}).basis_xform(Vector2(B[fo].pivot[0], B[fo].pivot[1]) - Vector2(B[B[b].parent].pivot[0], B[B[b].parent].pivot[1]))
			if absf(rad_to_deg(wd.angle_to(ad))) < 18.0:
				out.append(["ARM", "%s lies along its own forearm" % b])
	# ---- every clip, a sixtieth at a time
	var used := []      # a set with a clip for each of its moves never plays the ones it is built on
	var own: Dictionary = mp.set_d.get("intents", {})
	if not own.is_empty() and Data.ENEMIES.has(k) and (Data.ENEMIES[k].intents as Dictionary).values().all(func(q): return own.has(q.name)):
		used = own.values()
	for c in mp.set_d:
		if not used.is_empty() and not used.has(c):
			continue
		if not mp.has_clip(c) or mp.set_d[c].get("loop", false) or c == "death" or c == "step":
			continue
		mp.hit = {}
		mp.act = {}
		for i in 20:
			mp.apply(r, 1.0 / 60.0)
		if String(c).begins_with("hit"):
			continue
		if String(c).begins_with("act_"):
			continue
		mp.play(c)
		var fx := String(mp.set_d[c].get("fx", ""))
		if ["bolt", "wave", "hex"].any(func(w): return fx.begins_with(w)) and mp.cast_from(r).is_empty() and B.keys().any(func(b): return String(b).begins_with("hand")):
			out.append(["CAST", c])
		mp.reach_px = 250.0 if mp.goes() else 0.0
		var was := {}
		for b in B:
			was[b] = rad_to_deg(r.world_angle(b))
		var worst := 0.0
		var where := ""
		for i in int(float(mp.set_d[c].dur) * 60.0 / mp.rate()) + 30:
			mp.apply(r, 1.0 / 60.0)
			for b in B:
				if mp.dyn.has(b) or String(b) in ["hand_min", "hand_hour"]:      # (a clock's hands)
					continue
				var now := rad_to_deg(r.world_angle(b))      # as the eye sees it, not against the bone it hangs from
				var d := absf(wrapf(now - float(was[b]), -180.0, 180.0))
				was[b] = now
				if d > worst:
					worst = d
					where = b
		if worst > 60.0:
			out.append(["JUMP", "%s: %s %.0f degrees in a frame" % [c, where, worst]])
	r.free()
	return out
