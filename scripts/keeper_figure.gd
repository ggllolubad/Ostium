class_name KeeperFigure
extends Node2D
## A keeper at work (2026-12-02). Keepers drawn in parts by the art pipeline (grim/keeperrig.js, exported by
## export_interior.py) come with one sprite per part, each part's pivot and a work loop: Hild brings her sledge down
## on the billet, Lucan and Fenn write, Wenna grinds, Godric counts... Every keeper breathes and lifts their head when
## the player looks at them. The motion is a pure function of time, so the copy drawn above a counter (the hands that
## rest on it) moves in step with the figure behind it.

var parts := {}          # name -> Sprite2D
var pivots := {}         # name -> Vector2 (sprite px)
var anim := {}
var mode := "main"       # main, over_mid or over: which group of parts this copy draws; all: every part
var attend := 0.0        # 0..1, eases toward `attending`
var attending := false
var last_hit := -1
var fx_parent: Node = null

const SPARK := Color(1.0, 0.62, 0.25)

## Builds the figure for a room.json keeper sprite with parts. `fx` receives the sparks and other work effects.
static func make(dir: String, spr: Dictionary, z: float, which: String, fx: Node) -> KeeperFigure:
	var k := KeeperFigure.new()
	k.mode = which
	k.anim = spr.get("anim", {})
	k.fx_parent = fx
	k.position = Vector2(spr.pos[0], spr.pos[1])
	var over: Array = k.anim.get("over", [])          # parts drawn over the room's foreground (Hild's sledge)
	var over_mid: Array = k.anim.get("over_mid", [])  # parts drawn over the desk or counter, under the foreground (Lucan's arms)
	for p in spr.parts:
		var group := "over" if over.has(p.name) else ("over_mid" if over_mid.has(p.name) else "main")
		if which != "all" and group != which:
			continue
		var s := Sprite2D.new()
		s.centered = false
		s.texture = Lighting.tex_at(dir + p.png)
		var pv: Vector2 = Vector2.ZERO if p.pivot == null else Vector2(p.pivot[0], p.pivot[1])
		s.offset = -pv
		s.position = pv
		Lighting.light_sprite(s, Lighting.tex_at(dir + String(p.png).replace(".png", "_n.png")), z, false)
		k.add_child(s)
		k.parts[p.name] = s
		k.pivots[p.name] = pv
	return k

func _process(delta: float) -> void:
	attend = move_toward(attend, 1.0 if attending else 0.0, delta * 2.5)
	var t := Time.get_ticks_msec() / 1000.0
	_pose(t)

func _rot(name: String, deg: float) -> void:
	if parts.has(name):
		parts[name].rotation_degrees = deg

func _move(name: String, d: Vector2) -> void:
	if parts.has(name):
		parts[name].position = pivots[name] + d

func _pose(t: float) -> void:
	var work := 1.0 - attend          # a keeper looked at pauses and looks up
	# breathing: the body rises a hair and the head follows
	var br := sin(t * 1.3)
	_move("head", Vector2(0, -0.6 * br))
	var head := 1.2 * sin(t * 0.55 + 1.0) + 4.0 * attend
	match String(anim.get("loop", "")):
		"strike":
			# a blow every 2.4 s, three in a row and then a rest to turn the billet
			var period := 2.4
			var n := int(floor(t / period))
			var u := fmod(t, period) / period
			var a := 0.0
			if n % 4 != 3:
				if u < 0.42:
					a = 100.0 * _ease_out(u / 0.42)               # lift overhead
				elif u < 0.52:
					a = 100.0                                       # hold at the top
				elif u < 0.6:
					a = 100.0 * (1.0 - pow((u - 0.52) / 0.08, 2.0)) # the drop
				elif u < 0.7:
					a = 7.0 * sin((u - 0.6) / 0.1 * PI)             # the rebound off the steel
				if u >= 0.6 and n != last_hit and work > 0.5 and mode != "over":
					last_hit = n
					_sparks("hit")
				head += -3.0 * clamp(1.0 - abs(u - 0.6) / 0.08, 0.0, 1.0)   # a flinch at the blow
			_rot("arm", a * work)
		"write":
			# the pen moves in small strokes along a line, lifts, dips, goes on
			var cyc := fmod(t, 7.0)
			var a := 0.0
			if cyc < 5.0:
				a = 1.4 * sin(t * 11.0) * (0.6 + 0.4 * sin(t * 2.3)) + cyc * 0.5
			elif cyc < 6.0:
				a = 2.5 * (1.0 - (cyc - 5.0)) - 3.0 * sin((cyc - 5.0) * PI)   # back along, up to the inkwell
			_rot("arm", a * work)
			head += 1.5 * sin(t * 0.9)
		"grind":
			# the pestle goes round the mortar
			var w := t * 2.6
			_rot("arm", (4.0 * sin(w)) * work)
			_move("arm", Vector2(3.0 * cos(w), 1.6 * sin(w)) * work)
			head += 1.0 * sin(w * 0.5)
		"count":
			# taps each tally as he counts, nods along, scratches a mark
			var cyc := fmod(t, 6.0)
			var a := 0.0
			if cyc < 4.0:
				a = 5.0 * max(0.0, sin(cyc * TAU * 0.9))
				head += 1.6 * max(0.0, sin(cyc * TAU * 0.9))
			else:
				a = -6.0 * sin((cyc - 4.0) / 2.0 * PI)
			_rot("arm", a * work)
		"stir", "wipe":
			var amp := float(anim.get("amp", 9.0))
			_rot("arm", amp * sin(t * float(anim.get("speed", 1.8))) * work)
			_move("arm", Vector2(0, 2.0 * cos(t * float(anim.get("speed", 1.8)) * 2.0)) * work)
		"polish":
			_rot("arm", (5.0 * sin(t * 3.2) + 2.0 * sin(t * 1.1)) * work)
			head += 2.0 * sin(t * 0.7)
		"beads":
			# a bead slips through the fingers every few breaths; the head bows to the prayer
			var cyc := fmod(t, 3.2)
			_rot("arm", (3.0 * sin(cyc / 0.4 * PI) if cyc < 0.4 else 0.0) * work)
			head += 2.5 + 1.5 * sin(t * 0.4)
	_rot("head", head)

func _ease_out(x: float) -> float:
	return 1.0 - pow(1.0 - x, 2.4)

## Sparks thrown from a work point (the sledge on the billet).
func _sparks(point: String) -> void:
	var pts: Dictionary = anim.get("points", {})
	if not pts.has(point) or fx_parent == null:
		return
	var p: Array = pts[point]
	var at := position + Vector2(p[0], p[1])
	var cp := CPUParticles2D.new()
	cp.position = at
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
