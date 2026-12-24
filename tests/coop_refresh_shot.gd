extends SceneTree
# Co-op: what a guest sees while the host works (2026-12-23). The host changes the writ in the church (once, then four times
# in a fifth of a second), sets out, walks into an event and takes a choice; the guest's own screen is watched frame by
# frame through each. A change must pass over (step: the largest share of it in one frame, 1.0 is a cut), nothing that did
# not change may move, and no old picture may be left lying on the screen afterwards.
#   godot --headless --path . --script res://tests/coop_refresh_shot.gd -- host &
#   godot --path . --rendering-driver opengl3 --script res://tests/coop_refresh_shot.gd -- client <outdir>
const W := 320
const H := 200
const READY := "user://coop_look_ready"   # both copies run on one machine: the guest leaves this when it is watching
var m
var role := "host"
var out := ""
var fails := 0

func ok(c: bool, what: String) -> void:
	print("[%s] %s %s" % [role, "ok  " if c else "FAIL", what])
	if not c:
		fails += 1

func _wait(cond: Callable, secs: float) -> bool:
	var t0 := Time.get_ticks_msec()
	while not cond.call() and Time.get_ticks_msec() - t0 < secs * 1000.0:
		await process_frame
	return cond.call()

func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	role = a[0]
	out = a[1] if a.size() > 1 else ""
	SaveIO.dir = "user://test_saves_cooplook_" + role
	for f in ["meta.json", "run.json"]:
		SaveIO.remove(SaveIO.path(f))
	root.size = Vector2i(800, 500)   # half size: the software renderer must keep up with the host
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	if role == "host":
		DirAccess.remove_absolute(ProjectSettings.globalize_path(READY))
		await _host()
	else:
		DirAccess.make_dir_recursive_absolute(out)
		await _client()
	print("[%s] FAILS: %d" % [role, fails])
	quit()

func _secs(s: float) -> void:
	await create_timer(s).timeout

## Both machines turn the next room into the same event, as if the chart had been drawn so.
func _make_event() -> String:
	var ids: Array = Run.next_nodes()
	ids.sort()
	var n: Dictionary = Run.node(ids[0])
	n.type = "event"
	n.event = "singing_well" if Run.C.events.any(func(e): return String(e.id) == "singing_well") else String(Run.C.events[0].id)
	return String(ids[0])

func _host() -> void:
	ok(m.coop.host("Ann") == "", "opens the gate")
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.enter()
	ok(await _wait(func(): return m.coop.players.size() == 2, 600.0), "the guest comes in")
	m.coop.assign(Coop.tag_of(Abbey.party_heroes()[1]), 2)
	m.open_church()
	var ui = m.run_ui
	ui.hub_world = "drowned"
	ui.hub_obj = "hunt"
	ui.show_prepare()
	# the guest says when it is looking: it suggests a different thing for each act
	var said := func(k: String) -> bool: return String(m.coop.suggestions.get(2, "")) == k
	ok(await _wait(func(): return said.call("shape:purge"), 600.0), "the guest looks at the writ")
	ui.hub_obj = "road"
	ui.show_prepare()
	ok(await _wait(func(): return said.call("shape:delve"), 600.0), "and again")
	for k in ["hunt", "purge", "escort", "hunt"]:
		ui.hub_obj = k
		ui.show_prepare()
		await _secs(0.05)
	ok(await _wait(func(): return said.call("shape:road"), 600.0), "and is ready to go down")
	ui.hub_obj = "hunt"
	ui._begin_run()
	ok(await _wait(func(): return m.coop.run_checks.get(ui.serial, {}).size() == 2, 400.0), "both hold the chart")
	var nid := _make_event()
	await _secs(6.0)
	ok(ui.press("node:" + nid), "the host walks into the event")
	ok(await _wait(func(): return FileAccess.file_exists(READY), 400.0), "the guest has the event before it")
	var tag := ""
	for t in ui.tags:
		if String(t).begins_with("btn:"):
			tag = String(t)
			break
	ok(ui.press(tag), "and takes " + tag)
	await _wait(func(): return m.coop.players.size() == 1, 400.0)
	m.coop.leave()

