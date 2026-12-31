class_name FireBed
extends Node2D
## A fire that stays: several flames out of the gas simulation (tools/fx/gas_sim.py, shaders/fx_fire) standing on one bed, each at its own place in the film of it, so no two
## lick alike and none repeats beside itself. The camp fire and the fires painted into the fight rooms (scripts/room_alive.gd) are made of it.
## flames: [{at: Vector2, tall: px, wide: 1, torn: false (one that is torn along instead of licking up from its root), hue, rate}]
## or, for a fire on a bed of logs or coals, whole beds of it: {at, bed: how wide it burns, px, high: 1}: in those the tongues die and spring up elsewhere, so nothing keeps its place.

const KEEP := 48.0
var power := 1.0          # how high it burns
var calm := false         # Interface effects: Subtle: it burns slowly
var shine: Sprite2D = null      # its light on what is about it, if it stands in a room
var _f: Array = []

func setup(flames: Array, seed_ := 1) -> FireBed:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_
	for q in flames:
		var torn: bool = q.get("torn", false)
		var bed: bool = q.has("bed")
		var foot := 0.965 if bed else (0.86 if torn else 0.905)
		var tall: float = q.get("tall", 0.0)
		var size := Vector2(tall * float(q.get("wide", 1.0)), tall * 2.0) * (1.0 if torn else 0.9)
		if bed:
			size = Vector2(1.0, 234.0 / 204.0 * float(q.get("high", 1.0))) * float(q.bed) * 1.36
		var r := Elements.quad(self, Elements.FIRE, q.at, size, Vector2(0.5, foot))
		r.set_meta("no_flair", true)
		var m: ShaderMaterial = r.material
		Elements.sheet(m, "bed" if bed else ("comet" if torn else "hold"))
		m.set_shader_parameter("crisp", float(q.get("crisp", 0.75)))
		m.set_shader_parameter("root_v", foot)
		m.set_shader_parameter("root_soft", float(q.get("soft", 0.0 if bed else 1.0)))
		m.set_shader_parameter("hue", float(q.get("hue", 0.0)))
		m.set_shader_parameter("smoke", float(q.get("smoke", 0.18)))
		m.set_shader_parameter("gain", float(q.get("gain", 2.6)))
		r.scale.x = 1.0 if rng.randf() < 0.5 else -1.0
		_f.append({"r": r, "m": m, "f": fposmod(float(q.phase), 1.0) * KEEP * 2.0 if q.has("phase") else rng.randf() * (KEEP * 2.0 if bed else KEEP), "bed": bed, "rate": float(q.get("rate", rng.randf_range(23.0, 29.0))), "s": rng.randf() * 9.0, "sx": r.scale.x})
	return self

## It stands in a painted room, `far` metres off: what is nearer hides it.
func in_room(map: Texture2D, far: float) -> void:
	for q in _f:
		q.m.set_shader_parameter("in_room", true)
		q.m.set_shader_parameter("move_map", map)
		q.m.set_shader_parameter("stands", far)

func tick(dt: float, t: float) -> void:
	if shine != null:
		shine.modulate.a = 0.80 + 0.16 * sin(t * 9.7 + position.x) * sin(t * 3.1) + 0.10 * sin(t * 21.0)
	for q in _f:
		q.f += dt * float(q.rate) * (0.4 if calm else 1.0)
		var m: ShaderMaterial = q.m
		m.set_shader_parameter("frame", fmod(q.f, KEEP * 100.0))
		# each has its own breath: it rises, sinks back, and now and then leaps
		if q.bed:      # a bed of it has its rise and fall in itself
			(q.r as ColorRect).scale = Vector2(float(q.sx) * lerpf(0.72, 1.0, clampf(power, 0.0, 1.2)), maxf(power, 0.05))
			m.set_shader_parameter("fade", clampf(0.55 + 0.6 * power, 0.0, 1.0))
			continue
		var k := power * (0.94 + 0.07 * sin(t * 1.7 + q.s) + 0.05 * sin(t * 4.1 + q.s * 2.3) + 0.12 * pow(maxf(0.0, sin(t * 0.73 + q.s * 1.9)), 12.0))
		(q.r as ColorRect).scale = Vector2(float(q.sx) * lerpf(0.72, 1.0, clampf(k, 0.0, 1.2)), maxf(k, 0.05))
		m.set_shader_parameter("fade", clampf(0.55 + 0.6 * power, 0.0, 1.0))
