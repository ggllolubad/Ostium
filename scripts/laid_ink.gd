class_name LaidInk
extends Node2D
## Words that lie on the things they are written on (Cole, 2026-12-30: "anytime there is text, I need it to be physicalized in the world ... physically laid on that piece of paper or on that
## book, following the dimensions and curves").
## A screen writes its words flat, in stage px, as before. They are not drawn there: a second eye that sees only them takes them down on a clear sheet, and this node lays that sheet over the
## picture, through nets where a leaf bends or a slip lies askew (assets/art/hub/tables/<shop>/laid.json, made from the drawn solids by art/abbey_mock/ink3/table_laid.py), its ink in the
## ground's own light and grain (shaders/laid_ink.gdshader). The pointer is led back through the same nets, so what is pressed is what is seen.
##     var ink := LaidInk.new().setup(self, [words, hits])      the layers must be Controls the size of the stage; add the node above the picture
##     ink.nets = kit_nets                                      the nets that hold now
##     ink.seen(p) / ink.flat(p)                                from the flat sheet to the picture and back
const BIT := 1 << 18          # the drawing layer that only the second eye sees; a second sheet over the first takes another (`bit`)
const SHEET := Rect2(-160, -100, 1920, 1200)
const HOLES := 28             # as many as shaders/laid_ink.gdshader takes

var host: Control
var layers: Array = []
var bit := BIT
var anew := false             # the things it is written on were laid down on the same page: look at the ground once more
var deaf := false             # something lies over it: the pointer is not led through it
var eye: SubViewport = null
var base: MeshInstance2D
var over: MeshInstance2D
var nets: Array = []:          # of {flat: [x, y, w, h], n: [across, down], p: [x, y, ...]}
	set(v):
		nets = v
		if is_inside_tree():
			_weave()
var fine := 1.15               # how much finer than the window the clear sheet is; more where small words are seen at a slant
var grain := 1.0                # how much light letters break on rough ground (0: not at all)
var _px := 0.0
static var passing := false          # the pointer's event is being handed on: not a new one
static var _all: Array = []

static func off() -> bool:
	return DisplayServer.get_name() == "headless"

func setup(h: Control, what: Array, b := BIT) -> LaidInk:
	bit = b
	host = h
	layers = what
	name = "LaidInk"
	return self

func _enter_tree() -> void:
	_all.append(self)

func _exit_tree() -> void:
	_all.erase(self)

## Where a control that is written on some sheet is seen (the keys' marks, the pointer laid on it): r is its place as it was laid out.
static func place(c: Control, r: Rect2) -> Rect2:
	for k in _all:
		if k.nets.is_empty() or not is_instance_valid(k.host) or not k.host.is_ancestor_of(c) or not k.layers.any(func(l): return l.is_ancestor_of(c)):
			continue
		var g: Transform2D = k.host.get_global_transform()
		var b := g.affine_inverse() * r
		var a: Vector2 = k.seen(b.position)
		var e: Vector2 = k.seen(b.end - Vector2(0.5, 0.5))
		var m: Vector2 = k.seen(b.get_center())
		var sz := (e - a).abs()
		return g * Rect2(m - sz / 2.0, sz)
	return r

func _ready() -> void:
	if bit != BIT or anew:        # it lies over things drawn since the ground was last looked at
		var again := BackBufferCopy.new()
		again.copy_mode = BackBufferCopy.COPY_MODE_VIEWPORT
		add_child(again)
	base = _sheet_mesh(false)
	over = _sheet_mesh(true)
	if off():
		set_process(false)
		_weave()
		return
	var root := get_viewport()
	root.canvas_cull_mask &= ~bit
	eye = SubViewport.new()
	eye.transparent_bg = true
	eye.disable_3d = true
	eye.gui_disable_input = true
	eye.handle_input_locally = false
	eye.world_2d = root.find_world_2d()
	eye.canvas_cull_mask = bit
	eye.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	eye.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	add_child(eye)
	for l in layers:
		_mark(l)
	var up: Node = (layers[0] as Node).get_parent()
	while up is CanvasItem:          # an item is seen by an eye only if all it hangs on is
		(up as CanvasItem).visibility_layer |= bit
		up = up.get_parent()
	get_tree().node_added.connect(_added)
	_fit()
	base.texture = eye.get_texture()
	over.texture = eye.get_texture()
	_weave()

