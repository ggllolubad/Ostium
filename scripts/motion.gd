class_name Motion
extends RefCounted
## Keyframed motions for the Living Ink bone rigs (animation phase, 2026-12-04).
##
## A motion set is data/motions/<set>.json: {"idle": clip, "hit": clip, "<action>": clip, ...}. A clip is
##   {"dur": seconds, "loop": bool, "impact": 0..1, "release": 0..1, "plant": bool,
##    "keys": [{"t": 0..1, "e": ease, "b": {bone: degrees}, "pel": [dx, dy], "off": [dx, dy], "lean": deg, "sq": scale,
##              "s": {bone: [dx, dy]}, "h": {"n"|"f": [dx, dy]}, "drop": 0..1}],
##    "z": [[t0, t1, {layer: z}]]}
## Angles and x offsets are authored facing right (a hero's way) and mirrored for foes. Distances are stored rig px.
## Every channel is its own track: a key that leaves a bone out does not key it. One-shot clips start and end at rest
## unless they key t 0 or 1 themselves, so an action always blends out of and back into the idle.
## "drop" lets a beast's body down until its belly lies on the floor (1), its legs folding under it: a death, a crouch.
## "pel" moves the pelvis; with "plant" the legs bend (two-bone IK) so the feet stay where they stood.
## "h" moves a hand that the set says stays on something ("hands", MotionPlayer._put_hands) from where it is drawn; the arm follows it.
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
		if d[k] is Dictionary and d[k].get("keys") is Array:   # an Array: a bone may be called "keys" too (dyn)
			d[k] = _prepare(d[k])
	_cache[name] = d
	return d

## How a figure waits, for all who have no "life" of their own yet: its idle, its small acts, its breath (data/motions/waits.json, tools/anim/foe_waits.py, 2026-12-31).
static var _waits: Dictionary = {}
static func waits_for(key: String) -> Dictionary:
	if _waits.is_empty():
		var p := DIR + "waits.json"
		var j: Variant = JSON.parse_string(FileAccess.get_file_as_string(p)) if FileAccess.file_exists(p) else null
		_waits = j if j is Dictionary else {"-": {}}
	var d: Dictionary = _waits.get(key, {})
	if not d.is_empty() and not d.has("_ready"):
		for k in d:
			if d[k] is Dictionary and d[k].get("keys") is Array:
				d[k] = _prepare(d[k])
		d["_ready"] = true
	return d

## Which set drives a rig: a hero (or one of its paths) uses its calling's set; a foe its own set if one was written,
## else the archetype assigned in data/motions/foes.json.
static func set_name_for(key: String, side: String) -> String:
	if key.begins_with("ky_") or key.begins_with("folk_"):      # the Abbey's people: a set for the person, or for the person at that place
		var at := "abbey_" + key.trim_prefix("ky_").trim_prefix("folk_")
		if not FileAccess.file_exists(DIR + at + ".json"):
			at = "abbey_" + key.trim_prefix("ky_").trim_prefix("folk_").get_slice("_", 0)
		return at if FileAccess.file_exists(DIR + at + ".json") else ""
	var base := key.split("__")[0]
	if side == "hero":
		# a path can carry its own set ("base": "hero_<calling>" plus what it changes: a two-handed sword, a staff)
		if FileAccess.file_exists(DIR + "hero_" + key + ".json"):
			return "hero_" + key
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

## Which way a figure is drawn looking: 1 right (heroes), -1 left (foes). The Abbey's people are drawn both ways ("left" in data/motions/abbey.json).
static func faces(key: String) -> float:
	if key.begins_with("ky_") or key.begins_with("folk_"):
		return -1.0 if (load_set("abbey").get("left", []) as Array).has(key) else 1.0
	return 1.0 if Data.HEROES.has(key.split("__")[0]) else -1.0

