class_name Motion
extends RefCounted
## Keyframed motions for the Living Ink bone rigs (animation phase, 2026-12-04).
##
## A motion set is data/motions/<set>.json: {"idle": clip, "hit": clip, "<action>": clip, ...}. A clip is
##   {"dur": seconds, "loop": bool, "impact": 0..1, "release": 0..1, "plant": bool,
##    "keys": [{"t": 0..1, "e": ease, "b": {bone: degrees}, "pel": [dx, dy], "off": [dx, dy], "lean": deg, "sq": scale,
##              "s": {bone: [dx, dy]}}],
##    "z": [[t0, t1, {layer: z}]]}
## Angles and x offsets are authored facing right (a hero's way) and mirrored for foes. Distances are stored rig px.
## Every channel is its own track: a key that leaves a bone out does not key it. One-shot clips start and end at rest
## unless they key t 0 or 1 themselves, so an action always blends out of and back into the idle.
## "pel" moves the pelvis; with "plant" the legs bend (two-bone IK) so the feet stay where they stood.
## "impact" is when the blow lands (effects and damage are synced to it), "release" when a thrown thing leaves the hand.

const DIR := "res://data/motions/"
static var _cache := {}

static func load_set(name: String) -> Dictionary:
	if _cache.has(name):
		return _cache[name]
	var path := DIR + name + ".json"
	var d := {}
	if FileAccess.file_exists(path):
		var j: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
		if j is Dictionary:
			d = j
	# a set may borrow another's clips ("base": "humanoid") and override some
	if d.has("base"):
		var merged: Dictionary = load_set(String(d.base)).duplicate()
		for k in d:
			merged[k] = d[k]
		d = merged
	for k in d:
		if d[k] is Dictionary and d[k].has("keys"):
			d[k] = _prepare(d[k])
	_cache[name] = d
	return d

## Which set drives a rig: a hero (or one of its paths) uses its calling's set; a foe its own set if one was written,
## else the archetype assigned in data/motions/foes.json.
static func set_name_for(key: String, side: String) -> String:
	var base := key.split("__")[0]
	if side == "hero":
		return "hero_" + base if FileAccess.file_exists(DIR + "hero_" + base + ".json") else ""
	if FileAccess.file_exists(DIR + "foe_" + base + ".json"):
		return "foe_" + base
	var assign := load_set("foes")
	var a: Variant = assign.get("rigs", {}).get(base, null)
	if a != null:
		return String(a)
	if not BoneRig.has_rig(key):
		return ""
	return "foe_" + body_plan(Data._load_json(BoneRig.path_for(key)).get("bones", {}))

## The body plan a foe's bones describe, which picks its archetype motion set.
static func body_plan(B: Dictionary) -> String:
	var has := func(words: Array) -> bool:
		for b in B:
			for w in words:
				if String(b).contains(w):
					return true
		return false
	if B.has("upperarm_n") or B.has("upperarm_f"):
		return "humanoid"
	if has.call(["wing"]):
		return "flier"
	if has.call(["leg_fn", "leg_hn", "leg_ff", "leg_hf", "leg_n1", "leg_f1", "leg_n_", "leg_f_", "claw"]):
		return "beast"
	if has.call(["seg", "tentacle", "coil", "arm_1", "neck", "tail"]):
		return "coil"
	return "mass"

# ------------------------------------------------------------------ preparing a clip
static func _prepare(c: Dictionary) -> Dictionary:
	var loop: bool = c.get("loop", false)
	var tracks := {}   # channel -> [[t, value, ease], ...]
	for k in c.keys:
		var t := float(k.get("t", 0.0))
		var e := String(k.get("e", "io"))
		for b in k.get("b", {}):
			_add(tracks, "b:" + b, t, float(k.b[b]), e)
		for g in k.get("g", {}):
			_add(tracks, "g:" + g, t, float(k.g[g]), e)
		for b in k.get("s", {}):
			_add(tracks, "s:" + b, t, Vector2(k.s[b][0], k.s[b][1]), e)
		if k.has("pel"):
			_add(tracks, "pel", t, Vector2(k.pel[0], k.pel[1]), e)
		if k.has("off"):
			_add(tracks, "off", t, Vector2(k.off[0], k.off[1]), e)
		if k.has("lean"):
			_add(tracks, "lean", t, float(k.lean), e)
		if k.has("sq"):
			_add(tracks, "sq", t, float(k.sq) - 1.0, e)
	for ch in tracks:
		var tr: Array = tracks[ch]
		tr.sort_custom(func(a, b): return a[0] < b[0])
		var zero: Variant = Vector2.ZERO if tr[0][1] is Vector2 else 0.0
		if not loop:
			if tr[0][0] > 0.0:
				tr.push_front([0.0, zero, "io"])
			if tr[-1][0] < 1.0:
				tr.push_back([1.0, zero, "io"])
	var out := c.duplicate()
	out["_tracks"] = tracks
	return out

static func _add(tracks: Dictionary, ch: String, t: float, v: Variant, e: String) -> void:
	if not tracks.has(ch):
		tracks[ch] = []
	tracks[ch].append([t, v, e])

static func curve(e: String, x: float) -> float:
	x = clamp(x, 0.0, 1.0)
	match e:
		"lin":
			return x
		"in":
			return x * x * x
		"out":
			return 1.0 - pow(1.0 - x, 3.0)
		"snap":   # most of the travel in the first fifth: a blow
			return 1.0 - pow(1.0 - x, 6.0)
		"back":   # overshoots a little and settles
			var c1 := 1.9
			return 1.0 + (c1 + 1.0) * pow(x - 1.0, 3.0) + c1 * pow(x - 1.0, 2.0)
		"hold":
			return 0.0 if x < 1.0 else 1.0
		_:
			return x * x * (3.0 - 2.0 * x)

