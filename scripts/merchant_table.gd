class_name MerchantTable
extends Control
## The wandering merchant's table, seen from over it (Cole, 2026-12-23): what he sells lies there, cards in the middle, the finds right above them, supplies to his right hand, services to his
## left, flasks and your purse at your own edge. What is bought is taken up; the coins go from your purse into his box.
##
## It stands under RunUI's own screens for as long as he is dealt with: RunUI.show_merchant asks it at every step, and it lays RunUI's own buttons over the things, so co-op, telemetry, the save
## and what a purchase does (RunUI._buy_*) are as they were on the writ. The writ comes back with the setting "merchant_table" off or --old-merchant.
## Where things lie: data/merchant_table.json. Pictures: art/abbey_mock/ink3/table_merchant.py (table, purse, box, slips), tools/art/items3d/shoot.py (wares).

const READY := true               # Cole, 2026-12-24: "good to go". false brings the old writ back; so does "merchant_table": false in settings.json
const HOME := "res://assets/art/merchant/"
const CREAM := Color("e9dbba")
const INK := Color("2a1c12")
const BROWN := Color("5e452b")
const RED := Color("a3201a")
const PAPER := Color(0.80, 0.78, 0.74)      # his slips are old: they never outshine what lies there
const READ := 1.62                # a card taken up, against UiCard's own size
const C_UP := 780.0               # its foot, once up: the price under it stays in sight
const SIT_S := 1.05              # from before him down onto the table
const LIT := preload("res://shaders/merchant_lit.gdshader")
const HEAPS := [1, 16, 41, 81, 131, 201, 301, 451]
const TILL := [1, 40, 90, 150, 220, 300, 400, 520]
const SUPPLY := {"food": ["Bread", "One camp's food."], "light": ["Candles", "Light for scouting and the dark."], "medicine": ["Tinctures", "Treats an injury."], "tools": ["Tools", "Opens a hidden cache."]}

## His set: one camera, its pictures.
class Kit extends TableSet:
	func dir() -> String:
		return HOME            # (DIR in here would be the Abbey tables' own)

	func open_table() -> void:
		shop = "merchant"
		J = Lighting._json("res://data/merchant_table.json")
		table.read(J.camera)
		room.read(J.room)
		mid.read(J.mid)
		top = float(J.top)

static var kit: Kit = null
static var _sat := ""             # the stop where he was sat down with: the eye settles once
static var spent := 0             # paid at this stop: it lies in his box
static var _gold := -1

var ui: RunUI
var own: Kit                      # this table's hold on them
var J := {}
var building := false
var lit: ShaderMaterial
var tint := Color.WHITE
var root: Node2D                  # what settles as you sit down
var man: MerchantMan = null
var u := 1.0                      # where the eye is: 0 it has just come upon him, 1 over the table
var _far: Node2D                  # the room he sits in
var _flats: Array = []            # [mesh, its points on the table, uvs, faces]: pictures of the table that follow the eye
var marks: Node2D
var shadows: Node2D
var things: Node2D
var near: Node2D                  # what lies on your side of the cards
var words: Node2D
var lying: Node2D
var pieces := {}                  # key -> TablePiece
var cards := {}                   # index in the stock -> CardLie
var hits := {}                    # key -> the button over it (tests, KeyWalk)
var _sit: Tween

# ================================================================== whether, and the way in
static func on() -> bool:
	return bool(UiStyle.settings.get("merchant_table", READY)) and not OS.get_cmdline_user_args().has("--old-merchant") and ResourceLoader.exists(HOME + "table.webp")

## Every picture his table opens with, for the loader threads (FightLoad): the chart asks for them while he is within
## reach. Read one by one as he was drawn, they held the game still, and the first sight of him was over before it
## showed (Cole, 2026-12-28).
static func pictures(wk: String) -> Array:
	var out := []
	for p in ["table", "arrive", "things", "things_s"]:
		out.append(HOME + p + ".webp")
	out.append(HOME + "light.png")
	for p in ["find", "flask", "service", "supply", "things"]:
		for v in ["", "mid_", "room_"]:
			for s in ["", "_s"]:
				out.append(HOME + "items/%s%s%s.webp" % [v, p, s])
	for v in ["fig", "table"]:
		for s in ["", "_l", "_g", "_f"]:
			out.append(MerchantMan.DIR + v + s + ".webp")
	for s in ["", "_l"]:
		out.append(MerchantMan.DIR + "dress_%s%s.webp" % [wk, s])
	out.append(MerchantMan.DIR + "ring.webp")
	for l in ["far", "mid"]:
		out.append("res://assets/art/rooms/%s_%s.webp" % [Data.WORLDS[wk].rooms[1], l])
	return out.filter(func(p): return ResourceLoader.exists(p))

static func open(run_ui: RunUI) -> MerchantTable:
	var t := MerchantTable.new()
	t._stand(run_ui)
	return t

