extends SceneTree
## Things meet where they should (Cole, 2026-12-30: "the head of the mace is what is hitting an enemy [...] same logic goes for enemies too"; "his other
## hand isn't connected to it"). Every rig, every clip:
##   blow   how far the striking part is from the body it strikes at the moment it lands (display px; 0 when it is on it), against a small and a big foe
##   hand   how far a second hand strays from the thing it holds (rig px)
##   loose  a hand drawn on a held thing that no grip keeps there
## godot --headless --path . --script res://tests/motion_touch.gd -- <out.json> [rig ...]
const FPS := 60.0
const K := 0.5843

func _rig(key: String) -> BoneRig:
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	var r := BoneRig.new()
	var k := minf(K, 400.0 / maxf(1.0, float(j.ground) - float((j.get("ink", [0, 0]) as Array)[1])))
	r.setup(key, Vector2(j.canvas[0], j.canvas[1]) * k)
	r.base_offset = Vector2(-float(j.canvas[0]) * 0.5, -float(j.ground)) * k      # its feet at 0, 0
	r.offset = r.base_offset
	return r

func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var keys: Array = a.slice(1)
	if keys.is_empty():
		for k in Data.ENEMIES:
			if BoneRig.has_rig(k):
				keys.append(k)
		for f in DirAccess.get_files_at("res://data/rigs_li"):
			var k := f.get_basename()
			if k.split("__")[0] in ["duelist", "bulwark", "alchemist", "elementalist", "hexweaver", "oracle", "vessel", "billman", "pursuivant"]:
				keys.append(k)
	var heroes := ["duelist", "bulwark", "alchemist", "elementalist", "hexweaver", "oracle", "vessel", "billman", "pursuivant"]
	var stand := {}
	for k in ["duelist", "bulwark", "thrall", "barnacle_knight", "crypt_rats"]:
		var r := _rig(k)
		var m := MotionPlayer.new()
		m.setup(Motion.set_name_for(k, "hero" if k in heroes else "foe"), 1.0 if k in heroes else -1.0, 0.0, r)
		m.apply(r, 0.0)
		stand[k] = r
	var prof := {}
	for k in stand:
		for w in [1.0, -1.0]:
			prof[[k, w]] = stand[k].profile(w)
	var out := {}
	for key in keys:
		var hero: bool = String(key).split("__")[0] in heroes
		var f := 1.0 if hero else -1.0
		var r := _rig(key)
		var mp := MotionPlayer.new()
		var sn := Motion.set_name_for(key, "hero" if hero else "foe")
		if sn == "" or not mp.setup(sn, f, 0.0, r):
			continue
		mp.set_d = mp.set_d.duplicate()
		mp.set_d.erase("life")
		var res := {"mass": mp.mass, "blow": {}, "hand": {}, "loose": []}
		# hands drawn on something the other hand (or the body) carries, that no grip holds
		var B: Dictionary = r.bones()
		for s in ["n", "f"]:
			var H: String = "hand_" + s
			if not B.has(H) or mp.grips.any(func(g): return String(g.side) == s):
				continue
			var hp := Vector2(B[H].pivot[0], B[H].pivot[1])
			for b in B:
				if B[b].parent == "hand_" + ("f" if s == "n" else "n") and not String(b).begins_with("finger"):
					var reach := false
					for d in [Vector2.ZERO, Vector2(14, 0), Vector2(-14, 0), Vector2(0, 14), Vector2(0, -14)]:
						reach = reach or mp._covers(r, String(b), hp + d)
					if reach:
						res.loose.append([H, b])
		for c in mp.set_d:
			if not mp.has_clip(c):
				continue
			var cl: Dictionary = mp.set_d[c]
			var foes: Array = ["duelist", "bulwark"] if not hero else ["thrall", "barnacle_knight", "crypt_rats"]
			var blow: bool = MotionPlayer.BLOWS.has(String(cl.get("fx", "")))
			for foe in (foes if blow else [foes[0]]):
				var tr: BoneRig = stand[foe]
				var at := Vector2(f * 330.0, 0.0)
				mp.act = {}
				mp.hit = {}
				mp.feet = {}
				mp.t_idle = 0.0
				for i in 6:
					mp.apply(r, 1.0 / FPS)
				if String(c).begins_with("hit"):
					mp.play_hit(c == "hit_heavy")
				else:
					mp.play(c)
				if blow and mp.goes():
					mp.reach_px = 330.0
					mp.meet(r, prof[[foe, f]], at)
					for i in int(round(float(mp.act.get("lead", 0.0)) * FPS)):      # it may set off before the clip begins
						mp.apply(r, 1.0 / FPS)
				var n := int(ceil(float(cl.dur) * FPS / mp.rate()))
				var land := int(round(float(cl.get("impact", 0.5)) * float(cl.dur) * FPS / mp.rate()))
				for i in n:
					mp.apply(r, 1.0 / FPS)
					var hits: Array = cl.get("hits", [])
					var on := i + 1 == land
					for h in hits:
						on = on or i + 1 == int(round(float(h) * float(cl.dur) * FPS / mp.rate()))
					if blow and on and mp.act.has("fix"):
						var p := mp.point_now(r, mp.act.strike) - at
						var best := 999.0
						var cache := {}
						for ring in [0.0, 6.0, 12.0, 20.0, 30.0, 45.0, 65.0, 90.0]:
							for q in 16:
								if tr.solid_at(p + Vector2.from_angle(TAU * q / 16.0) * ring, cache):
									best = ring
									break
							if best < 999.0:
								break
						res.blow["%s>%s%s" % [c, foe, "" if i + 1 == land else " %d" % i]] = [best, roundi(p.x * f), roundi(p.y), snappedf(float(mp.act.fix.deg), 0.1), mp.act.fix.sink]
					elif blow and i + 1 == land and not mp.act.has("fix") and not cl.get("through", false):
						res.blow["%s>%s" % [c, foe]] = ["none" if mp.goes() else "stands"]
					var lw := mp._let_go_w()
					for g in mp.grips:
						if lw > 0.0 or mp.freed() > 0.0:
							continue
						if not (g.get("in", []) as Array).is_empty() and not g["in"].has(c):
							continue
						var s := String(g.side)
						var hv := r.bone_xform("hand_" + s, {}) * Vector2(B["hand_" + s].pivot[0], B["hand_" + s].pivot[1])
						var pp := Vector2(B[g.prop].pivot[0], B[g.prop].pivot[1])
						var x := r.bone_xform(String(g.prop), {})
						var d: float
						if g.get("slide", true):
							d = Geometry2D.get_closest_point_to_segment(hv, x * pp, x * (g.local as Vector2)).distance_to(hv)
						else:
							d = hv.distance_to(x * (g.local as Vector2))
						if d > float(res.hand.get(c, 0.0)) and d > 5.0:
							res.hand[c] = snappedf(d, 0.1)
		out[key] = res
		r.free()
	var fa := FileAccess.open(a[0], FileAccess.WRITE)
	fa.store_string(JSON.stringify(out))
	fa.close()
	var nb := 0
	var bad := 0
	var stands := 0
	var hands := 0
	var loose := 0
	for k in out:
		for c in out[k].blow:
			var v: Array = out[k].blow[c]
			if v[0] is String:
				stands += 1
			else:
				nb += 1
				bad += 1 if float(v[0]) > 12.0 else 0
		hands += out[k].hand.size()
		loose += 1 if not out[k].loose.is_empty() else 0
	print("blows %d, off the body %d, struck from where they stand %d; clips where a second hand leaves %d; rigs with a loose hand %d of %d" % [nb, bad, stands, hands, loose, out.size()])
	quit()
