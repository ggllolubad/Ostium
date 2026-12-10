class_name SettingsPanel
extends Control
## The settings sheet: a textured parchment panel over a dimmed screen. It holds the display mode, combat pacing and
## the volume of each kind of sound. Opened from the title menu, the doors screen, the fight (its Settings button or Esc), or F11 / Alt+Enter toggles
## the display mode directly. Settings are saved with UiStyle.save_settings().

const MODES := [["windowed", "Windowed"], ["fullscreen", "Fullscreen (borderless)"]]

## Combat pacing (playtest 2026-12-01). Attack speed plays the Ordo's resolution faster; card speed sets how long a
## played card stays up over its hero, so slow leaves time to read it.
const ANIM := [["normal", "Normal"], ["fast", "Fast"]]
const CARD := [["slow", "Slow"], ["normal", "Normal"], ["fast", "Fast"]]

## Volume sliders (Cole, 2026-12-03): label and the buses each one sets. Voices go with sound effects.
const VOLUMES := [["Everything", ["Master"]], ["Music", ["Music"]], ["Ambience", ["Ambience"]],
	["Sound effects", ["SFX", "Voice"]], ["Interface", ["UI"]]]

static func anim_speed() -> float:
	return 1.8 if String(UiStyle.settings.get("anim", "normal")) == "fast" else 1.0

static func card_hold() -> float:
	return {"slow": 2.4, "fast": 0.45}.get(String(UiStyle.settings.get("card_speed", "normal")), 1.0)

static func display_mode() -> String:
	return String(UiStyle.settings.get("display", "fullscreen"))   # fullscreen until the player picks windowed

## Applies the saved display mode to the game window.
static func apply_display() -> void:
	if DisplayServer.get_name() == "headless" or Demo.web():   # the browser page has its own fullscreen button
		return
	if display_mode() == "fullscreen":
		DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_FULLSCREEN)
	else:
		DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_MAXIMIZED)

static func set_display(mode: String) -> void:
	UiStyle.settings["display"] = mode
	UiStyle.save_settings()
	apply_display()

static func toggle_display() -> void:
	set_display("windowed" if display_mode() == "fullscreen" else "fullscreen")

## Opens the sheet on top of `host`. In a fight (`in_fight`) the playtest unlock is left off the sheet: it changes the
## church and the doors, not the fight under it.
var in_fight := false

static func open(host: Node, in_fight := false) -> SettingsPanel:
	Telemetry.event("settings")
	var p := SettingsPanel.new()
	p.in_fight = in_fight
	p.z_index = 90
	host.add_child(p)
	p._build()
	return p

## The lessons draw on their own layer above everything (Tutor is a CanvasLayer), so a lesson's spotlight and box lay
## across this sheet and covered part of it (2026-12-10). They step back while the sheet is open and return with it.
var _lesson_hidden := false

func _enter_tree() -> void:
	if Tutor.inst != null and is_instance_valid(Tutor.inst) and Tutor.inst.visible:
		Tutor.inst.visible = false
		_lesson_hidden = true

func _exit_tree() -> void:
	if _lesson_hidden and Tutor.inst != null and is_instance_valid(Tutor.inst):
		Tutor.inst.visible = true
	_lesson_hidden = false

