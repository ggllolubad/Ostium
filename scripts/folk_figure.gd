class_name FolkFigure
extends Node2D
## One of the garth's townsfolk. Since the grit pass (2026-12-02) they are Living Ink rigs drawn like the company and
## the keepers (art/party/worlds/folk_li.js -> data/rigs_li/folk_<name>.json): a BoneRig in a SubViewport, shown as a
## lit sprite standing at a place in the garth (metres, garth camera). Walkers pace a stretch of path and turn at its
## ends, the sweeper sweeps his way along, the gravedigger digs, the beggars hold out their bowls, the old cough, the
## kneeling pray and the wounded breathe. Moving sprites hide behind the painted scene through the depth map (occ).

const PAD := 30.0
const PX_PER_M := 393.0       # rig canvas px per metre (times the rig's storage scale: folk at 0.45, keepers at 0.6)
const ANIM := {"sweeper": "sweep", "novice": "walk", "pilgrim": "walk", "porter": "walk", "crone": "cough",
	"beggar": "beg", "digger": "dig", "kneeler": "pray", "wounded": "breathe"}
const BASE := {   # each one's bearing, in bone degrees (negative bows a left-facing figure forward)
	"crone": {"torso": -1.0},   # drawn bent since 2026-12-23
	"beggar": {"torso": -5.0, "head": 3.0, "upperarm_n": 4.0},
	"digger": {"torso": -4.0},
	"sweeper": {"torso": -2.0, "head": -2.0},
	"porter": {"torso": -3.0},
}

var spec := {}         # its entry in folk.json: name, X, Z, flip, walk, speed, still
var kind := ""
var loop := ""
var X := 0.0
var facing := -1.0     # -1 left (as drawn), 1 right
var k := 1.0           # screen px per rig px at its depth
var t0 := 0.0
var pause := 0.0
var hop := {}          # a sweeper's step along the path: {from, to, t}
var bone: BoneRig
var spr: Sprite2D
var foot := Vector2.ZERO   # rig px of the feet (ink centre, ground)
var origin_off := Vector2.ZERO   # the screen position of the parent frame, when it is drawn inside one

static func make(_fig: Variant, s: Dictionary, occ: Texture2D = null, off := Vector2.ZERO) -> FolkFigure:
	var n := FolkFigure.new()
	n.spec = s
	n.origin_off = off
	n.kind = String(s.name)
	n.loop = String(s.get("loop", ANIM.get(n.kind, "")))
	n.X = float(s.X)
	n.facing = 1.0 if s.get("flip", false) else -1.0
	var Z := float(s.Z)
	n.t0 = float(absi(hash(str(s))) % 1000) / 100.0
	var key := String(s.get("rig", "folk_" + n.kind))   # a keeper can stand in the garth too (Fenn at the dole hatch)
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	n.k = (Lighting.cam.y / Z) / (PX_PER_M * float(j.get("scale", 0.45)))
	var ink: Array = j.ink
	n.foot = Vector2((float(ink[0]) + float(ink[2])) / 2.0, float(j.ground))
	var vp := SubViewport.new()
	vp.transparent_bg = true
	vp.size = Vector2i(ceili((float(j.canvas[0]) + PAD * 2.0) * n.k), ceili((float(j.canvas[1]) + PAD * 2.0) * n.k))
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var b := BoneRig.new()
	b.setup(key, Vector2(j.canvas[0], j.canvas[1]) * n.k)
	b.base_offset = Vector2(PAD, PAD) * n.k
	b.offset = b.base_offset
	b.skip_bones = s.get("hide", [])
	vp.add_child(b)
	LiKeeper.grade(vp, (float(j.ground) - float(j.ink[1])) * n.k)
	n.add_child(vp)
	n.bone = b
	n.spr = Sprite2D.new()
	n.spr.centered = false
	n.spr.texture = vp.get_texture()
	n.spr.position = -(n.foot + Vector2(PAD, PAD)) * n.k
	Lighting.light_sprite(n.spr, null, Z, false)
	if occ:
		(n.spr.material as ShaderMaterial).set_shader_parameter("occ_map", occ)
		(n.spr.material as ShaderMaterial).set_shader_parameter("has_occ", true)
		(n.spr.material as ShaderMaterial).set_shader_parameter("occ_rect", Vector4(Lighting.frame_offset(occ).x, Lighting.frame_offset(occ).y, occ.get_width(), occ.get_height()))
	n.add_child(n.spr)
	n._place()
	n._pose(0.0, 0.0)
	return n

## Where the feet stand on screen for the current X (garth camera: x = cx + f X / Z, y = horizon + f eye / Z).
func _place() -> void:
	var Z := float(spec.Z)
	var c: Vector4 = Lighting.cam
	position = Vector2(c.w + c.y * X / Z, c.z + c.y * c.x / Z) - origin_off
	scale = Vector2(-facing, 1.0)
	var m := spr.material as ShaderMaterial
	if m:
		m.set_shader_parameter("flip_h", facing > 0)

