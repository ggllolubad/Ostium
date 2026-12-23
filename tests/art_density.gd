extends SceneTree
# How many of its own pixels every picture gives each pixel of the screen (2026-12-22, the 4K pass). Opens the screens
# of the game and, for every texture drawn on them, works out source px per stage px: 1.0 fills a 1600 x 1000 window,
# 1.44 a 2560 x 1440 one, 2.16 a 3840 x 2160 one. Anything under the screen's figure is enlarged there and reads soft.
# Usage: xvfb-run -a godot --path . --rendering-driver opengl3 --script res://tests/art_density.gd -- <out.tsv> [need]
var best := {}      # path -> [lowest px per stage px, screen, drawn size in stage px, texture size]
var at := ""

func _initialize() -> void:
	SaveIO.dir = "user://test_saves"
	var args := OS.get_cmdline_user_args()
	var out: String = args[0] if args.size() > 0 else "user://art_density.tsv"
	var need := float(args[1]) if args.size() > 1 else 2.16
	root.size = Vector2i(1600, 1000)
	if OS.get_environment("SHOT_SIZE") != "":
		var wh := OS.get_environment("SHOT_SIZE").split("x")
		root.size = Vector2i(int(wh[0]), int(wh[1]))
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	Run.meta.tutor_off = true
	Run.meta.cleared = ["drowned"]
	Run.meta.ostia = 900
	Run.meta_save()
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	Tutor.quiet = true
	await _look("title", 30)
	var hub = m.hub
	if hub.title_ui:
		hub.title_ui.queue_free()
		hub.title_ui = null
	hub._set_pan(0.0)
	hub.hud.visible = true
	hub.input_on = true
	hub.show_garth()
	await _look("yard")
	for room in ["smithy", "infirmarium", "almonry", "cellarium", "sacristy", "scriptorium", "chapter", "guesthouse"]:
		hub.show_room(room)
		await _look("room_" + room)
		if room == "church":
			continue
		hub.open_panel(room)
		await _look("panel_" + room, 12)
		if hub.panel != null:
			if room == "scriptorium":
				hub.panel.sel = {"kind": "foe", "key": Data.WORLDS.drowned.foes[0]}
				hub.panel.refresh()
				await _look("panel_bestiary")
			if room == "chapter":
				hub.panel.chapter_tab = "callings"
				hub.panel.sel = {"kind": "calling", "key": "duelist"}
				hub.panel.refresh()
				await _look("panel_callings")
			hub.panel.queue_free()
			hub.panel = null
	hub.show_garth()
	hub.open_panel("company")
	await _look("panel_company", 12)
	if hub.panel != null:
		hub.panel.queue_free()
	hub.panel = null
	hub.visible = false
	var ui = m.run_ui
	ui.visible = true
	ui.hub_world = "drowned"
	ui.show_prepare()
	await _look("prepare")
	ui.hub_obj = "hunt"
	ui.hub_commission = Data.COMMISSIONS.get("drowned", [{"ruler": ""}])[0].ruler
	ui._begin_run()
	await _look("begin")
	Run.r.gold = 240
	Run.r.runes = Run.C.runes.keys().slice(0, 2)
	Run.r.heroes[1].injuries = [Run.C.injuries.keys()[0]]
	var n: Dictionary = Run.node(Run.next_nodes()[0])
	var screens := {
		"map": func(): ui.show_map(),
		"event": func(): ui.show_event(n),
		"merchant": func(): ui.show_merchant(),
		"fieldcamp": func(): ui.show_field_camp(),
		"upgrade": func(): ui._pick_upgrade(Run.r.heroes[0], ui.show_map),
		"upgrade_confirm": func(): ui._confirm_upgrade(Run.r.heroes[0], 0, ui.show_map, 60),
		"waypoint": func(): ui.show_waypoint(),
		"forge": func(): ui.show_forge(),
		"roster": func(): ui.show_roster(),
		"shrine": func(): ui.show_shrine(),
		"cache": func(): ui.show_cache(n),
	}
	for k in screens:
		screens[k].call()
		await _look(k)
	for kind in ["card", "relic", "gear", "rune", "talent", "subclass"]:
		Run.r.pending = [{"kind": kind, "hero": 0, "level": 5}]
		ui.show_reward()
		await _look("reward_" + kind)
	Run.r.pending = []
	ui.visible = false
	m._start_encounter(0)
	await _look("fight", 60)
	var rows := best.keys()
	rows.sort_custom(func(a, b): return best[a][0] < best[b][0])
	var f := FileAccess.open(out, FileAccess.WRITE)
	f.store_line("px_per_stage_px\tpicture\tscreen\tdrawn\tsource")
	var low := 0
	for p in rows:
		var r: Array = best[p]
		low += int(r[0] < need)
		f.store_line("%.2f\t%s\t%s\t%dx%d\t%dx%d" % [r[0], p.trim_prefix("res://"), r[1], r[2].x, r[2].y, r[3].x, r[3].y])
	f.close()
	print("PASS: %d pictures looked at, %d under %.2f px per stage px -> %s" % [rows.size(), low, need, out])
	quit()