func _build() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	size = Vector2(1600, 1000)
	mouse_filter = Control.MOUSE_FILTER_STOP
	var dim := ColorRect.new()
	dim.color = Color(0.05, 0.03, 0.02, 0.6)
	dim.size = size
	Stage.bleed(dim)
	add_child(dim)
	var sheet := Panel.new()
	sheet.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14))
	sheet.position = Vector2(520, 50)
	sheet.size = Vector2(560, 900)   # taller for the play-data switch (2026-12-08)
	add_child(sheet)
	var t := UiStyle.label("Settings", 38, UiStyle.font_bl, UiStyle.RED_D)
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	t.position = Vector2(0, 22)
	t.size = Vector2(560, 50)
	sheet.add_child(t)
	var r := UiStyle.label("Display", 22, UiStyle.font_sc, UiStyle.INK)
	r.position = Vector2(40, 106)
	r.size = Vector2(480, 30)
	sheet.add_child(r)
	var y := 144.0
	for m in ([] if Demo.web() else MODES):   # in a browser the page's own fullscreen button does this
		var b := Button.new()
		b.text = m[1]
		b.position = Vector2(40, y)
		b.size = Vector2(480, 50)
		b.add_theme_font_override("font", UiStyle.font_sc)
		b.add_theme_font_size_override("font_size", 20)
		if display_mode() == m[0]:
			b.add_theme_stylebox_override("normal", UiStyle.tex_box("slip_sel"))
			b.add_theme_stylebox_override("hover", UiStyle.tex_box("slip_sel"))
			b.add_theme_color_override("font_color", UiStyle.RED_D)
		var mode: String = m[0]
		b.pressed.connect(func(): SettingsPanel.set_display(mode); _rebuild())
		sheet.add_child(b)
		y += 58
	var keys := "Cmd+Ctrl+F or Option+Enter" if OS.has_feature("macos") else "F11 or Alt+Enter"
	var hint := UiStyle.label(keys + " switches at any time." if not Demo.web() else "Use the fullscreen button under the game on its itch.io page.", 15, UiStyle.font_it, UiStyle.BROWN)
	hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	hint.position = Vector2(0, 264)
	hint.size = Vector2(560, 24)
	sheet.add_child(hint)
	# combat pacing: two rows of choices, the current one marked like the display mode
	y = 304.0
	for row in [["Attack animations", "anim", ANIM, "normal"], ["Played cards", "card_speed", CARD, "normal"]]:
		var rl := UiStyle.label(row[0], 20, UiStyle.font_sc, UiStyle.INK)
		rl.position = Vector2(40, y + 8)
		rl.size = Vector2(190, 30)
		sheet.add_child(rl)
		var opts: Array = row[2]
		var bw: float = (480.0 - 190.0 - 6.0 * (opts.size() - 1)) / opts.size()
		for i in opts.size():
			var o: Array = opts[i]
			var ob := Button.new()
			ob.text = o[1]
			ob.position = Vector2(230 + i * (bw + 6.0), y)
			ob.size = Vector2(bw, 42)
			ob.add_theme_font_override("font", UiStyle.font_sc)
			ob.add_theme_font_size_override("font_size", 17)
			if String(UiStyle.settings.get(row[1], row[3])) == o[0]:
				ob.add_theme_stylebox_override("normal", UiStyle.tex_box("slip_sel"))
				ob.add_theme_stylebox_override("hover", UiStyle.tex_box("slip_sel"))
				ob.add_theme_color_override("font_color", UiStyle.RED_D)
			var key: String = row[1]
			var val: String = o[0]
			ob.pressed.connect(func(): UiStyle.settings[key] = val; UiStyle.save_settings(); _rebuild())
			sheet.add_child(ob)
		y += 50
	# sound: one slider per kind, applied as it moves, saved when let go
	var sl := UiStyle.label("Sound", 22, UiStyle.font_sc, UiStyle.INK)
	sl.position = Vector2(40, y + 8)
	sl.size = Vector2(480, 30)
	sheet.add_child(sl)
	y += 46
	for row in VOLUMES:
		var vl := UiStyle.label(row[0], 20, UiStyle.font_sc, UiStyle.INK)
		vl.position = Vector2(40, y)
		vl.size = Vector2(170, 30)
		sheet.add_child(vl)
		var buses: Array = row[1]
		var s := HSlider.new()
		s.name = "vol_" + String(buses[0])
		s.min_value = 0.0
		s.max_value = 1.0
		s.step = 0.01
		s.value = Sfx.volume(buses[0])
		s.position = Vector2(220, y + 4)
		s.size = Vector2(240, 26)
		_style_slider(s)
		var pct := UiStyle.label("%d%%" % roundi(s.value * 100), 17, UiStyle.font_sc, UiStyle.BROWN)
		pct.position = Vector2(468, y + 2)
		pct.size = Vector2(60, 28)
		s.value_changed.connect(func(v: float):
			for b in buses:
				Sfx.set_volume(b, v, false)
			pct.text = "%d%%" % roundi(v * 100))
		s.drag_ended.connect(func(_changed: bool):
			UiStyle.save_settings()
			if "SFX" in buses or "UI" in buses or "Master" in buses:
				Sfx.play("ui.press"))   # a sample at the new level
		sheet.add_child(s)
		sheet.add_child(pct)
		y += 44
	# playtest: every calling and door unlocked (was a button on the church screen; moved here 2026-12-04);
	# not in the browser demo, which is only the first world
	y += 14
	var pt := Button.new()
	pt.visible = not Demo.active() and not in_fight
	pt.text = "Playtest: unlock everything  \u00b7  %s" % ("on" if Run.playtest_all() else "off")
	pt.tooltip_text = "Every calling unlocked and every world's door open, to try anything straight away. Saved with your settings; turn it off to play the unlocks normally. Your real progress is untouched."
	pt.position = Vector2(40, y)
	pt.size = Vector2(480, 44)
	pt.add_theme_font_override("font", UiStyle.font_sc)
	pt.add_theme_font_size_override("font_size", 18)
	if Run.playtest_all():
		pt.add_theme_stylebox_override("normal", UiStyle.tex_box("slip_sel"))
		pt.add_theme_stylebox_override("hover", UiStyle.tex_box("slip_sel"))
		pt.add_theme_color_override("font_color", UiStyle.RED_D)
	pt.disabled = Run.guest
	pt.pressed.connect(func():
		UiStyle.settings["playtest_all"] = not Run.playtest_all()
		UiStyle.save_settings()
		_rebuild())
	sheet.add_child(pt)
	y += 44.0 if pt.visible else -14.0
	# play data (2026-12-08): anonymous card picks and plays, sent to help balance the cards; on unless turned off
	y += 8
	var pd := Button.new()
	var sharing := bool(UiStyle.settings.get("share_play_data", true))
	pd.text = "Share anonymous play data  \u00b7  %s" % ("on" if sharing else "off")
	pd.tooltip_text = "Helps balance the cards: which cards you are offered, take, play and leave in hand, and how each descent ends, sent once a descent is over. No names and nothing about your computer. Turn it off to keep it all here."
	pd.position = Vector2(40, y)
	pd.size = Vector2(480, 44)
	pd.add_theme_font_override("font", UiStyle.font_sc)
	pd.add_theme_font_size_override("font_size", 18)
	if sharing:
		pd.add_theme_stylebox_override("normal", UiStyle.tex_box("slip_sel"))
		pd.add_theme_stylebox_override("hover", UiStyle.tex_box("slip_sel"))
		pd.add_theme_color_override("font_color", UiStyle.RED_D)
	pd.disabled = Run.guest
	pd.pressed.connect(func():
		UiStyle.settings["share_play_data"] = not sharing
		UiStyle.save_settings()
		_rebuild())
	sheet.add_child(pd)
	y += 44.0
	var c := Button.new()
	c.text = "Close"
	c.position = Vector2(40, y + 24)
	c.size = Vector2(160, 44)
	c.pressed.connect(queue_free)
	sheet.add_child(c)
	# where the saves are: opens the folder in Explorer (2026-12-03)
	var sf := Button.new()
	sf.text = "Open save folder"
	sf.tooltip_text = "Your progress, current descent and settings:\n" + SaveIO.folder()
	sf.position = Vector2(220, y + 24)
	sf.size = Vector2(300, 44)
	sf.pressed.connect(func(): OS.shell_open(SaveIO.folder()))
	sf.visible = not Demo.web()   # in a browser the saves live in the browser's own storage
	sheet.add_child(sf)