func _stand(run_ui: RunUI) -> void:
	ui = run_ui
	size = Vector2(1600, 1000)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	if kit == null:
		kit = Kit.new()
		kit.open_table()
	own = kit
	J = own.J
	var wk := String(Run.r.get("world", "drowned"))
	var tn: Array = (J.get("worlds", {}) as Dictionary).get(wk, [0.8, 0.95, 1.0])
	tint = Color(tn[0], tn[1], tn[2])
	lit = ShaderMaterial.new()
	lit.shader = LIT
	lit.set_shader_parameter("world", Vector3(tint.r, tint.g, tint.b))
	MerchantMan.light(lit, wk, J.energy.get(wk, ["a2e0c8", "17504c"]))
	_ground(wk)
	root = Node2D.new()
	add_child(root)
	if MerchantMan.there():
		_far = _room(wk)
		root.add_child(_far)
		man = MerchantMan.new()
		man.setup(wk, J.energy.get(wk, ["a2e0c8", "17504c"]), Color.WHITE.lerp(tint, 0.42))
		root.add_child(man)
		lit.set_shader_parameter("spill", 1.0)
	var W: Array = J.wide
	_flat(HOME + "table.webp", Rect2(W[0], W[1], W[2], W[3]), own.table)
	if man != null and ResourceLoader.exists(HOME + "arrive.webp"):
		_flat(HOME + "arrive.webp", Rect2(J.arrive[0], J.arrive[1], J.arrive[2], J.arrive[3]), own.room)
	marks = _layer()
	shadows = _layer()
	things = _layer()
	things.y_sort_enabled = true
	words = _layer()
	lying = _layer()
	near = _layer()
	if man != null:
		root.add_child(man.hands)
		root.move_child(man.hands, marks.get_index() + 1)
		ring = Sprite2D.new()            # the light round him while he is pointed at (tools/art/merchant/ring.py)
		ring.texture = load(MerchantMan.DIR + "ring.webp")
		ring.centered = false
		var fr: Rect2 = man.look.fig.rect
		ring.position = fr.position
		ring.scale = fr.size / ring.texture.get_size()
		ring.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		ring.visible = false
		root.add_child(ring)
		root.move_child(ring, man.get_index() + 1)      # it goes down behind his table, as he does
	ui.add_child(self)
	ui.move_child(self, 0)
	ui.stall = self
	ui.visible = true
	UiFlair.motes(self, Rect2(160, 60, 1280, 760), 18)
	UiFeel.till = Vector2(J.box[0], J.box[1]) + Vector2(0, -4)
	UiFeel.ghost_of = _ghost_of
	tree_exiting.connect(func():      # a static must not keep a Callable of ours past the end of the game
		if UiFeel.ghost_of.get_object() == self:
			UiFeel.ghost_of = Callable()
			UiFeel.till = Vector2(-1, -1))

func _layer() -> Node2D:
	var n := Node2D.new()
	root.add_child(n)
	return n

## The ground of the world he sits in, dark, round the table.
func _ground(wk: String) -> void:
	var dark := ColorRect.new()
	dark.color = Color(tint.r * 0.035, tint.g * 0.035, tint.b * 0.038)
	dark.size = size
	dark.mouse_filter = Control.MOUSE_FILTER_IGNORE
	Stage.bleed(dark)
	add_child(dark)
	var p := "res://assets/art/rooms/%s_far.webp" % Data.WORLDS[wk].rooms[1]
	if not ResourceLoader.exists(p):
		return
	var far := load(p) as Texture2D
	var a := AtlasTexture.new()
	a.atlas = far
	var s := far.get_size()
	a.region = Rect2(s.x * 0.22, s.y * 0.70, s.x * 0.56, s.y * 0.24)
	var g := TextureRect.new()
	g.texture = a
	g.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	g.stretch_mode = TextureRect.STRETCH_SCALE
	g.size = size
	g.mouse_filter = Control.MOUSE_FILTER_IGNORE
	g.modulate = Color(0.24, 0.24, 0.25)
	g.set_meta("no_flair", true)
	Stage.bleed(g)
	add_child(g)

## RunUI shows another screen: is it ours?
func stays() -> bool:
	return building

func leave() -> void:
	if ui.stall == self:
		ui.stall = null
	UiFeel.till = Vector2(-1, -1)
	UiFeel.ghost_of = Callable()
	queue_free()

## The stop is over: the pictures are let go.
static func done() -> void:
	_sat = ""
	kit = null                       # a table still standing keeps its own hold (`own`) until the next screen

# ================================================================== the step
func step(st: Dictionary) -> void:
	building = true
	ui.next_who = ui.buyer()                  # co-op: anyone may buy; a card goes to its hero's player
	ui._screen("", "", "res://assets/art/paper.png", true)
	ui.screen.theme = UiStyle.note_theme()
	building = false
	hits = {}
	var key := "%s|%s" % [Run.r.get("seed", ""), Run.r.at]
	var first := _sat != key
	if first:
		spent = 0
	elif _gold > int(Run.r.gold):
		spent += _gold - int(Run.r.gold)
	_gold = int(Run.r.gold)
	for c in words.get_children():
		c.free()
	for c in marks.get_children():
		c.free()
	var want := {}
	_cards(st)
	_finds(st, want)
	_side(st, want)
	_mine(want)
	_settle(want)
	_front()
	_leave_links()
	if first and man != null:
		_sat = key
		_meet()
		return
	_sat = key
	if _sit == null or not _sit.is_valid() or not _sit.is_running():      # (a partner's purchase does not move this eye)
		_eye(0.0 if before else 1.0)

## A picture of the table, drawn from the eye `c`, as a sheet that lies where the table is: it can be seen from anywhere near.
func _flat(pic: String, r: Rect2, c: TableSet.Cam) -> void:
	var m := MeshInstance2D.new()
	m.texture = own.tex(pic)
	m.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	m.material = lit
	root.add_child(m)
	var P := PackedVector3Array()
	var U := PackedVector2Array()
	var I := PackedInt32Array()
	var nx := 20
	var ny := 14
	for y in ny + 1:
		for x in nx + 1:
			var q := Vector2(float(x) / nx, float(y) / ny)
			P.append(c.at(r.position + q * r.size, own.top + 0.006))
			U.append(q)
			if x < nx and y < ny:
				var k := y * (nx + 1) + x
				I.append_array([k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1])
	_flats.append([m, P, U, I, c])

func _lay_flats(c: TableSet.Cam) -> void:
	for f in _flats:
		var V := PackedVector2Array()
		for p in f[1]:
			V.append(c.see(p))
		var a := []
		a.resize(Mesh.ARRAY_MAX)
		a[Mesh.ARRAY_VERTEX] = V
		a[Mesh.ARRAY_TEX_UV] = f[2]
		a[Mesh.ARRAY_INDEX] = f[3]
		var am := ArrayMesh.new()
		am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
		f[0].mesh = am

