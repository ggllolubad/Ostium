class_name PathPage
extends RefCounted
## A hero at level 4 chooses a path (Cole, 2026-12-30: less to read, and in the world): the three they may become stand in the light of the company's lantern, each with their name on a board before them; press one, and the writ of that path lies on
## the hero's own cloth before you, in a scribe's hand and under the order's seal: what it gives as every fight begins at levels 4, 7 and 10, what it writes on its cards; three of them lean beside it. RunUI asks for it (show_reward, "subclass").

const CREAM := Color("f3e8cb")
const SOFT := Color("d6c49e")
const GILT := Color("f0c672")
const INK := Color("2e1c14")
const REDINK := Color("84190f")
const X := [355.0, 800.0, 1250.0]
static var _sel := {}                 # hero -> the path looked at now

static func on() -> bool:
	return WrittenOn.known("spread") and WrittenOn.known("charter") and bool(UiStyle.settings.get("camp_view", true)) and not OS.get_cmdline_user_args().has("--old-paths")

## The words of a step, as they stand under "as every fight begins".
static func brief(t: String) -> String:
	for q in [" at the start of each fight", " as each fight begins", " each fight"]:
		t = t.replace(q, "")
	for q in ["Apply ", "Begin with ", "Begin each fight with ", "Begin "]:
		if t.begins_with(q) and t.length() > q.length() + 3:
			t = t.trim_prefix(q)
			break
	return t.trim_suffix(".").substr(0, 1).to_upper() + t.trim_suffix(".").substr(1)