func _mark(n: Node) -> void:
	if n is CanvasItem:
		(n as CanvasItem).visibility_layer = bit
	for c in n.get_children():
		_mark(c)

func _added(n: Node) -> void:
	if n is CanvasItem:
		for l in layers:
			if is_instance_valid(l) and (l as Node).is_ancestor_of(n):
				(n as CanvasItem).visibility_layer = bit
				return

func _sheet_mesh(net: bool) -> MeshInstance2D:
	var m := MeshInstance2D.new()
	var s := ShaderMaterial.new()
	s.shader = preload("res://shaders/laid_ink.gdshader")
	s.set_shader_parameter("in_net", net)
	s.set_shader_parameter("grain", grain)
	m.material = s
	add_child(m)
	return m

## How many pixels of the window a stage pixel takes.
static func window_scale(c: CanvasItem) -> float:
	return (c.get_viewport().get_screen_transform() * c.get_global_transform_with_canvas()).get_scale().x

## The clear sheet is as fine as the window, a little finer where a leaf comes toward the eye.
func _fit() -> void:
	var k := window_scale(host)
	k = minf(clampf(k, 0.5, 3.0) * fine, 3.45)
	if absf(k - _px) > 0.001:
		_px = k
		eye.size = Vector2i((SHEET.size * k).round())
	eye.canvas_transform = Transform2D(0.0, Vector2(k, k), 0.0, -SHEET.position * k) * host.get_global_transform().affine_inverse()

func _process(_dt: float) -> void:
	_fit()

func _weave() -> void:
	if base == null:
		return
	var holes := PackedVector4Array()
	for q in nets:
		holes.append(Vector4(q.flat[0], q.flat[1], q.flat[2], q.flat[3]))
	while holes.size() < HOLES:
		holes.append(Vector4.ZERO)
	(base.material as ShaderMaterial).set_shader_parameter("holes", holes)
	(base.material as ShaderMaterial).set_shader_parameter("n_holes", mini(nets.size(), HOLES))
	if base.mesh == null:
		var b := {"flat": [SHEET.position.x, SHEET.position.y, SHEET.size.x, SHEET.size.y], "n": [1, 1], "p": [SHEET.position.x, SHEET.position.y, SHEET.end.x, SHEET.position.y, SHEET.position.x, SHEET.end.y, SHEET.end.x, SHEET.end.y]}
		base.mesh = _mesh([b])
	over.mesh = _mesh(nets) if not nets.is_empty() else null

static func _mesh(list: Array) -> ArrayMesh:
	var v := PackedVector2Array()
	var uv := PackedVector2Array()
	var ix := PackedInt32Array()
	for q in list:
		var nx := int(q.n[0])
		var ny := int(q.n[1])
		var o := v.size()
		for j in ny + 1:
			for i in nx + 1:
				var c := (j * (nx + 1) + i) * 2
				v.append(Vector2(q.p[c], q.p[c + 1]))
				uv.append((Vector2(q.flat[0] + q.flat[2] * i / nx, q.flat[1] + q.flat[3] * j / ny) - SHEET.position) / SHEET.size)
		for j in ny:
			for i in nx:
				var a := o + j * (nx + 1) + i
				ix.append_array([a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1])
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = v
	arr[Mesh.ARRAY_TEX_UV] = uv
	arr[Mesh.ARRAY_INDEX] = ix
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	return m

# ------------------------------------------------------------------ a word painted on cloth or stone
static var _paint: ShaderMaterial