## The room of this world behind him, where a fight would see it from.
func _room(wk: String) -> Node2D:
	var n := Node2D.new()
	for l in ["far", "mid"]:
		var p := "res://assets/art/rooms/%s_%s.webp" % [Data.WORLDS[wk].rooms[1], l]
		if ResourceLoader.exists(p):
			var s := Sprite2D.new()
			s.texture = load(p)
			s.centered = false
			var k := 1000.0 / s.texture.get_height()
			s.scale = Vector2(k, k)
			s.position = Vector2(800.0 - s.texture.get_width() * k / 2.0, 0)
			s.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
			s.modulate = Color(0.74, 0.74, 0.76)
			n.add_child(s)
			_floor_on(n, s, k)
	return n

## The floor goes on under the picture's lower edge, toward your feet: the eye passes over it on its way down. Its last strip again, turned over, growing larger and going dark.
func _floor_on(n: Node2D, s: Sprite2D, k: float) -> void:
	var T := s.texture.get_size()
	var x0 := s.position.x
	var x1 := x0 + T.x * k
	var m := (x0 + x1) / 2.0
	const ROWS := [[0.0, 0.0, 1.0], [0.045, 70.0, 0.85], [0.11, 200.0, 0.55], [0.20, 420.0, 0.16], [0.26, 620.0, 0.0]]
	for i in ROWS.size() - 1:
		var a: Array = ROWS[i]
		var b: Array = ROWS[i + 1]
		var wa := 1.0 + float(a[1]) / 900.0
		var wb := 1.0 + float(b[1]) / 900.0
		var p := Polygon2D.new()
		p.texture = s.texture
		p.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		p.polygon = PackedVector2Array([Vector2(m + (x0 - m) * wa, 1000.0 + a[1]), Vector2(m + (x1 - m) * wa, 1000.0 + a[1]), Vector2(m + (x1 - m) * wb, 1000.0 + b[1]), Vector2(m + (x0 - m) * wb, 1000.0 + b[1])])
		p.uv = PackedVector2Array([Vector2(0, T.y * (1.0 - a[0])), Vector2(T.x, T.y * (1.0 - a[0])), Vector2(T.x, T.y * (1.0 - b[0])), Vector2(0, T.y * (1.0 - b[0]))])
		var ca := Color(0.46, 0.46, 0.48, a[2]) if a[1] > 0.0 else Color(0.74, 0.74, 0.76, a[2])
		var cb := Color(0.46, 0.46, 0.48, b[2])
		p.vertex_colors = PackedColorArray([ca, ca, cb, cb])
		n.add_child(p)
	if Stage.off.y > 0.0:              # a window taller than the stage: its upper edge goes on as well
		var h := Stage.off.y + 4.0
		var t := Polygon2D.new()
		t.texture = s.texture
		t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		t.polygon = PackedVector2Array([Vector2(x0, -h), Vector2(x1, -h), Vector2(x1, 0), Vector2(x0, 0)])
		t.uv = PackedVector2Array([Vector2(0, h / k), Vector2(T.x, h / k), Vector2(T.x, 0), Vector2(0, 0)])
		t.vertex_colors = PackedColorArray([Color(0.3, 0.3, 0.31), Color(0.3, 0.3, 0.31), Color(0.74, 0.74, 0.76), Color(0.74, 0.74, 0.76)])
		n.add_child(t)

## You come upon him as upon any keeper of the abbey (Cole, 2026-12-30): he stands behind his table and waits. Pointed at he is ringed in light and
## named, a press on him goes down to the table, "Step back" there comes up to him again, and one goes on along the road from before him.
var before := false              # standing before him
var front: Control               # what can be pressed there: him, and the way on
var caption: Label
var ring: Sprite2D
var _aim := 0.0                  # 0..1: he is pointed at
var _tip := false                # his tip is due when the eye is down

func _meet() -> void:
	before = true
	_eye(0.0)
	modulate = Color.WHITE
	if DisplayServer.get_name() != "headless" and not UiFlair.covered():
		modulate.a = 0.0
		create_tween().tween_property(self, "modulate:a", 1.0, 0.18)

func sit_down(at_once := false) -> void:
	if not before:
		return
	before = false
	Sfx.play("ui.open")
	_tip = true
	if not Run.guest and not Run.meta.get("panels_seen", []).has("merchant"):
		Run.meta.panels_seen = Run.meta.get("panels_seen", []) + ["merchant"]
		Run.meta_save()
	_go(1.0)
	if at_once and _sit != null:
		_sit.custom_step(9.0)

func step_back() -> void:
	if before or man == null:
		return
	before = true
	Sfx.play("ui.close")
	_go(0.0)

## The eye's way between him and the table, about a second. Any press ends it.
func _go(to: float) -> void:
	front.visible = false
	if _sit != null and _sit.is_valid():
		_sit.kill()
	_sit = null
	if TableView.still_eye():
		_eye(to)
		if DisplayServer.get_name() != "headless":
			modulate.a = 0.0
			create_tween().tween_property(self, "modulate:a", 1.0, 0.15)
		return
	_sit = create_tween()
	_sit.tween_method(_eye, u, to, SIT_S if to > 0.5 else SIT_S * 0.8)
	_sit.tween_callback(_eye.bind(to))

