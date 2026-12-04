class_name MotionPlayer
extends RefCounted
## Plays a motion set on one BoneRig: the looping idle (or the Death's Door idle), one action at a time on top of it,
## a hit recoil, and cloth that trails the body's movement. Shared by the fight (ui_unit.gd) and the motion previews
## (tests/motion_preview.gd), so what is reviewed is what plays.

const LEGS := [["thigh_n", "shin_n", "foot_n"], ["thigh_f", "shin_f", "foot_f"]]

var set_d: Dictionary = {}
var facing := 1.0
var phase := 0.0          # each unit breathes on its own phase
var t_idle := 0.0
var act := {}             # {"clip": Dictionary, "name": String, "t": float}
var hit := {}             # {"clip": Dictionary, "t": float}
var dd := false           # at Death's Door: the heavier idle
var speed := 1.0          # the combat-speed option scales actions, not the idle
var cloth := {}           # bone -> [angle, velocity]
var _last_off := Vector2.ZERO
var _last_torso := 0.0
var _vel := 0.0

var groups := {}          # group -> [[bone, weight], ...]: how a clip's "g" channels reach this rig's bones
var sway := []            # [[bone, amplitude, rate, phase], ...]: the small life every unkeyed bone keeps

func setup(set_name: String, f: float, seed_phase := 0.0, rig: BoneRig = null) -> bool:
	set_d = Motion.load_set(set_name) if set_name != "" else {}
	facing = f
	phase = seed_phase
	if rig != null and not set_d.is_empty():
		_resolve_groups(rig)
	return not set_d.is_empty()

# ------------------------------------------------------------------ group channels (foes of every shape)
const REACH := ["claw", "pincer", "jaw", "tentacle", "arm_", "neck", "head", "stinger", "trunk", "tusk", "chelicera",
	"palp", "tongue", "beak", "horn", "antler", "hand", "fist", "weapon", "sword", "axe", "spear", "hook", "mace",
	"staff", "blade", "scythe", "hammer", "pole", "whip", "lash", "seg"]
const SKIP_REACH := ["leg", "thigh", "shin", "foot", "wing", "tail", "eye", "hair", "cape", "cloak", "skirt", "robe"]

