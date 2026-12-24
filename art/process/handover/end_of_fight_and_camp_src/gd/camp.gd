extends SceneTree
# camp.gd <out dir> <spec json> ...
const T := "/home/claude/team/tmp/spoils/"
var ui: Control
func tex(p: String) -> Texture2D:
	var im := Image.load_from_file(p); im.generate_mipmaps(); return ImageTexture.create_from_image(im)
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_camp"
	root.size = Vector2i(2400, 1500)
	var a := OS.get_cmdline_user_args()
	var m = load("res://scenes/main.tscn").instantiate(); root.add_child(m)
	for k in 6: await process_frame
	Tutor.quiet = true; m.visible = false
	for c in m.get_children(): if c is CanvasLayer: c.visible = false
	for f in a.slice(1):
		await one(m, JSON.parse_string(FileAccess.get_file_as_string(T + f + ".json")), a[0] + "/" + f)
	quit()
func one(m: Node, J: Dictionary, out: String) -> void:
	ui = Control.new(); ui.size = Vector2(1600, 1000); root.add_child(ui)
	var bg := TextureRect.new(); bg.texture = tex(T + J.bg); bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; bg.size = Vector2(1600, 1000); bg.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS; ui.add_child(bg)
	for d in [[0, 0, 1600, 210, true], [0, 760, 1600, 240, false]]:
		var g := TextureRect.new(); var gr := Gradient.new(); gr.set_color(0 if d[4] else 1, Color(.03, .02, .02, .6)); gr.set_color(1 if d[4] else 0, Color(.03, .02, .02, 0)); var gt := GradientTexture2D.new(); gt.gradient = gr; gt.fill_from = Vector2(0, 0); gt.fill_to = Vector2(0, 1); g.texture = gt; g.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; g.position = Vector2(d[0], d[1]); g.size = Vector2(d[2], d[3]); ui.add_child(g)
	var sh := Node2D.new(); ui.add_child(sh)
	var th := Node2D.new(); ui.add_child(th)
	var cam := TableSet.Cam.new(); cam.read({"cx": 0.0, "cz": 0.0, "E": 1.4256, "FL": 1400.0, "HZ": 500.0, "th": 0.0, "ph": 1.10})
	var lamp := {"lamp": cam.at(Vector2(800, -20), 0.0) + Vector3(0, 0.95, 0), "color": Color(1.0, 0.85, 0.66), "power": 1.45, "reach": 1.5, "fill": 0.24}
	var lit := func(p: Vector2) -> Color:
		var d := p.distance_to(Vector2(800, -20)) / 900.0
		return Color(1.0, 0.86, 0.70) * (1.18 / (1.0 + d * d * 0.9)) + Color(0.05, 0.05, 0.07)
	for t in J.get("things", []):
		var s := SpoilsThing.new(); th.add_child(s); var c: Color = lit.call(Vector2(t[1], t[2])); c.a = 1.0; lay2(s, t[0], Vector2(t[1], t[2]), t[3], t[4], c, sh)
	for h in J.get("holes", []):
		var o := TextureRect.new(); o.texture = load("res://assets/art/ui/gear/rune_hole.png"); o.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; o.size = Vector2(26, 34); o.position = Vector2(h[0] - 13, h[1] - 17); o.modulate = Color(1, .85, .7); ui.add_child(o)
	for t in J.get("set", []):
		var s := SpoilsThing.new(); ui.add_child(s); lay2(s, t[0], Vector2(t[1], t[2]), t[3], 0.0, Color(1, .85, .68), sh)
	if J.has("outline"):
		var l := Line2D.new(); for i in 41: l.add_point(Vector2(J.outline[0], J.outline[1]) + Vector2(cos(i * TAU / 40) * 62, sin(i * TAU / 40) * 54) * (1.0 + .04 * sin(i * 2.3)))
		l.width = 3; l.default_color = Color(.93, .87, .74, .38); ui.add_child(l)
	if J.has("pack"):
		for k in 6:
			var c := CardLie.new(); th.add_child(c); c.lay(m, "", {"cam": cam, "at": cam.at(Vector2(J.pack[0] + k * .8, J.pack[1]), 0.0) + Vector3(0, k * .0055, 0), "yaw": J.pack[2] + [-.05, .04, .0, .05, -.02, .0][k], "w": .17, "light": lamp, "seed": k, "wear": .5}.merged({"whose": load("res://assets/art/ui/portraits/%s_oval.png" % J.pack[3])} if k == 5 else {}))
	var cs := []
	for q in J.get("cards", []):
		var c := CardLie.new(); th.add_child(c); cs.append(c); c.lay(m, q[0], {"cam": cam, "at": cam.at(Vector2(q[1], q[2]), 0.0) + Vector3(0, .002, 0), "yaw": q[3], "w": J.cw, "light": lamp, "seed": int(q[4])})
	for w in J.words: word(String(w[0]), Vector2(w[1], w[2]), int(w[3]), {"sc": UiStyle.font_sc, "it": UiStyle.font_it}[w[4]], Color(String(w[5])), int(w[6]))
	for h in J.get("under", []): vial(h, h.x - 80, h.y + 2, true)
	var x := 14.0
	for h in J.get("foot", []):
		var o := TextureRect.new(); o.texture = load("res://assets/art/ui/portraits/%s.png" % h.key); o.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; o.size = Vector2(110, 132); o.position = Vector2(x, 874); o.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS; o.modulate = Color.WHITE if h.get("on", false) else Color(.6, .57, .55); ui.add_child(o)
		vial(h, x + 110, 893, false); x += 268
	for l in J.get("links", []):
		var b := Button.new(); b.text = l[0]; b.position = Vector2(l[1], l[2]); b.add_theme_font_size_override("font_size", 22); ui.add_child(b); Ink.link(b, true, true)
	if J.has("back"):
		var b := Button.new(); b.text = J.back; b.position = Vector2(1280, 928); b.add_theme_font_size_override("font_size", 27); ui.add_child(b); Ink.link(b, true, true)
	if J.has("go"):
		var go := Button.new(); go.text = J.go; go.position = Vector2(1246, 932); go.size = Vector2(318, 56); go.add_theme_font_size_override("font_size", 26); go.theme = UiStyle.make_theme(); ui.add_child(go); UiStyle.red_button(go)
	if J.has("hover"):
		var i: int = J.hover
		for c in cs: c.modulate = Color(.72, .69, .68)
		cs[i].modulate = Color.WHITE; cs[i].z_index = 6; cs[i].raise(Rect2(470, 262, 300, 406), .05)
		var up := CardLie.new(); ui.add_child(up); up.z_index = 7; up.lay(m, String(J.cards[i][0]) + "+", {"cam": cam, "at": cam.at(Vector2(960, 470), 0.0), "w": .3, "light": lamp, "seed": 4}); up.raise(Rect2(842, 262, 300, 406), .05)
		word("as it is", Vector2(620, 232), 20, UiStyle.font_it, Color("f3e8cb")); word("as it will be", Vector2(992, 232), 20, UiStyle.font_it, Color("f0c672"))
	for k in 34: await process_frame
	root.get_texture().get_image().save_png(out + ".png"); print("saved ", out); ui.queue_free(); await process_frame
