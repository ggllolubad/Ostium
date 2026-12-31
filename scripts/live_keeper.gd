class_name LiveKeeper
extends Node2D
## A keeper drawn live in the rebuilt abbey (Cole, 2026-12-06: "can you do the keepers animations", in the yard and in
## their rooms). The keeper's Living Ink rig (tools/art/import_keepers.py -> data/rigs_li/ky_<name>.json, the same art
## the room's picture was drawn with) is drawn into its own viewport at twice its size and posed every frame: breathing,
## the head turning now and then, and the hands at the keeper's work (since 2026-12-31 motion sets of their own, see _pose).
## In a room it stands exactly where the picture drew it, over the room without its keeper; the room's washes over it
## come as a multiplier (mult) and whatever stands in front of it (front) is laid back over it (room_bake.py LIVE).

const SS := 2.0
const PAD := 24.0
const RIG_PPM := 325.0   # rig canvas px a metre when the canvas is 820 tall
const INK_SH := preload("res://shaders/figure_ink.gdshader")

var key := ""
var bone: BoneRig
var t0 := 0.0
var ink_mat: ShaderMaterial
var view: SubViewport

## `place`: the room whose measured light it takes (StageLight.place); without one it is lit by `lamps` as before.
## A keeper over `box` (stage px: the rig canvas's rect as the picture drew it), mirrored if `flip`.
static func make(rig_key: String, box: Rect2, flip := false, mult: Texture2D = null, mult_box := Rect2(), lamps: Array = [], place := "", hide: Array = []) -> LiveKeeper:
	var n := LiveKeeper.new()
	n.key = rig_key
	n.t0 = randf() * 20.0
	var j: Dictionary = Data._load_json(BoneRig.path_for(rig_key))
	var disp := box.size * SS
	var pad := Vector2(PAD, PAD) * SS
	var vp := SubViewport.new()
	vp.transparent_bg = true
	vp.size = Vector2i(ceili(disp.x + pad.x * 2.0), ceili(disp.y + pad.y * 2.0))
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var b := BoneRig.new()
	n.put_away = hide
	for l in hide:                    # furniture of their own that is not in this room (Ide's case at her table: room.json live.hide)
		b.hide_layers[String(l)] = true
	b.setup(rig_key, disp)
	b.base_offset = pad
	b.offset = pad
	vp.add_child(b)
	n.add_child(vp)
	n.view = vp
	n.bone = b
	if b.relit():
		n._light(box, lamps, flip)
	var tr := TextureRect.new()
	tr.texture = vp.get_texture()
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.stretch_mode = TextureRect.STRETCH_SCALE
	tr.size = Vector2(vp.size) / SS
	tr.position = box.position - Vector2(PAD, PAD)
	tr.flip_h = flip
	tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var m := ShaderMaterial.new()
	m.shader = INK_SH   # drawn into the picture: its contour and hatching (figure_ink), the room's washes over it
	n.ink_mat = m
	if rig_key.ends_with("_table"):
		m.set_shader_parameter("solid", 0.88)
	if mult != null:
		m.set_shader_parameter("mult", mult)
		m.set_shader_parameter("has_mult", true)
		m.set_shader_parameter("mult_rect", Vector4(mult_box.position.x - tr.position.x, mult_box.position.y - tr.position.y, mult_box.size.x, mult_box.size.y))
	tr.material = m
	n.add_child(tr)
	var d := StageLight.place(place) if place != "" and b.relit() else {}
	if not d.is_empty():
		StageLight.light_keeper(d, b.material, m, Rect2(pad, disp), Vector2(vp.size), float(j.ground) / float(j.canvas[1]), 820.0 / RIG_PPM, flip)
	var set_name := Motion.set_name_for(rig_key, "")
	if set_name != "":
		n.mp = MotionPlayer.new()
		n.mp.setup(set_name, Motion.faces(rig_key), n.t0, b)
	n._pose(0.0)
	return n

