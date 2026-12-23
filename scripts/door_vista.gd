class_name DoorVista
extends Control
## The world seen through a church door (Cole, 2026-12-04: "a rotating list of environments ... animated so they're
## moving like a living world is beyond the door"). Drawn behind the door art, whose doorway is left open
## (art/grim/hub.js, LIVE). Each visit starts on a random room of the door's world; the view drifts slowly across the
## room's painting, now and then cross-fades to another of its rooms, and carries the world's own weather (embers,
## snow, bubbles, rain, spores), a slow moving haze in the world's light and, in the storm worlds, lightning.
## Rooms are flattened far + mid paintings at 400 px high (assets/art/hub/vistas, art/grim/door_vistas.py).
## The view outlives a redraw of the church: picking a door hands every view on to the new screen as it stands
## (run_ui.gd show_hub), so nothing behind the doors jumps, and `glow` eases a door's brightness.

const HOLD_MIN := 9.0     # seconds a room is held before the next, at random within these
const HOLD_MAX := 15.0
const FADE := 2.4
const ZOOM := 1.04        # the painting a little larger than the doorway, so it can drift
const FOG := preload("res://shaders/door_fog.gdshader")
static var _noise: NoiseTexture2D
static var _light := {}

## world: [particle colour, direction (y < 0 rises), speed, amount, size, sway]; storm worlds also flash
const WEATHER := {
	"drowned": [Color(0.75, 0.92, 0.95, 0.55), Vector2(0, -1), 10.0, 18, 1.6, 6.0],      # bubbles rising
	"rime": [Color(1.0, 0.62, 0.3, 0.8), Vector2(0, -1), 14.0, 14, 1.2, 4.0],            # embers through the ice
	"foundry": [Color(1.0, 0.7, 0.3, 0.9), Vector2(0.1, -1), 26.0, 20, 1.1, 3.0],        # sparks off the anvils
	"baths": [Color(1.0, 0.95, 0.9, 0.18), Vector2(0, -1), 6.0, 10, 4.0, 8.0],           # steam
	"pits": [Color(1.0, 0.82, 0.35, 0.85), Vector2(0, -1), 18.0, 18, 1.2, 4.0],          # sulphur sparks
	"pyre": [Color(0.72, 0.55, 1.0, 0.85), Vector2(0, -1), 14.0, 18, 1.3, 5.0],          # black-fire embers
	"spire": [Color(1.0, 0.92, 0.7, 0.4), Vector2(0.3, 0.2), 4.0, 14, 1.0, 3.0],         # dust, hanging still
	"fleet": [Color(0.95, 0.97, 1.0, 0.8), Vector2(0.15, 1), 12.0, 26, 1.3, 5.0],        # snow
	"barrow": [Color(0.88, 0.9, 0.86, 0.6), Vector2(-0.1, 1), 9.0, 18, 1.2, 4.0],        # sleet
	"silence": [Color(1.0, 1.0, 1.0, 0.75), Vector2(0, 1), 6.0, 16, 1.1, 3.0],           # snow without wind
	"coast": [Color(0.8, 0.86, 0.9, 0.5), Vector2(0.35, 1), 90.0, 34, 1.0, 0.0],         # driving rain
	"hive": [Color(0.95, 0.8, 0.35, 0.75), Vector2(1, -0.2), 20.0, 10, 1.0, 14.0],       # insects
	"sky": [Color(0.78, 0.68, 1.0, 0.6), Vector2(0.2, -1), 8.0, 14, 1.2, 6.0],           # motes from the tear
	"mire": [Color(0.75, 0.95, 0.45, 0.75), Vector2(0, -0.4), 5.0, 12, 1.4, 8.0],        # marsh lights
	"garden": [Color(0.9, 0.7, 0.95, 0.6), Vector2(0.1, -0.6), 6.0, 18, 1.4, 7.0],       # spores
}
const STORMS := ["foundry", "coast", "hive", "sky"]

var world := ""
var rooms: Array = []
var at := 0
var cur: TextureRect
var glow_tw: Tween

func setup(wk: String, sz: Vector2) -> void:
	world = wk
	size = sz
	clip_contents = true
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	var bg := ColorRect.new()
	bg.color = Color(0.03, 0.025, 0.02)
	bg.size = sz
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(bg)
	for r in Data.WORLDS[wk].rooms:
		if ResourceLoader.exists("res://assets/art/hub/vistas/%s.webp" % r):
			rooms.append(r)
	rooms.shuffle()   # fresh each visit
	if rooms.is_empty():
		return
	cur = _room(rooms[0], 1.0)
	_haze()
	_weather()
	if wk in STORMS:
		_lightning()
	_next_later()

## The door's brightness (brighter when chosen), eased from what it is now; at once with `now`.
func glow(to: Color, now := false) -> void:
	if glow_tw != null and glow_tw.is_valid():
		glow_tw.kill()
	if now:
		modulate = to
		return
	glow_tw = create_tween()
	glow_tw.tween_property(self, "modulate", to, 0.45).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)

func _room(r: String, alpha: float) -> TextureRect:
	var t := TextureRect.new()
	t.texture = load("res://assets/art/hub/vistas/%s.webp" % r)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	var s := size.y * ZOOM / float(t.texture.get_height())
	t.size = Vector2(t.texture.get_width() * s, size.y * ZOOM)
	t.position.y = -size.y * (ZOOM - 1.0) * 0.6
	t.modulate = Color(1.1, 1.06, 1.0, alpha)
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(t)
	move_child(t, 1)   # over the dark ground, under the haze and the weather
	_drift(t)
	return t

