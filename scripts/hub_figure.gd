class_name HubFigure
extends Node
## A hero at rest in the Abbey (2026-12-02). The company no longer stands in its fight stance at home: each hero takes
## one of their calling's poses at ease (data/hub_poses.json, solved by tools/art/hub_poses.py so the feet stay on the
## ground) and lives in it: breathing, a slow sway, and now and then a look round or a shift of weight.
## Drives a BoneRig drawn into a SubViewport that keeps rendering.

static var POSES: Dictionary = {}

var bone: BoneRig
var pose: Dictionary = {}
var base_off := Vector2.ZERO
var k := 1.0                 # display px per rig px
var t := 0.0
var phase := 0.0
var fidget := {}             # {kind, t, dur, amt}
var next_fidget := 4.0
var act := ""                # what this hero is doing at the fire: sit, kneel, warm, map, pray ("" = standing at ease)
var extra := {}              # the act's own additions to the standing pose (bone -> degrees)

static func pose_for(rig_key: String, hero_id: String) -> Dictionary:
	if POSES.is_empty():
		POSES = Data._load_json("res://data/hub_poses.json")
	var list: Array = POSES.get(rig_key, [])
	if list.is_empty():
		return {}
	return list[absi(hash(hero_id)) % list.size()]

## Standing acts lay these over the calling's at-ease pose: warming at the brazier leans in a little, the map bends
## the hero over the crate, praying bows the head.
const STAND_ACTS := {"warm": {"torso": 3.0, "head": 5.0}, "map": {"torso": 11.0, "head": 18.0}, "pray": {"torso": 4.0, "head": 20.0}}

func setup(b: BoneRig, rig_key: String, hero_id: String, scale_k: float, act_name := "") -> void:
	bone = b
	k = scale_k
	base_off = b.base_offset
	pose = pose_for(rig_key, hero_id)
	act = act_name
	if act == "sit" or act == "kneel":
		var acts: Dictionary = POSES.get("_acts", {}).get(rig_key, {})
		if acts.has(act) and ["alchemist", "duelist", "hexweaver"].has(rig_key.split("__")[0]):
			pose = acts[act]
		else:
			act = "warm" if act == "sit" else "pray"
	extra = STAND_ACTS.get(act, {})
	phase = float(absi(hash(hero_id)) % 1000) / 1000.0 * TAU
	next_fidget = 3.0 + fmod(phase * 7.0, 6.0)
	_apply()

func _process(delta: float) -> void:
	t += delta
	next_fidget -= delta
	if fidget.is_empty() and next_fidget <= 0.0:
		var kinds := ["look", "look", "shift", "settle"]
		match act:
			"sit", "warm": kinds = ["look", "lean", "lean", "settle"]       # leaning in to the heat, looking up now and then
			"kneel", "pray": kinds = ["raise", "settle", "settle"]          # still at prayer; now and then the eyes go up to the cross
			"map": kinds = ["raise", "raise", "settle", "lean"]             # looking up from the map to the others, back down
		fidget = {"kind": kinds[randi() % kinds.size()], "t": 0.0, "dur": randf_range(2.2, 3.6), "amt": randf_range(0.6, 1.0) * (1.0 if randf() < 0.5 else -1.0)}
		next_fidget = randf_range(6.0, 12.0)
	if not fidget.is_empty():
		fidget.t += delta
		if fidget.t >= fidget.dur:
			fidget = {}
	_apply()

func _apply() -> void:
	if bone == null:
		return
	var ang: Dictionary = (pose.get("angles", {}) as Dictionary).duplicate()
	for b in extra:
		ang[b] = float(ang.get(b, 0.0)) + float(extra[b])
	var tt := t + phase
	# breathing and a slow sway: the chest rises, the head follows a beat behind
	ang["torso"] = float(ang.get("torso", 0.0)) + 0.7 * sin(tt * 1.05)
	ang["head"] = float(ang.get("head", 0.0)) + 1.1 * sin(tt * 0.8 + 0.9)
	for b in ["upperarm_n", "upperarm_f"]:
		if ang.has(b) or bone.bones().has(b):
			ang[b] = float(ang.get(b, 0.0)) + 0.9 * sin(tt * 1.05 + (0.4 if b.ends_with("n") else 1.1))
	var lean := float(pose.get("lean", 0.0))
	var off := Vector2(0, float(pose.get("offset_y", 0.0)) * k)
	if not fidget.is_empty():
		var p: float = fidget.t / fidget.dur
		var env: float = smoothstep(0.0, 0.25, p) * (1.0 - smoothstep(0.7, 1.0, p))
		match String(fidget.kind):
			"look":     # turns the head away and back, as if at a sound across the garth
				ang["head"] = float(ang["head"]) - 9.0 * env * float(fidget.amt)
			"lean":     # in towards the fire (or down over the map)
				ang["torso"] = float(ang["torso"]) + 4.0 * env
				ang["head"] = float(ang["head"]) + 3.0 * env
			"raise":    # head and shoulders up: to the cross, or to the others round the map
				ang["torso"] = float(ang["torso"]) - (8.0 if act == "map" else 2.0) * env
				ang["head"] = float(ang["head"]) - (20.0 if act == "map" else 14.0) * env
			"shift":    # weight onto the other foot
				lean += 1.4 * env * float(fidget.amt)
				ang["torso"] = float(ang["torso"]) - 2.0 * env * float(fidget.amt)
			"settle":   # a deeper breath, shoulders dropping after it
				ang["torso"] = float(ang["torso"]) + 2.2 * sin(p * PI)
				off.y += 1.5 * k * sin(p * PI)
	bone.angles = ang
	bone.lean = lean
	bone.offset = base_off + off
	bone.squash = 1.0 + 0.007 * sin(tt * 1.05)
	bone.queue_redraw()
