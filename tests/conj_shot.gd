extends SceneTree
# Renders each Conjunction's effect (Vfx.conjunction) over a figure-sized mark, frames into <out_dir>, to check them by eye.
# xvfb-run godot --path . --rendering-driver opengl3 --script res://tests/conj_shot.gd -- <out_dir>
const KEYS := ["void+water", "fire+frost", "fire+lightning", "fire+water", "fire+toxin", "fire+void", "frost+lightning",
	"frost+water", "frost+toxin", "frost+void", "lightning+water", "lightning+toxin", "lightning+void", "toxin+water", "toxin+void"]

func _initialize() -> void:
	var out: String = OS.get_cmdline_user_args()[0]
	DirAccess.make_dir_recursive_absolute(out)
	root.size = Vector2i(1500, 900)
	var bg := ColorRect.new()
	bg.color = Color("e9dcc0")
	bg.size = Vector2(1500, 900)
	root.add_child(bg)
	var layer := Control.new()
	root.add_child(layer)
	var cells := []
	for i in KEYS.size():
		var c := Vector2(150 + (i % 5) * 300, 160 + (i / 5) * 290)
		var mark := ColorRect.new()
		mark.color = Color("3a2a1c", 0.35)
		mark.size = Vector2(70, 170)
		mark.position = c + Vector2(-35, -80)
		layer.add_child(mark)
		var l := Label.new()
		l.text = KEYS[i]
		l.position = c + Vector2(-60, 100)
		l.add_theme_color_override("font_color", Color("2b1d12"))
		layer.add_child(l)
		cells.append(c)
	await process_frame
	for i in KEYS.size():
		Vfx.conjunction(layer, cells[i], KEYS[i], cells[i] + Vector2(0, 90))
	var t := 0.0
	for f in 30:
		await create_timer(1.0 / 30.0).timeout
		t += 1.0 / 30.0
		if f in [2, 5, 9, 16]:
			await RenderingServer.frame_post_draw
			root.get_texture().get_image().save_png("%s/conj_%02d.png" % [out, f])
	quit()
