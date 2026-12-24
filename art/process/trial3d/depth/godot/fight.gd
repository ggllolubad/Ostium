extends SceneTree
# fight.gd -- <outdir> still|film    DEPTH3D=1 for the figure with depth. The same fight, the same dice.
var m
var fr := 0
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	SaveIO.dir = "user://test_saves_depth3d" + OS.get_environment("DEPTH3D")
	var wh := OS.get_environment("SHOT_SIZE").split("x") if OS.get_environment("SHOT_SIZE") != "" else PackedStringArray(["1920", "1200"])
	root.size = Vector2i(int(wh[0]), int(wh[1]))
	UiStyle.load_fonts()
	seed(7)
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Run.meta = {"runs": 5, "crypt_done": true, "fought": true}
	Tutor.quiet = true
	seed(7)
	m.party = ["bulwark", "hexweaver", "elementalist"]
	Data.ENCOUNTERS[3]["enemies"] = ["barrow_thane", "mold_wight", "court_fool"]
	Data.ENCOUNTERS[3]["room"] = OS.get_environment("ROOM") if OS.get_environment("ROOM") != "" else "barrow_hall"
	m._start_encounter(3)
	m.hub.visible = false
	var e = m.s.enemies
	var v = m.unit_views[e[0].id]
	if OS.get_environment("DEPTH3D") == "1":
		v.bone.get_script().floor_mat = m.stage_floor.material
	if a[1] == "still":
		for i in 75:
			await process_frame
		for t in (Array(a.slice(2)).map(func(q): return float(q)) if a.size() > 2 else [0.0]):
			if v.bone.get("turn") != null:
				v.bone.turn = t
			for i in 3:
				await process_frame
			await RenderingServer.frame_post_draw
			root.get_texture().get_image().save_png("%s/room_%s%s.png" % [a[0], "depth" if OS.get_environment("DEPTH3D") == "1" else "now", "" if t == 0.0 else "_%d" % int(t)])
			print("saved ", v.get_global_rect(), " ", v.bone.get_global_transform())
		if OS.get_environment("LIGHT") != "":
			var p := Vector2(float(OS.get_environment("LIGHT").split(",")[0]), float(OS.get_environment("LIGHT").split(",")[1]))
			RoomLight.fx_set("pass", p, Color(1.0, 0.62, 0.28), 2.6, 460.0)
			for i in 4:
				await process_frame
			await RenderingServer.frame_post_draw
			root.get_texture().get_image().save_png("%s/room_%s_light.png" % [a[0], "depth" if OS.get_environment("DEPTH3D") == "1" else "now"])
		quit()
		return
	for i in 60:
		await process_frame
	print("FILM starts at frame ", Engine.get_frames_drawn())
	var c: Vector2 = v.get_global_rect().get_center()
	for i in 186:
		var t := i / 30.0
		if v.bone.get("turn") != null:   # a slow turn while he waits, and again under the light
			v.bone.turn = 9.0 * sin(TAU * clampf(t / 1.9, 0, 1)) if t < 1.9 else (-7.0 * sin(PI * clampf((t - 3.9) / 2.2, 0, 1)) if t > 3.9 else 0.0)
		if i == 57:
			v.play_clip("strike")
		if t >= 3.7:
			var u := clampf((t - 3.7) / 2.3, 0, 1)
			RoomLight.fx_set("pass", Vector2(c.x - 330.0 + 660.0 * u, c.y - 30.0 - 60.0 * sin(PI * u)), Color(1.0, 0.62, 0.28), 2.6 * sin(PI * clampf(u, 0.03, 0.97)), 460.0)
		await RenderingServer.frame_post_draw
		var w := float(root.size.x) / 1600.0
		var im: Image = root.get_texture().get_image().get_region(Rect2i(int((c.x - 372.0) * w), int(112.0 * w), 1200, 1120))
		im.save_jpg("%s/f%03d.jpg" % [a[0], i], 0.96)
		await process_frame
	quit()
