extends SceneTree
# maps_film.gd <outdir> <world> ...: the opening of each map, 30 pictures a second (its own clock), for a film.  SHOT_SIZE
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_maps"
	var args := OS.get_cmdline_user_args()
	var out: String = args[0]
	var wh := (OS.get_environment("SHOT_SIZE") if OS.get_environment("SHOT_SIZE") != "" else "1280x800").split("x")
	root.size = Vector2i(int(wh[0]), int(wh[1]))
	UiStyle.load_fonts()
	Tutor.quiet = true
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Input.warp_mouse(Vector2(4, 4))
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.visible = false
	for w in args.slice(1):
		m.run_ui.visible = true
		m.run_ui.hub_world = w
		SaveIO.remove(Run.meta_path())
		Run.meta_load()
		m.run_ui.hub_commission = Data.COMMISSIONS[w][0].ruler
		seed(w.hash())
		m.run_ui._begin_run()
		for step in 2:
			var nx: Array = Run.next_nodes().filter(func(id): return not Run.back_nodes().has(id))
			Run.move_to(nx[step % nx.size()])
		Run.r.resolving = ""
		Run.r.pending = []
		for nid in Run.r.map.nodes:
			Run.r.map.nodes[nid].revealed = int(Run.r.map.nodes[nid].layer) < 7 or Run.r.map.nodes[nid].type == "boss"
		for i in 40:
			await process_frame
		m.run_ui.screen_kind = ""
		m.run_ui.show_map()
		for f in 96:
			await process_frame
			root.get_texture().get_image().save_jpg("%s/%s_%03d.jpg" % [out, w, f], 0.92)
	print("done")
	quit()
