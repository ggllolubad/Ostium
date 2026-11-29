extends SceneTree
# Five crack styles side by side, each at 45%, 25%, 8% HP and shattered. Needs a renderer: xvfb-run godot --path . --rendering-driver opengl3 --script res://tests/crack_styles_shot.gd
func _initialize() -> void:
	root.size = Vector2i(1500, 1000)
	UiStyle.load_fonts()
	root.theme = UiStyle.make_theme()
	var bg := ColorRect.new()
	bg.color = Color("1a120c")
	bg.size = Vector2(1500, 1000)
	root.add_child(bg)
	var names := ["A · Fractures", "B · Spider web", "C · Rings", "D · Crazing", "E · Splinters"]
	var levels := [0.45, 0.25, 0.08, 0.0]
	for s in 5:
		var col := s % 2
		var row := s / 2
		var holder := Control.new()
		holder.scale = Vector2(2, 2)
		holder.position = Vector2(30 + col * 740, 20 + row * 325)
		root.add_child(holder)
		var tab := Panel.new()
		tab.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch"))
		tab.size = Vector2(350, 155)
		tab.material = UiFlair.paper_material()
		holder.add_child(tab)
		var l := UiStyle.label(names[s], 17, UiStyle.font_sc, UiStyle.RED_D)
		l.position = Vector2(14, 6)
		l.set_meta("no_flair", true)
		holder.add_child(l)
		for i in levels.size():
			var b := InkBar.new()
			b.position = Vector2(30, 32 + i * 30)
			b.size = Vector2(300, 14)
			b.setup("hp")
			holder.add_child(b)
			b.mat.set_shader_parameter("crack_style", s)
			b.set_value(levels[i], -1.0, false)
			if levels[i] <= 0.0:
				b.set_broken(true, false)
			var n := UiStyle.label("dead" if levels[i] <= 0.0 else "%d%%" % int(levels[i] * 100), 12, UiStyle.font_it, UiStyle.BROWN)
			n.position = Vector2(4, 31 + i * 30)
			n.set_meta("no_flair", true)
			holder.add_child(n)
	for f in 20:
		await process_frame
	root.get_texture().get_image().save_png("/tmp/crack_styles.png")
	quit()
