extends SceneTree
# Renders a sheet of cards across metals, elements and states, to check the card presentation by eye.
# Needs a renderer (not --headless): xvfb-run godot --path . --script res://tests/card_fx_shot.gd -- /tmp/cards.png [scale]
func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	var out: String = args[0] if args.size() > 0 else "/tmp/cards.png"
	var k: float = float(args[1]) if args.size() > 1 else 1.0
	root.size = Vector2i(1600, 1000)
	UiStyle.load_fonts()
	root.theme = UiStyle.make_theme()
	var bg := ColorRect.new()
	bg.color = Color("1a120c")
	bg.size = Vector2(1600, 1000)
	root.add_child(bg)
	# [card, state] - state: "" plain, "hover", "play" (playable outline), "dim", "back", "burn"
	var only := OS.get_environment("ONLY")
	var cards := [
		["al_flash_pan", "play"], ["al_flash_pan+", "hover"], ["al_superheat", "hover"], ["al_the_great_work", "hover"],
		["dread", ""], ["t_ve_spit", "hover"], ["al_red_work", ""],
		["bw_frozen_bulwark", "play"], ["du_ride_the_lightning", "dim"], ["al_black_rot", ""], ["twofold_curse+", "play"],
		["el_rime_and_brine", "back"], ["al_brine_splash", "burn"], ["swap", ""],
	]
	if OS.get_environment("BURN") != "":
		cards = [["al_brine_splash", "burn2"], ["al_brine_splash", "burn"], ["al_brine_splash", "burn7"]]
	var i := 0
	if only != "":
		cards = cards.slice(0, int(only))
	var cols := 7 if k <= 1.0 else int(1560 / (222 * k))
	for e in cards:
		if not Data.CARDS.has(e[0]):
			push_error("no card " + e[0])
			continue
		var cv := UiCard.new()
		cv.setup(null, -1, i, e[0])
		cv.scale = Vector2(k, k)
		cv.position = Vector2(40 + (i % cols) * 222 * k, 40 + (i / cols) * 300 * k)
		root.add_child(cv)
		match e[1]:
			"hover":
				cv._set_hover_fx(true)
			"play":
				cv.fan(cv.position, 0.0, k, cv.position)
				cv.set_state(-1, true)
			"dim":
				cv.set_state(-1, false)
			"back":
				cv.back_face.visible = true
			"burn":
				cv.fx_mat.set_shader_parameter("burn", 0.45)
				cv._halo.modulate.a = 0.4
			"burn2":
				cv.fx_mat.set_shader_parameter("burn", 0.2)
			"burn7":
				cv.fx_mat.set_shader_parameter("burn", 0.7)
		var l := Label.new()
		l.text = "%s  %s" % [e[0], e[1]]
		l.position = cv.position + Vector2(0, 256 * k)
		l.add_theme_color_override("font_color", Color("cdb98f"))
		root.add_child(l)
		i += 1
	for f in 40:
		await process_frame
	root.get_texture().get_image().save_png(out)
	print("saved ", out)
	quit()
