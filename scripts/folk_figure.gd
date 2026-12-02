class_name FolkFigure
extends Node2D
## One of the garth's townsfolk (2026-12-02): drawn in parts by the art pipeline (grim/folk.js -> assets/art/hub/garth/
## folk/), standing at a place in the garth (metres, garth camera) and living there: walkers pace a stretch of path and
## turn at its ends, workers sweep or dig, the sick breathe, the beggars hold out their bowls, the old cough.

const DIR := "res://assets/art/hub/garth/folk/"

var parts := {}        # name -> Sprite2D
var pivots := {}
var anim := {}
var spec := {}         # its entry in folk.json: name, X, Z, flip, walk, speed
var X := 0.0
var facing := -1.0     # -1 left (as drawn), 1 right
var scale_k := 1.0     # sprite px -> screen px at its depth
var feet_px := Vector2.ZERO
var t0 := 0.0
var pause := 0.0
var hop := {}          # a sweeper's step along the path: {from, to, t}
var body: Node2D

static func make(fig: Dictionary, s: Dictionary, occ: Texture2D = null) -> FolkFigure:
	var k := FolkFigure.new()
	k.spec = s
	k.anim = fig.get("anim", {})
	k.X = float(s.X)
	k.facing = 1.0 if s.get("flip", false) else -1.0
	var Z := float(s.Z)
	k.scale_k = (Lighting.cam.y / Z) * 1.62 / float(fig.figure_px)
	k.feet_px = Vector2(fig.feet[0], fig.feet[1])
	k.t0 = float(absi(hash(str(s))) % 1000) / 100.0
	k.body = Node2D.new()
	k.add_child(k.body)
	for p in fig.parts:
		var sp := Sprite2D.new()
		sp.centered = false
		sp.texture = Lighting.tex_at(DIR + p.png)
		var pv: Vector2 = Vector2.ZERO if p.pivot == null else Vector2(p.pivot[0], p.pivot[1])
		sp.offset = -pv
		sp.position = pv
		Lighting.light_sprite(sp, Lighting.tex_at(DIR + String(p.png).replace(".png", "_n.png")), Z, false)
		if occ:
			(sp.material as ShaderMaterial).set_shader_parameter("occ_map", occ)
			(sp.material as ShaderMaterial).set_shader_parameter("has_occ", true)
		k.body.add_child(sp)
		k.parts[p.name] = sp
		k.pivots[p.name] = pv
	k._place()
	return k

## Where the feet stand on screen for the current X (garth camera: x = cx + f X / Z, y = horizon + f eye / Z).
func _place() -> void:
	var Z := float(spec.Z)
	var c: Vector4 = Lighting.cam
	var at := Vector2(c.w + c.y * X / Z, c.z + c.y * c.x / Z)
	scale = Vector2(scale_k * -facing, scale_k)
	position = at
	body.position = -feet_px
	# the lit shader flips a sprite's normals when it is drawn mirrored
	for n in parts:
		var m := parts[n].material as ShaderMaterial
		if m:
			m.set_shader_parameter("flip_h", facing > 0)

func _rot(n: String, deg: float) -> void:
	if parts.has(n):
		parts[n].rotation_degrees = deg

func _move(n: String, d: Vector2) -> void:
	if parts.has(n):
		parts[n].position = pivots[n] + d

func _process(delta: float) -> void:
	var t := Time.get_ticks_msec() / 1000.0 + t0
	var loop := String(anim.get("loop", ""))
	var walk: Array = spec.get("walk", [])
	var still: bool = spec.get("still", false)
	var bob := 0.0
	if loop == "walk" and not walk.is_empty() and not still:
		if pause > 0.0:
			pause -= delta
			_rot("leg_f", 0.0)
			_rot("leg_n", 0.0)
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
			var a := 15.0 * sin(w)
			_rot("leg_f", a)
			_rot("leg_n", -a)
			bob = absf(sin(w)) * 5.0
			_rot("yoke", 2.5 * sin(w))
			_rot("sack", 1.5 * sin(w))
			_rot("arm", 6.0 * sin(w) if anim.get("staff", false) else 0.0)
			_rot("head", 1.5 * sin(w * 2.0))
		_place()
	else:
		match loop:
			"walk":
				_rot("head", 2.0 * sin(t * 0.5))
			"sweep":
				var a := 9.0 * sin(t * 2.4)
				_rot("arm", a)
				_rot("head", 1.5 * sin(t * 1.2))
				if not walk.is_empty():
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
						bob = sin(clampf(hop.t, 0.0, 1.0) * PI) * 4.0
						if hop.t >= 1.0:
							hop = {}
						_place()
			"dig":
				var u := fmod(t, 3.4) / 3.4
				var push := smoothstep(0.0, 0.25, u) * (1.0 - smoothstep(0.45, 0.6, u))
				var lever := smoothstep(0.5, 0.65, u) * (1.0 - smoothstep(0.8, 1.0, u))
				_move("arm", Vector2(0, 10.0 * push))
				_rot("arm", 7.0 * lever)
				_rot("head", 3.0 * push - 2.0 * lever)
			"beg":
				var u := fmod(t, 7.0)
				_rot("arm", -5.0 * (sin(clampf((u - 5.0) / 2.0, 0.0, 1.0) * PI)))
				_rot("head", 2.0 * sin(t * 0.4) + 3.0 * sin(clampf((u - 5.0) / 2.0, 0.0, 1.0) * PI))
			"cough":
				var u := fmod(t, 9.0)
				var c := 0.0
				if u < 1.2:
					c = absf(sin(u / 1.2 * PI * 3.0))
				_rot("head", -4.0 * c + 1.0 * sin(t * 0.6))
				bob = -2.0 * c
				_rot("arm", 1.0 * sin(t * 0.8))
			"pray":
				_rot("head", 2.5 * sin(t * 0.45))
				_rot("arm", 1.2 * sin(t * 0.45 + 0.6))
			"breathe":
				_move("chest", Vector2(0, -1.6 * (0.5 + 0.5 * sin(t * 1.1))))
				_rot("head", 1.2 * sin(t * 0.3))
	body.position = -feet_px + Vector2(0, -bob)
