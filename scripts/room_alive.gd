class_name RoomAlive
extends Control
## What moves in the painted fight rooms by itself (Cole, 2026-12-31: "areas that have, say, a water stream going through them show moving water instead of still
## water"). data/rooms/<room>_move.json and assets/art/rooms/<room>_move.webp say what is water in the picture, which way it runs and what else stirs; they are made from
## the room's own model by tools/art/room_move.py. The painted layers draw it themselves (shaders/room_move.gdshaderinc); this node keeps its time, lets drops fall
## and tells the water where it has been struck. A room without the file stands as it is painted.

const ROOM := Vector2(1480, 480)
const RIPPLES := preload("res://assets/fx/ripples.png")
const RINGS := 8

static var here: RoomAlive

var data := {}
var _mats: Array[ShaderMaterial] = []
var _t := 0.0
var _drips: Array = []      # {at: Vector2 (metres), from, every, next, fall: seconds it has been falling (< 0: not yet)}
var _rings: Array = []      # {at, t, k}
var _was := false
var _boil := 0.0
var _floor: ShaderMaterial      # the strip the figures are mirrored in

func _init() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	set_meta("no_flair", true)
	here = self

## `layers`: [[TextureRect, first row, last row]] of the painting that can hold water, the upper one first. Call after their materials are set.
func set_room(room: String, layers: Array, floor_mat: ShaderMaterial = null) -> void:
	_floor = floor_mat
	if _floor != null:
		_floor.set_shader_parameter("move_on", false)
	data = {}
	_mats.clear()
	_drips.clear()
	_rings.clear()
	visible = false
	var path := "res://data/rooms/%s_move.json" % room
	var pic := "res://assets/art/rooms/%s_move.webp" % room
	if not FileAccess.file_exists(path) or not ResourceLoader.exists(pic) or OS.get_environment("OSTIUM_FLAT") != "" or OS.get_environment("OSTIUM_STILL") != "":
		return
	var d = JSON.parse_string(FileAccess.get_file_as_string(path))
	if not d is Dictionary:
		return
	var flow := StageLight._half(d.map)
	if flow == null:
		return
	data = d
	visible = true
	for i in layers.size():
		var l: TextureRect = layers[i][0]
		var m := l.material as ShaderMaterial
		if not l.visible or l.texture == null or m == null:
			continue
		var o: Array = layers[1 - i] if layers.size() == 2 else layers[i]
		m.set_shader_parameter("move_on", true)
		m.set_shader_parameter("move_map", load(pic))
		m.set_shader_parameter("flow_map", flow)
		m.set_shader_parameter("ripples", RIPPLES)
		m.set_shader_parameter("rows", Vector2(layers[i][1], layers[i][2]))
		m.set_shader_parameter("own_tex", l.texture)
		m.set_shader_parameter("next_tex", (o[0] as TextureRect).texture)
		m.set_shader_parameter("next_rows", Vector2(o[1], o[2]))
		m.set_shader_parameter("run", float(d.get("stream", {}).get("speed", 0.0)))
		for k in ["chop", "glint", "foam", "shimmer", "rain", "gust"]:
			if d.has(k):
				m.set_shader_parameter(k, float(d[k]))
		for k in ["pale", "white"]:
			if d.has(k):
				m.set_shader_parameter(k, Vector3(d[k][0], d[k][1], d[k][2]))
		if d.has("rain_at"):
			m.set_shader_parameter("rain_at", Vector4(d.rain_at[0], d.rain_at[1], d.rain_at[2], d.rain_at[3]))
		if d.has("sea"):
			var w := Vector2(d.sea.way[0], d.sea.way[1]).normalized()
			m.set_shader_parameter("sea", Vector4(float(d.sea.down), w.x, w.y, float(d.sea.speed)))
		var box := PackedVector4Array()
		var how := PackedVector4Array()
		for f in d.get("falls", []).slice(0, 4):
			box.append(Vector4(f.x[0], f.x[1], f.y[0], f.y[1]))
			how.append(Vector4(float(f.z) / 652.0, float(d.fall.speed), float(d.fall.white), 0.0))
		m.set_shader_parameter("falls", box.size())
		box.resize(4)
		how.resize(4)
		m.set_shader_parameter("fall", box)
		m.set_shader_parameter("fall_k", how)
		_mats.append(m)
	if _floor != null:
		_floor.set_shader_parameter("move_on", true)
		_floor.set_shader_parameter("move_map", load(pic))
		_floor.set_shader_parameter("ripples", RIPPLES)
		_floor.set_shader_parameter("stir", float(d.get("chop", 1.0)) * (1.0 if d.has("stream") else 0.4))
	var n := 0
	for p in d.get("drips", []):
		n += 1
		_drips.append({"at": Vector2(p[0], p[1]), "from": float(p[2]), "every": float(p[3]), "next": 0.6 + 0.37 * float(n) * float(p[3]), "fall": -1.0})
	_push()

