class_name CampThing
extends Node2D
## A thing on the camp's blanket: its picture and its own shadow (three layers of tools/art/items3d/shoot.py), lying at a place of the ground in metres, so it stays there while the eye moves.
## Pictures: assets/art/camp/set (seen from the fire's side, `far`, or leaning over, `near`), else the floor's things (assets/art/spoils/things), which are seen from nearly the same height as `near`.

const LIT := preload("res://shaders/camp_thing.gdshader")
const SHADE := preload("res://shaders/table_shadow.gdshader")

var id := ""
var at := Vector3.ZERO                 # its place, metres
var from: TableSet.Cam                 # the eye its picture was made for
var home: TableSet.Cam                 # the eye it is meant to be seen from: what is pressed or set on it is measured there, wherever the eye is on its way
var k := 1.0
var pic: Sprite2D
var shade: Sprite2D
var tint := Color.WHITE
var box := Rect2()                     # its picture round its place at size 1, stage px
var lift := 0.0: set = _set_lift
var _pos := Vector2.ZERO
var _tw: Tween
var _lit: ShaderMaterial

static func known(which: String, near: bool) -> bool:
	return (CampScene.table().has(which) or CampScene.table().has("far_" + which)) if not near else (CampScene.table().has("near_" + which) or SpoilsThing.known(which))

func lay(which: String, near: bool, place: Vector3, eye: TableSet.Cam, size_k: float, turn: float, shadows: Node2D) -> CampThing:
	id = which
	at = place
	from = eye
	k = size_k
	rotation = deg_to_rad(turn)
	pic = Sprite2D.new()
	shade = Sprite2D.new()
	var T := CampScene.table()
	var d: Dictionary = {}
	var p := ""
	if not near and not T.has(which) and T.has("far_" + which):          # the company's own gear, as the eye at the fire sees it
		p = CampScene.DIR + "far_" + which
		d = T["far_" + which]
	elif T.has(("near_" if near else "") + which):
		p = CampScene.DIR + ("near_" if near else "") + which
		d = T[("near_" if near else "") + which]
	elif SpoilsThing.known(which):
		p = SpoilsThing.DIR + which
		d = SpoilsThing._map[which]
	if p != "" and ResourceLoader.exists(p + ".webp"):
		SpoilsThing._sprite(pic, load(p + ".webp"), d.o, d.w)
		SpoilsThing._sprite(shade, load(p + "_s.webp"), d.so, d.sw)
		var m := ShaderMaterial.new()
		m.shader = SHADE
		shade.material = m
		box = Rect2(d.o[0], d.o[1], d.w[0], d.w[1])
	else:
		SpoilsThing._sprite(pic, UiStyle.icon(which) if UiStyle.icon(which) != null else UiStyle.icon("n_camp"), [-62, -62], [124, 124])
		SpoilsThing._sprite(shade, pic.texture, [-56, -54], [124, 124])
		shade.modulate = Color(0, 0, 0, 0.55)
		box = Rect2(-62, -62, 124, 124)
	_lit = ShaderMaterial.new()
	_lit.shader = LIT
	pic.material = _lit
	shadows.add_child(shade)
	add_child(pic)
	see(eye)
	return self

## Where the eye `c` sees it.
func see(c: TableSet.Cam) -> void:
	_pos = c.see(at)
	var s := k * c.scale_at(at) / from.scale_at(at)
	scale = Vector2(s, s)
	_place()

func _place() -> void:
	position = _pos + Vector2(-2, -12) * lift * scale.x
	if shade != null:
		shade.transform = Transform2D(rotation, scale, 0.0, _pos) * Transform2D(0.0, shade.get_meta("s"), 0.0, shade.get_meta("o"))

func _set_lift(v: float) -> void:
	lift = v
	_place()
	if shade != null and shade.material != null:
		(shade.material as ShaderMaterial).set_shader_parameter("lift", v)

func raise(up: bool) -> void:
	if _tw != null and _tw.is_valid():
		_tw.kill()
	_tw = create_tween()
	_tw.tween_property(self, "lift", 1.0 if up else 0.0, 0.12).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)

## How it is lit now: the place's colour, the fire's height, and whether it is of any use.
func light(tone: Color, power: float, dull := false) -> void:
	var f := 0.55 + 0.45 * power
	var c := Color(tone.r * tint.r * f, tone.g * tint.g * f, tone.b * tint.b * f) * (1.0 + 0.12 * lift)
	if dull:
		var g := c.get_luminance()
		c = c.lerp(Color(g, g, g), 0.5) * 0.52
	pic.modulate = Color(c.r, c.g, c.b, 1.0)
	_lit.set_shader_parameter("edge", 0.0 if dull else rim * power)

## Where the fire is, stage px; `strong`: how much of an edge it gives.
var rim := 0.0
func toward(fire: Vector2, strong: float) -> void:
	rim = strong
	_lit.set_shader_parameter("to_fire", ((fire - _pos).normalized()).rotated(-rotation))

## Its picture on the stage, as it lies once the eye is where it is meant to be seen from.
func rect() -> Rect2:
	var h := home if home != null else from
	var s := k * h.scale_at(at) / from.scale_at(at)
	return Rect2(h.see(at) + box.position * s, box.size * s)

## The stage px of a point of its picture (0..1 across and down), seen from there.
func spot(q: Vector2) -> Vector2:
	var h := home if home != null else from
	return h.see(at) + ((box.position + box.size * q) * k * h.scale_at(at) / from.scale_at(at)).rotated(rotation)

func alpha(a: float) -> void:
	modulate.a = a
	shade.modulate.a = a * (0.55 if shade.material == null else 1.0)

func gone() -> void:
	if is_instance_valid(shade):
		shade.queue_free()
	queue_free()
