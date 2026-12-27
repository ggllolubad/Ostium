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
const VOLUMES := [["Everything", ["Master"], "all of it together"], ["Music", ["Music"], "the Abbey, the road and the fights"], ["Ambience", ["Ambience"], "wind, water, bells and fire"],
	["Sound effects", ["SFX", "Voice"], "blows, spells and voices"], ["Interface", ["UI"], "cards, coins, paper and wax"]]

static func anim_speed() -> float:
	return 1.8 if String(UiStyle.settings.get("anim", "normal")) == "fast" else 1.0

static func card_hold() -> float:
	return {"slow": 2.4, "fast": 0.45}.get(String(UiStyle.settings.get("card_speed", "normal")), 1.0)

static func display_mode() -> String:
	return String(UiStyle.settings.get("display", "fullscreen"))   # fullscreen until the player picks windowed

## Window sizes offered in windowed mode (2026-12-10), in screen pixels. "max" is the window maximised, as before.
## The stage fits itself to any of them (scripts/stage.gd), so none changes the layout; the list only saves dragging
## the window's edge. A size is offered when the screen has room for it.
const WINDOW_SIZES := [[1280, 720], [1280, 800], [1600, 900], [1600, 1000], [1920, 1080], [1920, 1200], [2560, 1440], [2560, 1600]]
const FPS_CAPS := [[0, "None"], [60, "60"], [120, "120"], [144, "144"]]

static func window_size() -> String:
	return String(UiStyle.settings.get("win_size", "max"))

## The sizes this screen has room for, as "WxH" strings.
static func sizes_that_fit() -> Array:
	var out := []
	if DisplayServer.get_name() == "headless":
		return out
	var room := DisplayServer.screen_get_usable_rect(DisplayServer.window_get_current_screen()).size
	for z in WINDOW_SIZES:
		if z[0] <= room.x and z[1] <= room.y:
			out.append("%dx%d" % [z[0], z[1]])
	return out

static func vsync() -> bool:
	return bool(UiStyle.settings.get("vsync", true))

static func fps_cap() -> int:
	return int(UiStyle.settings.get("fps_cap", 0))

## Applies the saved display settings to the game window: mode, window size, v-sync and the frame limit.
static func apply_display() -> void:
	Engine.max_fps = fps_cap()
	if DisplayServer.get_name() == "headless" or Demo.web():   # the browser page has its own fullscreen button
		return
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_ENABLED if vsync() else DisplayServer.VSYNC_DISABLED)
	if display_mode() == "fullscreen":
		DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_FULLSCREEN)
		return
	var ws := window_size()
	if ws == "max" or not sizes_that_fit().has(ws):
		DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_MAXIMIZED)
		return
	var want := Vector2i(int(ws.get_slice("x", 0)), int(ws.get_slice("x", 1)))
	DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_WINDOWED)
	DisplayServer.window_set_size(want)
	var area := DisplayServer.screen_get_usable_rect(DisplayServer.window_get_current_screen())
	DisplayServer.window_set_position(area.position + (area.size - want) / 2)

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
	SettingsPanel.capturing = false
	if _lesson_hidden and Tutor.inst != null and is_instance_valid(Tutor.inst):
		Tutor.inst.visible = true
	_lesson_hidden = false

