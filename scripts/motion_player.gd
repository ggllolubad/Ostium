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

var dyn := {}             # bone -> {"p": preset, "phi", "w", "L", "rest", "pv"(prev pivot), "v"(prev velocity)}: gravity on loose things
var feet := {}            # thigh bone -> {"anchor": Vector2, "step": {} }: where a planted foot stands (rig space + figure offset)
var grips := []           # [{"prop", "side", "local"}]: an off hand held on a two-handed prop
var _rest_low := {}       # floor bone -> lowest point of its art as drawn (rig px)
var legs := []            # [thigh, shin, foot] triples this rig plants: a man's two legs, a beast's four, every figure of a crew
var crew := []            # [{"p": prefix, "lag": seconds, "groups": {}}]: figures of a many-figure rig acting a little out of step
var groups := {}          # group -> [[bone, weight], ...]: how a clip's "g" channels reach this rig's bones
var sway := []            # [[bone, amplitude, rate, phase], ...]: the small life every unkeyed bone keeps
## A ruler's pose for its later phases (the set's "phase_rest": {"<phase>": {bone: [dx, dy]}}): bones held shifted from
## then on, eased in over RISE_TIME (Cole, 2026-12-09: the Leviathan rises further out of the ice at half health)
var rest_target := {}
var rest_now := {}
const RISE_TIME := 1.6

## Sets the held pose for phase `n` (0 is the figure as drawn).
func set_phase(n: int) -> void:
	var pr: Dictionary = set_d.get("phase_rest", {})
	rest_target = {}
	for k in pr:
		if int(k) <= n:
			for b in pr[k]:
				rest_target[b] = Vector2(float(pr[k][b][0]), float(pr[k][b][1]))

## How heavy the figure is (the Duelist is about 0.85, the Bulwark 1.9, a stone knight 2.8): a set's own "mass", else data/motions/mass.json, which
## tools/anim/mass.py weighs from the size of the figure and what it is made of. A heavy one gathers itself, arrives at full speed and stops
## dead, shakes the floor with each step and hardly moves when struck; a light one is off at once and is thrown (Cole, 2026-12-30: "every person
## is a different weight and they move according to that weight").
var mass := 1.0
var pace := 1.0        # how fast its clips run for its weight; 1 for a set timed by hand ("mass" in the set)
var _idle_pace := 1.0
var temper := "steady"
var way := {}          # that temper's numbers
var _leg := 0.0        # how long its legs are (rig px)
var _runs := false     # it can go to the one it strikes
func _weigh(rig: BoneRig) -> void:
	var own: bool = set_d.has("mass")
	mass = float(set_d.mass) if own else float(Motion.load_set("mass").get("rigs", {}).get(rig.key, Motion.load_set("mass").get("rigs", {}).get(rig.key.split("__")[0], 1.0)))
	# and how it carries itself: its temper (data/motions/character.json, made by tools/anim/character.py; the rules are in docs/MOVEMENT_RULES.md)
	var who: Dictionary = Motion.load_set("character")
	var named: Dictionary = who.get("rigs", {}).get(rig.key, who.get("rigs", {}).get(rig.key.split("__")[0], {}))
	temper = String(set_d.get("carries", named.get("temper", "steady")))
	way = who.get("tempers", {}).get(temper, {})
	if set_d.has("gait"):      # what is its own in how it goes
		way = way.duplicate()
		way.merge(set_d.gait, true)
	pace = 1.0 if own else clampf(pow(mass, -0.10) * float(way.get("pace", 1.0)), 0.80, 1.16)
	_idle_pace = 1.0 if own else clampf(pow(mass, -0.12) * float(way.get("idle", 1.0)), 0.62, 1.3)
	_leg = 0.0
	var B: Dictionary = rig.bones()
	for q in ["thigh_n", "leg_fn_1", "leg_n"]:
		if B.has(q):
			_leg = maxf(30.0, rig.ground() - float(B[q].pivot[1]))
			break
	_runs = not set_d.get("still_base", false) and not set_d.get("kneels", false) and set_d.get("runs", true) and not Motion.body_plan(rig.bones()).ends_with("_rooted") \
		and (set_d.get("hauls", {}) as Dictionary).is_empty() and temper != "rooted"

## Clip seconds in a second.
func rate() -> float:
	return speed * pace

func setup(set_name: String, f: float, seed_phase := 0.0, rig: BoneRig = null) -> bool:
	set_d = Motion.load_set(set_name) if set_name != "" else {}
	facing = f
	phase = seed_phase
	if rig != null and not set_d.is_empty() and not set_d.has("life"):
		var waits := Motion.waits_for(rig.key)
		if not waits.is_empty():
			set_d = set_d.duplicate()
			set_d.merge(waits, true)
	if rig != null and not set_d.is_empty():
		_weigh(rig)
		if set_d.get("knees", false):      # legs drawn straight say nothing of which way they bend: forward, both (Motion.plant_feet)
			rig.set_meta("knee_sides", {"thigh_n": facing, "thigh_f": facing})
		_resolve_groups(rig)
		_resolve_aims(rig)
		_resolve_legs_and_crew(rig)
		_hips = []
		for l in legs:
			var B: Dictionary = rig.bones()
			if B.has(l[0]) and B.has(l[1]) and B.has(l[2]):
				var h := Vector2(B[l[0]].pivot[0], B[l[0]].pivot[1])
				var k := Vector2(B[l[1]].pivot[0], B[l[1]].pivot[1])
				var a := Vector2(B[l[2]].pivot[0], B[l[2]].pivot[1])
				_hips.append([a.x - h.x, a.y - h.y, h.distance_to(k) + k.distance_to(a), 1 if other_foot(String(l[0])) else 0, _sole(rig, l), a.x])
		_resolve_dynamics(rig)
		_resolve_flow(rig)
		_resolve_loose(rig)
		_resolve_grips(rig)
		if not grips.is_empty() and not rig.rig.layers.any(func(l): return l.has("file")):      # (a given weapon is held by another place)
			_holds = Motion.load_set("holds").get("rigs", {}).get(rig.key, {})
		if not grips.is_empty():
			for bw in groups.get("reach", []):
				bw[1] = float(bw[1]) * 0.6   # a two-handed swing is a shorter arc: the other hand must keep up
		if set_d.get("auto_dyn", false):
			# the set names kinds of thing ("skirt", "cloak"); bind every bone of that kind on this rig
			var fl := []
			for b in rig.bones():
				if rig.bones()[b].parent != null and _matches(String(b), set_d.get("floor", [])):
					fl.append(b)
			set_d = set_d.duplicate()
			set_d["floor"] = fl
		if set_d.get("floor_props", false):
			var B: Dictionary = rig.bones()
			for b in B:
				if B[b].parent == null or _matches(String(b), ["thigh", "shin", "foot", "pelvis", "leg", "toe", "root", "base", "floor", "heap", "mound", "throne"]):
					continue
				# robes and skirts that reach the floor are lifted with it (_floor), never swung aside like a held staff
				# (Cole, 2026-12-07: the Weeping Nun's robe turned 40 degrees and jerked about)
				if set_d.get("floor", []).has(b):
					continue
				if set_d.get("burrows", []).has(b):      # what goes under goes under: laid on the floor like a dropped pole, the lurker's tail turned right round and showed its stump (graded four times, 2026-12-31)
					continue
				# a jaw is not laid on the floor like a pole: lifted off it, it went up through the snout (2026-12-23: a dying eel-kin)
				if set_d.get("floor_free", []).has(b):   # things a set leaves alone at the floor (a shawl's end in the water)
					continue
				if String(b) == "jaw" or String(b) == "cope":   # nor is a cope: it flew out like a plank (the Abbess of Salt)
					continue
				_long_props[b] = _far_point(rig, String(b))   # may rest on the floor as drawn: it may not go further
			for b in B:
				var lo := -INF
				for c in _art_corners(rig, String(b)):
					lo = max(lo, (c as Vector2).y)
				if lo > -INF:
					_prop_rest_low[b] = lo
			for b in _long_props.keys():
				if not _prop_rest_low.has(b):
					_long_props.erase(b)
		rig.to_top = set_d.get("to_top", {})
		for b in set_d.get("floor", []):
			var lo := -INF
			for c in _art_corners(rig, String(b)):
				lo = max(lo, (c as Vector2).y)
			_rest_low[b] = lo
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
	# a shield is never the weapon: the hand that carries one is the other hand
	if strike.is_empty():
		var shield_in := func(side: String) -> bool:
			for k in kids.get("hand_" + side, []):
				if String(k).contains("shield"):
					return true
			return false
		var other := "f" if w_side == "n" else "n"
		if shield_in.call(w_side) and kids.has("hand_" + other) and not shield_in.call(other):
			w_side = other
	if set_d.has("weapon"):   # a set can say which hand strikes ("weapon": "n") when both carry something
		w_side = String(set_d.weapon)
	var o_side := "f" if w_side == "n" else "n"
	_sides = {"w": w_side, "o": o_side}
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
		var jaw_strikes := false
		for pass_i in 2:
			for b in B:
				var nm := String(b)
				if nm == "jaw":   # a biter strikes with the "jaw" channel; the reach would open or shut it a second time
					jaw_strikes = true
					continue
				if pass_i == 0 and (nm == "head" or nm.contains("neck")):
					continue
				if _matches(nm, REACH) and not _matches(nm, SKIP_REACH) and B[b].parent != null:
					reach.append([b, pow(0.6, _depth(B, nm, REACH)) * _sign(rig, nm, kids)])
			if jaw_strikes or not reach.is_empty():
				break
		# a long chain (a worm's segments) would add up to a fold: cap each chain's whole turn (two claws are two chains)
		var chains := {}
		var in_reach := {}
		for bw in reach:
			in_reach[bw[0]] = true
		for bw in reach:
			var top: String = bw[0]
			var cur: Variant = B[top].parent
			while cur != null and in_reach.has(cur):
				top = cur
				cur = B[cur].parent
			if not chains.has(top):
				chains[top] = []
			chains[top].append(bw)
		for top in chains:
			var total := 0.0
			for bw in chains[top]:
				total += abs(float(bw[1]))
			if total > 1.4:
				for bw in chains[top]:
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
			jaw.append([nm, _jaw_weight(rig, nm, kids)])
		elif nm == "head" or nm.contains("neck"):
			head.append([nm, _sign(rig, nm, kids) * (0.6 if nm.contains("neck") else 1.0)])
		if nm.contains("wing"):
			wing.append([nm, pow(0.55, _depth(B, nm, ["wing"])) * _wing_side(rig, nm, kids)])
		if nm.contains("tail"):
			tail.append([nm, pow(0.75, _depth(B, nm, ["tail"]))])
		if nm.begins_with("leg") or nm.begins_with("thigh"):
			legs.append([nm, 1.0 if _depth(B, nm, ["leg", "thigh"]) == 0 else 0.0])
	groups["head"] = head
	groups["jaw"] = jaw
	groups["wing"] = wing
	groups["tail"] = tail
	groups["legs"] = legs
	# a beast's forelegs and hind legs swung from the shoulder and the hip (positive: the paw goes forward), and its tail
	# let fall behind it (1: from however it is carried to lying back and a little down)
	var fore := []
	var hind := []
	var fall := []
	for b in B:
		var nm := String(b)
		if nm.begins_with("leg_f") and not nm.begins_with("leg_f_") and (nm.begins_with("leg_fn") or nm.begins_with("leg_ff")) and _depth(B, nm, ["leg"]) == 0:
			fore.append([nm, -1.0])
		elif (nm.begins_with("leg_hn") or nm.begins_with("leg_hf")) and _depth(B, nm, ["leg"]) == 0:
			hind.append([nm, -1.0])
		if nm.begins_with("tail"):
			var own := (_far_point(rig, nm) if not kids.has(nm) else Vector2(B[kids[nm][0]].pivot[0], B[kids[nm][0]].pivot[1])) - Vector2(B[nm].pivot[0], B[nm].pivot[1])
			if own.length() < 1.0:
				continue
			var a := rad_to_deg(own.angle())
			if _depth(B, nm, ["tail"]) == 0:
				# as far down as the floor lets it once the body is down
				var root := Vector2(B[nm].pivot[0], B[nm].pivot[1])
				var room := rig.ground() - root.y - _belly_gap(rig)
				var dip := clampf(rad_to_deg(asin(clampf(room / maxf(1.0, _far_of(rig, nm).distance_to(root)), -0.2, 1.0))), -10.0, 30.0)
				fall.append([nm, wrapf((180.0 - dip if facing > 0.0 else dip) - a, -180.0, 180.0) * facing])
				groups["_tail_a"] = a
			else:
				fall.append([nm, (0.6 if absf(float((fall[0] as Array)[1])) > 45.0 else 0.0) * wrapf(float(groups.get("_tail_a", a)) - a, -180.0, 180.0) * facing])
	groups.erase("_tail_a")
	groups["fore"] = fore
	# the forequarters alone, let down on forelegs that stay where they are (positive: the chest goes down, the haunches stay up)
	groups["chest"] = [["spine_2", _sign(rig, "spine_2", kids)]] if B.has("spine_2") and B.has("leg_fn_1") else []
	groups["hind"] = hind
	groups["tail_fall"] = fall
	# every bone not otherwise driven keeps a little life of its own
	var amp: float = float(set_d.get("sway", 0.0))
	if amp > 0.0:
		var i := 0
		for b in B:
			i += 1
			if B[b].parent == null:
				continue
			var a := amp * (1.8 if _matches(String(b), REACH + ["tail", "wing", "tentacle"]) else 1.0)
			# a man's own limbs do not drift each on its own (2026-12-30: "liquidy noodles"): only what grows or hangs loose on him does
			if B.has("torso") and not _matches(String(b), ["tail", "wing", "tentacle", "seg", "stinger", "tongue", "coil"]):
				continue
			sway.append([b, a, 0.9 + 0.13 * (i % 5), i * 0.7])

var _sides := {"w": "n", "o": "f"}

## A clip may point a figure's arms in directions instead of turning them by amounts: a key's "aim" is
## {"w": [upper arm, forearm, held thing], "o": [...]} for the weapon arm and the other one, in degrees of the authoring
## space (0 toward the foe, 90 down, -90 up, 180 back); null, or a list cut short, leaves that part following its
## parent. "Held thing" is the longest prop in that hand (its far end), else the hand itself. Each figure's own rest
## angles turn the directions into bone angles here, once, so one clip written for a whole grip of figures levels a
## halberd at the heroes whether it was drawn upright or carried across the body. "rest" in place of a direction keeps
## that part pointing as drawn. The key's own body turn (lean,
## torso) is allowed for, so a direction is where the part points on screen. A set with "dual" swings the other arm
## the same way wherever a key aims only the weapon arm (a weapon in each hand).
## Three things a set may say of what a figure holds (2026-12-23), each off unless named:
## "upright": ["flask"]: it is never turned by an aim, the hand goes with the forearm; give it "dyn": {"flask": "upright"}
## and it stays mouth up in the turning fist. "wrist": 35: the hand bends no further than this and what is left of an aim
## turns the haft in the fist (a pole levelled at arm's length broke the wrist square). "dip": 5: a held thing is aimed no
## further below the level than this (a small figure's torch went through the floor).
func _resolve_aims(rig: BoneRig) -> void:
	var names := []
	for k in set_d:
		if set_d[k] is Dictionary and set_d[k].get("keys") is Array:
			for key in set_d[k].keys:
				if key is Dictionary and key.has("aim"):
					names.append(k)
					break
	if names.is_empty():
		return
	var B: Dictionary = rig.bones()
	var piv := func(b: String) -> Vector2: return Vector2(B[b].pivot[0], B[b].pivot[1])
	var parts := {}   # "w" / "o" -> [[bone, rest screen angle] x up to 3], plus the bones above the arm
	for s in ["w", "o"]:
		var side: String = _sides[s]
		var U := "upperarm_" + side
		var F := "forearm_" + side
		var H := "hand_" + side
		if not (B.has(U) and B.has(F)):
			continue
		var list := []
		list.append([U, rad_to_deg((piv.call(F) - piv.call(U)).angle())])
		var ftip: Vector2 = piv.call(H) if B.has(H) else _far_point(rig, F)
		list.append([F, rad_to_deg((ftip - piv.call(F)).angle())])
		if B.has(H):
			var best := ""
			var bd := 0.0
			for b in B:
				if B[b].parent == H and not String(b).begins_with("finger") and not (set_d.get("dyn", {}).get(b, "") is String and set_d.get("dyn", {}).get(b, "") == "plumb"):
					var d: float = _far_point(rig, String(b)).distance_to(piv.call(String(b)))
					if d > bd:
						bd = d
						best = String(b)
			var tip: Vector2 = _business_end(rig, best) if best != "" and bd > 16.0 else _far_point(rig, H)
			# a set can say which end works when the art misleads ("tips": {"tongs": "wire"} a bone's far end, or a point)
			var said: Variant = set_d.get("tips", {}).get(best, null)
			if said is Array:
				tip = Vector2(said[0], said[1])
			elif said is String and B.has(said):
				tip = _far_point(rig, String(said))
			var from: Vector2 = piv.call(best) if best != "" and bd > 16.0 else piv.call(H)
			if tip.distance_to(from) > 4.0:
				if not set_d.get("upright", []).has(best):
					list.append([H, rad_to_deg((tip - from).angle()), best if bd > 16.0 else ""])
		var up := []
		var cur: Variant = B[U].parent
		while cur != null:
			up.append(String(cur))
			cur = B[cur].parent
		# the side this figure's elbow was drawn bent to: an aim bent the other way is mirrored about the upper arm
		# (the same bend, on the side the art allows; the elbow guard would straighten it otherwise)
		var r0: float = wrapf(float(list[1][1]) - float(list[0][1]), -180.0, 180.0)
		parts[s] = {"list": list, "up": up, "bend": r0}
	set_d = set_d.duplicate()
	for n in names:
		var c: Dictionary = set_d[n].duplicate()
		var keys: Array = []
		for key in c.keys:
			keys.append((key as Dictionary).duplicate(true))
		keys.sort_custom(func(a, b): return float(a.get("t", 0.0)) < float(b.get("t", 0.0)))
		var prev := {}
		for key in keys:
			if not key.has("aim"):
				continue
			var aim: Dictionary = key.aim
			if set_d.get("dual", false) and aim.has("w") and not aim.has("o"):
				aim["o"] = aim.w
			if not key.has("b"):
				key["b"] = {}
			for s in aim:
				if not parts.has(s):
					continue
				var inh := float(key.get("lean", 0.0))
				for a in parts[s].up:
					inh += float(key.b.get(a, 0.0))
				var acc := inh * facing   # turn already given to the arm by the body above it, on screen
				var cum := 0.0   # what the arm's own bones have turned so far, down to this part
				var want: Array = (aim[s] as Array).duplicate()
				var list: Array = parts[s].list
				if want.size() > 1 and want[0] is float and want[1] is float and abs(float(parts[s].bend)) > 4.0:
					var su: float = float(want[0]) if facing > 0.0 else 180.0 - float(want[0])
					var sf: float = float(want[1]) if facing > 0.0 else 180.0 - float(want[1])
					var tb: float = wrapf(sf - su, -180.0, 180.0)
					if abs(tb) > 4.0 and signf(tb) != signf(float(parts[s].bend)):
						sf = su - tb
						want[1] = sf if facing > 0.0 else 180.0 - sf
				for i in list.size():
					if i >= want.size() or want[i] == null:
						continue
					var bone: String = list[i][0]
					# "rest": the part keeps pointing where it was drawn whatever the arm and body do (a tower shield
					# stays upright)
					if i == 2 and set_d.has("dip") and not want[i] is String and float(want[i]) > float(set_d.dip) and float(want[i]) < 180.0 - float(set_d.dip):
						want[i] = float(set_d.dip) if float(want[i]) <= 90.0 else 180.0 - float(set_d.dip)
					var screen: float = float(list[i][1]) if want[i] is String else (float(want[i]) if facing > 0.0 else 180.0 - float(want[i]))
					# the same way round as the last key (rest, for the first): the upper arm and the forearm turn the short
					# way at their own joints; the held thing the short way on screen, so it never spins through the floor
					var rot: float = wrapf(screen - float(list[i][1]) - acc - cum, -180.0, 180.0)
					var p0: float = prev.get(bone, 0.0)
					var v: float = rot + (cum if i == 2 else 0.0)
					while v - p0 > 180.0:
						v -= 360.0
					while v - p0 < -180.0:
						v += 360.0
					prev[bone] = v
					rot = v - (cum if i == 2 else 0.0)
					cum += rot
					key.b[bone] = float(key.b.get(bone, 0.0)) + rot * facing
			key.erase("aim")
		_clear_head(rig, c, keys, parts)
		if not c.get("loop", false) and not c.get("hold", false):
			_settle_aims(c, keys, prev, parts)
		if set_d.has("wrist"):
			_spare_wrists(keys, parts, float(set_d.wrist))
		c["keys"] = keys
		c.erase("_tracks")
		set_d[n] = Motion._prepare(c)

## The hand keeps to what a wrist can do; the held thing turns the rest of the way about the fist that holds it.
func _spare_wrists(keys: Array, parts: Dictionary, most: float) -> void:
	for s in parts:
		var list: Array = parts[s].list
		if list.size() < 3 or String(list[2][2]) == "":
			continue
		var H: String = list[2][0]
		var P: String = list[2][2]
		for key in keys:
			if key.has("b") and key.b.has(H):
				var v := float(key.b[H])
				var h: float = 0.0 if float(key.get("t", 0.0)) >= 1.0 else clampf(v, -most, most)
				key.b[H] = h
				key.b[P] = float(key.b.get(P, 0.0)) + v - h

## A held thing's far end kept out of the face at each pose a clip holds (Cole, 2026-12-10: the audit's prop through
## the skull). An aim is written once for every figure of a grip, and on a figure with a short arm or a long haft the
## pose can put the tip in the head; the hand turns the least it takes (up to 60 degrees) to clear it. A tip that sits
## over the head as drawn (a pick shouldered behind it) is left alone.
func _clear_head(rig: BoneRig, c: Dictionary, keys: Array, parts: Dictionary) -> void:
	var B: Dictionary = rig.bones()
	if not B.has("head") or rig.layer_tex.is_empty():
		return
	var lo := Vector2.INF
	var hi := -Vector2.INF
	for l in rig.rig.layers:
		if String(l.bone) == "head":
			var t: Array = rig.layer_tex.get(l.name, [])
			if t.is_empty() or t[0] == null:
				continue
			var p0 := Vector2(l.pos[0], l.pos[1])
			lo = Vector2(min(lo.x, p0.x), min(lo.y, p0.y))
			var p1: Vector2 = p0 + t[2]
			hi = Vector2(max(hi.x, p1.x), max(hi.y, p1.y))
	if lo == Vector2.INF:
		return
	var box := Rect2(lo, hi - lo)
	var inner := box.grow(-box.size.x * 0.18)
	var saved := rig.angles
	for s in parts:
		var list: Array = parts[s].list
		if list.size() < 3:
			continue
		var H: String = list[2][0]
		# the held thing: the longest child of the hand, and the far corner of its art
		var prop := ""
		var tip := Vector2.ZERO
		var best := 0.0
		for b in B:
			if B[b].parent == H and not String(b).begins_with("finger"):
				var piv := Vector2(B[b].pivot[0], B[b].pivot[1])
				for l in rig.rig.layers:
					if String(l.bone) == String(b):
						var t: Array = rig.layer_tex.get(l.name, [])
						if t.is_empty() or t[0] == null:
							continue
						var p0 := Vector2(l.pos[0], l.pos[1])
						var sz: Vector2 = t[2]
						for cnr in [p0, p0 + Vector2(sz.x, 0), p0 + Vector2(0, sz.y), p0 + sz]:
							if cnr.distance_to(piv) > best:
								best = cnr.distance_to(piv)
								prop = String(b)
								tip = cnr
		if prop == "" or inner.has_point(tip):
			continue
		# the pose as it plays at each key: the clip's channels (groups too) over the idle, which a big action damps
		var tmp := c.duplicate()
		tmp["keys"] = keys
		var prep := Motion._prepare(tmp)
		var idle_b := {}
		if set_d.has("idle") and set_d.idle is Dictionary and set_d.idle.has("_tracks"):
			idle_b = _expand(Motion.sample(set_d.idle, 0.0)).b
		var still := float(c.get("still", 0.6))
		for key in keys:
			if not key.has("b"):
				continue
			var u := float(key.get("t", 0.0))
			var w := 1.0 - still * sin(PI * u)
			var pb: Dictionary = _expand(Motion.sample(prep, u)).b
			var ang := {}
			for b in pb:
				ang[b] = float(pb[b]) * facing
			for b in idle_b:
				ang[b] = float(ang.get(b, 0.0)) + float(idle_b[b]) * w * facing
			var cache := {}
			rig.angles = ang
			var q: Vector2 = rig.bone_xform("head", cache).affine_inverse() * (rig.bone_xform(prop, cache) * tip)
			if not inner.has_point(q):
				continue
			var base: float = float(ang.get(H, 0.0))
			for step in range(1, 9):
				var done := false
				for sg in [1.0, -1.0]:
					ang[H] = base + sg * 7.5 * step
					cache = {}
					rig.angles = ang
					q = rig.bone_xform("head", cache).affine_inverse() * (rig.bone_xform(prop, cache) * tip)
					if not box.grow(box.size.x * 0.05).has_point(q):
						key.b[H] = float(key.b.get(H, 0.0)) + sg * 7.5 * step * facing
						done = true
						break
				if done:
					break
	rig.angles = saved

