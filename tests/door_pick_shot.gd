extends SceneTree
# Picking a church door: the views behind the doors go on without a jump. Prints how far each doorway's picture changed
# in the frame of the pick, beside an ordinary frame, and saves the frames around it.
# godot --path . --rendering-driver opengl3 --script res://tests/door_pick_shot.gd -- <outdir>
func _initialize() -> void:
	SaveIO.dir = "user://test_saves"
	var out: String = OS.get_cmdline_user_args()[0]
	root.size = Vector2i(1600, 1000)
	UiStyle.load_fonts()
	Tutor.quiet = true
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.visible = false
	var ui = m.run_ui
	ui.visible = true
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	Run.meta.doors = Data.STORY.order.duplicate()
	Run.meta.cleared = Data.STORY.order.slice(0, 8)
	Run.meta["crypt_offered"] = true
	Run.meta_save()
	ui.hub_world = "mire"
	ui.show_hub()
	await create_timer(1.5).timeout
	var views := {}
	for v in ui.screen.get_children():
		if v is DoorVista:
			views[v.world] = [v, v.cur, v.cur.texture.resource_path, v.cur.position.x]
	await RenderingServer.frame_post_draw
	var a := root.get_texture().get_image()
	await RenderingServer.frame_post_draw
	var b := root.get_texture().get_image()
	ui._pick_door("sky")
	var kept := 0
	for v in ui.screen.get_children():
		if v is DoorVista and views.has(v.world) and views[v.world][0] == v and views[v.world][1] == v.cur:
			kept += 1
	await RenderingServer.frame_post_draw
	var c := root.get_texture().get_image()
	print("views kept: %d of %d" % [kept, views.size()])
	for r in [["doors", Rect2i(460, 320, 640, 400)], ["words", Rect2i(120, 740, 840, 240)]]:
		print("%s: ordinary frame %.3f, frame of the pick %.3f" % [r[0], _diff(a, b, r[1]), _diff(b, c, r[1])])
	b.save_png(out + "/pick_0_before.png")
	c.save_png(out + "/pick_1_same_frame.png")
	for i in 3:
		await create_timer(0.16).timeout
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png(out + "/pick_%d.png" % (i + 2))
	# picks in quick succession, then a redraw of the same door
	for wk in ["coast", "hive", "drowned", "drowned", "sky"]:
		ui._pick_door(wk)
		await process_frame
	await create_timer(0.8).timeout
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png(out + "/pick_9_after_many.png")
	var n := 0
	for v in ui.screen.get_children():
		if v is DoorVista:
			n += 1
	var ts := TextServerManager.get_primary_interface()
	for f in [UiStyle.font_rm, UiStyle.font_it, UiStyle.font_sc, UiStyle.font_bl]:   # letters drawn in play would blink every line of that font for a frame
		var rid: RID = f.get_rids()[0]
		print(ts.font_get_name(rid), " letters ready: ", ts.font_get_glyph_list(rid, ts.font_get_size_cache_list(rid)[0]).size())
	print("views after many picks: %d, words %d" % [n, ui.screen.get_children().filter(func(x): return String(x.name).begins_with("DoorWords")).size()])
	quit(0 if kept == views.size() and n == views.size() else 1)

func _diff(a: Image, b: Image, r: Rect2i) -> float:
	var s := 0.0
	var k := 0
	for y in range(r.position.y, r.end.y, 4):
		for x in range(r.position.x, r.end.x, 4):
			var p := a.get_pixel(x, y)
			var q := b.get_pixel(x, y)
			s += absf(p.r - q.r) + absf(p.g - q.g) + absf(p.b - q.b)
			k += 1
	return s / k * 85.0
