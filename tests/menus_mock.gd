extends SceneTree
## Mockups of the menus that were parchment (2026-12-30): the game's own words, cards and ampoules laid over the scenes drawn by art/abbey_mock/ink3/menus_mock.py.
##   xvfb-run godot --path . --script res://tests/menus_mock.gd -- <folder of pictures> <out> door table pack press endless waystone path levelup
const CREAM := Color("f3e8cb")
const SOFT := Color("d6c49e")
const GILT := Color("f0c672")
const RED := Color("ef8a74")
var m: Node
var on: Control
var src := ""
var out := ""
var J := {}

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_menus_mock"
	var a := OS.get_cmdline_user_args()
	src = a[0]
	out = a[1]
	DirAccess.make_dir_recursive_absolute(out)
	root.size = Vector2i(1600, 1000) * (2 if OS.get_environment("BIG") != "" else 1)
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	m.hub.visible = false
	for s in a.slice(2):
		on = Control.new()
		on.size = Vector2(1600, 1000)
		on.theme = UiStyle.make_theme()
		m.add_child(on)
		on.z_index = 50
		await call("_" + s)
		for k in 6:
			await process_frame
		await create_timer(0.6).timeout
		root.get_texture().get_image().save_jpg(out.path_join(s + ".jpg"), 0.95)
		print("saved ", s)
		on.queue_free()
		await process_frame
	quit()

var eye: TableSet.Cam            # who looks at the ground the words are painted on
var level := 0.0
func on_table() -> void:
	eye = TableSet.Cam.new()
	eye.read(J["_cam"])
	level = 0.8

## Words painted on the wood or the cloth they stand on (LaidInk.paint).
func p(t: String, at: Vector2, fs: int, col := CREAM, al := 1, it := false, wide := 420.0) -> Label:
	var l := w(t, at, fs, col, al, it, wide)
	var e := eye
	return LaidInk.paint(l, func(): return e, level, 0.85)

## Lines written on a thing in the picture: `name` is that thing's face (menus_mock.FACE). Each line: [words, stage px, colour, italic]; `tall`: how much longer the letters are drawn to be read lying down.
const INK := Color("33211a")
const REDINK := Color("8a1f16")
func on_thing(name: String, lines: Array, tall := 1.3, al := 1, cutin := false) -> void:
	on_face(J["_face"][name], lines, tall, al, cutin)

func on_face(f: Array, lines: Array, tall := 1.3, al := 1, cutin := false, onto: Node = null) -> void:
	var P: Array = f.map(func(q): return Vector3(q[0], q[1], q[2]))
	var size := Vector2((P[1] - P[0]).length(), (P[3] - P[0]).length()) * 1000.0
	var per: float = 1000.0 / eye.scale_at((P[0] + P[2]) * 0.5)
	cut(f, size, eye, func(k: Control):
		var hs := lines.map(func(l): return float(l[1]) * per * tall * 1.12)
		var y: float = (size.y - hs.reduce(func(a, b): return a + b, 0.0)) * 0.5
		for i in lines.size():
			var l: Array = lines[i]
			var passes := [[Vector2.ZERO, l[2]]] if not cutin else [[Vector2(0, -1.6), Color(0.02, 0.01, 0.0, 0.8)], [Vector2(0, 1.4), Color(1.0, 0.9, 0.7, 0.20)], [Vector2.ZERO, l[2]]]
			for q in passes:
				var b := UiStyle.label(l[0], int(l[1] * per), UiStyle.font_it if l.size() > 3 and l[3] else UiStyle.font_sc, q[1])
				b.horizontal_alignment = al
				# a line too long for what it is written on is written narrower
				var wide: float = b.get_theme_font("font").get_string_size(l[0], HORIZONTAL_ALIGNMENT_LEFT, -1, int(l[1] * per)).x * 1.03
				var nar := minf(1.0, size.x / maxf(wide, 1.0))
				b.scale = Vector2(nar, tall)
				b.size = Vector2(size.x / nar, l[1] * per)
				b.position = Vector2(0, y - l[1] * per * 0.14) + q[0]
				b.set_meta("no_flair", true)
				k.add_child(b)
			y += hs[i], onto)

