extends SceneTree
## Pictures of The Empty Sickbed out of a real run:  godot --path . --script res://tests/sickbed_shot.gd -- <out dir> <case> ...
## case: name[:pointed at[:taken,taken[:heroes]]]     name "drink": the bottle is in the hand. SHOT_SIZE=2560x1080 for another window
var m
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_sickbed_shot"
	var a := OS.get_cmdline_user_args()
	DirAccess.make_dir_recursive_absolute(a[0])
	root.size = Vector2i(1600, 1000)
	if OS.get_environment("SHOT_SIZE") != "":
		var wh := OS.get_environment("SHOT_SIZE").split("x")
		root.size = Vector2i(int(wh[0]), int(wh[1]))
	if a.size() > 2 and a[1] == "stills":        # art/process/render/film.sh: the window's shape comes as a word, the cases in CASES
		var w2 := String(a[2]).split("x")
		root.size = Vector2i(int(w2[0]), int(w2[1]))
		a = PackedStringArray([a[0]]) + PackedStringArray(OS.get_environment("CASES").split(" "))
	Tutor.quiet = true
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.visible = false
	for c in a.slice(1):
		var f := String(c).split(":")
		SaveIO.remove(Run.meta_path())
		Run.meta_load()
		Abbey.start_descent("boss", "drowned", 4242)
		var most: int = int(f[3]) if f.size() > 3 else 3
		while Run.r.heroes.size() < most:
			var h: Dictionary = Run.r.heroes[0].duplicate(true)
			h.key = ["bulwark", "duelist", "warden", "elementalist"][Run.r.heroes.size()]
			h.name = ["Gunnhild", "Isaut of the Gate", "Bede", "Thibault"][Run.r.heroes.size()]
			Run.r.heroes.append(h)
		while Run.r.heroes.size() > most:
			Run.r.heroes.pop_back()
		var i := 0
		for h in Run.living():
			h.hp = int(Run.max_hp(h) * [0.75, 0.4, 0.3, 0.6][i % 4])
			h.stress = [20, 70, 104, 45][i % 4]
			i += 1
		var n: Dictionary = Run.node(Run.next_nodes()[0])
		n.type = "event"
		n.event = "empty_sickbed"
		n.erase("taken")
		Run.r.at = n.id
		m.run_ui.show_event(n)
		if f.size() > 2 and f[2] != "":
			for t in f[2].split(","):
				await create_timer(0.3).timeout
				view()._take(t, Run.living()[0])
		if f[0] == "drink":
			view()._pressed("bottle")
		await create_timer(0.9).timeout
		if f.size() > 1 and f[1] != "":
			view().point(f[1], true)
		await create_timer(0.6).timeout
		root.get_texture().get_image().save_jpg(a[0].path_join(f[0] + ".jpg"), 0.94)
		print("saved ", f[0])
	quit()
func view() -> SickbedView:
	for v in m.run_ui.screen.find_children("*", "SickbedView", true, false):
		if not v.is_queued_for_deletion():
			return v
	return m.run_ui.screen.get_node("Sickbed")
