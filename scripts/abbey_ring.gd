class_name AbbeyRing
extends Control
## The abbey yard as one round town (Cole, 2026-12-05: the abbey rebuild). Prototype: the baked 360-degree panorama of
## the yard (art/abbey_mock/pano.py -> assets/art/hub/ring/yard.png) shown through shaders/abbey_ring.gdshader, which
## turns it into a true perspective view at the current heading. The player turns by dragging, or with the arrow keys
## or A and D (the same on Windows and macOS); a turn coasts to a stop.
## Not wired into the game yet: tests/ring_shot.gd shows it.

const PANO := "res://assets/art/hub/ring/yard.png"
const META := "res://assets/art/hub/ring/yard.json"
const FL := 760.0          # stage px per radian
const KEY_SPEED := 1.6     # radians per second with a key held
const FRICTION := 5.0      # how fast a flung turn settles

var heading := 0.0
var _vel := 0.0
var _drag := false
var _rect: ColorRect
var _mat: ShaderMaterial

func _ready() -> void:
	set_anchors_preset(Control.PRESET_TOP_LEFT)
	position = Vector2.ZERO
	size = Stage.SIZE
	mouse_filter = Control.MOUSE_FILTER_STOP
	_rect = ColorRect.new()
	_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_mat = ShaderMaterial.new()
	_mat.shader = preload("res://shaders/abbey_ring.gdshader")
	var tex: Texture2D = load(PANO)
	_mat.set_shader_parameter("pano", tex)
	var meta: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(META))
	_mat.set_shader_parameter("pano_fl", float(meta.get("fl", FL)))
	_mat.set_shader_parameter("pano_hz", float(meta.get("hz", 720.0)))
	_mat.set_shader_parameter("pano_size", Vector2(tex.get_width(), tex.get_height()))
	_mat.set_shader_parameter("fl", FL)
	_rect.material = _mat
	add_child(_rect)
	_rect.position = Vector2.ZERO
	_rect.size = Stage.SIZE
	Stage.bleed(_rect)   # the view runs out to the window's edges on any screen shape
	_push()

func set_heading(h: float) -> void:
	heading = h
	_push()

func _push() -> void:
	_mat.set_shader_parameter("heading", heading)
	_mat.set_shader_parameter("rect_origin", _rect.position)
	_mat.set_shader_parameter("rect_size", _rect.size)

func _gui_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT:
		_drag = e.pressed
		if e.pressed:
			_vel = 0.0
		accept_event()
	elif e is InputEventMouseMotion and _drag:
		var d: float = -e.relative.x / FL   # the yard follows the cursor
		heading += d
		_vel = d / max(get_process_delta_time(), 1.0 / 240.0)
		accept_event()

func _process(dt: float) -> void:
	var k := 0.0
	if Input.is_key_pressed(KEY_LEFT) or Input.is_physical_key_pressed(KEY_A):
		k -= 1.0
	if Input.is_key_pressed(KEY_RIGHT) or Input.is_physical_key_pressed(KEY_D):
		k += 1.0
	if k != 0.0:
		_vel = lerp(_vel, k * KEY_SPEED, clamp(dt * 8.0, 0.0, 1.0))
	elif not _drag:
		_vel = lerp(_vel, 0.0, clamp(dt * FRICTION, 0.0, 1.0))
	if not _drag:
		heading += _vel * dt
	heading = wrapf(heading, -PI, PI)
	_push()
