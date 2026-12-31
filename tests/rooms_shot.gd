extends SceneTree
## Real fights in the given rooms, one picture each: godot --path . --script res://tests/rooms_shot.gd -- <outdir> <room> [room ...]
## A room is shown with the last encounter that names it (its hardest); room:N takes encounter number N instead.
func _initialize() -> void:
	SaveIO.dir = "user://test_saves"
	var a := OS.get_cmdline_user_args()
	root.size = Vector2i(1600, 900)
	if OS.get_environment("SHOT_SIZE") != "":   # e.g. 1920x1200, with a screen of that size: the window fills it (scripts/stage.gd)
		var wh := OS.get_environment("SHOT_SIZE").split("x")
		root.size = Vector2i(int(wh[0]), int(wh[1]))
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	m.party = Array(OS.get_environment("PARTY").split(",")) if OS.get_environment("PARTY") != "" else ["bulwark", "hexweaver", "vessel"]
	if a.size() > 1 and a[1] == "stills":   # art/process/render/film.sh: the rooms come in ROOMS=a,b,c
		DirAccess.make_dir_recursive_absolute(a[0])
		a = PackedStringArray([a[0]]) + OS.get_environment("ROOMS").split(",")
	for w in a.slice(1):
		var room: String = w.get_slice(":", 0)
		var enc := -1
		if w.contains(":"):
			enc = int(w.get_slice(":", 1))
		else:
			for i in Data.ENCOUNTERS.size():
				if Data.ENCOUNTERS[i].get("room", "") == room:
					enc = i
		if enc < 0:
			enc = 3
			Data.ENCOUNTERS[enc]["room"] = room
		m._start_encounter(enc)
		m.hub.visible = false
		for k in 40:
			await process_frame
		root.get_texture().get_image().save_png(a[0].path_join(room + ".png"))
		print("saved ", room, " encounter ", enc)
	quit()