## Two fixes on a clip whose arm angles were just resolved from aims (Cole, 2026-12-10: the audit's prop snaps).
## The way back: an arm that swung right round (a sweep wound past half a turn) ends the clip at a whole turn, not at 0,
## so the return to rest is the short way and not the whole turn unwound in a few frames. The speed: a stretch where the
## held thing would turn more than 60 degrees in a frame at 30 fps gets a gentler ease (io, then lin) over the same
## time, so the blow keeps its timing without a one-frame jump.
func _settle_aims(c: Dictionary, keys: Array, prev: Dictionary, parts: Dictionary) -> void:
	var end := {}
	var last_of := func(bone: String) -> float:
		var last := 0.0
		for key in keys:
			if key.has("b") and key.b.has(bone) and float(key.get("t", 0.0)) < 1.0:
				last = float(key.b[bone])
		return last
	for s in parts:
		var list: Array = parts[s].list
		var sum_last := 0.0
		var sum_end := 0.0
		for i in list.size():
			var bone: String = list[i][0]
			var last: float = last_of.call(bone)
			sum_last += last
			var e: float = 360.0 * round(last / 360.0)
			if i == 2:
				# the held thing ends a whole number of turns from where it was, by the short way on screen, whatever
				# the arm above it does (a pole held level while the arms come down stays level)
				e = 360.0 * round(sum_last / 360.0) - sum_end
			sum_end += e
			if abs(e) > 0.01:
				end[bone] = e
	if not end.is_empty():
		keys.append({"t": 1.0, "b": end, "e": "io"})
	var chains := []
	for s in parts:
		chains.append((parts[s].list as Array).map(func(p): return String(p[0])))
	var slope := {"lin": 1.0, "io": 1.5, "out": 3.0, "in": 3.0, "snap": 4.0, "back": 2.9, "hold": 0.0}
	var frames_per_u := float(c.get("dur", 1.0)) * 30.0
	var last_val := {}   # bone -> value at the previous key (0 at the start)
	var t0 := 0.0
	var seg := func(key: Dictionary, vals: Dictionary, t: float, t_from: float) -> void:   # (a lambda copies t0: passed in)
		var worst := 0.0
		for ch in chains:
			var d := 0.0
			for b in ch:
				d += float(vals.get(b, last_val.get(b, 0.0))) - float(last_val.get(b, 0.0))
			worst = max(worst, abs(d))
		var frames: float = max(0.5, (t - t_from) * frames_per_u)
		var e := String(key.get("e", "io"))
		if worst * float(slope.get(e, 1.5)) / frames > 60.0 and e != "lin" and e != "hold":
			key["e"] = "io" if worst * 1.5 / frames <= 60.0 else "lin"
	for key in keys:
		var t := float(key.get("t", 0.0))
		seg.call(key, key.get("b", {}), t, t0)
		if key.has("b"):
			for b in key.b:
				last_val[b] = float(key.b[b])
		t0 = t
	# the way back to rest after the last key (the clip's own implicit end) is held to the same speed
	if t0 < 1.0:
		var back := {}
		for ch in chains:
			for b in ch:
				if abs(float(last_val.get(b, 0.0))) > 0.01:
					back[b] = 0.0
		if not back.is_empty():
			var k_end := {"t": 1.0, "b": back, "e": "io"}
			seg.call(k_end, back, 1.0, t0)
			if k_end.e != "io":
				keys.append(k_end)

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
					tip = Vector2(l.pos[0], l.pos[1]) + t[2] * 0.5
				break
	var d := (tip - p)
	d.x *= facing   # foes are drawn mirrored
	if d.length() < 1.0:
		return 1.0
	d = d.normalized()
	var v := Vector2(-d.y, d.x)   # where a clockwise turn sends the tip
	return 1.0 if v.dot(Vector2(1.0, 0.6)) >= 0.0 else -1.0

## Wings spread to both sides of a figure seen from the front rise and fall together: the one that reaches out before it is turned the other way about
## (2026-12-31: the King's Hawk and the Harpy Matron screeched with one wing up and the other down).
func _wing_side(rig: BoneRig, b: String, kids: Dictionary) -> float:
	var B: Dictionary = rig.bones()
	while B[b].parent != null and String(B[b].parent).contains("wing"):
		b = B[b].parent
	var d := _tip(rig, b, kids) - Vector2(B[b].pivot[0], B[b].pivot[1])
	return -1.0 if d.x * facing > 0.45 * absf(d.y) else 1.0

## A lower jaw's weight on the "jaw" channel: positive always opens it (2026-12-23). _sign read a jaw drawn hanging open, more
## than about 30 degrees below the level, as one to be swung toward the foe, which is up: some thirty beasts bit, howled and
## died with the lower jaw thrown up through the snout. A jaw drawn open has less way left to go, so it opens half as far.
## Pairs that close from the sides (an antlion's jaws, a spider's chelicerae) keep _sign.
func _jaw_weight(rig: BoneRig, b: String, kids: Dictionary) -> float:
	if b != "jaw":
		return _sign(rig, b, kids)
	var p := Vector2(rig.bones()[b].pivot[0], rig.bones()[b].pivot[1])
	for l in rig.rig.layers:
		if String(l.bone) == b:
			var d := Vector2(l.pos[0] + l.size[0] * 0.5, l.pos[1] + l.size[1] * 0.5) - p
			return 0.5 if d.y > 0.25 * absf(d.x) else 0.8
	return 0.8

## Turns a sampled pose's group channels into bone angles (and "spread" into shifts: the parts of a swarm or a
## cluster moving out from its centre, or in toward it).
func _expand(p: Dictionary, gr: Dictionary = {}) -> Dictionary:
	if p.g.is_empty():
		return p
	var G: Dictionary = groups if gr.is_empty() else gr
	for g in p.g:
		if g == "spread":
			for sv in G.get("_spread", []):
				p.s[sv[0]] = p.s.get(sv[0], Vector2.ZERO) + (sv[1] as Vector2) * float(p.g[g])
			continue
		for bw in G.get(g, []):
			p.b[bw[0]] = p.b.get(bw[0], 0.0) + float(p.g[g]) * float(bw[1])
	return p

## Clips played in place of others from now on: a weapon too heavy for the quick ones (HeldWeapon).
var late := {}   # such a clip -> how many seconds later than the quick one it hits: the sound of the swing waits as long
func stand_in(swap: Dictionary) -> void:
	if swap.is_empty():
		return
	for c in swap:
		if has_clip(c) and has_clip(swap[c]):
			late[swap[c]] = maxf(0.0, float(set_d[swap[c]].impact) * float(set_d[swap[c]].dur) - float(set_d[c].impact) * float(set_d[c].dur))
	set_d = set_d.duplicate()
	set_d.swap = (set_d.get("swap", {}) as Dictionary).merged(swap, true)

## What the figure does while it waits: breath, small acts, a stance before it strikes (MotionLife); null for a set without "life".
var life: MotionLife = null

## Seconds both figures of a blow hang where they are as it lands.
var stop := 0.0
func freeze(sec: float) -> void:
	stop = maxf(stop, sec)

## A clip with "dash": [gone, there, leaving, home] (fractions of the clip) runs the figure at the foe: reach_px is how far the foe is (board
## px, given by who starts the clip), and "stay" how much of that is left between them. It leaps off the back foot, so its feet go with it.
var reach_px := 0.0
var _ran := 0.0        # how far it has run (rig px), for the legs' stride
var _running := 0.0    # 0 standing to 1 at full run
var _run_way := 1.0
var footfall := 0      # goes up by one as each foot comes down in a run
var _fell := 0
func _dash(c: Dictionary, u: float, ds: float) -> Vector2:
	var d := _dash_times(c)
	var far: float = maxf(0.0, reach_px - float(c.get("stay", 120.0)) * ds) / maxf(ds, 0.001)
	far = minf(far, float(c.get("most", 9999.0)))
	if act.has("far"):
		far = (float(_mark_now(u).far) + float(act.get("slip", 0.0)) * facing) / maxf(ds, 0.001)      # just as far as brings what it strikes with onto the body (meet)
	if walks(c, far) and not act.has("paced"):
		_pace_out(c, far)
		d = act.dash
		u = float(act.t) / float(c.dur)      # (it has just been set back: this frame is the start of the walk, not the middle)
	var go := clampf((u - float(d[0])) / maxf(0.001, float(d[1]) - float(d[0])), 0.0, 1.0)
	var back := clampf((u - float(d[2])) / maxf(0.001, float(d[3]) - float(d[2])), 0.0, 1.0)
	# a light one is off the mark at once and has time to spare; a heavy one gathers, and is at its fastest when it arrives
	var smooth := go * go * (3.0 - 2.0 * go)
	var out := lerpf(smooth, pow(go, 1.9), clampf((mass - 1.0) * 0.75, 0.0, 0.85)) if mass >= 1.0 else lerpf(smooth, 1.0 - pow(1.0 - go, 2.6), clampf((1.0 - mass) * 2.2, 0.0, 0.6))
	var home := back * back * (3.0 - 2.0 * back)
	_walk = {}
	if walks(c, far):
		return _stride_out(c, d, far, go, back)
	_ran = far * (out - home)
	_running = (sin(PI * go) + sin(PI * back)) * clampf(absf(far) / 90.0, 0.0, 1.0)
	_run_way = facing if back <= 0.0 else -facing
	var hop := (float(c.get("hop", 0.0)) * sin(PI * go) + float(c.get("hop_back", minf(8.0, float(c.get("hop", 0.0))))) * sin(PI * back)) * clampf(absf(far) / 120.0, 0.0, 1.0)
	# the weight comes down on each foot in turn
	var ph := _ran / _stride(c) * PI
	var down := pow(absf(cos(ph)), 3.0) * _running * clampf(mass - 0.6, 0.0, 2.0) * 4.0
	var step_n := int(floor(ph / PI + 0.5))
	if step_n != _fell:
		_fell = step_n
		if _running > 0.25 and hop < 14.0:
			footfall += 1
	return Vector2(far * (out - home) * facing, down - hop)

## Whether it goes there on its feet, step by step (a leap, a glide and a thing without legs do not).
func walks(c: Dictionary, far: float) -> bool:
	return _leg > 0.0 and legs.size() >= 2 and float(c.get("hop", 0.0)) < 14.0 and float(way.get("glide", 0.0)) < 0.5 and absf(far) > 24.0 and not c.get("free", false)

## Goes there in steps as long as its legs and its temper make them (Cole, 2026-12-30, of the Barnacle Knight: "fewer larger steps [...] weird how he like skitters up").
## Each foot stands where it was put until it is its turn; the body rides over it, sinks as the next one lands, and rocks with it. `_walk` tells _step_feet.
var _walk := {}      # {far, q: how far of the way, n: steps, home}

## When it must set off to be there in its own steps: it starts walking before the blow's first gathering if the clip has no time for them ("lead", seconds; the fight
## waits that long, main.gd _run_at), and may still be walking home as the clip ends ("tail").
func _pace_out(c: Dictionary, far: float) -> void:
	act.paced = true
	var d := _dash_times(c)
	var secs := float(c.dur) / maxf(rate(), 0.1)
	var beat := float(way.get("beat", 0.25))
	var most := float(way.get("lead", 0.25))
	var n := _steps_for(far)
	var short := maxf(0.0, n * beat - (float(d[1]) - 0.02) * secs)
	act.lead = minf(short, most)
	d[0] = clampf(float(d[1]) - n * beat / secs, 0.02 - float(act.lead) / secs, float(d[0]))
	act.t = float(act.t) - float(act.lead) * rate()
	var back := _steps_for(far, true) * beat * 0.78 / secs
	d[3] = clampf(float(d[2]) + back, float(d[3]), 0.985 + most * 1.1 / secs)
	act.tail = maxf(0.0, float(d[3]) - 0.985)
	act.dash = d
func _steps_for(far: float, home := false) -> int:      # never longer than its legs can stand apart; shorter going back, for it goes backward
	var short := float(act.clip.get("short", 1.0)) if not act.is_empty() else 1.0      # "short": 0.5 in a clip: half as long, twice as many (he carries a wall with him, or a skirt hides her knees)
	return clampi(int(ceil(absf(far) / (_leg * float(way.get("step", 0.95)) * (0.80 if home else 1.08) * short) - 0.05)), 1, 16)

func _stride_out(c: Dictionary, d: Array, far: float, go: float, back: float) -> Vector2:
	var there := back <= 0.0
	var x := go if there else back
	var n := _steps_for(far, not there)
	# how the way is covered: by its temper slow off the mark or quick, and in surges, one to a step, the more the heavier it is
	var start := float(way.get("start", 1.2)) if there else 1.0
	var q := pow(x, start)
	q = lerpf(q, x * x * (3.0 - 2.0 * x), 0.45)
	var surge := clampf(0.18 + 0.20 * (mass - 0.8), 0.1, 0.62)
	q = clampf(q + surge * sin(TAU * n * q) / (TAU * n), 0.0, 1.0)
	_ran = far * (q if there else 1.0 - q)
	_running = 1.0 if x > 0.0 and x < 1.0 else 0.0
	_run_way = facing if there else -facing
	_walk = {"far": far, "q": q, "n": n, "home": not there, "on": _running}
	var land := int(floor(q * n + 0.5))
	if land != _fell:
		_fell = land
		if land > 0:
			footfall += 1
	var geo := _hips_down()
	var phase := fposmod(q * n + 0.5, 1.0)
	var sink := float(way.get("sink", 0.04)) * _leg * exp(-phase * 5.0) * smoothstep(0.0, 0.06, q) * (1.0 - smoothstep(0.97, 1.0, q))
	var crouch := float(way.get("crouch", 0.0)) * _leg * sin(PI * clampf(x, 0.0, 1.0))
	_rock = float(way.get("roll", 2.0)) * (0.5 + 0.5 * cos(phase * TAU)) * sin(PI * x) * (1.0 if there else -0.2)
	return Vector2(_ran * facing, geo + sink + crouch)
var _rock := 0.0
## How far he has sunk on to the foot that has just come down (0 to 1), ph: how much of the step is over. It was all there in the first frame, a tick at every step of a slow walk (grader, the Abbey's yard, 2027-01-01).
func _landed(ph: float) -> float:
	return ph / 0.2 * exp(1.0 - ph / 0.2)
## The hips come down as far as the legs are apart, and a little more as the weight lands.
func _hips_down() -> float:
	var geo := 0.0
	for l in _hips:
		var g := gait_foot(int(l[3]))
		var s := rolled(l[4], float(g[2]))
		var dx: float = float(l[0]) * facing + float(g[0]) + s.x
		var reach: float = float(l[2]) * 0.985
		geo = maxf(geo, float(l[1]) - float(g[1]) - s.y - sqrt(maxf(reach * reach - dx * dx, reach * reach * 0.30)))
	return minf(geo, _leg * (0.13 if legs.size() > 2 else 0.30))      # on four short legs the belly was on the floor at every step (the Midden Sow, 2026-12-31): a paw leaves the floor a little sooner instead

## Someone who walks a way of his own (the people in the Abbey's yard): whoever moves him says each frame how long the whole way is (rig px), in how many steps, and how far
## along it he is. {} : he stands.
var going := {}
func walk_way(far: float, q: float) -> void:
	going = {"far": far, "q": q, "n": maxi(2, roundi(far / (float(way.get("step", 0.8)) * _leg))), "home": false, "on": 1.0}
	# the foot that is drawn in front stayed in front: one long step, one short, and the novice limped. What the two are apart as drawn is taken out while he walks
	if _hips.size() == 2 and float(way.get("limp", 0.0)) <= 0.0 and int(_hips[0][3]) != int(_hips[1][3]):
		var apart: float = (float(_hips[0][5]) - float(_hips[1][5])) * 0.5 * facing
		var on := smoothstep(0.0, 0.5 / int(going.n), q) * (1.0 - smoothstep(1.0 - 0.5 / int(going.n), 1.0, q))
		going.even = [-apart * on, apart * on] if int(_hips[0][3]) == 0 else [apart * on, -apart * on]

## It changes its place in the line: steps there on its feet, in its own time. Whoever moves the figure asks shift_q every frame for how far along it is.
var _shift := {}
func shift(dx: float) -> bool:
	if not act.is_empty():
		return false
	if float(way.get("glide", 0.0)) > 0.5:      # feet under a hem: not seen to step, but the weight goes over from side to side and the cloth follows
		var m := clampi(roundi(absf(dx) / 46.0), 1, 4)
		_shift = {"far": absf(dx), "home": dx * facing < 0.0, "n": m, "t": 0.0, "dur": clampf(m * float(way.get("beat", 0.25)) * 1.1, 0.3, 0.9), "hem": true}
		return true
	if not _runs or _leg <= 0.0 or legs.size() < 2 or _hips.is_empty():
		return false
	var n := clampi(_steps_for(dx), 1, 4)
	_shift = {"far": absf(dx), "home": dx * facing < 0.0, "n": n, "t": 0.0, "dur": clampf(n * float(way.get("beat", 0.25)) * 0.9, 0.26, 0.75)}
	return true
func shift_q() -> float:
	if _shift.is_empty():
		return 1.0
	var x := clampf(float(_shift.t) / float(_shift.dur), 0.0, 1.0)
	x = x * x * (3.0 - 2.0 * x)
	if _shift.has("hem"):      # with no foot to be seen the way itself says that it is steps: on, a check, on again (grader J: "glides, no step")
		x -= 0.75 * sin(TAU * float(_shift.n) * x) / (TAU * float(_shift.n))
	return x
var _hips := []      # each leg: ankle from hip at rest (x, y), how far it reaches, its group, its sole, where its ankle is drawn

static func other_foot(l: String) -> bool:
	return l.ends_with("_f") or l.contains("_ff") or l.contains("_hn")

## How a foot rolls (Cole, 2026-12-31: "the foot stays perfectly level the whole way [...] like they're magnetically glued to the floor"): the heel comes down first and
## the sole follows, it lies flat while the body goes over it, the heel peels up as it is left behind, it pushes off the toes, and the toes are drawn up to clear the floor.
## Degrees: more than 0 the heel is up and it stands on its toes, less than 0 the toes are up and it stands on its heel. Each temper has its own ("push", "heel").
func _peel(off: float) -> float:
	return float(way.get("push", 38.0)) * smoothstep(0.16, 0.72, -off / maxf(_leg, 1.0))

var _phi := {}       # thigh -> degrees its foot is rolled just now
var _soles := {}     # thigh -> [ankle to toes, ankle to heel (forward), ankle to sole (down)], rig px
func _sole(rig: BoneRig, leg: Array) -> Array:
	if not _soles.has(leg[0]):
		var out := []
		var c := _art_corners(rig, String(leg[2])) if rig.bones().has(leg[2]) and String(leg[2]).begins_with("foot") else []
		if c.size() == 4:
			var a := Vector2(rig.bones()[leg[2]].pivot[0], rig.bones()[leg[2]].pivot[1])
			var fwd: float = (c[3].x - a.x) if facing > 0.0 else (a.x - c[0].x)
			var aft: float = (a.x - c[0].x) if facing > 0.0 else (c[3].x - a.x)
			out = [maxf(fwd, 4.0), maxf(aft, 2.0), maxf(c[3].y - a.y, 2.0)]
		_soles[leg[0]] = out
	return _soles[leg[0]]

## What that does to the ankle: the foot turns about its toes, or its heel, and those stay on the floor. x forward, y up (rig px).
static func rolled(sole: Array, deg: float) -> Vector2:
	if sole.is_empty() or absf(deg) < 0.01:
		return Vector2.ZERO
	var v := Vector2(-float(sole[0]) if deg > 0.0 else float(sole[1]), float(sole[2]))
	return v.rotated(-deg_to_rad(deg)) - v

## And the foot is turned with it, once the legs are set.
func _roll_feet(rig: BoneRig) -> void:
	for leg in legs:
		if _phi.has(leg[0]) and rig.bones().has(leg[2]) and String(leg[2]).begins_with("foot"):
			rig.angles[leg[2]] = float(rig.angles.get(leg[2], 0.0)) + float(_phi[leg[0]]) * facing

## Where foot group g (0 the near one, 1 the far one) is, from where it would stand under the body: [forward (rig px, along the facing), how high].
func gait_foot(g: int) -> Array:
	var n: int = _walk.n
	var q: float = _walk.q
	var far: float = _walk.far
	var home: bool = _walk.home
	var lame := float(way.get("limp", 0.0))
	var at := 0.0
	var up := 0.0
	var deg := 0.0
	var heel := float(way.get("heel", 20.0))
	# a foot swings from half a step behind the body to half a step before it, so the two are never more than a step apart; one more, short, brings them together.
	# A heavy one keeps both down a while between steps. A lame one takes one short and one long
	var hold := clampf(0.06 + 0.10 * (mass - 0.8), 0.0, 0.26)
	for i in n + 1:
		if i % 2 != g:
			continue
		var odd := lame * (0.35 if i % 2 == 1 else -0.35)
		var w0 := clampf((float(i) - 0.5 + hold * 0.5 + odd * 0.5) / n, 0.0, 1.0)
		var w1 := clampf((float(i) + 0.5 - hold * 0.5 + odd * 0.5) / n, 0.0, 1.0)
		var to := minf(1.0, (float(i) + 1.0 + odd) / n) if i < n - 1 else 1.0
		if n == 2 and i == 0:
			to += 0.09      # of two steps the first is as long as the second looks
		var long := clampf(absf(to - at) * far / maxf(_leg, 1.0) / 0.7, 0.0, 1.0)      # a short step rolls less
		if q >= w1:
			at = to
			var past := (q - w1) * n
			deg = (24.0 * (1.0 - smoothstep(0.0, 0.30, past)) if home else -heel * (1.0 - smoothstep(0.0, 0.20, past))) * long
		elif q > w0:
			var k := (q - w0) / maxf(w1 - w0, 0.001)
			var from := _peel((at - w0) * far) if not home else -10.0 * long
			if home:      # going back it leaves from the heel and comes down on the toes
				deg = from * (1.0 - smoothstep(0.0, 0.35, k)) + 24.0 * long * smoothstep(0.45, 0.92, k)
			else:
				deg = (from + 16.0 * long * smoothstep(0.0, 0.18, k)) * (1.0 - smoothstep(0.18, 0.62, k)) - heel * long * smoothstep(0.52, 0.92, k)
			at = lerpf(at, to, k * k * (3.0 - 2.0 * k))
			up = sin(PI * pow(k, 0.85))
			break
		else:
			break
	var off := (at - q) * far * (1.0 if not home else -1.0)
	if up <= 0.0:
		deg += _peel(off) if not home else -10.0 * smoothstep(0.2, 0.6, off / maxf(_leg, 1.0))
	var high: float = up * float(way.get("lift", 0.12)) * _leg * (0.35 if lame > 0.0 and g == 1 else 1.0)
	if lame > 0.0 and g == 1:
		deg = maxf(deg, 0.0) * 1.15      # the bad foot is dragged by its toes and never comes down on its heel
	return [off + float((_walk.even as Array)[g]) if _walk.has("even") else off, high, deg]

func _stride(c: Dictionary) -> float:
	return float(c.get("stride", 78.0))

## When a clip leaves, arrives, turns back and is home. One written before there were runs gets its times from where it lands: every blow
## struck hand to hand is struck where the foe stands (Cole, 2026-12-30: "things are colliding where they should be [...] enemies too").
const BLOWS := ["melee", "pierce", "crush"]
func _dash_times(c: Dictionary) -> Array:
	if act.has("dash"):
		return act.dash
	var land := float(c.get("impact", 0.5))
	var hits: Array = c.get("hits", [])
	var first := (minf(land, float(hits[0])) if not hits.is_empty() else land) - 0.03 / float(c.dur)      # there a frame or two before it strikes
	for h in hits:
		land = maxf(land, float(h))      # some strike again after the blow that counts: he stays for it
	var d: Array
	if c.has("dash"):
		d = (c.dash as Array).duplicate()
		if not c.get("through", false):
			d[1] = minf(float(d[1]), first)      # it is there when the blow lands
			d[2] = maxf(float(d[2]), land + 0.02)
	else:
		var T := float(c.dur)
		var g := 0.3 * pow(mass, 0.12)
		d = [clampf(first - g / T, 0.02, first - 0.04), first, minf(0.9, land + 0.13 / T), minf(0.985, land + (0.13 + 0.42 * pow(mass, 0.12)) / T)]
		if d[3] - d[2] < 0.1:
			d[3] = 0.995
			d[2] = minf(d[2], 0.88)
	act.dash = d
	return d

## Whether the clip now playing goes to the one it strikes.
func goes() -> bool:
	if act.is_empty():
		return false
	return act.clip.has("dash") or (_runs and BLOWS.has(String(act.clip.get("fx", ""))) and not act.clip.get("stand", false))