## The body plan a foe's bones describe, which picks its archetype motion set. Bone names are read as words
## ("swing" is not a wing, "leg_n2" is a leg). A figure that grows from or sits on its base (a throne, a pool, a heap
## named as its root bone) plays the rooted version, whose base never moves.
static func body_plan(B: Dictionary) -> String:
	var words := {}
	var root := ""
	for b in B:
		if B[b].parent == null and root == "":
			root = String(b)
		for w in String(b).split("_"):
			words[w.rstrip("0123456789")] = true
	var has := func(list: Array) -> bool:
		for w in list:
			if words.has(w):
				return true
		return false
	var plan := "mass"
	if words.has("upperarm"):
		plan = "humanoid"
	elif has.call(["wing"]):
		plan = "flier"
	elif has.call(["leg", "claw"]) and not has.call(["seg", "tentacle"]):
		plan = "beast"
	elif has.call(["seg", "tentacle", "coil", "arm", "neck", "tail"]):
		plan = "coil"
	var rooted := false
	for w in root.split("_"):
		if w.rstrip("0123456789") in ["floor", "base", "throne", "pool", "hole", "heap", "mound", "nest", "plinth", "pedestal",
				"shaft", "hull", "sea", "water", "road", "mill", "case", "pier", "stake", "web", "hall", "spire", "disc",
				"wheel", "stack", "ice", "firebox", "curtain", "lap", "swing"]:
			rooted = true
	if rooted and plan != "flier":
		plan += "_rooted"
	return plan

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
		for b in k.get("h", {}):
			_add(tracks, "h:" + b, t, Vector2(k.h[b][0], k.h[b][1]), e)
		if k.has("pel"):
			_add(tracks, "pel", t, Vector2(k.pel[0], k.pel[1]), e)
		if k.has("off"):
			_add(tracks, "off", t, Vector2(k.off[0], k.off[1]), e)
		if k.has("lean"):
			_add(tracks, "lean", t, float(k.lean), e)
		if k.has("sq"):
			_add(tracks, "sq", t, float(k.sq) - 1.0, e)
		if k.has("drop"):
			_add(tracks, "drop", t, float(k.drop), e)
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
		"heave":   # a weight let go: slow at first, fastest as it lands, and long enough on the way to be seen
			return pow(x, 1.75)
		"snap":   # most of the travel early: a blow (fast, but never a one-frame jump)
			return 1.0 - pow(1.0 - x, 4.0)
		"flick":   # quick, from someone who was at rest: a frame or two to get going, then most of the way at once ("snap" out of standing still was a jump of 8 px in one frame, 2026-12-31)
			return 1.0 - pow(1.0 - pow(x, 1.7), 3.2)
		"settle":   # the same for "out"
			return 1.0 - pow(1.0 - pow(x, 1.6), 2.3)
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
	var res := {"b": {}, "g": {}, "s": {}, "h": {}, "pel": Vector2.ZERO, "off": Vector2.ZERO, "lean": 0.0, "sq": 0.0, "drop": 0.0}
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
		elif ch.begins_with("h:"):
			res.h[ch.substr(2)] = v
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
			if first[2] == "flow" and tr.size() > 2:
				return _hermite(last, [t1, first[1]], _slope(tr, tr.size() - 1, loop), _slope(tr, 0, loop), uu)
			return _lerp(last[1], first[1], curve(String(first[2]), (uu - t0) / max(0.0001, t1 - t0)))
	for i in range(1, tr.size()):
		if u <= tr[i][0]:
			var a: Array = tr[i - 1]
			var b: Array = tr[i]
			if b[2] == "flow":
				return _flow(tr, i, u, loop)
			return _lerp(a[1], b[1], curve(String(b[2]), (u - a[0]) / max(0.0001, b[0] - a[0])))
	return tr[-1][1]

## "flow": the channel passes through its keys without stopping at each (2026-12-30). Every other ease starts and ends at rest,
## so a pose with five keys was five little moves with a halt between them, which is what made the idles read as a machine.
## The slope at a key is that of its two neighbours, and none where the channel turns back, so it never runs past a key.
static func _flow(tr: Array, i: int, u: float, loop: bool) -> Variant:
	return _hermite(tr[i - 1], tr[i], _slope(tr, i - 1, loop), _slope(tr, i, loop), u)