func where(t: String, sub: String) -> void:
	on_thing("sign", [[t, 28, Color("f0dfb4")], [sub, 19, Color("d3bd8c"), true]], 1.0, 1, true)

## Painted on the level ground at the stage point `at` (the middle of its line), and seen as the ground is.
func pg(t: String, at: Vector2, fs: int, col := CREAM, al := 1, it := false, wide := 420.0) -> void:
	var c := eye.at(at + Vector2(0, fs * 0.62), level)
	var k := eye.scale_at(c)
	var hw := wide * 0.5 / k
	var up := (eye.see(c) - eye.see(c + Vector3(0, 0, 0.05))).length() / 0.05
	var hd := fs * 0.72 / up
	var y := level + 0.002
	on_face([[c.x - hw, y, c.z + hd], [c.x + hw, y, c.z + hd], [c.x + hw, y, c.z - hd], [c.x - hw, y, c.z - hd]], [[t, fs, col, it]], k / up * 0.98, al, true)

## Ink on paper or linen: no edge round it, it only darkens what it is written on.
func ink(t: String, at: Vector2, fs: int, col := Color("3a2418"), al := 1, it := false, wide := 420.0) -> Label:
	var l := p(t, at, fs, col, al, it, wide)
	l.add_theme_constant_override("outline_size", 0)
	return l

## A sheet of words cut or written on a thing that leans: `face` is that face's corners in metres (menus_things.TAB), `fill` lays the words on a sheet of `size` px.
func cut(face: Array, size: Vector2, cam: TableSet.Cam, fill: Callable, onto: Node = null, tint := Color.WHITE) -> void:
	var vp := SubViewport.new()
	vp.transparent_bg = true
	vp.disable_3d = true
	vp.size = Vector2i(size * 2.0)
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	vp.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	var c := Control.new()
	c.theme = UiStyle.make_theme()
	c.size = size
	c.scale = Vector2(2, 2)
	vp.add_child(c)
	on.add_child(vp)
	fill.call(c)
	var P: Array = face.map(func(q): return Vector3(q[0], q[1], q[2]))
	var V := PackedVector2Array()
	var U := PackedVector2Array()
	var I := PackedInt32Array()
	for j in 9:
		for i in 13:
			var a := i / 12.0
			var b := j / 8.0
			V.append(cam.see((P[0] as Vector3).lerp(P[1], a).lerp((P[3] as Vector3).lerp(P[2], a), b)))
			U.append(Vector2(a, b))
			if i < 12 and j < 8:
				var k := j * 13 + i
				I.append_array([k, k + 1, k + 14, k, k + 14, k + 13])
	var A := []
	A.resize(Mesh.ARRAY_MAX)
	A[Mesh.ARRAY_VERTEX] = V
	A[Mesh.ARRAY_TEX_UV] = U
	A[Mesh.ARRAY_INDEX] = I
	var me := ArrayMesh.new()
	me.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A)
	var mi := MeshInstance2D.new()
	mi.mesh = me
	mi.texture = vp.get_texture()
	mi.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	mi.modulate = tint
	(onto if onto != null else on).add_child(mi)

## One line on such a sheet: cut into the stone, a dark upper lip and a pale lower one, or only written.
func line(c: Control, t: String, y: float, fs: int, col := CREAM, it := false, al := 0, x := 0.0, wide := -1.0) -> Label:
	var last: Label = null
	for k in [[Vector2(0, -1.3), Color(0.02, 0.02, 0.03, 0.85)], [Vector2(0, 1.1), Color(0.75, 0.80, 0.86, 0.22)], [Vector2.ZERO, col]]:
		var l := UiStyle.label(t, fs, UiStyle.font_it if it else UiStyle.font_sc, k[1])
		l.horizontal_alignment = al
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.add_theme_constant_override("line_spacing", -4)
		l.size = Vector2(c.size.x - x if wide < 0.0 else wide, fs + 8)
		l.position = Vector2(x, y) + k[0]
		l.set_meta("no_flair", true)
		c.add_child(l)
		last = l
	return last

