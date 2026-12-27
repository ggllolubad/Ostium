class_name LiKeeper
extends Node2D
## A keeper drawn in the Living Ink manner (2026-12-02 grit pass), the same rigs and hand as the company: the
## party pipeline's keepers (art/party/worlds/keepers_left.js), mirrored to face into their rooms and imported as
## data/rigs_li/keeper_<key>.json. A room's keeper sprite says where (`li.origin`, the rig canvas's top-left on
## screen), how big (`li.k`, screen px per rig px), which of the rig's own furniture to leave out (`li.hide`: the
## room has its own lectern or anvil), which bones come again over the desk or anvil (`li.over_mid`, `li.over`), and
## the work loop. The figure is a BoneRig drawn into a SubViewport and shown as a lit sprite, like the company's.
## The motion is a pure function of time, so the copies drawn over the desk move in step with the figure behind it.

const SPARK := Color(1.0, 0.62, 0.25)
const PAD := 60.0

var bone: BoneRig
var li: Dictionary = {}
var base: Dictionary = {}     # the resting pose (bone -> degrees)
var k := 1.0
var origin := Vector2.ZERO
var mode := "main"
var attending := false
var attend := 0.0
var fx_parent: Node = null
var last_hit := -1
var t0 := 0.0

## `which`: main (the whole figure), over_mid or over (only those bones, drawn again above the mid or fg layer).
static func make(spr: Dictionary, which: String, fx: Node) -> LiKeeper:
	var n := LiKeeper.new()
	n.li = spr.li
	n.mode = which
	n.fx_parent = fx
	n.k = float(n.li.k)
	n.origin = Vector2(n.li.origin[0], n.li.origin[1])
	n.base = n.li.get("pose", {})
	var key := String(n.li.key)
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	var cw := float(j.canvas[0]) + PAD * 2.0
	var ch := float(j.canvas[1]) + PAD * 2.0
	var vp := SubViewport.new()
	vp.transparent_bg = true
	vp.size = Vector2i(ceili(cw * n.k), ceili(ch * n.k))
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var b := BoneRig.new()
	b.setup(key, Vector2(j.canvas[0], j.canvas[1]) * n.k)
	b.base_offset = Vector2(PAD, PAD) * n.k
	b.offset = b.base_offset
	b.skip_bones = n.li.get("hide", [])
	if which == "over_mid":
		b.only_bones = n.li.get("over_mid", [])
	elif which == "over":
		b.only_bones = n.li.get("over", [])
	vp.add_child(b)
	grade(vp, (float(j.ground) - float(j.ink[1])) * n.k)
	n.add_child(vp)
	n.bone = b
	var s := Sprite2D.new()
	s.centered = false
	s.texture = vp.get_texture()
	s.position = n.origin - Vector2(PAD, PAD) * n.k
	Lighting.light_sprite(s, null, float(spr.z), false)
	n.add_child(s)
	n._pose(Time.get_ticks_msec() / 1000.0)
	return n

const GRADE := preload("res://shaders/li_grade.gdshader")

## The heroes' finish over a figure drawn in a SubViewport (art review 2026-12-02): wider values, a shadow band away
## from the key light, a lit rim toward it, heavier ink round the silhouette. `h` = the figure's height in viewport px.
static func grade(vp: SubViewport, h: float) -> void:
	# the figure is drawn into its own inner viewport and the grade reads that texture (with its alpha), not the screen:
	# reading the screen gave black boxes round every figure on renderers that drop a transparent viewport's alpha
	# from the screen copy (Forward+ on Windows)
	var inner := SubViewport.new()
	inner.transparent_bg = true
	inner.size = vp.size
	inner.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	for c in vp.get_children():
		vp.remove_child(c)
		inner.add_child(c)
	vp.add_child(inner)
	for v in [inner, vp]:
		v.add_to_group("gfx_figure")
		v.set_meta("gfx_live", true)
	var r := TextureRect.new()
	r.texture = inner.get_texture()
	r.size = Vector2(vp.size)
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var m := ShaderMaterial.new()
	m.shader = GRADE
	m.set_shader_parameter("shade_w", clampf(h * 0.045, 3.0, 16.0))
	m.set_shader_parameter("ink_w", clampf(h * 0.0055, 0.8, 2.0))
	r.material = m
	vp.add_child(r)

