extends SceneTree
## Logic audit of every motion clip on every rig: plays each clip (over its idle, as in a fight) at 30 fps and
## measures what a body could not do.
##   floor   art pushed below the floor beyond where it already reached at rest (rig px)
##   joint   an elbow or knee bent the wrong way (degrees past straight)
##   slide   a foot travelling along the floor while planted (rig px)
##   snap    a prop turning more than 70 degrees in one frame
##   grip    an off hand leaving its two-handed grip (rig px)
##   neck    the head turned more than 40 degrees off the torso
##   skull   a held prop's tip passing through the head
##   aim     a melee clip whose weapon is not out in front at the moment it lands
## godot --path . --rendering-driver opengl3 --script res://tests/motion_audit.gd -- <out.json> heroes|foes|all|<rig ...>

const FPS := 30.0
const HEROES := ["alchemist", "bulwark", "duelist", "elementalist", "hexweaver", "oracle", "vessel", "billman", "pursuivant"]
const ARMS := [["upperarm_n", "forearm_n", "hand_n"], ["upperarm_f", "forearm_f", "hand_f"],
	["thigh_n", "shin_n", "foot_n"], ["thigh_f", "shin_f", "foot_f"]]
const STD := ["pelvis", "torso", "head", "upperarm_n", "forearm_n", "hand_n", "upperarm_f", "forearm_f", "hand_f",
	"thigh_n", "shin_n", "foot_n", "thigh_f", "shin_f", "foot_f"]

func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var out: String = a[0]
	var which: Array = a.slice(1)
	var keys := []
	var d := DirAccess.open("res://data/rigs_li")
	for f in d.get_files():
		if f.ends_with(".json"):
			var k := f.get_basename()
			var hero := HEROES.has(k.split("__")[0])
			if which.has("all") or (which.has("heroes") and hero) or (which.has("foes") and not hero) or which.has(k):
				keys.append(k)
	keys.sort()
	var report := {}
	var vp := SubViewport.new()   # only so textures exist; nothing is drawn
	vp.size = Vector2i(8, 8)
	root.add_child(vp)
	for k in keys:
		report[k] = _audit(k, HEROES.has(k.split("__")[0]), vp)
	var f := FileAccess.open(out, FileAccess.WRITE)
	f.store_string(JSON.stringify(report, " "))
	f.close()
	var n := 0
	for k in report:
		for c in report[k]:
			n += report[k][c].size()
	print("motion_audit: %d rigs, %d findings -> %s" % [keys.size(), n, out])
	quit()

