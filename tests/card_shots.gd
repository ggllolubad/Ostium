extends SceneTree
## Renders real cards, exactly as the game draws them, to transparent PNGs (for store art: art/cover/paint).
## Usage: godot --path . --script res://tests/card_shots.gd -- <out dir> <scale> <card id> [<card id> ...]
## ART_DIR=<folder> takes each card's picture from there (<art id>.jpg or .png) instead of the imported one, so a card can be shot with a
## picture that is not in the game yet (the itch cover, art/cover/hand2/cards.py, 2026-12-23).
## RIDER=<path> draws each card as a hero walking that path holds it, with the path's rider (2026-12-09).
func _initialize() -> void:
	SaveIO.dir = "user://test_saves"
	var args := OS.get_cmdline_user_args()
	var out: String = args[0]
	var sc := float(args[1])
	var ids := args.slice(2)
	DirAccess.make_dir_recursive_absolute(out)
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	for k in 10:
		await process_frame
	m.visible = false
	var art_dir := OS.get_environment("ART_DIR")
	if art_dir != "":
		for cid in ids:
			var key := String(Data.CARDS[cid].art)
			for ext in ["jpg", "png"]:
				var p: String = art_dir.path_join(key + "." + ext)
				if FileAccess.file_exists(p):
					var im := Image.load_from_file(p)
					im.generate_mipmaps()
					UiCard._art_cache[key] = ImageTexture.create_from_image(im)
					print("art ", key)
	var rider := OS.get_environment("RIDER")
	if rider != "":
		var cls := String(Paths.path(rider).get("cls", ""))
		m.s = {"heroes": [{"id": 1, "side": "hero", "key": cls, "path": rider, "rider_paths": [rider], "level": 4, "scars": 0}], "enemies": []}
	for cid in ids:
		var vp := SubViewport.new()
		vp.transparent_bg = true
		var pad := 40.0
		vp.size = Vector2i(int((UiCard.W + pad * 2) * sc), int((UiCard.H + pad * 2) * sc))
		vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		root.add_child(vp)
		var cv := UiCard.new()
		cv.setup(m, 1 if rider != "" else -1, -1, cid)
		cv.reward_cb = func(): pass
		cv.scale = Vector2(sc, sc)
		cv.position = Vector2(pad, pad) * sc
		vp.add_child(cv)
		for k in 30:
			await process_frame
		vp.get_texture().get_image().save_png("%s/%s%s.png" % [out, cid, ("__" + rider) if rider != "" else ""])
		print("card ", cid)
		vp.queue_free()
	quit()