## Him, and the ways on. Built at every step, wherever one stands: in co-op the buttons of a screen are counted alike on every machine.
func _front() -> void:
	if front != null:
		front.queue_free()
	front = Control.new()
	front.size = size
	front.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(front)
	if man == null:
		front.visible = false
		return
	var P := PackedVector2Array((J.him as Array).map(func(p): return Vector2(p[0], p[1])))
	var r := Rect2(P[0], Vector2.ZERO)
	for p in P:
		r = r.expand(p)
	var b := ShrineView.Place.new()
	b.flat = true
	b.focus_mode = Control.FOCUS_NONE
	b.set_meta("no_flair", true)
	b.set_meta("ink", "link")
	for st in ["normal", "hover", "pressed", "disabled", "focus"]:
		b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
	b.position = r.position
	b.size = r.size
	for p in P:
		b.shape.append(p - r.position)
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	b.pressed.connect(sit_down)
	front.add_child(b)
	hits["him"] = b
	caption = UiStyle.label("The Merchant  ·  His table", 22, UiStyle.font_sc, Color("f3e3c0"))      # as the abbey names its keepers (hub.gd caption)
	caption.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.9))
	for k in ["shadow_offset_x", "shadow_offset_y"]:
		caption.add_theme_constant_override(k, 2)
	caption.add_theme_constant_override("shadow_outline_size", 6)
	caption.mouse_filter = Control.MOUSE_FILTER_IGNORE
	caption.set_meta("no_flair", true)
	caption.visible = false
	front.add_child(caption)

func _eye(to: float) -> void:
	u = to
	if man == null:                    # no picture of him yet: only a short settling over the table
		var e := TableSet.ease_in(to)
		var k := lerpf(0.90, 1.0, e)
		root.scale = Vector2(k, lerpf(0.72, 1.0, e))
		root.position = Vector2(800.0 * (1.0 - k), lerpf(300.0, 0.0, e))
		modulate = Color(e, e, e) * 0.75 + Color(0.25, 0.25, 0.25)
		modulate.a = 1.0
	else:
		_stand_at(to)
	if ui.screen != null and is_instance_valid(ui.screen):
		ui.screen.modulate.a = smoothstep(0.8, 1.0, to)
		ui.screen.visible = to > 0.8      # what lies on the table is pressed from over it, never from before him
	if front != null and is_instance_valid(front):
		front.visible = before and to <= 0.0
	words.modulate.a = smoothstep(0.72, 1.0, to)
	if _tip and to >= 1.0:
		_tip = false
		Tutor.offer.call_deferred("merchant")

## Everything as it is seen from the place the eye has reached.
func _stand_at(to: float) -> void:
	var c: TableSet.Cam = own.table if to >= 1.0 else (own.room if to <= 0.0 else own.between(to))
	_lay_flats(c)
	if _flats.size() > 1:
		_flats[1][0].modulate.a = 1.0 - smoothstep(0.10, 0.34, to)
	# him: he stands behind the table, upright; his hands lie on it
	var at := Vector3(0.0, own.top + 0.10, 3.74)
	for v in [["fig", own.room, 1.0 - smoothstep(0.52, 0.74, to)], ["table", own.table, smoothstep(0.62, 0.84, to)]]:
		var from: TableSet.Cam = v[1]
		man.place(v[0], v[2], c.see(at) - from.see(at), c.scale_at(at) / from.scale_at(at), from.see(at))
	var hz := c.hz - c.fl * tan(c.ph) if c.ph < 1.2 else -9999.0
	_far.position = Vector2(0, hz - own.room.hz)
	_far.visible = hz > -400.0
	_far.modulate.a = 1.0 - smoothstep(0.45, 0.8, to)
	lit.set_shader_parameter("pool", Vector2(800, 905).lerp(Vector2(760, 500), smoothstep(0.0, 1.0, to)))
	lit.set_shader_parameter("spill_at", c.see(Vector3(0.0, own.top, 3.70)))
	lit.set_shader_parameter("spill_reach", Vector2(330, 90).lerp(Vector2(430, 330), smoothstep(0.0, 1.0, to)))
	lit.set_shader_parameter("spill", lerpf(0.4, 1.0, to))
	for p in pieces.values():
		p.pose(to, c)
		for w in p.views:
			w.spr.material = lit
	for l in cards.values():
		l._p.cam = c
		l._shape()
		l._build()
	marks.visible = to >= 1.0

func _process(dt: float) -> void:
	if man != null and lit != null:
		lit.set_shader_parameter("clock", man.clock)
	if ring == null or front == null:
		return
	var him: Button = hits.get("him")
	var on: bool = front.visible and is_instance_valid(him) and him.is_hovered()
	if on and _aim <= 0.0:
		man.greet()
	_aim = move_toward(_aim, 1.0 if on else 0.0, dt / 0.12)
	# until he has once been sat down with, the light comes and goes by itself (as hub.gd _signs)
	var lure := 0.0
	if front.visible and not Run.meta.get("panels_seen", []).has("merchant"):
		lure = 0.42 - 0.32 * cos(man.clock * 3.5)
	ring.visible = front.visible and maxf(_aim, lure) > 0.0
	ring.modulate.a = maxf(_aim, lure)
	caption.visible = on
	if on:
		caption.reset_size()
		caption.position = (get_local_mouse_position() + Vector2(18, 14)).clamp(Vector2(8, 8), size - caption.size - Vector2(8, 8))

func _input(ev: InputEvent) -> void:
	if _sit != null and _sit.is_valid() and _sit.is_running() and (ev is InputEventMouseButton or ev is InputEventKey) and ev.is_pressed():
		_sit.kill()
		modulate = Color.WHITE
		_eye(0.0 if before else 1.0)
		if is_inside_tree():
			get_viewport().set_input_as_handled()      # and presses nothing that lies under it

# ------------------------------------------------------------------ the cards
func _by_hero(st: Dictionary) -> Array:
	var g := []
	for i in st.cards.size():
		var hk := int(st.cards[i].hero)
		if Run.r.heroes[hk].dead:
			continue
		if g.is_empty() or g[-1][0] != hk:
			g.append([hk, []])
		g[-1][1].append(i)
	return g