## The sheet has five pages (Graphics since 2026-12-27; four from 2026-12-10: it had outgrown one): Display, Sound, Game and Controls. The page shown is
## remembered while the game runs.
const PAGES := [["display", "Display"], ["graphics", "Graphics"], ["sound", "Sound"], ["game", "Game"], ["controls", "Controls"]]
const SHEET_W := 978.0
const SHEET_H := 920.0
const RAIL := 182.0               # the index tongues down the left
const COL := 270.0                # left margin of a page's rows
const ROW_W := 648.0              # a full-width row
const OPT_X := 246.0              # where every row's choices begin, from COL, and how far apart they stand: On, Slow,
const OPT_W := 100.0              # Normal, 60 and the rest line up down the whole sheet (review 2026-12-23)
const SAYS := {
	"Display mode": "Fullscreen fills the screen. Windowed lets you size it.",
	"V-sync": "Stops tearing by drawing in step with the screen.",
	"Frame limit": "A limit keeps a laptop cooler and quieter.",
	"Preset": "Sets everything under Detail at once.",
	"Anti-aliasing": "Smooths jagged edges.",
	"Floor shadows": "Shadows and reflections under the fighters.",
	"Figure light": "How finely light falls round each fighter.",
	"Abbey figures": "How often the Abbey's people are redrawn.",
	"Effects": "Sparks and motes from blows and spells.",
	"Meter": "Frame rate in the corner, saved to a log. F3 toggles it.",
	"Attack animations": "How fast the fight plays out.",
	"Played cards": "How long a played card stays over its hero.",
	"Reading size": "Large makes cards and tooltips a quarter bigger.",
	"Tips": "Short hints the first time you meet something.",
	"Reduced motion": "No screen shake or judder.",
	"Interface effects": "Coins and seals when you buy or sign.",
	"Unlock everything": "Every calling and door open. Real progress is untouched.",
}
static var page := "display"
static var capturing := false     # the Controls page is waiting for a key: no shortcut may fire meanwhile
var _sheet: Panel
var _capture := ""                # the shortcut waiting for its new key
var _note := ""                   # a line under the keys: what the last change did

func _build() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	size = Vector2(1600, 1000)
	mouse_filter = Control.MOUSE_FILTER_STOP
	var dim := ColorRect.new()
	dim.color = Color(0.05, 0.03, 0.02, 0.6)
	dim.size = size
	Stage.bleed(dim)
	add_child(dim)
	_lay_sheet()
	UiFlair.appear(self, 0.16)

## The sheet with the page now open; laid again whenever a page or an option is picked.
func _lay_sheet() -> void:
	var sheet := Panel.new()
	_sheet = sheet
	sheet.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14))
	sheet.position = Vector2((1600 - SHEET_W) / 2.0, 40)
	sheet.size = Vector2(SHEET_W, SHEET_H)
	add_child(sheet)
	# ruled as a scribe rules a page: a double red frame inset from the edge (review 2026-12-17: a flat panel)
	for r in [[16.0, 1.6, 0.7], [22.0, 0.8, 0.5]]:
		var fr := Line2D.new()
		var m: float = r[0]
		fr.points = PackedVector2Array([Vector2(m, m), Vector2(SHEET_W - m, m), Vector2(SHEET_W - m, SHEET_H - m), Vector2(m, SHEET_H - m)])
		fr.closed = true
		fr.width = r[1]
		fr.default_color = Color(0.55, 0.12, 0.09, r[2])
		sheet.add_child(fr)
	var t := UiStyle.label("Settings", 38, UiStyle.font_bl, UiStyle.RED_D)
	t.position = Vector2(44, 34)
	t.size = Vector2(RAIL + 20, 50)
	sheet.add_child(t)
	var pt := UiStyle.label(String(PAGES.filter(func(pg): return pg[0] == page)[0][1]), 34, UiStyle.font_sc, UiStyle.INK)
	pt.position = Vector2(COL, 40)
	pt.size = Vector2(ROW_W, 44)
	sheet.add_child(pt)
	var spine := ColorRect.new()
	spine.color = Color(0.55, 0.12, 0.09, 0.45)
	spine.position = Vector2(COL - 30, 112)
	spine.size = Vector2(1.5, 640)
	spine.mouse_filter = Control.MOUSE_FILTER_IGNORE
	sheet.add_child(spine)
	# the index down the left
	for k in PAGES.size():
		var pg: Array = PAGES[k]
		var tb := Button.new()
		tb.set_meta("ink", "choice")
		tb.text = pg[1]
		tb.position = Vector2(40, 116 + k * 64)
		tb.size = Vector2(RAIL, 50)
		tb.focus_mode = Control.FOCUS_NONE
		sheet.add_child(tb)
		if page == pg[0]:
			Ink.banner(tb)
			tb.add_theme_font_size_override("font_size", 24)
		else:
			Ink.link(tb)
			tb.add_theme_font_override("font", UiStyle.font_sc)
			tb.add_theme_font_size_override("font_size", 24)
		var id: String = pg[0]
		tb.pressed.connect(func(): SettingsPanel.page = id; _rebuild())
	var y := 102.0
	match page:
		"sound": y = _page_sound(y)
		"game": y = _page_game(y)
		"controls": y = _page_controls(y)
		"graphics": y = _page_graphics(y)
		_: y = _page_display(y)
	# the foot of every page: close, the save folder, and which build this is
	var c := Button.new()
	c.text = "Close"
	c.position = Vector2(COL + ROW_W / 2.0 - 120, SHEET_H - 96)   # the one thing to press on every page, in the middle
	c.size = Vector2(240, 48)
	c.pressed.connect(queue_free)
	sheet.add_child(c)
	Ink.scroll(c)
	c.add_theme_font_size_override("font_size", 21)
	var sf := Button.new()
	sf.text = "Save folder"
	sf.tooltip_text = "Your progress, current descent and settings:\n" + SaveIO.folder()
	sf.position = Vector2(56, SHEET_H - 90)
	sf.size = Vector2(130, 38)
	sf.pressed.connect(func(): OS.shell_open(SaveIO.folder()))
	sf.visible = not Demo.web()   # in a browser the saves live in the browser's own storage
	sheet.add_child(sf)
	Ink.link(sf)
	var ver := UiStyle.label(PatchNotes.version_line(), 15, UiStyle.font_it, UiStyle.BROWN)
	ver.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	ver.position = Vector2(COL, SHEET_H - 44)
	ver.size = Vector2(ROW_W, 22)
	ver.tooltip_text = "Which build of Ostium this is. Quote it when you report a bug."
	ver.mouse_filter = Control.MOUSE_FILTER_STOP
	sheet.add_child(ver)

