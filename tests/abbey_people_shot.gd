extends SceneTree
## The Abbey's live people for judging their light: each keeper in the room, and the yard looked at from several headings.
## godot --script res://tests/abbey_people_shot.gd -- <outdir> [smithy ... | yard]      OSTIUM_STAGE=0 for the look before 2026-12-23
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_people"
	var a := OS.get_cmdline_user_args()
	root.size = Vector2i(1920, 1200)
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
	Run.meta_load()   # no first-visit hint round the keepers
	Run.meta["panels_seen"] = ["smithy", "infirmarium", "almonry", "cellarium", "sacristy", "scriptorium", "chapter", "guesthouse"]
	Run.meta_save()
	var want: Array = a.slice(1) if a.size() > 1 else ["smithy", "infirmarium", "almonry", "cellarium", "sacristy", "scriptorium", "chapter", "guesthouse", "yard"]
	for w in want:
		seed(5)
		if w == "yard":
			hub.show_garth()
			for h in [20, 75, 118, 165, 215, 262, 310]:
				hub.ring.set_heading(deg_to_rad(h))
				for k in 8:
					await process_frame
				root.get_texture().get_image().save_png(a[0].path_join("yard_%03d.png" % h))
		else:
			hub.show_room(w)
			for k in 8:
				await process_frame
			root.get_texture().get_image().save_png(a[0].path_join(w + ".png"))
		print("saved ", w)
	quit()