## A slow walk across the room's painting, from one side of its middle to the other and back, never resting.
func _drift(t: TextureRect) -> void:
	var span := t.size.x
	var a := -(span * randf_range(0.40, 0.46) - size.x / 2.0)   # the middle of the painting stays in the doorway
	var b := -(span * randf_range(0.54, 0.60) - size.x / 2.0)
	if randf() < 0.5:
		var c := a
		a = b
		b = c
	t.position.x = a
	var d := randf_range(26.0, 38.0)
	var tw := t.create_tween().set_loops()
	tw.tween_property(t, "position:x", b, d).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	tw.tween_property(t, "position:x", a, d).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)

func _next_later() -> void:
	if rooms.size() < 2:
		return
	get_tree().create_timer(randf_range(HOLD_MIN, HOLD_MAX)).timeout.connect(func():
		if not is_inside_tree():
			return
		at = (at + 1) % rooms.size()
		var old := cur
		cur = _room(rooms[at], 0.0)
		move_child(cur, get_children().find(old) + 1)
		# the new room comes up over the old one, which stays whole beneath it: fading both let the dark through halfway
		cur.create_tween().tween_property(cur, "modulate:a", 1.0, FADE).set_trans(Tween.TRANS_SINE) \
			.set_ease(Tween.EASE_IN_OUT).finished.connect(old.queue_free)
		_next_later())

## A haze in the world's own light, drifting slowly across the doorway.
func _haze() -> void:
	if _noise == null:
		_noise = NoiseTexture2D.new()
		_noise.width = 128
		_noise.height = 128
		_noise.seamless = true
		var fn := FastNoiseLite.new()
		fn.frequency = 0.03
		_noise.noise = fn
	if _light.is_empty() and FileAccess.file_exists("res://assets/art/hub/vistas/light.json"):
		_light = JSON.parse_string(FileAccess.get_file_as_string("res://assets/art/hub/vistas/light.json"))
	var fog := ColorRect.new()
	fog.size = size
	fog.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var m := ShaderMaterial.new()
	m.shader = FOG
	m.set_shader_parameter("noise", _noise)
	var col := Color(String(_light.get(world, "#c8c0b0")))
	col = Color.from_hsv(col.h, minf(col.s * 2.5, 0.6), col.v)   # the world's light, not a grey average of it
	m.set_shader_parameter("tint", Color(col.r, col.g, col.b, 0.18 if world == "baths" else 0.08))
	m.set_shader_parameter("speed", randf_range(0.010, 0.018))
	m.set_shader_parameter("seed", randf() * 10.0)
	fog.material = m
	add_child(fog)

func _weather() -> void:
	var w: Array = WEATHER.get(world, [])
	if w.is_empty():
		return
	var p := CPUParticles2D.new()
	var dir: Vector2 = w[1]
	var rising := dir.y < 0.0
	p.position = Vector2(size.x / 2.0, size.y + 4.0 if rising else -4.0)
	if world == "hive":
		p.position = Vector2(-4.0, size.y * 0.5)
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	p.emission_rect_extents = Vector2(size.x * 0.6, 2) if world != "hive" else Vector2(2, size.y * 0.4)
	p.amount = int(w[3])
	var speed: float = w[2]
	p.lifetime = (size.y + 20.0) / max(4.0, speed * absf(dir.normalized().y) if world != "hive" else speed)
	p.preprocess = p.lifetime
	p.direction = dir.normalized()
	p.spread = 8.0 if world == "coast" else 18.0
	p.gravity = Vector2.ZERO
	p.initial_velocity_min = speed * 0.7
	p.initial_velocity_max = speed * 1.3
	p.scale_amount_min = float(w[4]) * 0.7
	p.scale_amount_max = float(w[4]) * 1.4
	p.color = w[0]
	var sway: float = w[5]
	if sway > 0.0:   # a lazy side-to-side wander
		p.tangential_accel_min = -sway
		p.tangential_accel_max = sway
	if world == "coast":   # rain as streaks: a thin line texture, turned along its fall
		var g := GradientTexture2D.new()
		g.width = 1
		g.height = 7
		g.gradient = Gradient.new()
		g.gradient.set_color(0, Color(1, 1, 1, 0))
		g.gradient.set_color(1, Color(1, 1, 1, 1))
		g.fill_to = Vector2(0, 1)
		p.texture = g
		p.particle_flag_align_y = true
	else:
		var color_ramp := Gradient.new()   # each mote fades in and out
		color_ramp.set_color(0, Color(1, 1, 1, 0))
		color_ramp.add_point(0.2, Color(1, 1, 1, 1))
		color_ramp.add_point(0.8, Color(1, 1, 1, 1))
		color_ramp.set_color(color_ramp.get_point_count() - 1, Color(1, 1, 1, 0))
		p.color_ramp = color_ramp
	add_child(p)

## Lightning in the storm worlds: now and then the whole view flashes white and falls back.
func _lightning() -> void:
	var fl := ColorRect.new()
	fl.color = Color(0.92, 0.94, 1.0)
	fl.size = size
	fl.modulate.a = 0.0
	fl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(fl)
	# the next strike waits on a timer of our own, freed with the view (a scene-tree timer outlived a closed door
	# screen and called back into it)
	var wait := Timer.new()
	wait.one_shot = true
	add_child(wait)
	wait.timeout.connect(func():
		var tw := fl.create_tween()
		tw.tween_property(fl, "modulate:a", 0.28, 0.04)
		tw.tween_property(fl, "modulate:a", 0.05, 0.08)
		tw.tween_property(fl, "modulate:a", 0.2, 0.05)
		tw.tween_property(fl, "modulate:a", 0.0, 0.45)
		wait.start(randf_range(4.0, 11.0)))
	wait.start(randf_range(1.0, 6.0))