func w(t: String, at: Vector2, fs: int, col := CREAM, al := 1, it := false, wide := 420.0, bl := false) -> Label:
	var l := UiStyle.label(t, fs, UiStyle.font_bl if bl else (UiStyle.font_it if it else UiStyle.font_sc), col)
	l.add_theme_color_override("font_outline_color", Color(0.03, 0.02, 0.02, 0.88))
	l.add_theme_constant_override("outline_size", 7)
	l.add_theme_constant_override("line_spacing", -3)
	l.horizontal_alignment = al
	l.size = Vector2(wide, fs + 8)
	l.position = at - Vector2([0.0, wide * 0.5, wide][al], 0)
	l.set_meta("no_flair", true)
	on.add_child(l)
	return l

func folded(l: Label, wide: float) -> void:
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.size = Vector2(wide, 10)

func gloom(c: Vector2, sz: Vector2, a := 0.7) -> void:
	var g := TextureRect.new()
	g.texture = load("res://assets/art/ui/shop/light.png")
	g.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	g.size = sz
	g.position = c - sz * 0.5
	g.self_modulate = Color(0.02, 0.018, 0.022, a)
	g.set_meta("no_flair", true)
	on.add_child(g)

func shine(c: Vector2, sz: Vector2, a: float) -> void:
	gloom(c, sz, 1.0)
	var g: TextureRect = on.get_child(-1)
	g.self_modulate = Color(1.0, 0.70, 0.34, a)
	g.material = CanvasItemMaterial.new()
	g.material.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD

func pic(s: String) -> void:
	var t := TextureRect.new()
	var im := Image.load_from_file(src.path_join(s + ".jpg"))
	im.generate_mipmaps()
	t.texture = ImageTexture.create_from_image(im)
	t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.size = Vector2(1600, 1000)
	t.set_meta("no_flair", true)
	on.add_child(t)
	J = JSON.parse_string(FileAccess.get_file_as_string(src.path_join(s + ".json")))

func title(t: String, sub: String) -> void:
	gloom(Vector2(260, 44), Vector2(1200, 230), 0.72)
	w(t, Vector2(26, 14), 27, CREAM, 0)
	w(sub, Vector2(26, 49), 20, SOFT, 0, true, 900)

func go(t: String, at := Vector2(1254, 912), wide := 300.0) -> void:
	var b := Button.new()
	b.text = t
	b.position = at
	b.size = Vector2(wide, 58)
	b.focus_mode = Control.FOCUS_NONE
	b.add_theme_font_size_override("font_size", 28)
	on.add_child(b)
	UiStyle.red_button(b)

func link(t: String, at: Vector2) -> void:
	var r := TextureRect.new()
	r.texture = load("res://assets/art/ui/ink/hand_l.png")
	r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	r.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	r.size = Vector2(34, 34)
	r.position = at
	r.modulate = CREAM
	on.add_child(r)
	w(t, at + Vector2(42, -1), 26, CREAM, 0, true)

func mid(k: String) -> float:
	return (J[k][0] + J[k][2]) * 0.5
func foot(k: String) -> float:
	return J[k][3]

func ampoule(x: float, y: float, stress: int, hurt := "") -> void:
	on.add_child(InkBar.make("stress", Vector2(x, y), Vector2(104, 24), stress / 200.0, true, false))
	w(str(stress), Vector2(x + 109, y - 1), 17, Color("cdb4e4"), 0)
	if hurt != "":
		w(hurt, Vector2(x + 2, y + 21), 17, RED, 0, true)

const WHO := [["Quill", 20, ""], ["Thibault", 45, ""], ["Bertram", 64, "2 wounds"], ["Bede", 12, ""]]
const DECKS := ["Fire first", "Standard", "Last Bastion", "Standard"]
func company(hp := []) -> void:
	for i in 4:
		var second: Array = [DECKS[i], 18, INK, true]
		if hp.is_empty() and WHO[i][2] != "":
			second = [DECKS[i] + ", " + WHO[i][2], 17, REDINK, true]
		on_thing("slip_%d" % i, [[WHO[i][0], 24, INK], second])
		var x := mid("slip_%d" % i)
		var y := foot("slip_%d" % i) + 3.0
		if hp.is_empty():
			ampoule(x - 62, y, WHO[i][1])
		else:
			on.add_child(InkBar.make("hp", Vector2(x - 66, y - 2), Vector2(104, 24), float(hp[i][0]) / hp[i][1], true, false))
			w("%d/%d" % hp[i].slice(0, 2), Vector2(x + 42, y - 3), 17, CREAM, 0)
			ampoule(x - 66, y + 19, hp[i][2])