static func open(ui: RunUI, h: Dictionary, next: Callable) -> void:
	var subs: Dictionary = Data.HEROES[h.key].subclasses
	var keys: Array = subs.keys()
	var dp := String(h.get("run_deck_path", ""))
	var id := str(h.get("id", h.name))
	var sel := String(_sel.get(id, dp if keys.has(dp) else keys[0]))
	if not keys.has(sel):
		sel = keys[0]
	ui.next_who = ui._owner(h)
	var place := "path:%s" % id
	ui._next_place = place
	ui._screen("", "", "res://assets/art/paper.png", true)
	ui.screen.theme = CampView._note_theme()
	UiFlair.wipe(ui.get_tree(), place)
	var c := CampScene.new()
	ui.screen.add_child(c)
	c.pitch_lantern(BagView.here())
	c._into_the_dark(86.0)
	c.fire.position = Vector2(590, 484)
	# --- the three
	for i in mini(keys.size(), 3):
		_stands(ui, c, h, String(keys[i]), i, keys[i] == sel)
	# --- the board, and the hero's cloth with the paper before it
	c.shadows.add_child(WrittenOn.thing("spread", Color(0.94, 0.94, 0.97), true, Color((CampScene.CLOTH.get(h.key, Color("51638f")) as Color).lerp(Color("5a4a3c"), 0.42).darkened(0.34), 1.0)))
	c.shadows.add_child(WrittenOn.thing("charter", Color(1.0, 0.98, 0.97)))
	var g := WrittenOn.thing("sign", Color(0.86, 0.88, 0.95), false)
	var high: Vector2 = StopPage.SIGN + Vector2(-36.0, -46.0)          # clear of a hat's feather or a banner under it: smaller than elsewhere, in the corner
	g.position += high
	g.scale = Vector2(0.72, 0.72)
	c.shadows.add_child(g)
	var words := WrittenOn.sheet(ui.screen)
	var hits := WrittenOn.sheet(ui.screen)
	var nets := []
	var T := WrittenOn.things()
	WrittenOn.lay(words, nets, WrittenOn.net(T.sign.face, c.far, high, Vector2(T.sign.at[0], T.sign.at[1]), 0.72), [["%s reaches level 4" % String(h.name).get_slice(" ", 0), 25, Color("f0dfb4")], ["who will they become?", 18, Color("d3bd8c"), true]], 1.0)
	var leaf := WrittenOn.leaf(nets, WrittenOn.net(T.charter.face, c.far), 1.24)
	_writ(WrittenOn.frame(words, leaf), Rect2(Vector2.ZERO, leaf.size), sel, String(subs[sel]), dp)
	# --- three of its cards, leaning on the bedroll
	var ids := []
	for cid in Data.CARDS:
		if String(Data.CARDS[cid].get("sub", "")) == sel and not String(cid).ends_with("+"):
			ids.append(cid)
	var ground := Node2D.new()            # their shadows lie on the cloth, under all three: over a neighbour one was a grey slab across its words
	c.shadows.add_child(ground)
	for j in mini(3, ids.size()):
		var a := deg_to_rad([3.0, 0.0, -3.0][j])
		var r := Vector3(cos(a), 0, sin(a)) * 0.186
		var up := Vector3(0.0, 0.285, 0.340)
		var m0 := Vector3(-0.990 + j * 0.374, 0.014, 1.835 + [0.015, 0.0, 0.015][j])
		var q: Array = [m0 - r + up, m0 + r + up, m0 + r, m0 - r]
		for w in [[0.10, 0.030, 0.20], [0.055, 0.012, 0.34]]:          # it leans there, and its shadow lies behind it and to the side the lantern does not reach
			var sh := Polygon2D.new()
			sh.polygon = PackedVector2Array([m0 - r * (1.0 + w[1] * 3.0), m0 + r * (1.0 + w[1] * 3.0), m0 + r * (1.0 + w[1]) + Vector3(-w[0], 0, 0.44 + w[0]), m0 - r * (1.0 + w[1] * 2.0) + Vector3(-w[0] * 1.6, 0, 0.44 + w[0])].map(func(z): return c.far.see(z + Vector3(-w[0] * 0.5, 0, -w[1]))))
			sh.color = Color(0.02, 0.014, 0.012, w[2])
			ground.add_child(sh)
		WrittenOn.card(c.shadows, ui.main, ids[j], q.map(func(z): return [z.x, z.y, z.z]), c.far, Color(1.0, 0.95, 0.86), true)
		var b := Rect2(c.far.see(q[0]), Vector2.ZERO)
		for z in q:
			b = b.expand(c.far.see(z))
		_read(ui, hits, ids[j], b)
	# --- who is pressed
	for i in mini(keys.size(), 3):
		var k := String(keys[i])
		var pp: Dictionary = Paths.path(k)
		c.shadows.add_child(WrittenOn.thing("name_%d" % i, Color(1.14, 1.12, 1.08) if k == sel else Color(0.80, 0.79, 0.81)))
		WrittenOn.lay(words, nets, WrittenOn.net(T["name_%d" % i].face, c.far), [[String(subs[k]), 37, REDINK if k == sel else INK], ["matches your deck", 24, Color("2c5a24"), true] if k == dp else [String(pp.get("line", "")), 23, INK, true]], 1.0)
		var tip := "%s\n%s" % [subs[k], "\n".join(range(3).map(func(n): return "Level %s: %s" % [["4", "7", "10"][n], String(Run.C.subclass_text.get(k, ["", "", ""])[n])]))]
		if k != sel:
			var b := ui._btn(String(subs[k]), Vector2(X[i] - 170, 90), Vector2(340, 496), func(): _sel[id] = k; Sfx.play("hub.hero.select"); ui.show_reward(), hits, tip)
			b.focus_mode = Control.FOCUS_NONE
			CampView._clear(b)
			var fig: Node = c.folk.get_node_or_null("who_%d" % i)
			b.mouse_entered.connect(func(): if fig != null: fig.create_tween().tween_property(fig, "modulate", Color(1.0, 0.98, 0.95), 0.14))
			b.mouse_exited.connect(func(): if fig != null: fig.create_tween().tween_property(fig, "modulate", Color(0.84, 0.84, 0.88), 0.2))
	var go := ui._btn("Become " + String(subs[sel]), Vector2.ZERO, Vector2(376, 58), func():
		_sel.erase(id)
		UiFeel.seal(0.0, Vector2(-1, -1), 0.06)
		Sfx.play("levelup")
		h.subclass = sel
		Run.path_taken(h)
		next.call(), hits)
	go.set_meta("key_first", true)
	WrittenOn.ribbon(go, Vector2(474, 926), c.shadows, words, nets, c.far, 0.86, 32.0)
	var ink := LaidInk.new().setup(ui.screen, [words])
	ink.fine = 1.6
	ink.anew = true
	ink.nets = nets
	ui.screen.add_child(ink)
	hits.move_to_front()