## The point of the figure that does the striking in clip `c`: [bone, point] (rig px at rest). A clip or a set can say ("strike": {"bone", "at"});
## else a thrust strikes with the point, a weight with the middle of its head, an edge with the third nearest its tip.
func strike_of(rig: BoneRig, c: Dictionary) -> Array:
	var s: Dictionary = c.get("strike", set_d.get("strike", {}) if not c.has("edge") else {})
	if s.has("bone") and rig.bones().has(s.bone):
		var at: Array = s.get("at", rig.bones()[s.bone].pivot)
		return [String(s.bone), Vector2(at[0], at[1])]
	var e: Array = edge(rig, String((c.get("edge", {}) as Dictionary).get("bone", "")))
	if String(e[0]) == "" or String(e[0]) == "none":
		return []
	var inner: Vector2 = e[1]
	var tip: Vector2 = e[2]
	match String(c.get("fx", "")):
		"pierce":
			return [e[0], tip]
		"crush":
			return [e[0], tip.move_toward(inner, minf(16.0, tip.distance_to(inner) * 0.3))]
	return [e[0], inner.lerp(tip, 0.72)]

func point_now(rig: BoneRig, sp: Array) -> Vector2:
	return rig._root() * (rig.bone_xform(String(sp[0]), {}) * (sp[1] as Vector2))

## What strikes when nothing is held: whichever of the head, the jaws, the hands or the claws is furthest forward as the blow lands; with heights
## given, whatever part of the figure is furthest forward between them.
func _foremost(rig: BoneRig, c: Dictionary, y0 := NAN, y1 := NAN) -> Array:
	_still(rig, c, float(c.get("impact", 0.5)), {}, 0.0)
	var best := []
	var x := -INF
	for b in rig.bones():
		var nm := String(b)
		if is_nan(y0):
			if not (_matches(nm, ["head", "jaw", "hand", "claw", "pincer", "fist", "horn", "tusk", "beak", "stinger", "tentacle", "tongue", "snout"]) or nm.begins_with("leg_f") or nm.begins_with("body")):
				continue
			var at := _far_point(rig, nm)
			var q := point_now(rig, [nm, at])
			if q.x * facing > x:
				x = q.x * facing
				best = [nm, at]
		elif not _matches(nm, ["thigh", "shin", "foot", "cape", "cloak", "hair", "rope", "chain"]):
			for at in _hull(rig, nm):
				var q := point_now(rig, [nm, at])
				if q.y > y0 and q.y < y1 and q.x * facing > x:
					x = q.x * facing
					best = [nm, at]
	return best

## Sets the run so that the striking part lands on the body in front of it. `p`: that body (BoneRig.profile), `by`: where its space lies in this
## rig's. Where the blow would pass over or under, the arm is laid lower or higher and the back bent for it; "aim" in the clip says how high it is
## meant for (0 the crown of the head, 1 the feet). Returns false when there is nothing to strike with.
## Where what it casts comes from, in the clip now playing: [bone, point] (Cole, 2026-12-31: "make sure all casted effects are coming out of where they're coming out of").
## The hand that is stretched out furthest to them as it lets go; the head of what that hand holds, if it is a thing one casts with; and for whatever has no hands, its
## mouth. A clip or a set can say ("hand": bone). Worked out once for each clip.
const WANDS := ["staff", "wand", "rod", "crosier", "crook", "sceptre", "censer", "aspergillum", "torch", "lantern", "lamp", "bell", "candle", "bowl", "bucket", "ladle", "can", "kettle", "flask", "musket", "bow", "needle", "quill"]
var _from := {}
func cast_from(rig: BoneRig) -> Array:
	if act.is_empty():
		return []
	var n := String(act.name)
	if _from.has(n):
		return _from[n]
	_from[n] = []
	var c: Dictionary = act.clip
	var B: Dictionary = rig.bones()
	var said := String(c.get("hand", set_d.get("hand", "")))
	if said != "" and B.has(said):
		var p0: Array = set_d.hand_at if set_d.has("hand_at") and said == String(set_d.get("hand", "")) else B[said].pivot      # out of the glass itself, not out of the top of its chain
		_from[n] = [said, Vector2(p0[0], p0[1])]
		return _from[n]
	var keep := [rig.angles, rig.shifts, rig.offset, rig.lean, rig.squash, act.t, _bend_was.duplicate()]
	_still(rig, c, float(c.get("release", c.get("impact", 0.5))), {}, 0.0)
	var best := -INF
	for b in B:
		var s := String(b)
		var hand := s.begins_with("hand") or s.ends_with("claw") or s.begins_with("claw")
		if not hand:
			continue
		var at := Vector2(B[b].pivot[0], B[b].pivot[1])
		for k in B:
			if str(B[k].parent) == s and WANDS.any(func(w): return w in String(k).split("_")):
				at = _far_point(rig, String(k))
				s = String(k)
				break
		var q: Vector2 = rig._root() * rig.bone_xform(s, {}) * at
		var far: float = q.x * facing - 0.35 * q.y      # out, and up rather than down
		if far > best:
			best = far
			_from[n] = [s, at]
	if best == -INF:
		for w in ["jaw", "tongue", "beak", "snout", "head", "eye"]:
			if B.has(w):
				var cs := _art_corners(rig, w)
				var at := Vector2(B[w].pivot[0], B[w].pivot[1])
				if cs.size() == 4:      # its front, not where it is hung from
					at = Vector2(lerpf(at.x, cs[3].x if facing > 0.0 else cs[0].x, 0.8), (float(cs[0].y) + float(cs[3].y)) * 0.5)
				_from[n] = [w, at]
				break
	rig.angles = keep[0]
	rig.shifts = keep[1]
	rig.offset = keep[2]
	rig.lean = keep[3]
	rig.squash = keep[4]
	act.t = keep[5]
	_bend_was = keep[6]
	return _from[n]

func meet(rig: BoneRig, p: Dictionary, by: Vector2) -> bool:
	if act.is_empty():
		return false
	var c: Dictionary = act.clip
	var land := float(c.get("impact", 0.5))
	var keep := [rig.angles, rig.shifts, rig.offset, rig.lean, rig.squash, act.t, _bend_was.duplicate()]
	var sp := strike_of(rig, c)
	if sp.is_empty() or dyn.has(sp[0]):      # what swings on a string goes where it likes
		sp = _foremost(rig, c)
	var got := {}
	var marks := []
	if c.get("through", false):      # he goes past them all with the edge out: nothing to stop at
		if not sp.is_empty():
			act.strike = sp
	else:
		if not sp.is_empty():
			got = _reach_for(rig, c, land, sp, p, by)
		if got.is_empty() or float(got.miss) >= 1.0:
			# its weapon goes over them however it bends: what it is built of strikes instead
			var body := _foremost(rig, c, float(p.top) + by.y + 16.0, float(p.foot) + by.y - 30.0)
			var other := _reach_for(rig, c, land, body, p, by) if not body.is_empty() else {}
			if not other.is_empty():
				got = other
				sp = body
		for h in c.get("hits", []):      # and each blow of a flurry finds the body for itself
			if absf(float(h) - land) > 0.01 and not got.is_empty():
				var m := _reach_for(rig, c, float(h), sp, p, by)
				if not m.is_empty():
					m.u = float(h)
					marks.append(m)
	rig.angles = keep[0]
	rig.shifts = keep[1]
	rig.offset = keep[2]
	rig.lean = keep[3]
	rig.squash = keep[4]
	act.t = keep[5]
	_bend_was = keep[6]
	if got.is_empty():
		return act.has("strike")
	got.u = land
	marks.append(got)
	marks.sort_custom(func(x, y): return float(x.u) < float(y.u))
	act.far = got.far
	if goes() and walks(c, float(got.far) / maxf(rig.ds, 0.001)) and not act.has("paced"):
		_pace_out(c, float(got.far) / maxf(rig.ds, 0.001))
	act.fix = got
	act.marks = marks
	act.strike = sp
	act.to_x = got.to_x
	return true

## How the figure must stand for the point `sp` to be on the body `p` at moment `u`: {far, to_x, arm, deg, sink, miss}.
func _reach_for(rig: BoneRig, c: Dictionary, u: float, sp: Array, p: Dictionary, by: Vector2) -> Dictionary:
	var arm := ""
	var cur: Variant = sp[0]
	while cur != null:
		if String(cur).begins_with("upperarm") or (arm == "" and _matches(String(cur), ["neck", "leg_f", "arm"])):
			arm = String(cur)
		cur = rig.bones()[cur].parent
	if arm == "" and rig.bones().has("torso"):
		arm = "torso"
	var top: float = float(p.top) + by.y
	var foot: float = float(p.foot) + by.y
	var want: float = lerpf(top, foot, float(c.aim)) if c.has("aim") else NAN
	var best := {}
	for sink in [0.0, 16.0, 32.0, 52.0]:
		for k in 17:
			var deg := 5.0 * ((k + 1) / 2) * (1.0 if k % 2 == 1 else -1.0)
			var cost: float = absf(deg) * 0.5 + sink * 0.35
			if (not best.is_empty() and cost >= float(best.cost)) or (arm == "" and deg != 0.0):
				continue
			_still(rig, c, u, {} if arm == "" or deg == 0.0 else {arm: deg}, sink)
			var at := point_now(rig, sp)
			if is_nan(want):
				cost += maxf(0.0, at.y - (foot - 60.0)) * 0.6      # a blow is not meant for the toes
			else:
				cost += maxf(0.0, absf(at.y - want) - 10.0) * 0.2      # as near as it can without the blow turning into another
			var x := BoneRig.front_of(p, at.y - by.y)
			var miss := 0.0
			if is_nan(x) or at.y < top + 20.0:      # over their heads, or through the hair
				var off := (top + 20.0 - at.y) if at.y < top + 20.0 else (at.y - foot if at.y > foot else 12.0)
				miss = absf(off)
				cost += 40.0 + miss
				var j := clampi(int(round((clampf(at.y, top + 24.0, foot - 14.0) - by.y - float(p.y0)) / float(p.step))), 0, (p.x as Array).size() - 1)
				for q in 12:
					for i in [j - q, j + q]:
						if i >= 0 and i < (p.x as Array).size() and is_nan(x):
							x = float(p.x[i])
			if is_nan(x):
				continue
			if best.is_empty() or cost < float(best.cost):
				best = {"cost": cost, "arm": arm, "deg": deg, "sink": sink, "at": at, "x": x + by.x, "miss": miss}
	if best.is_empty():
		return {}
	var depth: float = {"pierce": 30.0, "crush": 7.0}.get(String(c.get("fx", "")), 20.0) * rig.ds
	if c.has("depth"):
		depth = float(c.depth) * rig.ds
	best.to_x = float(best.x) + depth * facing
	best.far = clampf((float(best.x) - (best.at as Vector2).x) * facing + depth, -90.0, 1500.0)
	return best

## The stance for the blow at hand: between two blows of a flurry he goes over from the one to the other.
func _mark_now(u: float) -> Dictionary:
	var M: Array = act.marks
	for i in M.size():
		if u <= float(M[i].u):
			if i == 0:
				return M[0]
			var a: Dictionary = M[i - 1]
			var x := smoothstep(float(a.u) + 0.4 * (float(M[i].u) - float(a.u)), float(M[i].u), u)
			return {"arm": M[i].arm, "far": lerpf(a.far, M[i].far, x), "deg": lerpf(a.deg, M[i].deg, x), "sink": lerpf(a.sink, M[i].sink, x)}
	return M[M.size() - 1]

## What the joints' own weight and the floor took off the reach is made up in the very frame the blow lands, when it is moving fastest.
func _land_true(rig: BoneRig) -> void:
	if act.is_empty() or not act.has("to_x"):
		return
	var u: float = float(act.t) / float(act.clip.dur)
	if not act.has("corr"):
		if u + 0.5 * _dt * rate() / float(act.clip.dur) < float(act.clip.get("impact", 0.5)):
			return
		act.corr = clampf(float(act.to_x) + float(act.get("slip", 0.0)) - point_now(rig, act.strike).x, -45.0, 45.0)
	rig.offset.x += float(act.corr) * (1.0 - smoothstep(float(act.dash[2]), float(act.dash[3]), u))

## How much of the waiting is left under a clip. A "calm" clip is a pose of its own from first to last: the waiting is gone before the wind-up is there and is not back until he is on his way home.
static func _waits(c: Dictionary, u: float) -> float:
	if c.get("calm", false):
		return 1.0 - smoothstep(0.0, 0.14, u) * (1.0 - smoothstep(0.80, 1.0, u) * (0.0 if c.get("hold", false) else 1.0))      # (who has fallen waits for nothing)
	return 1.0 - float(c.get("still", 0.6)) * sin(PI * u)

## The pose of a clip at a moment, laid on the rig without any of the clocks moving: where the arm will be when the blow lands.
func _still(rig: BoneRig, c: Dictionary, u: float, extra: Dictionary, sink: float, holds := true) -> void:
	var pose := Motion.empty_pose()
	var w := _waits(c, u)
	Motion.accumulate(pose, _expand(Motion.sample(c, u)), 1.0, facing)
	if has_clip("idle"):
		Motion.accumulate(pose, _expand(Motion.sample(set_d.idle, (t_idle + phase + u * float(c.dur)) / float(set_d.idle.dur))), w, facing)
	for b in extra:
		pose.b[b] = float(pose.b.get(b, 0.0)) + float(extra[b])
	_level(rig, pose)
	rig.angles = pose.b
	var sh: Dictionary = pose.s.duplicate()
	sh["pelvis"] = (sh.get("pelvis", Vector2.ZERO) as Vector2) + pose.pel + Vector2(0.0, sink)
	rig.shifts = sh
	rig.offset = rig.base_offset + pose.off * rig.ds
	rig.lean = pose.lean
	rig.squash = 1.0 + pose.sq * SQUASH
	act.t = u * float(c.dur)
	_bend_was = {}
	_limit_elbows(rig)
	if holds:
		_hold_grips(rig)

const SQUASH := 0.25   # bodies are not made of rubber: what the clips ask of squash and stretch is mostly left out (2026-12-30)

func has_clip(n: String) -> bool:
	return set_d.has(n) and set_d[n] is Dictionary and set_d[n].has("_tracks")

## Starts an action; returns seconds until its impact (the moment effects and numbers should land).
func play(n: String) -> float:
	if not has_clip(n):
		return 0.0
	var c: Dictionary = set_d[n]
	act = {"clip": c, "name": n, "t": 0.0}
	_fell = 0
	reach_px = 0.0
	return float(c.get("impact", 0.5)) * float(c.dur) / rate()

func release_time(n: String) -> float:
	if not has_clip(n):
		return 0.0
	var c: Dictionary = set_d[n]
	return float(c.get("release", c.get("impact", 0.5))) * float(c.dur) / rate()

func duration(n: String) -> float:
	return float(set_d[n].dur) / rate() if has_clip(n) else 0.0

## `by`: the weight of whoever struck (0: not known). A knight's blow throws a scholar; a scholar's hardly stirs a knight.
func play_hit(heavy := false, by := 0.0) -> void:
	var n := "hit_heavy" if heavy and has_clip("hit_heavy") else "hit"
	if has_clip(n):
		hit = {"clip": set_d[n], "name": n, "t": 0.0, "w": clampf(pow(by / maxf(mass, 0.1), 0.35), 0.6, 1.3) if by > 0.0 else 1.0}

## The stance of one who has none of its own (all but the heroes and a few foes): the top of the swing it means to take, a little of it, held and let ease, so that what is
## coming can be read off the figure (2026-12-31). Makes the clip the first time it is asked for and gives its name, or "" for a clip nothing can be read off.
func ready_for(n: String) -> String:
	var made := "stance~" + n
	if set_d.has(made):
		return made
	if not has_clip(n) or n == "idle" or set_d.get("still_base", false):
		return ""
	var c: Dictionary = set_d[n]
	var land := float(c.get("impact", 0.5))
	var top := 0.0
	for k in c.get("keys", []):
		if float(k.t) < land - 0.04:
			top = maxf(top, float(k.t))
	top = float(c.get("top", top))      # a blow whose work is over before it arrives (something has to cross the room first) says itself where its gathering ends
	if top <= 0.0:
		return ""
	var q := Motion.sample(c, top)
	var some := func(x: float, t: float) -> Dictionary:
		var k := {"t": t, "e": "io", "b": {}, "g": {}, "pel": [clampf(q.pel.x * x, -13.0, 13.0), clampf(q.pel.y * x, 0.0, 15.0)], "off": [clampf(q.off.x * x, -12.0, 8.0), clampf(q.off.y * x, -14.0, 6.0)]}
		for b in q.b:
			k.b[b] = clampf(wrapf(float(q.b[b]), -180.0, 180.0) * x, -30.0, 30.0)
		for g in q.g:
			k.g[g] = clampf(float(q.g[g]) * x, -26.0, 26.0)
		if not (groups.get("chest", []) as Array).is_empty() and String(c.get("fx", "")) in ["melee", "pierce", "crush"]:      # a beast about to spring goes down before and stays up behind
			k.g["chest"] = 15.0 * x
			k.pel = [-9.0 * x, 0.0]
		return k
	var clip := {"dur": 3.2 + 0.4 * mass, "loop": true, "plant": true, "keys": [some.call(0.62, 0.0), some.call(0.62, 0.34), some.call(0.52, 0.52), some.call(0.52, 0.86)]}
	set_d = set_d.duplicate()
	set_d[made] = Motion._prepare(clip)
	return made

## How long (s) the edge of the blow being struck stays in whoever it hits: a clip's "bites" is when it is pulled out again (0 to 1); 0 for all that cut and go on.
func bites_for() -> float:
	if act.is_empty() or not act.clip.has("bites"):
		return 0.0
	return maxf(0.1, float(act.clip.bites) - float(act.clip.get("impact", 0.5))) * float(act.clip.dur) / rate()

## Struck by an edge that stays in it: driven down under the blow, held there as long as the blade is, and only then does it reel back. secs: until the blade is out again.
func play_pinned(secs: float) -> void:
	secs = secs * rate() + 0.05      # (its own time runs at its own pace)
	var dur := secs + 0.62
	var at := func(x: float) -> float: return x / dur
	var down := {"torso": 9.0, "head": -4.0, "upperarm_n": -5.0, "upperarm_f": -6.0}
	var c := {"dur": dur, "plant": true, "still": 1.0, "keys": [
		{"t": at.call(0.09), "e": "out", "pel": [-3, 20], "off": [-6, 0], "b": down}, {"t": at.call(secs), "e": "lin", "pel": [-4, 23], "off": [-6, 0], "b": down.merged({"torso": 11.0}, true)},
		{"t": at.call(secs + 0.13), "e": "out", "pel": [-9, 13], "off": [-24, 0], "lean": -4, "b": {"torso": -9, "head": -5, "upperarm_n": 10, "upperarm_f": 9}},
		{"t": at.call(secs + 0.30), "e": "lin", "pel": [-8, 16], "off": [-25, 0], "lean": -3, "b": {"torso": -7, "head": 2, "upperarm_n": 6, "upperarm_f": 5}}, {"t": 0.97, "e": "io", "pel": [0, 3], "off": [0, 0], "lean": 0, "b": {"torso": 0, "head": 0, "upperarm_n": 0, "upperarm_f": 0}}]}
	hit = {"clip": Motion._prepare(c), "name": "pinned", "t": 0.0, "w": 1.0}

## Whether its weapon is on its way in just now: from the top of the swing until a moment after it lands (each of a flurry's blows).
func striking() -> bool:
	if act.is_empty() or not ["melee", "pierce", "crush", "quake"].has(String(act.clip.get("fx", ""))):
		return false
	var u: float = float(act.t) / float(act.clip.dur)
	var land := float(act.clip.get("impact", 0.5))
	var first := float((act.clip.get("hits", [land]) as Array)[0]) if not (act.clip.get("hits", []) as Array).is_empty() else land
	return u > first - 0.24 / float(act.clip.dur) and u < land + 0.13 / float(act.clip.dur)

## The working length of what this figure strikes with, in the rig's own px at rest: [bone, inner point, tip]. The set can name it
## ("edge": {"bone": "rapier", "from": 0.4}); else it is the longest thing in the striking hand, or that hand itself.
var _edge: Array = []
var _spun := 0.0
var _edges := {}
func edge(rig: BoneRig, bone := "") -> Array:
	if bone == "none":
		return ["", Vector2.ZERO, Vector2.ZERO]
	if bone != "" and rig.bones().has(bone):
		if not _edges.has(bone):
			_edges[bone] = _edge_of(rig, bone, 0.3)
		return _edges[bone]
	if not _edge.is_empty():
		return _edge
	var B: Dictionary = rig.bones()
	var e: Dictionary = set_d.get("edge", {})
	if String(e.get("bone", "")) == "none":   # it strikes with nothing that cuts the air (a caster)
		_edge = ["", Vector2.ZERO, Vector2.ZERO]
		return _edge
	if e.has("bone") and B.has(e.bone):
		_edge = _edge_of(rig, String(e.bone), float(e.get("from", 0.4)))
		return _edge
	var hand := "hand_" + String(_sides.get("w", "n")) if facing < 0.0 else String(set_d.get("hand", "hand_n"))
	var best := ""
	var far := 0.0
	for b in B:
		if B[b].parent == hand and not _matches(String(b), ["finger", "chain", "lantern", "sleeve"]):
			var d := _far_point(rig, String(b)).distance_to(Vector2(B[b].pivot[0], B[b].pivot[1]))
			if d > far:
				far = d
				best = String(b)
	if best == "" or far < 26.0:
		best = hand if B.has(hand) else ""
		if best == "":
			for b in groups.get("reach", []) + groups.get("jaw", []) + groups.get("head", []):
				best = String(b[0])
	if best == "":
		_edge = ["", Vector2.ZERO, Vector2.ZERO]
	else:
		_edge = _edge_of(rig, best, 0.68)
	return _edge

func _edge_of(rig: BoneRig, b: String, from: float) -> Array:
	var p: Array = rig.bones()[b].pivot
	var piv := Vector2(p[0], p[1])
	var tip := _business_end(rig, b)
	return [b, piv.lerp(tip, from), tip]

func busy() -> bool:
	return not act.is_empty()

