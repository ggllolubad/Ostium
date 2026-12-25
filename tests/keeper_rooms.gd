extends SceneTree
# The Abbey's rooms with a table as one sees them from the door, for the eye: -- <outdir> <WxH> <shop> [shop ...].
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	DirAccess.make_dir_recursive_absolute(a[0])
	SaveIO.dir = "user://test_saves_rooms_%d" % OS.get_process_id()
	var sz := a[1].split("x")
	root.size = Vector2i(int(sz[0]), int(sz[1]))
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.meta_load()
	var d: Dictionary = Run.meta
	d.tutor_off = true
	d.crypt_offered = true
	d.panels_seen = a.slice(2)      # or the keeper glows until their table has been opened once
	d.ostia = 186
	d.provisions.food = 3
	d.provisions.light = 2
	d.armoury = []
	for id in ["w_templar_hammer", "a_hauberk", "t_kings_ring", "w_stormglass_blade", "a_thorned_mail", "t_grave_moss", "w_bone_dice", "a_oilskin"]:
		d.armoury.append({"id": id, "runes": []})
	Abbey.save()      # main reads the save again
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	for i in 5:
		await process_frame
	Tutor.quiet = true
	var hub: Hub = m.hub
	if hub.title_ui != null:
		hub.title_ui.queue_free()
		hub.title_ui = null
	hub.enter()
	for s in a.slice(2):
		hub.show_room(s)
		var t0 := Time.get_ticks_msec()
		while Time.get_ticks_msec() - t0 < 3500:
			await process_frame
		for sp in hub.spots:      # the window's own pointer rests in its middle, on the keeper: without the ring one sees what their hands touch
			if sp.outline != null:
				sp.outline.visible = false
		await process_frame
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png(a[0].path_join(s + ".png"))
		print("saved ", s)
	SaveIO.remove(Run.meta_path())
	print("PASS rooms")
	quit()
