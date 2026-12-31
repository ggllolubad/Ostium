class_name ShrineView
extends Control
## Leaning in over the stone table in the church (Cole, 2026-12-24). Three steps in, and a step back at each: the whole top (1), one world's place near (2), a thing
## taken up and turned in the hand (3). The camera moves as at the shop tables (table_view.gd): about a second down to the table, by pictures drawn from the church's own
## scene; from there on the top is a plane, and the eye glides over it (scripts/shrine.gd, `plane`).
## It only looks: nothing is chosen or changed here, so in co-op each player may look for themselves.
## "Interface effects: Subtle" or reduced motion: no camera, short fades.

const IN_S := 1.0
const OUT_S := 0.6
const NEAR_S := 0.5
const LIFT_S := 0.32
const FADE_S := 0.15
const CREAM := Color("f3e8cb")
const GOLD := Color("f0c672")
const DUST := Color("b9ab8e")
const TAG_RED := Color("6e1f16")
const TAG_INK := Color("2b1d12")
const DOOR_WALL := 14.0        # how far off the doors' wall stands
const AT := Vector2(800, 392)  # where a thing is held

signal gone

var ui: Node                   # RunUI
var kit: TableSet
var level := 0
var world := ""
var held := ""                 # the ruler whose thing is in the hand
var u := 0.0                   # the way from the church (0) to the table (1)
var going := 0
var mover: TableMove
var live_door: MeshInstance2D  # the living views behind the doorways, as they were left
var fills: Array = []          # the shade on doors not yet open: [mesh, its material]
var far: Shrine
var mid: Shrine
var over: Shrine
var near: Shrine
var words: Control
var hits: Control
var dim: ColorRect
var hand: TextureRect          # the thing held
var shade: TextureRect
var spot: TextureRect          # light on what is pointed at
var side := 0.0                # which way it is turned, in pictures
var spin := 0.0
var _tw: Tween
var _ui_bits: Array = []       # what is written on the church's screen: away while we lean over the table
var _turn := {}
var _drag := false
var _from := Rect2()
var _cam: TableSet.Cam
var _closing := false

static func still_eye() -> bool:
	return TableView.still_eye()

## The set of pictures for the way there, asked for when the church is entered.
static func open_kit() -> TableSet:
	var k := TableSet.new()
	k._open("church")
	for v in ["church", "mid", "top"]:
		Shrine.ask(v)
	return k

## Lets them go: what was asked for and never shown would stay with the loader.
static func close_kit(k: TableSet) -> void:
	for p in k._want + ["church", "mid", "top"].map(func(v): return Shrine.bits_path(v)) + [Shrine.ground_path("top")]:
		if ResourceLoader.load_threaded_get_status(p) == ResourceLoader.THREAD_LOAD_LOADED:
			ResourceLoader.load_threaded_get(p)

func setup(u_: Node, k: TableSet) -> ShrineView:
	ui = u_
	kit = k
	return self

