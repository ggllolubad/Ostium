class_name CampSeat
extends Node2D
## One of the company sitting at the camp fire: their resting figure (art/party/rest, rigs "rest_<id>") breathing, now and then a gesture, lit from where the fire burns by the figure's own shading maps.
## Its place is where they touch the ground. `left`: they sit left of the fire and look right; on the other side the whole picture is mirrored.

const FIG := preload("res://shaders/camp_figure.gdshader")
const K := 1.10                        # stage px a rig px
const PAD := 26.0

var key := ""
var bone: BoneRig
var move: MotionPlayer
var view: SubViewport
var pic: Sprite2D
var rig_mat: ShaderMaterial
var fig_mat: ShaderMaterial
var left := true
var hero := {}
var top := 0.0                         # how high they reach over their place, stage px
var wide := Vector2.ZERO               # how far to the left and right of it
var _dpi := 1.0
var shade: Sprite2D                   # the shadow they throw (CampScene._cast)
var _was := -1.0
var _next := 0.0

## The rig of a hero of the run as they sit; the standing one while a sitting one is missing.
static func rig_of(h: Dictionary) -> String:
	var id := String(h.key)
	if String(h.get("subclass", "")) != "" and BoneRig.has_rig("%s__%s" % [id, h.subclass]):
		id = "%s__%s" % [id, h.subclass]
	return "rest_" + id if BoneRig.has_rig("rest_" + id) else id

## `fire`: where the fire is from their place, stage px. room: the place's own light, 0..1.
## lamp: it is a lantern that stands there: less of its light reaches them, and more of the room's.
func setup(h: Dictionary, on_left: bool, fire: Vector2, room: Color, lamp := false) -> CampSeat:
	_lamp = lamp
	hero = h
	left = on_left
	key = rig_of(h)
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	_dpi = clampf(get_viewport().get_screen_transform().get_scale().x if is_inside_tree() else 1.0, 1.0, 2.4)
	var k := K * _dpi
	view = SubViewport.new()
	view.transparent_bg = true
	view.disable_3d = true
	view.size = Vector2i(ceili((float(j.canvas[0]) + PAD * 2.0) * k), ceili((float(j.canvas[1]) + PAD * 2.0) * k))
	view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	bone = BoneRig.new()
	bone.setup(key, Vector2(j.canvas[0], j.canvas[1]) * k)
	bone.base_offset = Vector2(PAD, PAD) * k
	bone.offset = bone.base_offset
	view.add_child(bone)
	add_child(view)
	var foot := Vector2(PAD + float(j.canvas[0]) * 0.5, PAD + float(j.ground))      # their place, rig px in the viewport
	if bone.relit():
		rig_mat = LiveKeeper.lit_material()
		rig_mat.set_shader_parameter("use_scene", true)
		rig_mat.set_shader_parameter("flicker", 0.0)
		rig_mat.set_shader_parameter("relief", 1.75)
		rig_mat.set_shader_parameter("tint", 1.0)
		rig_mat.set_shader_parameter("soft", 0.34)
		rig_mat.set_shader_parameter("back_k", 1.0)
		rig_mat.set_shader_parameter("light_height", 105.0 * _dpi)
		rig_mat.set_shader_parameter("unit_ambient", 0.62 if lamp else 0.30)
		var g := maxf(maxf(room.r, room.g), maxf(room.b, 0.001))
		rig_mat.set_shader_parameter("ambient_col", Color(0.34, 0.38, 0.46).lerp(Color(room.r / g, room.g / g, room.b / g) * 0.5, 0.45))
		var f := foot * k + Vector2(absf(fire.x), fire.y - 62.0) * _dpi
		var from := foot * k + Vector2(-120.0, -560.0) * _dpi                     # and a little of the room's light from behind them
		rig_mat.set_shader_parameter("light_pos", PackedVector4Array([Vector4(f.x, f.y, 2100.0 * _dpi, 5.0), Vector4(from.x, from.y, 1300.0 * _dpi, 5.0)]))
		rig_mat.set_shader_parameter("light_count", 2)
		_room = Color(room.r / g, room.g / g, room.b / g)
		bone.material = rig_mat
	pic = Sprite2D.new()
	pic.texture = view.get_texture()
	pic.centered = false
	pic.offset = -foot * k
	pic.scale = Vector2(1.0 if left else -1.0, 1.0) / _dpi
	fig_mat = ShaderMaterial.new()
	fig_mat.shader = FIG
	var sz := Vector2(view.size)
	fig_mat.set_shader_parameter("aspect", sz.x / sz.y)
	fig_mat.set_shader_parameter("stage_h", sz.y / _dpi)
	fig_mat.set_shader_parameter("fire", (foot * k + Vector2(absf(fire.x), fire.y - 50.0) * _dpi) / sz)
	fig_mat.set_shader_parameter("room", Vector3(_room.r, _room.g, _room.b) * (1.1 if lamp else 0.5))
	pic.material = fig_mat
	add_child(pic)
	var ink: Array = j.get("ink", [0, 0, j.canvas[0], j.canvas[1]])
	top = (float(j.ground) - float(ink[1])) * K
	wide = Vector2((float(j.canvas[0]) * 0.5 - float(ink[0])) * K, (float(ink[2]) - float(j.canvas[0]) * 0.5) * K)
	if not left:
		wide = Vector2(wide.y, wide.x)
	move = MotionPlayer.new()
	if not move.setup(key, -1.0, float(hash(key) % 100) * 0.05, bone):
		move = null
	light(1.0)
	return self

var _room := Color(0.7, 0.8, 0.9)
var _lamp := false

## The fire burns this high.
func light(p: float) -> void:
	if absf(p - _was) < 0.004:
		return
	_was = p
	if rig_mat != null:
		rig_mat.set_shader_parameter("light_col", PackedVector4Array([Vector4(1.0, 0.60, 0.30, (1.7 if _lamp else 3.3) * p), Vector4(_room.r, _room.g, _room.b, 0.75 if _lamp else 0.16)]))
	fig_mat.set_shader_parameter("power", p * (0.62 if _lamp else 1.0))

func dim(k: float, dur := 0.2) -> void:
	create_tween().tween_method(func(v: float): fig_mat.set_shader_parameter("back", v), float(fig_mat.get_shader_parameter("back")) if fig_mat.get_shader_parameter("back") != null else 0.0, k, dur)

func gesture() -> void:
	if move != null:
		move.play("gesture")

func _process(dt: float) -> void:
	if move != null and view.render_target_update_mode == SubViewport.UPDATE_ALWAYS:
		move.apply(bone, 0.0 if not UiFeel.full() and move.act.is_empty() else minf(dt, 0.05))

## Not drawn while the eye leans over the blanket and they are out of sight.
func rest(asleep: bool) -> void:
	view.render_target_update_mode = SubViewport.UPDATE_DISABLED if asleep else SubViewport.UPDATE_ALWAYS