## The writ itself, in the clear sheet's rectangle `r`: a great red initial, the path's name, its three steps by their numerals, and under the penwork what it writes on its cards and what the last step brings.
static func _writ(words: Control, r: Rect2, path: String, name: String, dp: String) -> void:
	var pd: Dictionary = Paths.path(path)
	var tx: Array = Run.C.subclass_text.get(path, ["", "", ""])
	var x := r.position.x
	var y := r.position.y + 13.0                   # clear of the roll
	var big := WrittenOn.pen(words, name.left(1), 88, UiStyle.font_bl, REDINK)
	big.position = Vector2(x, y - 12)
	var iw := UiStyle.font_bl.get_string_size(name.left(1), HORIZONTAL_ALIGNMENT_LEFT, -1, 88).x + 5.0
	var rest := WrittenOn.pen(words, name.substr(1), 48, UiStyle.font_bl, INK)
	rest.position = Vector2(x + iw, y + 17)
	var rw := UiStyle.font_bl.get_string_size(name.substr(1), HORIZONTAL_ALIGNMENT_LEFT, -1, 48).x
	var sub := WrittenOn.pen(words, "as every fight begins", 25, UiStyle.font_pen_it, BROWN)
	var sw := UiStyle.font_pen_it.get_string_size(sub.text, HORIZONTAL_ALIGNMENT_LEFT, -1, 25).x
	sub.scale.x = minf(1.0, (r.size.x - iw - rw - 34.0) / sw)
	sub.position = Vector2(x + iw + rw + 20.0, y + 38)
	# the three steps
	var top := y + 82.0
	var line := r.position.y + r.size.y * MID                  # where the penwork runs across
	var all := range(3).map(func(i): return brief(String(tx[i])) + ".")
	var wide3 := r.size.x - iw - 20.0
	var fs := 37                                   # one size for the three, as large as all of them allow
	while fs > 15 and _deep(all, wide3, fs) > line - top - 13.0:
		fs -= 1
	var gap := clampf((line - top - 13.0 - _deep(all, wide3, fs)) / 3.0, 0.0, 12.0)
	var y3 := top
	for i in 3:
		var n := WrittenOn.pen(words, ["iv", "vii", "x"][i], 36, UiStyle.font_bl, REDINK)
		n.position = Vector2(x + iw - 2.0 - UiStyle.font_bl.get_string_size(n.text, HORIZONTAL_ALIGNMENT_LEFT, -1, 36).x, y3 + UiStyle.font_pen.get_ascent(fs) - UiStyle.font_bl.get_ascent(36) + 9.0)          # on the same line as what it stands for

		var hi := _deep([all[i]], wide3, fs)
		_hand(words, all[i], Rect2(x + iw + 12.0, y3, wide3, hi + 2.0), fs, INK)
		y3 += hi + gap
	# what it writes on its cards, and the last step
	var low := line + 14.0
	var room := r.end.y - low
	var wide := r.size.x - 152.0                    # the seal is at the right
	var two := [["On every card of the path", String(pd.get("rider", {}).get("text", "")), r.size.x - 30.0]]
	if dp == "" or dp == path:
		var md: Dictionary = pd.get("mastery", {})
		two.append(["At the tenth, %s" % md.get("name", ""), String(md.get("text", "")) + ("  It matches your deck: every step comes a tier sooner." if dp == path else ""), wide])
	else:
		var hk: String = dp + ">" + path
		two.append(["With your %s deck" % Paths.path(dp).get("name", dp), Paths.hybrid_text(hk) if Run.meta.get("hybrids_seen", []).has(hk) else "a hybrid passive, found by walking it.", wide])
	var small := 28                                 # one size for both, as large as the two of them allow
	var tall := func(q: Array, f: int) -> float: return UiStyle.font_pen.get_multiline_string_size("%s:  %s" % [q[0], q[1]], HORIZONTAL_ALIGNMENT_LEFT, q[2], f).y * 0.92
	while small > 15 and tall.call(two[0], small) + tall.call(two[1], small) + 5.0 > room:
		small -= 1
	var y4 := low
	for q in two:
		_red(words, q[0], q[1], Rect2(x + 16.0, y4, q[2], tall.call(q, small) + 6.0), small)
		y4 += tall.call(q, small) + 5.0

## How far down these lines go, one under another, at this size.
static func _deep(ts: Array, wide: float, fs: int) -> float:
	var out := 0.0
	for t in ts:
		out += UiStyle.font_pen.get_multiline_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, wide, fs).y * 0.94
	return out

const MID := 0.563
const BROWN := Color("6a4630")