## Advances the clocks and writes the pose into the rig (display offset in px is returned through the rig).
func apply(rig: BoneRig, delta: float) -> void:
	_running = 0.0
	_walk = {}
	rig.about = false      # all that follows is worked out as he was drawn; he is turned round last of all
	_folds = {}
	var walking := false
	# the moment a blow lands both figures all but stop, then go on (freeze)
	if stop > 0.0:
		stop -= delta
		delta *= 0.05
	_dt = maxf(delta, 0.0)
	t_idle += delta * _idle_pace
	if life == null and set_d.get("life") is Dictionary:
		life = MotionLife.new(set_d.life, int(phase * 1000.0) + 1)
		life.on_feet = rig.rig.bones.has("thigh_n") and rig.rig.bones.has("torso")
	var pose := Motion.empty_pose()
	var idle_n := "idle_dd" if dd and has_clip("idle_dd") else "idle"
	var z := {}
	var hide := {}
	var plant := false
	var idle_w := 1.0
	if not act.is_empty():
		var begins: bool = act.t == 0.0
		act.t += delta * rate()
		var c: Dictionary = act.clip
		if not rig.bow.is_empty():
			rig.string_at(String(act.get("name", "")), minf(1.0, act.t / float(c.dur)), float(c.get("impact", 0.5)), begins)
		var u: float = act.t / float(c.dur)
		if u >= 1.0 and c.get("hold", false):
			u = 1.0   # a fall stays down while the figure fades
		if u >= 1.0 + float(act.get("tail", 0.0)) and not c.get("hold", false):
			act = {}
		else:
			# the idle settles under a big action so it does not wobble the blow
			var was := u      # before the clip begins and after it ends it may still be on its way (_pace_out)
			if reach_px > 0.0 and goes() and not act.has("paced"):
				_dash(c, was, rig.ds)      # it finds out here how early it must set off, before anything is read from the clip
				was = act.t / float(c.dur)
				u = was
			u = clampf(u, 0.0, 1.0)
			idle_w = _waits(c, u)
			Motion.accumulate(pose, _expand(Motion.sample(c, u)), 1.0, facing)
			if reach_px > 0.0 and goes():
				var run := _dash(c, was, rig.ds)
				pose.off += Vector2(run.x, minf(run.y, 0.0))
				pose.pel.y += maxf(run.y, 0.0)
				if not _walk.is_empty():
					pose.lean += _rock
					walking = true
				if act.has("fix"):
					var dt4: Array = act.dash
					var fw := smoothstep(float(dt4[0]), float(dt4[1]), was) * (1.0 - smoothstep(float(dt4[2]), minf(1.0, float(dt4[3])), was))
					var mk := _mark_now(u)
					if String(mk.arm) != "":
						pose.b[mk.arm] = float(pose.b.get(mk.arm, 0.0)) + float(mk.deg) * fw
					pose.pel.y += float(mk.sink) * fw
			z = Motion.z_at(c, u)
			hide = Motion.hidden_at(c, u)
			plant = c.get("plant", false) or walking
			_folds = c.get("folds", {})
	if not _shift.is_empty():
		_shift.t = float(_shift.t) + delta
		if float(_shift.t) >= float(_shift.dur) or not act.is_empty():
			_shift = {}
		elif _shift.has("hem"):
			var hq := shift_q()
			var on2 := smoothstep(0.0, 0.25, hq) * (1.0 - smoothstep(0.7, 1.0, hq))
			var to := -1.0 if _shift.home else 1.0
			pose.pel.y += 5.5 * absf(sin(PI * hq * int(_shift.n))) * on2
			pose.b["torso"] = float(pose.b.get("torso", 0.0)) + (3.0 * to + 1.6 * sin(PI * hq * int(_shift.n) * 2.0)) * on2
			pose.b["head"] = float(pose.b.get("head", 0.0)) - 2.0 * to * on2
		else:
			_walk = {"far": _shift.far, "q": shift_q(), "n": _shift.n, "home": _shift.home, "on": 1.0}
			_running = 1.0
			var ph2 := fposmod(float(_walk.q) * int(_shift.n) + 0.5, 1.0)
			pose.pel.y += _hips_down() + float(way.get("sink", 0.04)) * _leg * 0.8 * _landed(ph2) * smoothstep(0.0, 0.06, float(_walk.q)) * (1.0 - smoothstep(0.9, 1.0, float(_walk.q)))
			walking = true
			plant = true
	if not going.is_empty():
		_walk = going
		_running = 1.0
		var ph3 := fposmod(float(going.q) * int(going.n) + 0.5, 1.0)
		var on3 := smoothstep(0.0, 0.5 / int(going.n), float(going.q)) * (1.0 - smoothstep(1.0 - 0.5 / int(going.n), 1.0, float(going.q)))
		pose.pel.y += _hips_down() + float(way.get("sink", 0.04)) * _leg * 0.5 * _landed(ph3) * on3
		if has_clip("walk"):
			Motion.accumulate(pose, _expand(Motion.sample(set_d.walk, float(going.q) * int(going.n) * 0.5)), on3, facing)
		idle_w = 1.0 - on3
		walking = true
		plant = true
	var free: bool = not act.is_empty() and act.clip.get("free", false)   # the clip moves the legs itself (a step)
	# a recoil or a small act with a pose of its own takes the place of the waiting; laid over it, arms that were up already went up twice (2027-01-01). "calm" in a clip
	var calm := 1.0
	if not hit.is_empty() and hit.clip.get("calm", false):
		var hq: float = hit.t / float(hit.clip.dur)
		calm *= 1.0 - smoothstep(0.0, 0.10, hq) * (1.0 - smoothstep(0.72, 1.0, hq)) * float(hit.get("w", 1.0))
	if life != null and not life.act.is_empty() and life.act.clip.get("calm", false):
		var aq: float = float(life.act.t) / float(life.act.clip.dur)
		calm *= 1.0 - smoothstep(0.0, 0.14, aq) * (1.0 - smoothstep(0.84, 1.0, aq)) * float(life.act.w)
	if has_clip(idle_n):
		var ic: Dictionary = set_d[idle_n]
		var st: Array = life.stance_clip(self) if life != null and not dd else ["", 0.0]
		if float(st[1]) < 1.0:
			Motion.accumulate(pose, _expand(Motion.sample(ic, (t_idle + phase) / float(ic.dur))), idle_w * calm * (1.0 - float(st[1])), facing)
		if float(st[1]) > 0.0:
			var sc: Dictionary = set_d[st[0]]
			Motion.accumulate(pose, _expand(Motion.sample(sc, life.since / float(sc.dur))), idle_w * calm * float(st[1]), facing)
			if act.is_empty() and float(st[1]) > float(sc.get("z_on", 0.5)):      # what is raised as he makes ready goes behind his head, as it does in the blow ("z" in a stance or a small act too; "z_on": how far he is into it when the order changes: where the two cross least)
				z = Motion.z_at(sc, fposmod(life.since / float(sc.dur), 1.0))
		if act.is_empty() and life != null and not life.act.is_empty() and life.act.clip.has("z"):
			z = Motion.z_at(life.act.clip, float(life.act.t) / float(life.act.clip.dur))
		plant = plant or ic.get("plant", false)
	if life != null:
		life.apply(self, pose, delta, idle_w)
	if set_d.has("spinning"):      # what goes round by itself (the ring of the courses behind the Vessel's head): degrees a second, never set back by a clip
		_spun += delta
		for b in set_d.spinning:
			pose.b[b] = float(pose.b.get(b, 0.0)) + facing * fposmod(_spun * float(set_d.spinning[b]), 360.0)
	for sw in sway:
		pose.b[sw[0]] = pose.b.get(sw[0], 0.0) + float(sw[1]) * sin((t_idle + phase) * float(sw[2]) + float(sw[3])) * idle_w
	# every figure of a crew plays the same clip, each a beat behind the last, on its own bones
	for m in crew:
		var mp_pose := Motion.empty_pose()
		if not act.is_empty():
			var cc: Dictionary = act.clip
			var uu: float = clamp((float(act.t) - float(m.lag)) / float(cc.dur), 0.0, 1.0)
			Motion.accumulate(mp_pose, _expand(Motion.sample(cc, uu), m.groups), 1.0, facing)
		if has_clip(idle_n):
			var icc: Dictionary = set_d[idle_n]
			Motion.accumulate(mp_pose, _expand(Motion.sample(icc, (t_idle + phase + float(m.lag) * 7.0) / float(icc.dur)), m.groups), idle_w, facing)
		for b in mp_pose.b:
			var nb: String = String(m.p) + String(b)
			if rig.bones().has(nb):
				pose.b[nb] = pose.b.get(nb, 0.0) + mp_pose.b[b]
		if mp_pose.pel != Vector2.ZERO and rig.bones().has(String(m.p) + "pelvis"):
			pose.s[String(m.p) + "pelvis"] = pose.s.get(String(m.p) + "pelvis", Vector2.ZERO) + mp_pose.pel
		for b in mp_pose.s:      # each its own part of that name (a bone named whole was moved once more for every figure of the crew: a rat six times as far, 2026-12-31)
			var ns: String = String(m.p) + String(b)
			if rig.bones().has(ns):
				pose.s[ns] = pose.s.get(ns, Vector2.ZERO) + mp_pose.s[b]
	if not hit.is_empty():
		hit.t += delta * rate()
		var hc: Dictionary = hit.clip
		var hu: float = hit.t / float(hc.dur)
		if hu >= 1.0:
			hit = {}
		else:
			Motion.accumulate(pose, _expand(Motion.sample(hc, hu)), float(hit.get("w", 1.0)), facing)
			plant = plant or hc.get("plant", false)
	_level(rig, pose)
	rig.angles = pose.b
	var sh: Dictionary = pose.s.duplicate()
	for b in rest_target.keys() + rest_now.keys():
		var tgt: Vector2 = rest_target.get(b, Vector2.ZERO)
		var cur: Vector2 = rest_now.get(b, Vector2.ZERO)
		cur = cur.move_toward(tgt, max(tgt.length(), cur.length(), 1.0) * delta / RISE_TIME)
		rest_now[b] = cur
		sh[b] = sh.get(b, Vector2.ZERO) + Vector2(cur.x * facing, cur.y)
	# a figure grown into its base (the Lady of the Bower is the bed she lies in) keeps that base still
	if set_d.get("still_base", false):
		pose.pel = Vector2.ZERO
		pose.off = Vector2.ZERO
		pose.lean = 0.0
		pose.sq = 0.0
		pose.b.erase("pelvis")
	if set_d.get("no_lean", false):
		pose.lean = 0.0   # what stands beside it on wheels would tip up with it (the hurrier's tub)
	if pose.pel.y > 0.0 and set_d.get("kneels", false):
		pose.pel.y = 0.0   # a knee is on the floor already
	_sunk = 0.0
	_stands = plant and not free
	if pose.pel != Vector2.ZERO:
		if pose.pel.y > 0.0 and _folds.is_empty() and _robed(rig):
			pose.pel.y *= 0.4   # nor do the knees fold out through the cloth, or the hem sink through the floor in a fall
		if rig.bones().has("pelvis"):
			if pose.pel.y > 0.0 and _knee > 0.0:      # he goes down as far as his knee has room, and his feet stay where they stand
				_knee = minf(_knee, pose.pel.y)
				pose.pel.y -= _knee
			else:
				_knee = 0.0
			_sunk = pose.pel.y
			sh["pelvis"] = sh.get("pelvis", Vector2.ZERO) + pose.pel
		elif plant and not free and not legs.is_empty():      # a beast leans its weight from the hind feet to the fore and back, on hooves that stay where they are (2026-12-31)
			var trunk := _drop_root(rig)
			if pose.pel.y > 0.0 and _knee > 0.0:
				_knee = minf(_knee, pose.pel.y)
				pose.pel.y -= _knee
			else:
				_knee = 0.0
			_sunk = pose.pel.y if not act.is_empty() else 0.0
			if trunk != "":
				sh[trunk] = sh.get(trunk, Vector2.ZERO) + Vector2(pose.pel.x, pose.pel.y if not act.is_empty() else (clampf(pose.pel.y, 0.0, 14.0) if not hit.is_empty() else 0.0))      # (until 2026-12-31 a beast's crouch and spring were written in its blows and nothing moved: it has no pelvis)
	if pose.drop > 0.0:
		var top := _drop_root(rig)
		if top != "":
			sh[top] = sh.get(top, Vector2.ZERO) + Vector2(0.0, _belly * pose.drop)
	rig.shifts = sh
	rig.offset = rig.base_offset + pose.off * rig.ds
	rig.lean = pose.lean
	rig.squash = 1.0 + (pose.sq * SQUASH if rig.bones().has("torso") else pose.sq)
	var keyed: Dictionary = rig.angles.duplicate()
	var held: bool = not act.is_empty() and act.clip.get("hold", false)
	if plant and not free and _shin_ends.is_empty():
		for leg in legs:
			var B0: Dictionary = rig.bones()
			if B0.has(leg[0]) and B0.has(leg[1]) and not B0.has(leg[2]):
				_shin_ends[leg[0]] = _far_point(rig, leg[1])
		if _shin_ends.is_empty():
			_shin_ends["-"] = true
	if plant and not free:
		# no catch-up step while a blow lands and is held; the feet settle in the recovery
		var mid_action: bool = not act.is_empty() and float(act.t) / float(act.clip.dur) < 0.85 and not act.clip.get("steps", false)
		var up: Array = act.clip.get("lift", []) if not act.is_empty() else []   # legs a clip moves itself while the rest stand ("lift": ["leg_fn_1"])
		var stand_at := _step_feet(rig, pose, delta, mid_action)
		Motion.plant_feet(rig, legs if up.is_empty() else legs.filter(func(l): return not up.has(l[0])), stand_at, _shin_ends)
		if _sunk > 0.5 and up.is_empty():      # a knee has no room under it: the hips come up by as much, in the same frame, and the feet stay where they are
			var low_y: float = rig.offset.y + (rig.ground() + 4.0) * rig.ds
			for again in 3:
				var under := 0.0
				for l in legs:
					for i in 2:
						if rig.bones().has(l[i]):
							under = maxf(under, _low_of(rig, String(l[i])) - low_y)
				if under < 0.5:
					break
				var top_ := "pelvis" if rig.bones().has("pelvis") else _drop_root(rig)
				if top_ == "":
					break
				var rise := minf(under / rig.ds * 1.1, _sunk)
				_sunk -= rise
				rig.shifts[top_] = (rig.shifts.get(top_, Vector2.ZERO) as Vector2) - Vector2(0.0, rise)
				Motion.plant_feet(rig, legs, stand_at, _shin_ends)
		_roll_feet(rig)
	else:
		feet = {}
	_hold_ahead(rig, delta)
	if pose.drop > 0.0:
		_splay_legs(rig)
	_plant_staffs(rig)
	_lie_still(rig)
	_limit_elbows(rig)
	_settle_joints(rig, keyed)
	_put_hands(rig, pose)
	if not grips.is_empty():
		_hold_grips(rig, true)      # last: whatever the joints' own weight did, the second hand is where the haft is
	if not act.is_empty() and act.clip.has("topples"):
		_plant_staffs(rig)      # (once more, now that the arm it was in is where it stays)
	_dynamics(rig, delta)
	_flow(rig, delta)
	_drag(rig)
	_tether(rig)
	_floor(rig)
	if set_d.get("floor_props", false):
		_floor_props(rig)
	_knuckles(rig)
	_land_true(rig)
	_tether(rig)      # again: what was lifted to stand true has taken its chain up with it
	_loose(rig, delta)
	_burrow(rig)
	_ink(rig)
	if _robe_known > 0:
		_robe_angle = float(rig.angles.get(_robe_bone, 0.0))
	_no_faster(rig)
	for b in set_d.get("locked", []):      # a part drawn lying against another with nothing behind it: it does not turn by itself, whatever asks (the Sleeper's head, 2026-12-31)
		rig.angles[b] = 0.0
		rig.shifts[b] = Vector2.ZERO
	_tuck_hands(rig, z)
	rig.z_over = z
	var shown := Motion.hidden_at(act.clip, clampf(act.t / float(act.clip.dur), 0.0, 1.0), "show") if not act.is_empty() else {}
	for b in rig.spare:      # a thing he only has in his hand now and then ("show" in a clip): the plain flask out of the Transmuter's pouch
		if not shown.has("@" + String(b)):
			hide["@" + String(b)] = true
	rig.hide_layers = hide
	_hang_strands(rig, delta)
	if not act.is_empty() and act.clip.has("about"):
		var ab: Array = act.clip.about
		var au: float = act.t / float(act.clip.dur)
		rig.about = au >= float(ab[0]) and au < float(ab[1])
	rig.queue_redraw()

## No joint turns faster than an eye can follow, whatever asked for it: a clip's snap, a knee that folds the other way, a second hand that takes hold as the clip begins
## (2026-12-31: `anim_check.gd` found 38 such clips on foes, a leg turned 150 degrees in a sixtieth of a second; each is now two or three frames long).
const FASTEST := 2200.0      # degrees a second
var _turned := {}
func _no_faster(rig: BoneRig) -> void:
	var most := FASTEST * maxf(_dt, 1.0 / 240.0)
	for b in rig.angles:
		if dyn.has(b) or not (rig.angles[b] is float or rig.angles[b] is int):
			continue
		var now := float(rig.angles[b])
		if _turned.has(b):
			var d := wrapf(now - float(_turned[b]), -180.0, 180.0)
			if absf(d) > most and not String(b).begins_with("hand_min"):
				now = float(_turned[b]) + signf(d) * most
				rig.angles[b] = now
		_turned[b] = now

## How far a robe, a prop or a foot's art may sink below the floor before the floor does anything (rig px; Cole,
## 2026-12-07: a little clipping reads better than robes and weapons being shoved about to avoid it)
const FLOOR_SLACK := 10.0
const HELD_SLACK := 30.0   # and what a hand holds, which passes through it in a frame or two (2026-12-30)

## Things that stand on or hang to the floor (the Bulwark's door, robes and skirts) are lifted when the pose would push
## them through it, measured on screen so the whole figure's lean counts.
func _floor(rig: BoneRig) -> void:
	var fl: Array = set_d.get("floor", [])
	if fl.is_empty() or (not act.is_empty() and act.clip.get("drops", false)):      # a fall that says itself how he lies: lifted by its hem the doctor's coat lay a yard above him (2027-01-01)
		return
	var B: Dictionary = rig.bones()
	var root := rig._root()
	var ground_y: float = rig.offset.y + (rig.ground() + FLOOR_SLACK) * rig.ds
	for b in fl:
		if not B.has(b) or _folds.has(b):
			continue
		var xf: Transform2D = root * rig.bone_xform(b, {})
		var low := -INF
		for c in _art_corners(rig, b):
			low = max(low, (xf * (c as Vector2)).y)
		var rest_low: float = _rest_low.get(b, -INF)
		var limit: float = max(ground_y, rig.offset.y + (rest_low + FLOOR_SLACK) * rig.ds)
		var excess := low - limit
		if excess > 0.0:
			var parent: Variant = B[b].parent
			var pb: Transform2D = root * (rig.bone_xform(String(parent), {}) if parent != null else Transform2D.IDENTITY)
			rig.shifts[b] = rig.shifts.get(b, Vector2.ZERO) + pb.affine_inverse().basis_xform(Vector2(0.0, -excess))   # (basis_xform_inv is wrong for a scaled figure: it lifted a door less than half as far as it had sunk)

## What one goes behind (a door, a tower shield) is held farther out while he walks, so his foot does not come out past it ("ahead": {"door": 30}, rig px).
var _ahead := 0.0
func _hold_ahead(rig: BoneRig, dt: float) -> void:
	var what: Dictionary = set_d.get("ahead", {})
	if what.is_empty():
		return
	var on := 1.0 if _running > 0.0 or not _shift.is_empty() else 0.0
	_ahead = lerpf(_ahead, on, 1.0 - exp(-dt * 11.0))
	if _ahead < 0.01:
		return
	for b in what:
		if rig.bones().has(b):
			var pb := rig._root() * rig.bone_xform(String(rig.bones()[b].parent), {})
			rig.shifts[b] = rig.shifts.get(b, Vector2.ZERO) + pb.affine_inverse().basis_xform(Vector2(float(what[b]) * _ahead * facing * rig.ds, 0.0))

## A staff he leans on stands where it was set down ("planted": {"staff": [x, y]}, its foot as drawn, rig px): it turns about
## its foot and slides through the hand that holds it as the body sinks, sways or falls. In the clips of "lift_in" (by
## default the blows, a shot and the rouse) it leaves the floor and comes back to it over a sixth of the clip.
const LIFT_IN := ["strike", "heavy", "sweep", "rouse", "shoot"]
## "topples" in a fall, {"staff": [from, to, degrees]}: he lets go of it and it goes over by itself about its foot, slow off the balance and fast at the end, and lies there (kept in his hand it went through the floor or through him).
func _plant_staffs(rig: BoneRig) -> void:
	var S: Dictionary = set_d.get("planted", {})
	if not act.is_empty() and act.clip.has("topples"):
		var ut: float = clampf(float(act.t) / float(act.clip.dur), 0.0, 1.0)
		var T: Dictionary = act.clip.topples
		for b in T:
			if not (S.has(b) and rig.bones().has(b)) or rig.bones()[b].parent == null:
				continue
			var k := clampf((ut - float(T[b][0])) / maxf(0.01, float(T[b][1]) - float(T[b][0])), 0.0, 1.0)
			var foot := Vector2(S[b][0], S[b][1])
			var piv := Vector2(rig.bones()[b].pivot[0], rig.bones()[b].pivot[1])
			var P := rig.bone_xform(String(rig.bones()[b].parent), {})
			var inv2 := rig._root().affine_inverse()
			var at2: Vector2 = inv2 * (rig.base_offset + foot * rig.ds)
			var carried := P.get_rotation() - inv2.get_rotation()
			var free_turn := deg_to_rad(float(T[b][2])) * pow(k, 2.6) - carried
			if k <= 0.0:      # still in his hand: it leans as his hand goes, its foot where it stood
				free_turn = (piv - foot).angle_to(P * piv - at2) - P.get_rotation()
				_let_lean = free_turn + carried
			else:
				free_turn = lerpf(_let_lean, deg_to_rad(float(T[b][2])), pow(k, 2.6)) - carried
			rig.angles[b] = rad_to_deg(wrapf(free_turn, -PI, PI))
			rig.shifts[b] = P.affine_inverse() * at2 - (foot - piv).rotated(free_turn) - piv
		return
	if S.is_empty() or (not act.is_empty() and act.clip.get("drops", false)):      # "drops": he lets go of it as he falls, and the clip says how it lies
		return
	var w := 1.0
	if not act.is_empty() and set_d.get("lift_in", LIFT_IN).has(act.name):
		var u: float = float(act.t) / float(act.clip.dur)
		w = 1.0 - smoothstep(0.0, 0.17, minf(u, 1.0 - u))
	elif reach_px > 0.0 and goes():      # it goes with him when he goes to strike
		w = 1.0 - smoothstep(0.0, 0.1, minf(float(act.t) / float(act.clip.dur), 1.0 - float(act.t) / float(act.clip.dur)))
	elif life != null and act.is_empty():      # a stance in which it is off the stones ("lifts")
		var st: Array = life.stance_clip(self)
		if String(st[0]) != "" and set_d.has(st[0]) and set_d[st[0]].get("lifts", false):
			w = 1.0 - smoothstep(0.0, 1.0, float(st[1]))
	if not _shift.is_empty():      # he changes his place: it is taken up off the stones, leans a little the way he goes, and is set down again where he stops (it glided along upright, like a skate)
		var q := clampf(float(_shift.t) / float(_shift.dur), 0.0, 1.0)
		var on := smoothstep(0.0, 0.22, q) * (1.0 - smoothstep(0.78, 1.0, q))
		w *= 1.0 - on
		for b in S:
			if rig.bones().has(b) and rig.bones()[b].parent != null:
				var up := rig.bone_xform(String(rig.bones()[b].parent), {})
				rig.angles[b] = float(rig.angles.get(b, 0.0)) + (-7.0 if _shift.home else 7.0) * on
				rig.shifts[b] = (rig.shifts.get(b, Vector2.ZERO) as Vector2) + up.affine_inverse().basis_xform(Vector2(0.0, -16.0 * on))
	if w <= 0.0:
		return
	var B: Dictionary = rig.bones()
	var inv := rig._root().affine_inverse()
	for b in S:
		if not B.has(b) or B[b].parent == null:
			continue
		var foot := Vector2(S[b][0], S[b][1])
		var piv := Vector2(B[b].pivot[0], B[b].pivot[1])
		var par := String(B[b].parent)
		var P := rig.bone_xform(par, {})
		var at: Vector2 = inv * (rig.base_offset + foot * rig.ds)
		var turn: float = (piv - foot).angle_to(P * piv - at) - rig.world_angle(par)
		var sh: Vector2 = P.affine_inverse() * at - (foot - piv).rotated(turn) - piv
		var a0 := float(rig.angles.get(b, 0.0))
		rig.angles[b] = a0 + wrapf(rad_to_deg(turn) - a0, -180.0, 180.0) * w
		rig.shifts[b] = (rig.shifts.get(b, Vector2.ZERO) as Vector2).lerp(sh, w)

## The set's "strands" (scripts/strand.gd): after everything else has found its place.
func _hang_strands(rig: BoneRig, dt: float) -> void:
	var S: Dictionary = set_d.get("strands", {})
	if S.is_empty():
		return
	for n in S:
		if not rig.strands.has(n):
			rig.strands[n] = Strand.new(n, S[n])
		(rig.strands[n] as Strand).step(rig, dt)


## The end of a cloth that lies on the stones stays on them when he bends ("lies" in the set: {"train": 30}, by how much it may slide along the cloth it hangs from, rig px): it is a whole piece of its own,
## long enough under the other to be drawn out of it (the train of the Doomsayer's veil went up like a tail, 2027-01-01). Not in a fall ("drops").
func _lie_still(rig: BoneRig) -> void:
	var S: Dictionary = set_d.get("lies", {})
	if S.is_empty() or (not act.is_empty() and act.clip.get("drops", false)):
		return
	var root := rig._root()
	for b in S:
		if not rig.bones().has(b) or rig.bones()[b].parent == null:
			continue
		var P := root * rig.bone_xform(String(rig.bones()[b].parent), {})
		var piv := Vector2(rig.bones()[b].pivot[0], rig.bones()[b].pivot[1])
		var gap: float = ((rig.base_offset.y + piv.y * rig.ds) - (P * piv).y) / rig.ds
		rig.shifts[b] = (rig.shifts.get(b, Vector2.ZERO) as Vector2) + P.affine_inverse().basis_xform(Vector2(0.0, clampf(gap, -float(S[b]), float(S[b])) * rig.ds))

