extends SceneTree
## How far any part of a figure goes under the floor in its own blows, played by the game's own player (docs/ANIMATION_LESSONS.md rule 48): a crouch that looks right on a drawn sheet may put a paw through it.
## godot --headless --path . --script res://tests/floor_check.gd -- <foe> ...      prints clip, share of it, part, rig px; quiet when nothing is deeper than DEEP
const DEEP := 12.0
const HELD := 34.0      # what a hand holds may cut into the floor on its way past (Cole, 2026-12-30: "be more lenient with ground clipping")
const BODY := ["head", "jaw", "neck", "leg", "shin", "foot", "thigh", "pelvis", "spine", "body", "hand", "arm", "tail", "claw", "torso", "wing"]
func _initialize() -> void:
	var total := 0
	for key in OS.get_cmdline_user_args():
		var j: Dictionary = Data._load_json(BoneRig.path_for(key))
		var d: Dictionary = Data._load_json("res://data/motions/foe_%s.json" % key)
		for clip in _uniq(d.get("intents", {}).values()):
			var rig := BoneRig.new()
			rig.setup(key, Vector2(j.canvas[0], j.canvas[1]))
			rig.base_offset = Vector2.ZERO
			root.add_child(rig)
			var mp := MotionPlayer.new()
			mp.setup(Motion.set_name_for(key, "foe"), Motion.faces(key), 0.0, rig)
			for i in 10:
				mp.apply(rig, 1.0 / 30)
			var was := {}
			for b in rig.bones():
				was[b] = maxf(mp._low_of(rig, b) - rig.offset.y, rig.ground() * rig.ds)
			if not mp.has_clip(clip):
				continue
			mp.play(clip)
			var worst := {}
			for i in 90:
				if mp.act.is_empty():
					break
				var u := float(mp.act.t) / float(mp.act.clip.dur)
				mp.apply(rig, 1.0 / 30)
				for b in rig.bones():
					var deep: float = (mp._low_of(rig, b) - float(was[b])) / rig.ds
					if deep > (DEEP if BODY.any(func(w): return String(b).contains(w)) else HELD) and deep > float(worst.get(b, [0.0])[0]):
						worst[b] = [deep, u]
			rig.queue_free()
			var out := []
			for b in worst:
				if not _hung(d, b):
					out.append("%s %d at %.2f" % [b, worst[b][0], worst[b][1]])
			if not out.is_empty():
				total += 1
				print("%-24s %-14s %s" % [key, clip, ", ".join(out)])
	print(total, " clips with something under the floor")
	quit()

func _uniq(a: Array) -> Array:
	var o := []
	for x in a:
		if not o.has(x):
			o.append(x)
	return o

func _hung(d: Dictionary, b: String) -> bool:
	return d.get("dyn", {}).has(b) or d.get("tether", {}).has(b)
