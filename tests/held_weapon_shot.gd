extends SceneTree
## The weapons a hero can be given, in the fist (scripts/held_weapon.gd; the setting is switched on for this test only).
##   godot --path . --rendering-driver opengl3 --script res://tests/held_weapon_shot.gd -- <outdir> poses <rig,rig> <weapon,weapon|own>   every motion, one sheet a rig and weapon
##   ... -- <outdir> film <rig> <weapon> <clip+clip>                one motion frame by frame at 60 a second, <clip>_NNN.png, on grey
##   ... -- <outdir> fight <weapon> <path or -> <room> [room ...]  a real fight in each room, the first hero one of the weapon's calling who wears it
##   ... -- <outdir> blow <weapon> <path or -> <room> <clip>       the same fight, that hero's motion frame by frame, with the drawing order and what flies
var a: PackedStringArray
var out := ""

func _initialize() -> void:
	SaveIO.dir = "user://test_saves"
	a = OS.get_cmdline_user_args()
	out = a[0]
	DirAccess.make_dir_recursive_absolute(out)
	if a[1] == "stills":   # art/process/render/film.sh: another window or renderer on a GitHub machine
		OS.set_environment("SHOT_SIZE", a[2])
		if OS.get_environment("FRAMES") == "":
			OS.set_environment("FRAMES", "40")
		var what := OS.get_environment("HELD") if OS.get_environment("HELD") != "" else "blow w_templar_hammer - foundry_floor:75 overhead"   # what would stand after <outdir>; several with ;
		for w in what.split(";", false):
			a = PackedStringArray([a[0]]) + w.strip_edges().split(" ", false)
			await _do()
	else:
		await _do()
	quit()

func _do() -> void:
	out = a[0]
	if a[1] == "blow":
		out = out.path_join("%s_%s" % [a[2], a[5]])
		DirAccess.make_dir_recursive_absolute(out)
	match String(a[1]):
		"poses":
			for r in a[2].split(","):
				for w in a[3].split(","):
					await _poses(r, w)
		"film":
			await _film(a[2], a[3], a[4])
		_:
			await _fights()

func _figure(key: String, weapon: String, tile: Vector2i, floor_y: float, x: float, sc: float) -> Array:
	var vp := SubViewport.new()
	vp.size = tile
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(vp)
	var bg := ColorRect.new()
	bg.color = Color(0.44, 0.435, 0.42)
	bg.size = Vector2(tile)
	vp.add_child(bg)
	var gl := ColorRect.new()
	gl.color = Color(0.3, 0.29, 0.27)
	gl.size = Vector2(tile.x, 2)
	gl.position = Vector2(0, floor_y)
	vp.add_child(gl)
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	var r := BoneRig.new()
	r.setup(key, Vector2(j.canvas[0], j.canvas[1]) * sc)
	if weapon != "own":
		r.hold(HeldWeapon.entry(weapon, key))
	r.size = Vector2(tile)
	r.base_offset = Vector2(x - float(j.canvas[0]) * 0.5 * sc, floor_y - float(j.ground) * sc)
	r.offset = r.base_offset
	vp.add_child(r)
	var mp := MotionPlayer.new()
	mp.setup(Motion.set_name_for(key, "hero"), 1.0, 0.0, r)
	if weapon != "own":
		mp.stand_in(HeldWeapon.entry(weapon, key).get("swap", {}))
	return [vp, r, mp]

## A calling's attacks and gestures, each once, with what a given weapon plays in their place.
func _clips(mp: MotionPlayer) -> Array:
	var out := []
	for sl in mp.set_d.get("slots", {}):
		for n in mp.set_d.slots[sl]:
			var c := String(mp.set_d.get("swap", {}).get(n, n))
			if not out.has(c) and mp.has_clip(c):
				out.append(c)
	for n in ["bottle_swing", "hit_heavy", "death"]:
		if mp.has_clip(n):
			out.append(n)
	return out

func _poses(key: String, weapon: String) -> void:
	var tile := Vector2i(430, 420)
	var f := _figure(key, weapon, tile, 392.0, 200.0, 0.62)
	var vp: SubViewport = f[0]
	var r: BoneRig = f[1]
	var mp: MotionPlayer = f[2]
	var clips := _clips(mp)
	var C := 6
	var o := Image.create(tile.x * C, tile.y * clips.size(), false, Image.FORMAT_RGB8)
	for ci in clips.size():
		mp.act = {}
		mp.hit = {}
		mp.t_idle = 0.0
		for k in 20:
			mp.apply(r, 1.0 / 60.0)
		var c: Dictionary = mp.set_d[clips[ci]]
		var dur := float(c.dur)
		if String(clips[ci]).begins_with("hit"):
			mp.play_hit(true)
		else:
			mp.play(clips[ci])
		var imp := float(c.get("impact", 0.5))
		var at := [imp * 0.55, imp * 0.8, imp * 0.92, imp, imp + 0.08, imp + (1.0 - imp) * 0.55] if clips[ci] != "death" else [0.1, 0.2, 0.4, 0.6, 0.8, 0.98]
		var i := 0
		for fr in int(dur * 60.0) + 1:
			mp.apply(r, 0.0 if fr == 0 else 1.0 / 60.0)
			while i < C and fr >= int(float(at[i]) * dur * 60.0):
				await process_frame
				await process_frame
				var im := vp.get_texture().get_image()
				im.convert(Image.FORMAT_RGB8)
				o.blit_rect(im, Rect2i(Vector2i.ZERO, tile), Vector2i(i * tile.x, ci * tile.y))
				i += 1
	o.save_jpg(out.path_join("%s_%s.jpg" % [key, weapon]), 0.88)
	print(key, " ", weapon, " ", " ".join(clips))
	vp.queue_free()
	await process_frame