func _ready() -> void:
	size = Vector2(1600, 1000)
	theme = UiStyle.note_theme()
	mouse_filter = Control.MOUSE_FILTER_STOP
	set_meta("no_flair", true)
	live_door = MeshInstance2D.new()
	add_child(live_door)
	mover = TableMove.new().setup(kit)
	mover._m.shader = preload("res://shaders/shrine_move.gdshader")
	mover.visible = false
	add_child(mover)
	var n := Node2D.new()
	n.name = "Fills"
	add_child(n)
	far = Shrine.make("church")
	mid = Shrine.make("mid")
	over = Shrine.make("top")
	for s in [over, far, mid]:
		s.visible = false
	add_child(over)
	add_child(far)
	add_child(mid)
	spot = TextureRect.new()
	var g := GradientTexture2D.new()
	g.gradient = Gradient.new()
	g.gradient.offsets = PackedFloat32Array([0.0, 0.45, 1.0])
	g.gradient.colors = PackedColorArray([Color(1.0, 0.78, 0.45, 0.34), Color(1.0, 0.7, 0.35, 0.13), Color(1.0, 0.6, 0.3, 0.0)])
	g.fill = GradientTexture2D.FILL_RADIAL
	g.fill_from = Vector2(0.5, 0.5)
	g.fill_to = Vector2(1.0, 0.5)
	g.width = 256
	g.height = 256
	spot.texture = g
	spot.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	var am := CanvasItemMaterial.new()
	am.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	spot.material = am
	spot.mouse_filter = Control.MOUSE_FILTER_IGNORE
	spot.visible = false
	add_child(spot)
	dim = ColorRect.new()
	dim.color = Color(0.02, 0.012, 0.012, 1.0)
	dim.size = size
	dim.modulate.a = 0.0
	dim.visible = false
	dim.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(dim)
	Stage.bleed(dim)
	words = Control.new()
	hits = Control.new()
	for c in [words, hits]:
		c.size = size
		c.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(c)
	shade = TextureRect.new()
	hand = TextureRect.new()
	for t in [shade, hand]:
		t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		t.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.visible = false
		add_child(t)
	var sg: GradientTexture2D = g.duplicate(true)
	sg.gradient.colors = PackedColorArray([Color(0, 0, 0, 0.62), Color(0, 0, 0, 0.30), Color(0, 0, 0, 0.0)])
	shade.texture = sg
	level = 1
	_go_in()

func _exit_tree() -> void:
	_church_words(true, true)

# ================================================================== the way in and out
func _go_in() -> void:
	Sfx.play("ui.open")
	if still_eye():
		u = 1.0
		_church_words(false, true)
		_arrive()
		if DisplayServer.get_name() != "headless":
			modulate.a = 0.0
			create_tween().tween_property(self, "modulate:a", 1.0, FADE_S)
		return
	_church_words(false)
	visible = false      # the church as it stands at this moment, its words gone, is the first picture of the way
	await get_tree().create_timer(0.11).timeout
	await RenderingServer.frame_post_draw
	if not is_inside_tree() or _closing:
		return
	_take_church()
	visible = true
	going = 1
	_at(0.0)

func _take_church() -> void:
	var img := get_viewport().get_texture().get_image()
	if img == null or img.is_empty():
		return
	mover.live = ImageTexture.create_from_image(img)
	mover._i = -1
	mover.live_rect = Stage.window_in(self)
	var w := mover.live_rect
	var band := Rect2(400, 290, 800, 440)      # the doors
	var m := ShaderMaterial.new()
	m.shader = Shrine.LAY
	live_door.material = m
	live_door.texture = mover.live
	live_door.mesh = Shrine._mesh([[band, Rect2((band.position - w.position) / w.size, band.size / w.size), 1.0]], 12)
	var n := get_node("Fills")
	for c in n.get_children():
		c.queue_free()
	fills = []
	var spots: Dictionary = Data._load_json(ui.CHURCH_T + "room.json").get("spots", {})
	for wk in Data.STORY.order:
		if Run.door_open(wk) or not spots.has("door_" + wk):
			continue
		var f := MeshInstance2D.new()
		var fm := ShaderMaterial.new()
		fm.shader = Shrine.LAY
		f.material = fm
		f.modulate = Color(0.02, 0.018, 0.035, 0.94)
		f.texture = load(ui.CHURCH_T + "fill/door_%s.png" % wk)
		var sp: Dictionary = spots["door_" + wk]
		f.mesh = Shrine._mesh([[Rect2(sp.at[0], sp.at[1], sp.size[0], sp.size[1]), Rect2(0, 0, 1, 1), 1.0]], 4)
		n.add_child(f)
		fills.append([f, fm])

