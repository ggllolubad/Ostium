extends SceneTree
# The foe horn at each rank and falling HP beside the hero ampoule, as the fight plates draw them.
# Needs a renderer: xvfb-run godot --path . --rendering-driver opengl3 --script res://tests/foe_bars_shot.gd
func _initialize() -> void:
	root.size = Vector2i(1500, 1000)
	UiStyle.load_fonts()
	root.theme = UiStyle.make_theme()
	var bg := ColorRect.new()
	bg.color = Color("1a120c")
	bg.size = Vector2(1500, 1000)
	root.add_child(bg)
	var cols := [
		["Hero", -1, []], ["Common foe", 0, []], ["Elite", 1, []], ["Ruler (phases at 66% and 25%)", 2, [66, 25]],
	]
	var hps := [1.0, 0.7, 0.4, 0.15]
	for c in cols.size():
		var holder := Control.new()
		holder.scale = Vector2(2, 2)
		holder.position = Vector2(30 + (c % 2) * 735, 20 + (c / 2) * 330)
		root.add_child(holder)
		var tab := Panel.new()
		tab.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch"))
		tab.size = Vector2(355, 155)
		tab.material = UiFlair.paper_material()
		holder.add_child(tab)
		var l := UiStyle.label(cols[c][0], 16, UiStyle.font_sc, UiStyle.RED_D)
		l.position = Vector2(14, 6)
		l.set_meta("no_flair", true)
		holder.add_child(l)
		for i in hps.size():
			var b := InkBar.new()
			b.position = Vector2(60, 34 + i * 29)
			b.size = Vector2(280, 14)
			b.setup("hp" if cols[c][1] < 0 else "foe")
			holder.add_child(b)
			if cols[c][1] >= 0:
				b.set_vessel(1, cols[c][1], cols[c][2])
			b.set_value(hps[i], -1.0, false)
			var n := UiStyle.label("%d%%" % int(hps[i] * 100), 12, UiStyle.font_it, UiStyle.BROWN)
			n.position = Vector2(14, 33 + i * 29)
			n.set_meta("no_flair", true)
			holder.add_child(n)
	for f in 20:
		await process_frame
	root.get_texture().get_image().save_png("/tmp/foe_bars.png")
	quit()
