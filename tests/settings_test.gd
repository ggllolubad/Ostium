extends SceneTree
# Settings (2026-12-10): the sheet's four pages build, shortcuts can be given new keys and never share one, the
# comfort settings do what they say, the controller's stick curve has a dead centre, and the build's version line reads.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func key(k: int, ctrl := false) -> InputEventKey:
	var e := InputEventKey.new()
	e.keycode = k
	e.pressed = true
	e.ctrl_pressed = ctrl
	return e

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_settings"
	SaveIO.remove(SaveIO.path(UiStyle.SETTINGS_FILE))
	UiStyle.settings = {}
	# ---- keys
	ok(Keys.code("play") == KEY_SPACE and Keys.name_of("log") == "L", "shortcuts start on their usual keys")
	ok(Keys.pressed(key(KEY_SPACE), "play") and not Keys.pressed(key(KEY_L), "play"), "a shortcut answers its own key only")
	ok(not Keys.pressed(key(KEY_L, true), "log"), "and not with Ctrl held: that is another shortcut")
	ok(Keys.assign("log", KEY_R) == "" and Keys.code("log") == KEY_R and Keys.pressed(key(KEY_R), "log") and not Keys.pressed(key(KEY_L), "log"), "a shortcut moves to a new key")
	var swapped := Keys.assign("glossary", KEY_R)
	ok(swapped != "" and Keys.code("glossary") == KEY_R and Keys.code("log") == KEY_G, "taking a key another shortcut holds swaps the two")
	var seen := {}
	for a in Keys.ACTIONS:
		seen[Keys.code(a[0])] = true
	ok(seen.size() == Keys.ACTIONS.size(), "no two shortcuts share a key")
	ok(Keys.assign("play", KEY_ESCAPE) == "reserved" and Keys.assign("play", KEY_ENTER) == "reserved" and Keys.code("play") == KEY_SPACE, "Esc and Enter cannot be given away")
	var saved := SaveIO.read_json(SaveIO.path(UiStyle.SETTINGS_FILE))
	ok(typeof(saved.get("keys")) == TYPE_DICTIONARY and int(saved["keys"].get("glossary", 0)) == KEY_R, "changed keys are saved with the settings")
	UiStyle.settings = saved   # as loaded at the next launch (numbers come back from JSON as floats)
	ok(Keys.code("glossary") == KEY_R and Keys.pressed(key(KEY_R), "glossary"), "and read back at the next launch")
	Keys.reset()
	ok(Keys.code("log") == KEY_L and Keys.code("glossary") == KEY_G and not UiStyle.settings.has("keys"), "Reset keys puts every key back")
	# ---- comfort
	ok(not UiStyle.reduced_motion() and is_equal_approx(UiStyle.read_scale(), 1.0), "reduced motion is off and the reading size normal until chosen")
	var frame := Control.new()   # the window lays out its own children; a control inside another keeps its place
	root.add_child(frame)
	var box := Control.new()
	frame.add_child(box)
	box.position = Vector2(100, 100)
	await process_frame
	ok(box.position == Vector2(100, 100), "(the test's box stands where it was put)")
	UiStyle.settings["reduced_motion"] = true
	Vfx.shake(box, 9.0, 0.2)
	var still := true
	for i in 12:
		await process_frame
		still = still and box.position == Vector2(100, 100)
	ok(still, "with reduced motion on, the screen shake does nothing")
	UiStyle.settings["reduced_motion"] = false
	Vfx.shake(box, 9.0, 0.2)
	var moved := false
	for i in 12:
		await process_frame
		moved = moved or box.position != Vector2(100, 100)
	ok(moved, "with it off, the shake moves the screen")
	await create_timer(0.3).timeout
	ok(box.position == Vector2(100, 100), "and comes to rest where it started")
	frame.queue_free()
	UiStyle.settings["read_size"] = "large"
	ok(is_equal_approx(UiStyle.read_scale(), 1.25), "the large reading size is a quarter bigger")
	UiStyle.settings.erase("read_size")
	# ---- display
	ok(SettingsPanel.vsync() and SettingsPanel.fps_cap() == 0 and SettingsPanel.window_size() == "max", "v-sync on, no frame limit and a maximised window until chosen")
	UiStyle.settings["fps_cap"] = 60
	SettingsPanel.apply_display()
	ok(Engine.max_fps == 60, "the frame limit is applied")
	UiStyle.settings["fps_cap"] = 0
	SettingsPanel.apply_display()
	ok(Engine.max_fps == 0, "and lifted")
	# ---- the controller's stick
	var pad := root.get_node_or_null("Pad")
	ok(pad != null, "the controller script is loaded with the game")
	if pad != null:
		ok(pad.curve(Vector2(0.15, 0.1)) == Vector2.ZERO, "a stick resting off-centre does not move the pointer")
		ok(pad.curve(Vector2(1, 0)).is_equal_approx(Vector2(1, 0)), "a full push is full speed")
		ok(pad.curve(Vector2(0.5, 0)).x < 0.3 and pad.curve(Vector2(0.5, 0)).x > 0.05, "a half push is slow, for fine aim")
	# ---- the sheet's four pages
	var host := Control.new()
	root.add_child(host)
	var built := true
	for pg in SettingsPanel.PAGES:
		SettingsPanel.page = pg[0]
		var p := SettingsPanel.open(host)
		await process_frame
		built = built and p.get_child_count() >= 2 and p._sheet != null and p._sheet.get_child_count() > 6
		p.queue_free()
		await process_frame
	ok(built, "the Display, Sound, Game and Controls pages all build")
	# rebinding through the page: click a key's button, press a key
	SettingsPanel.page = "controls"
	var cp := SettingsPanel.open(host)
	await process_frame
	(cp._sheet.get_node("key_paths") as Button).pressed.emit()
	await process_frame
	ok(SettingsPanel.capturing and cp._capture == "paths", "clicking a key's button waits for the new key")
	cp._input(key(KEY_O))
	await process_frame
	ok(Keys.code("paths") == KEY_O and not SettingsPanel.capturing, "the next key pressed becomes the shortcut's key")
	(cp._sheet.get_node("key_paths") as Button).pressed.emit()
	await process_frame
	cp._input(key(KEY_ESCAPE))
	await process_frame
	ok(Keys.code("paths") == KEY_O and not SettingsPanel.capturing, "Esc leaves the key as it was")
	cp.queue_free()
	Keys.reset()
	SettingsPanel.page = "display"
	# ---- version
	var v := PatchNotes.version_line()
	ok(v.begins_with("Ostium " + String(ProjectSettings.get_setting("application/config/version"))) and v.contains("Playtest"), "the version line names the game, its version and the build: %s" % v)
	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
