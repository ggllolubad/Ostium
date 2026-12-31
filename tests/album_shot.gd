extends SceneTree
# Screenshots of the card album for review (not in the test gate; needs a display, e.g. xvfb-run).
# godot --path . --rendering-driver opengl3 --resolution 1600x1000 --script res://tests/album_shot.gd -- <mode> <out.png>
# modes: spread (the Bulwark, set down, missing and locked pockets), spread2 (its second spread), grim, worlds, lift,
#        liftlocked, liftmissing, filter (a token struck and "set down" chosen), turn (a leaf mid-turn), vessel (sealed),
#        scriptorium (the shut album on Lucan's desk)
func _initialize() -> void:
	SaveIO.dir = "user://test_saves"
	var args := OS.get_cmdline_user_args()
	var mode: String = args[0] if args.size() > 0 else "spread"
	var out: String = args[1] if args.size() > 1 else "/tmp/album.png"
	root.size = Vector2i(1600, 1000)
	if out == "stills":           # called by art/process/render/film.sh: <outdir> stills <WxH>
		out = mode
		mode = "desk"
		DirAccess.make_dir_recursive_absolute(out)
		var z := args[2].split("x")
		root.size = Vector2i(int(z[0]), int(z[1]))
	UiStyle.load_fonts()
	Tutor.quiet = true
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	_collection()
	if mode == "scriptorium" or mode.begins_with("panel:"):
		# panel:<shop>[:<tab>]  any keeper's panel, e.g. panel:scriptorium:ledger, panel:chapter:decks, panel:smithy
		var parts := mode.split(":")
		var sp := ShopPanel.new()
		sp.shop = parts[1] if parts.size() > 1 else "scriptorium"
		if parts.size() > 2:
			sp.tab = parts[2]
			sp.chapter_tab = parts[2]
		root.add_child(sp)
		await create_timer(0.8).timeout
		root.get_texture().get_image().save_png(out)
		print("saved ", out)
		quit()
		return
	if mode == "desk":            # on Lucan's desk, from the shut album: frames of the way, then the leaves, a card, and shut again
		var m = load("res://scenes/main.tscn").instantiate()
		root.add_child(m)
		await create_timer(0.3).timeout
		Tutor.quiet = true
		var hub = m.hub
		if hub.title_ui != null:
			hub.title_ui.queue_free()
			hub.title_ui = null
		hub.enter()
		await create_timer(0.2).timeout
		hub.show_room("scriptorium")
		hub.open_panel("scriptorium")
		await create_timer(0.3).timeout
		var p: TableScriptorium = hub.panel
		if p.going != 0:
			p._arrive()
		await create_timer(0.6).timeout
		await _snap(out + "/0_shut.png")
		p.open_album()
		for k in 5:
			p.album.swing.set_process(false)
			p.album.swing.t = [0.12, 0.3, 0.55, 0.68, 0.84][k]
			p.album.swing.queue_redraw()
			await process_frame
			await _snap(out + "/1_way%d.png" % k)
		p.album.swing.set_process(true)
		await create_timer(0.8).timeout
		await _snap(out + "/2_open.png")
		p.album.turn(1)
		await create_timer(0.16).timeout
		await _snap(out + "/3_turn.png")
		await create_timer(0.9).timeout
		await _snap(out + "/4_next.png")
		var al2 := p.album
		al2.only = "U"
		al2.spread = 0
		al2._refresh()
		await create_timer(0.3).timeout
		await _snap(out + "/5_token.png")
		al2.only = ""
		al2._refresh()
		for want in ["set", "locked", "missing"]:
			for id in al2._list():
				if CardBook.state(id) == want:
					al2._lift_open(id, Vector2(300, 300))
					break
			await create_timer(0.7).timeout
			await _snap(out + "/6_%s.png" % want)
			al2._lift_close()
			await create_timer(0.3).timeout
		al2._open_section("vessel")
		await create_timer(1.6).timeout
		await _snap(out + "/7_sewn.png")
		al2.close()
		await create_timer(1.0).timeout
		await _snap(out + "/8_shut.png")
		quit()
		return
	var al := CardAlbum.new()
	al.sec = {"grim": "grim", "worlds": "worlds", "vessel": "vessel"}.get(mode, "bulwark")
	root.add_child(al)
	await create_timer(0.7).timeout
	match mode:
		"spread2":
			al.turn(1)
			await create_timer(0.8).timeout
		"filter":
			al.only = "U"
			al.show = "set"
			al._refresh()
		"turn":
			al.turn(1)
			await create_timer(0.15).timeout
		"lift", "liftlocked", "liftmissing":
			var want: String = {"lift": "set", "liftlocked": "locked", "liftmissing": "missing"}[mode]
			for id in al._list():
				if CardBook.state(id) == want:
					al._lift_open(id, Vector2(300, 300))
					break
			await create_timer(0.7).timeout
	await process_frame
	root.get_texture().get_image().save_png(out)
	print("saved ", out)
	quit()

func _snap(f: String) -> void:
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png(f)
	print(f)

## A plausible collection: most open Bulwark and common cards set down with made-up records, every third open one
## still missing; the locked pool stays locked.
func _collection() -> void:
	var i := 0
	for sec in CardBook.sections():
		for id in CardBook.cards(sec):
			i += 1
			if Unlocks.is_locked(id) or i % 3 == 0:
				continue
			Run.meta.codex.cards.append(id)
			var b: Dictionary = CardBook._book()
			b[id] = {"p": (i * 7) % 41, "d": (i * 11) % 63, "t": i % 4, "c": 1 + i % 5, "w": i % 3, "dm": (i * 13) % 300,
				"hit": (i * 5) % 31, "k": i % 9, "bl": (i * 3) % 90, "first": 1 + i % 6}
	Run.meta.runs = 7
