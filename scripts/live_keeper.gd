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
const MULT_SH := """
shader_type canvas_item;
// the keeper times the room's washes where it stands (mult, laid over this rect at mult_rect in its own px)
uniform sampler2D mult : filter_linear;
uniform vec4 mult_rect;
uniform bool has_mult = false;
varying vec2 lp;
void vertex() { lp = VERTEX; }
void fragment() {
	// (COLOR arrives as the texture times the modulate)
	if (has_mult) {
		vec2 u = (lp - mult_rect.xy) / mult_rect.zw;
		COLOR.rgb *= texture(mult, clamp(u, vec2(0.0), vec2(1.0))).rgb;
	}
}
"""
static var _sh: Shader

var key := ""
var bone: BoneRig
var t0 := 0.0
var rig_bones := {}

## A keeper over `box` (stage px: the rig canvas's rect as the picture drew it), mirrored if `flip`.
static func make(rig_key: String, box: Rect2, flip := false, mult: Texture2D = null, mult_box := Rect2()) -> LiveKeeper:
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
	b.setup(rig_key, disp)
	b.base_offset = pad
	b.offset = pad
	vp.add_child(b)
	n.add_child(vp)
	n.bone = b
	var tr := TextureRect.new()
	tr.texture = vp.get_texture()
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.stretch_mode = TextureRect.STRETCH_SCALE
	tr.size = Vector2(vp.size) / SS
	tr.position = box.position - Vector2(PAD, PAD)
	tr.flip_h = flip
	tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if _sh == null:
		_sh = Shader.new()
		_sh.code = MULT_SH
	var m := ShaderMaterial.new()
	m.shader = _sh
	if mult != null:
		m.set_shader_parameter("mult", mult)
		m.set_shader_parameter("has_mult", true)
		m.set_shader_parameter("mult_rect", Vector4(mult_box.position.x - tr.position.x, mult_box.position.y - tr.position.y, mult_box.size.x, mult_box.size.y))
	tr.material = m
	n.add_child(tr)
	n._pose(0.0)
	return n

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
			add.call("hand_f", -6.0 * tap)
			add.call("forearm_f", -2.0 * tap)
			add.call("head", -2.0 if u < 3.0 else 2.0)
		"godric":
			# marking his tally: a stroke of the hand, a glance at the stock
			var u := fmod(t, 6.5)
			var mk := sin(clampf(u / 0.8, 0.0, 1.0) * PI)
			add.call("forearm_f", -5.0 * mk)
			add.call("hand_f", 6.0 * mk)
			add.call("head", 3.0 * sin(clampf((u - 2.0) / 3.0, 0.0, 1.0) * PI))
		"wenna":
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
	bone.squash = 1.0 + 0.004 * sin(t * 1.1)
	bone.queue_redraw()
