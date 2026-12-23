extends SceneTree
# The title as the player meets it, the way in to the yard and the way back out, stepped by hand so a slow machine shows
# the same frames: title, five steps in, the yard, two steps out. SHOT_SIZE=2560x1080 for another window.
# godot --path . --rendering-driver opengl3 --script res://tests/title_shot.gd -- <outdir>
var out := ""
func _initialize() -> void:
	SaveIO.dir = "user://test_saves"
	out = OS.get_cmdline_user_args()[0]
	DirAccess.make_dir_recursive_absolute(out)
	root.size = Vector2i(1600, 1000)
	if OS.get_environment("SHOT_SIZE") != "":
		var wh := OS.get_environment("SHOT_SIZE").split("x")
		root.size = Vector2i(int(wh[0]), int(wh[1]))
	UiStyle.load_fonts()
	Tutor.quiet = true
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	var hub: Hub = m.hub
	if hub.title_ui == null:
		hub.show_title()
	await create_timer(3.0).timeout
	for c in hub.title_ui.get_children():
		c.modulate.a = 1.0
	await _shot("title")
	if OS.get_environment("ONLY_TITLE") != "":
		quit()
		return
	hub._play()
	var k := 0
	while hub.title_ui != null or not hub.input_on:
		await create_timer(0.7).timeout
		await _shot("in_%d" % k)
		k += 1
		if k > 12:
			break
	await _shot("yard")
	hub.back_to_title()
	for i in 6:
		await create_timer(0.7).timeout
		await _shot("out_%d" % i)
	quit()

func _shot(n: String) -> void:
	await process_frame
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png("%s/%s.png" % [out, n])
	print("saved ", n)