const COMS := [["hunt", "The Hunt"], ["road", "The Long Road"], ["purge", "The Purge"], ["delve", "The Delve"], ["escort", "The Escort"]]
func commissions(chosen := 0) -> void:
	for i in 5:
		if i == chosen:
			shine(Vector2(mid("com_" + COMS[i][0]), 725), Vector2(230, 170), 0.42)
		on_thing("tag_" + COMS[i][0], [[COMS[i][1], 18, REDINK if i == chosen else INK]], 1.2)

func supplies() -> void:
	for q in [["medicine", "2 tinctures"], ["light", "8 candles"], ["fl", "2 flasks"], ["food", "11 bread"], ["tools", "2 tools"]]:
		on_thing("note_" + q[0], [[q[1], 17, INK, true]], 1.2)

## The key on its cushion is the way on; the ribbon under it says where to.
func begin(t: String) -> void:
	var c := Vector2(mid("pillow"), foot("pillow"))
	shine(Vector2(c.x, c.y - 74), Vector2(520, 330), 0.26)
	on_thing("begin", [[t, 38, GILT]], 1.15, 1, true)

func back(t: String) -> void:
	link(t, Vector2(26, 952))

func vow(t: String, sub: String) -> void:
	on_thing("slip_vow", [[t, 19, INK], [sub, 15, INK, true]], 1.2)

func rulers(chosen := 0) -> void:
	for i in 3:
		on_thing("plate_%d" % i, [[["Drowned King", "Bell Below", "Mother of Brine"][i], 15.5, Color("2a1608")]], 1.0, 1)

func _door() -> void:
	pic("door")
	on_table()
	where("The Drowned Kingdom", "Door I, of Void and Water")
	company()
	rulers()
	commissions()
	supplies()
	vow("Swollen Dead", "+10% Ostia")
	begin("Descend")
	back("Back to the doors")

func _table() -> void:
	pic("table")
	title("The Drowned Kingdom", "Door I  ·  Void and Water, the Drown")
	for i in 4:
		var x := 262.0
		var y := 262.0 + i * 172 - 66
		w(WHO[i][0], Vector2(184, y), 20, CREAM, 0)
		ampoule(178, y + 28, WHO[i][1], WHO[i][2])
		w(DECKS[i], Vector2(184, y + 78), 17, SOFT, 0, true)
	for i in 3:
		w(["The Drowned King", "The Bell Below", "Mother of Brine"][i], Vector2(800 + (i - 1) * 200, 408), 19, GILT if i == 0 else CREAM)
	for i in 5:
		var c: Array = COMS[i]
		w(c[1], Vector2(800 + (i - 2) * 137, 722), 17, GILT if i == 0 else CREAM)
	for q in [["sup_food", "11 bread"], ["sup_light", "8 candles"], ["sup_medicine", "2 tinctures"], ["sup_tools", "2 tools"], ["sup_fl", "2 flasks"]]:
		w(q[1], Vector2(mid(q[0]), foot(q[0]) - 2), 19, CREAM, 1, true, 160)
	w("Swollen Dead", Vector2(mid("vow_0"), foot("vow_0") - 2), 19)
	w("+10% Ostia", Vector2(mid("vow_0"), foot("vow_0") + 20), 17, SOFT, 1, true)
	w("Turn the key and descend", Vector2(J["go"][2] + 14, 808), 24, GILT, 0)
	link("Back to the doors", Vector2(1300, 930))