## A choice or tab button in the sheet's style; the chosen one is marked like a selected slip.
func _slip(text: String, pos: Vector2, sz: Vector2, chosen: bool, fs := 17, left := false) -> Button:
	# written on the sheet, not boxed (2026-12-17): the chosen word in red ink with a pen stroke under it
	var b := Button.new()
	b.set_meta("ink", "choice")
	b.text = text
	b.position = pos
	b.size = sz
	b.clip_text = true
	b.focus_mode = Control.FOCUS_NONE
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	for st in ["normal", "hover", "pressed", "disabled", "focus", "hover_pressed"]:
		b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
	b.add_theme_font_override("font", UiStyle.font_it)
	b.add_theme_font_size_override("font_size", fs + 2)
	var c: Color = UiStyle.RED_D if chosen else UiStyle.INK
	for k in ["font_color", "font_pressed_color", "font_focus_color"]:
		b.add_theme_color_override(k, c)
	b.add_theme_color_override("font_hover_color", UiStyle.RED_D)
	_sheet.add_child(b)
	if chosen:
		# a red plaque edged in gold, short enough to leave the line under the row clear
		var box := StyleBoxFlat.new()
		box.bg_color = Color(0.46, 0.08, 0.06)
		box.border_color = Color(0.72, 0.56, 0.26)
		box.set_border_width_all(2)
		box.set_corner_radius_all(3)
		box.expand_margin_top = -3
		box.expand_margin_bottom = -3
		box.shadow_color = Color(0.1, 0.04, 0.02, 0.35)
		box.shadow_size = 3
		for st in ["normal", "hover", "pressed", "disabled", "focus", "hover_pressed"]:
			b.add_theme_stylebox_override(st, box)
		for k in ["font_color", "font_pressed_color", "font_focus_color", "font_hover_color", "font_hover_pressed_color"]:
			b.add_theme_color_override(k, Color(0.98, 0.92, 0.76))
	return b

func _head(text: String, y: float) -> float:
	var r := UiStyle.label(text, 22, UiStyle.font_sc, UiStyle.INK)
	r.add_theme_color_override("font_color", UiStyle.RED_D)
	r.position = Vector2(COL, y)
	r.size = Vector2(ROW_W, 30)
	_sheet.add_child(r)
	var ln := ColorRect.new()
	ln.color = Color(UiStyle.INK, 0.35)
	ln.position = Vector2(COL, y + 31)
	ln.size = Vector2(ROW_W, 1)
	ln.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_sheet.add_child(ln)
	return y + 42.0

func _hint(text: String, y: float, lines := 1) -> float:
	var h := UiStyle.label(text, 16, UiStyle.font_it, UiStyle.BROWN)
	h.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	h.position = Vector2(COL + OPT_X, y)   # under the choices it speaks of
	h.size = Vector2(ROW_W - OPT_X, 22 * lines)
	_sheet.add_child(h)
	return y + 22.0 * lines + 8.0

