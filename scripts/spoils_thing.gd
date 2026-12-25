class_name SpoilsThing
extends Node2D
## A thing lying on the floor after a fight: a solid seen from above and its own shadow (tools/art/spoils_things.py), in the light of the place it lies at. Lifted a little under the pointer.
## A relic or flask that has no solid yet is its icon, laid flat.

const DIR := "res://assets/art/spoils/things/"
const SHADE := preload("res://shaders/table_shadow.gdshader")
static var _map := {}

var pic: Sprite2D
var shade: Sprite2D
var k := 1.0
var lift := 0.0: set = _set_lift
var _tw: Tween
var _at := Vector2.ZERO

## How tall and wide it is on the stage at size 1.
static func extent(id: String) -> Vector2:
	return Vector2(_map[id].w[0], _map[id].w[1]) if known(id) else Vector2(124, 124)

## How far its picture's middle lies above (less than 0) or below the place it stands at, at size 1.
static func mid(id: String) -> float:
	return float(_map[id].o[1]) + float(_map[id].w[1]) * 0.5 if known(id) else 0.0

static func known(id: String) -> bool:
	if _map.is_empty():
		_map = Lighting._json(DIR + "things.json")
	return _map.has(id) and ResourceLoader.exists(DIR + id + ".webp")

func lay(id: String, at: Vector2, size_k: float, turn: float, light: Color, shadows: Node2D) -> void:
	k = size_k
	_at = at
	position = at
	shade = Sprite2D.new()
	pic = Sprite2D.new()
	if known(id):
		var d: Dictionary = _map[id]
		_sprite(pic, load(DIR + id + ".webp"), d.o, d.w)
		_sprite(shade, load(DIR + id + "_s.webp"), d.so, d.sw)
		var m := ShaderMaterial.new()
		m.shader = SHADE
		shade.material = m
	else:
		var t := UiStyle.icon(id)
		_sprite(pic, t, [-62, -62], [124, 124])
		_sprite(shade, t, [-56, -54], [124, 124])
		shade.modulate = Color(0, 0, 0, 0.55)
	pic.modulate = light
	rotation = deg_to_rad(turn)
	scale = Vector2(k, k)
	shadows.add_child(shade)
	add_child(pic)
	_follow()

static func _sprite(s: Sprite2D, t: Texture2D, o: Array, w: Array) -> void:
	s.texture = t
	s.centered = false
	s.offset = Vector2.ZERO
	s.set_meta("o", Vector2(o[0], o[1]))
	s.position = Vector2(o[0], o[1])
	s.set_meta("s", Vector2(w[0], w[1]) / t.get_size())
	s.scale = s.get_meta("s")
	s.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS

## Moved with the ground it lies on, as the eye moves.
func put(at: Vector2, size_k: float) -> void:
	_at = at
	k = size_k
	position = at
	scale = Vector2(k, k)
	_follow()

func _follow() -> void:
	if shade == null:
		return
	shade.transform = Transform2D(rotation, scale, 0.0, _at) * Transform2D(0.0, shade.get_meta("s"), 0.0, shade.get_meta("o"))

func _set_lift(v: float) -> void:
	lift = v
	position = _at + Vector2(-2, -11) * v
	if shade != null and shade.material != null:
		(shade.material as ShaderMaterial).set_shader_parameter("lift", v)

func raise(up: bool) -> void:
	_new_tween().tween_property(self, "lift", 1.0 if up else 0.0, 0.12).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)

func _new_tween() -> Tween:
	if _tw != null and _tw.is_valid():
		_tw.kill()
	_tw = create_tween()
	return _tw

func glide(to: Vector2, size_k: float, light: Color, dur := 0.35, hop := 1.0) -> void:
	var a := _at
	var k0 := k
	var tw := _new_tween()
	tw.tween_method(func(t: float):
		_at = a.lerp(to, t)
		k = lerpf(k0, size_k, t)
		scale = Vector2(k, k)
		lift = sin(t * PI) * hop
		_follow(), 0.0, 1.0, dur).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN_OUT)
	tw.parallel().tween_property(pic, "modulate", light, dur)

func vanish(dur := 0.12) -> void:
	var tw := _new_tween()
	tw.tween_property(self, "modulate:a", 0.0, dur)
	tw.parallel().tween_property(shade, "modulate:a", 0.0, dur)
	tw.tween_callback(func():
		if is_instance_valid(shade):
			shade.queue_free()
		queue_free())
