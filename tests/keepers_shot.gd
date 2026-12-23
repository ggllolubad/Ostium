extends SceneTree
# The abbey's people as the player sees them: each keeper in their room and by their door in the yard, and the yard's folk.
# Usage: godot --path . --rendering-driver opengl3 --script res://tests/keepers_shot.gd -- <outdir> <room or keeper or folk name> ...
#   a room (chapter) shoots the room; yard:<keeper> turns the yard to that keeper; folk:<n> to the n-th walker. 2560 x 1600.

func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	var out: String = args[0]
	DirAccess.make_dir_recursive_absolute(out)
	root.size = Vector2i(2560, 1600)
	root.content_scale_size = Vector2i(1600, 1000)
	root.content_scale_mode = Window.CONTENT_SCALE_MODE_CANVAS_ITEMS
	UiStyle.load_fonts()
	SaveIO.dir = "user://test_saves"
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	var main := Control.new()
	main.theme = UiStyle.make_theme()
	main.size = Vector2(1600, 1000)
	root.add_child(main)
	var hub := Hub.new()
	hub.main = main
	main.add_child(hub)
	await process_frame
	hub.input_on = true
	var yard: Dictionary = Data._load_json("res://assets/art/hub/ring/yard.json")
	for a in args.slice(1):
		var at := Vector2.ZERO
		if a.begins_with("yard:") or a.begins_with("folk:"):
			hub.show_garth()
			await process_frame
			var life: YardLife = _find(hub)
			if a.begins_with("yard:"):
				for k in yard.life.keepers:
					if k.key == a.substr(5):
						at = Vector2(k.X, k.Z)
			elif life != null:
				at = life.people[int(a.substr(5))].at if life.people[int(a.substr(5))].path.is_empty() else YardLife._at(life.people[int(a.substr(5))].path, life.people[int(a.substr(5))].s)
			hub.ring.set_heading(atan2(at.x, at.y))
		else:
			hub.show_room(a)
		for i in 12:
			await process_frame
		root.get_texture().get_image().save_png("%s/%s.png" % [out, a.replace(":", "_")])
		print("saved ", a)
	quit()

func _find(n: Node) -> YardLife:
	for c in n.find_children("*", "Node2D", true, false):
		if c is YardLife:
			return c
	return null