## Where a place in the room (metres: across, up, into it) stands in the picture, in this node's own px.
static func seen(x: float, y: float, z: float) -> Vector2:
	return Vector2(740.0 + x * 652.0 / z, (300.0 - (y - 1.2) * 652.0 / z) * 470.0 / 480.0)

## Something strikes the floor at `at` (canvas px): if water lies there, rings go out from it.
static func strike(at: Vector2, k := 1.0) -> void:
	if is_instance_valid(here) and here.visible and StageLight.on:
		here._ring(StageLight._metres(at), k)

func _ring(at: Vector2, k: float) -> void:
	if _rings.size() >= RINGS:
		_rings.pop_front()
	_rings.append({"at": at, "t": 0.0, "k": k})

func _process(dt: float) -> void:
	if not is_visible_in_tree() or _mats.is_empty():
		return
	if UiStyle.reduced_motion():
		dt *= 0.45
	_t += dt
	for r in _rings:
		r.t += dt
	_rings = _rings.filter(func(r): return r.t < 3.2)
	for d in _drips:
		if d.fall >= 0.0:
			d.fall += dt
			if 4.9 * d.fall * d.fall >= d.from:
				d.fall = -1.0
				d.next = d.every * randf_range(0.7, 1.4)
				_ring(d.at, 0.9)
				var z: float = d.at.y
				Elements.crown(self, seen(d.at.x, 0.0, z), 0.34 * 652.0 / z)
			continue
		d.next -= dt
		if d.next <= 0.0:
			d.fall = 0.0
	var hot: Dictionary = data.get("simmer", {})      # water that boils: it breaks here and there
	if not hot.is_empty():
		_boil -= dt
		if _boil <= 0.0:
			_boil = randf_range(0.4, 1.6) / float(hot.rate)
			var b: Array = hot.box
			_ring(Vector2(randf_range(b[0], b[1]), randf_range(b[2], b[3])), randf_range(0.35, 0.8))
	if not _drips.is_empty():
		queue_redraw()
	_push()

func _push() -> void:
	var v := PackedVector4Array()
	for r in _rings:
		v.append(Vector4(r.at.x, r.at.y, r.t, r.k))
	v.resize(RINGS)
	if _floor != null:
		_floor.set_shader_parameter("water_t", _t)
	for m in _mats:
		m.set_shader_parameter("now", _t)
		if not _rings.is_empty() or _was:
			m.set_shader_parameter("ring", v)
	_was = not _rings.is_empty()

func _draw() -> void:
	var c: Array = data.get("pale", [0.8, 0.85, 0.85])
	var col := Color(c[0], c[1], c[2])
	for d in _drips:
		if d.fall < 0.0:
			continue
		var y: float = d.from - 4.9 * d.fall * d.fall
		var v: float = 9.8 * d.fall
		var z: float = d.at.y
		var k := 652.0 / z
		var a := seen(d.at.x, y, z)
		var b := seen(d.at.x, minf(y + 0.05 + v * 0.022, d.from), z)      # as long as the eye holds it
		draw_line(b, a, Color(col, 0.5), maxf(0.013 * k, 0.8), true)
		draw_circle(a, maxf(0.011 * k, 0.6), Color(col, 0.85))
