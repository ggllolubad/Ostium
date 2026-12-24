extends SceneTree
## The weapons a hero can be given, in the fist (scripts/held_weapon.gd; the setting is switched on for this test only).
##   godot --path . --rendering-driver opengl3 --script res://tests/held_weapon_shot.gd -- <outdir> poses <rig,rig> <weapon,weapon|own>   every motion, one sheet a rig and weapon
##   ... -- <outdir> film <rig> <weapon> <clip>                    one motion frame by frame at 60 a second, <clip>_NNN.png, on grey
##   ... -- <outdir> fight <weapon> <path or -> <room> [room ...]  a real fight in each room, first hero a Bulwark with that weapon
##   ... -- <outdir> blow <weapon> <path or -> <room> <clip>       the same fight, the Bulwark's blow frame by frame
var a: PackedStringArray
var out := ""

func _initialize() -> void:
	SaveIO.dir = "user://test_saves"
	a = OS.get_cmdline_user_args()
	out = a[0]
	DirAccess.make_dir_recursive_absolute(out)
	if a[1] == "stills":   # art/process/render/film.sh: another window or renderer on a GitHub machine
		OS.set_environment("SHOT_SIZE", a[2])
		OS.set_environment("FRAMES", "40")
		a = PackedStringArray([out, "blow", "w_templar_hammer", "-", "foundry_floor:75", "overhead"])
	match String(a[1]):
		"poses":
			for r in a[2].split(","):
				for w in a[3].split(","):
					await _poses(r, w)
		"film":
			await _film(a[2], a[3], a[4])
		_:
			await _fights()
	quit()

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
	return [vp, r, mp]

func _poses(key: String, weapon: String) -> void:
	var tile := Vector2i(430, 400)
	var f := _figure(key, weapon, tile, 372.0, 190.0, 0.62)
	var vp: SubViewport = f[0]
	var r: BoneRig = f[1]
	var mp: MotionPlayer = f[2]
	var clips := ["overhead", "wide_swing", "rally", "taunt", "door_bash", "brace", "interpose", "hit_heavy", "death"]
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
	print(key, " ", weapon)
	vp.queue_free()
	await process_frame

func _film(key: String, weapon: String, clip: String) -> void:
	var f := _figure(key, weapon, Vector2i(960, 900), 850.0, 400.0, 1.4)
	var mp: MotionPlayer = f[2]
	for k in 20:
		mp.apply(f[1], 1.0 / 60.0)
	mp.play(clip)
	for fr in int(float(mp.set_d[clip].dur) * 60.0) + 12:
		mp.apply(f[1], 1.0 / 60.0)
		await process_frame
		await process_frame
		(f[0] as SubViewport).get_texture().get_image().save_png(out.path_join("%s_%03d.png" % [clip, fr]))

func _fights() -> void:
	var wh := (OS.get_environment("SHOT_SIZE") if OS.get_environment("SHOT_SIZE") != "" else "1600x900").split("x")
	root.size = Vector2i(int(wh[0]), int(wh[1]))
	Tutor.quiet = true
	UiStyle.settings["held_weapons"] = true
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.set_enabled(false)
	UiStyle.settings["held_weapons"] = true   # the game has read its settings file by now
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.visible = false
	m.gauntlet = true
	m.carry = {}
	m.run_mode = false
	m.party = ["bulwark", "hexweaver", "vessel"]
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
		Run.r = {"heroes": [{"gear": {"weapon": {"id": a[2], "runes": []}}}]} if a[2] != "own" else {}
		m.s.heroes[0]["run_index"] = 0
		m.s.heroes[0]["sub"] = "" if a[3] == "-" else a[3]
		m._begin_fight(e)
		for k in 45:
			await process_frame
		if a[1] != "blow":
			root.get_texture().get_image().save_png(out.path_join("%s_%s%s.png" % [room, a[2], "" if a[3] == "-" else "_" + a[3]]))
			print("saved ", room)
			continue
		var v: UiUnit = m.unit_views[m.s.heroes[0].id]
		v.mp.play(a[5])
		for fr in int(OS.get_environment("FRAMES")) if OS.get_environment("FRAMES") != "" else 66:
			await process_frame
			root.get_texture().get_image().save_png(out.path_join("blow_%03d.png" % fr))
