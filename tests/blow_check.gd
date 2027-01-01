extends SceneTree
## What goes wrong in a figure's own blows, asked of the game's own player (docs/ANIMATION_LESSONS.md, rules 41 and 50 to 54): a drawn sheet knows nothing of planted feet, second hands or weight.
## godot --headless --path . --script res://tests/blow_check.gd -- <foe> ...      prints kind, figure, clip, what, how much, from when; quiet when all is well
##   FLOOR  a part goes under the floor: a body's by more than DEEP, what a hand holds by more than HELD (Cole, 2026-12-30: "be more lenient with ground clipping")
##   FLOAT  both feet hang above the floor while the clip says they stand
##   FACE   an arm, a hand or what it holds lies over the front of its own face ("covers": true in the clip: it means to)
##   HAFT   the second hand has come off what it holds
const DEEP := 12.0
const HELD := 34.0
const BODY := ["head", "jaw", "neck", "leg", "shin", "foot", "thigh", "pelvis", "spine", "body", "hand", "arm", "tail", "claw", "torso", "wing"]
const FPS := 30.0
var said := {"FLOOR": 0, "FLOAT": 0, "FACE": 0, "HAFT": 0}

func _initialize() -> void:
	for key in OS.get_cmdline_user_args():
		_ask(key)
	print(said)
	quit()

func _ask(key: String) -> void:
	var path := BoneRig.path_for(key)
	var d: Dictionary = Data._load_json("res://data/motions/foe_%s.json" % key)
	if d.is_empty():
		print("no set: ", key)
		return
	var j: Dictionary = Data._load_json(path)
	for clip in _uniq(d.get("intents", {}).values()):
		var rig := BoneRig.new()
		rig.setup(key, Vector2(j.canvas[0], j.canvas[1]))
		rig.base_offset = Vector2.ZERO
		root.add_child(rig)
		var mp := MotionPlayer.new()
		mp.setup(Motion.set_name_for(key, "foe"), Motion.faces(key), 0.0, rig)
		if not mp.has_clip(clip):
			rig.queue_free()
			continue
		for i in 10:
			mp.apply(rig, 1.0 / FPS)
		var B: Dictionary = rig.bones()
		var was := {}
		for b in B:
			was[b] = maxf(mp._low_of(rig, b) - rig.offset.y, rig.ground() * rig.ds)
		var feet := []
		for l in mp.legs:
			for q in [l[2], l[1]]:
				if B.has(q):
					feet.append(q)
					break
		var face := _face(rig, mp.facing)
		var seen0 := _over(rig, face, mp.facing)
		var mouth := face.filter(func(f): return f[2] >= 4)      # the mouth by itself: five of twelve figures held a hand over it and only the whole face was counted (2026-12-31)
		var mouth0 := _over(rig, mouth, mp.facing)
		var palms := []
		for g in mp.grips:
			var hand := "hand_" + String(g.side)
			if B.has(hand) and (g.get("in", []) as Array).is_empty():
				palms.append([g, hand, rig.bone_xform(hand, {}).affine_inverse() * (rig.bone_xform(String(g.prop), {}) * (g.local as Vector2))])
		for q in d.get(clip, {}).get("cues", []):
			for f in ["on", "to_on"]:
				if q.has(f) and not String(q[f]) in ["floor", "foe", "root"] and not rig.bones().has(q[f]):
					print("CUE    %-24s %-14s %s hangs on \"%s\", which this figure has not" % [key, clip, q["do"], q[f]])
		mp.play(clip)
		mp.reach_px = 300.0 if mp.goes() else 0.0      # it runs up, as in the fight: what only goes wrong on the way there was not seen without (2026-12-31)
		var deep := {}
		var run := {}      # kind -> [frames in a row, worst, from]
		var best := {}
		for i in 110:
			if mp.act.is_empty():
				break
			var c: Dictionary = mp.act.clip
			var u := float(mp.act.t) / float(c.dur)
			mp.apply(rig, 1.0 / FPS)
			for b in B:
				if d.get("dyn", {}).has(b) or d.get("tether", {}).has(b) or b in d.get("burrows", []):
					continue
				var under: float = (mp._low_of(rig, b) - float(was[b])) / rig.ds
				if under > (DEEP if BODY.any(func(w): return String(b).contains(w)) else HELD) and under > float(deep.get(b, [0.0])[0]):
					deep[b] = [under, u]
			if not feet.is_empty() and c.get("plant", false) and not c.get("free", false):
				var gap := INF
				for b in feet:
					gap = minf(gap, (rig.ground() * rig.ds - mp._low_of(rig, b)) / rig.ds)
				_count(run, best, "FLOAT", gap, 9.0, u)
			if not c.get("covers", false) and not face.is_empty():
				_count(run, best, "FACE", maxf(_over(rig, face, mp.facing) - seen0, 0.0 if mouth.size() < 4 else (_over(rig, mouth, mp.facing) - mouth0) * 0.4), 0.16, u)
			for p in palms:
				var g: Dictionary = p[0]
				if mp.freed() > 0.3 or mp._let_go_w() > 0.3:
					continue
				var at: Vector2 = rig.bone_xform(p[1], {}) * (p[2] as Vector2)
				var P: Transform2D = rig.bone_xform(String(g.prop), {})
				var a: Vector2 = P * Vector2(B[g.prop].pivot[0], B[g.prop].pivot[1])
				var z: Vector2 = P * (g.local as Vector2)
				var n := Geometry2D.get_closest_point_to_segment_uncapped(at, a, z)
				_count(run, best, "HAFT", at.distance_to(n), 0.022 * rig.ground(), u)
		rig.queue_free()
		if not deep.is_empty():
			said.FLOOR += 1
			print("FLOOR  %-24s %-14s %s" % [key, clip, ", ".join(deep.keys().map(func(b): return "%s %d at %.2f" % [b, deep[b][0], deep[b][1]]))])
		for k in best:
			if best[k][0] >= {"FLOAT": 5, "FACE": 5, "HAFT": 4}[k]:
				said[k] += 1
				print("%-6s %-24s %-14s %s for %.1f s, from %.2f" % [k, key, clip, ("%d%%" % (best[k][1] * 100.0)) if k == "FACE" else "%d px" % best[k][1], best[k][0] / FPS, best[k][2]])

