extends SceneTree
## Films a fight room as it stands, its own movement only: the figures wait, nobody strikes.
## godot --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie out.avi --script res://tests/room_film.gd -- <seconds a room> <room,room,...> [foes csv] [cast: water,...]
## With OUT=<folder> and ROOMS_STILL=1: only two pictures of each, half a second apart.
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	SaveIO.dir = "user://test_saves_film"
	root.size = Vector2i(1600, 1000)
	seed(5)
	Tutor.quiet = true
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.set_enabled(false)
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.visible = false
	m.gauntlet = true
	m.carry = {}
	m.party = ["bulwark", "elementalist", "duelist"]
	var foes := Array((a[2] if a.size() > 2 and a[2] != "" else "thrall,barnacle_knight,siren").split(","))
	var first := true
	for room in a[1].split(","):
		var idx := 0
		for i in Data.ENCOUNTERS.size():
			if Data.ENCOUNTERS[i].get("room", "") == room:
				idx = i
		if first:
			Data.ENCOUNTERS[idx]["enemies"] = foes
			m._start_encounter(idx)
			first = false
		m._set_room(room)
		m.refresh_all()
		print("room %s %d" % [room, Engine.get_process_frames()])
		if OS.get_environment("ROOMS_STILL") != "":
			for k in 2:
				for j in 16:
					await process_frame
				await RenderingServer.frame_post_draw
				root.get_texture().get_image().save_jpg("%s/%s_%d.jpg" % [OS.get_environment("OUT"), room, k], 0.92)
			continue
		for k in int(float(a[0]) * float(OS.get_environment("FPS") if OS.get_environment("FPS") != "" else "30")):
			await process_frame
	quit()
