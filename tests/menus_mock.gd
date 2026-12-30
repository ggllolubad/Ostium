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
	root.size = Vector2i(1600, 1000)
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
func company(decks := true, hp := []) -> void:
	for i in 4:
		var h: Array = J["hero_%d" % i]
		var x: float = h[0] + [-14, -34, 20, 10][i]
		var y := 592.0 if hp.is_empty() else 582.0
		gloom(Vector2(x, y + 24), Vector2(230, 120), 0.86)
		w(WHO[i][0], Vector2(x, y), 23)
		if hp.is_empty():
			ampoule(x - 62, y + 28, WHO[i][1])
			if WHO[i][2] != "":
				w(WHO[i][2], Vector2(x + 48, y + 5), 17, RED, 0, true)
		else:
			on.add_child(InkBar.make("hp", Vector2(x - 66, y + 27), Vector2(104, 24), float(hp[i][0]) / hp[i][1], true, false))
			w("%d/%d" % hp[i].slice(0, 2), Vector2(x + 42, y + 26), 17, CREAM, 0)
			ampoule(x - 66, y + 49, hp[i][2])
		if decks:
			var d := "deck_%d" % i
			w(DECKS[i], Vector2(mid(d), foot(d) - 1), 18, SOFT, 1, true, 200)

const COMS := [["com_hunt", "The Hunt", "Teeth, the next door"], ["com_road", "The Long Road", "relics"], ["com_purge", "The Purge", "cards, upgrades"], ["com_delve", "The Delve", "gear and runes"], ["com_escort", "The Escort", "a veteran recruit"]]
func commissions(chosen := 0, small := false, dy := 0.0) -> void:
	for i in 5:
		var c: Array = COMS[i]
		var y: float = maxf(foot(c[0]), 0.0) + dy
		y = 878.0 if not small else 872.0
		w(c[1], Vector2(mid(c[0]), y), 21 if not small else 18, GILT if i == chosen else CREAM)
		if not small:
			w(c[2], Vector2(mid(c[0]), y + 23), 17, GILT if i == chosen else SOFT, 1, true)

func supplies() -> void:
	for q in [["sup_food", "11 bread", 2, -24], ["sup_light", "8 candles", 0, 12], ["sup_fl", "2 flasks", 0], ["sup_medicine", "2 tinctures", 0, -8], ["sup_tools", "2 tools", 0]]:
		w(q[1], Vector2(mid(q[0]) + (q[3] if q.size() > 3 else 0), foot(q[0]) - 4 + q[2]), 18, CREAM, 1, true, 160)

func _door() -> void:
	pic("door")
	title("The Drowned Kingdom", "Door I  ·  Void and Water, the Drown")
	company()
	for i in 3:
		var p: Array = J["ruler_%d" % i].poly
		var x := 0.0
		for q in p:
			x += q[0] / p.size()
		w(["Drowned King", "Bell Below", "Mother of Brine"][i], Vector2(x, 697), 17, GILT if i == 0 else CREAM)
	commissions()
	w("posted: +50% Ostia", Vector2(mid("com_hunt"), 921), 17, RED, 1, true)
	supplies()
	w("Swollen Dead", Vector2(mid("vow_0"), 872), 19)
	w("+10% Ostia", Vector2(mid("vow_0"), 894), 17, SOFT, 1, true)
	go("Descend")
	link("Back to the doors", Vector2(700, 946))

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
	title("The threshold", "The Drowned King is slain. The company may press on, or go home.")
	company(false, [[21, 30, 50], [14, 28, 35], [33, 42, 20], [19, 31, 64]])
	w("Almanac Page" if false else "Drowned Lantern", Vector2(mid("gift"), foot("gift") + 2), 21, GILT)
	w("yours if you press on", Vector2(mid("gift"), foot("gift") + 25), 17, SOFT, 1, true)
	w("The Sundered Rime", Vector2(mid("key_rime"), 882), 21, GILT)
	w("Door III, just opened", Vector2(mid("key_rime"), 905), 17, SOFT, 1, true)
	commissions(0, true)
	w("148 ostia won", Vector2(mid("won"), foot("won") + 2), 21, CREAM)
	w("half of it is lost if you fall", Vector2(mid("won"), foot("won") + 25), 17, RED, 1, true)
	var L := CampFire.new()
	on.add_child(L)
	L.setup(CampScene.table(), true)
	L.position = Vector2(mid("home"), foot("home") - 24)
	L.scale = Vector2.ONE * 1.55
	link("Go home", Vector2(mid("home") - 74, foot("home") + 4))
	w("with 148 Ostia, all of it", Vector2(mid("home"), foot("home") + 38), 17, SOFT, 1, true)
	go("Press on")

