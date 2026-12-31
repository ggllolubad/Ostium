extends SceneTree
# What swings on a figure, in the game's own physics: every bone MotionPlayer takes for a loose one, and how far it goes from hanging as drawn, over every motion.
# godot --headless --path . --script res://tests/loose_check.gd -- <rig key> ...      (art/process/solid/look.sh loose <key> ...)
# A bone the rig lists under "loose" that is not swung is named NOT SWUNG: its JSON has no "dyn" (art/party/solid/rig_out.py, loose=).
const FPS := 60.0
func _initialize() -> void:
	for key in OS.get_cmdline_user_args():
		_one(key)
	quit()
func _one(key: String) -> void:
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	var r := BoneRig.new()
	r.setup(key, Vector2(j.canvas[0], j.canvas[1]))
	r.size = Vector2(620, 560)
	root.add_child(r)
	var mp := MotionPlayer.new()
	if not mp.setup(Motion.set_name_for(key, "hero"), 1.0, 0.0, r):
		print("saved ", key, ": NO MOTION")
		return
	var most := {}
	for b in mp.dyn:
		most[b] = [0.0, 0.0, "", ""]
	var clips := []
	for k in mp.set_d:
		if mp.has_clip(k) and not String(k).begins_with("idle") and not clips.has(k):
			clips.append(k)
	for cn in clips:
		mp.act = {}
		mp.hit = {}
		if String(cn).begins_with("hit"):
			mp.play_hit(cn == "hit_heavy")
		else:
			mp.play(cn)
		for i in int((float(mp.set_d[cn].dur) + 0.8) * FPS):
			mp.apply(r, 1.0 / FPS)
			for b in most:
				var a := float(r.angles.get(b, 0.0))
				if a < most[b][0]:
					most[b][0] = a
					most[b][2] = cn
				if a > most[b][1]:
					most[b][1] = a
					most[b][3] = cn
	for b in most:
		print("saved %s %s: %+.0f (%s) to %+.0f (%s), holds to %.0f" % [key, b, most[b][0], most[b][2], most[b][1], most[b][3], float(mp.dyn[b].p.max)])
	for b in j.get("loose", {}):
		if not mp.dyn.has(b):
			print("saved ", key, " ", b, " NOT SWUNG")
