class_name Stage
extends Node
## The game is laid out on a 1600x1000 stage (16:10): the safe area every screen's content is placed on, kept whole
## and centred in a window of any shape (stretch aspect "expand"). The window round it belongs to the screens too
## (Cole, 2026-12-04: no bars, the same look on every screen): backgrounds, dims, the combat room and the painted
## scenes run out to the window's edges (Stage.bleed, and scenes painted wider than the stage; see art/grim/README).
## Wherever nothing at all has been drawn (a window wider than any art reaches), the window's clear colour is a key
## that the fill layer recognises and replaces with a soft, darkened mirror of the stage's own edge.
const SIZE := Vector2(1600, 1000)
const KEY := Color(1, 0, 1)   # laid under everything: never used by the art, so the fill can tell "nothing drawn here"
const FILL := preload("res://shaders/stage_fill.gdshader")
## bleed() edges
const LEFT := 1
const RIGHT := 2
const TOP := 4
const BOTTOM := 8
const ALL := 15
const SIDES := 3

## the window in stage px: the stage's top-left sits at -off from the window's, and the window is vs across
static var off := Vector2.ZERO
static var vs := SIZE

var _layer: CanvasLayer
var _mat: ShaderMaterial
var _rect: ColorRect
var _key_layer: CanvasLayer
var _key: ColorRect
static var _bleeds: Array = []

func _ready() -> void:
	# The window clears to black; the key is a rect under every layer, the size of the viewport. (2026-12-05: as the
	# clear colour it showed as a pink rim on Windows, where a fullscreen window runs a pixel past the viewport.)
	RenderingServer.set_default_clear_color(Color.BLACK)
	var root := get_tree().root
	_key_layer = CanvasLayer.new()
	_key_layer.layer = -128
	_key = ColorRect.new()
	_key.color = KEY
	_key.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_key_layer.add_child(_key)
	root.add_child.call_deferred(_key_layer)
	_layer = CanvasLayer.new()
	_layer.layer = 128
	_rect = ColorRect.new()
	_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_mat = ShaderMaterial.new()
	_mat.shader = FILL
	_rect.material = _mat
	_layer.add_child(_rect)
	get_tree().node_added.connect(_on_added)
	root.size_changed.connect(_fit)
	root.add_child.call_deferred(_layer)
	_fit.call_deferred()

## Overlay layers move with the stage; full-screen controls hung on the window or a layer keep the stage's size.
func _on_added(n: Node) -> void:
	if n == _layer or n == _rect or n == _key_layer or n == _key:
		return
	if n is CanvasLayer:
		(n as CanvasLayer).follow_viewport_enabled = true
	elif n is Control:
		var p := n.get_parent()
		if p == get_tree().root or (p is CanvasLayer and p != _layer):
			_pin.call_deferred(n)

func _pin(c: Control) -> void:
	if not is_instance_valid(c) or not c.is_inside_tree():
		return
	if c.has_meta("stage_bleed"):   # runs out to the window (bleed): pinning it would shrink it back to the stage
		_apply(c)
		return
	c.set_anchors_preset(Control.PRESET_TOP_LEFT)
	c.position = Vector2.ZERO
	c.size = SIZE

func _fit() -> void:
	var root := get_tree().root
	vs = root.get_visible_rect().size
	off = ((vs - SIZE) * 0.5).floor()
	root.canvas_transform = Transform2D(0.0, off)
	_rect.position = Vector2.ZERO
	_rect.size = vs
	_key.position = Vector2.ZERO
	_key.size = vs
	_mat.set_shader_parameter("vs", vs)
	_mat.set_shader_parameter("off", off)
	_mat.set_shader_parameter("stage", SIZE)
	for c in root.get_children():
		if c is Control:
			_pin(c)
	var keep: Array = []
	for w in _bleeds:
		var c: Control = w.get_ref()
		if c != null:
			keep.append(w)
			_apply(c)
	_bleeds = keep