func _endless() -> void:
	pic("endless")
	title("The Endless Descent", "Fifteen doors, one lot each: world after world, as the lots fall. A waystone after every ruler.")
	company()
	w("The first lot", Vector2(mid("lot"), foot("lot") + 4), 22, GILT)
	w("face down until you descend", Vector2(mid("lot"), foot("lot") + 28), 17, SOFT, 1, true)
	w("The furthest yet", Vector2(mid("best"), foot("best") + 2), 20)
	w("3 worlds, 26 rooms", Vector2(mid("best"), foot("best") + 24), 17, SOFT, 1, true)
	supplies()
	w("Swollen Dead", Vector2(mid("vow_0"), 872), 19)
	w("+10% Ostia", Vector2(mid("vow_0"), 894), 17, SOFT, 1, true)
	go("Descend")
	link("Back to the doors", Vector2(700, 946))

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

func _waystone() -> void:
	var hs: Array = await _party("rime")
	var c := CampScene.new()
	on.add_child(c)
	c.pitch_lantern(String(Data.WORLDS["rime"].rooms[2]))
	c.sit(hs)
	# the stone stands behind the lantern
	var h := Node2D.new()
	h.position = c.far.see(Vector3(0, 0, 4.42))
	h.add_child(thing("waystone", Color(0.92, 0.95, 1.0))[1])
	c.ground.add_child(h)
	for q in [["purse_open", Vector2(520, 668), 1.0], ["rl_tidestone", Vector2(930, 672), 2.5], ["rl_black_pearl", Vector2(1290, 660), 2.2], ["rl_saints_finger", Vector2(1408, 676), 2.2]]:
		c.put(q[0], q[1] - Vector2(20, 0), false, q[2])
	for i in 3:
		var g := Node2D.new()
		g.position = Vector2(330 + i * 400 - (30 if i == 2 else 0), 664)
		g.scale = Vector2.ONE * 1.12
		var gl := Sprite2D.new()
		gl.texture = load("res://assets/art/ui/shop/light.png")
		gl.scale = Vector2(190, 66) / gl.texture.get_size()
		gl.position = Vector2(12, 4)
		gl.modulate = Color(0.02, 0.01, 0.01, 0.85)
		g.add_child(gl)
		g.add_child(thing("vow_%d" % i)[1])
		c.shadows.add_child(g)
	title("The third waystone", "3 worlds and 26 rooms behind. The company rests, and all it holds is banked.")
	for i in 4:
		var x: float = c.middle_of(i)
		gloom(Vector2(x + 10, 476), Vector2(380, 120), 0.9)
		w(WHO[i][0], Vector2(x - 64, 450), 21, CREAM, 2, false, 160)
		on.add_child(InkBar.make("hp", Vector2(x - 58, 450), Vector2(98, 22), float(hs[i].hp) / Run.max_hp(hs[i]), true, false))
		w("%d/%d" % [hs[i].hp, Run.max_hp(hs[i])], Vector2(x + 44, 449), 16, CREAM, 0)
		on.add_child(InkBar.make("stress", Vector2(x - 58, 473), Vector2(98, 22), hs[i].stress / 200.0, true, false))
		w(str(hs[i].stress), Vector2(x + 44, 472), 16, Color("cdb4e4"), 0)
	w("Swear one vow and go on.  Next: the Gilded Hive", Vector2(856, 510), 24, GILT, 1, false, 900)
	for q in [["a light vow", "Thin Purses", "Gold rewards are 25% smaller.", "A full purse", "120 gold."], ["a hard vow", "Hunted", "Elites appear more often.", "Tidestone", "Every hero begins each fight with 2 Focus."], ["a grievous vow", "Grim Tide", "Foes begin fights with 1 Might.", "Two relics", "Black Pearl, Saint's Finger"]]:
		var i := ["Thin Purses", "Hunted", "Grim Tide"].find(q[1])
		var x := 400.0 + i * 400
		gloom(Vector2(x, 775), Vector2(560, 260), 0.62)
		if i == 1:
			shine(Vector2(x, 640), Vector2(560, 330), 0.42)
		w(q[0], Vector2(x, 712), 18, SOFT, 1, true)
		w(q[1], Vector2(x, 732), 27, CREAM if i != 1 else GILT)
		w(q[2], Vector2(x, 766), 19, CREAM, 1, true, 380)
		w("for  " + q[3], Vector2(x, 796), 23, GILT if i == 1 else SOFT)
		w(q[4], Vector2(x, 825), 18, SOFT, 1, true, 380)
	go("Swear it and go on", Vector2(1210, 912), 344)
	link("Climb home with 412 Ostia", Vector2(60, 926))
	w("the descent ends here; nobody is Shattered for it", Vector2(104, 962), 17, SOFT, 0, true, 520)