## A chain or a trace made fast at both ends: the set's "tether" ({"chain": {"to": "tub", "end": [x, y]}}, the end as drawn,
## rig px) turns the bone so that its drawn end stays at that point of the other bone. Its length cannot change: draw it a
## little long, with the far end behind what it is made fast to (2026-12-23: the Tub Hurrier's chain hung in the air).
## {"to": "floor"}: the whole drawing keeps its place in the room (a block on the ground at the end of a dog's chain).
var _let_lean := 0.0      # how a staff leaned when he let go of it (_plant_staffs)
var _dragged := {}      # what he drags on a chain: how far from home it lies now (display px, toward the foe)
func _tether(rig: BoneRig) -> void:
	var T: Dictionary = set_d.get("tether", {})
	var B: Dictionary = rig.bones()
	for b in T:
		if B.has(b) and T[b].to == "ground":      # as "floor", and whatever he does, if he lies down himself: it stays upright on the ground and is dragged along behind him
			var inv := rig._root().affine_inverse()
			var on := Vector2(B[b].pivot[0], B[b].pivot[1])
			var of: Variant = B[b].parent
			var held: Transform2D = (rig.bone_xform(String(of), {}) if of != null else Transform2D.IDENTITY).affine_inverse()
			var gx: float = (0.0 if not act.is_empty() and act.clip.get("hold", false) else rig.offset.x - rig.base_offset.x)
			var heel := String(T[b].get("heel", ""))
			if heel != "" and B.has(heel):      # out it is dragged by its chain; home again his heel shoves it before him, a step at a time (it slid back by itself and his boot went through it, 2027-01-01)
				var hp := Vector2(B[heel].pivot[0], B[heel].pivot[1])
				var fx: float = (rig._root() * rig.bone_xform(heel, {}) * hp).x - rig.base_offset.x - hp.x * rig.ds
				var goal: float = gx * facing
				if gx * facing < float(_dragged.get(b, 0.0)) + 0.5 and gx * facing > 2.0:      # homeward: only as far as his heel has come, never ahead of it with his body
					goal = minf(float(_dragged.get(b, 0.0)), maxf(0.0, fx * facing))
				var was: float = _dragged.get(b, goal)
				_dragged[b] = move_toward(was, maxf(goal, 0.0) if gx * facing > 0.0 else goal, maxf(absf(goal - was) * 0.5, 240.0 * rig.ds * _dt))
				gx = float(_dragged[b]) * facing
			rig.shifts[b] = held * (inv * (Vector2(rig.base_offset.x + gx, rig.base_offset.y) + on * rig.ds)) - on
			rig.angles[b] = rad_to_deg(wrapf((held * inv).get_rotation(), -PI, PI))
			continue
		if B.has(b) and T[b].to == "floor":      # a block on the ground: chain and block lie still while the beast moves on them
			var root: Variant = B[b].parent
			var at := Vector2(B[b].pivot[0], B[b].pivot[1])
			rig.angles[b] = -rig.world_angle(root) if root != null else 0.0
			var low := at - Vector2(0.0, (rig.offset.y - rig.base_offset.y) / maxf(rig.ds, 0.001))
			rig.shifts[b] = (rig.bone_xform(String(root), {}).affine_inverse() * low if root != null else low) - at
			rig.angles[b] = rad_to_deg(float(rig.angles[b]))
			continue
		if B.has(b) and String(T[b].to) == "root":      # it hangs from something that never moves (a hook on the mast): its top stays there, it turns with the hand and slides through it. "loose" in a clip, [from, to]: torn off for that while
			var hook := Vector2(T[b].end[0], T[b].end[1])
			var hand := Vector2(B[b].pivot[0], B[b].pivot[1])
			var up: Variant = B[b].parent
			var back: Transform2D = (rig.bone_xform(String(up), {}) if up != null else Transform2D.IDENTITY).affine_inverse()
			var goal: Vector2 = back * hook
			var fast: float = 1.0
			if not act.is_empty() and act.clip.has("loose"):
				var u: float = float(act.t) / float(act.clip.dur)
				fast = 1.0 - smoothstep(float(act.clip.loose[0]), float(act.clip.loose[0]) + 0.05, u) * (1.0 - smoothstep(float(act.clip.loose[1]) - 0.08, float(act.clip.loose[1]), u))
			var turned: float = (hook - hand).angle_to(goal - hand)
			rig.angles[b] = rad_to_deg(lerp_angle(deg_to_rad(float(rig.angles.get(b, 0.0))), turned, fast))
			rig.shifts[b] = (rig.shifts.get(b, Vector2.ZERO) as Vector2).lerp(goal - hand - (goal - hand).normalized() * (hook - hand).length(), fast)
			continue
		if B.has(b) and String(T[b].to) == "heap":      # it hangs from its own bone and comes up out of a heap that lies on the floor: it turns so that it always passes that point, and what is not yet pulled out lies under the floor ("burrows")
			var at_ := Vector2(B[b].pivot[0], B[b].pivot[1])
			var of_: Variant = B[b].parent
			var in_: Transform2D = (rig.bone_xform(String(of_), {}) if of_ != null else Transform2D.IDENTITY).affine_inverse()
			var heap := Vector2(T[b].end[0], T[b].end[1])
			rig.angles[b] = rad_to_deg((heap - at_).angle_to(in_ * (heap - Vector2((rig.offset.x - rig.base_offset.x) / maxf(rig.ds, 0.001), 0.0)) - at_ - (rig.shifts.get(b, Vector2.ZERO) as Vector2)))
			continue
		if not (B.has(b) and B.has(T[b].to)):
			continue
		var e := Vector2(T[b].end[0], T[b].end[1])
		var piv := Vector2(B[b].pivot[0], B[b].pivot[1])
		var par: Variant = B[b].parent
		var inv: Transform2D = (rig.bone_xform(String(par), {}) if par != null else Transform2D.IDENTITY).affine_inverse()
		var want: Vector2 = inv * (rig.bone_xform(String(T[b].to), {}) * e)
		var sh: Vector2 = rig.shifts.get(b, Vector2.ZERO)
		rig.angles[b] = rad_to_deg((e - piv).angle_to(want - piv - sh))
		if T[b].get("slack", false) and not act.is_empty() and act.clip.get("drops", false):      # he lies nearer to it than it is long: it is not a rod, it comes down along the floor behind him (the Thornguard's chain stood up in the air over his boots)
			var flat: Vector2 = (inv * rig._root().affine_inverse()).basis_xform(Vector2(facing, 0.10))
			var lw := smoothstep(0.50, 0.70, float(act.t) / float(act.clip.dur))
			rig.angles[b] = rad_to_deg(lerp_angle(deg_to_rad(float(rig.angles[b])), (e - piv).angle_to(flat), lw))

## A beast going down ("drop" in a key, 0 to 1): the bone its legs hang from sinks until the lowest of the body lies on the
## floor. Legs of two bones and a foot fold because their paws are planted; a leg drawn in one piece (a spider's) turns out
## about its root so that its tip stays on the floor.
var _belly := 0.0
var _drop_top := "?"
var _one_leg := {}   # one-piece leg -> its tip as drawn (rig px)
func _drop_root(rig: BoneRig) -> String:
	if _drop_top != "?":
		return _drop_top
	_drop_top = ""
	var B: Dictionary = rig.bones()
	var chained := {}
	for l in legs:
		chained[l[0]] = true
	for b in B:
		if not String(b).begins_with("leg") and not String(b).begins_with("thigh") or B[b].parent == null or String(B[b].parent).begins_with("leg"):
			continue
		var cur := String(B[b].parent)
		while B[cur].parent != null and _matches(String(B[cur].parent), TRUNK):
			cur = String(B[cur].parent)
		_drop_top = cur
		if not chained.has(b) and not (set_d.get("stiff_legs", []) as Array).has(b):      # (forelegs that hang before the breast: they are where the clip puts them)
			_one_leg[b] = _far_point(rig, String(b))
	_belly = _belly_gap(rig)
	return _drop_top

## How far a beast's trunk hangs above the floor as drawn (rig px), or what its set says ("belly").
const TRUNK := ["spine", "body", "barrel", "pelvis", "torso", "shell", "haunch", "chest", "withers", "hips", "thorax"]
func _belly_gap(rig: BoneRig) -> float:
	if set_d.has("belly"):
		return float(set_d.belly)
	var low := -INF
	var spined := false   # a skirt or a saddle cloth on the hips is not the belly
	for b in rig.bones():
		spined = spined or String(b).begins_with("spine")
	for b in rig.bones():
		if _matches(String(b), ["spine"] if spined else TRUNK):
			for c in _art_corners(rig, String(b)):
				low = maxf(low, (c as Vector2).y)
	return clampf(rig.ground() - 6.0 - low, 0.0, 400.0) if low > -INF else 0.0

func _splay_legs(rig: BoneRig) -> void:
	var B: Dictionary = rig.bones()
	for b in _one_leg:
		var tip: Vector2 = _one_leg[b]
		var piv := Vector2(B[b].pivot[0], B[b].pivot[1])
		var par := rig.bone_xform(String(B[b].parent), {})
		var at: Vector2 = par * (piv + (rig.shifts.get(b, Vector2.ZERO) as Vector2))
		var v := tip - piv
		var own := deg_to_rad(float(rig.angles.get(b, 0.0)))
		var now := v.rotated(own + par.get_rotation())
		if at.y + now.y <= tip.y + 2.0:
			continue
		var y: float = clampf(tip.y - at.y, -v.length(), v.length())
		var want := Vector2(signf(v.x if v.x != 0.0 else 1.0) * sqrt(maxf(0.0, v.length_squared() - y * y)), y)
		rig.angles[b] = rad_to_deg(own + now.angle_to(want))

## A dead weight hauled along the floor at the end of a haft or a rope ("hauls": {"hook": "corpse"}): the load stays down on the
## floor where it was drawn, whatever the arm does, and the haft reaches from the fist to it, the fist turning with it. When
## the hand goes higher than the haft is long the load's near end comes up and its far end still trails.
func _drag(rig: BoneRig) -> void:
	var D: Dictionary = set_d.get("hauls", {})
	var B: Dictionary = rig.bones()
	for h in D:
		var ld := String(D[h])
		if not (B.has(h) and B.has(ld)):
			continue
		var hp := Vector2(B[h].pivot[0], B[h].pivot[1])
		var lp := Vector2(B[ld].pivot[0], B[ld].pivot[1])
		var root := rig._root()
		var hand: Vector2 = root * (rig.bone_xform(h, {}) * hp)
		var len := hp.distance_to(lp) * rig.ds
		var down: float = rig.base_offset.y + lp.y * rig.ds - hand.y
		var lifted := maxf(0.0, down * -1.0 - len) if down < 0.0 else maxf(0.0, down - len)
		down = clampf(down, -len, len)
		var want := Vector2(signf(lp.x - hp.x) * sqrt(maxf(0.0, len * len - down * down)), down)
		var turn := (lp - hp).angle_to(want)
		var fist := String(B[h].parent)
		var up: Variant = B[fist].parent
		var carried := deg_to_rad(rig.lean) + (rig.world_angle(String(up)) if up != null else 0.0)
		rig.angles[fist] = rad_to_deg(wrapf(turn - carried, -PI, PI))
		rig.angles[h] = 0.0
		var far := _far_of(rig, ld)
		var tilt := asin(clampf(lifted / maxf(1.0, far.distance_to(lp) * rig.ds), 0.0, 1.0)) * signf(far.x - lp.x)
		rig.angles[ld] = rad_to_deg(wrapf(tilt - turn, -PI, PI))

## The far end of a bone's art and of everything it carries (rig px, at rest).
func _far_of(rig: BoneRig, b: String) -> Vector2:
	var B: Dictionary = rig.bones()
	var piv := Vector2(B[b].pivot[0], B[b].pivot[1])
	var best := piv
	for k in B:
		var cur: Variant = k
		while cur != null and cur != b:
			cur = B[cur].parent
		if cur == null:
			continue
		for c in _art_corners(rig, String(k)):
			if (c as Vector2).distance_to(piv) > best.distance_to(piv):
				best = c
	return best

## Hanging and heavy things keep their own angle when what carries them turns: an hourglass on its chain, a sleeve,
## a door-sized shield. The set's "level" map gives how much of the carrier's turn each one cancels (1 = all); a
## clip can still turn the bone on purpose (the hourglass flipped over).
## Hands that are on something (2026-12-31, for the Abbey: a man who leans over his desk with his hand on the page must not take the hand along). A set says where each lies:
## "hands": {"n": "room", "f": "torso"}: on what stands in the room, or on a bone that carries it (a book held to the chest). The body then moves as it likes and the arm goes
## after it; a clip moves the hand itself with "h" and turns it with its own bone. For arms drawn in other pieces: {"on": "room", "elbow": [x, y]} where the forearm's bone does
## not begin at the elbow, {"on": "room", "one": "arm_n"} for a whole arm in one picture, which turns about the wrist after the shoulder it comes from, {"swing": true} for one folded so short that only the shoulder can follow the hand.
func _put_hands(rig: BoneRig, pose: Dictionary) -> void:
	var H: Dictionary = set_d.get("hands", {})
	if H.is_empty():
		return
	var B: Dictionary = rig.bones()
	for s in H:
		var how: Dictionary = H[s] if H[s] is Dictionary else {"on": H[s]}
		var up := "upperarm_" + String(s)
		var lo := "forearm_" + String(s)
		var ha := "hand_" + String(s)
		if not (B.has(up) and B.has(ha)):
			continue
		var on := String(how.on)
		var piv := func(b: String) -> Vector2: return Vector2(B[b].pivot[0], B[b].pivot[1])
		var a0: Vector2 = piv.call(ha)
		var want: Vector2 = a0 + (pose.h.get(s, Vector2.ZERO) as Vector2)
		var turn := deg_to_rad(float(pose.b.get(ha, 0.0)))
		if on != "room":
			want = rig.bone_xform(on, {}) * want
			turn += rig.world_angle(on)
		var h0: Vector2 = piv.call(up)
		var h: Vector2 = rig.pivot_now(up, {})
		if how.get("swing", false):
			rig.angles[up] = rad_to_deg(wrapf((a0 - h0).angle_to(want - h) - rig.world_angle(String(B[up].parent)), -PI, PI))
			continue
		if how.has("one"):
			var one := String(how.one)
			var by := (h0 - a0).angle_to(h - want)
			rig.angles[one] = rad_to_deg(by)
			rig.shifts[one] = want - (piv.call(one) as Vector2) - (a0 - (piv.call(one) as Vector2)).rotated(by)
			if B[ha].parent == one:
				rig.angles[ha] = rad_to_deg(turn - by)
			elif B[ha].parent != null and String(B[ha].parent) == on:      # the hand goes with the thing by itself (the Sweeper's upper hand on his broom)
				pass
			else:
				rig.angles[ha] = rad_to_deg(turn)
				rig.shifts[ha] = want - a0
			continue
		if not B.has(lo):
			continue
		var k0: Vector2 = Vector2(how.elbow[0], how.elbow[1]) if how.has("elbow") else piv.call(lo)
		var l1 := h0.distance_to(k0)
		var l2 := k0.distance_to(a0)
		var way_ := want - h
		var d := clampf(way_.length(), absf(l1 - l2) + 0.01, l1 + l2 - 0.01)
		var dir := way_.normalized()
		var bend := signf((k0 - h0).cross(a0 - k0))
		var mid := h + dir.rotated(-(bend if bend != 0.0 else 1.0) * acos(clampf((l1 * l1 + d * d - l2 * l2) / (2.0 * l1 * d), -1.0, 1.0))) * l1
		var tip := h + dir * d
		var up_w := (k0 - h0).angle_to(mid - h)
		var lo_w := (a0 - k0).angle_to(tip - mid)
		rig.angles[up] = rad_to_deg(wrapf(up_w - rig.world_angle(String(B[up].parent)), -PI, PI))
		if B[lo].parent == up:
			rig.angles[lo] = rad_to_deg(wrapf(lo_w - up_w, -PI, PI))
		else:
			rig.angles[lo] = rad_to_deg(lo_w)
			rig.shifts[lo] = mid - (piv.call(lo) as Vector2) - (k0 - (piv.call(lo) as Vector2)).rotated(lo_w)
		if B[ha].parent == on:      # the hand is drawn on the thing it holds and goes with it (the sweeper's upper hand, on his broom)
			continue
		if B[ha].parent == lo:
			rig.angles[ha] = rad_to_deg(wrapf(turn - lo_w, -PI, PI))
		else:
			rig.angles[ha] = rad_to_deg(turn)
			rig.shifts[ha] = tip - a0

func _level(rig: BoneRig, pose: Dictionary) -> void:
	for b in rig.rest:
		pose.b[b] = float(pose.b.get(b, 0.0)) + float(rig.rest[b])
	var lv: Dictionary = set_d.get("level", {})
	for b in lv:
		if rig.bones().has(b):
			pose.b[b] = float(pose.b.get(b, 0.0)) - _carried(rig, pose, b) * float(lv[b])
	for b in rig.upright:
		var by := _carried(rig, pose, b)
		var most := float(rig.upright[b])
		pose.b[b] = clampf(float(pose.b.get(b, 0.0)) + by, -most, most) - by

func _carried(rig: BoneRig, pose: Dictionary, b: String) -> float:
	var B: Dictionary = rig.bones()
	var carried: float = pose.lean
	var cur: Variant = B[b].parent
	while cur != null and B.has(cur):
		carried += float(pose.b.get(cur, 0.0))
		cur = B[cur].parent
	return carried

# ------------------------------------------------------------------ legs, crews and swarms (2026-12-04)
## Which legs this rig plants: the two named legs of a man; every leg chain of three or more bones of a beast (its
## first two bones bend so the third's joint stays on its spot); the named legs of each figure of a crew.
## A crew is a rig drawn as several figures with prefixed bones ("m1_torso", "m2_torso"...): each figure plays the
## clip a beat after the one before, through groups bound to its own arms.
func _resolve_legs_and_crew(rig: BoneRig) -> void:
	var B: Dictionary = rig.bones()
	for leg in LEGS:
		# a leg that cannot bend (swollen, splinted: "stiff_legs": ["thigh_f"]) rides with the body and is not planted
		if B.has(leg[0]) and B.has(leg[1]) and not set_d.get("stiff_legs", []).has(leg[0]):
			legs.append(leg)
	var kids := {}
	for b in B:
		if B[b].parent != null:
			if not kids.has(B[b].parent):
				kids[B[b].parent] = []
			kids[B[b].parent].append(b)
	for b in B:
		var nm := String(b)
		var par: Variant = B[b].parent
		if not nm.begins_with("leg") or par == null or String(par).begins_with("leg") or nm.begins_with("leg_n") and B.has("thigh_n") or set_d.get("stiff_legs", []).has(nm):      # (forelegs that hang before the breast of a beast on its hind legs do not walk: the Familiar)
			continue
		var chain := [nm]
		var cur := nm
		while kids.has(cur) and chain.size() < 4:
			var nxt := ""
			for k in kids[cur]:
				if String(k).begins_with("leg") or String(k).contains("foot") or String(k).contains("paw"):
					nxt = k
			if nxt == "":
				break
			chain.append(nxt)
			cur = nxt
		if chain.size() >= 3:
			legs.append([chain[0], chain[1], chain[2]])
	# crews
	var prefixes := {}
	for b in B:
		var nm := String(b)
		for part in ["torso", "head", "upperarm_n", "upperarm_f", "pelvis"]:
			if nm.ends_with("_" + part) and nm.length() > part.length() + 1:
				prefixes[nm.substr(0, nm.length() - part.length())] = true
	var pl := prefixes.keys()
	pl.sort()
	if pl.size() >= 2:
		var i := 0
		for pfx in pl:
			var g := {}
			for side in ["n", "f"]:
				var chain2 := []
				for j in 3:
					var nm2: String = pfx + ["upperarm_", "forearm_", "hand_"][j] + side
					if B.has(nm2):
						chain2.append([nm2, [1.0, 0.45, 0.2][j] * _sign(rig, nm2, kids)])
				g["reach" if side == "n" else "oreach"] = chain2
			g["head"] = [[pfx + "head", _sign(rig, pfx + "head", kids)]] if B.has(pfx + "head") else []
			g["_spread"] = []
			crew.append({"p": pfx, "lag": 0.035 * i, "groups": g})
			for leg in LEGS:
				if B.has(pfx + leg[0]) and B.has(pfx + leg[1]) and B.has(pfx + leg[2]):
					legs.append([pfx + leg[0], pfx + leg[1], pfx + leg[2]])
			i += 1
	if not crew.is_empty():
		groups["reach"] = []    # each figure strikes with its own arm, in turn
		groups["oreach"] = []
	# swarms and clusters: the root's direct children move out from its centre on "spread"
	var sp := []
	for b in B:
		var par2: Variant = B[b].parent
		if par2 != null and B[par2].parent == null:
			var d := Vector2(B[b].pivot[0], B[b].pivot[1]) - Vector2(B[par2].pivot[0], B[par2].pivot[1])
			if d.length() > 8.0:
				sp.append([b, d.normalized()])
	# a figure made of several loose pieces (the Shattered God) spreads them from their common centre
	var roots := []
	for b in B:
		if B[b].parent == null:
			roots.append(b)
	if roots.size() > 2:
		var c0 := Vector2.ZERO
		for b in roots:
			c0 += Vector2(B[b].pivot[0], B[b].pivot[1])
		c0 /= roots.size()
		for b in roots:
			var d2 := Vector2(B[b].pivot[0], B[b].pivot[1]) - c0
			if d2.length() > 8.0:
				sp.append([b, d2.normalized()])
	groups["_spread"] = sp

# ------------------------------------------------------------------ joint and floor limits (2026-12-04)
const ELBOWS := [["upperarm_n", "forearm_n", "hand_n"], ["upperarm_f", "forearm_f", "hand_f"]]
var _rest_bend := {}
var _bend_was := {}   # forearm -> the bend last frame (radians, the right way positive)

## An elbow never bends backwards past straight nor folds through its own upper arm: whatever the clip and the
## group channels add up to, the forearm is held to the range a real elbow has.
func _limit_elbows(rig: BoneRig) -> void:
	var B: Dictionary = rig.bones()
	for ch in ELBOWS:
		if not (B.has(ch[0]) and B.has(ch[1]) and B.has(ch[2])):
			continue
		if (set_d.get("free_elbows", []) as Array).has(ch[1]):      # drawn with the arm thrown up behind him: brought down in front the same elbow shows its other side
			continue
		if not _rest_bend.has(ch[1]):
			var a0 := Vector2(B[ch[0]].pivot[0], B[ch[0]].pivot[1])
			var b0 := Vector2(B[ch[1]].pivot[0], B[ch[1]].pivot[1])
			var c0 := Vector2(B[ch[2]].pivot[0], B[ch[2]].pivot[1])
			_rest_bend[ch[1]] = (b0 - a0).angle_to(c0 - b0)
		var r0: float = _rest_bend[ch[1]]
		if abs(r0) < 0.07:
			continue   # an arm drawn straight has no known bend side
		var cache := {}
		var a := rig.pivot_now(ch[0], cache)
		var b := rig.pivot_now(ch[1], cache)
		var c := rig.pivot_now(ch[2], cache)
		var bend := (b - a).angle_to(c - b)
		var sgn := signf(r0)
		var lo := deg_to_rad(4.0)          # nearly straight
		var hi := deg_to_rad(165.0)        # fully folded
		var mag := bend * sgn               # positive while bending the right way
		# a fold past 180 degrees reads as one of nearly 180 the other way: the arm sprang from folded shut to straight in one
		# frame (2026-12-30). The bend is followed from the frame before, so it stays at the limit it came to.
		if _bend_was.has(ch[1]):
			mag = float(_bend_was[ch[1]]) + wrapf(mag - float(_bend_was[ch[1]]), -PI, PI)
			if mag > TAU - 0.4 or mag < -PI:   # right round: it is the same arm again
				mag = wrapf(mag, -PI, PI)
		_bend_was[ch[1]] = mag
		var fix := 0.0
		if mag < lo:
			fix = (lo - mag) * sgn
		elif mag > hi:
			fix = (hi - mag) * sgn
		if fix != 0.0:
			rig.angles[ch[1]] = float(rig.angles.get(ch[1], 0.0)) + rad_to_deg(fix)
			if set_d.get("level_hand", false):      # he carries what must not be spilt: the hand stays as the clip has it (the Vessel)
				rig.angles[ch[2]] = float(rig.angles.get(ch[2], 0.0)) - rad_to_deg(fix)
			for lb in set_d.get("level", {}):      # nor does what keeps its own angle turn with the elbow: the Doomsayer's staff tipped over by 45 degrees and back as she fell (2027-01-01)
				if rig.bones().has(lb) and _under(B, String(lb), ch[1]):
					rig.angles[lb] = float(rig.angles.get(lb, 0.0)) - rad_to_deg(fix) * float(set_d.level[lb])

static func _under(B: Dictionary, b: String, top: String) -> bool:
	var cur: Variant = B[b].parent
	while cur != null and B.has(cur):
		if cur == top:
			return true
		cur = B[cur].parent
	return false

## What holds a body together (feet that stay put, a second hand on a haft, elbows that bend one way) turns joints away from the
## pose the clip asked for, and what it asks for can jump: a grip swung past the shoulder it hangs from has its elbow on the other
## side a frame later (2026-12-30). Joints have weight: a jump in that correction is taken up and let out over a few frames. A
## correction that jumps out and back is hardly seen at all.
var _corr := {}   # bone -> [the correction last frame, what is still to be let out]
const JOINT_SPEED := 540.0   # degrees a second a correction may change by itself
const TIED_SPEED := 840.0    # and a joint that only follows something else (a planted leg, the second hand on a haft), whatever its clip says
var _tied := {}
func _settle_joints(rig: BoneRig, keyed: Dictionary) -> void:
	if _dt <= 0.0:
		return
	if _tied.is_empty():
		_tied["-"] = true
		for leg in legs:
			for b in leg:
				_tied[b] = true
		for g in grips:
			for b in ["upperarm_", "forearm_", "hand_"]:
				_tied[b + String(g.side)] = true     # (and _hold_grips has the last word on them)
	var free: bool = not act.is_empty() and (act.clip.get("free", false) or act.clip.has("let_go"))
	var seen := {}
	for b in rig.angles:
		var tied: bool = _tied.has(b) and not free
		var most: float = (TIED_SPEED if tied else JOINT_SPEED) * _dt
		if tied and not act.is_empty() and String(b).begins_with("leg_"):
			most = FASTEST * _dt      # a paw that lands folds with the landing: late by two frames it went through the floor
		var key0 := 0.0 if tied else float(keyed.get(b, 0.0))
		var c := float(rig.angles[b]) - key0
		if c == 0.0 and not _corr.has(b):
			continue
		seen[b] = true
		var st: Array = _corr.get(b, [c, 0.0, tied])
		if bool(st[2]) != tied:   # it is measured another way from now on: only what is still to be let out goes on
			st = [c, st[1], tied]
		c = float(st[0]) + wrapf(c - float(st[0]), -180.0, 180.0)
		var jump := c - float(st[0])
		var lag := float(st[1])
		if absf(jump) > most:
			lag -= jump - signf(jump) * most
		lag = clampf(lag, -90.0, 90.0) * exp(-_dt / 0.045)
		_corr[b] = [c, lag, tied]
		rig.angles[b] = key0 + c + lag
	for b in _corr.keys():
		if not seen.has(b):
			_corr.erase(b)

