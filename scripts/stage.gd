extends Node
## The game is laid out on a 1600x1000 stage (16:10). The window keeps that stage whole and centred at any shape
## (stretch aspect "expand"); the strips left over on a wider or taller screen are filled with a soft, darkened mirror
## of the stage's own edge instead of black bars.
const SIZE := Vector2(1600, 1000)
const FILL := preload("res://shaders/stage_fill.gdshader")

var _layer: CanvasLayer
var _mat: ShaderMaterial
var _rect: ColorRect

func _ready() -> void:
	var root := get_tree().root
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
	if n == _layer or n == _rect:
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
	c.set_anchors_preset(Control.PRESET_TOP_LEFT)
	c.position = Vector2.ZERO
	c.size = SIZE

func _fit() -> void:
	var root := get_tree().root
	var vs := root.get_visible_rect().size
	var off := ((vs - SIZE) * 0.5).floor().max(Vector2.ZERO)
	root.canvas_transform = Transform2D(0.0, off)
	_rect.position = Vector2.ZERO
	_rect.size = vs
	_mat.set_shader_parameter("vs", vs)
	_mat.set_shader_parameter("off", off)
	_mat.set_shader_parameter("stage", SIZE)
	_rect.visible = off.x > 0.0 or off.y > 0.0
	for c in root.get_children():
		if c is Control:
			_pin(c)
