extends SceneTree
## The Abbey's people at their trades, as the player meets them (2026-12-31): each room for so many seconds, pointed at for the last three; "yard:<heading>" the yard from there.
## godot --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie out.avi --script res://tests/abbey_film.gd -- <seconds> <smithy,infirmarium,yard:165,...>
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_people"
	var a := OS.get_cmdline_user_args()
	root.size = Vector2i(1600, 1000)
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	var hub = m.hub
	if hub.title_ui:
		hub.title_ui.queue_free()
		hub.title_ui = null
	hub.visible = true
	hub.input_on = true
	hub._set_pan(0.0)
	Run.meta_load()
	Run.meta["panels_seen"] = ["smithy", "infirmarium", "almonry", "cellarium", "sacristy", "scriptorium", "chapter", "guesthouse"]
	Run.meta_save()
	var n := 0
	for w in String(a[1]).split(","):
		seed(5)
		if w.begins_with("yard"):
			hub.show_garth()
			hub.ring.set_heading(deg_to_rad(float(w.get_slice(":", 1))))
		else:
			hub.show_room(w)
		print(w, " ", Engine.get_process_frames())
		var t := int(float(a[0]) * 30.0)
		for k in t:
			await process_frame
			if k == t - 90 and not w.begins_with("yard"):
				for q in hub.keepers:
					q.attending = true
		n += t
	quit()
