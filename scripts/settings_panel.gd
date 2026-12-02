class_name SettingsPanel
extends Control
## The settings sheet: a textured parchment panel over a dimmed screen. It holds the display mode and combat pacing;
## audio rows join it later. Opened from the title menu, the doors screen, or F11 / Alt+Enter toggles
## the display mode directly. Settings are saved with UiStyle.save_settings().

const MODES := [["windowed", "Windowed"], ["fullscreen", "Fullscreen (borderless)"]]

## Combat pacing (playtest 2026-12-01). Attack speed plays the Ordo's resolution faster; card speed sets how long a
## played card stays up over its hero, so slow leaves time to read it.
const ANIM := [["normal", "Normal"], ["fast", "Fast"]]
const CARD := [["slow", "Slow"], ["normal", "Normal"], ["fast", "Fast"]]

static func anim_speed() -> float:
	return 1.8 if String(UiStyle.settings.get("anim", "normal")) == "fast" else 1.0

static func card_hold() -> float:
	return {"slow": 2.4, "fast": 0.45}.get(String(UiStyle.settings.get("card_speed", "normal")), 1.0)

static func display_mode() -> String:
	return String(UiStyle.settings.get("display", "windowed"))

## Applies the saved display mode to the game window.
static func apply_display() -> void:
	if DisplayServer.get_name() == "headless":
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

## Opens the sheet on top of `host`.
static func open(host: Node) -> SettingsPanel:
	var p := SettingsPanel.new()
	p.z_index = 90
	host.add_child(p)
	p._build()
	return p

func _build() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	size = Vector2(1600, 1000)
	mouse_filter = Control.MOUSE_FILTER_STOP
	var dim := ColorRect.new()
	dim.color = Color(0.05, 0.03, 0.02, 0.6)
	dim.size = size
	add_child(dim)
	var sheet := Panel.new()
	sheet.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14))
	sheet.position = Vector2(520, 250)
	sheet.size = Vector2(560, 480)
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
	for m in MODES:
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
	var hint := UiStyle.label("F11 or Alt+Enter switches at any time.", 15, UiStyle.font_it, UiStyle.BROWN)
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
	var c := Button.new()
	c.text = "Close"
	c.position = Vector2(200, 414)
	c.size = Vector2(160, 44)
	c.pressed.connect(queue_free)
	sheet.add_child(c)

func _rebuild() -> void:
	for ch in get_children():
		ch.queue_free()
	_build()

func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventKey and ev.pressed and ev.keycode == KEY_ESCAPE:
		queue_free()
		get_viewport().set_input_as_handled()
