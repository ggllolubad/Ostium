extends CanvasLayer
## The frame meter (Cole, 2026-12-27: "add a fps meter to check performance in game"). Off unless switched on in
## Settings, Graphics, or with F3. While on it shows the frame rate in the corner and writes one line every few seconds to
## frame_log.csv in the game's folder, with the screen it was measured on, so slow places can be compared.

const EVERY := 5.0
const HEAD := "time,version,screen,fps,ms_avg,ms_worst,cpu_render_ms,gpu_ms,video_mb,texture_mb,draw_calls,live_views,window,renderer,gpu,vsync,fps_cap,graphics"

var log_path := "user://frame_log.csv"
var _label: Label
var _frames := PackedFloat32Array()
var _t := 0.0
var _short := 0.0
var _last := 0
var _screen := ""

func _ready() -> void:
	layer = 128
	process_mode = Node.PROCESS_MODE_ALWAYS
	_label = Label.new()
	_label.position = Vector2(8, 6)
	_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_label.add_theme_font_size_override("font_size", 16)
	_label.add_theme_color_override("font_color", Color(1.0, 0.93, 0.72))
	_label.add_theme_color_override("font_outline_color", Color(0, 0, 0))
	_label.add_theme_constant_override("outline_size", 6)
	add_child(_label)
	show_meter.call_deferred(bool(UiStyle.settings.get("perf_meter", false)))

func show_meter(on: bool) -> void:
	visible = on
	set_process(on)
	_frames.clear()
	_t = 0.0
	_short = 0.0
	_last = 0
	_screen = ""
	_label.text = "measuring..."
	for v in _viewports():
		RenderingServer.viewport_set_measure_render_time(v.get_viewport_rid(), on)

func _input(e: InputEvent) -> void:
	if e is InputEventKey and e.pressed and not e.echo and e.keycode == KEY_F3:
		UiStyle.settings["perf_meter"] = not visible
		UiStyle.save_settings()
		show_meter(not visible)
		get_viewport().set_input_as_handled()

## The window's own viewport and every SubViewport under it.
func _viewports() -> Array:
	var root := get_tree().root
	return [root] + root.find_children("*", "SubViewport", true, false)

func _screen_name() -> String:
	var m := get_tree().current_scene
	if m == null:
		return "loading"
	var hub = m.get("hub")
	var run_ui = m.get("run_ui")
	var board = m.get("board")
	if hub != null and hub.visible:
		return "abbey"
	if run_ui != null and run_ui.visible:
		return "descent screens"
	if board != null and board.visible:
		return "fight"
	return "other"

func _process(_delta: float) -> void:
	# real time between frames: _delta is scaled and clamped by the engine
	var now := Time.get_ticks_usec()
	if _last == 0:
		_last = now
		return
	var ms := float(now - _last) / 1000.0
	_last = now
	var screen := _screen_name()
	if screen != _screen:   # a line never mixes two screens
		_screen = screen
		_frames.clear()
		_t = 0.0
	_frames.append(ms)
	_t += ms / 1000.0
	_short += ms / 1000.0
	if _short >= 0.5:
		_short = 0.0
		var recent := _frames.slice(maxi(0, _frames.size() - 60))
		var sum := 0.0
		for f in recent:
			sum += f
		var avg := sum / recent.size()
		_label.text = "%d fps  %.1f ms" % [roundi(1000.0 / maxf(avg, 0.001)), avg]
	if _t >= EVERY:
		_write()
		_frames.clear()
		_t = 0.0

func _write() -> void:
	var sorted := _frames.duplicate()
	sorted.sort()
	var sum := 0.0
	for f in sorted:
		sum += f
	var avg := sum / sorted.size()
	var worst: float = sorted[int((sorted.size() - 1) * 0.99)]   # the slowest one frame in a hundred
	var cpu := 0.0
	var gpu := 0.0
	var live := 0
	for v in _viewports():
		var rid: RID = v.get_viewport_rid()
		# a view made since the last line is measured from the next one
		RenderingServer.viewport_set_measure_render_time(rid, true)
		if v is SubViewport:
			if v.render_target_update_mode != SubViewport.UPDATE_ALWAYS and not v.get_meta("live", v.has_meta("gfx_live")):
				continue
			live += 1
		cpu += RenderingServer.viewport_get_measured_render_time_cpu(rid)
		gpu += RenderingServer.viewport_get_measured_render_time_gpu(rid)
	var size := DisplayServer.window_get_size()
	var row := [Time.get_datetime_string_from_system(), ProjectSettings.get_setting("application/config/version"), _screen,
		"%.1f" % (1000.0 / avg), "%.2f" % avg, "%.2f" % worst, "%.2f" % cpu, "%.2f" % gpu,
		int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED) / 1048576.0),
		int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0),
		RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), live,
		"%dx%d" % [size.x, size.y], ProjectSettings.get_setting("rendering/renderer/rendering_method") if RenderingServer.get_rendering_device() != null else "opengl",
		RenderingServer.get_video_adapter_name().replace(",", " "), SettingsPanel.vsync(), SettingsPanel.fps_cap(), " ".join(Gfx.DEFAULTS.keys().map(func(key): return "%s=%s" % [key.trim_prefix("gfx_"), Gfx.value(key)]))]
	var fresh := not FileAccess.file_exists(log_path)
	var file := FileAccess.open(log_path, FileAccess.WRITE if fresh else FileAccess.READ_WRITE)
	if file == null:
		return
	if fresh:
		file.store_line(HEAD)
	file.seek_end()
	file.store_line(",".join(row.map(func(x): return str(x))))
	file.close()