func _count(run: Dictionary, best: Dictionary, k: String, v: float, most: float, u: float) -> void:
	if v <= most:
		run.erase(k)
		return
	var r: Array = run.get(k, [0, 0.0, u])
	r = [r[0] + 1, maxf(r[1], v), r[2]]
	run[k] = r
	if not best.has(k) or r[0] >= best[k][0]:
		best[k] = r

## Points on the front of the face as it was drawn, [bone, rig px, z]: the forward half of the biggest picture on the head, below the brow.
func _face(rig: BoneRig, facing: float) -> Array:
	var big := {}
	for l in rig.rig.layers:
		if String(l.bone) == "head" and not String(l.name).contains("rim") and (big.is_empty() or l.size[0] * l.size[1] > big.size[0] * big.size[1]):
			big = l
	if big.is_empty() or not rig.layer_tex.has(big.name):
		return []
	var im := _im(rig, big.name)
	var out := []
	for x in 7:
		for y in 7:
			var q := Vector2(float(big.pos[0]) + float(big.size[0]) * (0.06 + 0.085 * x if facing < 0 else 0.94 - 0.085 * x), float(big.pos[1]) + float(big.size[1]) * (0.36 + 0.085 * y))
			if _solid(rig, big.name, im, q):
				out.append([q, float(big.z), y])
	return out if out.size() > 8 else []

var _ims := {}
func _im(rig: BoneRig, n: String) -> Image:
	var k := rig.key + "/" + n
	if not _ims.has(k):
		var e: Array = rig.layer_tex.get(n, [])
		_ims[k] = rig.art_image(e) if not e.is_empty() and e[0] != null else null
	return _ims[k]

func _solid(rig: BoneRig, n: String, im: Image, p: Vector2) -> bool:
	if im == null:
		return false
	var q: Vector2 = p - (rig.layer_tex[n][1] as Vector2)
	return q.x >= 0.0 and q.y >= 0.0 and q.x < im.get_width() and q.y < im.get_height() and im.get_pixel(int(q.x), int(q.y)).a > 0.5

func _over(rig: BoneRig, face: Array, _facing: float) -> float:
	if face.is_empty():
		return 0.0
	var H: Transform2D = rig.bone_xform("head", {})
	var hid := 0
	var on := []
	var head_z := -INF
	for l in rig.rig.layers:
		if String(l.bone) == "head" and float(l.z) == float(face[0][1]):
			head_z = rig._z_of(l)
	for l in rig.rig.layers:
		if _armish(rig, String(l.bone)) and rig._z_of(l) > head_z and not rig.hide_layers.has(l.name):
			on.append([l.name, rig.bone_xform(String(l.bone), {}).affine_inverse(), _im(rig, l.name)])
	for f in face:
		var p: Vector2 = H * (f[0] as Vector2)
		for o in on:
			if _solid(rig, o[0], o[2], (o[1] as Transform2D) * p):
				hid += 1
				break
	return float(hid) / face.size()

func _armish(rig: BoneRig, b: String) -> bool:
	var cur: Variant = b
	while cur != null and rig.bones().has(cur):
		if String(cur).begins_with("hand") or String(cur).begins_with("forearm") or String(cur).begins_with("upperarm"):
			return true
		cur = rig.bones()[cur].parent
	return false

func _uniq(a: Array) -> Array:
	var o := []
	for x in a:
		if not o.has(x):
			o.append(x)
	return o