## A long held thing (a staff, a pole, a spade) that a swing would drive through the floor is turned back up to
## rest on it, still in the hand.
var _knee := 0.0      # how much less deep he crouches than the clip asks (rig px), because his knee was at the floor
var _sunk := 0.0
var _stands := false
## What goes into the ground has the ground in front of it: of the parts in the set's "burrows" nothing is drawn below the floor (a worm laid over the floor, 2026-12-31);
## "burrow_at": how far under the floor line (less than nothing: over it, where a heap in front ends higher: a grub's belly showed along the lower edge of its bones).
## "folds" in a clip, {bone: 1, ...}: he goes down inside his clothes (2027-01-01: whoever wears a robe bowed and stayed standing when he died). While it plays those parts are neither lifted
## off the floor nor drawn below it, and the hips sink as far as the clip says.
var _folds: Dictionary = {}
var _unfolds: Array = []
func _burrow(rig: BoneRig) -> void:
	rig.floor_stays = bool(set_d.get("stays", false))
	for b in _unfolds:
		rig.sunk.erase(b)
	_unfolds = _folds.keys()
	for b in set_d.get("burrows", []) + _unfolds:
		if not rig.bones().has(b):
			continue
		var back: Transform2D = (rig._root() * rig.bone_xform(String(b), {})).affine_inverse()
		rig.sunk[b] = [back * Vector2(0.0, rig.base_offset.y + (rig.ground() + float(set_d.get("burrow_at", 6.0))) * rig.ds), back.basis_xform(Vector2.DOWN).normalized()]

## What is written in the air ("writes": the bone it is on; the Fatebinder, 2027-01-01): letter by letter out of the pen, it hangs a while, and goes the way it came, the first letter first. As she falls it goes at once.
var _inked := 0.0
var _gone := 0.0      # how far it was wiped away in haste
func _ink(rig: BoneRig) -> void:
	var b := String(set_d.get("writes", ""))
	if b == "" or not rig.bones().has(b):
		return
	# it goes with his waiting: written as his hand goes along, looked at, wiped away. Whatever else he begins, it is gone at once, and it is not there again until he writes it again
	var busy: bool = not act.is_empty() or not hit.is_empty() or (life != null and (not life.act.is_empty() or float(life.stance_clip(self)[1]) > 0.1))
	var turn := 8.6
	if set_d.has("idle"):
		turn = float(set_d.idle.dur)
	var now := fposmod(t_idle + phase, turn)
	if now < _inked:
		_gone = 0.0
	_inked = now
	if busy or _gone > 0.0:
		_gone = minf(1.0, _gone + _dt / 0.25)
	var c := _art_corners(rig, b)
	if c.size() < 4:
		return
	var x0: float = (c[0] as Vector2).x - 2.0
	var x1: float = (c[3] as Vector2).x + 2.0
	var at := Vector2(lerpf(x0, x1, clampf(_inked / 1.7, 0.0, 1.0)), 0.0)
	if _inked < 4.0 and rig.bones().has("quill"):      # never farther than the nib has come (it ran on by itself while her hand stood at the first letter); the last of it is the tail of the letter
		var nib: float = (rig.bone_xform("quill", {}) * Vector2(rig.bones().quill.pivot[0], rig.bones().quill.pivot[1])).x + 16.0
		at.x = minf(at.x, nib + maxf(0.0, _inked - 1.5) * 45.0)
	var way := Vector2.RIGHT
	var off := maxf(clampf((_inked - 5.2) / 1.3, 0.0, 1.0), _gone)
	if off > 0.0:
		at.x = lerpf(x0, x1, off)
		way = Vector2.LEFT
	rig.sunk[b] = [at, way]

func _floor_props(rig: BoneRig) -> void:
	# (round two, 2026-12-04) measured on the opaque art, not one far point: any part a pose pushes below the floor
	# (a ladder's foot, a jaw, a coil's segment) turns about its own joint until it rests on the floor; what still
	# sinks after that (a crouch driving the shins down) lifts the whole figure. Deaths are left to fall.
	var B: Dictionary = rig.bones()
	var ground_y: float = rig.offset.y + (rig.ground() + FLOOR_SLACK) * rig.ds
	for b in _long_props:
		var rest_low: float = float(_prop_rest_low.get(b, -INF))
		if b == "head":
			rest_low = maxf(rest_low, float(_prop_rest_low.get("jaw", -INF)))
		# (Cole, 2026-12-30: "they would flick around [...] be more lenient with ground clipping") What a hand holds may cut well
		# into the floor on its way past; what is a body's own (a coil, a neck, a head) a little.
		var slack := HELD_SLACK if _held(rig, String(b)) else FLOOR_SLACK
		var lim: float = max(rig.offset.y + (rig.ground() + slack) * rig.ds, rig.offset.y + (rest_low + slack) * rig.ds)
		if dyn.has(b):
			lim = maxf(lim, ground_y + FLOOR_SLACK * rig.ds)   # a stone on its rope comes to rest a little nearer us before it is swung aside
		if not set_d.get("floor_rotate", true):
			continue
		var a0: float = float(rig.angles.get(b, 0.0))
		var st: Dictionary = _prop_fix.get(b, {})
		if st.is_empty():
			st = {"v": 0.0, "w": 0.0, "to": 0.0, "hold": 0.0}
			_prop_fix[b] = st
		var need := _floor_need(rig, String(b), a0, lim, float(st.v))
		if act.has("strike") and String(act.strike[0]) == String(b) and reach_px > 0.0:
			need = 0.0      # it is on its way to a body (meet): the floor does not turn it aside
			st.hold = 0.0
			st.to = 0.0
		# the turn asked for only grows while the thing is at the floor, is held a moment after, and then goes slowly: a prop that
		# touched, was thrown clear, fell back and touched again is what flicked
		if need != 0.0 and (signf(need) == signf(float(st.to)) or absf(float(st.to)) < 2.0):
			st.to = need if absf(need) > absf(float(st.to)) else lerpf(float(st.to), need, 1.0 - exp(-_dt / 0.12))
			st.hold = 0.16
		elif float(st.hold) > 0.0:
			st.hold = float(st.hold) - _dt
		else:
			st.to = move_toward(float(st.to), 0.0, 220.0 * _dt)
		# a weighted follow (critically damped): it cannot jump and cannot overshoot
		var om := 26.0
		var n := maxi(1, ceili(_dt * om / 0.5))
		for i in n:
			var h := _dt / n
			st.w = float(st.w) + (om * om * (float(st.to) - float(st.v)) - 2.0 * om * float(st.w)) * h
			st.v = float(st.v) + float(st.w) * h
		rig.angles[b] = a0 + float(st.v)
	# only parts drawn standing on the floor (feet, a beast's legs, a base) lift the figure, and the lift eases in
	# and out so it never pops; a raised part reaching the floor (a weapon's tip, a falling sailor) lifts nothing
	var worst := 0.0
	var kneed := 0.0
	if String(act.get("name", "")) == "death" and act.get("clip", {}).get("off_floor", false):
		# what hovers falls to the floor and no further
		for b in _prop_rest_low:
			worst = max(worst, _low_of(rig, b) - rig.base_offset.y - (rig.ground() + 4.0) * rig.ds)
		_lift = worst
	elif String(act.get("name", "")) != "death" and set_d.get("floor_lift", true):
		for b in _prop_rest_low:
			if rig.ground() - float(_prop_rest_low[b]) > 14.0:
				continue
			# a thing held in the hand that happens to be drawn down at the floor (the Pearl Diver's knife and its hand,
			# Cole 2026-12-07) is turned back up by the floor (_long_props), never lifts the figure off it
			if _held(rig, String(b)):
				continue
			# nor what trails on it by a strap (the destrier's reins had all four of its hooves a foot off the floor whenever it put its head down, 2026-12-31)
			var trails: Variant = set_d.get("dyn", {}).get(b, {})
			if trails is Dictionary and trails.get("free", false) or trails is String and String(trails) in ["hang", "chain", "plumb"] or set_d.get("tether", {}).has(b):
				continue
			var lim2: float = max(ground_y, rig.offset.y + (float(_prop_rest_low[b]) + FLOOR_SLACK) * rig.ds)
			if _sunk > 0.5 and _stands and _matches(String(b), ["shin", "thigh"]):      # a knee that reaches the floor ends the crouch; it does not lift him off both feet (fourteen foes hung in the air, 2026-12-31)
				kneed = maxf(kneed, _low_of(rig, b) - lim2)
				continue
			worst = max(worst, _low_of(rig, b) - lim2)
		if _sunk > 0.5 and _stands:      # and the knees of those whose ankles are drawn high, which the list above leaves out: a third of them knelt through the floor as they ran (2026-12-31)
			for l in legs:
				for i in 2:
					if rig.bones().has(l[i]):
						kneed = maxf(kneed, _low_of(rig, String(l[i])) - ground_y)
		if kneed > 0.0:
			_knee += minf(kneed / rig.ds, 14.0)
	var up := maxf(0.0, worst)
	if not act.is_empty() and not legs.is_empty() and not rig.bones().has("pelvis") and String(act.get("name", "")) != "death":
		up = minf(up, 6.0 * rig.ds)      # a beast lands on its paws: lifted for the two frames they take to fold, it hopped after every spring
	if up >= _lift_to:
		_lift_to = up
		_lift_hold = 0.12
	elif _lift_hold > 0.0:
		_lift_hold -= _dt
	else:
		_lift_to = lerpf(_lift_to, up, 1.0 - exp(-_dt / 0.09))
	_lift = lerpf(_lift, _lift_to, 1.0 - exp(-_dt / 0.045))
	if _lift > 0.01:
		rig.offset.y -= _lift

## The turn (degrees, signed) that brings a part up off the floor, 0 when it is clear: to the side it is already turned to, else to
## the nearer side.
func _floor_need(rig: BoneRig, b: String, a0: float, lim: float, was: float) -> float:
	var B: Dictionary = rig.bones()
	rig.angles[b] = a0
	var low := _low_with_jaw(rig, b)
	if low <= lim + 0.5:
		return 0.0
	var piv: Vector2 = rig._root() * rig.bone_xform(b, {}) * Vector2(B[b].pivot[0], B[b].pivot[1])
	if piv.y >= lim - 14.0 * rig.ds:
		# the hand itself is down at the floor: what it holds is laid flat beside it; an arm is left as it fell
		if piv.y >= lim - 2.0 and _matches(b, ["hand", "arm", "torso", "head", "neck", "jaw"]):
			return 0.0
		lim = maxf(lim, piv.y + 14.0 * rig.ds)
	var first := signf(was)
	if absf(was) <= 2.0:
		rig.angles[b] = a0 + 4.0
		var up := _low_with_jaw(rig, b)
		rig.angles[b] = a0 - 4.0
		first = 1.0 if up < _low_with_jaw(rig, b) else -1.0
	var best := low
	var best_t := 0.0
	for d in ([first, -first] if absf(was) <= 2.0 else [first]):
		for k in range(1, 23):
			rig.angles[b] = a0 + d * 6.0 * k
			var at := _low_with_jaw(rig, b)
			if at < best - 0.5:
				best = at
				best_t = d * 6.0 * k
			if at <= lim:
				var lo_t := 6.0 * k - 6.0
				var hi_t := 6.0 * k
				for it in 5:
					var mid := (lo_t + hi_t) * 0.5
					rig.angles[b] = a0 + d * mid
					if _low_with_jaw(rig, b) > lim:
						lo_t = mid
					else:
						hi_t = mid
				rig.angles[b] = a0
				return d * hi_t
	rig.angles[b] = a0
	return best_t

## Whether a bone is an arm or hangs from one (a hand, what it holds): an upperarm, forearm or hand on its chain.
var _held_cache := {}
func _held(rig: BoneRig, b: String) -> bool:
	if _held_cache.has(b):
		return _held_cache[b]
	var B: Dictionary = rig.bones()
	var cur: Variant = b
	var h := false
	while cur != null and B.has(cur):
		if _matches(String(cur), ["upperarm", "forearm", "hand", "arm_"]):
			h = true
			break
		cur = B[cur].parent
	_held_cache[b] = h
	return h

## The same for a part laid on the floor: a head comes to rest on its lower jaw.
func _low_with_jaw(rig: BoneRig, b: String) -> float:
	var low := _low_of(rig, b)
	if b == "head" and rig.bones().has("jaw"):
		low = maxf(low, _low_of(rig, "jaw"))
	return low

## Arms long enough to reach the floor (a brute that stands on its knuckles): as the body sinks onto a step the elbow gives, so the fist rests on the stones and
## does not go through them.
var _fists := {}      # hand -> [upper arm, forearm, how low it hangs at rest], once it is known who has them
func _knuckles(rig: BoneRig) -> void:
	var B: Dictionary = rig.bones()
	if not _fists.has("-"):
		_fists["-"] = true
		for h in B:
			if (set_d.get("floor_free", []) as Array).has(h):      # the staff is painted on his hand: that is no fist on the stones (the Prismatic: his arm folded and the staff stood before his nose)
				continue
			if String(h).begins_with("hand") and B[h].parent != null and B.has(B[h].parent) and B[B[h].parent].parent != null:
				var low := -INF
				for c in _art_corners(rig, String(h)):
					low = maxf(low, (c as Vector2).y)
				if low > rig.ground() - 26.0 and String(B[h].parent).begins_with("forearm"):
					_fists[h] = [B[B[h].parent].parent, B[h].parent, low]
	if _fists.size() < 2 or String(act.get("name", "")) == "death":
		return
	for h in _fists:
		if String(h) == "-":
			continue
		var f: Array = _fists[h]
		var lim := rig.offset.y + maxf(rig.ground(), float(f[2])) * rig.ds + 3.0 * rig.ds
		if _low_of(rig, h) <= lim:
			continue
		var ua := float(rig.angles.get(f[0], 0.0))
		var fa := float(rig.angles.get(f[1], 0.0))
		var bend := wrapf((Vector2(B[h].pivot[0], B[h].pivot[1]) - Vector2(B[f[1]].pivot[0], B[f[1]].pivot[1])).angle() - (Vector2(B[f[1]].pivot[0], B[f[1]].pivot[1]) - Vector2(B[f[0]].pivot[0], B[f[0]].pivot[1])).angle() + deg_to_rad(fa), -PI, PI)
		var way_ := 1.0 if bend >= 0.0 else -1.0
		var lo := 0.0
		var hi := 48.0
		for i in 9:      # as little as will do
			var q := (lo + hi) * 0.5
			rig.angles[f[0]] = ua - way_ * q * 0.55
			rig.angles[f[1]] = fa + way_ * q
			if _low_of(rig, h) > lim:
				lo = q
			else:
				hi = q
		rig.angles[f[0]] = ua - way_ * hi * 0.55
		rig.angles[f[1]] = fa + way_ * hi

## The lowest point of a bone's opaque art on screen, as posed now.
static func _is_leg(b: String) -> bool:
	return b.begins_with("shin") or b.begins_with("thigh") or b.begins_with("leg_") or b.begins_with("foot")

func _low_of(rig: BoneRig, b: String) -> float:
	var xf: Transform2D = rig._root() * rig.bone_xform(b, {})
	var low := -INF
	for c in _art_corners(rig, b):
		low = max(low, (xf * (c as Vector2)).y)
	if (_long_props.has(b) or _is_leg(b)) and low > rig.offset.y + (rig.ground() - 40.0) * rig.ds:
		# the corners of its box may lie under the floor while the thing itself does not (a crook, a leaning pole):
		# ask the shape
		low = -INF
		for c in _hull(rig, b):
			low = max(low, (xf * (c as Vector2)).y)
	return low

## The outermost points of a bone's opaque art in 24 directions (rig px, at rest).
var _hulls := {}
func _hull(rig: BoneRig, b: String) -> Array:
	if _hulls.has(b):
		return _hulls[b]
	var far := []
	var dirs := []
	for i in 24:
		dirs.append(Vector2.from_angle(TAU * i / 24.0))
		far.append(null)
	for l in rig.rig.layers:
		var t: Array = rig.layer_tex.get(l.name, []) if String(l.bone) == b else []
		if t.is_empty() or t[0] == null:
			continue
		var img: Image = BoneRig.art_image(t)
		if img == null:
			_hulls[b] = _art_corners(rig, b)
			return _hulls[b]
		if img.is_compressed():
			img = img.duplicate()
			img.decompress()
		var w := img.get_width()
		var p0 := Vector2(l.pos[0], l.pos[1])
		for y in range(0, img.get_height(), 2):
			var ends := []   # only a row's two ends can be outermost
			for x in range(0, w, 2):
				if img.get_pixel(x, y).a > 0.5:
					ends.append(p0 + Vector2(x, y))
					break
			for x in range(w - 1, -1, -2):
				if img.get_pixel(x, y).a > 0.5:
					ends.append(p0 + Vector2(x, y))
					break
			for q in ends:
				for i in 24:
					if far[i] == null or (q as Vector2).dot(dirs[i]) > (far[i] as Vector2).dot(dirs[i]):
						far[i] = q
	var out := far.filter(func(q): return q != null)
	_hulls[b] = out if not out.is_empty() else _art_corners(rig, b)
	return _hulls[b]

var _lift := 0.0          # how far the floor is holding the whole figure up (eased)
var _lift_to := 0.0
var _lift_hold := 0.0
var _prop_fix := {}       # prop bone -> {v: the turn the floor gives it, w: how fast that changes, to: the turn it asks for, hold: seconds it still stands}
var _dt := 1.0 / 60.0     # this frame's length, for what follows its target over time
var _prop_rest_low := {}  # every bone with art -> the lowest point of its art as drawn (rig px)
var _long_props := {}     # prop bone -> its art's far end at rest (rig px)
var _shin_ends := {}      # thigh -> the shin's far end, for legs drawn without a foot bone

# ------------------------------------------------------------------ gravity on loose things (2026-12-04)
## Presets: g = how far gravity pulls the bone back to hanging as drawn (1 = a free pendulum, 0 = carried rigidly),
## z = damping ratio, max = the farthest it may swing from where it is carried (degrees), i = how strongly the
## carrier's acceleration throws it, f = stiffness scale (cloth is stiffer than a chain).
const DYN_PRESETS := {
	"hang": {"g": 1.0, "z": 0.3, "max": 175.0, "i": 0.7, "f": 1.0},    # hourglass on its chain, lanterns, chains: free to hang
	# the same, however heavy, right round if the arm goes right round: a cage, a towel, a kettle, a pan (2026-12-23)
	"plumb": {"g": 1.0, "z": 0.4, "max": 180.0, "i": 0.5, "f": 1.2, "free": true},
	"upright": {"g": 1.0, "z": 0.8, "max": 180.0, "i": 0.12, "f": 8.0, "free": true},   # a full flask, a pan, a candle: kept level by the hand
	"panel": {"g": 1.0, "z": 0.3, "max": 175.0, "i": 0.8, "f": 1.4},     # a cloth panel held up by its top edge
	"cape": {"g": 0.55, "z": 0.45, "max": 30.0, "i": 0.7, "f": 1.4},    # capes and cloaks
	"cloth": {"g": 0.5, "z": 0.35, "max": 32.0, "i": 1.0, "f": 1.6},    # cord tails, rags, banners
	"sleeve": {"g": 1.0, "z": 0.3, "max": 60.0, "i": 0.8, "f": 1.4},    # hanging sleeves
	"hair": {"g": 0.6, "z": 0.5, "max": 30.0, "i": 1.0, "f": 1.8},
	"skirt": {"g": 0.25, "z": 0.55, "max": 12.0, "i": 0.6, "f": 2.6},   # robes and skirts swing a little about the hips
	"strap": {"g": 0.35, "z": 0.45, "max": 10.0, "i": 0.5, "f": 3.0},   # packs, satchels, aprons, bedrolls
}
const GRAVITY := 2200.0   # rig px per s^2 (a figure is about 400 rig px tall)
const FOE_DYN := [["cape", ["cape", "cope", "cloak", "mantle", "shroud"]], ["hair", ["hair", "beard", "mane", "plume"]],
	["cloth", ["rag", "banner", "sash", "scarf", "veil", "tassel", "streamer", "ribbon", "robe_back", "tabard"]],
	["skirt", ["skirt", "apron", "kilt"]],
	["hang", ["chain", "rope", "lantern", "lamp", "censer", "cage", "bucket", "keys", "sack", "noose", "pendant", "hourglass", "scales", "amulet", "rosary"]]]

## What flows (BoneRig.flow). Every head of hair, cape, cloak, veil and banner does, a little, by the weight of the thing; a set asks for more, or for something else of its
## own, in "flow": {"hair": {"amp": how far the ends go (share of the length), "waves": how many stand along it, "rate": waves a second, "split": how unlike the strands
## are, "drag": how far it is left behind}, "pool": {"kind": "pool", ...}}; "flow": {"cape": 0} leaves a thing still.
const FLOWS := [["hair", ["hair", "beard", "mane", "plume", "plumes", "queue"], {"amp": 0.045, "waves": 0.9, "rate": 0.45, "split": 0.9, "drag": 0.030}],
	["cloth", ["cape", "cloak", "train", "shroud", "veil", "banner", "streamer", "ribbon", "scarf", "sash", "pennon", "flag"], {"amp": 0.040, "waves": 0.75, "rate": 0.34, "split": 0.5, "drag": 0.040}],
	["weed", ["kelp", "weed", "tentacle", "frond", "tassel"], {"amp": 0.05, "waves": 0.8, "rate": 0.3, "split": 0.8, "drag": 0.02}]]
func _resolve_flow(rig: BoneRig) -> void:
	rig.flow = {}
	if not BoneRig.BENDS:
		return
	var own: Dictionary = set_d.get("flow", {})
	for b in rig.bones():
		var spec := {}
		for f in FLOWS:
			if (f[1] as Array).any(func(w): return String(w) in String(b).split("_")):      # the whole word: a chair is no hair
				spec = (f[2] as Dictionary).duplicate()
				break
		if own.has(b):
			if not own[b] is Dictionary:
				continue
			spec.merge(own[b], true)
		if spec.is_empty():
			continue
		var root := Vector2(rig.bones()[b].pivot[0], rig.bones()[b].pivot[1])
		if spec.has("root"):
			root = Vector2(spec.root[0], spec.root[1])
		var far := 0.0
		for c in _art_corners(rig, String(b)):
			far = maxf(far, absf((c as Vector2).x - root.x) if String(spec.get("kind", "")) == "pool" else (c as Vector2).distance_to(root))
		if far < 24.0:
			continue
		rig.flow[b] = {"root": root, "len": far, "amp": float(spec.get("amp", 0.04)) * far, "waves": float(spec.get("waves", 0.8)), "rate": float(spec.get("rate", 0.4)), "split": float(spec.get("split", 0.7)),
			"drag": float(spec.get("drag", 0.03)), "kind": String(spec.get("kind", "")), "t": phase * 3.0, "lag": Vector2.ZERO, "v": Vector2.ZERO, "was": Vector2.INF}

## Its time, and what it is left behind by: the end of it follows the place it hangs from on a soft spring.
func _flow(rig: BoneRig, dt: float) -> void:
	if rig.flow.is_empty() or dt <= 0.0:
		return
	var xr := rig._root()
	for b in rig.flow:
		var f: Dictionary = rig.flow[b]
		f.t = float(f.t) + dt * TAU * float(f.rate) * (1.0 + 0.6 * clampf((f.v as Vector2).length() / 300.0, 0.0, 1.0))
		var xf: Transform2D = xr * rig.bone_xform(String(b), {})
		var end: Vector2 = xf * ((f.root as Vector2) + Vector2(0, float(f.len) * 0.5)) / maxf(rig.ds, 0.001)
		if (f.was as Vector2) == Vector2.INF:
			f.was = end
		var vel: Vector2 = ((end - (f.was as Vector2)) / dt).limit_length(1600.0)
		f.was = end
		var want: Vector2 = xf.affine_inverse().basis_xform(-vel * float(f.drag) * rig.ds) * 1.6      # in the thing's own axes
		want = want.limit_length(float(f.len) * 0.34)
		var n := maxi(1, ceili(dt / 0.012))
		for i in n:
			var h := dt / n
			f.v = (f.v as Vector2) + ((want - (f.lag as Vector2)) * 90.0 - (f.v as Vector2) * 9.0) * h
			f.lag = (f.lag as Vector2) + (f.v as Vector2) * h

