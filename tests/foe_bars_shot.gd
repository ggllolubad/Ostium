extends SceneTree
# Mockups: foe vessels (horn, bone, iron) at three ranks beside the hero ampoule. Needs a renderer: xvfb-run godot --path . --rendering-driver opengl3 --script res://tests/foe_bars_shot.gd
func _initialize() -> void:
	root.size = Vector2i(1500, 1000)
	UiStyle.load_fonts()
	root.theme = UiStyle.make_theme()
	var bg := ColorRect.new()
	bg.color = Color("1a120c")
	bg.size = Vector2(1500, 1000)
	root.add_child(bg)
	var opts := [
		["Reference · hero ampoule", 0, Color("a31c15"), Color("4e0705")],
		["1 · Horn, bile ichor", 1, Color("6f7d2c"), Color("1c240a")],
		["2 · Carved bone, black ichor", 2, Color("3a3040"), Color("08060a")],
		["3 · Iron flask, umber ichor", 3, Color("6e3a1c"), Color("1e0c05")],
	]
	var ranks := [["common · 100%", 0, 1.0, 0.0], ["elite · 55%", 1, 0.55, 0.35], ["ruler · 20%", 2, 0.2, 0.85]]
	for o in opts.size():
		var holder := Control.new()
		holder.scale = Vector2(2, 2)
		holder.position = Vector2(30 + (o % 2) * 735, 20 + (o / 2) * 300)
		root.add_child(holder)
		var tab := Panel.new()
		tab.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch"))
		tab.size = Vector2(355, 140)
		tab.material = UiFlair.paper_material()
		holder.add_child(tab)
		var l := UiStyle.label(opts[o][0], 16, UiStyle.font_sc, UiStyle.RED_D)
		l.position = Vector2(14, 6)
		l.set_meta("no_flair", true)
		holder.add_child(l)
		for i in ranks.size():
			var b := InkBar.new()
			b.position = Vector2(80, 34 + i * 34)
			b.size = Vector2(260, 14)
			b.setup("hp")
			holder.add_child(b)
			b.mat.set_shader_parameter("col_a", opts[o][2])
			b.mat.set_shader_parameter("col_b", opts[o][3])
			b.mat.set_shader_parameter("vessel", opts[o][1])
			b.mat.set_shader_parameter("tier", ranks[i][1] if o > 0 else 0)
			b.mat.set_shader_parameter("frac", ranks[i][2])
			b.mat.set_shader_parameter("lag", ranks[i][2])
			b.mat.set_shader_parameter("crack", ranks[i][3] if o > 0 else clamp((0.75 - ranks[i][2]) / 0.7, 0.0, 1.0))
			var n := UiStyle.label("hero · %d%%" % int(ranks[i][2] * 100) if o == 0 else ranks[i][0], 11, UiStyle.font_it, UiStyle.BROWN)
			n.position = Vector2(8, 33 + i * 34)
			n.set_meta("no_flair", true)
			holder.add_child(n)
	for f in 20:
		await process_frame
	root.get_texture().get_image().save_png("/tmp/foe_bars.png")
	quit()