func _process(delta: float) -> void:
	attend = move_toward(attend, 1.0 if attending else 0.0, delta * 2.5)
	_pose(Time.get_ticks_msec() / 1000.0)

## A rig point (canvas px) on screen.
func screen_point(p: Array) -> Vector2:
	return origin + Vector2(p[0], p[1]) * k

static func _ease_out(x: float) -> float:
	return 1.0 - pow(1.0 - clampf(x, 0.0, 1.0), 2.0)

func _mix(a: Dictionary, b: Dictionary, u: float) -> Dictionary:
	var o := {}
	for key in a:
		o[key] = lerpf(float(a[key]), float(b.get(key, 0.0)), u)
	for key in b:
		if not o.has(key):
			o[key] = lerpf(0.0, float(b[key]), u)
	return o

func _add(ang: Dictionary, b: String, deg: float) -> void:
	ang[b] = float(ang.get(b, 0.0)) + deg

func _pose(t: float) -> void:
	if bone == null:
		return
	var work := 1.0 - attend            # a keeper looked at pauses and looks up
	var ang: Dictionary = base.duplicate()
	var loops: Dictionary = li.get("keys", {})
	var off := Vector2.ZERO
	match String(li.get("loop", "")):
		"strike":
			# a blow every 2.4 s, three in a row, then a rest to turn the billet in the fire's light
			var raise: Dictionary = loops.get("raise", {})
			var hit: Dictionary = loops.get("hit", {})
			var period := 2.4
			var n := int(floor(t / period))
			var u := fmod(t, period) / period
			var w := 0.0   # 0 at the hit, 1 overhead
			if n % 4 != 3:
				if u < 0.42:
					w = _ease_out(u / 0.42)
				elif u < 0.52:
					w = 1.0
				elif u < 0.6:
					w = 1.0 - pow((u - 0.52) / 0.08, 2.0)
				elif u < 0.7:
					w = 0.06 * sin((u - 0.6) / 0.1 * PI)
				if u >= 0.6 and n != last_hit and work > 0.5 and mode == ("over" if li.has("over") else "main"):
					last_hit = n
					_sparks("hit")
			else:
				_add(ang, "hand_f", 8.0 * sin(u * PI) * work)      # turns the billet over
				_add(ang, "forearm_f", -4.0 * sin(u * PI) * work)
			var w2: float = lerpf(0.0, w, work)
			ang.merge(_mix(hit, raise, w2), true)
			if attend > 0.0:
				ang = _mix(ang, base, attend)
			_add(ang, "torso", (-3.0 * w2 + 2.0 * (1.0 - w2)) * work)
			_add(ang, "head", -2.0 * w2 * work)
		"write":
			# the pen moves in short runs of strokes, then lifts to the inkhorn
			var u := fmod(t, 7.0)
			var run := smoothstep(0.0, 0.3, u) * (1.0 - smoothstep(4.6, 5.0, u))
			var dip := sin(clampf((u - 5.2) / 1.4, 0.0, 1.0) * PI)
			var arm := String(li.get("arm", "n"))
			_add(ang, "forearm_" + arm, (2.4 * sin(t * 9.0) * run - 9.0 * dip) * work)
			_add(ang, "hand_" + arm, (3.0 * sin(t * 9.0 + 1.3) * run) * work)
			_add(ang, "upperarm_" + arm, (1.5 * sin(t * 0.9) * run + 6.0 * dip) * work)
			_add(ang, "head", (1.2 * sin(t * 0.7) - 2.0 * dip) * work)
		"count":
			# fingers along the tally or the coins, a nod at each one
			var u := fmod(t, 1.1) / 1.1
			var tap := sin(clampf(u / 0.35, 0.0, 1.0) * PI)
			var arm := String(li.get("arm", "n"))
			_add(ang, "hand_" + arm, -5.0 * tap * work)
			_add(ang, "forearm_" + arm, (2.0 * tap + 3.0 * sin(t * 0.35)) * work)
			_add(ang, "head", (-1.5 * tap + 1.0 * sin(t * 0.3)) * work)
		"grind":
			# both hands work the pestle or the bandage roll on the table: a slow push and draw
			var p := sin(t * 2.2)
			_add(ang, "upperarm_n", 4.0 * p * work)
			_add(ang, "forearm_n", -3.0 * p * work)
			_add(ang, "upperarm_f", 3.0 * sin(t * 2.2 + 0.6) * work)
			_add(ang, "forearm_f", -2.5 * sin(t * 2.2 + 0.6) * work)
			_add(ang, "torso", 1.2 * p * work)
			_add(ang, "head", 0.8 * sin(t * 1.1) * work)
		"trace":
			# a fingertip along the glass of the case, from one relic to the next
			var u := fmod(t, 9.0) / 9.0
			var arm := String(li.get("arm", "n"))
			var slide := sin(u * TAU)
			_add(ang, "upperarm_" + arm, 5.0 * slide * work)
			_add(ang, "forearm_" + arm, -3.0 * slide * work)
			_add(ang, "head", (2.0 * slide - 1.0) * work)
		"read":
			# reads, and every so often lifts the book a little nearer, or looks up from it
			var u := fmod(t, 10.0)
			var lift := sin(clampf((u - 6.0) / 2.5, 0.0, 1.0) * PI)
			_add(ang, "head", (1.5 * sin(t * 0.5) - 3.0 * lift) * work)
			var arm := String(li.get("arm", "f"))
			_add(ang, "forearm_" + arm, -5.0 * lift * work)
		"lantern":
			# holds the lantern out to light the book; it swings a little on its bail
			var arm := String(li.get("arm", "n"))
			var sway := 2.0 * sin(t * 0.8)
			_add(ang, "upperarm_" + arm, sway * work)
			_add(ang, "head", 1.2 * sin(t * 0.45) * work)
	# every keeper breathes, and looks up when looked at
	_add(ang, "torso", 0.6 * sin(t * 1.3))
	_add(ang, "head", 1.0 * sin(t * 0.55 + 1.0) + float(li.get("look_up", 6.0)) * attend)
	# a lantern or censer hangs plumb whatever the arm does, and swings
	for hb in li.get("hang", []):
		var sum := 0.0
		var cur: Variant = (bone.bones()[hb].parent if bone.bones().has(hb) else null)
		while cur != null:
			sum += float(ang.get(cur, 0.0))
			cur = bone.bones()[cur].parent
		ang[hb] = -sum + 5.0 * sin(t * 1.6)
	bone.angles = ang
	bone.offset = bone.base_offset + off
	bone.squash = 1.0 + 0.006 * sin(t * 1.3)
	bone.queue_redraw()

func _sparks(point: String) -> void:
	var pts: Dictionary = li.get("points", {})
	if not pts.has(point) or fx_parent == null:
		return
	var cp := CPUParticles2D.new()
	cp.position = screen_point(pts[point])
	cp.one_shot = true
	cp.emitting = true
	cp.amount = 26
	cp.lifetime = 0.7
	cp.explosiveness = 0.95
	cp.direction = Vector2(0, -1)
	cp.spread = 75.0
	cp.initial_velocity_min = 90.0
	cp.initial_velocity_max = 260.0
	cp.gravity = Vector2(0, 520)
	cp.scale_amount_min = 1.2
	cp.scale_amount_max = 2.6
	var g := Gradient.new()
	g.set_color(0, Color(1.0, 0.95, 0.7, 1.0))
	g.set_color(1, Color(SPARK.r, SPARK.g * 0.6, 0.1, 0.0))
	cp.color_ramp = g
	var m := CanvasItemMaterial.new()
	m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	cp.material = m
	fx_parent.add_child(cp)
	cp.finished.connect(cp.queue_free)