## A named row of choices: `opts` are [value, label]; the one equal to `now` is marked. `pick` gets the value chosen.
func _choices(label: String, opts: Array, now, y: float, pick: Callable, tip := "", off := false) -> float:
	var rl := UiStyle.label(label, 20, UiStyle.font_sc, UiStyle.INK)
	rl.position = Vector2(COL, y + 8)
	rl.size = Vector2(OPT_X - 6, 30)
	rl.tooltip_text = tip
	rl.mouse_filter = Control.MOUSE_FILTER_STOP if tip != "" else Control.MOUSE_FILTER_IGNORE
	_sheet.add_child(rl)
	var per := 4
	for i in opts.size():
		var o: Array = opts[i]
		var ob := _slip(String(o[1]), Vector2(COL + OPT_X + (i % per) * OPT_W, y + int(i / per) * 42.0), Vector2(OPT_W - 4, 42), typeof(o[0]) == typeof(now) and o[0] == now, 17, true)
		ob.tooltip_text = tip
		ob.disabled = off
		var val = o[0]
		ob.pressed.connect(func(): pick.call(val))
	y += maxf(0.0, ceil(opts.size() / float(per)) - 1.0) * 42.0
	return _says(label, y + 42.0)

## What a row does, written small under it. Returns where the next row starts.
func _says(label: String, y: float) -> float:
	if not SAYS.has(label):
		return y + 8.0
	var d := UiStyle.label(SAYS[label], 16, UiStyle.font_it, UiStyle.BROWN)
	d.position = Vector2(COL, y)
	d.size = Vector2(ROW_W, 22)
	_sheet.add_child(d)
	return y + 30.0

## A switch, set out like the rows of choices: its name at the left, On and Off at the right, the one that holds in red.
## The whole row is one button; a click anywhere on it flips it.
func _switch(text: String, tip: String, on: bool, y: float, flip: Callable) -> Button:
	var b := _slip(text, Vector2(COL, y), Vector2(ROW_W, 42), false, 18)
	b.alignment = HORIZONTAL_ALIGNMENT_LEFT
	b.add_theme_font_override("font", UiStyle.font_sc)
	for i in 2:
		var word := _slip(["On", "Off"][i], Vector2(COL + OPT_X + i * OPT_W, y), Vector2(OPT_W - 4, 42), on == (i == 0), 17, true)
		word.mouse_filter = Control.MOUSE_FILTER_IGNORE
		b.draw.connect(func(): word.modulate.a = 0.4 if b.disabled else 1.0)
	b.tooltip_text = tip
	b.pressed.connect(func(): flip.call())
	_says(text, y + 42.0)
	return b

func _put(key: String, val) -> void:
	UiStyle.settings[key] = val
	UiStyle.save_settings()
	_rebuild()

# ------------------------------------------------------------------ Display
func _page_display(y: float) -> float:
	if Demo.web():   # in a browser the page's own fullscreen button does this
		return _hint("Use the fullscreen button under the game on its itch.io page.", y)
	y = _head("Screen", y)
	y = _choices("Display mode", [["fullscreen", "Fullscreen"], ["windowed", "Windowed"]], display_mode(), y, func(v): SettingsPanel.set_display(v); _rebuild(),
		"Fullscreen: borderless, at the screen's own resolution.")
	var keys := "Cmd+Ctrl+F or Option+Enter" if OS.has_feature("macos") else "%s or Alt+Enter" % Keys.name_of("fullscreen")
	y = _hint(keys + " switches at any time.", y - 4)
	# window size: only matters when windowed
	var fits := sizes_that_fit()
	var opts := [["max", "Maximised"]]
	for z in fits:
		opts.append([z, String(z).replace("x", " × ")])
	var windowed := display_mode() == "windowed"
	var now := window_size() if fits.has(window_size()) else "max"
	y = _choices("Window size", opts, now if windowed else "", y + 4, func(v):
		UiStyle.settings["win_size"] = v
		UiStyle.save_settings()
		SettingsPanel.apply_display()
		_rebuild(), "", not windowed)
	y = _hint("The game fits itself to any window, so you can also drag its edge." if windowed else "For the windowed mode. Fullscreen uses the whole screen at its own resolution.", y - 2, 2)
	y = _head("Frames", y + 14)
	y = _choices("V-sync", [[true, "On"], [false, "Off"]], vsync(), y, func(v): UiStyle.settings["vsync"] = v; UiStyle.save_settings(); SettingsPanel.apply_display(); _rebuild(),
		"On: frames are shown in step with the screen, with no tearing. Off: frames are shown as soon as they are drawn.")
	y = _choices("Frame limit", FPS_CAPS, fps_cap(), y, func(v): UiStyle.settings["fps_cap"] = v; UiStyle.save_settings(); SettingsPanel.apply_display(); _rebuild(),
		"The most frames drawn each second. A limit keeps a laptop cooler and quieter.")
	return y