func _audit(key: String, hero: bool, vp: Node) -> Dictionary:
	var res := {}
	var r := BoneRig.new()
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	r.setup(key, Vector2(j.canvas[0], j.canvas[1]))   # ds = 1: display px are rig px
	r.size = Vector2(j.canvas[0], j.canvas[1])
	vp.add_child(r)
	var f := 1.0 if hero else -1.0
	var mp0 := MotionPlayer.new()
	var sn := Motion.set_name_for(key, "hero" if hero else "foe")
	if not mp0.setup(sn, f, 0.0, r):
		r.queue_free()
		return {"_": ["no motion set"]}
	var B := r.bones()
	var rest_low := _lowest(r)
	var rest_bend := {}
	for ch in ARMS:
		if B.has(ch[0]) and B.has(ch[1]) and B.has(ch[2]):
			rest_bend[ch[1]] = _bend(r, ch)
	var props := []
	for b in B:
		if not STD.has(b) and B[b].parent != null and String(B[b].parent).begins_with("hand"):
			props.append(b)
	var kids := {}
	for b in B:
		if B[b].parent != null:
			if not kids.has(B[b].parent):
				kids[B[b].parent] = []
			kids[B[b].parent].append(b)
	var head_r := _head_box(r)
	for cn in mp0.set_d:
		if not mp0.has_clip(cn) or cn == "step":
			continue
		var mp := MotionPlayer.new()
		mp.setup(sn, f, 0.0, r)
		var c: Dictionary = mp.set_d[cn]
		var issues := []
		var dur := float(c.dur)
		if cn.begins_with("hit"):
			mp.play_hit(cn == "hit_heavy")
		elif not cn.begins_with("idle"):
			mp.play(cn)
		mp.dd = cn == "idle_dd"
		var n := int(ceil(dur * FPS)) + 3
		var worst := {"floor": 0.0, "joint": 0.0, "slide": 0.0, "snap": 0.0, "grip": 0.0, "neck": 0.0, "skull": 0.0}
		var at := {}
		var prev_ang := {}
		var foot_prev := {}
		var slide := {}
		var impact_i := int(round(float(c.get("impact", -1.0)) * dur * FPS))
		var aim := ""
		for i in n:
			mp.apply(r, 0.0 if i == 0 else 1.0 / FPS)
			var u := float(i) / (dur * FPS)
			var falling: bool = cn == "death" and u > 0.35
			# floor
			if not falling:
				var low := _lowest(r)
				for ln in low:
					var excess: float = low[ln] - max(rest_low.get(ln, 0.0), r.ground())
					if excess > worst.floor:
						worst.floor = excess
						at["floor"] = "f%d %s" % [i, ln]
			# joints
			for ch in ARMS:
				if rest_bend.has(ch[1]):
					var bd := _bend(r, ch)
					var r0: float = rest_bend[ch[1]]
					if abs(r0) > 4.0 and signf(bd) != signf(r0) and abs(bd) > worst.joint and not falling:
						worst.joint = abs(bd)
						at["joint"] = "f%d %s" % [i, ch[1]]
			# planted feet sliding
			if c.get("plant", false) and not falling:
				for ft in ["foot_n", "foot_f"]:
					if B.has(ft):
						var p := r.bone_point(ft)
						var gy: float = r.ground()
						if foot_prev.has(ft) and abs(p.y - foot_prev[ft].y) < 1.0 and p.y > gy - 30.0:
							slide[ft] = slide.get(ft, 0.0) + abs(p.x - foot_prev[ft].x)
						foot_prev[ft] = p
			# props snapping
			for b in props:
				var wa := rad_to_deg(r.world_angle(b))
				if prev_ang.has(b):
					var dv: float = abs(wrapf(wa - prev_ang[b], -180.0, 180.0))
					if dv > worst.snap:
						worst.snap = dv
						at["snap"] = "f%d %s" % [i, b]
				prev_ang[b] = wa
			# grips
			for g in mp.grips:
				if mp._let_go_w() > 0.0:
					continue   # the clip has let the hand go on purpose (the Pursuivant points or throws)
				var want: Vector2 = r.bone_xform(String(g.prop), {}) * (g.local as Vector2)
				if g.get("slide", false):
					want = mp._slid_grip(r, g, want)   # a hand that slides down the haft is judged where it slides to
				var hand := r.pivot_now("hand_" + String(g.side), {})
				var e := want.distance_to(hand)
				if e > worst.grip:
					worst.grip = e
					at["grip"] = "f%d %s" % [i, g.prop]
			# neck
			if B.has("head"):
				var hd: float = abs(float(r.angles.get("head", 0.0)))
				if hd > worst.neck and not falling:
					worst.neck = hd
					at["neck"] = "f%d" % i
			# a prop's tip through the skull
			if not head_r.is_empty():
				var hx := r.bone_xform("head", {})
				var inv := hx.affine_inverse()
				for b in props:
					var tip := r.bone_xform(b, {}) * _tip_of(mp, r, b, kids)
					var q := inv * tip
					var box: Rect2 = head_r.box
					var inner := box.grow(-box.size.x * 0.18)
					if inner.has_point(q) and not head_r.rest_inside.has(b):
						worst.skull += 1.0   # frames with a tip in the head (a one-frame pass in a fast swing is 1)
						if not at.has("skull"):
							at["skull"] = "f%d %s" % [i, b]
			# aim at the moment a blow lands
			if i == impact_i and String(c.get("fx", "")) in ["melee", "pierce"] and hero:
				var body_x: float = r.pivot_now("torso", {}).x if B.has("torso") else j.canvas[0] * 0.5
				var best := -INF
				var tips := props.duplicate()
				if tips.is_empty():
					tips = ["hand_f", "hand_n"]
				for b in tips:
					if B.has(b):
						best = max(best, (r.bone_xform(b, {}) * _tip_of(mp, r, b, kids)).x + (r.offset.x - r.base_offset.x))
				if best - body_x < 60.0:
					aim = "weapon only %.0f px in front of the torso at impact" % (best - body_x)
		for ft in slide:
			if slide[ft] > worst.slide:
				worst.slide = slide[ft]
				at["slide"] = ft
		var lim := {"floor": 4.0, "joint": 8.0, "slide": 6.0, "snap": 70.0, "grip": 6.0, "neck": 40.0, "skull": 0.5}
		for m in lim:
			if worst[m] > lim[m]:
				issues.append("%s %.1f (%s)" % [m, worst[m], at.get(m, "")])
		if aim != "":
			issues.append("aim: " + aim)
		if not issues.is_empty():
			res[cn] = issues
	r.queue_free()
	return res

