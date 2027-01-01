extends SceneTree
## A played card, close: every frame from its rise to its going. OUT=<folder> [N=frames] [CARD=id] godot --path . --rendering-driver opengl3 --fixed-fps 30 --script res://tests/card_film.gd
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_film"
	root.size = Vector2i(1600, 1000)
	seed(5)
	Tutor.quiet = true
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.set_enabled(false)
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.visible = false
	m.gauntlet = true
	m.carry = {}
	m.party = ["bulwark", "elementalist", "duelist"]
	m._start_encounter(0)
	m.refresh_all()
	for k in 20: await process_frame
	var h = m.s.heroes[0]
	var id: String = h.hand[0] if h.has("hand") else "brace"
	if OS.get_environment("CARD") != "": id = OS.get_environment("CARD")
	print("card ", id)
	m._card_play_fx({"hero": h.id, "card": id, "targets": []})
	var v = m.unit_views[h.id]
	var at: Vector2 = v.position + v.body_point()
	var box := Rect2i(int(at.x) - 130, int(at.y) - 400, 260, 420)
	for i in int(OS.get_environment("N")) if OS.get_environment("N") != "" else 45:
		await process_frame
		await RenderingServer.frame_post_draw
		var im := root.get_texture().get_image()
		im.get_region(box).save_jpg("%s/%03d.jpg" % [OS.get_environment("OUT"), i], 0.95)
	quit()