# ------------------------------------------------------------------ Graphics (scripts/gfx.gd)
func _page_graphics(y: float) -> float:
	y = _head("Quality", y)
	y = _choices("Preset", [["high", "High"], ["medium", "Medium"], ["low", "Low"]], Gfx.preset(), y, func(v): Gfx.use_preset(v); _rebuild(),
		"Sets all the choices below. High is the game as drawn.")
	y = _head("Detail", y + 14)
	for row in [
			["gfx_aa", "Anti-aliasing", [["4", "4×"], ["2", "2×"], ["off", "Off"]], "Smooths hard edges."],
			["gfx_floor", "Floor shadows", [["full", "Full"], ["half", "Half rate"], ["off", "Off"]], "Shadows and reflections under the fighters. Half rate draws them every other frame."],
			["gfx_light", "Figure light", [["full", "Full"], ["simple", "Simple"]], "How finely the room's light is laid round each fighter."],
			["gfx_abbey", "Abbey figures", [["full", "Full"], ["half", "Half rate"]], "Half rate redraws the Abbey's figures every other frame."],
			["gfx_fx", "Effects", [["full", "Full"], ["fewer", "Fewer"]], "How many sparks and motes a blow or a spell throws."]]:
		var key: String = row[0]
		y = _choices(row[1], row[2], Gfx.value(key), y, func(v): Gfx.put(key, v); _rebuild(), row[3])
	y = _head("Frame meter", y + 14)
	y = _choices("Meter", [[false, "Off"], [true, "On"]], bool(UiStyle.settings.get("perf_meter", false)), y, func(v): UiStyle.settings["perf_meter"] = v; UiStyle.save_settings(); get_node("/root/PerfMeter").show_meter(v); _rebuild(),
		"Shows the frame rate and saves a log of it. F3 switches it too.")
	return y

# ------------------------------------------------------------------ Sound
func _page_sound(y: float) -> float:
	# one slider per kind, applied as it moves, saved when let go
	y = _head("How loud", y) + 8.0
	for row in VOLUMES:
		var vl := UiStyle.label(row[0], 20, UiStyle.font_sc, UiStyle.INK)
		vl.position = Vector2(COL, y)
		vl.size = Vector2(OPT_X - 6, 30)
		_sheet.add_child(vl)
		var wl := UiStyle.label(row[2], 16, UiStyle.font_it, UiStyle.BROWN)
		wl.position = Vector2(COL, y + 28)
		wl.size = Vector2(OPT_X + 80, 24)
		_sheet.add_child(wl)
		var buses: Array = row[1]
		var s := HSlider.new()
		s.name = "vol_" + String(buses[0])
		s.min_value = 0.0
		s.max_value = 1.0
		s.step = 0.01
		s.value = Sfx.volume(buses[0])
		s.position = Vector2(COL + OPT_X, y + 2)
		s.size = Vector2(ROW_W - OPT_X - 70, 26)
		_style_slider(s)
		var pct := UiStyle.label("%d%%" % roundi(s.value * 100), 19, UiStyle.font_sc, UiStyle.BROWN)
		pct.position = Vector2(COL + ROW_W - 54, y)
		pct.size = Vector2(60, 28)
		s.value_changed.connect(func(v: float):
			for b in buses:
				Sfx.set_volume(b, v, false)
			pct.text = "%d%%" % roundi(v * 100))
		s.drag_ended.connect(func(_changed: bool):
			UiStyle.save_settings()
			if "SFX" in buses or "UI" in buses or "Master" in buses:
				Sfx.play("ui.press"))   # a sample at the new level
		_sheet.add_child(s)
		_sheet.add_child(pct)
		y += 92
	return y