func _cards(st: Dictionary) -> void:
	var C: Dictionary = J.cards
	var groups := _by_hero(st)
	var n := 0
	for g in groups:
		n += g[1].size()
	if n == 0:
		return
	var w := float(C.w[clampi(groups.size() - 1, 0, 3)])
	var gap := float(C.gap)
	var gg := float(C.group)
	w = minf(w, (1440.0 - (n - 1) * gap - (groups.size() - 1) * gg) / n)      # a relic may one day add to the stock
	var x := 800.0 - (n * w + (n - groups.size()) * gap + (groups.size() - 1) * gg) / 2.0
	var y := float(C.y)
	for gi in groups.size():
		var g: Array = groups[gi]
		var h: Dictionary = Run.r.heroes[g[0]]
		var gw: float = g[1].size() * w + (g[1].size() - 1) * gap
		var t := _slip("strip", gi % 3, Vector2(x + gw / 2.0, C.strip_y), [1.0, -1.5, 1.2, -0.8][gi % 4])
		_say(t, "For %s" % String(h.name).split(" ")[0], Rect2(-72, -15, 144, 25), 19, UiStyle.font_sc, INK)
		for j in g[1].size():
			var i: int = g[1][j]
			var c: Dictionary = st.cards[i]
			var at := Vector2(x + w / 2.0, y)
			var yaw := deg_to_rad(float(C.yaw[i % 8]))
			if c.get("sold", false):
				_bare(at, w, yaw)
				if cards.has(i):
					cards[i].queue_free()
					cards.erase(i)
			else:
				_card(i, c, h, at, w, yaw)
				var p := _slip("price", (i + gi) % 4, Vector2(at.x + [12.0, -9.0][j % 2], _foot(cards[i]) + float(C.price_dy)), [-3.0, 2.5][j % 2])
				_price(p, int(c.price), Vector2(0, -2), 21)
			x += w + gap
		x += gg - gap

## Where a lying card ends, toward you.
func _foot(lie: CardLie) -> float:
	var y := 0.0
	for q in lie.outline():
		y = maxf(y, q.y)
	return y

func _wide_at(at: Vector2, px: float) -> float:
	return px / own.table.scale_at(_on(at))

func _on(at: Vector2) -> Vector3:
	return own.table.at(at, own.top + 0.013)

func _card(i: int, c: Dictionary, h: Dictionary, at: Vector2, w: float, yaw: float) -> void:
	if cards.has(i) and cards[i].get_meta("id", "") != c.card:
		cards[i].queue_free()
		cards.erase(i)
	if not cards.has(i):
		var cl := CardLie.new()
		lying.add_child(cl)
		cl.lay(ui.main, c.card, {"cam": own.table, "at": _on(at), "yaw": yaw, "w": _wide_at(at, w), "hero": int(c.hero), "seed": hash(c.card) + i,
			"light": {"map": own.tex(HOME + "light.png"), "rect": Rect2(J.wide[0], J.wide[1], J.wide[2], J.wide[3]), "dir": Vector2(J.dir[0], J.dir[1])}})
		_shine(1.0, cl, 1.0, 0.0)
		cl.set_meta("id", c.card)
		cards[i] = cl
	var lie: CardLie = cards[i]
	# the game's own card stands ready over it: it takes the pointer where the card lies, grows with it as it comes up, and is what you read
	var o := lie.outline()
	var r := Rect2(o[0], Vector2.ZERO)
	for q in o:
		r = r.expand(q)
	var up := Vector2(UiCard.W, UiCard.H) * READ
	var to := Rect2(Vector2(clampf(at.x - up.x / 2.0, 8.0, 1592.0 - up.x), float(C_UP) - up.y), up)
	ui.who = ui.buyer(h)
	var cc := c
	var cv := ui._card(c.card, r.position, r.size.x / UiCard.W, func(): ui._buy_card(cc))
	ui.who = ui.buyer()
	cv.tooltip_text = "Buy for %d gold. It joins %s's deck." % [int(c.price), h.name]
	cv.modulate.a = 0.0
	cv.set_meta("no_flair", true)
	cv.set_meta("keys_reach", true)
	var low := r.size.x / UiCard.W
	var pose := func(yes: bool):
		if not is_instance_valid(cv) or not is_instance_valid(lie):
			return
		var q := to if yes else r
		cv.scale = Vector2.ONE * (READ if yes else low)
		cv.base_y = q.position.y + (18.0 if yes else 0.0)      # UiCard rises 18 under the pointer
		cv.position = q.position
		lie.z_index = 6 if yes else 0
		_dim(lie if yes else null)
		var tw := lie.raise(to if yes else Rect2(), 0.13 if yes else 0.16)
		_shine(1.0, lie, 1.0, 1.0 if yes else 0.0)
		if yes:
			tw.tween_callback(func():
				if is_instance_valid(cv) and cv._hover:
					cv.modulate.a = 1.0
					cv.z_index = 7)
		else:
			cv.modulate.a = 0.0
	cv.mouse_entered.connect(func(): pose.call(true))
	cv.mouse_exited.connect(func(): pose.call(false))
	lie.raise(Rect2(), 0.01)
	hits["card:%d" % i] = cv

## The light on a card: the colour of the world, less of it while another card is up, none once it is in the hand. `u` 0..1 of the way there.
func _shine(u: float, lie: CardLie, k: float, up: float) -> void:
	var to := Color.WHITE.lerp(tint, 0.25 * (1.0 - up)) * k
	var now := (lie.get_meta("shine", to) as Color).lerp(to, u)
	if u >= 1.0 or not lie.has_meta("shine"):
		lie.set_meta("shine", to)
	for m in lie._mats:
		m.set_shader_parameter("tint", Vector3(now.r, now.g, now.b))

func _dim(but: Node) -> void:
	for c in cards.values():
		if is_instance_valid(c) and c != but:
			c.create_tween().tween_method(_shine.bind(c, 0.66 if but != null else 1.0, 0.0), 0.0, 1.0, 0.12)
	var k := Color(0.74, 0.72, 0.72) if but != null else Color.WHITE
	for n in [things, near, words]:
		n.create_tween().tween_property(n, "modulate", k, 0.12)