func _film(key: String, weapon: String, clip: String) -> void:
	var f := _figure(key, weapon, Vector2i(960, 900), 850.0, 400.0, 1.4)
	var mp: MotionPlayer = f[2]
	for k in 20:
		mp.apply(f[1], 1.0 / 60.0)
	for part in clip.split("+"):   # several motions one after the other
		mp.play(part)
		for fr in int(float(mp.set_d[part].dur) * 60.0) + 12:
			mp.apply(f[1], 1.0 / 60.0)
			await process_frame
			await process_frame
			(f[0] as SubViewport).get_texture().get_image().save_png(out.path_join("%s_%03d.png" % [part, fr]))

func _fights() -> void:
	var wh := (OS.get_environment("SHOT_SIZE") if OS.get_environment("SHOT_SIZE") != "" else "1600x900").split("x")
	root.size = Vector2i(int(wh[0]), int(wh[1]))
	Tutor.quiet = true
	UiStyle.settings["held_weapons"] = OS.get_environment("HELD_OFF") == ""
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.set_enabled(false)
	UiStyle.settings["held_weapons"] = OS.get_environment("HELD_OFF") == ""   # the game has read its settings file by now
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.visible = false
	m.gauntlet = true
	m.carry = {}
	m.run_mode = false
	var cls := String(a[2]).get_slice(":", 1) if String(a[2]).begins_with("own:") else String(Data._load_json(HeldWeapon.FILE).get(a[2], {"rigs": {"bulwark": 0}}).rigs.keys()[0])
	m.party = [cls] + ["vessel", "billman", "oracle"].filter(func(c): return c != cls).slice(0, 2)
	for word in a.slice(4, 5 if a[1] == "blow" else a.size()):
		var room := String(word).get_slice(":", 0)   # room:N takes encounter N
		var enc := 3
		for i in Data.ENCOUNTERS.size():
			if Data.ENCOUNTERS[i].get("room", "") == room:
				enc = i
		if String(word).contains(":"):
			enc = int(String(word).get_slice(":", 1))
		var e: Dictionary = Data.ENCOUNTERS[enc].duplicate()
		e.room = room
		m.encounter_idx = enc
		m.s = Combat.new_state(m.party, e.enemies, 1000 + enc * 17)
		Run.r = {"heroes": [{"gear": {"weapon": {"id": a[2], "runes": []}}}]} if not String(a[2]).begins_with("own") else {}
		m.s.heroes[0]["run_index"] = 0
		m.s.heroes[0].st.spanned = 1 if cls == "pursuivant" else 0   # a given bow begins a fight Spanned
		m.s.heroes[0]["sub"] = "" if a[3] == "-" else a[3]
		m._begin_fight(e)
		for k in 45:
			await process_frame
		if a[1] != "blow":
			root.get_texture().get_image().save_jpg(out.path_join("%s_%s%s.jpg" % [room, a[2], "" if a[3] == "-" else "_" + a[3]]), 0.93)
			print("saved ", room)
			continue
		var v: UiUnit = m.unit_views[m.s.heroes[0].id]
		for turn in maxi(1, int(OS.get_environment("TIMES"))):   # the same blow again and again in one fight
			print("blow ", a[2], " ", a[5])
			var res := v.play_clip(a[5])
			var foe: UiUnit = m.unit_views[m.s.enemies[0].id]
			m._motion_fx(res, v, [foe], "hit", "")
			if String(res.fx) in ["melee", "crush", "pierce"]:
				create_timer(float(res.impact)).timeout.connect(foe.play_hit.bind(String(res.fx) == "crush"))   # as the fight's own events do
			for fr in int(OS.get_environment("FRAMES")) if OS.get_environment("FRAMES") != "" else 84:
				await process_frame
				root.get_texture().get_image().save_jpg(out.path_join("blow_%03d.jpg" % fr), 0.93)
				if OS.get_environment("SLOW") != "":
					OS.delay_msec(int(OS.get_environment("SLOW")))   # frames as long as on a weak machine
	m.queue_free()
	await process_frame