func _look(name: String, frames := 10) -> void:
	at = name
	for k in frames:
		await process_frame
	if OS.get_environment("SHOTS") != "":   # a folder: each screen is also saved there as it looks
		await create_timer(1.0).timeout
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png(OS.get_environment("SHOTS").path_join(name + ".png"))
	_walk(root)

func _note(t: Texture2D, src: Vector2, drawn: Vector2) -> void:
	if t == null or src.x < 2 or drawn.x < 1 or drawn.y < 1:
		return
	var p := t.resource_path
	if t is AtlasTexture:
		p = (t as AtlasTexture).atlas.resource_path if (t as AtlasTexture).atlas else ""
	if t is CanvasTexture:
		p = (t as CanvasTexture).diffuse_texture.resource_path if (t as CanvasTexture).diffuse_texture else ""
	if p == "" or not p.contains("/art/"):
		return
	var d := minf(src.x / drawn.x, src.y / drawn.y)
	if not best.has(p) or d < best[p][0]:
		best[p] = [d, at, drawn, src]

func _walk(n: Node) -> void:
	if n is CanvasItem and not (n as CanvasItem).visible:
		return
	if n is BoneRig:
		var b := n as BoneRig
		# inside a SubViewport the figure is drawn at that viewport's size and shown at 1 / SS (live_keeper, yard_life)
		var k := b.ds * absf(b.get_global_transform().get_scale().y)
		var vp := b.get_viewport()
		if vp != root:
			k /= 2.0
		for l in b.rig.layers:
			var lt: Array = b.layer_tex.get(l.name, [])
			if not lt.is_empty() and lt[0] != null:
				_note(lt[0], lt[0].get_size(), Vector2(l.size[0], l.size[1]) * k)
	elif n is TextureRect or n is Sprite2D:
		var t: Texture2D = n.texture
		if t != null:
			var gs: Vector2 = (n as CanvasItem).get_global_transform().get_scale().abs()
			var src := t.get_size()
			if n is Sprite2D:
				_note(t, src, src * gs)
			else:
				var sz: Vector2 = (n as TextureRect).size * gs
				match (n as TextureRect).stretch_mode:
					TextureRect.STRETCH_KEEP_ASPECT_COVERED:
						sz = src * maxf(sz.x / src.x, sz.y / src.y)
					TextureRect.STRETCH_KEEP_ASPECT, TextureRect.STRETCH_KEEP_ASPECT_CENTERED:
						sz = src * minf(sz.x / src.x, sz.y / src.y)
					TextureRect.STRETCH_KEEP, TextureRect.STRETCH_KEEP_CENTERED, TextureRect.STRETCH_TILE:
						sz = src * gs
				_note(t, src, sz)
	elif n is TextureButton and (n as TextureButton).texture_normal != null:
		var t: Texture2D = (n as TextureButton).texture_normal
		_note(t, t.get_size(), (n as Control).size * (n as Control).get_global_transform().get_scale().abs() if (n as TextureButton).ignore_texture_size else t.get_size())
	for c in n.get_children():
		_walk(c)