## The room's own lamps on a relit keeper (Cole, 2026-12-07: figures lit by the scene's lights, not their painted light).
## room.js records each lamp as the keeper's chest sees it: its direction (x right, y down the screen, z toward us) and
## how strongly it reaches them by the falloff the room's walls are lit with.
const LAMP_COL := Color(1.0, 0.62, 0.34)
const LIGHT_H := 420.0      # how far in front of the figure a lamp straight ahead would stand, viewport px
func _light(box: Rect2, lamps: Array, flip: bool) -> void:
	var m := lit_material()
	var L := []
	for l in lamps:
		var d: Array = l.dir
		L.append({"dir": Vector3(d[0], d[1], d[2]), "reach": float(l.reach), "col": LAMP_COL})
	set_lights(m, chest_of(box), L, flip, 0.16, Color(0.5, 0.52, 0.66))
	bone.material = m

## Where a keeper's chest is in its own viewport (the rig canvas is 820 px tall with the feet at 790, 325 px a metre).
static func chest_of(box: Rect2) -> Vector2:
	return (Vector2(box.size.x * 0.5, box.size.y * (790.0 - 357.0) / 820.0) + Vector2(PAD, PAD)) * SS

## A relit figure's own lights (not the fight's RoomLight list): shaders/rig_lit with its own parameters.
static func lit_material() -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = BoneRig.RIG_LIT
	m.set_shader_parameter("soft", 0.25)
	m.set_shader_parameter("relief", 1.4)   # the form reads: the far side falls into shadow
	m.set_shader_parameter("tint", 0.8)
	m.set_shader_parameter("light_height", LIGHT_H)
	return m

## Lights a relit figure drawn in its own viewport. Each light is {dir: Vector3 toward it from the chest (x right, y down
## the screen, z toward us), reach: how strongly it lights the figure, col}; it becomes a light in the viewport standing
## off in that direction, far enough that it lights the whole figure about evenly. A light behind the figure reaches
## less of the side we see. `mirror`: the viewport is shown mirrored, so its lights are too. Also used by the yard
## (scripts/yard_life.gd: the moon and the lanterns).
const GAIN := 1.8
static func set_lights(m: ShaderMaterial, chest: Vector2, lights: Array, mirror: bool, ambient: float, ambient_col: Color) -> void:
	var pos := PackedVector4Array()
	var col := PackedVector4Array()
	for l in lights.slice(0, RoomLight.MAX):
		var d: Vector3 = l.dir
		var at := chest + Vector2(d.x * (-1.0 if mirror else 1.0), d.y) / maxf(d.z, 0.25) * LIGHT_H
		var I := float(l.reach) * GAIN * lerpf(0.4, 1.0, clampf(0.5 + 0.5 * d.z, 0.0, 1.0))
		var c: Color = l.col
		pos.append(Vector4(at.x, at.y, 1.0e6, float(l.get("kind", 0.0))))
		col.append(Vector4(c.r, c.g, c.b, I))
	var n := pos.size()
	while pos.size() < RoomLight.MAX:
		pos.append(Vector4.ZERO)
		col.append(Vector4.ZERO)
	m.set_shader_parameter("light_pos", pos)
	m.set_shader_parameter("light_col", col)
	m.set_shader_parameter("light_count", n)
	m.set_shader_parameter("use_scene", n > 0)
	m.set_shader_parameter("unit_ambient", ambient)
	m.set_shader_parameter("ambient_col", ambient_col)

## What they do is in data/motions/abbey_<name>.json (tools/anim/abbey_motions.py, 2026-12-31): their trade, small acts of their own, and "guest", how each looks up when the player
## points at them (`attending`). Played by the same MotionPlayer as the fighters: breath, what hangs swinging by its weight, hands that stay on the page.
var mp: MotionPlayer
var put_away := []
var attending := false:
	set(v):
		attending = v
		if mp != null and mp.life != null:
			mp.life.stance = "guest" if v else ""

func _process(dt: float) -> void:
	if is_visible_in_tree():
		_pose(minf(dt, 0.05))

func _pose(dt: float) -> void:
	if mp == null:
		return
	mp.apply(bone, dt)
	for l in put_away:
		bone.hide_layers[String(l)] = true