## What is written on the church's own screen goes, and comes back.
func _church_words(on: bool, now := false) -> void:
	if ui == null or not is_instance_valid(ui) or ui.screen == null or not is_instance_valid(ui.screen):
		return
	for c in ui.screen.get_children():
		if c is CanvasItem and c.has_meta("over_church"):
			var i := c as CanvasItem
			if now or still_eye():
				i.modulate.a = 1.0 if on else 0.0
			else:
				i.create_tween().tween_property(i, "modulate:a", 1.0 if on else 0.0, 0.25 if on else 0.09)

## The church was drawn anew under us (another door was picked in co-op).
func church_changed() -> void:
	_church_words(false, true)
	for s in [far, mid, over, near]:
		if s != null and is_instance_valid(s):
			s.dress()
	if level > 0 and going == 0:
		_write()

func _arrive() -> void:
	going = 0
	_at(1.0)
	live_door.visible = false
	_show_level()

func _at(v: float) -> void:
	u = v
	var way := u < 1.0
	mover.visible = way
	live_door.visible = way
	get_node("Fills").visible = way
	over.visible = true
	far.visible = way
	mid.visible = way
	if not way:
		over.warp(Basis.IDENTITY)
		over.fade(1.0, 1.0)
		return
	var c := kit.between(u)
	var x := clampf(u * kit.steps, 0.0, 1.0)      # out of the church's own picture into the first drawn one
	var e := TableSet.ease_in(u)
	mover.show_at(u)
	mover._m.set_shader_parameter("dusk_a", 1.0 if u * kit.steps < 1.0 else 1.0 - 0.18 * (1.0 - e))
	mover._m.set_shader_parameter("dusk_b", 1.0 - 0.18 * (1.0 - e))
	var h := Shrine.top_plane(c)
	var a := smoothstep(0.22, 0.42, u)
	var b := smoothstep(0.58, 0.80, u)
	far.warp(h * Shrine.top_plane(kit.room).inverse())
	far.fade(smoothstep(0.0, 1.0, x) if a < 1.0 else 0.0)
	mid.warp(h * Shrine.top_plane(kit.mid).inverse())
	mid.fade(a if b < 1.0 else 0.0)
	over.warp(h * Shrine.top_plane(kit.table).inverse())
	over.fade(b, smoothstep(0.94, 1.0, u))
	move_child(over, mid.get_index())
	var wall := func(k: TableSet.Cam): return Shrine.plane(k, Vector3(0, 0, DOOR_WALL), Vector3(1, 0, 0), Vector3(0, 1, 0))
	var wh: Basis = wall.call(c) * (wall.call(kit.room) as Basis).inverse()
	if live_door.material != null:
		(live_door.material as ShaderMaterial).set_shader_parameter("h", wh)
	for f in fills:
		f[1].set_shader_parameter("h", wh)
		f[1].set_shader_parameter("fade", smoothstep(0.0, 1.0, x) * 0.94)

func _process(dt: float) -> void:
	if going != 0:
		_at(clampf(u + going * minf(dt, 0.05) / (IN_S if going > 0 else OUT_S), 0.0, 1.0))
		if going > 0 and u >= 1.0:
			_arrive()
		elif going < 0 and u <= 0.0:
			_end()
	if level == 3 and hand.visible:
		if not _drag and absf(spin) > 0.02:
			side += spin * (1.0 - exp(-dt * 5.0)) / 5.0      # the same way whatever the frame's length
			spin *= exp(-dt * 5.0)
			_face()
		elif not _drag and spin != 0.0:
			spin = 0.0

## Back to the church at once or by the way; the table is let go.
func leave() -> void:
	if _closing:
		return
	_closing = true
	Sfx.play("ui.back")
	level = 0
	_clear()
	if _tw != null and _tw.is_valid():
		_tw.kill()
	if near != null and is_instance_valid(near):
		near.queue_free()
		near = null
	if still_eye() or mover.live == null:
		if DisplayServer.get_name() == "headless":
			_end()
			return
		_church_words(true, true)
		var tw := create_tween()
		tw.tween_property(self, "modulate:a", 0.0, FADE_S)
		tw.tween_callback(_end)
		return
	going = -1
	_at(minf(u, 0.999))