func _client() -> void:
	ok(m.coop.join("127.0.0.1", "Bo") == "", "knocks")
	ok(await _wait(func(): return m.coop.my_slot == 2 and Run.guest, 400.0), "is let in")
	m.open_church()
	var ui = m.run_ui
	ok(await _wait(func(): return String(m.coop.church.get("page", "")) == "prepare", 400.0), "sees the writ")
	await _secs(2.0)
	await _watch("guest_prepare", func(): m.coop.suggest("shape:purge", "The Purge"), 1)
	await _watch("guest_prepare_fast", func(): m.coop.suggest("shape:delve", "The Delve"), 4)
	m.coop.suggest("shape:road", "The Long Road")
	ok(await _wait(func(): return m.coop.in_run and not Run.r.is_empty() and not ui.tags.is_empty(), 400.0), "goes down")
	await _secs(3.0)   # the chart is reported to the host before this machine changes it
	_make_event()
	ok(await _wait(func(): return ui.tags.any(func(t): return String(t).begins_with("btn:")) and not ui.tags.any(func(t): return String(t).begins_with("node:")), 400.0), "stands before the event")
	await _secs(3.0)
	(await _grab(true)).save_jpg(out + "/guest_event.jpg", 0.9)
	await _watch("guest_event_choice", func(): FileAccess.open(READY, FileAccess.WRITE).store_string("1"), 1)
	m.coop.leave()

func _grab(big := false) -> Image:
	await RenderingServer.frame_post_draw
	var im := root.get_texture().get_image()
	im.convert(Image.FORMAT_RGB8)
	if not big:
		im.resize(W, H, Image.INTERPOLATE_NEAREST)
	return im

## Waits for the host to redraw this screen, keeping the last frame before it, then measures the passing over.
func _watch(name: String, ask: Callable, _n: int) -> void:
	var ui = m.run_ui
	var scr0: int = ui.screen.get_instance_id()
	var before := (await _grab()).get_data()
	ask.call()
	var t0 := Time.get_ticks_msec()
	while ui.screen.get_instance_id() == scr0 and Time.get_ticks_msec() - t0 < 400000:
		before = (await _grab()).get_data()
	ok(ui.screen.get_instance_id() != scr0, name + ": the host's change arrives")
	var fr: Array = []
	var redraws := 1
	var last_id: int = ui.screen.get_instance_id()
	for k in 24:
		fr.append((await _grab()).get_data())
		if ui.screen.get_instance_id() != last_id:
			last_id = ui.screen.get_instance_id()
			redraws += 1
		if k == 4:
			(await _grab(true)).save_jpg("%s/%s_mid.jpg" % [out, name], 0.9)
	await _secs(1.5)
	var zi := await _grab(true)
	zi.save_jpg("%s/%s_end.jpg" % [out, name], 0.9)
	var Z := (await _grab()).get_data()
	ok(UiFlair._over == null or not is_instance_valid(UiFlair._over), name + ": no old picture left on the screen")
	var still := 0
	var all := 0
	var sum := []
	sum.resize(fr.size())
	sum.fill(0)
	for i in range(0, Z.size(), 3):
		var d: int = absi(before[i] - Z[i])
		if d <= 2:
			for f in fr:
				if absi(f[i] - Z[i]) > 6:
					still += 1
					break
		else:
			all += d
			for k in fr.size():
				sum[k] += absi(fr[k][i] - Z[i])
	var step := 0.0
	var last := all
	for k in fr.size():
		step = maxf(step, float(last - sum[k]) / maxf(1.0, all))
		last = sum[k]
	print("[client] %-20s redraws %d  still parts that strayed %d of %d  largest step %.2f" % [name, redraws, still, W * H, step])
