extends SceneTree
## Fights for judging figures in rooms: godot --script res://tests/scene_shot.gd -- <outdir> <room[:foe,foe,foe]> ...
## The company is Bulwark, Hexweaver, Vessel; the foes are the room's own hardest encounter, or those named. Motion is stopped at a
## fixed time, so two runs give the same picture and can be compared point by point. HIDE_UI=1 leaves only the room and the figures.
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_scene"
	var a := OS.get_cmdline_user_args()
	root.size = Vector2i(1600, 1000)
	if OS.get_environment("SHOT_SIZE") != "":
		var wh := OS.get_environment("SHOT_SIZE").split("x")
		root.size = Vector2i(int(wh[0]), int(wh[1]))
	seed(7)
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	var ps := OS.get_environment("PARTY")
	m.party = Array(ps.split(",")) if ps != "" else ["bulwark", "hexweaver", "vessel"]
	for w in a.slice(1):
		var room: String = w.get_slice(":", 0)
		var enc := 3
		for i in Data.ENCOUNTERS.size():
			if Data.ENCOUNTERS[i].get("room", "") == room:
				enc = i
		if w.contains(":"):
			Data.ENCOUNTERS[enc]["enemies"] = Array(w.get_slice(":", 1).split(","))
		Data.ENCOUNTERS[enc]["room"] = room
		seed(7)
		m._start_encounter(enc)
		m.hub.visible = false
		for k in 30:
			await process_frame
		if OS.get_environment("PARTS") != "":   # the same picture with the parts of the stage light laid on one after another
			var steps := [{"rim_k": 0.0, "air_k": 0.0, "grade_k": 0.0, "front_y": Vector2(9000, 9001)}, {"rim_k": 1.0}, {"front_y": null}, {"air_k": 1.0, "grade_k": 1.0}]
			for n in steps.size():
				for w2 in RoomLight.mats:
					var mm = w2.get_ref()
					if mm:
						for k in steps[n]:
							if steps[n][k] == null:
								StageLight.push(mm)
							else:
								mm.set_shader_parameter(k, steps[n][k])
				m.stage_floor.visible = n >= 2
				for k in 3:
					await process_frame
				root.get_texture().get_image().save_png(a[0].path_join("%s_part%d.png" % [room, n + 1]))
		root.get_texture().get_image().save_png(a[0].path_join(room + ".png"))
		print("saved ", room, " encounter ", enc, " ", Data.ENCOUNTERS[enc].enemies, "  draw calls ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME))
	quit()
