extends SceneTree
# The live keeper of a room as the game shows them (their rig, the room's own light), alone on a clear ground, for the pictures of the camera's way to
# their table (art/abbey_mock/ink3/table_<shop>.py with_her).   xvfb-run godot ... --script res://tests/keeper_still.gd -- <folder with room.json and mult.png> <light name> <out without ending>
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var R: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(a[0] + "/room.json"))
	var L: Dictionary = R.live
	var bx := Rect2(L.box[0], L.box[1], L.box[2], L.box[3])
	var mult := ImageTexture.create_from_image(Image.load_from_file(a[0] + "/mult.png"))
	var k := LiveKeeper.make(L.rig, bx, bool(L.flip), mult, Rect2(L.mult[0], L.mult[1], L.mult[2], L.mult[3]), L.lamps, a[1], L.get("hide", []))
	k.t0 = 0.0
	var px := 2.0
	var vp := SubViewport.new()
	vp.transparent_bg = true
	vp.size = Vector2i((bx.size + Vector2(48, 48)) * px)
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var n := Node2D.new()
	n.scale = Vector2(px, px)
	n.position = (Vector2(24, 24) - bx.position) * px
	n.add_child(k)
	vp.add_child(n)
	root.add_child(vp)
	for i in 20:
		await process_frame
	await RenderingServer.frame_post_draw
	var im := vp.get_texture().get_image()
	im.save_png(a[2] + ".png")
	var f := FileAccess.open(a[2] + ".json", FileAccess.WRITE)
	f.store_string(JSON.stringify({"box": L.box, "px": px, "pad": 24.0}))
	f.close()
	print("PASS ", im.get_size())
	quit()
