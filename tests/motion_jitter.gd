extends SceneTree
## Looks for flicking: a part of a figure that jumps one way and straight back again within a few frames, as a thing does
## when a swing drives it into the floor and the floor throws it out again (Cole, 2026-12-30). Every clip of every rig is
## played at 60 fps over its idle, twice round, and each bone's own angle, its pivot and the whole figure's height are followed.
##   flick   the bone jumped more than 3 degrees and straight back to where it had been, or shook to and fro (two turns of its
##           direction, each more than 2.5 degrees, within six frames). One sharp turn, a wind-up let go, is not a flick.
##   pop     it turned more than 45 degrees in one frame
##   hop     its pivot, or the figure, jumped more than 4 rig px and back within three frames
##   part    a joint came apart: a bone's pivot moved off its parent by more than 14 rig px (limbs only)
## godot --headless --path . --script res://tests/motion_jitter.gd -- <out.json> heroes|foes|all|<rig ...> [limit=N]
## With "limit=N" it fails (exit 1) when the flicks and hops together pass N.

const FPS := 60.0
const HEROES := ["alchemist", "bulwark", "duelist", "elementalist", "hexweaver", "oracle", "vessel", "billman", "pursuivant"]
const LIMBS := ["upperarm", "forearm", "hand", "thigh", "shin", "foot", "head"]

func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var which: Array = a.slice(1)
	var limit := -1
	for w in which:
		if String(w).begins_with("limit="):
			limit = int(String(w).substr(6))
	var keys := []
	for f in DirAccess.open("res://data/rigs_li").get_files():
		if f.ends_with(".json"):
			var k := f.get_basename()
			if k.begins_with("ky_") or k.begins_with("keeper_"):
				continue
			var hero := HEROES.has(k.split("__")[0])
			if which.has("all") or (which.has("heroes") and hero) or (which.has("foes") and not hero) or which.has(k):
				keys.append(k)
	keys.sort()
	var report := {}
	var tot := {"flick": 0, "pop": 0, "hop": 0, "part": 0}
	for k in keys:
		var r := _audit(k, HEROES.has(k.split("__")[0]))
		if not r.is_empty():
			report[k] = r
			for c in r:
				for kind in r[c]:
					for b in r[c][kind]:
						tot[kind] += int(r[c][kind][b][0])
	var f := FileAccess.open(a[0], FileAccess.WRITE)
	f.store_string(JSON.stringify(report, " "))
	f.close()
	print("motion_jitter: %d rigs, %d with findings, %s" % [keys.size(), report.size(), str(tot)])
	quit(1 if limit >= 0 and int(tot.flick) + int(tot.hop) > limit else 0)

func _audit(key: String, hero: bool) -> Dictionary:
	var res := {}
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	var r := BoneRig.new()
	r.setup(key, Vector2(j.canvas[0], j.canvas[1]))
	root.add_child(r)
	var f := 1.0 if hero else -1.0
	var sn := Motion.set_name_for(key, "hero" if hero else "foe")
	var probe := MotionPlayer.new()
	if not probe.setup(sn, f, 0.0, r):
		r.free()
		return {}
	var clips := []
	for c in probe.set_d:
		if probe.has_clip(c) and not String(c).begins_with("idle_dd"):
			clips.append(String(c))
	if probe.has_clip("idle_dd"):
		clips.append("idle_dd")
	for c in clips:
		# one player a rig: setting one up reads the art, playing it does not
		var mp := probe
		mp.act = {}
		mp.hit = {}
		mp.dd = c == "idle_dd"
		var n := int(ceil(float(mp.set_d[c].dur) * FPS / mp.speed)) + 20
		if c.begins_with("idle"):
			n = int(ceil(float(mp.set_d[c].dur) * FPS)) * 2
		for i in 40:   # settle
			mp.apply(r, 1.0 / FPS)
		if c.begins_with("hit"):
			mp.hit = {"clip": mp.set_d[c], "t": 0.0}
		elif not c.begins_with("idle"):
			mp.play(c)
		var hist := []
		for i in n:
			mp.apply(r, 1.0 / FPS)
			var cache := {}
			var ang := {}
			var piv := {}
			for b in j.bones:
				ang[b] = rad_to_deg(r.world_angle(b))
				piv[b] = r.pivot_now(b, cache)
			hist.append({"a": ang, "p": piv, "y": r.offset.y})
		var found := _look(j, hist, c)
		if not found.is_empty():
			res[c] = found
	r.free()
	return res