## Where a card lay: the cloth is cleaner there.
func _bare(at: Vector2, w: float, yaw: float) -> void:
	var a := _on(at)
	var hw := _wide_at(at, w) / 2.0
	var hh := hw * UiCard.H / UiCard.W
	var u := Vector3(cos(yaw), 0, sin(yaw))
	var v := Vector3(-sin(yaw), 0, cos(yaw))
	for k in 3:
		var g := 1.0 + 0.022 * k
		var p := Polygon2D.new()
		p.polygon = PackedVector2Array([own.table.see(a - u * hw * g - v * hh * g), own.table.see(a + u * hw * g - v * hh * g), own.table.see(a + u * hw * g + v * hh * g), own.table.see(a - u * hw * g + v * hh * g)])
		p.color = Color(0.62, 0.58, 0.50, 0.035)
		marks.add_child(p)

# ------------------------------------------------------------------ the finds, his supplies, his services
func _finds(st: Dictionary, want: Dictionary) -> void:
	var F: Dictionary = J.finds
	var L := []
	for g in st.gear:
		var gd: Dictionary = Run.C.gear[g.item.id]
		var gg: Dictionary = g
		var kind := "%s, %s%s" % [RunUI.SLOT_WORD.get(String(gd.slot), String(gd.slot)), {"C": "common", "U": "uncommon", "R": "rare"}.get(String(gd.rarity), String(gd.rarity)), (", for the " + Data.HEROES[gd.cls].name) if gd.cls != null else ""]
		L.append([g, g.item.id, gd.name, Data.HEROES[gd.cls].name if gd.cls != null else RunUI.SLOT_WORD.get(String(gd.slot), String(gd.slot)), int(g.price), func(): ui._buy_gear(gg), "%s\n%s\n%s" % [gd.name, kind, gd.text]])
	if not st.relic.is_empty():
		var rl: Dictionary = Run.C.relics[st.relic.id]
		L.insert(2, [st.relic, st.relic.id, rl.name, "relic", int(st.relic.price), func(): ui._buy_relic(st.relic), "%s\nA relic: it works for the whole company.\n%s" % [rl.name, rl.text]])
	var ru: Dictionary = Run.C.runes[st.rune.id]
	L.append([st.rune, st.rune.id, ru.name, "rune", int(st.rune.price), func(): ui._buy_rune(st.rune), "%s\nA rune for a gear socket.\n%s" % [ru.name, ru.text]])
	var off := (5 - L.size()) * 92.0
	for i in L.size():
		var a: Array = L[i]
		var tag := Vector2(F.x[i] + off, F.tag_y)
		var at := _over(tag, "find", a[1])
		_ware("find%d" % i, "find", a[1], at, tag, "find", i % 2, F.turn[i], a[2], a[3], a[4], a[5], a[6], a[0].get("sold", false), want)

func _side(st: Dictionary, want: Dictionary) -> void:
	for q in J.supplies:
		var k: String = q.k
		var cost := int(st.supplies[k])
		_ware(k, "supply", k, _over(_v(q.tag), "supply", k), _v(q.tag), "supply", hash(k) % 3, [-0.6, 0.5, 0.4, -0.5][J.supplies.find(q)], SUPPLY[k][0], "you carry %d" % int(Run.r.supplies[k]), cost, func(): ui._buy_supply(k, cost), "%s\n%s" % [SUPPLY[k][0], SUPPLY[k][1]], false, want)
	for i in st.flasks.size():
		var f: Dictionary = st.flasks[i]
		var q: Dictionary = J.flasks[i]
		var d: Dictionary = Data.CARDS[f.card]
		_ware("flask%d" % i, "flask", f.card, _v(q.at), _v(q.tag), "find2", i % 2, [-1.5, 1.2][i % 2], d.name, "belt %d of %d" % [Run.r.belt.size(), Run.belt_max()], int(f.price), func(): ui._buy_flask(f), "%s\nA belt flask: any hero may use it in a fight. %d of %d loops are filled.\n%s" % [d.name, Run.r.belt.size(), Run.belt_max(), _plain(d.text)], f.get("sold", false), want)
	ui.who = 1
	_ware("cull", "service", "cull", _over(_v(J.strike.tag), "service", "cull"), _v(J.strike.tag), "find2", 0, -0.5, "Strike a card", "from a deck", Run.price(50), func(): ui._pick_removal(Run.price(50), ui.show_merchant), "Strike a card\nRemove one card from a hero's deck, for good.", false, want)
	want["anvil"] = ["things", "anvil", Vector2.ZERO]
	var U: Dictionary = J.upgrade
	var alive := Run.living()
	_say(_slip("strip", 1, _v(U.head), -0.8), "Upgrade a card", Rect2(-72, -15, 144, 25), 18, UiStyle.font_sc, INK)
	for i in alive.size():
		var h: Dictionary = alive[i]
		var cost := Run.price(60)
		ui.who = ui._owner(h)
		var at := Vector2(U.x, U.y + i * U.dy)
		var t := _slip("line", i % 3, at, [1.0, -0.8, 0.7, -1.0][i % 4])
		for s in t.get_children():      # the name alone: a shorter slip, clear of the anvil
			s.scale.x *= 0.80
			s.position.x *= 0.80
		var nm := "For " + String(h.name).split(" ")[0]
		_say(t, nm, Rect2(-68, -17, 90, 28), _fit(nm, 88, 17), UiStyle.font_sc, INK, HORIZONTAL_ALIGNMENT_LEFT)
		_price(t, cost, Vector2(48, -2), 19)
		var b := _hit("upgrade%d" % i, Rect2(at - Vector2(76, 17), Vector2(152, 34)), func():
			if Run.r.gold < cost:
				ui._no_gold()
				return
			ui._pick_upgrade(h, ui.show_merchant, cost), "Upgrade one copy of one card in %s's deck.\nSee every copy, hover to preview, confirm before paying." % h.name)
		b.mouse_entered.connect(func(): _lift("anvil", true))
		b.mouse_exited.connect(func(): _lift("anvil", false))
	ui.who = ui.buyer()

