class_name MerchantMan
extends Node2D
## The wandering merchant himself (Cole, 2026-12-23): bent under the door he travels by, a coat of many worlds, and inside it ribs, a backbone and his stock, with the world he sits in shining
## through him. Two pictures: `fig` as you come up to his table, `table` once the eye is over it. Drawn by tools/art/merchant/man.py; put together and moved by shaders/merchant_man.gdshader.
## Before the table lies only what he has on it: hands and cuffs are a second node (`hands`), with their shadow on the cloth.

const DIR := "res://assets/art/merchant/man/"
const SHADER := preload("res://shaders/merchant_man.gdshader")
const SHADE := preload("res://shaders/merchant_shade.gdshader")
const WORLDS := ["drowned", "rime", "foundry", "baths", "pits", "pyre", "spire", "fleet", "barrow", "silence", "coast", "hive", "sky", "mire", "garden"]

var world := "drowned"
var hands: Node2D                 # goes over the table; the body under it
var look := {}                    # "fig" / "table": {rect, body, front, shade, dress}
var mats: Array = []
var still := false                # no motion of his own
var clock := 0.0

static func there() -> bool:
	return ResourceLoader.exists(DIR + "fig.webp") and ResourceLoader.exists(DIR + "table.webp")

func setup(w: String, energy: Array, tint: Color) -> MerchantMan:
	world = w
	still = bool(UiStyle.settings.get("reduced_motion", false))
	hands = Node2D.new()
	for v in ["fig", "table"]:
		var J: Dictionary = Lighting._json(DIR + v + ".json")
		if J.is_empty():
			continue
		var r := Rect2(J.rect[0], J.rect[1], J.rect[2], J.rect[3])
		var a := {"rect": r, "mid": r.get_center()}
		a.body = _part(self, v, r, J, energy, tint, false)
		if v == "fig" and ResourceLoader.exists(DIR + "dress_%s.webp" % w):
			var D: Dictionary = Lighting._json(DIR + "dress.json")
			a.dress = _part(self, "dress_" + w, Rect2(D.rect[0], D.rect[1], D.rect[2], D.rect[3]), {}, energy, tint, false)
		var sh := _sprite(hands, v + "_f", r)
		var sm := ShaderMaterial.new()
		sm.shader = SHADE
		sh.material = sm
		a.shade = sh
		a.front = _part(hands, v, r, J, energy, tint, true)
		look[v] = a
	place("fig", 1.0, Vector2.ZERO, 1.0, Vector2.ZERO)
	place("table", 0.0, Vector2.ZERO, 1.0, Vector2.ZERO)
	return self

func _sprite(on: Node, pic: String, r: Rect2) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = load(DIR + pic + ".webp")
	s.centered = false
	s.position = r.position
	s.scale = r.size / s.texture.get_size()
	s.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	on.add_child(s)
	return s

func _part(on: Node, pic: String, r: Rect2, J: Dictionary, energy: Array, tint: Color, front: bool) -> Sprite2D:
	var s := _sprite(on, pic, r)
	var m := ShaderMaterial.new()
	m.shader = SHADER
	m.set_shader_parameter("light_tex", load(DIR + pic + "_l.webp"))
	m.set_shader_parameter("tint", Vector3(tint.r, tint.g, tint.b))
	m.set_shader_parameter("px", r.size)
	m.set_shader_parameter("glowing", 0.0 if J.is_empty() or front else 1.0)
	m.set_shader_parameter("front", 1.0 if front else 0.0)
	if not J.is_empty():
		m.set_shader_parameter("glow_tex", load(DIR + pic + "_g.webp"))
		m.set_shader_parameter("front_tex", load(DIR + pic + "_f.webp"))
		for k in ["gap", "ribs", "hood"]:
			m.set_shader_parameter("r_" + k, Vector4(J[k][0], J[k][1], J[k][2], J[k][3]))
	light(m, world, energy)
	s.material = m
	mats.append(m)
	return s

## The colour and the behaviour of a world's light, for any material that includes merchant_energy.gdshaderinc.
static func light(m: ShaderMaterial, w: String, energy: Array) -> void:
	m.set_shader_parameter("kind", maxi(WORLDS.find(w), 0))
	m.set_shader_parameter("hi", Color(energy[0]))
	m.set_shader_parameter("lo", Color(energy[1]))

func _process(dt: float) -> void:
	if still:
		return
	clock += dt
	for m in mats:
		m.set_shader_parameter("clock", clock)
		m.set_shader_parameter("breath", sin(clock * 1.25))

## One of his pictures: how much of it, how far from its place and how large (about `pivot`, stage px).
func place(v: String, alpha: float, by: Vector2, k: float, pivot: Vector2) -> void:
	if not look.has(v):
		return
	var a: Dictionary = look[v]
	for q in ["body", "dress", "shade", "front"]:
		if not a.has(q):
			continue
		var s: Sprite2D = a[q]
		if not s.has_meta("at"):
			s.set_meta("at", s.position)
			s.set_meta("k", s.scale)
		s.visible = alpha > 0.003
		s.modulate.a = alpha
		s.position = pivot + ((s.get_meta("at") as Vector2) - pivot) * k + by
		s.scale = (s.get_meta("k") as Vector2) * k