## Loose things (Cole, 2026-12-31: "I want their kit to seem real and on them and interacting with the world and reacting to their movement"). Each hangs from a place on a bone
## and is a pendulum of its own length: gravity brings it back to hanging as it was drawn whatever the body does, the body's own movement throws it about, and what it is
## made of says how freely and for how long. A width of cloth is several side by side, each a little different, so it moves in folds. hang: how truly it hangs (0: it goes
## with the bone, on a spring), z: how soon it settles, max: degrees, bend: 1 turns as one piece, 0 curls from root to end, whip: how far the end lags, air: how much it
## stirs by itself.
const STUFF := {
	"cloth": {"hang": 0.80, "z": 0.36, "max": 34.0, "bend": 0.35, "whip": 0.75, "air": 1.0},
	"mail": {"hang": 0.90, "z": 0.42, "max": 22.0, "bend": 0.55, "whip": 0.45, "air": 0.15},
	"strand": {"hang": 0.95, "z": 0.24, "max": 50.0, "bend": 0.30, "whip": 0.90, "air": 1.3},
	"chain": {"hang": 1.0, "z": 0.12, "max": 56.0, "bend": 0.90, "whip": 0.20, "air": 0.35},
	"weight": {"hang": 0.85, "z": 0.22, "max": 26.0, "bend": 1.0, "whip": 0.0, "air": 0.0},
	"stiff": {"hang": 0.55, "z": 0.34, "max": 15.0, "bend": 1.0, "whip": 0.0, "air": 0.0},
	"feeler": {"hang": 0.0, "z": 0.35, "max": 30.0, "bend": 0.25, "whip": 0.9, "air": 6.5},
	"fin": {"hang": 0.0, "z": 0.30, "max": 24.0, "bend": 0.4, "whip": 0.7, "air": 3.5},
}
func _resolve_loose(rig: BoneRig) -> void:
	rig.loose = {}
	if not BoneRig.BENDS:
		return
	var all: Dictionary = Motion.load_set("loose").get("rigs", {})
	for p in all.get(rig.key, []):
		if not rig.bones().has(p.bone):
			continue
		var th := {"name": p.name, "kind": p.kind, "bone": p.bone, "v": Vector2.ZERO, "was": Vector2.INF, "a": Vector2.ZERO, "t": phase * 5.0 + rig.loose.size() * 1.7}
		if p.has("round"):
			th.merge({"shape": "round", "root": Vector2(p.round[0], p.round[1]), "r": Vector2(p.round[2], p.round[3]), "o": Vector2.ZERO, "ov": Vector2.ZERO, "len": 60.0})
		else:
			th.merge((STUFF[p.kind] as Dictionary).duplicate())
			for w in STUFF[p.kind]:      # this one is heavier, or freer, than its kind
				if p.has(w):
					th[w] = float(p[w])
			var n := 1
			if p.has("box"):
				th.merge({"shape": "box", "root": Vector2(p.box[0], p.box[1]), "x0": p.box[0], "wide": float(p.box[2]) - float(p.box[0]), "dir": Vector2.DOWN, "len": float(p.box[3]) - float(p.box[1])})
				n = clampi(roundi(float(th.wide) / 26.0) + 1, 2, 7)
				th.root.x += float(th.wide) * 0.5
			else:
				var a := Vector2(p.line[0], p.line[1])
				var b := Vector2(p.line[2], p.line[3])
				th.merge({"shape": "line", "root": a, "dir": (b - a).normalized(), "len": a.distance_to(b), "w": p.w})
			var cols := []
			for i in n:      # turn (rad), its speed, the end's turn, its speed, its own length, its own beat
				cols.append([0.0, 0.0, 0.0, 0.0, 1.0 + 0.16 * sin(i * 2.4 + 1.0), i * 1.9])
			th.cols = cols
		if not rig.loose.has(p.bone):
			rig.loose[p.bone] = []
		rig.loose[p.bone].append(th)

func _loose(rig: BoneRig, dt: float) -> void:
	if rig.loose.is_empty() or dt <= 0.0:
		return
	var xr := rig._root()
	var node := rig.get_global_transform().origin if rig.is_inside_tree() else Vector2.ZERO
	var cache := {}
	for b in rig.loose:
		var xf: Transform2D = xr * rig.bone_xform(String(b), cache)
		var turned := wrapf(xf.get_rotation(), -PI, PI)
		for th in rig.loose[b]:
			var at: Vector2 = (xf * (th.root as Vector2) + node) / maxf(rig.ds, 0.001)
			if (th.was as Vector2) == Vector2.INF:
				th.was = at
			var v: Vector2 = ((at - (th.was as Vector2)) / dt).limit_length(2600.0)
			th.was = at
			var acc: Vector2 = ((v - (th.v as Vector2)) / dt).limit_length(26000.0)
			th.v = v
			th.a = (th.a as Vector2).lerp(acc, 1.0 - exp(-dt / 0.022))      # a joint can stop in one frame; what hangs from it feels it over two or three
			th.t = float(th.t) + dt
			var n := clampi(ceili(dt / 0.009), 1, 8)
			var h := dt / n
			if th.shape == "round":
				var pull: Vector2 = xf.affine_inverse().basis_xform((th.a as Vector2)) * rig.ds
				for i in n:
					th.ov = (th.ov as Vector2) + (-pull * 0.55 - (th.o as Vector2) * 290.0 - (th.ov as Vector2) * 6.5) * h
					th.o = ((th.o as Vector2) + (th.ov as Vector2) * h).limit_length(10.0)
				continue
			var free: bool = float(th.hang) > 0.0
			var way: float = (th.dir as Vector2).angle() + turned
			var most := deg_to_rad(float(th.max))
			for i in (th.cols as Array).size():
				var c: Array = th.cols[i]
				var L: float = maxf(float(th.len), 26.0) * 0.72 * float(c[4])
				var om := sqrt(GRAVITY / L) if free else 9.0
				var want: float = -turned * float(th.hang)
				var air: float = float(th.air) * (0.020 * sin(float(th.t) * 1.25 + float(c[5])) + 0.013 * sin(float(th.t) * 2.9 + float(c[5]) * 2.3))
				for k in n:
					var u: float = way + float(c[0])
					var side := Vector2(-sin(u), cos(u))
					var acc1: float = -om * om * sin(clampf(float(c[0]) - want - air, -1.5, 1.5)) - 2.0 * float(th.z) * om * float(c[1]) - (th.a as Vector2).dot(side) / L * (1.0 if free else 0.35)
					c[1] = clampf(float(c[1]) + acc1 * h, -26.0, 26.0)
					c[0] = float(c[0]) + float(c[1]) * h
					if absf(float(c[0]) - want * 0.5) > most:      # as far as it can go: it is thrown back a little, not stopped dead
						c[0] = want * 0.5 + signf(float(c[0]) - want * 0.5) * most
						c[1] = -0.25 * float(c[1])
					var o2 := om * 1.45      # and its end comes after it
					c[3] = float(c[3]) + (-(float(c[2]) - float(c[0]) * 1.12) * o2 * o2 - 2.0 * 0.30 * o2 * float(c[3])) * h
					c[2] = clampf(float(c[2]) + float(c[3]) * h, -2.2, 2.2)

func _resolve_dynamics(rig: BoneRig) -> void:
	var B: Dictionary = rig.bones()
	var spec: Dictionary = set_d.get("dyn", {}).duplicate()
	for b in B:
		if B[b].has("dyn"):
			spec[b] = B[b].dyn   # what hangs from a given weapon or was hung on the belt for it (BoneRig.hold)
	if set_d.get("auto_dyn", false):
		for b in B:
			if spec.has(b) or B[b].parent == null:
				continue
			# a weight on its cord (the Pearl Diver's stone, the weighman's steelyard weight) swings as it hangs;
			# a counterweight built into a frame does not, so the name must be the bone's whole name
			if String(b) == "weight":
				spec[b] = "hang"
				continue
			for pr in FOE_DYN:
				if _matches(String(b), pr[1]):
					spec[b] = pr[0]
					break
	var kids := {}
	for b in B:
		if B[b].parent != null:
			if not kids.has(B[b].parent):
				kids[B[b].parent] = []
			kids[B[b].parent].append(b)
	# only bones this rig has: a path's figure can leave out one its calling's motions name (the Catalyst carries no satchel)
	var names := spec.keys().filter(func(x): return B.has(x))
	# parents before children, so a chain of loose bones swings link by link
	names.sort_custom(func(x, y): return _chain_depth(B, String(x)) < _chain_depth(B, String(y)))
	for b in names:
		if not B.has(b):
			continue
		var pr: Variant = spec[b]
		var p: Dictionary = (DYN_PRESETS.get(pr, DYN_PRESETS.cloth) if pr is String else DYN_PRESETS.cloth.merged(pr, true)).duplicate()
		var piv := Vector2(B[b].pivot[0], B[b].pivot[1])
		# weight: everything this bone carries (an anchor on its chain) is what swings. The pendulum hangs from
		# the pivot to the load's centre of mass, so a heavy end swings slower; and the heavier it is, the less
		# the arm can fling it and the sooner it settles (one or two swings, not a dozen).
		var m := _mass(rig, String(b), kids)
		var area: float = m[0]
		var com: Vector2 = m[1] if area > 0.0 else _tip(rig, String(b), kids)
		var w: float = clamp(area / 4000.0, 0.0, 12.0)
		p.z = min(0.9, float(p.z) + 0.09 * log(1.0 + w))
		p.i = float(p.i) / (1.0 + 0.2 * w)
		if not p.get("free", false):
			p.max = float(p.max) / (1.0 + 0.08 * w)
		var L: float = max(12.0, piv.distance_to(com))
		var tip := _tip(rig, String(b), kids)
		dyn[b] = {"p": p, "L": L, "w": 0.0, "wt": w, "rest": (tip - piv).angle(), "phi": NAN, "pv": Vector2.INF, "v": Vector2.ZERO}

## [opaque area, centre of mass] of a bone's art and everything it carries (rig px, at rest; sampled every 3 px).
func _mass(rig: BoneRig, b: String, kids: Dictionary) -> Array:
	var area := 0.0
	var sum := Vector2.ZERO
	var todo := [b]
	while not todo.is_empty():
		var cur: String = todo.pop_back()
		for k in kids.get(cur, []):
			todo.append(k)
		for l in rig.rig.layers:
			if String(l.bone) != cur:
				continue
			var t: Array = rig.layer_tex.get(l.name, [])
			if t.is_empty() or t[0] == null:
				continue
			var img: Image = BoneRig.art_image(t)
			if img == null:
				continue
			if img.is_compressed():
				img = img.duplicate()
				img.decompress()
			var p0 := Vector2(l.pos[0], l.pos[1])
			for y in range(0, img.get_height(), 3):
				for x in range(0, img.get_width(), 3):
					if img.get_pixel(x, y).a > 0.5:
						area += 9.0
						sum += (p0 + Vector2(x, y)) * 9.0
	return [area, sum / area if area > 0.0 else Vector2.ZERO]

static func _chain_depth(B: Dictionary, b: String) -> int:
	var d := 0
	var cur: Variant = B[b].parent
	while cur != null and B.has(cur):
		d += 1
		cur = B[cur].parent
	return d

## Where a bone's own art reaches: its first child's pivot, else the middle of its layers.
func _tip(rig: BoneRig, b: String, kids: Dictionary) -> Vector2:
	var B: Dictionary = rig.bones()
	if kids.has(b):
		var c: String = kids[b][0]
		return Vector2(B[c].pivot[0], B[c].pivot[1])
	var lo := Vector2.INF
	var hi := -Vector2.INF
	for l in rig.rig.layers:
		if String(l.bone) == b:
			var t: Array = rig.layer_tex.get(l.name, [])
			if t.is_empty() or t[0] == null:
				continue
			var p0 := Vector2(l.pos[0], l.pos[1])
			lo = Vector2(min(lo.x, p0.x), min(lo.y, p0.y))
			var p1: Vector2 = p0 + t[2]
			hi = Vector2(max(hi.x, p1.x), max(hi.y, p1.y))
	if lo == Vector2.INF:
		return Vector2(B[b].pivot[0], B[b].pivot[1]) + Vector2(0, 20)
	return (lo + hi) * 0.5

var _corners := {}

## The corners of the opaque part of a bone's art (rig px, at rest), so a transparent margin never counts as art.
func _art_corners(rig: BoneRig, b: String) -> Array:
	if _corners.has(b):
		return _corners[b]
	var lo := Vector2.INF
	var hi := -Vector2.INF
	for l in rig.rig.layers:
		if String(l.bone) != b:
			continue
		var t: Array = rig.layer_tex.get(l.name, [])
		if t.is_empty() or t[0] == null:
			continue
		var p0 := Vector2(l.pos[0], l.pos[1])
		var img: Image = BoneRig.art_image(t)
		var r := Rect2(Vector2.ZERO, t[2])
		if img != null:
			if img.is_compressed():
				img = img.duplicate()
				img.decompress()
			r = Rect2(img.get_used_rect())
		lo = Vector2(min(lo.x, p0.x + r.position.x), min(lo.y, p0.y + r.position.y))
		hi = Vector2(max(hi.x, p0.x + r.end.x), max(hi.y, p0.y + r.end.y))
	var out := []
	if lo != Vector2.INF:
		out = [lo, Vector2(hi.x, lo.y), Vector2(lo.x, hi.y), hi]
	_corners[b] = out
	return out

## The point of a bone's art farthest from its pivot (rig px, at rest): a weapon's tip, a staff's foot.
func _far_point(rig: BoneRig, b: String) -> Vector2:
	var B: Dictionary = rig.bones()
	var piv := Vector2(B[b].pivot[0], B[b].pivot[1])
	var best := piv
	for l in rig.rig.layers:
		if String(l.bone) != b:
			continue
		var t: Array = rig.layer_tex.get(l.name, [])
		if t.is_empty() or t[0] == null:
			continue
		var img: Image = BoneRig.art_image(t)
		var p0 := Vector2(l.pos[0], l.pos[1])
		var sz: Vector2 = t[2]
		if img == null:
			for c in [p0, p0 + Vector2(sz.x, 0), p0 + Vector2(0, sz.y), p0 + sz]:
				if c.distance_to(piv) > best.distance_to(piv):
					best = c
			continue
		var step := 3
		for y in range(0, img.get_height(), step):
			for x in range(0, img.get_width(), step):
				if img.get_pixel(x, y).a > 0.5:
					var c := p0 + Vector2(x, y)
					if c.distance_to(piv) > best.distance_to(piv):
						best = c
	return best

## The end of a held thing that does the work: a hand near one end (a sword, an axe, a musket at the stock) points
## at the far end; a hand at the middle of a shaft (a halberd, a crosier, a spade carried upright) at the heavier end,
## the head or the blade, not the butt.
func _business_end(rig: BoneRig, b: String) -> Vector2:
	var B: Dictionary = rig.bones()
	var piv := Vector2(B[b].pivot[0], B[b].pivot[1])
	var pts := []
	for l in rig.rig.layers:
		if String(l.bone) != b:
			continue
		var t: Array = rig.layer_tex.get(l.name, [])
		if t.is_empty() or t[0] == null:
			continue
		var img: Image = BoneRig.art_image(t)
		if img == null:
			continue
		if img.is_compressed():
			img = img.duplicate()
			img.decompress()
		var p0 := Vector2(l.pos[0], l.pos[1])
		for y in range(0, img.get_height(), 3):
			for x in range(0, img.get_width(), 3):
				if img.get_pixel(x, y).a > 0.5:
					pts.append(p0 + Vector2(x, y))
	if pts.is_empty():
		return _far_point(rig, b)
	var a: Vector2 = pts[0]
	for p in pts:
		if (p as Vector2).distance_to(piv) > a.distance_to(piv):
			a = p
	var ax := (a - piv).normalized()
	var la := a.distance_to(piv)
	var c := piv
	for p in pts:
		if ((p as Vector2) - piv).dot(ax) < 0.0 and (p as Vector2).distance_to(piv) > c.distance_to(piv):
			c = p
	var lc := c.distance_to(piv)
	if lc < 0.6 * la:
		return a
	var ma := 0
	var mc := 0
	for p in pts:
		var d: float = ((p as Vector2) - piv).dot(ax)
		if d > la * 0.66:
			ma += 1
		elif d < -lc * 0.66:
			mc += 1
	return a if ma >= mc else c

## Each loose bone is a damped pendulum in the figure's own space: gravity pulls it back toward hanging as drawn
## (blended with being carried rigidly by its preset's g), and its pivot's acceleration throws it the other way, so a
## cape lags a lunge and flicks on a hit, an hourglass swings when the arm stops. The clip's own key for the bone
## still turns it on purpose (the hourglass flipped over).
func _dynamics(rig: BoneRig, delta: float) -> void:
	if dyn.is_empty():
		return
	var dt: float = clamp(delta, 0.0, 1.0 / 30.0)
	var root := rig._root()
	var inv_ds: float = 1.0 / max(0.001, rig.ds)
	for b in dyn:
		var st: Dictionary = dyn[b]
		var p: Dictionary = st.p
		var keyed := float(rig.angles.get(b, 0.0))
		var xf := rig.bone_xform(b, {})
		var B: Dictionary = rig.bones()
		var piv0 := Vector2(B[b].pivot[0], B[b].pivot[1])
		var P: Vector2 = (root * (xf * piv0)) * inv_ds
		var tip_dir: Vector2 = (root * (xf * (piv0 + Vector2.from_angle(float(st.rest)) * float(st.L)))) * inv_ds - P
		var phi_c := tip_dir.angle()   # where the bone points if carried rigidly (its key included)
		var phi_t := phi_c + float(p.g) * wrapf(float(st.rest) + deg_to_rad(keyed) - phi_c, -PI, PI)
		if is_nan(float(st.phi)) or dt <= 0.0:
			st.phi = phi_t
			st.w = 0.0
			st.pv = P
			st.v = Vector2.ZERO
		else:
			var v: Vector2 = (P - st.pv) / dt
			var a: Vector2 = ((v - st.v) / dt).limit_length(9000.0)
			st.pv = P
			st.v = v
			var L: float = st.L
			var K: float = GRAVITY / L * float(p.f)
			var C: float = 2.0 * float(p.z) * sqrt(K)
			var u := Vector2.from_angle(float(st.phi))
			var throw: float = u.cross(-a) / L * float(p.i)
			var parts := ceili(maxf(C * dt, sqrt(K) * dt) / 0.6) if p.get("free", false) else 1   # a stiff one in smaller steps, or it runs wild
			for n in parts:
				var alpha: float = -K * wrapf(float(st.phi) - phi_t, -PI, PI) - C * float(st.w) + throw
				st.w = float(st.w) + alpha * dt / parts
				st.phi = float(st.phi) + float(st.w) * dt / parts
			var own := wrapf(float(st.phi) - phi_c, -PI, PI)
			var lim := deg_to_rad(float(p.max))
			if float(p.max) < 60.0 and not act.is_empty() and act.clip.get("drops", false):      # who lies on his face has his cloak on his back: it does not hang on through him into the floor, nor his sash in the air
				lim *= 1.0 - 0.9 * smoothstep(0.60, 0.72, float(act.t) / float(act.clip.dur))
			if abs(own) > lim:
				own = clamp(own, -lim, lim)
				st.phi = phi_c + own
				st.w = float(st.w) * 0.3
		rig.angles[b] = keyed + rad_to_deg(wrapf(float(st.phi) - phi_c, -PI, PI))

# ------------------------------------------------------------------ planted feet that step (2026-12-04)
const STEP_AT := 15.0      # rig px a planted foot may lag where it would be carried before it steps
const STEP_TIME := 0.13

## Where each foot should stand this frame. A planted foot stays put (in the figure's space plus its offset, i.e. on
## the floor) while the body moves; when it lags too far it lifts and steps to where it belongs, one foot at a time.
## Airborne moves (the figure lifted) and falls carry the feet.
func _step_feet(rig: BoneRig, pose: Dictionary, delta: float, hold_steps: bool) -> Dictionary:
	var B: Dictionary = rig.bones()
	var out := {}
	var stepping := 0
	var max_steps := 1 if legs.size() <= 2 else 2   # a beast moves diagonal pairs
	for leg in legs:
		if feet.has(leg[0]) and not feet[leg[0]].step.is_empty():
			stepping += 1
	var order := []
	for leg in legs:
		if not (B.has(leg[0]) and B.has(leg[2])):
			continue
		var a0 := Vector2(B[leg[2]].pivot[0], B[leg[2]].pivot[1])
		# a foot that stood on something the clip takes away comes down to what is under it ("foot_to": {"thigh_n": [0, 14]})
		if not act.is_empty() and act.clip.has("foot_to") and act.clip.foot_to.has(leg[0]):
			var u: float = float(act.t) / float(act.clip.dur)
			var d := Vector2(act.clip.foot_to[leg[0]][0] * facing, act.clip.foot_to[leg[0]][1])
			a0 += d * smoothstep(0.02, 0.2, minf(u, 1.0 - u) if not act.clip.get("hold", false) else u)
		var want: Vector2 = a0 + pose.off
		if not feet.has(leg[0]) or pose.off.y < -6.0 or _running > 0.02:   # in the air, or running: the feet go with the body
			var keep: Dictionary = feet.get(leg[0], {})
			feet[leg[0]] = {"anchor": want, "step": {}}
			for w in ["told", "lag", "deg"]:
				if keep.has(w):
					feet[leg[0]][w] = keep[w]
		order.append([leg[0], a0, want])
	# the foot that lags most steps first
	order.sort_custom(func(x, y): return feet[x[0]].anchor.distance_to(x[2]) > feet[y[0]].anchor.distance_to(y[2]))
	_phi = {}
	for o in order:
		var f: Dictionary = feet[o[0]]
		var want: Vector2 = o[2]
		var deg := 0.0
		var pos: Vector2 = f.anchor
		if not f.step.is_empty():
			f.step.t = float(f.step.t) + delta / STEP_TIME
			var k: float = clamp(float(f.step.t), 0.0, 1.0)
			var e := k * k * (3.0 - 2.0 * k)
			pos = (f.step.from as Vector2).lerp(want, e) + Vector2(0.0, -8.0 * sin(PI * k))
			var ahead: float = (want.x - (f.step.from as Vector2).x) * facing
			var big := clampf(absf(ahead) / 40.0, 0.45, 1.0)
			deg = big * ((34.0 * smoothstep(0.0, 0.22, k) * (1.0 - smoothstep(0.30, 0.66, k)) - 15.0 * smoothstep(0.55, 0.82, k) * (1.0 - smoothstep(0.88, 1.0, k))) if ahead >= 0.0
				else (-9.0 * smoothstep(0.0, 0.2, k) * (1.0 - smoothstep(0.25, 0.5, k)) + 24.0 * smoothstep(0.4, 0.72, k) * (1.0 - smoothstep(0.80, 1.0, k))))
			if k >= 1.0:
				f.anchor = want
				f.step = {}
				pos = want
		elif stepping < max_steps and f.anchor.distance_to(want) > (STEP_AT * 3.0 if hold_steps else STEP_AT):
			f.step = {"from": f.anchor, "t": 0.0}
			stepping += 1
		if _robed(rig):   # under a robe to the floor the feet go with it: a leg left behind stood outside the hem, cut off at the knee
			var keep: Variant = rig.angles.get(_robe_bone, 0.0)
			rig.angles[_robe_bone] = _robe_angle   # where the hem swung to a frame ago
			var hem: float = (rig.bone_xform(_robe_bone, {}) * Vector2(B[o[0]].pivot[0], (want - pose.off).y)).x - B[o[0]].pivot[0] + want.x
			rig.angles[_robe_bone] = keep
			var free_x := 5.0 + 70.0 * maxf(_robe_gap, 0.0)
			pos.x = clampf(pos.x, hem - free_x, hem + free_x)
		# where the foot is told to stand can jump (a landing, a step cut short); the foot itself has weight and goes there in two
		# or three frames (2026-12-30: the feet flicked at every dodge)
		var lag: Vector2 = f.get("lag", Vector2.ZERO)
		if f.has("told"):
			var jump: Vector2 = pos - (f.told as Vector2)
			var most := 620.0 * maxf(delta, 0.001)
			if jump.length() > most:
				lag -= jump - jump.normalized() * most
		f.told = pos
		lag *= exp(-delta / 0.05)
		f.lag = lag
		pos += lag
		if _running > 0.02:
			# it runs there and back: the legs go by turns, a stride about as long as the leg, high for a quick figure and dragged by a heavy one
			var other := other_foot(String(o[0]))
			if not _walk.is_empty():
				var f2 := gait_foot(1 if other else 0)
				pos = a_rest(want, pose) + Vector2(float(f2[0]) * facing, -float(f2[1]))
				deg = float(f2[2])
			else:
				var stride := _stride(act.clip)
				var ph := _ran / stride * PI + (PI if other else 0.0)
				var air := maxf(0.0, -sin(ph))      # it is in the air as it comes forward, on the floor as it goes back under the body
				pos += Vector2(_run_way * cos(ph) * stride * 0.42, -air * float(act.clip.get("step", 34.0))) * _running
				deg = (30.0 * air * maxf(0.0, -cos(ph)) + _peel(minf(0.0, cos(ph)) * stride * 0.42) * (1.0 - air) - 14.0 * air * maxf(0.0, cos(ph))) * _running * (1.0 if _run_way == facing else -0.6)
		# a clip can lift a planted foot itself and set it down again ("feet": {"thigh_n": [[from, to, dx, dy]]}): a stamp, a tapping toe
		for src in ([act] if not act.is_empty() else []) + ([life.act] if life != null and not life.act.is_empty() else []):
			for m in src.clip.get("feet", {}).get(o[0], []):
				var fu: float = float(src.t) / float(src.clip.dur)
				if fu > float(m[0]) and fu < float(m[1]):
					var mu := (fu - float(m[0])) / (float(m[1]) - float(m[0]))
					pos += Vector2(float(m[2]) * facing, float(m[3])) * sin(PI * mu)
					deg += clampf(-float(m[3]) * 1.6, 0.0, 26.0) * sin(PI * minf(1.0, mu * 1.5)) - 10.0 * smoothstep(0.6, 0.8, mu) * (1.0 - smoothstep(0.86, 1.0, mu))
		if _walk.is_empty() and deg == 0.0 and pose.off.y > -6.0:      # left behind as the body goes forward over the other: up on its toes
			deg = 0.9 * _peel(((pos.x - o[1].x - pose.off.x) - pose.pel.x) * facing * 1.5)
		var was_deg := float(f.get("deg", deg))
		deg = was_deg + clampf(deg - was_deg, -900.0 * maxf(delta, 0.001), 900.0 * maxf(delta, 0.001))      # a foot turns fast, never at once
		f.deg = deg
		_phi[o[0]] = deg
		var s2 := rolled(_sole(rig, [o[0], "", _foot_of(o[0])]), deg)
		pos += Vector2(s2.x * facing, -s2.y)
		out[o[0]] = pos - pose.off
	return out

