extends SceneTree
# The great door is unlocked: the church as it is entered after the first world, the unlocking as it plays, and the church again with the door open.
#   xvfb-run godot --path . --rendering-driver opengl3 --fixed-fps 24 --script res://tests/great_door_shot.gd -- <folder> [every nth frame, 1]
var fails := 0
func ok(c: bool, what: String) -> void:
	print(("won ok   " if c else "won FAIL ") + what)
	fails += 0 if c else 1

func _initialize() -> void:
	SaveIO.dir = "user://test_saves"
	var a := OS.get_cmdline_user_args()
	var out: String = a[0]
	var nth := int(a[1]) if a.size() > 1 else 1
	DirAccess.make_dir_recursive_absolute(out)
	var sz := OS.get_environment("SIZE")
	root.size = Vector2i(int(sz.get_slice("x", 0)), int(sz.get_slice("x", 1))) if sz != "" else Vector2i(1600, 1000)
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	var m: Node = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	Endless.rehearse = true
	Run.meta_load()
	Run.meta.runs = 1
	Run.meta.crypt_offered = true
	Run.meta.cleared = []
	Run.meta_save()
	m.hub.visible = false
	m.run_ui.visible = true
	m.run_ui.show_hub()
	await process_frame
	ok(m.run_ui.get_node_or_null("GreatDoor") == null and not GreatDoor.waits(), "before the first world is cleared the door keeps its chains")
	Run.meta.cleared = ["drowned"]
	Run.meta.doors = ["drowned", "mire"]
	Run.meta_save()
	m.run_ui.show_hub()
	var k := 0
	var g: Node = m.run_ui.get_node_or_null("GreatDoor")
	ok(g != null, "the first visit after it shows the unlocking")
	while m.run_ui.get_node_or_null("GreatDoor") != null and k < 900:
		await process_frame
		if k % nth == 0:
			await RenderingServer.frame_post_draw
			root.get_texture().get_image().save_jpg(out.path_join("d_%04d.jpg" % (k / nth)), 0.92)
		k += 1
	ok(k < 900 and bool(Run.meta.get("endless_door", false)), "it ends by itself and is not shown again")
	for i in 30:
		await process_frame
	root.get_texture().get_image().save_jpg(out.path_join("z_after.jpg"), 0.94)
	m.run_ui.show_hub()
	await process_frame
	ok(m.run_ui.get_node_or_null("GreatDoor") == null, "nor on the next visit")
	print("clip ", k, " frames; ", "PASS" if fails == 0 else "%d failed" % fails)
	quit()