static func _hermite(a: Array, b: Array, ma: Variant, mb: Variant, u: float) -> Variant:
	var h: float = maxf(0.0001, float(b[0]) - float(a[0]))
	var x: float = clampf((u - float(a[0])) / h, 0.0, 1.0)
	var x2 := x * x
	var x3 := x2 * x
	return a[1] * (2.0 * x3 - 3.0 * x2 + 1.0) + ma * (h * (x3 - 2.0 * x2 + x)) + b[1] * (3.0 * x2 - 2.0 * x3) + mb * (h * (x3 - x2))

static func _slope(tr: Array, i: int, loop: bool) -> Variant:
	var n := tr.size()
	var here: Array = tr[i]
	var zero: Variant = Vector2.ZERO if here[1] is Vector2 else 0.0
	if not loop and (i == 0 or i == n - 1):
		return zero
	var before: Array = tr[posmod(i - 1, n)]
	var after: Array = tr[posmod(i + 1, n)]
	var h0: float = fposmod(float(here[0]) - float(before[0]), 1.0)
	var h1: float = fposmod(float(after[0]) - float(here[0]), 1.0)
	if h0 < 0.0001 or h1 < 0.0001:
		return zero
	var s0: Variant = (here[1] - before[1]) / h0
	var s1: Variant = (after[1] - here[1]) / h1
	if s0 is Vector2:
		return Vector2(_mono(s0.x, s1.x), _mono(s0.y, s1.y))
	return _mono(s0, s1)

static func _mono(a: float, b: float) -> float:
	return 0.0 if a * b <= 0.0 else 2.0 * a * b / (a + b)

static func _lerp(a: Variant, b: Variant, x: float) -> Variant:
	return a + (b - a) * x

## Layers a clip hides at a normalized time ("hide": [[t0, t1, [layer, ...]]]).
static func hidden_at(c: Dictionary, u: float, what := "hide") -> Dictionary:
	var h := {}
	for z in c.get(what, []):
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
	for b in p.h:
		var v: Vector2 = p.h[b]
		acc.h[b] = acc.h.get(b, Vector2.ZERO) + Vector2(v.x * f, v.y) * w
	acc.pel += Vector2(p.pel.x * f, p.pel.y) * w
	acc.off += Vector2(p.off.x * f, p.off.y) * w
	acc.lean += p.lean * w * f
	acc.sq += p.sq * w
	acc.drop += p.drop * w

static func empty_pose() -> Dictionary:
	return {"b": {}, "s": {}, "h": {}, "pel": Vector2.ZERO, "off": Vector2.ZERO, "lean": 0.0, "sq": 0.0, "drop": 0.0}

## Two-bone IK for each leg so a foot stays planted while the pelvis moves (crouch, lunge). `targets` maps a leg's
## thigh bone to where its ankle should be (rig space); a leg left out stays on its rest spot. The foot is turned back
## so its sole stays flat.
static func plant_feet(rig: BoneRig, pairs: Array, targets := {}, shin_ends := {}) -> void:
	var B: Dictionary = rig.bones()
	# the whole figure leans and squashes about the point between its feet: undo that for the feet, so a planted
	# foot stays on the floor and flat whatever the body does above it
	var foot := Vector2(rig.rig.canvas[0] * 0.5, rig.ground())
	var undo := Transform2D(0.0, foot) * Transform2D(0.0, Vector2(1.0, 1.0 / max(0.01, rig.squash)), 0.0, Vector2.ZERO) \
		* Transform2D(deg_to_rad(-rig.lean), Vector2.ZERO) * Transform2D(0.0, -foot)
	var knee := _knee_sides(rig, pairs)
	for leg in pairs:
		if not (B.has(leg[0]) and B.has(leg[1])):
			continue
		if not B.has(leg[2]):
			# no foot bone: the shin's own far end is the ankle (the MotionPlayer found it)
			if shin_ends.has(leg[0]):
				var e: Vector2 = shin_ends[leg[0]]
				solve_two_bone(rig, leg[0], leg[1], "", undo * e, NAN, e, float(knee.get(leg[0], 0.0)))
			continue
		var a0 := Vector2(B[leg[2]].pivot[0], B[leg[2]].pivot[1])
		solve_two_bone(rig, leg[0], leg[1], leg[2], undo * (targets.get(leg[0], a0) as Vector2), -rig.lean, Vector2.INF, float(knee.get(leg[0], 0.0)))

