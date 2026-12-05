extends SceneTree
# Renders the fifteen Conjunctions (mode conj) or the six course hits, normal and big (mode elem), every frame, to check them by eye.
# xvfb-run godot --path . --rendering-driver opengl3 --fixed-fps 30 --script res://tests/fx_shot.gd -- <out_dir> <conj|elem> <background.png> [frames]
const KEYS := ["void+water", "fire+frost", "fire+lightning", "fire+water", "fire+toxin", "fire+void", "frost+lightning",
	"frost+water", "frost+toxin", "frost+void", "lightning+water", "lightning+toxin", "lightning+void", "toxin+water", "toxin+void"]
const NAMES := {"void+water": "Drown", "fire+frost": "Thermal Shock", "fire+lightning": "Plasma", "fire+water": "Scald", "fire+toxin": "Combust", "fire+void": "Hollow Flame", "frost+lightning": "Lockdown", "frost+water": "Freeze", "frost+toxin": "Cryo-rot", "frost+void": "Absolute Zero", "lightning+water": "Electrocute", "lightning+toxin": "Neurotoxin", "lightning+void": "Discharge", "toxin+water": "Toxic Pool", "toxin+void": "Blight"}

func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var out: String = a[0]
	var mode: String = a[1]
	var frames := int(a[3]) if a.size() > 3 else 45
	DirAccess.make_dir_recursive_absolute(out)
	root.content_scale_mode = Window.CONTENT_SCALE_MODE_DISABLED
	root.size = Vector2i(1280, 1024)
	var bg := TextureRect.new()
	bg.texture = ImageTexture.create_from_image(Image.load_from_file(a[2]))
	bg.stretch_mode = TextureRect.STRETCH_SCALE
	bg.size = Vector2(1280, 1024)
	root.add_child(bg)
	var layer := Control.new()
	root.add_child(layer)
	var cells := []
	var labels := []
	if mode == "conj":
		for i in KEYS.size():
			cells.append(Vector2(130 + (i % 5) * 255, 190 + (i / 5) * 320))
			labels.append(NAMES[KEYS[i]])
	else:
		for i in 12:
			cells.append(Vector2(110 + (i % 6) * 212, 240 + (i / 6) * 470))
			labels.append(Data.ELEMENTS[i % 6] + (" (big)" if i >= 6 else ""))
	for i in cells.size():
		var c: Vector2 = cells[i]
		var mark := ColorRect.new()
		mark.color = Color("1c1510", 0.55)
		mark.size = Vector2(70, 170)
		mark.position = c + Vector2(-35, -80)
		layer.add_child(mark)
		var l := Label.new()
		l.text = labels[i]
		l.position = c + Vector2(-60, 96)
		l.add_theme_font_size_override("font_size", 22)
		l.add_theme_color_override("font_color", Color("f2e8d0"))
		l.add_theme_color_override("font_outline_color", Color.BLACK)
		l.add_theme_constant_override("outline_size", 6)
		layer.add_child(l)
	await process_frame
	for i in cells.size():
		if mode == "conj":
			Vfx.conjunction(layer, cells[i], KEYS[i], cells[i] + Vector2(0, 90))
		else:
			Vfx.element(layer, cells[i], Data.ELEMENTS[i % 6], i >= 6)
	for f in frames:
		await process_frame
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png("%s/f_%02d.png" % [out, f])
	quit()