func _end() -> void:
	going = 0
	_church_words(true)
	gone.emit()
	queue_free()

# ================================================================== the steps
## One step back: from the hand to its place, from the place to the whole, from the whole to the church.
func back() -> void:
	if going != 0:
		return
	match level:
		3: put_back()
		2: go_over()
		1: leave()

func can_open(w: String) -> bool:
	return Shrine.state().get(w, {}).get("open", false)

## Near to one world's place.
func open_place(w: String) -> void:
	if not can_open(w) or going != 0 or level == 0:
		return
	if level == 3:
		put_back(true)
	Sfx.play("hub.hero.select", {"vol_db": -4.0})
	Shrine.ask("near_" + w)
	var old := near
	level = 2
	world = w
	_clear()
	near = Shrine.make("near_" + w)
	near.visible = false
	add_child(near)
	move_child(near, spot.get_index())
	_glide(Shrine.over_cam(w), 1.0, old)

## Back over the whole top.
func go_over() -> void:
	Sfx.play("ui.back", {"vol_db": -4.0})
	level = 1
	world = ""
	_clear()
	_glide(Shrine.over_cam(), 0.0, near)

## The eye glides over the top to another place. to_near: 1 onto `near`, 0 onto the whole; old: the near picture we come from.
func _glide(to: TableSet.Cam, to_near: float, old: Shrine) -> void:
	if _tw != null and _tw.is_valid():
		_tw.kill()
	var from: TableSet.Cam = _cam if _cam != null else Shrine.over_cam()
	var h_top := Shrine.over_plane(Shrine.over_cam()).inverse()
	var h_new := Shrine.over_plane(to).inverse()
	var h_old := Shrine.over_plane(Shrine.over_cam(String(old.J.world))).inverse() if old != null and is_instance_valid(old) else Basis.IDENTITY
	var both := to_near > 0.5 and old != null and is_instance_valid(old)
	var step := func(z: float) -> void:
		var e := smoothstep(0.0, 1.0, z)
		_cam = TableSet.Cam.mix(from, to, e)
		var h := Shrine.over_plane(_cam)
		over.warp(h * h_top)
		over.fade(1.0, 1.0)
		if old != null and is_instance_valid(old):
			old.warp(h * h_old)
			old.fade(1.0 - smoothstep(0.2, 0.7, z), 1.0 - smoothstep(0.2, 0.7, z), 170.0)
		if to_near > 0.5 and near != null and is_instance_valid(near):
			near.visible = true
			near.warp(h * h_new)
			var a := smoothstep(0.4, 0.95, z) if not both else smoothstep(0.2, 0.8, z)
			near.fade(a, a, 170.0 * (1.0 - smoothstep(0.8, 1.0, z)))
	var done := func() -> void:
		_cam = to
		if old != null and is_instance_valid(old):
			old.queue_free()
		if to_near > 0.5:
			near.visible = true
			near.warp(Basis.IDENTITY)
			near.fade(1.0, 1.0)
			over.visible = false
		else:
			near = null
			over.visible = true
			over.warp(Basis.IDENTITY)
			over.fade(1.0, 1.0)
		_show_level()
	over.visible = true
	if still_eye():
		done.call()
		var lay: Shrine = near if to_near > 0.5 else over
		if DisplayServer.get_name() != "headless":
			lay.modulate.a = 0.0
			lay.create_tween().tween_property(lay, "modulate:a", 1.0, FADE_S)
		return
	step.call(0.0)
	_tw = create_tween()
	_tw.tween_method(step, 0.0, 1.0, NEAR_S * (0.85 if to_near < 0.5 else 1.0))
	_tw.tween_callback(done)