## Works out, for this rig, which bones each group channel turns and by how much. Humanoid arms bind to the arm that
## holds the weapon (W) and the other one (O). "reach", "head" and "jaw" are signed per bone so a positive value
## always carries the bone's tip toward the foe and down (a blow), whichever way the bone was drawn.
func _resolve_groups(rig: BoneRig) -> void:
	var B: Dictionary = rig.bones()
	var kids := {}
	for b in B:
		var p: Variant = B[b].parent
		if p != null:
			if not kids.has(p):
				kids[p] = []
			kids[p].append(b)
	# the weapon side: an extra bone carried by a hand
	var w_side := "n"
	var li: Dictionary = rig.rig.get("anim", {}) if rig.rig.get("anim") is Dictionary else {}
	var strike: Array = li.get("strike", [])
	if not strike.is_empty():
		w_side = "f" if String(strike[0]).ends_with("_f") else "n"
	else:
		for side in ["n", "f"]:
			for k in kids.get("hand_" + side, []):
				if not String(k).begins_with("finger"):
					w_side = side
		if not kids.has("hand_n") and not kids.has("hand_f"):
			for side in ["f", "n"]:
				if kids.has("forearm_" + side) and kids["forearm_" + side].size() > 1:
					w_side = side
	var o_side := "f" if w_side == "n" else "n"
	for pre in [["w", w_side], ["o", o_side]]:
		groups[pre[0] + "u"] = [["upperarm_" + pre[1], 1.0]]
		groups[pre[0] + "f"] = [["forearm_" + pre[1], 1.0]]
		groups[pre[0] + "h"] = [["hand_" + pre[1], 1.0]]
	var reach := []
	if not strike.is_empty():
		for i in strike.size():
			reach.append([String(strike[i]), [1.0, 0.45, 0.2, 0.1][min(3, i)] * _sign(rig, String(strike[i]), kids)])
	elif B.has("upperarm_" + w_side):
		for i in 3:
			var nm: String = ["upperarm_", "forearm_", "hand_"][i] + w_side
			reach.append([nm, [1.0, 0.45, 0.2][i] * _sign(rig, nm, kids)])
	else:
		# the head turns with its own channel; it joins the reach only when nothing else can strike
		for pass_i in 2:
			for b in B:
				var nm := String(b)
				if pass_i == 0 and (nm == "head" or nm.contains("neck")):
					continue
				if _matches(nm, REACH) and not _matches(nm, SKIP_REACH) and B[b].parent != null:
					reach.append([b, pow(0.6, _depth(B, nm, REACH)) * _sign(rig, nm, kids)])
			if not reach.is_empty():
				break
		# a long chain (a worm's segments) would add up to a fold: cap the chain's whole turn
		var total := 0.0
		for bw in reach:
			total += abs(float(bw[1]))
		if total > 1.4:
			for bw in reach:
				bw[1] = float(bw[1]) * 1.4 / total
	groups["reach"] = reach
	var oreach := []
	if B.has("upperarm_" + o_side):
		for i in 3:
			var nm: String = ["upperarm_", "forearm_", "hand_"][i] + o_side
			if B.has(nm):
				oreach.append([nm, [1.0, 0.45, 0.2][i] * _sign(rig, nm, kids)])
	groups["oreach"] = oreach
	var head := []
	var jaw := []
	var wing := []
	var tail := []
	var legs := []
	for b in B:
		var nm := String(b)
		if nm.contains("jaw") or nm.contains("chelicera") or nm.contains("mandible") or nm.contains("beak"):
			jaw.append([nm, _sign(rig, nm, kids)])
		elif nm == "head" or nm.contains("neck"):
			head.append([nm, _sign(rig, nm, kids) * (0.6 if nm.contains("neck") else 1.0)])
		if nm.contains("wing"):
			wing.append([nm, pow(0.55, _depth(B, nm, ["wing"]))])
		if nm.contains("tail"):
			tail.append([nm, pow(0.75, _depth(B, nm, ["tail"]))])
		if nm.begins_with("leg") or nm.begins_with("thigh"):
			legs.append([nm, 1.0 if _depth(B, nm, ["leg", "thigh"]) == 0 else 0.0])
	# hanging props (chains, lanterns, censers) named in the set's "hang" list are levelled like an hourglass
	var hang: Array = set_d.get("hang", [])
	if not hang.is_empty():
		var lv: Dictionary = set_d.get("level", {}).duplicate()
		for b in B:
			if _matches(String(b), hang) and not lv.has(b):
				lv[b] = 1.0
		set_d = set_d.duplicate()
		set_d["level"] = lv
	groups["head"] = head
	groups["jaw"] = jaw
	groups["wing"] = wing
	groups["tail"] = tail
	groups["legs"] = legs
	# every bone not otherwise driven keeps a little life of its own
	var amp: float = float(set_d.get("sway", 0.0))
	if amp > 0.0:
		var i := 0
		for b in B:
			i += 1
			if B[b].parent == null:
				continue
			var a := amp * (1.8 if _matches(String(b), REACH + ["tail", "wing", "tentacle"]) else 1.0)
			sway.append([b, a, 0.9 + 0.13 * (i % 5), i * 0.7])

static func _matches(b: String, words: Array) -> bool:
	for w in words:
		if b.contains(w):
			return true
	return false

## How far down a chain of like bones a bone sits (0 for the first of them).
static func _depth(B: Dictionary, b: String, words: Array) -> int:
	var d := 0
	var cur: Variant = B[b].parent
	while cur != null and B.has(cur) and _matches(String(cur), words):
		d += 1
		cur = B[cur].parent
	return d

