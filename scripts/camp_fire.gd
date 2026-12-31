class_name CampFire
extends Node2D
## The camp fire: a ring of stones, logs and embers (tools/art/camp_set.py), flames out of the fire simulation (scripts/fire_bed.gd; Cole: the drawn ones looked "like slices of fire moving side to side"), sparks, and the light it gives. `power` is how high it burns this moment (about 1);
## everything it lights reads it: the ground, the blanket, the company (scripts/camp_scene.gd). `level` is what it is told to burn at: 1 fed, .3 burnt low.
## Its place is the middle of the ring on the ground.
## `lamp`: no fire but the company's lantern, set down in the middle: where they only stop between two rooms and look through their things (Cole, 2026-12-24). A steadier, smaller light.

const DIR := "res://assets/art/camp/set/"
# the flames, stage px from the middle of the ring: the great one, those that stand about it, and the low ones along the front logs
const BACK := [{"at": Vector2(-58, -16), "tall": 118.0, "wide": 0.9}, {"at": Vector2(62, -18), "tall": 132.0, "wide": 0.9}, {"at": Vector2(2, -14), "tall": 236.0, "wide": 0.95, "gain": 3.4, "smoke": 0.12},
	{"at": Vector2(-24, -12), "tall": 156.0, "wide": 0.9, "torn": true, "smoke": 0.0}, {"at": Vector2(34, -12), "tall": 168.0, "wide": 0.86, "torn": true, "smoke": 0.0}]
const FRONT := [{"at": Vector2(-44, -10), "tall": 62.0, "wide": 0.95}, {"at": Vector2(16, -8), "tall": 78.0, "wide": 0.95}, {"at": Vector2(48, -18), "tall": 54.0, "wide": 0.95}]

var power := 1.0
var level := 1.0
var lamp := false
var still := false                     # Interface effects: Subtle. It burns, but hardly moves
var _beds: Array = []
var _t := 0.0
var _glow: Sprite2D
var _halo: Sprite2D
var _sparks: CPUParticles2D

func setup(J: Dictionary, lantern := false) -> CampFire:
	still = not UiFeel.full()
	_t = 40.0
	lamp = lantern
	if lamp:
		_halo = _light(Vector2(0, -40), 620.0, Color(1.0, 0.62, 0.28, 0.15))
		_ring(J, "lantern", "_s")
		_ring(J, "lantern")
		_glow = _light(Vector2(0, -38), 190.0, Color(1.0, 0.66, 0.26, 0.42))
		_light(Vector2(0, -30), 62.0, Color(1.0, 0.86, 0.55, 0.55))      # the candle behind the horn
		return self
	_halo = _light(Vector2(0, -80), 900.0, Color(1.0, 0.50, 0.18, 0.15))
	_ring(J, "hearth_back", "_s")
	_ring(J, "hearth_front", "_s")
	_ring(J, "hearth_back")
	_bed(BACK, 3)
	_ring(J, "hearth_front")
	_bed(FRONT, 8)              # small ones along the great logs
	_glow = _light(Vector2(0, -70), 330.0, Color(1.0, 0.56, 0.20, 0.34))
	if not still and DisplayServer.get_name() != "headless":
		_sparks = CPUParticles2D.new()
		_sparks.position = Vector2(0, -60)
		_sparks.amount = 22
		_sparks.lifetime = 2.6
		_sparks.preprocess = 2.0
		_sparks.randomness = 0.9
		_sparks.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
		_sparks.emission_rect_extents = Vector2(46, 20)
		_sparks.direction = Vector2(0.1, -1)
		_sparks.spread = 16.0
		_sparks.gravity = Vector2(6, -26)
		_sparks.initial_velocity_min = 40.0
		_sparks.initial_velocity_max = 120.0
		_sparks.angular_velocity_max = 90.0
		_sparks.scale_amount_min = 0.03
		_sparks.scale_amount_max = 0.12
		_sparks.texture = Vfx.DOT
		var g := Gradient.new()
		g.set_color(0, Color(1.0, 0.86, 0.45, 1.0))
		g.add_point(0.5, Color(1.0, 0.48, 0.12, 0.9))
		g.set_color(g.get_point_count() - 1, Color(0.55, 0.12, 0.03, 0.0))
		_sparks.color_ramp = g
		add_child(_sparks)
	return self

## A picture of the hearth, or (`_s`) the shadow it throws: all shadows lie under everything, the flames too.
func _ring(J: Dictionary, id: String, what := "") -> void:
	var d: Dictionary = J.get(id, {})
	if d.is_empty() or not ResourceLoader.exists(DIR + id + ".webp"):
		return
	for s in [["_s", "so", "sw"]] if what != "" else [["", "o", "w"]]:
		var p := Sprite2D.new()
		SpoilsThing._sprite(p, load(DIR + id + String(s[0]) + ".webp"), d[s[1]], d[s[2]])
		if s[0] == "_s":
			var m := ShaderMaterial.new()
			m.shader = SpoilsThing.SHADE
			p.material = m
		add_child(p)

func _bed(flames: Array, n: int) -> void:
	var b := FireBed.new().setup(flames, n)
	b.calm = still
	_beds.append(b)
	add_child(b)

func _light(at: Vector2, w: float, col: Color) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = load("res://assets/art/ui/shop/light.png")
	s.position = at
	s.scale = Vector2(w, w) / s.texture.get_size()
	var m := CanvasItemMaterial.new()
	m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	s.material = m
	s.self_modulate = col
	add_child(s)
	return s

func _process(dt: float) -> void:
	_t += minf(dt, 0.05)
	for b in _beds:
		b.tick(minf(dt, 0.05), _t)
	burn()

## The fire at this moment. A slow swell, a quicker unrest, now and then a dip as a log settles.
func burn() -> void:
	var f := 0.0
	if not still:
		f = 0.045 * sin(_t * 2.1) + 0.040 * sin(_t * 5.3 + 1.7) + 0.030 * sin(_t * 11.7 + 0.6) * sin(_t * 1.3)
		f -= 0.10 * pow(maxf(0.0, sin(_t * 0.61 + 2.0)), 18.0)
		if lamp:
			f *= 0.4
	power = level * (1.0 + f)
	for b in _beds:
		b.power = clampf(power, 0.0, 1.15)
	_glow.modulate.a = clampf(power, 0.0, 1.2)
	_halo.modulate.a = clampf(power, 0.0, 1.2)
	if _sparks != null:
		_sparks.emitting = level > 0.5