## Runs a control out to the window's edges (all four by default, or the given LEFT | RIGHT | TOP | BOTTOM), from
## the rect it has when this is called; it follows the window when it changes shape. For backgrounds, dims, washes,
## vignettes: anything that covers the stage and should cover the whole window instead. Their content should not
## depend on their size (a colour, a gradient, a cover-fitted texture).
static func bleed(c: Control, edges := ALL) -> Control:
	c.set_meta("stage_bleed", [Rect2(c.position, c.size), edges])
	_bleeds.append(weakref(c))
	if c.is_inside_tree():
		_apply(c)
	else:
		c.tree_entered.connect(func(): _apply(c), CONNECT_ONE_SHOT)
	(func(): _apply(c)).call_deferred()
	return c

## Gives a control that bleeds another place on the stage.
static func rebase(c: Control, r: Rect2) -> void:
	c.position = r.position
	c.size = r.size
	if c.has_meta("stage_bleed"):
		c.set_meta("stage_bleed", [r, c.get_meta("stage_bleed")[1]])
		_apply(c)

## Sets a TextureRect to its texture's own size, centred on the stage: for art painted wider and taller than the
## stage (the church, the abbey's scenes), whose middle 1600x1000 is the stage and whose margins fill the window.
## `drawn`: the size in stage px the art was drawn for, when its picture is stored denser than that (4K).
## Do not give the control a size before this: outside the tree it then holds its picture's full size as its least.
static func centre(t: TextureRect, drawn := Vector2.ZERO) -> TextureRect:
	if t.texture != null:
		t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		t.stretch_mode = TextureRect.STRETCH_SCALE
		t.size = drawn if drawn != Vector2.ZERO else t.texture.get_size()
		t.position = ((SIZE - t.size) * 0.5).round()
	return t

## A scene's painted sides fall off into the dark, where the window is wider than the painting (else nothing is laid).
## `r`: the painting's place in `on`.
static func shore(on: Node, r: Rect2, dark := Color(0.022, 0.018, 0.02)) -> void:
	for left in [true, false]:
		var t := TextureRect.new()
		var g := GradientTexture2D.new()
		g.gradient = Gradient.new()
		g.gradient.offsets = PackedFloat32Array([0.0, 0.45, 1.0])
		g.gradient.colors = PackedColorArray([dark, Color(dark, 0.55), Color(dark, 0.0)])
		g.width = 128
		g.height = 4
		t.texture = g
		t.flip_h = not left
		t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		t.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.position = Vector2(r.position.x - 2.0 if left else r.end.x - 258.0, r.position.y)
		t.size = Vector2(260, r.size.y)
		on.add_child(t)
		var on_ := ColorRect.new()                  # and the same dark goes on to the window's edge: the fill behind is lighter than it, and made a seam
		on_.color = dark
		on_.mouse_filter = Control.MOUSE_FILTER_IGNORE
		on_.position = Vector2(-3000.0 if left else 259.0, -600.0)
		on_.size = Vector2(3001, r.size.y + 1200.0)
		t.add_child(on_)
		var see := func(): t.visible = vs.x > r.size.x + 4.0
		see.call()
		var root: Window = (Engine.get_main_loop() as SceneTree).root
		root.size_changed.connect(see, CONNECT_DEFERRED)
		t.tree_exiting.connect(func(): root.size_changed.disconnect(see))

## The window's rect in a canvas item's local coordinates (for drawing or placing things out to the edges).
static func window_in(ci: CanvasItem) -> Rect2:
	var inv := ci.get_global_transform().affine_inverse()
	var a: Vector2 = inv * (-off)
	var b: Vector2 = inv * (vs - off)
	return Rect2(a, b - a)

static func _apply(c: Control) -> void:
	if not is_instance_valid(c) or not c.is_inside_tree() or not c.has_meta("stage_bleed"):
		return
	var m: Array = c.get_meta("stage_bleed")
	var r: Rect2 = m[0]
	var e: int = m[1]
	var p := c.get_parent() as CanvasItem
	var w := window_in(p) if p != null else Rect2(-off, vs)
	var x0 := w.position.x if e & LEFT else r.position.x
	var y0 := w.position.y if e & TOP else r.position.y
	var x1 := w.end.x if e & RIGHT else r.end.x
	var y1 := w.end.y if e & BOTTOM else r.end.y
	c.position = Vector2(x0, y0)
	c.size = Vector2(x1 - x0, y1 - y0)
