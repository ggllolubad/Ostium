extends SceneTree
## The painted marks of BlowFx, SpellFx's bodies and the brushed ring over a room, six moments each, to look them over.
## xvfb-run godot --path . --rendering-driver opengl3 --fixed-fps 30 --script res://tests/blow_shot.gd -- <out.png> <background.png>
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	root.content_scale_mode = Window.CONTENT_SCALE_MODE_DISABLED
	root.size = Vector2i(1600, 900)
	var bg := TextureRect.new()
	bg.texture = ImageTexture.create_from_image(Image.load_from_file(a[1]))
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.size = Vector2(1600, 900)
	root.add_child(bg)
	var layer := Control.new()
	root.add_child(layer)
	await process_frame
	var none := Color(0, 0, 0, 0)
	var st: Dictionary = BlowFx.STYLE.duelist
	var bw: Dictionary = BlowFx.STYLE.bulwark
	var acts := [
		func(p): BlowFx.land(layer, "pierce", p, Vector2(1, 0.1).normalized(), p + Vector2(0, 130), st, none, false),
		func(p): BlowFx.land(layer, "cut", p, Vector2(0.8, 0.6).normalized(), p + Vector2(0, 130), st, none, false),
		func(p): BlowFx.land(layer, "crush", p, Vector2(0.5, 0.85).normalized(), p + Vector2(0, 130), bw, none, true),
		func(p): BlowFx.land(layer, "crush", p, Vector2(1, 0), p + Vector2(0, 130), bw, none, false, false),
		func(p): SpellFx.fly(layer, p - Vector2(120, 0), p + Vector2(120, 0), "fire"),
		func(p):
			var f: Vector2 = p + Vector2(0, 130)
			BlowFx.dust(layer, f, 420.0)
			BlowFx.mark(layer, 6, f, Vector2(380, 380), 0.0, 1.2, Color("d9ccb4"), BlowFx.INK, {"flat": 0.28, "under": true})
			BlowFx.mark(layer, 4, f + Vector2(0, -150), Vector2(330, 320), 0.0, 1.0, Color("fff2d2"), Color("d69a44")),
		func(p): BlowFx.mark(layer, 3, p, Vector2(260, 260), 0.0, 0.95, Color("fff0d8"), Color("f08a3c")),
		func(p): ElemFx.ring(layer, p, Color("bfe0f0"), 20, 110, 0.6, 5, 0.5),
	]
	for i in acts.size():
		acts[i].call(Vector2(200 + (i % 4) * 400, 220 + (i / 4) * 440))
	var out := Image.create(1600, 900 * 3, false, Image.FORMAT_RGB8)
	var shots := [3, 7, 13]
	for f in 14:
		await process_frame
		await RenderingServer.frame_post_draw
		if shots.has(f):
			var im := root.get_texture().get_image()
			im.convert(Image.FORMAT_RGB8)
			out.blit_rect(im, Rect2i(0, 0, 1600, 900), Vector2i(0, shots.find(f) * 900))
	out.save_png(a[0])
	quit()