# ------------------------------------------------------------------ Game
func _page_game(y: float) -> float:
	# combat pacing: attack speed plays the Ordo faster; card speed is how long a played card stays up over its hero
	y = _head("Pace of a fight", y)
	y = _choices("Attack animations", ANIM, String(UiStyle.settings.get("anim", "normal")), y, func(v): _put("anim", v))
	y = _choices("Played cards", CARD, String(UiStyle.settings.get("card_speed", "normal")), y, func(v): _put("card_speed", v),
		"How long a played card stays up over its hero. Slow leaves time to read it.")
	y = _head("Comfort", y + 10)
	y = _choices("Reading size", [["normal", "Normal"], ["large", "Large"]], String(UiStyle.settings.get("read_size", "normal")), y, func(v): _put("read_size", v),
		"Large: the card under the pointer and every tooltip are a quarter bigger.")
	_switch("Tips", "Short tips play the first time you meet something new. The Codex in the Scriptorium keeps them all to read again.",
		Tutor.enabled(), y, func(): Tutor.set_enabled(not Tutor.enabled()); _rebuild()).disabled = Tutor.quiet or Run.guest
	y += 72
	_switch("Reduced motion", "The screen does not shake, struck figures do not judder and the cards in your hand hold still.",
		UiStyle.reduced_motion(), y, func(): _put("reduced_motion", not UiStyle.reduced_motion()))
	y += 72
	y = _choices("Interface effects", [["full", "Full"], ["subtle", "Subtle"]], String(UiStyle.settings.get("ui_effects", "full")), y, func(v): _put("ui_effects", v),
		"Full: coins, seals and the like when you buy, sign or take something. Subtle: figures roll and prices redden, nothing else moves.")
	# every calling and door unlocked (was a button on the church screen; moved here 2026-12-04); not in the browser
	# demo, which is only the first world, and not from inside a fight: it changes the church and the doors. Hidden
	# until the seven saints over the church door are touched in their order (Cole, 2026-12-20; abbey_ring.gd), but
	# always shown while it is on, so it can be turned off
	if not Demo.active() and not in_fight and (bool(UiStyle.settings.get("playtest_seen", false)) or Run.playtest_all()):
		var fresh := bool(UiStyle.settings.get("playtest_new", false))
		y = _head("Playtest  ·  newly found" if fresh else "Playtest", y + 10)
		if fresh:
			UiStyle.settings.erase("playtest_new")   # marked the first time the page is seen after the saints
			UiStyle.save_settings()
		var pt := _switch("Unlock everything", "Every calling unlocked and every world's door open, to try anything straight away. Saved with your settings; turn it off to play the unlocks normally. Your real progress is untouched.",
			Run.playtest_all(), y, func():
				_put("playtest_all", not Run.playtest_all())
				if not Run.guest:
					Abbey.sync_debug_roster())   # the heroes of every calling join the book now, not at the church
		pt.disabled = Run.guest
		y += 72
	# play data (2026-12-08): hidden while nothing is collected (Telemetry.COLLECT, 2026-12-26)
	if Telemetry.COLLECT:
		y = _head("Play data", y + 10)
		var sharing := bool(UiStyle.settings.get("share_play_data", true))
		var pd := _switch("Share anonymous play data", "Helps balance the cards: which cards you are offered, take, play and leave in hand, and how each descent ends, sent once a descent is over. No names and nothing about your computer. Turn it off to keep it all here.",
			sharing, y, func(): _put("share_play_data", not sharing))
		pd.disabled = Run.guest
		y += 52
	return y