var _used := {}   # layer name -> opaque rect of its art

## Lowest point (largest y) each layer reaches, in the rig's drawn space with the root transform (ds = 1).
func _lowest(r: BoneRig) -> Dictionary:
	var out := {}
	var root := r._root()
	var cache := {}
	for l in r.rig.layers:
		var t: Array = r.layer_tex.get(l.name, [])
		if t.is_empty() or t[0] == null or r.hide_layers.has(l.name) or not r.rig.bones.has(l.bone):
			continue   # (a layer on no bone is the floor shadow, drawn flat on the floor)
		var xf: Transform2D = root * r.bone_xform(String(l.bone), cache)
		# the opaque part of the layer, not its transparent margin
		if not _used.has(t[0]):
			var img: Image = t[0].get_image()
			if img != null and img.is_compressed():
				img = img.duplicate()
				img.decompress()
			_used[t[0]] = img.get_used_rect() if img != null else Rect2i(Vector2i.ZERO, Vector2i(t[0].get_size()))
		var ur: Rect2i = _used[t[0]]
		var p0 := Vector2(l.pos[0], l.pos[1]) + Vector2(ur.position)
		var sz := Vector2(ur.size)
		var low := -INF
		for c in [p0, p0 + Vector2(sz.x, 0), p0 + Vector2(0, sz.y), p0 + sz]:
			low = max(low, (xf * c).y)
		out[l.name] = low - (r.base_offset.y)
	return out

## Signed bend at a chain's middle joint, degrees.
func _bend(r: BoneRig, ch: Array) -> float:
	var c := {}
	var a := r.pivot_now(ch[0], c)
	var b := r.pivot_now(ch[1], c)
	var e := r.pivot_now(ch[2], c)
	return rad_to_deg((b - a).angle_to(e - b))

func _head_box(r: BoneRig) -> Dictionary:
	var B := r.bones()
	if not B.has("head"):
		return {}
	var lo := Vector2.INF
	var hi := -Vector2.INF
	for l in r.rig.layers:
		if String(l.bone) == "head":
			var t: Array = r.layer_tex.get(l.name, [])
			if t.is_empty() or t[0] == null:
				continue
			var p0 := Vector2(l.pos[0], l.pos[1])
			lo = Vector2(min(lo.x, p0.x), min(lo.y, p0.y))
			var p1: Vector2 = p0 + t[0].get_size()
			hi = Vector2(max(hi.x, p1.x), max(hi.y, p1.y))
	if lo == Vector2.INF:
		return {}
	var box := Rect2(lo, hi - lo)
	# props whose tip already sits over the head as drawn (a dagger raised behind it) are not counted
	var inside := {}
	for b in B:
		if B[b].parent != null and String(B[b].parent).begins_with("hand"):
			var p := Vector2(B[b].pivot[0], B[b].pivot[1])
			if box.grow(box.size.x * 0.1).has_point(p) or box.grow(box.size.x * 0.1).has_point(_tip_of(null, r, b, {})):
				inside[b] = true
	return {"box": box, "rest_inside": inside}

func _tip_of(mp: MotionPlayer, r: BoneRig, b: String, kids: Dictionary) -> Vector2:
	# the far end of the prop's art from its pivot
	var B := r.bones()
	var piv := Vector2(B[b].pivot[0], B[b].pivot[1])
	var best := piv
	for l in r.rig.layers:
		if String(l.bone) == b:
			var t: Array = r.layer_tex.get(l.name, [])
			if t.is_empty() or t[0] == null:
				continue
			var p0 := Vector2(l.pos[0], l.pos[1])
			var sz: Vector2 = t[0].get_size()
			for c in [p0, p0 + Vector2(sz.x, 0), p0 + Vector2(0, sz.y), p0 + sz]:
				if c.distance_to(piv) > best.distance_to(piv):
					best = c
	return best