## A single label that stands straight on a flat ground (the blanket, a hero's cloth, the floor): painted there, not hung in the air before it. `eye`: gives the camera (TableSet.Cam) that
## looks at that ground, so that the letters lean as everything drawn on it does; without one they stand upright.
static func paint(l: Label, eye := Callable(), ground := 0.0, edge := 0.6) -> Label:
	l.add_theme_color_override("font_outline_color", Color(0.055, 0.03, 0.02, edge))
	l.add_theme_constant_override("outline_size", 4)
	l.add_theme_constant_override("shadow_outline_size", 0)
	l.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0))
	if off():
		return l
	if _paint == null:
		_paint = ShaderMaterial.new()
		_paint.shader = load("res://shaders/painted.gdshader")
	l.material = _paint
	if eye.is_valid():
		var n := Lean.new()
		n.eye = eye
		n.ground = ground
		l.add_child(n)
	return l

## How a letter leans that is drawn on the level ground at the stage point c: how far its foot goes aside for each px it goes down.
static func slant(cam: TableSet.Cam, c: Vector2, ground: float) -> float:
	var w := cam.at(c, ground)
	var far := cam.see(w + Vector3(0, 0, 0.05)) - cam.see(w)
	return 0.0 if far.y > -0.5 else clampf(far.x / far.y, -0.17, 0.17)       # as far as it still reads well

static func leant(c: Control, k: float) -> void:
	var h := c.size / 2.0
	RenderingServer.canvas_item_set_transform(c.get_canvas_item(), c.get_transform() * Transform2D(Vector2.RIGHT, Vector2(k, 1.0), Vector2(-k * h.y, 0.0)))

class Lean:
	extends Node
	var eye: Callable
	var ground := 0.0
	func _process(_dt: float) -> void:
		var l := get_parent() as Label
		var cam: TableSet.Cam = eye.call()
		if cam == null or not l.is_visible_in_tree():
			return
		LaidInk.leant(l, LaidInk.slant(cam, l.get_global_transform() * (l.size / 2.0), ground))

# ------------------------------------------------------------------ to and fro
static func _through(q: Dictionary, p: Vector2) -> Vector2:
	var nx := int(q.n[0])
	var ny := int(q.n[1])
	var f := Vector2((p.x - q.flat[0]) / q.flat[2] * nx, (p.y - q.flat[1]) / q.flat[3] * ny)
	var i := clampi(int(floorf(f.x)), 0, nx - 1)
	var j := clampi(int(floorf(f.y)), 0, ny - 1)
	var t := f - Vector2(i, j)
	var at := func(a: int, b: int) -> Vector2:
		var c := (b * (nx + 1) + a) * 2
		return Vector2(q.p[c], q.p[c + 1])
	return (at.call(i, j) as Vector2).lerp(at.call(i + 1, j), t.x).lerp((at.call(i, j + 1) as Vector2).lerp(at.call(i + 1, j + 1), t.x), t.y)

static func _in(q: Dictionary, p: Vector2) -> bool:
	return p.x >= q.flat[0] and p.y >= q.flat[1] and p.x < q.flat[0] + q.flat[2] and p.y < q.flat[1] + q.flat[3]

## Where a point of the flat sheet is seen.
static func seen_through(list: Array, p: Vector2) -> Vector2:
	for q in list:
		if _in(q, p):
			return _through(q, p)
	return p

## Which point of the flat sheet is seen at p.
static func flat_through(list: Array, p: Vector2) -> Vector2:
	for q in list:
		var g := p
		for k in 9:
			g += (p - _through(q, g)) * 0.92
		if _in(q, g) and _through(q, g).distance_to(p) < 1.5:
			return g
	return p

func seen(p: Vector2) -> Vector2:
	return seen_through(nets, p)

func flat(p: Vector2) -> Vector2:
	return flat_through(nets, p)

## The pointer over a net is handed on as if it stood on the flat sheet: buttons, links and notes answer where they are seen.
func _input(ev: InputEvent) -> void:
	if passing or deaf or nets.is_empty() or not (ev is InputEventMouse) or not host.is_visible_in_tree():
		return
	var g := host.get_global_transform_with_canvas()
	var m := ev as InputEventMouse
	var p := g.affine_inverse() * m.position
	var f := flat(p)
	if f.distance_to(p) < 0.5:
		return
	var e: InputEventMouse = m.duplicate()
	e.position = g * f
	e.global_position = e.position
	get_viewport().set_input_as_handled()
	passing = true
	get_viewport().push_input(e, true)
	passing = false