func _pack() -> void:
	pic("pack")
	title("Bertram's starting deck", "Bulwark, level 5  ·  walks the path of the Last Bastion")
	for i in 4:
		w(["Standard", "Last Bastion", "Ironwarden", "Thornguard"][i], Vector2(mid("pack_%d" % i), foot("pack_%d" % i) - 2), 20, GILT if i == 1 else CREAM)
	shine(Vector2(mid("pack_1"), (J["pack_1"][1] + foot("pack_1")) * 0.5), Vector2(330, 330), 0.55)
	w("Last Bastion", Vector2(954, 168), 28, GILT)
	w("Matches his path: its passive runs a tier ahead, and at level 10 comes Unbreakable.", Vector2(954, 204), 20, CREAM, 1, true, 1000)
	var cam := TableSet.Cam.new()
	cam.read(J["_cam"])
	var ids: Array = []
	for c in Data.CARDS:
		if String(Data.CARDS[c].get("sub", "")) == "last_bastion" and not String(c).ends_with("+"):
			ids.append(c)
	ids = ["bw_brace", "bw_mace_blow", "bw_interpose"].filter(func(c): return Data.CARDS.has(c)) + ids
	var light := {"lamp": Vector3(J["_mid"][0], 1.9, J["_mid"][2]), "color": Color(1.0, 0.88, 0.72), "power": 1.25, "reach": 2.0, "fill": 0.34}
	for i in 8:
		var at := Vector2(560 + (i % 4) * 262, 402 + int(i / 4) * 300)
		var p := cam.at(at, 0.812)
		var c := CardLie.new()
		on.add_child(c)
		c.lay(m, ids[i], {"cam": cam, "at": p, "yaw": [0.03, -0.04, 0.02, -0.02, 0.05, -0.03, 0.02, 0.04][i], "w": 196.0 / cam.scale_at(p), "light": light, "seed": i, "wear": 0.6})
		if i < 3:
			w("×%d" % [3, 3, 2][i], at + Vector2(98, -150), 23, GILT, 1, false, 60)
	go("Bring this deck", Vector2(1230, 922), 330)
	link("Back to the table", Vector2(700, 946))

func _press() -> void:
	pic("press")
	on_table()
	where("The Threshold", "the Sundered Rime stands open")
	company([[21, 30, 50], [14, 28, 35], [33, 42, 20], [19, 31, 64]])
	on_thing("slip_gift", [["Drowned Lantern", 19, INK], ["yours if you press on", 15, INK, true]], 1.2)
	commissions()
	var n := OS.get_environment("WON") if OS.get_environment("WON") != "" else "148"
	on_thing("slip_won", [[n + " Ostia won", 21, INK], ["half is lost if you fall", 16, REDINK, true]], 1.2)
	on_thing("slip_doors", [["the other doors", 16, INK, true]], 1.2)
	var L := CampFire.new()
	on.add_child(L)
	L.setup(CampScene.table(), true)
	L.position = Vector2(mid("home"), foot("home") - 24)
	L.scale = Vector2.ONE * 1.5
	on_thing("slip_home", [["Go home", 24, INK], ["with all %s Ostia" % n, 16, INK, true]], 1.2)
	begin("Press on")

func swirl(r: Rect2, before: Node) -> void:
	var s := ColorRect.new()
	s.position = r.position - Vector2(6, 6)
	s.size = r.size + Vector2(12, 12)
	var mt := ShaderMaterial.new()
	mt.shader = load("res://shaders/door_swirl.gdshader")
	mt.set_shader_parameter("noise", UiCard.NOISE)
	mt.set_shader_parameter("aspect", s.size.x / s.size.y)
	s.material = mt
	s.set_meta("no_flair", true)
	on.add_child(s)
	on.move_child(s, before.get_index())

func _endless() -> void:
	pic("endless")
	var t: TextureRect = on.get_child(-1)
	var im := Image.load_from_file(src.path_join("endless.png"))
	im.generate_mipmaps()
	t.texture = ImageTexture.create_from_image(im)
	var r: Array = J["swirl"]
	swirl(Rect2(r[0], r[1], r[2] - r[0], r[3] - r[1]), t)
	on_table()
	where("The Endless Descent", "world after world, in no order")
	company()
	for q in [["road_0", "a world"], ["road_1", "a waystone"], ["road_2", "a world"], ["road_3", "a waystone"]]:
		on_thing(q[0], [[q[1], 17, Color("4a2a1c"), true]], 1.2)
	on_thing("road_best", [["the furthest yet: 3 worlds", 17, REDINK, true]], 1.2)
	supplies()
	vow("Swollen Dead", "+10% Ostia")
	begin("Descend")
	back("Back to the church")