## Where a thing lies so that its foot comes just above its label, whatever its size: a row stands on one line.
func _over(tag: Vector2, place: String, id: String) -> Vector2:
	var d: Dictionary = own.sheet(place).map.get(id, {})
	return tag - Vector2(0, 25.0 + (float(d.o[1]) + float(d.w[1]) if not d.is_empty() else 60.0))

static func _v(a: Array) -> Vector2:
	return Vector2(a[0], a[1])

static func _plain(t: String) -> String:
	var re := RegEx.create_from_string("\\[/?[a-z_]+(=[^\\]]*)?\\]")
	return re.sub(t, "", true)

## One thing for sale: it lies there, a slip beside it names it and its price, and taking hold of either buys it.
func _ware(key: String, place: String, id: String, at: Vector2, tag: Vector2, slip: String, variant: int, turn: float, name_: String, sub: String, price: int, cb: Callable, tip: String, sold: bool, want: Dictionary) -> void:
	if sold:
		var m := TablePiece.mark(own, place, id, at)
		m.modulate = Color(0.8, 0.76, 0.66, 0.22)
		marks.add_child(m)
		return
	want[key] = [place, id, at]
	var t := _slip(slip, variant, tag, turn)
	var hw := (166.0 if slip == "find" else (142.0 if slip == "find2" else 134.0)) / 2.0 - 4.0
	var fs := _fit(name_, hw * 2, 18)
	var low := 0.0
	if fs >= 15:
		_say(t, name_, Rect2(-hw, -27, hw * 2, 25), fs, UiStyle.font_sc, INK)
	else:                                  # a long name takes two lines, on a taller slip
		low = 17.0
		for c in t.get_children():
			c.scale.y *= 1.36
			c.position.y = (c.position.y + 25.0) * 1.36 - 25.0
		var two := _two(name_)
		for i in 2:
			_say(t, two[i], Rect2(-hw, -28 + 17 * i, hw * 2, 25), _fit(two[i], hw * 2, 17), UiStyle.font_sc, INK)
	_say(t, sub, Rect2(-hw + 5, -4 + low, hw * 2 - 66, 22), 16 if UiStyle.font_it.get_string_size(sub, HORIZONTAL_ALIGNMENT_LEFT, -1, 16).x < hw * 2 - 66 else 14, UiStyle.font_it, BROWN, HORIZONTAL_ALIGNMENT_LEFT)
	_price(t, price, Vector2(hw - 30.0, 7 + low), 20)
	var d: Dictionary = own.sheet(place).map.get(id, {})
	var r := Rect2(tag - Vector2(hw + 4, 27), Vector2(hw * 2 + 8, 54 + low))
	if not d.is_empty():
		r = r.merge(Rect2(at + Vector2(d.o[0], d.o[1]), Vector2(d.w[0], d.w[1])).grow(-11))
	var b := _hit(key, r, cb, tip)
	b.mouse_entered.connect(func(): _lift(key, true))
	b.mouse_exited.connect(func(): _lift(key, false))

func _hit(key: String, r: Rect2, cb: Callable, tip: String) -> Button:
	var b := ui._btn("", r.position, r.size, cb, null, tip)
	b.flat = true
	b.set_meta("no_flair", true)
	b.set_meta("ink", "link")
	for s in ["normal", "hover", "pressed", "disabled", "focus"]:
		b.add_theme_stylebox_override(s, StyleBoxEmpty.new())
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	hits[key] = b
	return b

func _lift(key: String, yes: bool) -> void:
	if pieces.has(key) and is_instance_valid(pieces[key]):
		pieces[key].raise(yes)

# ------------------------------------------------------------------ your purse, his box
func _level(n: int, steps: Array) -> int:
	var k := 0
	for v in steps:
		if n >= v:
			k += 1
	return k

func _mine(want: Dictionary) -> void:
	want["purse"] = ["things", "purse_%d" % _level(int(Run.r.gold), HEAPS), Vector2.ZERO]
	want["box"] = ["things", "box_%d" % _level(spent, TILL), Vector2.ZERO]
	var t := _slip("sum", 0, _v(J.purse_tag), -5.0)
	var l := _price(t, int(Run.r.gold), Vector2.ZERO, 28, false)
	UiFeel.count(l, "gold", int(Run.r.gold))
	hits["gold"] = l
	if not ui._lock():
		_line("The Merchant", J.title, 34, UiStyle.font_bl, HORIZONTAL_ALIGNMENT_LEFT)
	_line("He trades in what comes back from %s." % Run.world_name().replace("The ", "the "), J.says, 19, UiStyle.font_it, HORIZONTAL_ALIGNMENT_LEFT)

func _line(tx: String, r: Array, fs: int, f: FontFile, al: int) -> void:
	var l := ui._lbl(tx, Vector2(r[0], r[1]), Vector2(r[2], r[3]), fs, f, CREAM)
	l.horizontal_alignment = al
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.set_meta("no_flair", true)
	l.add_theme_color_override("font_outline_color", Color(0.05, 0.035, 0.03, 0.9))
	l.add_theme_constant_override("outline_size", 6)

func _leave_links() -> void:
	if man != null:
		var s := Button.new()            # only this player's own eye moves: no button of the company's
		s.text = "Step back"
		s.focus_mode = Control.FOCUS_NONE
		s.position = Vector2(J.back[0], J.back[1])
		s.size = Vector2(J.back[2], J.back[3])
		s.add_theme_font_size_override("font_size", 24)
		Ink.link(s, true, true)
		s.pressed.connect(step_back)
		ui.screen.add_child(s)
		hits["btn:Step back"] = s
	ui.who = 1
	var camp := String(Run.node(Run.r.at).get("type", "")) == "waypoint"
	if camp:      # the camp's market: a way back to its other tents, besides leaving the camp altogether
		_link("Back to the camp", J.back, func(): ui.show_waypoint(), "The forge, the infirmary and the rest of the camp.")
		_link("Leave the camp", J.camp, func(): MerchantTable.done(); ui._done_node(""), "")
	else:
		_link("Leave", J.back, func(): MerchantTable.done(); ui._done_node(""), "Go on along the road.")

