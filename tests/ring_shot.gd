extends SceneTree
# The ring abbey prototype (scripts/abbey_ring.gd) at a few headings.
# Usage: godot --path . --script res://tests/ring_shot.gd -- <out prefix> [heading degrees ...]
# SHOT_SIZE=WxH sets the window's shape (scripts/stage.gd).
func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	var out: String = args[0] if args.size() > 0 else "/tmp/ring"
	var hs: Array = []
	for i in range(1, args.size()):
		hs.append(float(args[i]))
	if hs.is_empty():
		hs = [0.0, -104.0, 180.0]
	root.size = Vector2i(1600, 1000)
	if OS.get_environment("SHOT_SIZE") != "":
		var wh := OS.get_environment("SHOT_SIZE").split("x")
		root.size = Vector2i(int(wh[0]), int(wh[1]))
	var ring := AbbeyRing.new()
	root.add_child(ring)
	for k in 6:
		await process_frame
	for h in hs:
		ring.set_heading(deg_to_rad(h))
		if OS.get_environment("HOVER") != "":   # hover the middle of the view, then let the plaque fade in
			var wh := OS.get_environment("HOVER").split(",")
			ring.hover_at(Vector2(float(wh[0]), float(wh[1])))
			ring.set_process(true)
			for k in 30:
				await process_frame
		for k in 4:
			await process_frame
		var p := "%s_%d.png" % [out, int(h)]
		root.get_texture().get_image().save_png(p)
		print("saved ", p)
	quit()