# ---------------------------------------------------------------- in the camp's own scene and on the floor after a fight
var T := {}
func thing(id: String, tint := Color.WHITE) -> Array:
	if T.is_empty():
		T = JSON.parse_string(FileAccess.get_file_as_string(src.path_join("things/things.json")))
	var d: Dictionary = T[id]
	var out2 := []
	for sh in [true, false]:
		var s := Sprite2D.new()
		var im := Image.load_from_file(src.path_join("things/" + id + ("_s.png" if sh else ".png")))
		im.generate_mipmaps()
		SpoilsThing._sprite(s, ImageTexture.create_from_image(im), d.so if sh else d.o, d.sw if sh else d.w)
		if sh:
			var mt := ShaderMaterial.new()
			mt.shader = CampThing.SHADE
			s.material = mt
		else:
			s.self_modulate = tint
		out2.append(s)
	return out2

func _party(world: String) -> Array:
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	var ui: RunUI = m.run_ui
	ui.visible = true
	ui.hub_world = world
	ui._begin_run()
	for k in 6:
		await process_frame
	ui.visible = false
	Run.r.world = world
	var keys := ["elementalist", "duelist", "bulwark", "vessel"]
	while Run.r.heroes.size() < 4:
		Run.r.heroes.append(Run.r.heroes[0].duplicate(true))
	for i in 4:
		var h: Dictionary = Run.r.heroes[i]
		h.key = keys[i]
		h.subclass = ["", "", "last_bastion", ""][i]
		h.name = WHO[i][0]
		h.injuries = []
		h.level = [6, 7, 7, 6][i]
		h.hp = int(Run.max_hp(h) * [0.83, 0.62, 1.0, 0.9][i])
		h.stress = [20, 45, 34, 12][i]
	return Run.r.heroes

func bars(c: CampScene, hs: Array) -> void:
	for i in 4:
		var x: float = c.middle_of(i)
		gloom(Vector2(x + 10, 476), Vector2(380, 120), 0.9)
		p(WHO[i][0], Vector2(x - 64, 450), 21, CREAM, 2, false, 160)
		on.add_child(InkBar.make("hp", Vector2(x - 58, 450), Vector2(98, 22), float(hs[i].hp) / Run.max_hp(hs[i]), true, false))
		w("%d/%d" % [hs[i].hp, Run.max_hp(hs[i])], Vector2(x + 44, 449), 16, CREAM, 0)
		on.add_child(InkBar.make("stress", Vector2(x - 58, 473), Vector2(98, 22), hs[i].stress / 200.0, true, false))
		w(str(hs[i].stress), Vector2(x + 44, 472), 16, Color("cdb4e4"), 0)

## A slate stands there: its picture, a soft dark under it.
func slate(c: CampScene, id: String, tint := Color.WHITE, blot := true) -> void:
	var g := Node2D.new()
	thing("vow_1")
	g.position = Vector2(T[id].at[0], T[id].at[1])
	var gl := Sprite2D.new()
	gl.texture = load("res://assets/art/ui/shop/light.png")
	gl.scale = Vector2(T[id].w[0] * 1.35, 96) / gl.texture.get_size()
	gl.position = Vector2(T[id].o[0] + T[id].w[0] * 0.5 + 10, T[id].o[1] + T[id].w[1] - 8)
	gl.modulate = Color(0.02, 0.01, 0.01, 0.9)
	if blot:
		g.add_child(gl)
	g.add_child(thing(id, tint)[1])
	c.shadows.add_child(g)

## The hanging board of the church, in the camp's own scenes.
func hung(c: CampScene, t: String, sub: String) -> void:
	var g := Node2D.new()
	thing("vow_1")
	g.position = Vector2(T.sign.at[0], T.sign.at[1])
	g.add_child(thing("sign", Color(0.86, 0.88, 0.95))[1])
	on.add_child(g)
	eye = c.far
	on_face(T.sign.face, [[t, 28, Color("f0dfb4")], [sub, 19, Color("d3bd8c"), true]], 1.0, 1, true)

