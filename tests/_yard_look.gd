extends SceneTree
# temporary: title (2560 and 4K), garth, hover, all headings in one run
var out := ""
func shot(n: String, k := 8) -> void:
	for i in k:
		await process_frame
	root.get_texture().get_image().save_png("%s/%s.png" % [out, n])
	print("saved ", n)
func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	out = args[0]
	DirAccess.make_dir_recursive_absolute(out)
	root.size = Vector2i(1920, 1200)
	root.content_scale_size = Vector2i(1600, 1000)
	root.content_scale_mode = Window.CONTENT_SCALE_MODE_CANVAS_ITEMS
	UiStyle.load_fonts()
	SaveIO.dir = "user://test_saves"
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	var main := Control.new()
	var stub := GDScript.new()
	stub.source_code = "extends Control\nvar coop = null\n"
	stub.reload()
	main.set_script(stub)
	main.theme = UiStyle.make_theme()
	main.size = Vector2(1600, 1000)
	root.add_child(main)
	var hub := Hub.new()
	hub.main = main
	main.add_child(hub)
	await process_frame
	hub.show_title()
	await process_frame
	for c in hub.title_ui.get_children():
		c.modulate.a = 1.0
	root.content_scale_aspect = Window.CONTENT_SCALE_ASPECT_EXPAND
	if args.size() > 1 and args[1] == "title":
		for wh in [[1600, 1000], [1920, 1080], [2560, 1080]]:
			root.size = Vector2i(wh[0], wh[1])
			await shot("title_%dx%d" % wh, 14)
		root.size = Vector2i(1600, 1000)
		for v in [600.0, 300.0]:
			hub.title_ui.visible = false
			hub._set_pan(v)
			await shot("pan_%d" % int(v))
		quit()
		return
	await shot("title")
	if args.size() > 1 and args[1] == "4k":
		root.size = Vector2i(3840, 2400)
		await shot("title_4k")
		root.size = Vector2i(1920, 1200)
	if args.size() > 1 and args[1] == "title":
		quit()
		return
	hub._set_pan(700.0)
	await shot("title_mid")
	hub._set_pan(0.0)
	hub.title_ui.queue_free()
	hub.title_ui = null
	hub.hud.visible = true
	hub.input_on = true
	hub.show_garth()
	await shot("garth")
	hub.ring.hover_at(Vector2(800, 700))
	await shot("garth_hover", 24)
	for h in [34, 104, 142, 180, -136, -108, -76, -40]:
		hub.ring.set_heading(deg_to_rad(h))
		await shot("h_%d" % h)
	quit()
