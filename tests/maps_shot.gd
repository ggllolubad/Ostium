extends SceneTree
# maps_shot.gd <outdir> [world ...]  SHOT_SIZE=1920x1200, WAITS=2.6 seconds after the map is asked for
var out := ""
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_maps"
	var args := OS.get_cmdline_user_args()
	out = args[0]
	var wh := (OS.get_environment("SHOT_SIZE") if OS.get_environment("SHOT_SIZE") != "" else "1920x1200").split("x")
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
	var ws := args.slice(1)
	if ws.is_empty():
		ws = Array(WorldMap.data().worlds.keys())
	for w in ws:
		if String(w).begins_with("-"):
			continue
		m.run_ui.visible = true
		m.run_ui.hub_world = w
		if OS.get_environment("SHAPE") != "":      # road, purge, delve, escort
			m.run_ui.hub_obj = OS.get_environment("SHAPE")
		SaveIO.remove(Run.meta_path())
		Run.meta_load()
		var coms: Array = Data.COMMISSIONS.get(w, [])
		if not coms.is_empty():
			m.run_ui.hub_commission = coms[0].ruler
		seed(w.hash())
		m.run_ui._begin_run()
		for i in 4:
			await process_frame
		var ui = m.run_ui
		Run.r.gold = 240
		for step in 4:
			var nx: Array = Run.next_nodes().filter(func(id): return not Run.back_nodes().has(id))
			Run.move_to(nx[step % nx.size()])
		Run.r.resolving = ""
		Run.r.pending = []
		for nid in Run.r.map.nodes:
			Run.r.map.nodes[nid].revealed = int(Run.r.map.nodes[nid].layer) < 9 or Run.r.map.nodes[nid].type == "boss"
		Run.node(Run.next_nodes()[0]).corrupted = true
		ui.screen_kind = ""
		var t0 := Time.get_ticks_msec()
		ui.show_map()
		print(w, " show_map ms ", Time.get_ticks_msec() - t0)
		await create_timer(float(OS.get_environment("WAITS")) if OS.get_environment("WAITS") != "" else 4.0).timeout
		await process_frame
		root.get_texture().get_image().save_png("%s/%s.png" % [out, w])
	print("done")
	quit()