## +1 or -1: which turn carries this bone's tip toward the foe and down, in the authoring (facing right) space.
func _sign(rig: BoneRig, b: String, kids: Dictionary) -> float:
	var B: Dictionary = rig.bones()
	var p := Vector2(B[b].pivot[0], B[b].pivot[1])
	var tip := p
	if kids.has(b):
		var c: String = kids[b][0]
		tip = Vector2(B[c].pivot[0], B[c].pivot[1])
	else:
		for l in rig.rig.layers:
			if String(l.bone) == b:
				var t: Array = rig.layer_tex.get(l.name, [])
				if not t.is_empty() and t[0] != null:
					tip = Vector2(l.pos[0], l.pos[1]) + t[0].get_size() * 0.5
				break
	var d := (tip - p)
	d.x *= facing   # foes are drawn mirrored
	if d.length() < 1.0:
		return 1.0
	d = d.normalized()
	var v := Vector2(-d.y, d.x)   # where a clockwise turn sends the tip
	return 1.0 if v.dot(Vector2(1.0, 0.6)) >= 0.0 else -1.0

## Turns a sampled pose's group channels into bone angles.
func _expand(p: Dictionary) -> Dictionary:
	if p.g.is_empty():
		return p
	for g in p.g:
		for bw in groups.get(g, []):
			p.b[bw[0]] = p.b.get(bw[0], 0.0) + float(p.g[g]) * float(bw[1])
	return p

func has_clip(n: String) -> bool:
	return set_d.has(n) and set_d[n] is Dictionary and set_d[n].has("_tracks")

## Starts an action; returns seconds until its impact (the moment effects and numbers should land).
func play(n: String) -> float:
	if not has_clip(n):
		return 0.0
	var c: Dictionary = set_d[n]
	act = {"clip": c, "name": n, "t": 0.0}
	return float(c.get("impact", 0.5)) * float(c.dur) / speed

func release_time(n: String) -> float:
	if not has_clip(n):
		return 0.0
	var c: Dictionary = set_d[n]
	return float(c.get("release", c.get("impact", 0.5))) * float(c.dur) / speed

func duration(n: String) -> float:
	return float(set_d[n].dur) / speed if has_clip(n) else 0.0

func play_hit(heavy := false) -> void:
	var n := "hit_heavy" if heavy and has_clip("hit_heavy") else "hit"
	if has_clip(n):
		hit = {"clip": set_d[n], "t": 0.0}

func busy() -> bool:
	return not act.is_empty()

## Advances the clocks and writes the pose into the rig (display offset in px is returned through the rig).
func apply(rig: BoneRig, delta: float) -> void:
	t_idle += delta
	var pose := Motion.empty_pose()
	var idle_n := "idle_dd" if dd and has_clip("idle_dd") else "idle"
	var z := {}
	var hide := {}
	var plant := false
	var idle_w := 1.0
	if not act.is_empty():
		act.t += delta * speed
		var c: Dictionary = act.clip
		var u: float = act.t / float(c.dur)
		if u >= 1.0 and c.get("hold", false):
			u = 1.0   # a fall stays down while the figure fades
		if u >= 1.0 and not c.get("hold", false):
			act = {}
		else:
			# the idle settles under a big action so it does not wobble the blow
			idle_w = 1.0 - float(c.get("still", 0.6)) * sin(PI * u)
			Motion.accumulate(pose, _expand(Motion.sample(c, u)), 1.0, facing)
			z = Motion.z_at(c, u)
			hide = Motion.hidden_at(c, u)
			plant = c.get("plant", false)
	if has_clip(idle_n):
		var ic: Dictionary = set_d[idle_n]
		Motion.accumulate(pose, _expand(Motion.sample(ic, (t_idle + phase) / float(ic.dur))), idle_w, facing)
		plant = plant or ic.get("plant", false)
	for sw in sway:
		pose.b[sw[0]] = pose.b.get(sw[0], 0.0) + float(sw[1]) * sin((t_idle + phase) * float(sw[2]) + float(sw[3])) * idle_w
	if not hit.is_empty():
		hit.t += delta * speed
		var hc: Dictionary = hit.clip
		var hu: float = hit.t / float(hc.dur)
		if hu >= 1.0:
			hit = {}
		else:
			Motion.accumulate(pose, _expand(Motion.sample(hc, hu)), 1.0, facing)
			plant = plant or hc.get("plant", false)
	_level(rig, pose)
	_cloth(pose, delta)
	rig.angles = pose.b
	var sh: Dictionary = pose.s.duplicate()
	if pose.pel != Vector2.ZERO:
		sh["pelvis"] = sh.get("pelvis", Vector2.ZERO) + pose.pel
	rig.shifts = sh
	if plant:
		Motion.plant_feet(rig, LEGS)
	_floor(rig)
	rig.offset = rig.base_offset + pose.off * rig.ds
	rig.lean = pose.lean
	rig.squash = 1.0 + pose.sq
	rig.z_over = z
	rig.hide_layers = hide
	rig.queue_redraw()