## Words in the scribe's hand, as large as their place allows.
static func _hand(words: Control, t: String, r: Rect2, most: int, col: Color, font: Font = null) -> Label:
	var f: Font = font if font != null else UiStyle.font_pen
	var fs := most
	while fs > 15 and f.get_multiline_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, r.size.x, fs).y * 0.94 > r.size.y:
		fs -= 1
	var l := WrittenOn.pen(words, t, fs, f, col)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.add_theme_constant_override("line_spacing", -int(fs * 0.12))
	l.position = r.position
	l.size = r.size
	return l

## A line that begins in red, as a rubric does, and goes on in brown ink.
static func _red(words: Control, head: String, t: String, r: Rect2, fs: int) -> void:
	var b := RichTextLabel.new()
	b.bbcode_enabled = true
	b.scroll_active = false
	b.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.set_meta("no_flair", true)
	b.add_theme_font_override("normal_font", UiStyle.font_pen)
	b.add_theme_font_size_override("normal_font_size", fs)
	b.add_theme_color_override("default_color", INK)
	b.add_theme_constant_override("line_separation", -int(fs * 0.12))
	b.add_theme_stylebox_override("normal", StyleBoxEmpty.new())
	words.add_child(b)
	b.position = r.position
	b.size = Vector2(r.size.x, r.size.y + 12.0)
	b.text = "[color=#%s]%s:[/color]  %s" % [REDINK.to_html(false), head, t]

## The hero as they would be: that path's own figure, at ease, in the lantern's light.
static func _stands(ui: RunUI, c: CampScene, h: Dictionary, path: String, i: int, lit: bool) -> void:
	var key := "%s__%s" % [h.key, path]
	if not BoneRig.has_rig(key):
		key = String(h.key)
	var foot := Vector2(X[i], 462.0 if i == 1 else 466.0)
	var g := Sprite2D.new()
	g.texture = load("res://assets/art/ui/shop/light.png")
	g.position = foot + Vector2(0, 4)
	g.scale = Vector2(470, 92) / g.texture.get_size()
	g.modulate = Color(0.01, 0.01, 0.02, 0.85)
	c.ground.add_child(g)
	if true:                                       # each of the three stands in some light, to be compared; the one looked at in the most
		var w := Sprite2D.new()
		w.texture = g.texture
		w.material = SettingOut._add()
		w.position = foot + Vector2(0, -150)
		w.scale = Vector2(640, 800) / w.texture.get_size()
		w.modulate = Color(1.0, 0.68, 0.32, 0.36 if lit else 0.17)
		c.ground.add_child(w)
	if DisplayServer.get_name() == "headless" or not BoneRig.has_rig(key):
		return
	var s := SettingOut.figure(ui, c, key, str(h.get("id", h.name)), 0.905, i == 2, int(h.get("attuned", 0)))
	s.position += foot
	s.name = "who_%d" % i
	s.modulate = Color(1.08, 1.03, 0.95) if lit else Color(0.84, 0.84, 0.88)
	# the lantern stands beside them: it throws each one's shadow away from itself, back over the ground, and the place's own light lies on them
	SettingOut.cast(c.ground, s, foot, clampf((foot.x - 590.0) / 620.0, -0.9, 0.9), 0.30, 0.55)
	var air := c.room_light
	var g_ := maxf(maxf(air.r, air.g), maxf(air.b, 0.01))
	s.self_modulate = Color.WHITE.lerp(Color(air.r / g_, air.g / g_, air.b / g_), 0.38)
	c.folk.add_child(s)

## Pointed at, a card is held up to be read.
static func _read(ui: RunUI, on: Control, cid: String, r: Rect2) -> void:
	var b := Control.new()
	b.position = r.position
	b.size = r.size
	on.add_child(b)
	var big: Array = [null]
	var down := func():
		if big[0] != null and is_instance_valid(big[0]):
			big[0].queue_free()
		big[0] = null
	b.mouse_entered.connect(func():
		down.call()
		var m := UiCard.new()
		m.setup(ui.main, -1, -1, cid)
		m.scale = Vector2(2.1, 2.1)
		m.position = Vector2(clampf(r.get_center().x - UiCard.W * 1.05, 24.0, 1200.0), clampf(r.get_center().y - UiCard.H * 1.05 - 60.0, 40.0, 960.0 - UiCard.H * 2.1))
		m.base_y = m.position.y
		m.z_index = 60
		ui.screen.add_child(m)
		RunUI._no_mouse(m)
		RunUI._no_mouse.call_deferred(m)
		big[0] = m)
	b.mouse_exited.connect(down)
	b.tree_exiting.connect(down)