func lay2(s: SpoilsThing, id: String, at: Vector2, k: float, turn: float, c: Color, sh: Node2D) -> void:
	if SpoilsThing.known(id): s.lay(id, at, k, turn, c, sh); return
	var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(T + "it/top/things.json"))[id]
	for q in [["_s", d.so, d.sw], ["", d.o, d.w]]:
		var p := Sprite2D.new(); var t := tex(T + "it/top/" + id + q[0] + ".webp"); p.texture = t; p.centered = false; var n := Node2D.new(); n.position = at; n.rotation = deg_to_rad(turn); n.scale = Vector2(k, k); (sh if q[0] != "" else s).add_child(n); n.add_child(p); p.position = Vector2(q[1][0], q[1][1]); p.scale = Vector2(q[2][0], q[2][1]) / t.get_size(); p.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		if q[0] != "": var m := ShaderMaterial.new(); m.shader = load("res://shaders/table_shadow.gdshader"); p.material = m
		else: p.self_modulate = c
func vial(h: Dictionary, x: float, y: float, mid: bool) -> void:
	word(h.name, Vector2(x + 2, y), 20, UiStyle.font_sc, Color("f0c672") if h.get("on", false) else Color("f3e8cb"), 0)
	for b in [["hp", 27.0, float(h.hp) / h.max, "%d/%d" % [h.hp, h.max], "f3e8cb"], ["stress", 53.0, h.stress / 200.0, "%d" % h.stress, "cdb4e4"]]:
		var g := Panel.new(); var sb := StyleBoxFlat.new(); sb.bg_color = Color(.74, .68, .55, .42); sb.set_corner_radius_all(9); g.add_theme_stylebox_override("panel", sb); g.position = Vector2(x + 4, y + b[1] + 5); g.size = Vector2(66, 14); ui.add_child(g)
		ui.add_child(InkBar.make(b[0], Vector2(x, y + b[1]), Vector2(104, 24), b[2], false)); word(b[3], Vector2(x + 109, y + b[1]), 17, UiStyle.font_sc, Color(b[4]), 0)
	if h.get("note", "") != "": word(h.note, Vector2(x + 2, y + 79), 16, UiStyle.font_it, Color("ef8a74"), 0)
func word(t: String, p: Vector2, fs: int, f: Font, col: Color, al := 1) -> void:
	var l := UiStyle.label(t, fs, f, col); l.add_theme_color_override("font_outline_color", Color(.03, .02, .02, .86)); l.add_theme_constant_override("outline_size", 7); l.size = Vector2(700, fs + 8); l.position = p - Vector2(350 if al == 1 else 0, 0)
	if al == 1: l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.set_meta("no_flair", true); l.z_index = 8; ui.add_child(l)
