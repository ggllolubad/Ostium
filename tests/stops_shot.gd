extends SceneTree
# Pictures of the screens every descent passes through (2026-12-23), in one run: the chart of each world named, the
# field camp, shrine, cache shut and open, crypt offer, company, album and its shut book on Lucan's desk, and a sheet of icons at the sizes the
# game shows them. godot --path . --rendering-driver opengl3 --script res://tests/stops_shot.gd -- <outdir> [what ...]
# what: map:<world>, camp, shrine, shrine:<act>, cache, cache:open, crypt, roster, album, desk, icons, waypoint. SHOT_SIZE=2560x1440 for a wide window.
var out := ""
func _initialize() -> void:
	SaveIO.dir = "user://test_saves"
	var args := OS.get_cmdline_user_args()
	out = args[0]
	var what: Array = Array(args.slice(1))
	if what.is_empty():
		what = ["map:drowned", "map:rime", "camp", "shrine", "cache", "cache:open", "crypt", "roster", "album", "desk", "icons"]
	root.size = Vector2i(1600, 1000)
	if OS.get_environment("SHOT_SIZE") != "":
		var wh := OS.get_environment("SHOT_SIZE").split("x")
		root.size = Vector2i(int(wh[0]), int(wh[1]))
	UiStyle.load_fonts()
	Tutor.quiet = true
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.visible = false
	for w in what:
		root.warp_mouse(Vector2(2, root.size.y - 2))           # no note of whatever lies under the middle of the window
		var k: String = String(w).get_slice(":", 0)
		var v: String = String(w).get_slice(":", 1) if String(w).contains(":") else ""
		if k in ["album", "desk", "icons"]:
			m.run_ui.visible = false
			var c: Control
			if k == "album":
				c = CardAlbum.new()
				c.sec = "bulwark"
			elif k == "desk":
				c = ShopPanel.new()
				c.shop = "scriptorium"
			else:
				c = _icons()
			root.add_child(c)
			await create_timer(1.0).timeout
			await _save(w)
			c.queue_free()
			await process_frame
			continue
		m.run_ui.visible = true
		m.run_ui.hub_world = v if k == "map" else (OS.get_environment("WORLD") if OS.get_environment("WORLD") != "" else "drowned")
		SaveIO.remove(Run.meta_path())
		Run.meta_load()
		var coms: Array = Data.COMMISSIONS.get(m.run_ui.hub_world, [])
		if not coms.is_empty():
			m.run_ui.hub_commission = coms[0].ruler
		m.run_ui._begin_run()
		for i in 4:
			await process_frame
		var ui = m.run_ui
		var n: Dictionary = Run.node(Run.next_nodes()[0])
		Run.r.gold = 240
		match k:
			"map":
				for step in 4:
					var nx: Array = Run.next_nodes().filter(func(id): return not Run.back_nodes().has(id))
					Run.move_to(nx[step % nx.size()])
				Run.r.resolving = ""
				Run.r.pending = []
				for nid in Run.r.map.nodes:
					Run.r.map.nodes[nid].revealed = int(Run.r.map.nodes[nid].layer) < 9 or Run.r.map.nodes[nid].type == "boss"
				Run.node(Run.next_nodes()[0]).corrupted = true
				ui.show_map()
				await create_timer(1.6).timeout
			"camp": ui.show_field_camp()
			"waypoint": ui.show_waypoint()
			"shrine":
				ui.show_shrine()
				if v != "":
					await process_frame
					ui._shrine_acts[v].call()
					await create_timer(5.2).timeout
			"cache":
				Run.r.supplies.tools = 2
				n.type = "hidden"
				if v == "open":
					n.cache_spoils = {"text": Run.hidden_cache(), "gains": Run.gains.duplicate(true)}
				ui.show_cache(n)
				if v.begins_with("pry"):
					await process_frame
					ui._cache_pry_cb.call()
					await create_timer(0.75).timeout
			"crypt":
				m.open_church()
				for i in 4:
					await process_frame
				if not ui.crypt_offer_open:
					ui._crypt_offer()
			"roster":
				Run.r.runes = Run.C.runes.keys()
				ui.show_roster()
		await create_timer(1.2).timeout
		await _save(w)
	quit()

func _save(w: String) -> void:
	await process_frame
	root.get_texture().get_image().save_png("%s/%s.png" % [out, w.replace(":", "_")])
	print("saved ", w)

## Every icon but the relics on the two grounds the game has, at 64, 28 and 20 px.
func _icons() -> Control:
	var c := Control.new()
	c.size = Vector2(1600, 1000)
	for g in 2:
		var r := ColorRect.new()
		r.color = Color("d8c79c") if g == 0 else Color("241c17")
		r.position = Vector2(0, 500 * g)
		r.size = Vector2(1600, 500)
		c.add_child(r)
	var i := 0
	var fs := Array(DirAccess.get_files_at("res://assets/art/icons")).map(func(f): return String(f).trim_suffix(".import")).filter(func(f): return String(f).ends_with(".png") and not String(f).begins_with("rl_"))
	var seen := {}
	for f in fs:
		if seen.has(f):
			continue
		seen[f] = true
		for g in 2:
			var x := 8 + (i % 17) * 94
			var y := 4 + (i / 17) * 70 + 500 * g
			for s in [[0, 0, 60], [62, 2, 28], [62, 34, 20]]:
				c.add_child(UiStyle.icon_rect(String(f).trim_suffix(".png"), Vector2(x + s[0], y + s[1]), s[2]))
		i += 1
	return c