## A thing is taken up: it comes to the middle and can be turned.
func take(r: String) -> void:
	if level != 2 or not Trophies.have(r) or not Trophies.rulers(world).has(r):
		return
	level = 3
	held = r
	Sfx.play("hub.hero.select")
	near.lifted = r
	near.dress()
	var i := Trophies.rulers(world).find(r)
	_from = _box(i)
	side = 0.0
	spin = 0.0
	var t := Shrine.pic(Shrine.DIR + "turn/%s.webp" % r)
	_turn = {"tex": t, "cell": (t.get_size() / Vector2(6, 4)) if t != null else Vector2(600, 500)}
	var at := AtlasTexture.new()
	at.atlas = t
	at.filter_clip = true
	hand.texture = at
	hand.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	_face()
	_clear()
	_show_level()
	dim.visible = true
	hand.visible = true
	shade.visible = true
	_lift(0.0)
	if _tw != null and _tw.is_valid():
		_tw.kill()
	if still_eye():
		_lift(1.0)
		return
	_tw = create_tween()
	_tw.tween_method(_lift, 0.0, 1.0, LIFT_S).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)

func put_back(now := false) -> void:
	if level != 3:
		return
	level = 2
	Sfx.play("ui.toggle")
	_clear()
	var done := func() -> void:
		held = ""
		if near != null and is_instance_valid(near):
			near.lifted = ""
			near.dress()
		for c in [dim, hand, shade]:
			c.visible = false
		if level == 2 and going == 0:
			_show_level()
	if _tw != null and _tw.is_valid():
		_tw.kill()
	if now or still_eye():
		done.call()
		return
	var s0 := side
	var s1: float = roundf(side / 24.0) * 24.0
	_tw = create_tween()
	_tw.tween_method(func(k: float):
		side = lerpf(s0, s1, 1.0 - k)
		_face()
		_lift(k), 1.0, 0.0, LIFT_S * 0.8).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN_OUT)
	_tw.tween_callback(done)

## How large it is in the hand: the whole of its turning circle fits.
func _held_size() -> Vector2:
	var c: Vector2 = _turn.cell
	return c * minf(620.0 / c.x, 520.0 / c.y)

func _lift(k: float) -> void:
	var full := _held_size()
	var s := lerpf(clampf(_from.size.x / full.x * 1.15, 0.2, 1.0), 1.0, k)
	hand.size = full * s
	hand.position = _from.get_center().lerp(AT, k) - hand.size / 2.0 + Vector2(0, -26.0 * sin(k * PI))
	dim.modulate.a = 0.60 * k
	shade.size = Vector2(full.x * 0.86, 150.0) * s
	shade.position = Vector2(hand.position.x + hand.size.x / 2.0, hand.position.y + hand.size.y) - Vector2(shade.size.x / 2.0, shade.size.y * 0.62)
	shade.modulate.a = k

func _face() -> void:
	var a := hand.texture as AtlasTexture
	if a == null:
		return
	var c: Vector2 = _turn.cell
	var k := posmod(int(roundf(side)), 24)
	a.region = Rect2(Vector2(k % 6, int(k / 6.0)) * c, c)

func turn(by: float) -> void:
	if level != 3:
		return
	spin = 0.0
	side = roundf(side + by)
	Sfx.play("ui.hover", {"vol_db": -8.0})
	_face()

# ================================================================== what is written, what can be pressed
func _clear() -> void:
	spot.visible = false
	over.show_ring("")
	for p in [words, hits]:
		for c in p.get_children():
			if c is BaseButton:
				c.visible = false
				c.queue_free()
			else:
				c.free()

func _show_level() -> void:
	_write()
	if still_eye():
		return
	for p in [words, hits]:
		p.modulate.a = 0.0
		p.create_tween().tween_property(p, "modulate:a", 1.0, 0.18)

func _write() -> void:
	_clear()
	match level:
		1: _write_top()
		2: _write_near()
		3: _write_hand()

