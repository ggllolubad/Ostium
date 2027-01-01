class_name RoomSea
extends ColorRect
## The sea of a coast room (2026-12-31; Cole: "moving water instead of still water", and no drawing is bent). The painted sea is covered by one that is worked out in the room's own
## space (shaders/room_sea.gdshader). data: "sea" in data/rooms/<room>_move.json, made by tools/art/room_sea.py. RoomAlive makes it, keeps its time and frees it.

const SH := preload("res://shaders/room_sea.gdshader")
const RIPPLES := preload("res://assets/fx/ripples.png")
const FOAM := preload("res://scripts/room_foam.gd")
const FOAM_SH := preload("res://shaders/room_foam.gdshader")
var data := {}
var _m: ShaderMaterial
var _foam: SubViewport      # the breaker's white water, in a picture of its own

static func of(room: String, d: Dictionary) -> RoomSea:
	var z := "res://assets/art/rooms/%s_seaz.webp" % room
	if not ResourceLoader.exists(z):
		return null
	var s := RoomSea.new()
	s.data = d
	s.mouse_filter = Control.MOUSE_FILTER_IGNORE
	s.set_meta("no_flair", true)
	s.position = Vector2(0.0, float(d.rows[0]) * 470.0 / 480.0)
	s.size = Vector2(1480.0, (float(d.rows[1]) - float(d.rows[0])) * 470.0 / 480.0)
	s._m = RoomLight.material(SH)
	s.material = s._m
	s._m.set_shader_parameter("depth", load(z))
	var p := "res://assets/art/rooms/%s_sea.webp" % room
	s._m.set_shader_parameter("plate", load(p) if d.get("plate", false) and ResourceLoader.exists(p) else _clear())
	s._m.set_shader_parameter("ripples", RIPPLES)
	s._m.set_shader_parameter("box", Vector4(0.0, d.rows[0], 1480.0, float(d.rows[1]) - float(d.rows[0])))
	for k in ["swell", "tall", "breaker", "runup"]:
		if d.has(k):
			s._m.set_shader_parameter(k, _v4(d[k]))
	for k in ["level", "slant", "ragged", "wild", "awash", "froth", "pen", "glitter"]:
		if d.has(k):
			s._m.set_shader_parameter(k, float(d[k]))
	s._m.set_shader_parameter("far_z", float(d.far))
	s._m.set_shader_parameter("bright", Vector4(d.bright[0], d.bright[1], d.bright[2], 0.0))
	for k in ["deep", "thin", "pale", "white", "air", "airz", "calm", "shade"]:
		if d.has(k):
			s._m.set_shader_parameter(k, Vector3(d[k][0], d[k][1], d[k][2]))
	for k in ["under", "melt"]:
		if d.has(k):
			s._m.set_shader_parameter(k, Vector2(d[k][0], d[k][1]))
	if d.has("breaker"):
		s._foam = FOAM.new()
		s._foam.build(d, FOAM_SH, RIPPLES, Gfx.particles(int(d.get("handfuls", 26000))))
		s.add_child(s._foam)
		s._m.set_shader_parameter("heaps", s._foam.get_texture())
		s._m.set_shader_parameter("foamy", 1.0)
	return s

static func _v4(a: Array) -> Vector4:
	return Vector4(a[0], a[1], a[2], a[3])

static func _clear() -> Texture2D:
	var im := Image.create(2, 2, false, Image.FORMAT_RGBA8)
	im.fill(Color(0, 0, 0, 0))
	return ImageTexture.create_from_image(im)

func tick(t: float) -> void:
	_m.set_shader_parameter("now", t)
	if _foam != null:
		_foam.tick(t)