func _foot_of(thigh: String) -> String:
	for l in legs:
		if l[0] == thigh:
			return l[2]
	return ""

## The floor under where a foot belongs just now: with the body along the way, but never down with its hips.
func a_rest(want: Vector2, pose: Dictionary) -> Vector2:
	return Vector2(want.x, want.y - maxf(pose.off.y, 0.0))

var _robe_known := 0   # 1 yes, -1 no
var _robe_bone := ""
var _robe_angle := 0.0
var _robe_gap := 0.0   # how far the hem hangs above the floor, as a share of the canvas: a leg shows that much more
## A foe in a skirt or robe that reaches the floor (2026-12-23: the Weeping Nun's bare shin stood beside her when she was hit).
func _robed(rig: BoneRig) -> bool:
	if _robe_known == 0:
		_robe_known = -1
		if facing < 0.0 or set_d.get("robed", false):
			for l in rig.rig.layers:
				var b := String(l.bone)
				var gap: float = (rig.ground() - float(l.pos[1]) - float(l.size[1])) / float(rig.rig.canvas[1])
				if gap > 0.15 or float(l.size[1]) < 0.28 * float(rig.rig.canvas[1]) or not (_matches(b, ["skirt", "robe", "gown", "habit"]) or b == "pelvis" or b == "torso"):
					continue
				if not (rig.bones().has("thigh_n") and rig.bones().has("thigh_f")):
					continue
				if _robe_known < 0 or gap < _robe_gap:
					_robe_known = 1
					_robe_bone = b
					_robe_gap = gap
	return _robe_known > 0

# ------------------------------------------------------------------ two-handed holds (2026-12-04)
const LONG_PROPS := ["staff", "spear", "pole", "hook", "axe", "hammer", "scythe", "sword", "rapier", "halberd", "pike",
	"oar", "crook", "pick", "mattock", "club", "maul", "trident", "glaive", "cane", "rake", "shovel", "spade", "fork",
	"flail", "lance", "harpoon", "gaff", "boathook", "mace", "quarterstaff", "rod", "net", "gun", "musket", "bar", "lever"]

## Finds props held in both hands: a long prop carried by one hand whose art lies under the other hand's grip at
## rest. That hand is then kept on the prop by arm IK, wherever the prop goes. A set can list "grips" itself, or
## "grips": [] to turn this off.
func _resolve_grips(rig: BoneRig) -> void:
	var B: Dictionary = rig.bones()
	if set_d.has("grips"):
		for g in set_d.grips:
			if B.has(g.prop) and B.has("hand_" + String(g.side)):
				var hp: Array = g.get("at", B["hand_" + String(g.side)].pivot)   # "at": where on the prop the hand takes hold (rig px, as drawn)
				grips.append({"prop": g.prop, "side": g.side, "local": Vector2(hp[0], hp[1]), "slide": g.get("slide", true), "in": g.get("in", [])})
				for w in ["palm", "turn", "posed", "curl"]:
					if g.has(w):
						grips[-1][w] = g[w]
		return
	for side in ["n", "f"]:
		var other := "f" if side == "n" else "n"
		if not (B.has("hand_" + other) and B.has("forearm_" + other) and B.has("upperarm_" + other)):
			continue
		var hp := Vector2(B["hand_" + other].pivot[0], B["hand_" + other].pivot[1])
		for b in B:
			if str(B[b].parent) != "hand_" + side or not _matches(String(b), LONG_PROPS):
				continue
			if _covers(rig, String(b), hp):
				grips.append({"prop": b, "side": other, "local": hp})

## Does a bone's art cover a point at rest (alpha over half)?
func _covers(rig: BoneRig, b: String, pt: Vector2) -> bool:
	for l in rig.rig.layers:
		if String(l.bone) != b:
			continue
		var t: Array = rig.layer_tex.get(l.name, [])
		if t.is_empty() or t[0] == null:
			continue
		var img: Image = BoneRig.art_image(t)
		if img == null:
			continue
		var q := pt - Vector2(l.pos[0], l.pos[1])
		for dx in [-4, 0, 4]:
			for dy in [-4, 0, 4]:
				var x: int = int(q.x) + dx
				var y: int = int(q.y) + dy
				if x >= 0 and y >= 0 and x < img.get_width() and y < img.get_height():
					if img.get_pixel(x, y).a > 0.5:
						return true
	return false

## How far the second hand has let go because no arm could hold on there (bake_holds "free").
func freed() -> float:
	if act.is_empty() or not (_holds.get(String(act.name), {}) as Dictionary).has("free"):
		return 0.0
	var fr: Array = _holds[String(act.name)].free
	var x := clampf(float(act.t) / float(act.clip.dur), 0.0, 1.0) * HOLD_N
	var i := mini(int(x), HOLD_N - 1)
	return lerpf(fr[i], fr[i + 1], x - i)

func _hold_grips(rig: BoneRig, live := false) -> void:
	var let := _let_go_w()
	for g in grips:
		var w := let
		if not (g.get("in", []) as Array).is_empty():   # a hand that takes hold only for some clips ("in": the Thrall's great blow)
			var u: float = float(act.t) / float(act.clip.dur) if not act.is_empty() and g["in"].has(String(act.name)) else 0.0
			w = 1.0 - smoothstep(0.02, 0.2, minf(u, 1.0 - u))
		var target: Vector2 = rig.bone_xform(String(g.prop), {}) * (g.local as Vector2)
		var s := String(g.side)
		var arm := ["upperarm_" + s, "forearm_" + s, "hand_" + s]
		var keyed := {}
		for b in arm:
			keyed[b] = float(rig.angles.get(b, 0.0))
		w = maxf(w, freed())
		if g.has("curl"):
			rig.curl[arm[2]] = [1.0 - w, float(g.curl[0]), float(g.curl[1])]
		if w >= 1.0:
			g.erase("off")
			g.erase("hw")
			continue
		var geo: Dictionary = g.get("geo", {})
		if geo.is_empty():
			geo = _grip_geo(rig, g)
			g.geo = geo
		if g.get("slide", true) and not _holds.is_empty() and g == grips[0]:
			var h := _hold_now()
			var full: float = (geo.root as Vector2).distance_to(g.local)
			var at := h.y if h.y >= 0.0 else full
			if live:       # from one clip to the next the hand goes along the haft, not through the air
				_hold_was = at if is_nan(_hold_was) else move_toward(_hold_was, at, 900.0 * _dt)
				at = _hold_was
			if geo.o != "":
				rig.angles[geo.o] = float(rig.angles.get(geo.o, 0.0)) + h.x * (1.0 - w)
			target = rig.bone_xform(String(g.prop), {}) * (geo.root as Vector2).lerp(g.local, at / maxf(1.0, full))
		elif g.get("slide", true):
			target = _bring_in(rig, g, geo)
		var prop_world := rad_to_deg(rig.world_angle(String(g.prop)))
		if g.has("palm"):      # a hand drawn hanging open: it closes on the haft across it, the haft in its palm and not at its wrist, the wrist bent as little as may be
			var palm := Vector2(g.palm[0], g.palm[1])
			var across := prop_world + float(g.get("turn", 90.0)) * -facing
			var hw := across
			var last: float = float(g.get("hw", NAN))      # a wrist turns fast, never at once
			for i in 3:
				Motion.solve_two_bone(rig, arm[0], arm[1], arm[2], target - palm.rotated(deg_to_rad(hw)), hw)
				var off := wrapf(rad_to_deg(rig.world_angle(arm[1])) - across, -180.0, 180.0)      # (as the arm comes from behind the haft there is no better side: it is let go to none, not from one to the other)
				hw = across + clampf(off, -38.0, 38.0) * (1.0 - smoothstep(95.0, 165.0, absf(off)))
				if live and not is_nan(last):
					hw = last + clampf(wrapf(hw - last, -180.0, 180.0), -950.0 * _dt, 950.0 * _dt)
			if live:
				g.hw = hw
		else:
			Motion.solve_two_bone(rig, arm[0], arm[1], arm[2], target, prop_world)
		if w > 0.0:
			var off: Dictionary = g.get("off", {})      # (how far the hold is from what the clip asks for: followed from frame to frame, or at half a turn it jumps from one way round to the other)
			for b in arm:
				var o: float = wrapf(float(rig.angles.get(b, 0.0)) - float(keyed[b]), -180.0, 180.0)
				if off.has(b):
					o = float(off[b]) + wrapf(o - float(off[b]), -180.0, 180.0)
				off[b] = o
				rig.angles[b] = float(keyed[b]) + o * (1.0 - w)
			g.off = off

## A grip with "slide" lets the off hand slide down the haft toward the carrying hand when the prop has swung out of
## its reach (the Billman levelling his bill from the hip): the hand takes the furthest point along the haft it can
## still reach at full stretch, never nearer the carrying hand than a third of the way. At rest and whenever the drawn grip is in
## reach it holds exactly where the art put it.
func _slid_grip(rig: BoneRig, g: Dictionary, target: Vector2) -> Vector2:
	var B: Dictionary = rig.bones()
	var s := String(g.side)
	var up: Dictionary = B["upperarm_" + s]
	var lo: Dictionary = B["forearm_" + s]
	var hd: Dictionary = B["hand_" + s]
	var reach: float = -0.5 + 0.985 * (Vector2(up.pivot[0], up.pivot[1]).distance_to(Vector2(lo.pivot[0], lo.pivot[1]))
		+ Vector2(lo.pivot[0], lo.pivot[1]).distance_to(Vector2(hd.pivot[0], hd.pivot[1])))
	var sh: Vector2 = rig.bone_xform(String(up.parent), {}) * Vector2(up.pivot[0], up.pivot[1])
	if sh.distance_to(target) <= reach:
		return target
	var pp: Array = B[String(g.prop)].pivot
	var base: Vector2 = rig.bone_xform(String(g.prop), {}) * Vector2(pp[0], pp[1])
	var full := base.distance_to(target)
	if full < 1.0:
		return target
	var dir := (target - base) / full
	var bq := dir.dot(base - sh)
	var disc := bq * bq - ((base - sh).length_squared() - reach * reach)
	var t: float = (-bq + sqrt(disc)) if disc >= 0.0 else -bq
	return base + dir * clamp(t, full * 0.35, full)

## Both hands stay on it (Cole, 2026-12-30: "his other hand isn't connected to it"). Where a swing would carry the haft out of the second hand's
## reach, the arm that carries it gives way and brings it nearer, and the hand slides along it. How much, at every moment of every clip, is worked
## out beforehand (bake_holds, tests/bake_holds.gd -> data/motions/holds.json) and smoothed over the whole move: worked out a frame at a time it
## held as well, and flicked.
var _holds := {}      # clip -> {"turn": [...], "at": [...]} for this rig's one grip
var _hold_was := NAN
const HOLD_N := 48
const GIVE := 45.0      # a shoulder that would have to give more than this to keep both hands on it does not: the blow would go somewhere else (the warden's halberd ended behind its own legs, 2026-12-31). In a blow of its own the second hand lets go for that part

func _hold_of(n: String, u: float) -> Vector2:
	var h: Dictionary = _holds.get(n, {})
	if h.is_empty():
		return Vector2(0.0, -1.0)
	var x := clampf(u, 0.0, 1.0) * HOLD_N
	var i := mini(int(x), HOLD_N - 1)
	return Vector2(lerpf(h.turn[i], h.turn[i + 1], x - i), lerpf(h.at[i], h.at[i + 1], x - i))

## What the hold is just now: x the turn of the carrying shoulder, y how far along the haft the second hand is. A clip without an entry holds as drawn: that is the whole
## length, not -1, or between two clips the hand ran all the way down to the other one and back (every Billman struck, 2027-01-01).
func _hold_now() -> Vector2:
	if not act.is_empty():
		return _hold_of(String(act.name), float(act.t) / float(act.clip.dur))
	var full := -1.0
	var g: Dictionary = grips[0] if not grips.is_empty() else {}
	if not (g.get("geo", {}) as Dictionary).is_empty():
		full = (g.geo.root as Vector2).distance_to(g.local)
	var of := func(n: String, x: float) -> Vector2:
		var h := _hold_of(n, x)
		return h if h.y >= 0.0 else Vector2(h.x, full)
	var idle_n := "idle_dd" if dd and has_clip("idle_dd") else "idle"
	var v: Vector2 = of.call(idle_n, fposmod((t_idle + phase) / float(set_d[idle_n].dur), 1.0)) if has_clip(idle_n) else Vector2(0, full)
	if life != null and life._st_w > 0.0 and has_clip(life._st_now):
		v = v.lerp(of.call(life._st_now, fposmod((t_idle + phase) / float(set_d[life._st_now].dur), 1.0)), life._st_w)
	if life != null and not life.act.is_empty() and life.act.clip.get("calm", false) and life.act.has("name"):
		var aq: float = float(life.act.t) / float(life.act.clip.dur)
		v = v.lerp(of.call(String(life.act.name), aq), smoothstep(0.0, 0.14, aq) * (1.0 - smoothstep(0.84, 1.0, aq)) * float(life.act.w))
	if not hit.is_empty() and hit.has("name"):
		var x := clampf(float(hit.t) / float(hit.clip.dur), 0.0, 1.0)
		var k := sin(PI * x)
		if hit.clip.get("calm", false):      # as the waiting gives way to it, so does the hold
			k = smoothstep(0.0, 0.10, x) * (1.0 - smoothstep(0.72, 1.0, x)) * float(hit.get("w", 1.0))
		v = v.lerp(of.call(String(hit.name), x), k)
	return v

func _grip_geo(rig: BoneRig, g: Dictionary) -> Dictionary:
	var B: Dictionary = rig.bones()
	var s := String(g.side)
	var o := "f" if s == "n" else "n"
	var v := func(b: String) -> Vector2: return Vector2(B[b].pivot[0], B[b].pivot[1])
	return {"o": "upperarm_" + o if B.has("upperarm_" + o) and str(B[String(g.prop)].parent) == "hand_" + o else "", "root": v.call(String(g.prop)), "sh": v.call("upperarm_" + s),
		"par": String(B["upperarm_" + s].parent), "reach": (v.call("upperarm_" + s) as Vector2).distance_to(v.call("forearm_" + s)) + (v.call("forearm_" + s) as Vector2).distance_to(v.call("hand_" + s)) + (Vector2(g.palm[0], g.palm[1]).length() * 0.8 if g.has("palm") else 0.0)}

## Where the second hand takes hold when nothing has been worked out for the clip (a given weapon): the least turn that brings it in reach, now.
func _bring_in(rig: BoneRig, g: Dictionary, geo: Dictionary) -> Vector2:
	var sh: Vector2 = rig.bone_xform(geo.par, {}) * (geo.sh as Vector2)
	var a0 := float(rig.angles.get(geo.o, 0.0)) if geo.o != "" else 0.0
	var need := _need_turn(rig, g, geo, sh, a0, 0.0)
	if geo.o != "":
		rig.angles[geo.o] = a0 + need
	return _slid_grip(rig, g, rig.bone_xform(String(g.prop), {}) * (g.local as Vector2))

## The least turn (to the side `side`, or either) of the carrying shoulder that lets the second hand close on the haft; the nearest it gets, if none does.
func _need_turn(rig: BoneRig, g: Dictionary, geo: Dictionary, sh: Vector2, a0: float, side: float) -> float:
	if geo.o == "":
		return 0.0
	var gap := func(d: float) -> float:
		rig.angles[geo.o] = a0 + d
		return sh.distance_to(_slid_grip(rig, g, rig.bone_xform(String(g.prop), {}) * (g.local as Vector2)))
	var reach: float = float(geo.reach) * 0.965
	var best := 0.0
	var best_d: float = gap.call(0.0)
	if best_d <= reach:
		rig.angles[geo.o] = a0
		return 0.0
	for k in range(1, 27):
		for first in ([1.0, -1.0] if side == 0.0 else [side]):
			var d: float = first * 6.0 * k
			var at: float = gap.call(d)
			if at <= reach:
				var lo: float = d - first * 6.0
				var hi: float = d
				for i in 5:
					var m: float = (lo + hi) * 0.5
					if gap.call(m) <= reach:
						hi = m
					else:
						lo = m
				rig.angles[geo.o] = a0
				return hi
			if at < best_d - 0.5:
				best_d = at
				best = d
	rig.angles[geo.o] = a0
	return best

## Works out the holds of every clip of this rig ({} for a figure with nothing in both hands).
func bake_holds(rig: BoneRig) -> Dictionary:
	var out := {}
	if grips.is_empty():
		return out
	var g: Dictionary = grips[0]
	var geo := _grip_geo(rig, g)
	_holds = {}
	for n in set_d:
		if not has_clip(n) or (geo.o == "" and not g.get("slide", true)):
			continue
		var c: Dictionary = set_d[n]
		var loop: bool = c.get("loop", false)
		var frames := []       # the pose at each moment, without the hold
		var plain := {}
		for i in HOLD_N + 1:
			act = {"clip": c, "name": n, "t": 0.0}
			_still(rig, c, float(i) / HOLD_N, {}, 0.0, false)
			frames.append(rig.angles.duplicate())
			plain[i] = rig.shifts
		var pick := []
		var cost := INF
		for side in [1.0, -1.0]:
			var turns := []
			var sum := 0.0
			for i in HOLD_N + 1:
				rig.angles = (frames[i] as Dictionary).duplicate()
				rig.shifts = plain[i]
				var sh: Vector2 = rig.bone_xform(geo.par, {}) * (geo.sh as Vector2)
				var a0 := float(rig.angles.get(geo.o, 0.0)) if geo.o != "" else 0.0
				var v := _need_turn(rig, g, geo, sh, a0, side) if not g.get("posed", false) else 0.0      # ("posed": its clips are made for both hands: the carrying arm is where it was put)
				turns.append(v)
				if geo.o != "":
					rig.angles[geo.o] = a0 + v
				sum += absf(v) + 6.0 * maxf(0.0, sh.distance_to(_slid_grip(rig, g, rig.bone_xform(String(g.prop), {}) * (g.local as Vector2))) - float(geo.reach))
			if sum < cost:
				cost = sum
				pick = turns
		if facing < 0.0 and c.has("cues") and pick.any(func(x): return absf(x) > GIVE):
			pick = pick.map(func(_x): return 0.0)
		var w := clampi(roundi(0.075 / maxf(0.1, float(c.dur)) * HOLD_N), 1, 6)
		var turn := _ease_over(pick, w, loop)
		var at := []
		var free := []      # where no arm could hold it: he lets go on purpose and takes hold again
		for i in HOLD_N + 1:
			rig.angles = (frames[i] as Dictionary).duplicate()
			rig.shifts = plain[i]
			if geo.o != "":
				rig.angles[geo.o] = float(rig.angles.get(geo.o, 0.0)) + float(turn[i])
			var xf := rig.bone_xform(String(g.prop), {})
			# the place on the haft it can hold: as drawn if it can, else nearer the other hand; never so near its own shoulder that the elbow
			# has to whip round
			var sh: Vector2 = rig.bone_xform(geo.par, {}) * (geo.sh as Vector2)
			var full: float = (geo.root as Vector2).distance_to(g.local)
			var best := full
			var best_c := INF
			for q in 17:
				var x: float = full * (1.0 - 0.8 * q / 16.0)
				var d := sh.distance_to(xf * (geo.root as Vector2).lerp(g.local, x / maxf(1.0, full)))
				var c1: float = 4.0 * maxf(0.0, d - float(geo.reach) * 0.97) + 3.0 * maxf(0.0, float(geo.reach) * 0.34 - d) + 0.25 * (full - x)
				if c1 < best_c:
					best_c = c1
					best = x
			at.append(best)
			var d1 := sh.distance_to(xf * (geo.root as Vector2).lerp(g.local, best / maxf(1.0, full)))
			free.append(1.0 if d1 > float(geo.reach) + 7.0 or d1 < float(geo.reach) * 0.2 else 0.0)
		at = _ease_over(at, w, loop, false)
		free = _ease_over(free, w, loop)
		if turn.all(func(x): return absf(x) < 0.3) and at.all(func(x): return absf(x - (geo.root as Vector2).distance_to(g.local)) < 1.0) and free.max() < 0.05:
			continue      # it holds as drawn, all through
		out[n] = {"turn": turn.map(func(x): return snappedf(x, 0.1)), "at": at.map(func(x): return snappedf(x, 0.1))}
		if free.max() > 0.05:
			out[n].free = free.map(func(x): return snappedf(clampf(x, 0.0, 1.0), 0.01))
	act = {}
	return out

## A curve no lower anywhere than what is asked for near it, and smooth.
static func _ease_over(v: Array, w: int, loop: bool, grow := true) -> Array:
	var n := v.size()
	var pick := func(a: Array, i: int) -> float: return a[posmod(i, n - 1)] if loop else a[clampi(i, 0, n - 1)]
	var wide := v
	if grow:
		wide = []
		for i in n:
			var m: float = v[i]
			for k in range(-w, w + 1):
				var q: float = pick.call(v, i + k)
				if absf(q) > absf(m):
					m = q
			wide.append(m)
	for pass_i in 2:
		var soft := []
		for i in n:
			var s := 0.0
			for k in range(-w, w + 1):
				s += pick.call(wide, i + k)
			soft.append(s / (2 * w + 1))
		wide = soft
	return wide

## The fingers of a far hand are drawn over what it steadies (a rod across the body, a book) while its arm lies behind the
## body. Once a foe's swing has carried that hand away from both its drawn place and the other hand, its fingers go back
## with the arm: they used to float by themselves over the coat or the face (2026-12-23: the Hookline Fisher, the Guild
## Warden, the Drowned Choirboy).
var _tuck := {}   # side -> {"names": layers, "z": where they go, "at": hand at rest from the shoulder's bone, "o": from the other hand}
var _tuck_ready := false

func _tuck_hands(rig: BoneRig, z: Dictionary) -> void:
	if facing > 0.0 or rig.layer_tex.is_empty():
		return
	var B: Dictionary = rig.bones()
	if not _tuck_ready:
		_tuck_ready = true
		for side in ["n", "f"]:
			var H: String = "hand_" + side
			var F: String = "forearm_" + side
			var O: String = "hand_f" if side == "n" else "hand_n"
			if not (B.has(H) and B.has(F) and B.has("torso")):
				continue
			var under := -INF
			var body := INF
			for l in rig.rig.layers:
				var lb := String(l.bone)
				if lb == F or (lb != H and B.has(lb) and B[lb].parent == H):
					under = maxf(under, float(l.z))
			for l in rig.rig.layers:
				if ["torso", "head", "skirt", "apron"].has(String(l.bone)) and float(l.z) > under:
					body = minf(body, float(l.z))
			var names := []
			for l in rig.rig.layers:
				if String(l.bone) == H and float(l.z) > body:
					names.append(l.name)
			if names.is_empty():
				continue
			var ph := Vector2(B[H].pivot[0], B[H].pivot[1])
			_tuck[side] = {"names": names, "z": under + 0.5, "h": ph, "other": O if B.has(O) else ""}
	for side in _tuck:
		var held := false
		for g in grips:
			held = held or (String(g.side) == side and _let_go_w() < 0.5)
		if held:
			continue
		var t: Dictionary = _tuck[side]
		var cache := {}
		var now: Vector2 = rig.bone_xform("hand_" + side, cache) * (t.h as Vector2)
		var away: float = now.distance_to(rig.bone_xform("torso", cache) * (t.h as Vector2))
		if t.other != "":
			away = minf(away, now.distance_to(rig.bone_xform(String(t.other), cache) * (t.h as Vector2)))
		if away > 24.0:
			for n in t.names:
				if not z.has(n):
					z[n] = float(t.z)

## A clip may let the off hand go of a two-handed prop for a while ("let_go": [from, to] as fractions of the clip;
## the Pursuivant points or throws with the hand that steadies his crossbow): 1 while it is free, eased in and out
## over a short margin so the hand leaves and comes back to the prop instead of jumping.
func _let_go_w() -> float:
	var a := act
	if act.is_empty() and life != null and not life.act.is_empty():      # in a small act too: he tries the string, winds it
		a = life.act
	if a.is_empty() and life != null and has_clip(life._st_now) and (set_d[life._st_now] as Dictionary).has("let_go"):      # and as he stands waiting for his next card: one hand up for a word, the bow in the other
		return float(life._st_w)
	if a.is_empty() or not a.clip.has("let_go"):
		return 0.0
	var lg: Array = a.clip.let_go
	var u: float = float(a.t) / float(a.clip.dur)
	var m := 0.1
	var w: float = clamp(min((u - float(lg[0])) / m, (float(lg[1]) - u) / m), 0.0, 1.0)
	return w * w * (3.0 - 2.0 * w)
