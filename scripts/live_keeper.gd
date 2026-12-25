class_name LiveKeeper
extends Node2D
## A keeper drawn live in the rebuilt abbey (Cole, 2026-12-06: "can you do the keepers animations", in the yard and in
## their rooms). The keeper's Living Ink rig (tools/art/import_keepers.py -> data/rigs_li/ky_<name>.json, the same art
## the room's picture was drawn with) is drawn into its own viewport at twice its size and posed every frame: breathing,
## the head turning now and then, and the hands at the keeper's work (Hild turning the bar in her tongs and shifting the
## hammer on her shoulder, Lucan's quill, Fenn counting coins on his counter, Godric marking his tally, Wenna at her
## table, the Hosteller's lantern swaying, Ide's bell, Aldric turning his ledger's pages).
## In a room it stands exactly where the picture drew it, over the room without its keeper; the room's washes over it
## come as a multiplier (mult) and whatever stands in front of it (front) is laid back over it (room_bake.py LIVE).

const SS := 2.0
const PAD := 24.0
const RIG_PPM := 325.0   # rig canvas px a metre when the canvas is 820 tall
const INK_SH := preload("res://shaders/figure_ink.gdshader")

var key := ""
var bone: BoneRig
var t0 := 0.0
var rig_bones := {}
var ink_mat: ShaderMaterial
var view: SubViewport

## `place`: the room whose measured light it takes (StageLight.place); without one it is lit by `lamps` as before.
## A keeper over `box` (stage px: the rig canvas's rect as the picture drew it), mirrored if `flip`.
static func make(rig_key: String, box: Rect2, flip := false, mult: Texture2D = null, mult_box := Rect2(), lamps: Array = [], place := "", hide: Array = []) -> LiveKeeper:
	var n := LiveKeeper.new()
	n.key = rig_key
	n.t0 = randf() * 20.0
	var j: Dictionary = Data._load_json(BoneRig.path_for(rig_key))
	n.rig_bones = j.get("bones", {})
	var disp := box.size * SS
	var pad := Vector2(PAD, PAD) * SS
	var vp := SubViewport.new()
	vp.transparent_bg = true
	vp.size = Vector2i(ceili(disp.x + pad.x * 2.0), ceili(disp.y + pad.y * 2.0))
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var b := BoneRig.new()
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

func _process(_dt: float) -> void:
	_pose(Time.get_ticks_msec() / 1000.0 + t0)

func _has(b: String) -> bool:
	return rig_bones.has(b)

func _pose(t: float) -> void:
	var a := {}
	var add := func(b: String, d: float) -> void:
		if rig_bones.has(b):
			a[b] = float(a.get(b, 0.0)) + d
	# everyone breathes and looks about a little
	add.call("torso", 0.7 * sin(t * 1.1))
	add.call("head", 2.2 * sin(t * 0.31) + 1.0 * sin(t * 0.83 + 1.3))
	add.call("upperarm_n", 0.6 * sin(t * 1.1 + 0.4))
	add.call("upperarm_f", 0.6 * sin(t * 1.1 + 0.9))
	var name := key.trim_prefix("ky_").split("_")[0]
	match name:
		"hild":
			# turning the bar in the tongs, a lift of the hammer on her shoulder now and then
			var u := fmod(t, 6.0)
			var turn := sin(clampf(u / 1.4, 0.0, 1.0) * PI)
			add.call("forearm_f", -5.0 * turn)
			add.call("hand_f", 8.0 * turn)
			var lift := sin(clampf((u - 3.2) / 1.2, 0.0, 1.0) * PI)
			add.call("upperarm_n", -3.0 * lift)
			add.call("head", -2.0 * turn)
		"lucan":
			# the quill at the page: short bursts of writing, a pause to look up
			var u := fmod(t, 7.0)
			var w := (sin(t * 11.0) * 0.5 + 0.5) * (1.0 if u < 4.5 else 0.0)
			add.call("hand_n", 4.0 * w - 2.0)
			add.call("forearm_n", 1.5 * sin(t * 1.7) * (1.0 if u < 4.5 else 0.0))
			add.call("hand_f", 2.0 * w)
			add.call("head", 3.0 if u > 4.8 else -1.0)
		"fenn":
			# counting coins on the counter: a tap, a tap, a tap, then a look up
			var u := fmod(t, 5.0)
			var tap := absf(sin(u * 5.0)) * (1.0 if u < 3.0 else 0.0)
			var at_table := key.ends_with("_table")      # there his arms lie on the board and only the hand with the quill moves
			add.call("hand_f", -(2.2 if at_table else 6.0) * tap)
			add.call("forearm_f", -2.0 * tap)
			add.call("head", (2.0 * sin(t * 0.42)) if at_table else (-2.0 if u < 3.0 else 2.0))
		"godric":
			# marking his tally: a stroke of the hand, a glance at the stock
			var u := fmod(t, 6.5)
			var mk := sin(clampf(u / 0.8, 0.0, 1.0) * PI)
			add.call("forearm_f", -5.0 * mk)
			add.call("hand_f", 6.0 * mk)
			add.call("head", 3.0 * sin(clampf((u - 2.0) / 3.0, 0.0, 1.0) * PI))
		"wenna":
			if key.ends_with("_table"):
				# leaning on it with both hands: they stay where they are, and she shifts her weight over them
				add.call("torso", 0.5 * sin(t * 0.45))
			else:
				# working at her table: the near hand grinding in small rounds
				add.call("forearm_n", 3.0 * sin(t * 2.2))
				add.call("hand_n", 4.0 * cos(t * 2.2))
				add.call("forearm_f", 1.5 * sin(t * 2.2 + 1.0))
				add.call("torso", 0.8 * sin(t * 2.2))
		"hosteller":
			# the lantern swaying a little from his hand, the book held to his chest
			add.call("lantern", 3.5 * sin(t * 1.3))
			add.call("forearm_f", 1.2 * sin(t * 1.3 + 0.5))
		"ide":
			# a touch at the bell now and then
			var u := fmod(t, 8.0)
			var ring := sin(clampf(u / 1.6, 0.0, 1.0) * PI * 3.0) * (1.0 if u < 1.6 else 0.0)
			add.call("bell", 10.0 * ring)
			add.call("hand_f", 3.0 * ring)
		"aldric":
			# reading the ledger: the head moving down the page, a page turned
			var u := fmod(t, 9.0)
			add.call("head", -3.0 + 4.0 * fmod(u, 3.0) / 3.0)
			var pg := sin(clampf((u - 7.6) / 1.0, 0.0, 1.0) * PI)
			add.call("forearm_n", -6.0 * pg)
			add.call("hand_n", 10.0 * pg)
	bone.angles = a
	bone.squash = 1.0 + (0.0 if key.ends_with("_table") else 0.004) * sin(t * 1.1)      # hands on a board must not ride up and down on it
	bone.queue_redraw()
