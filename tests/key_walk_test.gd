extends SceneTree
# The interface by keyboard (scripts/key_walk.gd): title, settings, prepare, map, event, rewards and back, with real key
# events. On every screen: the keys find something, their corners stand on it, every step moves them to a thing the
# pointer would reach, Enter does what a click does, and Esc goes back or opens the settings, never leaves for good.
# godot --headless --path . --script res://tests/key_walk_test.gd [-- <outdir>]   (with a display: a picture a screen)
var fails := 0
var out := ""
var m
var kw

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	fails += 0 if c else 1

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_keys"
	var args := OS.get_cmdline_user_args()
	out = args[0] if args.size() > 0 else ""
	if out != "":
		DirAccess.make_dir_recursive_absolute(out)
	root.size = Vector2i(1600, 1000)
	UiStyle.load_fonts()
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.meta_load()
	Run.meta.tutor_off = true
	Run.meta.crypt_offered = true
	Run.meta.welcomed = true
	Run.meta_save()
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	kw = root.get_node("KeyWalk")
	Tutor.quiet = true
	if m.hub.title_ui == null:
		m.hub.show_title()
	await _wait(2.4)
	# --- the title
	await _tab()
	ok(_text() == "Enter the abbey", "title: the keys come in on Enter the abbey (%s)" % _text())
	await _pic("title")
	var seen := await _round("title")
	ok(seen.has("Settings") and seen.has("Leave") and seen.has("Patch notes"), "title: every line of the menu is reached")
	await _to("Patch notes")
	await _key(KEY_ENTER)
	await _wait(0.8)
	ok(_find(PatchNotes) != null, "title: Enter opens the patch notes")
	await _key(KEY_ESCAPE)
	await _wait(0.8)
	ok(_find(PatchNotes) == null and m.hub.title_ui != null, "patch notes: Esc closes them, back on the title")
	await _to("Settings")
	await _key(KEY_ENTER)
	await _wait(0.6)
	ok(_find(SettingsPanel) != null, "title: Enter opens the settings")
	# --- the settings
	for pg in SettingsPanel.PAGES:
		await _to(String(pg[1]))
		await _key(KEY_ENTER)
		await _wait(0.5)
		ok(SettingsPanel.page == pg[0] and kw.on and _text() == String(pg[1]), "settings: %s opens and the keys stay on it (%s)" % [pg[1], _text()])
		await _round("settings " + pg[0])
	await _to("Sound")
	await _key(KEY_ENTER)
	await _wait(0.4)
	for k in 40:
		if kw.at is HSlider:
			break
		await _tab()
	if kw.at is HSlider:
		var v0: float = kw.at.value
		await _key(KEY_LEFT)
		ok(kw.at.value < v0, "settings: the arrows move a slider")
	else:
		ok(false, "settings: a slider is reached")
	await _pic("settings")
	await _key(KEY_ESCAPE)
	await _wait(0.5)
	ok(_find(SettingsPanel) == null, "settings: Esc closes them")
	# --- the yard and the church
	m.hub._play()
	await _wait(5.2)
	if m.hub.input_on:
		await _tab()
		ok(kw.spot.has("key"), "yard: the keys stand on a house")
		for k in 12:
			if String(kw.spot.get("key", "")) == "church":
				break
			await _tab()
		await _wait(0.8)
		await _pic("yard")
		await _key(KEY_ENTER)
		await _wait(2.4)
		ok(m.run_ui != null and m.run_ui.visible, "yard: Enter on the church goes in")
	else:
		ok(false, "yard: the way in ended")
	if m.run_ui == null or not m.run_ui.visible:
		m.open_church()
	await _wait(1.2)
	var ui = m.run_ui
	kw._let_go()
	await _tab()
	ok(_text() == "Prepare the expedition", "church: the keys come in on Prepare the expedition (%s)" % _text())
	await _round("church")
	await _to("Prepare the expedition")
	await _key(KEY_ENTER)
	await _wait(1.4)
	ok(ui.church_page == "prepare", "church: Enter prepares")
	# --- prepare
	ok(kw.on and _text() == "Descend", "prepare: the keys stand on Descend (%s)" % _text())
	await _round("prepare")
	await _key(KEY_ESCAPE)
	await _wait(1.2)
	ok(ui.church_page == "doors", "prepare: Esc goes back to the doors")
	await _key(KEY_ESCAPE)
	await _wait(2.0)
	ok(m.hub.visible and not ui.visible, "church: Esc goes back to the yard")
	m.open_church()
	await _wait(1.0)
	ui.show_prepare()
	await _wait(1.0)
	kw._let_go()
	await _tab()
	await _pic("prepare")
	await _to("Descend")
	await _key(KEY_ENTER)
	await _wait(3.0)
	ok(not Run.r.is_empty(), "prepare: Enter on Descend sets out")
	# --- the map
	ui.show_map()
	await _wait(1.6)
	kw._let_go()
	await _tab()
	ok(kw.at is BaseButton and String(kw.at.get_meta("sfx_press", "")) == "map.node.select", "map: the keys come in on a room that can be entered")
	await _pic("map")
	await _round("map")
	await _key(KEY_ESCAPE)
	await _wait(0.5)
	ok(_find(SettingsPanel) != null and not Run.r.is_empty(), "map: Esc opens the settings, the descent goes on")
	await _key(KEY_ESCAPE)
	await _wait(0.5)
	ok(_find(SettingsPanel) == null, "and closes them")
	await _to("The company")
	await _key(KEY_ENTER)
	await _wait(1.2)
	ok(_text() != "The company", "map: Enter opens the company")
	await _round("company")
	await _key(KEY_ESCAPE)
	await _wait(1.2)
	kw._let_go()
	await _tab()
	ok(kw.at is BaseButton and String(kw.at.get_meta("sfx_press", "")) == "map.node.select", "company: Esc goes back to the map")
	# --- an event
	var n: Dictionary = Run.node(Run.next_nodes()[0])
	Run.r.gold = 200
	n.event = Run.C.events.filter(func(e): return not e.has("place") and e.get("world", Run.r.world) == Run.r.world)[0].id      # since 2026-12-31 every event is a place
	ui.show_event(n)
	await _wait(1.8)
	kw._let_go()
	await _tab()
	ok(kw.at is Button and Run.event_for(n).options.any(func(o): return String(kw.at.text).begins_with(String(o.label))), "event: the keys come in on the first choice")
	await _pic("event")
	await _round("event")
	kw._let_go()
	await _tab()
	await _key(KEY_ENTER)
	await _wait(1.8)
	ok(kw.on and _text() in ["Onward", "Walk on", "Fight"], "event: Enter chooses, and the keys stand on the way on (%s)" % _text())
	# --- an event that is a place: two things are taken with the keys alone, the bottle given to a hero, and then the way on
	for h in Run.living():
		h.hp = 5
	n.erase("taken")
	n.event = "empty_sickbed"
	ui.show_event(n)
	await _wait(1.8)
	kw._let_go()
	await _tab()
	ok(kw.at is Button and Run.event_for(n).options.any(func(o): return kw.at.text == String(o.label)), "place: the keys come in on a thing that can be taken (%s)" % _text())
	await _pic("place")
	await _round("place")
	await _to("The Last Bottle")
	await _key(KEY_ENTER)
	await _wait(1.2)
	var first: Dictionary = Run.living()[0]
	await _to(String(first.name))
	await _key(KEY_ENTER)
	await _wait(1.2)
	ok(int(first.hp) > 5 and Run.things_left(n) == 1, "place: Enter on the bottle, then on a hero, and he has drunk it")
	await _to("Sit a While")
	await _key(KEY_ENTER)
	await _wait(1.2)
	kw._let_go()
	await _tab()
	ok(Run.things_left(n) == 0 and _text() == "Walk on", "place: after the second thing the keys stand on the way on (%s)" % _text())
	# --- rewards
	for kind in ["card", "relic", "gear", "talent", "subclass"]:
		Run.r.pending = [{"kind": kind, "hero": 0, "level": 5}]
		ui.show_reward()
		await _wait(1.6)
		kw._let_go()
		await _tab()
		await _pic("reward_" + kind)
		await _round("reward " + kind)
	Run.r.pending = [{"kind": "card", "hero": 0, "level": 5}]
	ui.show_reward()
	await _wait(1.4)
	kw._let_go()
	await _tab()
	var held: int = Run.r.heroes[0].deck.size()
	ok(kw.at is UiCard, "reward: the keys come in on the first card")
	await _key(KEY_ESCAPE)
	await _wait(0.5)
	ok(_find(SettingsPanel) != null and Run.r.pending.size() == 1, "reward: Esc opens the settings and gives nothing up")
	await _key(KEY_ESCAPE)
	await _wait(0.5)
	kw._let_go()
	await _tab()
	await _key(KEY_ENTER)
	await _wait(1.6)
	ok(Run.r.heroes[0].deck.size() == held + 1, "reward: Enter takes the card")
	# --- a fight keeps its keys, and the mouse takes over again
	kw._let_go()
	Run.r = {}
	ui.visible = false
	m.hub.visible = false
	m.party = ["bulwark", "hexweaver", "elementalist"]
	m._start_encounter(3)
	await _wait(1.5)
	await _tab()
	ok(not kw.on, "fight: Tab does nothing, the fight has its own keys")
	print("FAILS: %d" % fails)
	SaveIO.remove(Run.meta_path())
	quit(1 if fails > 0 else 0)