## A man's two knees bend the same way, forward (Cole, 2026-12-07: the Drowned Thrall's near knee bent backward).
## Each leg bends the way it sits at rest; but a leg drawn nearly straight (the Thrall's near leg, 3 degrees the wrong
## way) bent backward as soon as its foot was planted. Such a leg (under 4 degrees) takes the side of the other leg
## when that one is clearly bent (5 degrees or more). Legs both drawn straight (stilts, robed keepers) and beasts
## (a hind leg's hock bends the other way from a foreleg) are left as they were. Returns thigh -> side (0: its own).
static func _knee_sides(rig: BoneRig, pairs: Array) -> Dictionary:
	if rig.has_meta("knee_sides"):
		return rig.get_meta("knee_sides")
	var B: Dictionary = rig.bones()
	var ang := {}
	for leg in pairs:
		if not (String(leg[0]).begins_with("thigh") and B.has(leg[0]) and B.has(leg[1]) and B.has(leg[2])):
			continue
		var u := Vector2(B[leg[1]].pivot[0], B[leg[1]].pivot[1]) - Vector2(B[leg[0]].pivot[0], B[leg[0]].pivot[1])
		var v := Vector2(B[leg[2]].pivot[0], B[leg[2]].pivot[1]) - Vector2(B[leg[1]].pivot[0], B[leg[1]].pivot[1])
		ang[leg[0]] = rad_to_deg(asin(clampf(u.cross(v) / maxf(u.length() * v.length(), 0.001), -1.0, 1.0)))
	var out := {}
	if ang.size() == 2:
		var k: Array = ang.keys()
		for i in 2:
			var me: float = ang[k[i]]
			var other: float = ang[k[1 - i]]
			if absf(me) < 4.0 and absf(other) >= 5.0 and me * other <= 0.0:
				out[k[i]] = signf(other)
	rig.set_meta("knee_sides", out)
	return out

## Bends a two-bone chain (upper, lower) so the pivot of `end` lands on `target` (rig space), keeping the joint
## bending the way it bends at rest. `end` is then turned to `end_world` degrees of world turn (0 = as drawn); NAN
## leaves it alone. Used for planted feet and for an off hand held on a staff.
static func solve_two_bone(rig: BoneRig, up: String, lo: String, end: String, target: Vector2, end_world: float, end_point := Vector2.INF, bend_side := 0.0) -> void:
	var B: Dictionary = rig.bones()
	var h0 := Vector2(B[up].pivot[0], B[up].pivot[1])
	var k0 := Vector2(B[lo].pivot[0], B[lo].pivot[1])
	var a0 := end_point if end_point != Vector2.INF else Vector2(B[end].pivot[0], B[end].pivot[1])
	var l1 := h0.distance_to(k0)
	var l2 := k0.distance_to(a0)
	if l1 < 1.0 or l2 < 1.0:
		return
	var parent: String = String(B[up].parent)
	var h := rig.bone_xform(parent, {}) * h0
	var d: float = clamp(h.distance_to(target), abs(l1 - l2) + 0.01, l1 + l2 - 0.01)
	var dir := (target - h).normalized()
	var bend := signf((k0 - h0).cross(a0 - k0))   # which side the joint sits at rest
	if bend_side != 0.0:
		bend = bend_side   # the figure's own knee side (plant_feet)
	if bend == 0.0:
		bend = 1.0
	var cos_a: float = clamp((l1 * l1 + d * d - l2 * l2) / (2.0 * l1 * d), -1.0, 1.0)
	var mid := h + dir.rotated(-bend * acos(cos_a)) * l1
	var tip := h + dir * d
	var parent_rot := rig.world_angle(parent)
	var up_rot := (k0 - h0).angle_to(mid - h) - parent_rot
	var lo_rot := (a0 - k0).angle_to(tip - mid) - (parent_rot + up_rot)
	rig.angles[up] = rad_to_deg(up_rot)
	rig.angles[lo] = rad_to_deg(lo_rot)
	if not is_nan(end_world) and end != "":
		rig.angles[end] = end_world - rad_to_deg(parent_rot + up_rot + lo_rot)
