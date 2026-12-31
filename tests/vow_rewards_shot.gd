extends SceneTree
## Every reward a waystone can offer, once each, three to a page: nothing may lie over the words, hang off the sheet or touch the seal (scripts/waystone_page.gd).
##   xvfb-run godot --path . --rendering-driver opengl3 --fixed-fps 60 --script res://tests/vow_rewards_shot.gd -- <out dir>
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_vows"
	var out := String(OS.get_cmdline_user_args()[0])
	DirAccess.make_dir_recursive_absolute(out)
	root.size = Vector2i(1600, 1000)
	RenderingServer.render_loop_enabled = false             # nothing is drawn while a page settles; needs --fixed-fps
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	var m: Node = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	Endless.rehearse = true
	Run.meta_load()
	Run.meta.cleared = ["drowned"]
	Run.meta.doors = ["drowned", "mire"]
	Run.meta.endless_door = true
	m.hub.visible = false
	m.run_ui.visible = true
	Run.meta.runs = 1
	Run.meta.crypt_offered = true
	Run.meta_save()
	m.run_ui.show_hub()
	for t in ["Endless descent", "Descend"]:
		for b in m.run_ui.screen.find_children("*", "Button", true, false):
			if String(b.text) == t and not b.disabled:
				b.pressed.emit()
				break
		for k in 20:
			await process_frame
	Run.r.map.nodes[Run.r.map.layers[-1][0]].visited = true
	Run.r.at = Run.r.map.layers[-1][0]
	Run.r.nodes_moved = Run.layers() - 1
	Run.r.outcome = "victory"
	Run.r.pending = []
	m.run_ui.show_map()
	if not Endless.on():
		print("ERROR: no endless descent under way")
		quit()
		return
	var R := []
	for k in ["purse", "larder", "whet", "gear", "hone", "mend", "legend"]:
		R.append({"kind": k})
	R.append({"kind": "raise", "hero": 1})
	var ids: Array = Run.C.relics.keys()
	for id in ids:
		R.append({"kind": "relic", "relics": [id]})
	for i in range(0, ids.size() - 1, 2):
		R.append({"kind": "relics", "relics": [ids[i], ids[i + 1]]})
	while R.size() % 3:
		R.append({"kind": "purse"})
	var vows: Array = Endless.WEIGHT.keys()
	for i in range(0, R.size(), 3):
		var o := []
		for j in 3:
			o.append({"vow": vows[(i + j) % vows.size()], "again": 0, "reward": R[i + j]})
		Run.r.endless.offer = o
		m.run_ui.show_map()
		for k in 60:
			await process_frame
		RenderingServer.render_loop_enabled = true
		for k in 4:
			await process_frame
		root.get_texture().get_image().get_region(Rect2i(240, 530, 1120, 370)).save_jpg(out.path_join("v_%03d.jpg" % (i / 3)), 0.9)
		RenderingServer.render_loop_enabled = false
	print("saved ", R.size())
	quit()