func _wait(s: float) -> void:
	await create_timer(s).timeout

func _key(k: int, shift := false) -> void:
	for down in [true, false]:
		var e := InputEventKey.new()
		e.keycode = k
		e.physical_keycode = k
		e.shift_pressed = shift
		e.pressed = down
		Input.parse_input_event(e)
		await process_frame
		await process_frame
	await process_frame

func _tab() -> void:
	await _key(KEY_TAB)

func _text() -> String:
	return String(kw.at.text) if kw.on and is_instance_valid(kw.at) and kw.at is Button else ""

func _find(cls) -> Node:
	return _look(root, cls)

func _look(n: Node, cls) -> Node:
	for c in n.get_children():
		if is_instance_of(c, cls) and not c.is_queued_for_deletion():
			return c
		var f := _look(c, cls)
		if f != null:
			return f
	return null

## Steps until the keys stand on the button that says `t`.
func _to(t: String) -> void:
	for k in 60:
		if _text() == t:
			return
		await _tab()
	ok(false, "reaches \"%s\"" % t)

## Once round the screen: every stop is marked, in the window and different from the last.
func _round(name: String) -> Array:
	var n: int = kw.things().size()
	var seen := []
	var bad := 0
	var last := Rect2()
	for k in n:
		await _tab()
		var r: Rect2 = kw._here()
		if not kw.on or not kw._marks.visible or r == last or not Rect2(-Stage.off, Stage.vs).intersects(r):
			bad += 1
		last = r
		seen.append(_text())
	ok(n > 0 and bad == 0, "%s: %d stops, each marked%s" % [name, n, "" if bad == 0 else ", %d bad" % bad])
	return seen

func _pic(name: String) -> void:
	if out == "":
		return
	await _wait(0.4)
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_jpg("%s/%s.jpg" % [out, name], 0.9)