## The pose of a clip at a normalized time (0..1).
static func sample(c: Dictionary, u: float) -> Dictionary:
	var loop: bool = c.get("loop", false)
	var res := {"b": {}, "g": {}, "s": {}, "pel": Vector2.ZERO, "off": Vector2.ZERO, "lean": 0.0, "sq": 0.0}
	if loop:
		u = fposmod(u, 1.0)
	else:
		u = clamp(u, 0.0, 1.0)
	var tracks: Dictionary = c.get("_tracks", {})
	for ch in tracks:
		var v: Variant = _track_at(tracks[ch], u, loop)
		if ch.begins_with("b:"):
			res.b[ch.substr(2)] = v
		elif ch.begins_with("g:"):
			res.g[ch.substr(2)] = v
		elif ch.begins_with("s:"):
			res.s[ch.substr(2)] = v
		else:
			res[ch] = v
	return res

static func _track_at(tr: Array, u: float, loop: bool) -> Variant:
	if tr.size() == 1:
		return tr[0][1]
	if loop:
		# wrap: the last key runs into the first one a period later
		var first: Array = tr[0]
		var last: Array = tr[-1]
		if u < first[0] or u >= last[0]:
			var t0: float = last[0]
			var t1: float = first[0] + 1.0
			var uu := u if u >= last[0] else u + 1.0
			return _lerp(last[1], first[1], curve(String(first[2]), (uu - t0) / max(0.0001, t1 - t0)))
	for i in range(1, tr.size()):
		if u <= tr[i][0]:
			var a: Array = tr[i - 1]
			var b: Array = tr[i]
			return _lerp(a[1], b[1], curve(String(b[2]), (u - a[0]) / max(0.0001, b[0] - a[0])))
	return tr[-1][1]

static func _lerp(a: Variant, b: Variant, x: float) -> Variant:
	return a + (b - a) * x

## Layers a clip hides at a normalized time ("hide": [[t0, t1, [layer, ...]]]).
static func hidden_at(c: Dictionary, u: float) -> Dictionary:
	var h := {}
	for z in c.get("hide", []):
		if u >= float(z[0]) and u <= float(z[1]):
			for n in z[2]:
				h[n] = true
	return h

## Draw-order overrides active at a normalized time.
static func z_at(c: Dictionary, u: float) -> Dictionary:
	for z in c.get("z", []):
		if u >= float(z[0]) and u <= float(z[1]):
			return z[2]
	return {}

# ------------------------------------------------------------------ applying a pose to a rig
## Adds pose p (scaled by w) into the accumulator acc, mirrored by facing f.
static func accumulate(acc: Dictionary, p: Dictionary, w: float, f: float) -> void:
	for b in p.b:
		acc.b[b] = acc.b.get(b, 0.0) + p.b[b] * w * f
	for b in p.s:
		var v: Vector2 = p.s[b]
		acc.s[b] = acc.s.get(b, Vector2.ZERO) + Vector2(v.x * f, v.y) * w
	acc.pel += Vector2(p.pel.x * f, p.pel.y) * w
	acc.off += Vector2(p.off.x * f, p.off.y) * w
	acc.lean += p.lean * w * f
	acc.sq += p.sq * w

static func empty_pose() -> Dictionary:
	return {"b": {}, "s": {}, "pel": Vector2.ZERO, "off": Vector2.ZERO, "lean": 0.0, "sq": 0.0}

## Two-bone IK for each leg so a foot stays planted on its rest spot while the pelvis moves (crouch, lunge).
## Solves thigh and shin angles in rig space, keeping each knee bending the way it bends at rest; the foot is turned
## back so its sole stays flat.
static func plant_feet(rig: BoneRig, pairs: Array) -> void:
	var B: Dictionary = rig.bones()
	for leg in pairs:
		var th: String = leg[0]
		var sh: String = leg[1]
		var ft: String = leg[2]
		if not (B.has(th) and B.has(sh) and B.has(ft)):
			continue
		var h0 := Vector2(B[th].pivot[0], B[th].pivot[1])
		var k0 := Vector2(B[sh].pivot[0], B[sh].pivot[1])
		var a0 := Vector2(B[ft].pivot[0], B[ft].pivot[1])
		var l1 := h0.distance_to(k0)
		var l2 := k0.distance_to(a0)
		# the hip under the current pelvis pose; the target is where the ankle stood at rest
		var parent: String = String(B[th].parent)
		var pt := rig.bone_xform(parent, {})
		var h := pt * h0
		var target := a0
		var d: float = clamp(h.distance_to(target), abs(l1 - l2) + 0.01, l1 + l2 - 0.01)
		var dir := (target - h).normalized()
		var bend := signf((k0 - h0).cross(a0 - k0))   # which side the knee sits at rest
		if bend == 0.0:
			bend = 1.0
		var cos_a: float = clamp((l1 * l1 + d * d - l2 * l2) / (2.0 * l1 * d), -1.0, 1.0)
		var knee_dir := dir.rotated(-bend * acos(cos_a))
		var knee := h + knee_dir * l1
		var ankle := h + dir * d
		# rotations relative to the rest bone vectors, net of the parent's turn
		var parent_rot := rig.world_angle(parent)
		var thigh_rot := (k0 - h0).angle_to(knee - h) - parent_rot
		var shin_rot := (a0 - k0).angle_to(ankle - knee) - (parent_rot + thigh_rot)
		rig.angles[th] = rad_to_deg(thigh_rot)
		rig.angles[sh] = rad_to_deg(shin_rot)
		rig.angles[ft] = rad_to_deg(-(parent_rot + thigh_rot + shin_rot))