func _say(t: String, at: Vector2, fs: int, font: FontFile, col: Color, w := 400.0, al := HORIZONTAL_ALIGNMENT_CENTER, edge := true) -> Label:
	var l := UiStyle.label(t, fs, font, col)
	l.horizontal_alignment = al
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.set_meta("no_flair", true)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if edge:
		l.add_theme_color_override("font_outline_color", Color("140d08"))
		l.add_theme_constant_override("outline_size", 6)
		l.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.55))
		l.add_theme_constant_override("shadow_offset_y", 2)
		l.add_theme_constant_override("shadow_outline_size", 6)
	words.add_child(l)
	l.size = Vector2(w, fs * 1.5)
	l.position = at - Vector2(w * {HORIZONTAL_ALIGNMENT_LEFT: 0.0, HORIZONTAL_ALIGNMENT_CENTER: 0.5, HORIZONTAL_ALIGNMENT_RIGHT: 1.0}[al], l.size.y / 2.0)
	return l

static func _wide(t: String, font: FontFile, fs: int) -> float:
	return font.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x

## A place that can be pressed, of any shape.
class Place extends Button:
	var shape := PackedVector2Array()
	func _has_point(p: Vector2) -> bool:
		return Geometry2D.is_point_in_polygon(p, shape)

func _place(poly: PackedVector2Array, tip: String, cb: Callable) -> Place:
	var b := Place.new()
	b.flat = true
	b.focus_mode = Control.FOCUS_NONE
	b.set_meta("no_flair", true)
	b.set_meta("ink", "link")
	for st in ["normal", "hover", "pressed", "disabled", "focus"]:
		b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
	var r := Rect2(poly[0], Vector2.ZERO)
	for p in poly:
		r = r.expand(p)
	b.position = r.position
	b.size = r.size
	for p in poly:
		b.shape.append(p - r.position)
	b.tooltip_text = tip
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND if cb.is_valid() else Control.CURSOR_ARROW
	if cb.is_valid():
		b.pressed.connect(cb)
	hits.add_child(b)
	return b

func _link(t: String, r: Rect2, cb: Callable, handed := true) -> Button:
	var b := Button.new()
	b.text = t
	b.add_theme_font_size_override("font_size", 24)
	b.focus_mode = Control.FOCUS_NONE
	b.set_meta("no_flair", true)
	Ink.link(b, handed, true)
	b.position = r.position
	b.size = r.size
	b.pressed.connect(cb)
	hits.add_child(b)
	return b

static func short(w: String) -> String:
	return String(Data.WORLDS[w].name).replace("The ", "")

func _write_top() -> void:
	var st := Shrine.state()
	var n := Trophies.count()
	_say("%d of %d brought back" % [n, Trophies.total()], Vector2(40, 42), 26, UiStyle.font_sc, CREAM, 500, HORIZONTAL_ALIGNMENT_LEFT)
	var top := Shrine.over_plane(Shrine.over_cam())
	for w in Shrine.numbers().tiles:
		var q := Shrine.corners(top, w)
		if w == "sealed":
			_place(q, "The sealed door.", Callable())
			continue
		var s: Dictionary = st[w]
		var nm: Array = Shrine.tile(w).name
		var wd := q[1].distance_to(q[0]) - 10.0
		if s.open:
			var t := short(w)
			var fs := 18
			var lines := [t]
			var up: bool = float(Shrine.tile(w).q[1]) > 0.5
			if up:
				fs = 16
			while fs > 15 and _wide(t, UiStyle.font_sc, fs) > wd:
				fs -= 1
			if _wide(t, UiStyle.font_sc, fs) > wd - 6.0:
				lines = t.split(" ", false, 1)
				fs = 15
			for k in lines.size():
				var l := LaidInk.paint(_say(lines[k], Vector2(nm[0], nm[1] + (k - (lines.size() - 1) * 0.42) * fs * 0.92), fs, UiStyle.font_sc, GOLD if s.all else CREAM, wd + 40))
				l.name = "Name_%s_%d" % [w, k]
		else:
			_say("sealed", Vector2(nm[0], nm[1]), 17, UiStyle.font_it, Color("a89c84"), wd + 20)
		var ws: String = w
		var tip := ""
		if s.open:
			tip = "%s\n%d of 3 brought back" % [Data.WORLDS[w].name, s.have.count(true)]
		else:
			tip = "Sealed. Clear %s to open it." % Data.WORLDS[Run.prev_on_road(w)].name if Demo.world_in_demo(w) else Demo.LOCKED_NOTE
		var b := _place(q, tip, open_place.bind(ws) if s.open else Callable())
		b.name = "Place_" + w
		b.mouse_entered.connect(func():
			Shrine.ask("near_" + ws) if s.open else null
			over.show_ring(ws if s.open else ""))
		b.mouse_exited.connect(func(): if over.ring_of == ws: over.show_ring(""))
	_link("Step back", Rect2(676, 938, 248, 44), back)

