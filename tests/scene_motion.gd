extends SceneTree
## Figures in motion in a measured room, for looking at their light and shadows: a strike, a hit, a death, a hover, a target; frames on one sheet.
## godot --fixed-fps 24 --script res://tests/scene_motion.gd -- <outdir> <room[:foes]> ...
## Also checks what the mouse finds after the plates moved: the plate, the body and the floor between answer to their own figure.
func _shot(sheet: Array, m) -> void:
	await process_frame
	var im := root.get_texture().get_image()
	im = im.get_region(Rect2i(0, 130, 1920, 780))
	im.resize(960, 390, Image.INTERPOLATE_LANCZOS)
	im.convert(Image.FORMAT_RGB8)
	sheet.append(im)

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_scene"
	var a := OS.get_cmdline_user_args()
	root.size = Vector2i(1920, 1200)
	seed(7)
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	var ps := OS.get_environment("PARTY")
	m.party = Array(ps.split(",")) if ps != "" else ["bulwark", "hexweaver", "vessel"]
	for w in a.slice(1):
		var room: String = w.get_slice(":", 0)
		var enc := 3
		for i in Data.ENCOUNTERS.size():
			if Data.ENCOUNTERS[i].get("room", "") == room:
				enc = i
		if w.contains(":"):
			Data.ENCOUNTERS[enc]["enemies"] = Array(w.get_slice(":", 1).split(","))
		m._start_encounter(enc)
		m.hub.visible = false
		for k in 12:
			await process_frame
		var bad := 0
		for id in m.unit_views:
			var v: UiUnit = m.unit_views[id]
			var xf := v.get_global_transform()
			for p in [Vector2(v.size.x / 2, v.feet_y() - 40), Vector2(v.size.x / 2, v.feet_y() + 6), Vector2(v.size.x / 2, v.feet_y() + UiUnit.PLATE_DROP + 40), Vector2(v.size.x / 2, v.feet_y() + UiUnit.PLATE_DROP + 78)]:
				var ev := InputEventMouseMotion.new()
				ev.position = root.canvas_transform * (xf * p)
				ev.global_position = ev.position
				root.push_input(ev, true)
				await process_frame
				var h: Control = root.gui_get_hovered_control()
				if h != v and not (h != null and v.is_ancestor_of(h)):
					bad += 1
					print("  hover miss: ", v.unit_id, " at ", p, " found ", h)
		print(room, " hover misses ", bad)
		var sheet := []
		var hero: UiUnit = m.unit_views[m.s.heroes[0].id]
		var foe: UiUnit = m.unit_views[m.s.enemies[0].id]
		await _shot(sheet, m)
		hero.play_clip("heavy") if hero.mp != null and hero.mp.has_clip("heavy") else hero.play_card("strike")
		if hero.mp != null and not hero.mp.busy():
			hero.play_clip("strike")
		for k in 3:
			for j in 7:
				await process_frame
			await _shot(sheet, m)
		foe.play_hit(true)
		RoomLight.fx_flash(foe.get_global_transform() * foe.body_point(), Color(1, 0.6, 0.3), 1.2, 260.0, 0.5)
		for j in 3:
			await process_frame
		await _shot(sheet, m)
		var last: UiUnit = m.unit_views[m.s.enemies[-1].id]
		last.play_death()
		hero.target_mode = 1
		hero.queue_redraw()
		for k in 3:
			for j in 8:
				await process_frame
			await _shot(sheet, m)
		var out := Image.create(960 * 2, 390 * 4, false, Image.FORMAT_RGB8)
		for i in sheet.size():
			out.blit_rect(sheet[i], Rect2i(0, 0, 960, 390), Vector2i((i % 2) * 960, (i / 2) * 390))
		out.save_png(a[0].path_join(room + ".png"))
		print("saved ", room)
	quit()