func _add(o: Dictionary, kind: String, b: String, size: float, at: int) -> void:
	if not o.has(kind):
		o[kind] = {}
	var e: Array = o[kind].get(b, [0, 0.0, at])
	o[kind][b] = [int(e[0]) + 1, maxf(float(e[1]), snappedf(size, 0.1)), int(e[2])]

func _look(j: Dictionary, h: Array, clip: String) -> Dictionary:
	var o := {}
	for b in j.bones:
		if String(b).contains("wing"):   # wings beat
			continue
		var par: Variant = j.bones[b].parent
		var rest := Vector2.ZERO
		var limb := false
		for w in LIMBS:
			limb = limb or String(b).begins_with(w)
		if par != null:
			rest = Vector2(j.bones[b].pivot[0], j.bones[b].pivot[1]) - Vector2(j.bones[par].pivot[0], j.bones[par].pivot[1])
		var last := -9
		for i in range(1, h.size()):
			# turned against its parent, so a hand does not count for the arm that carries it
			var own := func(k: int) -> float:
				return float(h[k].a[b]) - (float(h[k].a[par]) if par != null else 0.0)
			var d1: float = wrapf(own.call(i) - own.call(i - 1), -180.0, 180.0)
			if absf(d1) > 45.0:
				_add(o, "pop", b, absf(d1), i)
			if i >= 2 and i + 5 < h.size() and i - last >= 4:
				var d0: float = wrapf(own.call(i - 1) - own.call(i - 2), -180.0, 180.0)
				var spike := false
				for back in [1, 2]:
					var d2: float = wrapf(own.call(i + back) - own.call(i), -180.0, 180.0)
					if d1 * d2 < 0.0 and absf(d1) > 3.0 and absf(d1 + d2) < 0.35 * absf(d1) and absf(d0) < 0.35 * absf(d1):
						spike = true
				# to and fro: the extremes of the next six frames
				var ext := []
				var way := signf(d1)
				var run := d1
				for q in range(i + 1, i + 6):
					var dq: float = wrapf(own.call(q) - own.call(q - 1), -180.0, 180.0)
					if signf(dq) == way or dq == 0.0:
						run += dq
					else:
						ext.append(absf(run))
						way = signf(dq)
						run = dq
				ext.append(absf(run))
				if ext.size() >= 3 and minf(ext[0], minf(ext[1], ext[2])) > 2.5:
					spike = true
				if spike:
					_add(o, "flick", b, absf(d1), i)
					last = i
				if par == null:
					var q0: Vector2 = h[i - 1].p[b] - h[i - 2].p[b]
					var q1: Vector2 = h[i].p[b] - h[i - 1].p[b]
					var q2: Vector2 = h[i + 1].p[b] - h[i].p[b]
					if q1.length() > 4.0 and q2.length() > 4.0 and q1.dot(q2) < 0.0 and q0.length() < q1.length() * 0.5:
						_add(o, "hop", b, q1.length(), i)
						last = i
			if par != null and limb:
				var now: float = (h[i].p[b] as Vector2).distance_to(h[i].p[par])
				if absf(now - rest.length()) > 14.0:
					_add(o, "part", b, absf(now - rest.length()), i)
	for i in range(1, h.size() - 2):
		var a1 := float(h[i].y) - float(h[i - 1].y)
		for back in [1, 2]:
			var a2 := float(h[i + back].y) - float(h[i].y)
			if a1 * a2 < 0.0 and absf(a1) > 4.0 and absf(a2) > 4.0:
				_add(o, "hop", "(figure)", minf(absf(a1), absf(a2)), i)
				break
	return o