func _box(i: int) -> Rect2:
	var b: Array = near.J.boxes[i]
	return Rect2(b[0], b[1], b[2], b[3])

func _tag(i: int) -> Rect2:
	var b: Array = near.J.tags[i]
	return Rect2(b[0], b[1], b[2], b[3])

func _write_near() -> void:
	var rs := Trophies.rulers(world)
	var h := Shrine.over_plane(Shrine.over_cam(world))
	var win := Rect2(-Stage.off, Stage.vs)
	for o in Shrine.numbers().rulers:      # what is seen of the places beside it: a press goes there
		if o == world or not can_open(o):
			continue
		var q := Geometry2D.intersect_polygons(Shrine.corners(h, o, true), PackedVector2Array([win.position + Vector2(4, 4), Vector2(win.end.x - 4, win.position.y + 4), win.end - Vector2(4, 4), Vector2(win.position.x + 4, win.end.y - 4)]))
		if q.is_empty() or Geometry2D.is_point_in_polygon(Vector2.INF, q[0]):
			continue
		var r := Rect2(q[0][0], Vector2.ZERO)
		for p in q[0]:
			r = r.expand(p)
		if r.size.x > 60.0 and r.size.y > 60.0:
			_place(q[0], String(Data.WORLDS[o].name), open_place.bind(o)).name = "Beside_" + o
	for i in rs.size():
		var r: String = rs[i]
		if Trophies.have(r):
			_tag_words(r, _tag(i))
			var b := _box(i).grow(8)
			var a := b.merge(_tag(i))
			var hit := _place(PackedVector2Array([a.position, Vector2(a.end.x, a.position.y), a.end, Vector2(a.position.x, a.end.y)]), "", take.bind(r))
			hit.name = "Thing_" + r
			hit.mouse_entered.connect(func():
				spot.size = b.size * 1.9
				spot.position = b.get_center() - spot.size / 2.0
				spot.visible = true)
			hit.mouse_exited.connect(func(): spot.visible = false)
		else:
			var m: Array = near.J.miss[i]
			LaidInk.paint(_say(Data.ENEMIES[r].name, Vector2(m[0], m[1] + 34), 21, UiStyle.font_sc, DUST, 320))
			LaidInk.paint(_say("not yet slain", Vector2(m[0], m[1] + 58), 18, UiStyle.font_it, DUST, 320))
	_say(Data.WORLDS[world].name, Vector2(40, 950), 30, UiStyle.font_bl, CREAM, 600, HORIZONTAL_ALIGNMENT_LEFT)
	_link("Step back", Rect2(1392, 930, 180, 44), back)

