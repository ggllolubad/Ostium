extends SceneTree
## What the game's own player makes of a hero's clip, picture by picture (physics, feet, floor and ground included). When a mend changes nothing in a film, ask here before a third.
## godot --headless --path . --script res://tests/hero_trace.gd -- <rig key> <clip> <every n pictures> <bone> ...        REACH=300: he runs up to a foe so far off, as in a fight; AFTER=<clip>: played before it
## A line: the moment | off (px, his whole figure) | pel | sunk | and for each bone: a = its angle as it stands on the screen, k = the angle set, s = its shift, h = how far its lowest point is over the floor (rig px; under it: minus)
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var key := String(a[0])
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	var rig := BoneRig.new()
	rig.setup(key, Vector2(j.canvas[0], j.canvas[1]))
	rig.base_offset = Vector2.ZERO
	root.add_child(rig)
	var mp := MotionPlayer.new()
	mp.setup(Motion.set_name_for(key, "hero"), Motion.faces(key), 0.0, rig)
	for i in 20:
		mp.apply(rig, 1.0 / 30.0)
	var far := float(OS.get_environment("REACH")) if OS.get_environment("REACH") != "" else 0.0
	for before in OS.get_environment("AFTER").split(",", false):      # AFTER=riposte: what he has just done
		mp.play(before)
		mp.reach_px = far if mp.goes() else 0.0
		for i in 300:
			mp.apply(rig, 1.0 / 30.0)
			if mp.act.is_empty():
				break
	mp.play(a[1])
	mp.reach_px = far if mp.goes() else 0.0
	for i in 400:
		if mp.act.is_empty() or float(mp.act.t) > float(mp.act.clip.dur) * 1.02:
			break
		mp.apply(rig, 1.0 / 30.0)
		if mp.act.is_empty() or i % int(a[2]) != 0:
			continue
		var line := ""
		for b in a.slice(3):
			if rig.bones().has(b):
				line += " | %s a%.0f k%.0f s%.0f,%.0f h%.0f" % [b, rad_to_deg(rig.world_angle(b)) + rig.lean, rig.angles.get(b, 0.0), rig.shifts.get(b, Vector2.ZERO).x, rig.shifts.get(b, Vector2.ZERO).y, (rig.ground() * rig.ds - mp._low_of(rig, b)) / rig.ds]
		print("T %3d %.3f off %.0f,%.1f sunk %.1f lean %.0f%s" % [i, float(mp.act.t) / float(mp.act.clip.dur), rig.offset.x / rig.ds, rig.offset.y / rig.ds, mp._sunk, rig.lean, line])
	quit()