func _link(tx: String, r: Array, cb: Callable, tip: String) -> void:
	var b := ui._btn(tx, Vector2(r[0], r[1]), Vector2(r[2], r[3]), cb, front if man != null else null, tip)      # the ways on are taken from before him
	b.add_theme_font_size_override("font_size", 26)
	Ink.link(b, true, true)
	hits["btn:" + tx] = b

# ------------------------------------------------------------------ slips and words
## A slip of paper lying at a point of the stage; what is written on it hangs on the returned node and is turned with it.
func _slip(kind: String, i: int, at: Vector2, turn: float) -> Node2D:
	var S := own.sheet("things")
	var d: Dictionary = S.map["%s_%d" % [kind, i]]
	var n := Node2D.new()
	n.position = at
	n.rotation_degrees = turn
	words.add_child(n)
	var c: Vector2 = _v(d.at) if d.has("at") else Vector2.ZERO
	for k in 2:
		var s := TablePiece._sprite(S.sh if k == 0 else S.tex, d.s if k == 0 else d.r)
		s.position = Vector2(d.so[0], d.so[1]) if k == 0 else Vector2(d.o[0], d.o[1])
		s.scale = Vector2(d.sw[0] / d.s[2], d.sw[1] / d.s[3]) if k == 0 else Vector2(d.w[0] / d.r[2], d.w[1] / d.r[3])
		if k == 0:
			var m := ShaderMaterial.new()
			m.shader = TablePiece.SHADOW
			s.material = m
		else:
			s.material = lit
			s.modulate = PAPER
		n.add_child(s)
	n.set_meta("from", c)
	return n

## A long name in two lines of about the same length.
static func _two(tx: String) -> Array:
	var w := tx.split(" ")
	var best := [tx, ""]
	for i in range(1, w.size()):
		var a := " ".join(w.slice(0, i))
		var b := " ".join(w.slice(i))
		if maxi(a.length(), b.length()) < maxi(String(best[0]).length(), String(best[1]).length()):
			best = [a, b]
	return best

static func _fit(tx: String, w: float, fs: int) -> int:
	while fs > 13 and UiStyle.font_sc.get_string_size(tx, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > w:
		fs -= 1
	return fs

func _say(on_: Node, tx: String, r: Rect2, fs: int, f: FontFile, col: Color, al := HORIZONTAL_ALIGNMENT_CENTER) -> Label:
	var l := UiStyle.label(tx, fs, f, col)
	l.position = r.position
	l.size = r.size
	l.horizontal_alignment = al
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	l.set_meta("no_flair", true)
	on_.add_child(l)
	l.size = r.size
	return l

## A coin and a sum, centred on `mid` of a slip; what your purse cannot cover is red and struck through.
func _price(on_: Node, n: int, mid: Vector2, fs: int, ware := true) -> Label:
	var dear := ware and int(Run.r.gold) < n
	var tw := UiStyle.font_sc.get_string_size(str(n), HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var d := fs * 1.12
	var x := roundf(mid.x - (tw + d + 4.0) / 2.0) - fmod(d + 4.0, 1.0)      # the figure itself on a whole pixel
	var ic := UiStyle.icon_rect("gold", Vector2(x, mid.y - d / 2.0), d)
	ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	on_.add_child(ic)
	var l := _say(on_, str(n), Rect2(x + d + 4.0, mid.y - fs * 0.75, tw + 6.0, fs * 1.4), fs, UiStyle.font_sc, RED if dear else INK, HORIZONTAL_ALIGNMENT_LEFT)
	if dear:
		var s := Line2D.new()
		s.width = 1.6
		s.default_color = Color(RED, 0.85)
		s.points = PackedVector2Array([Vector2(x + d, mid.y + 3.0), Vector2(x + d + tw * 0.5 + 4.0, mid.y + 0.5), Vector2(x + d + tw + 8.0, mid.y - 2.0)])
		on_.add_child(s)
	if ware:
		UiFeel.price(l)
	return l

# ================================================================== the things themselves
func _settle(want: Dictionary) -> void:
	for k in pieces.keys():
		if not want.has(k) or want[k][1] != pieces[k].id:
			var p: TablePiece = pieces[k]
			pieces.erase(k)
			p.queue_free()              # a thing bought is already in the hand (_ghost_of); a heap changes at once
	for k in want:
		if pieces.has(k):
			continue
		var a: Array = want[k]
		if not (own.sheet(a[0]).map as Dictionary).has(a[1]):
			push_warning("merchant table: no picture of %s" % a[1])
			continue
		var p := TablePiece.new()
		(near if k == "purse" or String(k).begins_with("flask") else things).add_child(p)
		p.setup(own, a[0], a[1], a[2], shadows)
		p.pic.material = lit
		p.baked = false
		pieces[k] = p

## The copy of a thing that goes from the table into your bag is the thing itself, not its icon.
func _ghost_of(what: Dictionary) -> Node2D:
	var id := String(what.get("icon", ""))
	for pl in ["find", "supply", "flask"]:
		if id != "" and own != null and (own.sheet(pl).map as Dictionary).has(id):
			var d: Dictionary = own.sheet(pl).map[id]
			var s := TablePiece._sprite(own.sheet(pl).tex, d.r)
			s.scale = Vector2(d.w[0] / d.r[2], d.w[1] / d.r[3])
			s.position = -Vector2(d.w[0], d.w[1]) / 2.0
			return s
	return null
