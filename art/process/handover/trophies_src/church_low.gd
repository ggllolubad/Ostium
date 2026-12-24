extends SceneTree
# The church's real screen with the low table in it and the sheet laid out anew. godot --path . --rendering-driver opengl3 --script <this> -- <dir with low_<state>.png and rings> <outdir>
var m: Node
var ui: Node
var dir := ""
func tex(p: String) -> Texture2D:
	var im := Image.load_from_file(p)
	im.generate_mipmaps()
	return ImageTexture.create_from_image(im)
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_mock"
	var a := OS.get_cmdline_user_args()
	dir = a[0]
	root.size = Vector2i(1600, 1000)
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	for k in 6: await process_frame
	Tutor.quiet = true
	for q in [["half", "", 1600, 1000, "1"], ["half", "drowned", 1600, 1000, "2"], ["half", "mire", 1600, 1000, "2u"], ["half", "drowned", 1280, 800, "small"], ["half", "drowned", 2560, 1080, "wide"], ["start", "drowned", 1600, 1000, "start"], ["full", "", 1600, 1000, "full"]]:
		root.size = Vector2i(q[2], q[3])
		for k in 4: await process_frame
		await one(q[0], q[1])
		for k in 70: await process_frame
		root.get_texture().get_image().save_png(a[1] + "/lo_" + q[4] + ".png")
		print("saved ", q[4])
	quit()
func one(state: String, pick: String) -> void:
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	Run.meta.crypt_offered = true
	Run.meta.ostia = 40
	if state == "half":
		Run.meta.doors = ["drowned", "rime", "baths", "pits", "mire", "barrow", "foundry", "pyre", "hive", "coast"]
		Run.meta.cleared = ["drowned", "rime", "baths", "mire"]
	elif state == "full":
		Run.meta.doors = Data.STORY.order.duplicate()
		Run.meta.cleared = Data.STORY.order.duplicate()
	Run.meta_save()
	m._ensure_run_ui()
	ui = m.run_ui
	ui.hub_world = pick if pick != "" else "drowned"
	m.open_church()
	for k in 3: await process_frame
	var s: Control = ui.screen
	for c in s.get_children():
		if c is TextureRect and c.texture != null:
			if String(c.texture.resource_path).ends_with("church/room.webp"):
				c.texture = tex(dir + "/low_%s.png" % state)
				c.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
			elif pick == "" and String(c.texture.resource_path).contains("church/hover/"):
				c.visible = false
		if c is Control and not (c is TextureRect) and not (c is DoorVista) and c.position.y >= 694.0:
			c.visible = false
	var words = s.get_node_or_null("DoorWords")
	if words != null: words.visible = false
	if pick != "" and FileAccess.file_exists(dir + "/low_%s_ring_%s.png" % [state, pick]):
		var r := TextureRect.new()
		r.texture = tex(dir + "/low_%s_ring_%s.png" % [state, pick])
		r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		r.position = Vector2(-160, -100)
		r.size = Vector2(1920, 1200)
		r.mouse_filter = Control.MOUSE_FILTER_IGNORE
		s.add_child(r)
	if pick != "":
		have.drowned = 0 if state == "start" else 2
		sheet(pick)
		ui._go("Prepare the expedition", Vector2(1204, 850), Vector2(372, 70), func(): pass)
	elif state == "half":      # pointed at: it says what it is
		var hn: Label = ui._lbl("Brought back: 16 of 45", Vector2(600, 946), Vector2(400, 28), 21, UiStyle.font_sc, UiStyle.CREAM)
		hn.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		hn.add_theme_color_override("font_shadow_color", Color(0, 0, 0, .95))
		hn.add_theme_constant_override("shadow_outline_size", 6)
	var setb = ui._btn("Settings", Vector2(1204, 938), Vector2(130, 44), func(): pass)
	var yard = ui._btn("Back to the yard", Vector2(1372, 938), Vector2(204, 44), func(): pass)
	for b in [setb, yard]: b.add_theme_font_size_override("font_size", 22)
	Ink.link(setb, false, true)
	Ink.link(yard, true, true)
## the door's sheet as a tall leaf over the pier and the stair: everything the wide one said
var have := {"drowned": 2, "mire": 3}
func sheet(wk: String) -> void:
	var w: Dictionary = Data.WORLDS[wk]
	var x := 20.0
	var wd := 330.0
	var tx := x + 22.0
	var tw := wd - 40.0
	var bh := UiStyle.font_rm.get_multiline_string_size(w.blurb, HORIZONTAL_ALIGNMENT_LEFT, tw, 18).y
	var lh := UiStyle.font_it.get_multiline_string_size("The road: " + w.lead, HORIZONTAL_ALIGNMENT_LEFT, tw, 17).y
	var hh := 112.0 + bh + lh + 304.0      # as long as what is on it, its foot where the wide one had it
	var y := 976.0 - hh
	ui._panel(Vector2(x, y), Vector2(wd, hh))
	ui._lbl(w.name, Vector2(tx, y + 18), Vector2(tw + 8, 42), 28, UiStyle.font_bl, UiStyle.RED_D)
	var d: Label = ui._lbl("Door %s \u00b7 %s\n%s and %s%s" % [ui.ROMAN[int(w.story)], w.act_name, w.pair[0].capitalize(), w.pair[1].capitalize(), "  \u00b7  cleared" if Run.meta.cleared.has(wk) else ""], Vector2(tx, y + 60), Vector2(tw, 44), 17, UiStyle.font_it, UiStyle.BROWN)
	d.add_theme_constant_override("line_spacing", -2)
	var bl: Label = ui._lbl(w.blurb, Vector2(tx, y + 112), Vector2(tw, 48), 18, UiStyle.font_rm, UiStyle.INK)
	var ry: float = y + 112.0 + bh + 8.0
	bl.size.y = bh + 4
	ui._rich("[i][color=#7a2a1a]The road:[/color] %s[/i]" % w.lead, Vector2(tx, ry), Vector2(tw, 120), 17)
	var y2 := ry + lh + 30.0
	ui._rule(Vector2(tx, y2 - 8), tw, 1)
	ui._lbl("Its rulers", Vector2(tx, y2), Vector2(tw, 26), 19, UiStyle.font_sc, UiStyle.RED_D)
	for k in w.bosses.size():
		ui._ruler_thumb(String(w.bosses[k]), Vector2(tx, y2 + 30 + k * 56), Vector2(62, 52))
		var rn: Label = ui._lbl(Data.ENEMIES[w.bosses[k]].name, Vector2(tx + 76, y2 + 30 + k * 56), Vector2(tw - 76, 28), 18, UiStyle.font_sc, UiStyle.INK)
		rn.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		var got: bool = k < int(have.get(wk, 0))
		ui._lbl("brought back" if got else "not yet slain", Vector2(tx + 76, y2 + 54 + k * 56), Vector2(tw - 76, 24), 16, UiStyle.font_it, UiStyle.RED_D if got else UiStyle.BROWN)
	ui._lbl("and %d kinds of foe within" % (w.foes.size() + w.elites.size()), Vector2(tx, y2 + 202), Vector2(tw, 24), 16, UiStyle.font_it, UiStyle.BROWN)
	ui._lbl("Ostia %d  \u00b7  doors %d of 15  \u00b7  cleared %d" % [Run.meta.ostia, Run.meta.doors.size(), Run.meta.cleared.size()], Vector2(tx, y2 + 240), Vector2(tw, 24), 16, UiStyle.font_sc, UiStyle.BROWN)