func _waystone() -> void:
	var hs: Array = await _party("rime")
	var c := CampScene.new()
	on.add_child(c)
	c.pitch_lantern(String(Data.WORLDS["rime"].rooms[2]))
	eye = c.far
	level = 0.012
	c.sit(hs)
	var h := Node2D.new()
	h.position = c.far.see(Vector3(0, 0, 4.42))
	h.add_child(thing("waystone", Color(0.96, 0.97, 1.0))[1])
	c.ground.add_child(h)
	hung(c, "The Third Waystone", "all you hold is kept")
	bars(c, hs)
	var V := [["Thin Purses", "Gold rewards are 25% smaller.", "a full purse", "120 gold"], ["Hunted", "Elites appear more often.", "the Tidestone", "every hero begins with 2 Focus"], ["Grim Tide", "Foes begin with 1 Might.", "two relics", "Black Pearl, Saint's Finger"]]
	var X := [473.0, 800.0, 1127.0]
	for i in 3:
		var hot: bool = i == 1
		if hot:
			shine(Vector2(800, 690), Vector2(700, 560), 0.36)
			on.get_child(-1).reparent(c.shadows)
		slate(c, "vow_%d" % i, Color.WHITE if hot else Color(0.66, 0.66, 0.72), false)
		var q: Array = V[i]
		var t: Dictionary = T["vow_%d" % i]
		on_face(t.face, [[q[0], 36, REDINK if hot else INK], [q[1], 23, INK, true]], 1.75)
	for i in 4:
		thing("vow_1")
		var gf := Node2D.new()
		gf.position = Vector2(T["gift_%d" % i].at[0], T["gift_%d" % i].at[1])
		for s3 in thing("gift_%d" % i):
			gf.add_child(s3)
		c.shadows.add_child(gf)
	for i in 3:
		pg("for " + V[i][2], Vector2(X[i], 832), 26, GILT if i == 1 else CREAM)
		pg(V[i][3], Vector2(X[i], 864), 20, SOFT, 1, true, 360)
	go("Swear it and go on", Vector2(1210, 912), 344)
	link("Climb home with 412 Ostia", Vector2(60, 936))

const NUM := ["IV", "VII", "X"]
func _path() -> void:
	var hs: Array = await _party("rime")
	var c := CampScene.new()
	on.add_child(c)
	c.pitch_lantern("ossuary")
	eye = c.far
	level = 0.012
	var P := ["last_bastion", "ironwarden", "thornguard"]
	var sel := 1
	for i in 3:
		var im := Image.load_from_file(src.path_join("ease/bulwark__%s.png" % P[i]))
		im.generate_mipmaps()
		var s := Sprite2D.new()
		s.texture = ImageTexture.create_from_image(im)
		s.centered = false
		s.offset = Vector2(-330, -771)
		s.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		var k := 0.635
		s.scale = Vector2(-k if i == 2 else k, k)
		s.position = Vector2([355, 800, 1250][i], 496 if i != 1 else 488)
		s.modulate = Color(1.0, 0.97, 0.92) if i == sel else Color(0.60, 0.60, 0.65)
		var g := TextureRect.new()
		g.texture = load("res://assets/art/ui/shop/light.png")
		g.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		g.size = Vector2(460, 90)
		g.position = s.position - Vector2(230, 40)
		g.self_modulate = Color(0.01, 0.01, 0.02, 0.8)
		g.set_meta("no_flair", true)
		c.ground.add_child(g)
		c.folk.add_child(s)
	c.fire.position = Vector2(590, 484)
	hung(c, "Bertram reaches level 4", "whom will he become?")
	var N := ["Last Bastion", "Ironwarden", "Thornguard"]
	var S := ["no step back", "foes freeze where he stands", "whoever strikes him bleeds"]
	for i in 3:
		var x: float = [376.0, 800.0, 1212.0][i]
		pg(N[i], Vector2(x, 516), 31, GILT if i == sel else CREAM)
		pg(S[i], Vector2(x - (26 if i == 0 else 0), 556), 21, CREAM if i == sel else SOFT, 1, true, 470)
	var W := [["1 Frost", "on the front foe"], ["4 Block", "1 Frost on every foe"], ["8 Block", "and Fortify"]]
	thing("vow_1")
	var cl := Node2D.new()
	cl.position = Vector2(T.spread.at[0], T.spread.at[1])
	cl.add_child(thing("spread", Color(0.92, 0.92, 0.95))[1])
	c.shadows.add_child(cl)
	for i in 3:
		var sx: float = [0.22, 0.66, 1.10][i]
		var hot := i == 0
		var at := func(z: float) -> Vector2: return c.far.see(Vector3(sx, 0.02, z))
		pg("level " + ["4", "7", "10"][i], at.call(2.44) - Vector2(0, 13), 20, SOFT, 1, true)
		pg(W[i][0], at.call(2.25) - Vector2(0, 24), 38, GILT if hot else CREAM)
		pg(W[i][1], at.call(2.07) - Vector2(0, 12), 22, CREAM if hot else SOFT, 1, true)
	pg("As every fight begins", Vector2(1110, 607), 21, SOFT)
	var ids: Array = []
	for cid in Data.CARDS:
		if Data.CARDS[cid].get("sub", "") == P[sel] and not String(cid).ends_with("+"):
			ids.append(cid)
	var light := {"lamp": Vector3(0.1, 1.5, 2.9), "color": Color(1.0, 0.90, 0.76), "power": 1.5, "reach": 2.6, "fill": 0.42}
	for j in 3:
		# they lean on the edge of the mat's fold, toward us
		var x := -0.985 + j * 0.355
		var u := UiCard.new()
		var a := deg_to_rad([3.0, 0.0, -3.0][j])
		var r := Vector3(cos(a), 0, sin(a)) * 0.166
		var up := Vector3(0.0, 0.205, 0.396)
		var m0 := Vector3(x, 0.014, 1.90 + [0.015, 0.0, 0.015][j])
		var gl := Vector2(c.far.see(m0).x, c.far.see(m0).y)
		gloom(gl + Vector2(8, -30), Vector2(300, 150), 0.85)
		cut([m0 - r + up, m0 + r + up, m0 + r, m0 - r].map(func(z): return [z.x, z.y, z.z]), Vector2(UiCard.W, UiCard.H) * 1.5, c.far, func(k: Control):
			u.setup(m, -1, -1, ids[j])
			u.scale = Vector2(1.5, 1.5)
			u._halo.visible = false
			k.add_child(u), null, Color(1.0, 0.95, 0.86))
	go("Become Ironwarden", Vector2(1190, 912), 364)

