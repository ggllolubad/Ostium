extends SceneTree
## Pictures of an event that is a place (scripts/event_place.gd) out of a real run:  godot --path . --script res://tests/event_place_shot.gd -- <out dir> <case> ...
## case: event id[:pointed at[:chosen[:heroes]]] SHOT_SIZE=2560x1080 for another window
var m
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_event_place_shot"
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
	if a.size() > 1 and a[1] == "film":          # event:look,look:choose ...   with --fixed-fps 24; frames f_0000.jpg on
		var k := 0
		for c in a.slice(2):
			var f := String(c).split(":")
			_begin(f[0])
			var v: EventPlace = m.run_ui.screen.get_node("EventPlace")
			for i in 22:
				k = await _frame(a[0], k)
			for l in String(f[1]).split(","):
				v.point(l, true)
				for i in 17:
					k = await _frame(a[0], k)
				if l != f[2]:
					v.point(l, false)
					for i in 5:
						k = await _frame(a[0], k)
			v._choose(f[2])
			for i in 48:
				k = await _frame(a[0], k)
		print("clip done ", k)
		quit()
		return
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
		n.event = f[0]
		n.erase("taken")
		Run.r.at = n.id
		m.run_ui.show_event(n)
		await create_timer(1.0).timeout
		var v: EventPlace = m.run_ui.screen.get_node("EventPlace")
		if f.size() > 2 and f[2] != "":
			v._choose(f[2])
			await create_timer(1.0).timeout
		elif f.size() > 1 and f[1] != "":
			v.point(f[1], true)
			await create_timer(0.5).timeout
		var nm := f[0] + ("_did_" + f[2] if f.size() > 2 and f[2] != "" else ("_on_" + f[1] if f.size() > 1 else ""))
		root.get_texture().get_image().save_jpg(a[0].path_join(nm + ".jpg"), 0.94)
		print("saved ", nm)
	quit()
func _frame(d: String, k: int) -> int:
	await process_frame
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_jpg(d.path_join("f_%04d.jpg" % k), 0.93)
	return k + 1

func _begin(ev: String) -> void:
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	Abbey.start_descent("boss", "drowned", 4242)
	var i := 0
	for h in Run.living():
		h.hp = int(Run.max_hp(h) * [0.75, 0.4, 0.3, 0.6][i % 4])
		h.stress = [20, 70, 104, 45][i % 4]
		i += 1
	var n: Dictionary = Run.node(Run.next_nodes()[0])
	n.type = "event"
	n.event = ev
	Run.r.at = n.id
	m.run_ui.show_event(n)