# ------------------------------------------------------------------ Controls
func _page_controls(y: float) -> float:
	y = _head("Keys", y)
	var rank := 0
	for a in Keys.ACTIONS:
		var id: String = a[0]
		var seat := id.begins_with("hero_")   # the four ranks share a row, a key in each column
		if not seat or rank == 0:
			var nl := UiStyle.label("Hero in rank I to IV" if seat else String(a[1]), 19, UiStyle.font_sc, UiStyle.INK)
			nl.position = Vector2(COL, y + 6)
			nl.size = Vector2(OPT_X + (0.0 if seat else OPT_W) - 6, 28)
			nl.clip_text = true
			_sheet.add_child(nl)
		var waiting := _capture == id
		var at := Vector2(COL + OPT_X + (rank * OPT_W if seat else OPT_W), y)
		var kb := _slip("press a key" if waiting else Keys.name_of(id), at, Vector2(OPT_W - 4 if seat else OPT_W * 2, 38), waiting, 17, true)
		kb.name = "key_" + id
		kb.tooltip_text = String(a[1]) + "\nClick, then press the new key. Esc leaves it as it is."
		kb.pressed.connect(func():
			_capture = id
			SettingsPanel.capturing = true
			_note = ""
			_rebuild())
		if seat:
			rank += 1
			if rank < 4:
				continue
		y += 44
	var rs := _slip("Reset keys", Vector2(COL + OPT_X + OPT_W, y + 2), Vector2(160, 34), false, 17, true)
	rs.pressed.connect(func(): Keys.reset(); _note = "Every key is back where it started."; _rebuild())
	var note := UiStyle.label(_note if _note != "" else "Esc, Enter and %s keep their jobs." % ("Cmd+Z" if OS.has_feature("macos") else "Ctrl+Z"), 16, UiStyle.font_it, UiStyle.BROWN)
	note.position = Vector2(COL, y + 8)
	note.size = Vector2(OPT_X + OPT_W - 10, 22)
	note.clip_text = true
	_sheet.add_child(note)
	y = _hint("Outside a fight, Tab and the arrows step from thing to thing, Enter presses, and Esc goes back.", y + 44, 2) + 6.0
	y = _head("Controller", y)
	y = _choices("Pointer speed", [["slow", "Slow"], ["normal", "Normal"], ["fast", "Fast"]], String(UiStyle.settings.get("pad_speed", "normal")), y, func(v): _put("pad_speed", v))
	y = _hint("The left stick moves the pointer. A clicks, X is the right click, B and Start are Esc, Y plays the Ordo, the shoulder buttons step from hand to hand, and the right stick scrolls.", y, 4)
	return y

## The Controls page is waiting for a key: the next key pressed becomes the shortcut's key (Esc leaves it).
func _input(ev: InputEvent) -> void:
	if _capture == "" or not (ev is InputEventKey) or not ev.pressed or ev.echo:
		return
	get_viewport().set_input_as_handled()
	var k: int = (ev as InputEventKey).keycode
	if Keys.RESERVED.has(k) and k != KEY_ESCAPE:
		if k in [KEY_SHIFT, KEY_CTRL, KEY_ALT, KEY_META]:
			return   # a modifier on its way to something else: keep waiting
		_note = "%s keeps its own job." % Keys.key_name(k)
	elif k != KEY_ESCAPE:
		var swapped := Keys.assign(_capture, k)
		_note = "%s now has the key that was here." % swapped if swapped != "" else ""
	_capture = ""
	SettingsPanel.capturing = false
	_rebuild()

## A groove inked in the sheet, red ink run into it as far as it is set, and a bead of wax to push (tools/art/ui/marks.py).
static var _knobs := {}
static func _style_slider(s: HSlider) -> void:
	for st in [["slider", "groove"], ["grabber_area", "groove_fill"], ["grabber_area_highlight", "groove_fill"]]:
		var g := InkBox.strip(st[1])
		g.content_margin_top = 5
		g.content_margin_bottom = 5
		s.add_theme_stylebox_override(st[0], g)
	for k in [["grabber", "knob"], ["grabber_highlight", "knob_hover"], ["grabber_disabled", "knob"]]:
		if not _knobs.has(k[1]):   # drawn at five times its size on the stage
			var tex := ImageTexture.create_from_image((load("res://assets/art/ui/mark/%s.png" % k[1]) as Texture2D).get_image())
			tex.set_size_override(Vector2i(26, 26))
			_knobs[k[1]] = tex
		s.add_theme_icon_override(k[0], _knobs[k[1]])

## Only the words that changed are seen to change (UiFlair.pass_over).
func _rebuild() -> void:
	UiFlair.pass_over(self, 0.2)
	_sheet.queue_free()
	_lay_sheet()

func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventKey and ev.pressed and not ev.echo and ev.keycode == KEY_ESCAPE:
		queue_free()
		get_viewport().set_input_as_handled()
	elif ev is InputEventKey and in_fight:
		get_viewport().set_input_as_handled()   # the fight under the sheet takes no keys while it is open