## What stands on a paper tag: whose it was, who brought it back, when.
func _tag_words(r: String, at: Rect2, a := 1.0) -> void:
	var t := Trophies.tag(r)
	var c := at.position.x + at.size.x * 0.53
	var w := at.size.x - 42.0
	var y := at.position.y
	var rows := [[Data.ENEMIES[r].name, 26, 22, UiStyle.font_sc, TAG_RED], [t.by if t.by != "" else "brought back", 53, 17, UiStyle.font_it, TAG_INK], [t.on, 75, 17, UiStyle.font_it, Color("4a3422")]]
	for q in rows:
		var fs: int = q[2]
		while fs > 12 and _wide(q[0], q[3], fs) > w:
			fs -= 1
		_say(q[0], Vector2(c, y + q[1]), fs, q[3], q[4], w + 30, HORIZONTAL_ALIGNMENT_CENTER, false).modulate.a = a

func _write_hand() -> void:
	var t := Trophies.tag(held)
	var rs := Trophies.rulers(world)
	for i in rs.size():      # the tags on the cloth stay what they are, in the dark behind it
		if Trophies.have(rs[i]):
			_tag_words(rs[i], _tag(i), 0.42)
	_say(Data.ENEMIES[held].name, Vector2(806, 842), 34, UiStyle.font_sc, GOLD, 900)
	_say(("Brought back by %s" % _and(t.by)) if t.by != "" else "Brought back", Vector2(806, 880), 22, UiStyle.font_it, CREAM, 1200)
	_say(t.on, Vector2(806, 908), 22, UiStyle.font_it, CREAM, 900)
	_say("turn it", Vector2(800, 672), 22, UiStyle.font_it, CREAM, 200)
	for d in [-1, 1]:
		var b := _link("‹" if d < 0 else "›", Rect2(712 if d < 0 else 838, 648, 50, 46), turn.bind(float(d)), false)
		b.add_theme_font_size_override("font_size", 34)
		b.alignment = HORIZONTAL_ALIGNMENT_CENTER
		b.name = "Turn_%s" % ("left" if d < 0 else "right")
	_link("Put it back", Rect2(682, 942, 248, 44), back)

static func _and(names: String) -> String:
	var i := names.rfind(", ")
	return names if i < 0 else names.substr(0, i) + " and " + names.substr(i + 2)

# ================================================================== the hand on it
func _input(ev: InputEvent) -> void:
	if not is_visible_in_tree() or SettingsPanel.capturing:
		return
	if going != 0 or _closing:      # any press ends the way at once
		if (ev is InputEventMouseButton or ev is InputEventKey) and ev.is_pressed() and not ev.is_echo():
			get_viewport().set_input_as_handled()
			if going > 0:
				_arrive()
			elif going < 0:
				_end()
		return
	if ev is InputEventKey and ev.pressed:
		var k := (ev as InputEventKey).keycode
		if k == KEY_ESCAPE and not ev.echo:
			get_viewport().set_input_as_handled()
			back()
		elif level == 3 and k in [KEY_LEFT, KEY_RIGHT, KEY_A, KEY_D]:
			get_viewport().set_input_as_handled()
			turn(-1.0 if k in [KEY_LEFT, KEY_A] else 1.0)

func _gui_input(ev: InputEvent) -> void:
	if level != 3:
		if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_RIGHT:
			back()
		return
	if ev is InputEventMouseButton:
		match ev.button_index:
			MOUSE_BUTTON_LEFT:
				if ev.pressed and not hand.get_rect().grow(30).has_point(ev.position):
					back()      # a press beside it puts it back
					return
				_drag = ev.pressed
				if ev.pressed:
					spin = 0.0
			MOUSE_BUTTON_RIGHT:
				if ev.pressed:
					back()
			MOUSE_BUTTON_WHEEL_UP, MOUSE_BUTTON_WHEEL_DOWN:
				if ev.pressed:
					turn(-1.0 if ev.button_index == MOUSE_BUTTON_WHEEL_UP else 1.0)
	elif ev is InputEventMouseMotion and _drag:
		var by: float = ev.relative.x / 26.0      # a hand's width is a quarter turn
		side += by
		spin = clampf(by * 24.0, -14.0, 14.0)
		_face()