func _path() -> void:
	var hs: Array = await _party("rime")
	var c := CampScene.new()
	on.add_child(c)
	c.pitch_lantern("ossuary")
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
		var k := 0.625
		s.scale = Vector2(-k if i == 2 else k, k)
		s.position = Vector2(300 + i * 500, 496 if i != 1 else 486)
		s.modulate = Color(1.0, 0.96, 0.90) if i == sel else Color(0.58, 0.58, 0.62)
		var g := TextureRect.new()
		g.texture = load("res://assets/art/ui/shop/light.png")
		g.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		g.size = Vector2(460, 90)
		g.position = s.position - Vector2(230, 40)
		g.self_modulate = Color(0.01, 0.01, 0.02, 0.8)
		g.set_meta("no_flair", true)
		c.ground.add_child(g)
		c.folk.add_child(s)
	c.fire.position = Vector2(590, 486)
	title("Bertram reaches level 4", "The road parts. Whom will he become?")
	var N := ["Last Bastion", "Ironwarden", "Thornguard"]
	for i in 3:
		var x := 300.0 + i * 500
		gloom(Vector2(x, 575), Vector2(560, 160), 0.6)
		w(N[i], Vector2(x, 536), 30, GILT if i == sel else CREAM)
		w(String(Run.C.subclass_text[P[i]][0]), Vector2(x, 574), 18, CREAM if i == sel else SOFT, 1, true, 470)
	gloom(Vector2(1180, 760), Vector2(1100, 420), 0.7)
	var ids: Array = []
	for cid in Data.CARDS:
		if Data.CARDS[cid].get("sub", "") == P[sel] and not String(cid).ends_with("+"):
			ids.append(cid)
	for j in 3:
		var u := UiCard.new()
		u.setup(m, -1, -1, ids[j])
		u.scale = Vector2(1.2, 1.2)
		u.rotation = [-0.03, 0.0, 0.03][j]
		u.position = Vector2(78 + j * 232, [668, 660, 660][j])
		u.set_meta("no_flair", true)
		on.add_child(u)
	var y := 636.0
	for q in [["7", String(Run.C.subclass_text[P[sel]][1])], ["10", String(Run.C.subclass_text[P[sel]][2])]]:
		w("At level " + q[0], Vector2(830, y), 22, GILT, 0)
		w(q[1], Vector2(960, y + 1), 20, CREAM, 0, true, 600)
		y += 36
	w("His cards", Vector2(830, y), 22, GILT, 0)
	folded(w(String(Paths.path(P[sel]).get("rider", {}).get("text", "")), Vector2(960, y + 1), 20, CREAM, 0, true, 580), 540.0)
	y += 62
	w("His deck", Vector2(830, y), 22, GILT, 0)
	var md: Dictionary = Paths.path(P[sel]).get("mastery", {})
	folded(w("Standard. A deck of the Ironwarden's own would run the passive\na tier ahead, and at level 10 bring %s." % md.get("name", ""), Vector2(960, y + 1), 20, CREAM, 0, true, 580), 540.0)
	go("Become Ironwarden", Vector2(1190, 912), 364)

func _levelup() -> void:
	var hs: Array = await _party("drowned")
	var v := SpoilsView.new()
	on.add_child(v)
	v._ground(String(Data.WORLDS["drowned"].rooms[1]))
	v.floor_t.visible = true
	title("Of The Drowned Kingdom  ·  The Swollen Nave", "The room is won.  +4 experience")
	w("Bertram reaches level 5:  +4 max HP, and one of these", Vector2(800, 196), 28, GILT, 1, false, 1000)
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
		w(X[i][1], Vector2(x, 622), 27, GILT if i == 0 else CREAM)
		w(X[i][2], Vector2(x, 660), 21, CREAM if i == 0 else SOFT, 1, true, 400)
	go("Take it")