## Things that stand on the floor (the Bulwark's door) are lifted when the pose would push them through it.
func _floor(rig: BoneRig) -> void:
	for b in set_d.get("floor", []):
		var B: Dictionary = rig.bones()
		if not B.has(b):
			continue
		var low := -INF
		var cache := {}
		var xf := rig.bone_xform(b, cache)
		for l in rig.rig.layers:
			if String(l.bone) != b:
				continue
			var t: Array = rig.layer_tex.get(l.name, [])
			if t.is_empty() or t[0] == null:
				continue
			var p0 := Vector2(l.pos[0], l.pos[1])
			var sz: Vector2 = t[0].get_size()
			for c in [p0, p0 + Vector2(sz.x, 0), p0 + Vector2(0, sz.y), p0 + sz]:
				low = max(low, (xf * c).y)
		var excess := low - rig.ground()
		if excess > 0.0:
			var parent: Variant = B[b].parent
			var pb := rig.bone_xform(String(parent), {}) if parent != null else Transform2D.IDENTITY
			var up := pb.basis_xform_inv(Vector2(0.0, -excess))
			rig.shifts[b] = rig.shifts.get(b, Vector2.ZERO) + up

## Hanging and heavy things keep their own angle when what carries them turns: an hourglass on its chain, a sleeve,
## a door-sized shield. The set's "level" map gives how much of the carrier's turn each one cancels (1 = all); a
## clip can still turn the bone on purpose (the hourglass flipped over).
func _level(rig: BoneRig, pose: Dictionary) -> void:
	var lv: Dictionary = set_d.get("level", {})
	if lv.is_empty():
		return
	var B: Dictionary = rig.bones()
	for b in lv:
		if not B.has(b):
			continue
		var carried: float = pose.lean
		var cur: Variant = B[b].parent
		while cur != null and B.has(cur):
			carried += float(pose.b.get(cur, 0.0))
			cur = B[cur].parent
		pose.b[b] = float(pose.b.get(b, 0.0)) - carried * float(lv[b])

## Cloth, hair and hanging things trail the body: a damped spring driven by how fast the figure moves sideways and
## how fast the torso turns. Bones and their looseness come from the set's "cloth" map.
func _cloth(pose: Dictionary, delta: float) -> void:
	var cl: Dictionary = set_d.get("cloth", {})
	if cl.is_empty() or delta <= 0.0:
		return
	var vx: float = (pose.off.x - _last_off.x) / delta
	var torso: float = pose.b.get("torso", 0.0) + pose.lean
	var vt: float = (torso - _last_torso) / delta
	_last_off = pose.off
	_last_torso = torso
	_vel = lerp(_vel, vx, clamp(delta * 12.0, 0.0, 1.0))
	for b in cl:
		var k := float(cl[b])
		var st: Array = cloth.get(b, [0.0, 0.0])
		var target: float = clamp(-k * (_vel * 0.05 + vt * 0.25), -28.0, 28.0)
		var acc: float = (target - st[0]) * 90.0 - st[1] * 11.0
		st[1] += acc * delta
		st[0] += st[1] * delta
		cloth[b] = st
		pose.b[b] = pose.b.get(b, 0.0) + st[0]