func _process(delta: float) -> void:
	var t := Time.get_ticks_msec() / 1000.0 + t0
	var walk: Array = spec.get("walk", [])
	var bob := 0.0
	var stride := 0.0
	if loop == "walk" and not walk.is_empty() and not spec.get("still", false):
		if pause > 0.0:
			pause -= delta
		else:
			var sp := float(spec.get("speed", 0.7))
			X += facing * sp * delta
			var lo := minf(walk[0], walk[1])
			var hi := maxf(walk[0], walk[1])
			if X < lo or X > hi:
				X = clampf(X, lo, hi)
				facing = -facing
				pause = randf_range(1.2, 3.5)
			var w := t * TAU * sp / 0.7 * 0.5
			stride = sin(w)
			bob = absf(sin(w)) * 3.0
			_place()
	elif loop == "sweep" and not walk.is_empty():
		# every few strokes he steps along the path, and turns at the end of it
		if hop.is_empty() and fmod(t, 5.0) < delta:
			var nx := X + facing * 0.35
			if nx < minf(walk[0], walk[1]) or nx > maxf(walk[0], walk[1]):
				facing = -facing
				nx = X + facing * 0.35
			hop = {"from": X, "to": nx, "t": 0.0}
		if not hop.is_empty():
			hop.t += delta / 0.7
			X = lerpf(hop.from, hop.to, smoothstep(0.0, 1.0, hop.t))
			stride = sin(clampf(hop.t, 0.0, 1.0) * PI) * 0.6
			if hop.t >= 1.0:
				hop = {}
			_place()
	_pose(t, stride)
	bone.offset = bone.base_offset + Vector2(0, -bob)

func _pose(t: float, stride: float) -> void:
	var a: Dictionary = (BASE.get(kind, {}) as Dictionary).duplicate()
	a.merge(spec.get("pose", {}), true)
	var add := func(b: String, d: float) -> void: a[b] = float(a.get(b, 0.0)) + d
	# breath for everyone
	add.call("torso", 0.5 * sin(t * 1.2))
	add.call("head", 1.2 * sin(t * 0.45 + 0.7))
	match loop:
		"walk":
			add.call("thigh_f", 16.0 * stride)
			add.call("thigh_n", -16.0 * stride)
			add.call("shin_f", -10.0 * maxf(0.0, -stride))
			add.call("shin_n", -10.0 * maxf(0.0, stride))
			add.call("torso", -2.0)
			if kind == "pilgrim":
				add.call("upperarm_n", -4.0 * stride)
				add.call("upperarm_f", 6.0 * stride)
			elif kind == "novice":
				add.call("pail_n", 4.0 * stride)
				add.call("pail_f", -4.0 * stride)
				add.call("yoke", 1.2 * stride)
			elif kind == "porter":
				add.call("upperarm_f", 8.0 * stride)
		"sweep":
			var s := sin(t * 2.4)
			add.call("upperarm_n", 8.0 * s)
			add.call("forearm_n", -4.0 * s)
			add.call("upperarm_f", 6.0 * s)
			add.call("torso", 1.5 * s)
			add.call("thigh_f", 12.0 * stride)
			add.call("thigh_n", -12.0 * stride)
		"dig":
			var u := fmod(t, 3.4) / 3.4
			var push := smoothstep(0.0, 0.25, u) * (1.0 - smoothstep(0.45, 0.6, u))
			var lever := smoothstep(0.5, 0.65, u) * (1.0 - smoothstep(0.8, 1.0, u))
			add.call("torso", -6.0 * push - 3.0 * lever)
			add.call("upperarm_n", 10.0 * push - 8.0 * lever)
			add.call("forearm_n", -6.0 * push + 10.0 * lever)
			add.call("upperarm_f", 8.0 * push - 6.0 * lever)
			add.call("head", -3.0 * push)
		"beg":
			var u := fmod(t, 7.0)
			var lift := sin(clampf((u - 5.0) / 2.0, 0.0, 1.0) * PI)
			add.call("upperarm_n", 8.0 * lift)
			add.call("forearm_n", -4.0 * lift)
			add.call("head", 4.0 * lift)
		"cough":
			var u := fmod(t, 9.0)
			var c := absf(sin(u / 1.2 * PI * 3.0)) if u < 1.2 else 0.0
			add.call("torso", -5.0 * c)
			add.call("head", -6.0 * c)
			add.call("upperarm_f", 6.0 * c)
		"pray":
			add.call("head", 2.0 * sin(t * 0.4))
			add.call("upperarm_n", 1.2 * sin(t * 0.4 + 0.6))
		"lantern":
			add.call("upperarm_f", 2.0 * sin(t * 0.8))
			var sum := float(a.get("upperarm_f", 0.0)) + float(a.get("torso", 0.0))
			a["lantern"] = -sum + 4.0 * sin(t * 1.6)
		"count":
			var u := fmod(t, 1.1) / 1.1
			var tap := sin(clampf(u / 0.35, 0.0, 1.0) * PI)
			add.call("hand_n", -5.0 * tap)
			add.call("head", -1.5 * tap)
		"breathe":
			a["chest"] = 1.2 * sin(t * 1.1)
			a["head"] = 1.0 * sin(t * 0.3)
	bone.angles = a
	bone.squash = 1.0 + 0.006 * sin(t * 1.2)
	bone.queue_redraw()