## Ink on parchment: a thin brown groove, the filled part in the sheet's red, a round red grabber.
static func _style_slider(s: HSlider) -> void:
	var groove := StyleBoxFlat.new()
	groove.bg_color = Color(UiStyle.BROWN, 0.35)
	groove.content_margin_top = 3
	groove.content_margin_bottom = 3
	groove.set_corner_radius_all(3)
	var fill := groove.duplicate()
	fill.bg_color = UiStyle.RED_D
	var hi := groove.duplicate()
	hi.bg_color = Color(UiStyle.RED_D).lightened(0.15)
	s.add_theme_stylebox_override("slider", groove)
	s.add_theme_stylebox_override("grabber_area", fill)
	s.add_theme_stylebox_override("grabber_area_highlight", hi)
	var img := Image.create(18, 18, false, Image.FORMAT_RGBA8)
	for yy in 18:
		for xx in 18:
			var d := Vector2(xx - 8.5, yy - 8.5).length()
			if d <= 8.0:
				img.set_pixel(xx, yy, UiStyle.RED_D if d <= 6.5 else UiStyle.INK)
	var tex := ImageTexture.create_from_image(img)
	s.add_theme_icon_override("grabber", tex)
	s.add_theme_icon_override("grabber_highlight", tex)

func _rebuild() -> void:
	for ch in get_children():
		ch.queue_free()
	_build()

func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventKey and ev.pressed and not ev.echo and ev.keycode == KEY_ESCAPE:
		queue_free()
		get_viewport().set_input_as_handled()
	elif ev is InputEventKey and in_fight:
		get_viewport().set_input_as_handled()   # the fight under the sheet takes no keys while it is open
