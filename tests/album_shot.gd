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