func _levelup() -> void:
	var hs: Array = await _party("drowned")
	var v := SpoilsView.new()
	on.add_child(v)
	v._ground(String(Data.WORLDS["drowned"].rooms[1]))
	v.floor_t.visible = true
	title("Of The Drowned Kingdom  ·  The Swollen Nave", "The room is won.  +4 experience")
	eye = v.cam
	level = v.ground
	p("Bertram reaches level 5:  +4 max HP, and one of these", Vector2(800, 196), 28, GILT, 1, false, 1000)
	var X := [["whet", "Killer's Eye", "+1 Might."], ["rope", "Tough as Old Rope", "+6 max HP."], ["book", "Studied", "+1 Focus at the start of each fight."]]
	for i in 3:
		var x := 372.0 + i * 428
		if i == 0:
			var g := TextureRect.new()
			g.texture = load("res://assets/art/ui/shop/light.png")
			g.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			g.size = Vector2(620, 460)
			g.position = Vector2(x - 310, 210)
			g.self_modulate = Color(1.0, 0.72, 0.36, 0.34)
			var am := CanvasItemMaterial.new()
			am.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
			g.material = am
			g.set_meta("no_flair", true)
			on.add_child(g)
		gloom(Vector2(x + 14, 468), Vector2(420, 250), 0.75)
		if i == 0:
			shine(Vector2(x, 430), Vector2(560, 380), 0.30)
		var n := Node2D.new()
		n.position = Vector2(x, 440)
		n.scale = Vector2.ONE * ([0.82, 0.98, 0.92][i] * (1.06 if i == 0 else 1.0))
		for s in thing(X[i][0], Color(1.0, 1.0, 1.0) if i == 0 else Color(0.74, 0.86, 0.86)):
			n.add_child(s)
		on.add_child(n)
		gloom(Vector2(x, 668), Vector2(480, 190), 0.8)
		p(X[i][1], Vector2(x, 622), 27, GILT if i == 0 else CREAM)
		p(X[i][2], Vector2(x, 660), 21, CREAM if i == 0 else SOFT, 1, true, 400)
	go("Take it")
