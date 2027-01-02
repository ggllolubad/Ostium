class_name RoomAlive
extends Control
## What moves in the painted fight rooms by itself (Cole, 2026-12-31: "areas that have, say, a water stream going through them show moving water instead of still
## water"). data/rooms/<room>_move.json and assets/art/rooms/<room>_move.webp say what is water in the picture, which way it runs and what else stirs; they are made from
## the room's own model by tools/art/room_move.py. The painted layers draw it themselves (shaders/room_move.gdshaderinc); this node keeps its time, lets drops fall
## and tells the water where it has been struck. No drawing is bent (Cole, 2026-12-31): the painted picture stands still under all of it. A room without the file stands as it is painted.

const ROOM := Vector2(1480, 480)
const RIPPLES := preload("res://assets/fx/ripples.png")
const RINGS := 8

static var here: RoomAlive

var data := {}
var behind := RoomWeather.new(-1.0)      # what falls behind the fighters, and before them (main.gd lays that one over them)
var before := RoomWeather.new(1.0)
var _mats: Array[ShaderMaterial] = []
var _t := 0.0
var _drips: Array = []      # {at: Vector2 (metres), from, every, next, fall: seconds it has been falling (< 0: not yet)}
var _rings: Array = []      # {at, t, k}
## Towers where lightning has struck: the painted burns keep a charge that runs along them now and then (room_fx.gdshader, scars)
const BURNT := ["hive_road", "hive_boss", "hive_comb", "hive_spires", "garden_grove"]      # (and the hole in the grove's tree, whose rim is the same violet)
var _scar: ShaderMaterial
const MIST := preload("res://scripts/room_mist.gd")
var _veil      # scripts/room_mist.gd
const CANDLE := preload("res://scripts/candle_flame.gd")
var _fires: Array[FireBed] = []
var _sea: RoomSea
var _hang: RoomHang
var _sky: ShaderMaterial      # the upper layer, if its clouds go by
var _blown := 0.0
var _wheel: ShaderMaterial      # the layer a wheel is painted on that rocks in the wind
var _smoke: RoomSmoke
var _cloth: ShaderMaterial      # the layer cloth is painted on that ripples
var _wheel_at := Vector4.ZERO   # where it stands (degrees), how fast, which picture is the painted one, degrees from one picture to the next
var _was := false
var _boil := 0.0
var _mist := 0.0

func _init() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	set_meta("no_flair", true)
	here = self
	add_child(behind)

## `layers`: [[TextureRect, first row, last row]] of the painting that can hold water, the upper one first. Call after their materials are set.
func set_room(room: String, layers: Array) -> void:
	data = {}
	_mats.clear()
	_drips.clear()
	_rings.clear()
	visible = false
	for b in _fires:
		b.queue_free()
	_fires.clear()
	_sky = null
	_wheel = null
	_cloth = null
	_scar = null
	if _sea != null:
		_sea.queue_free()
		_sea = null
	if _veil != null:
		_veil.queue_free()
		_veil = null
	if _hang != null:
		_hang.queue_free()
		_hang = null
	if _smoke != null:
		_smoke.queue_free()
		_smoke = null
	behind.set_falls([], null)
	before.set_falls([], null)
	var path := "res://data/rooms/%s_move.json" % room
	var pic := "res://assets/art/rooms/%s_move.webp" % room
	if not FileAccess.file_exists(path) or OS.get_environment("OSTIUM_FLAT") != "" or OS.get_environment("OSTIUM_STILL") != "":
		return
	var d = JSON.parse_string(FileAccess.get_file_as_string(path))
	if not d is Dictionary or not (d.has("sky") or d.has("cloth") or d.has("hangs") or d.has("mist") or ResourceLoader.exists(pic)):
		return
	data = d
	visible = true
	var map: Texture2D = load(pic) if ResourceLoader.exists(pic) else null      # (a room where nothing but the clouds moves has none)
	behind.set_falls(d.get("falling", []), map)
	before.set_falls(d.get("falling", []), map)
	if d.has("sea") and d.sea.has("breaker"):
		var b: Array = d.sea.breaker
		for w in [behind, before]:
			w.no_rings(Vector3(float(b[2]), float(b[1]) - 1.6, 99.0))
	if d.has("sea"):
		_sea = RoomSea.of(room, d.sea)
		if _sea != null:
			add_child(_sea)
			move_child(_sea, 0)
	if d.has("smoke"):
		_smoke = RoomSmoke.of(d.smoke, map)
		if _smoke != null:
			add_child(_smoke)
			move_child(_smoke, 0)
	if d.has("mist"):
		_veil = MIST.new().build(d.mist, map)
		add_child(_veil)
		move_child(_veil, 0)
	if d.has("hangs"):
		_hang = RoomHang.of(room, d.hangs, map)
		if _hang != null:
			add_child(_hang)
			if _hang.front != null:
				before.add_child(_hang.front)
			move_child(_hang, behind.get_index() + 1)      # before the rain that falls behind the fighters: most of that is farther off than what hangs
	for f in d.get("fires", []):
		_light_fire(f, map, room.begins_with("pyre"), room.begins_with("pits"))
	var flow: ImageTexture = StageLight._half(d.map) if d.has("map") else null
	for l in layers:
		var lm := (l[0] as TextureRect).material as ShaderMaterial
		if lm != null and l[0].visible:
			lm.set_shader_parameter("rows", Vector2(l[1], l[2]))
			if map != null:
				lm.set_shader_parameter("move_map", map)
				lm.set_shader_parameter("deep_on", true)
	if d.has("sky"):
		_clouds(room, d.sky, layers[0][0])
	if room in BURNT:
		_scar = (layers[0][0] as TextureRect).material as ShaderMaterial
		if _scar != null:
			_scar.set_shader_parameter("scars", 1.0)
			_scar.set_shader_parameter("scar_not", PackedVector3Array([Vector3(799.6, 216.0, 9.0), Vector3(692.5, 171.4, 9.0), Vector3(987.4, 124.4, 9.0)] if room == "hive_spires" else [Vector3.ZERO, Vector3.ZERO, Vector3.ZERO]))      # the hubs of the webs are no burns
	for k in d.get("cloth", []):
		_hang_cloth(room, k, layers[0][0])
	if d.has("wheel"):
		_hang_wheel(room, d.wheel, layers[0][0])
	if flow == null and not d.has("hot") and _fires.is_empty():      # no water here, and nothing that glows
		_push()
		return
	for i in layers.size():
		var l: TextureRect = layers[i][0]
		var m := l.material as ShaderMaterial
		if not l.visible or l.texture == null or m == null:
			continue
		m.set_shader_parameter("move_on", true)
		m.set_shader_parameter("move_map", map)
		if flow != null:
			m.set_shader_parameter("flow_map", flow)
		if d.has("hot"):
			m.set_shader_parameter("hot", float(d.hot.k))
			m.set_shader_parameter("hot_way", Vector2(d.hot.way[0], d.hot.way[1]))
			m.set_shader_parameter("hot_beat", float(d.hot.beat))
			m.set_shader_parameter("crust", float(d.hot.get("crust", 0.0)))
			if d.hot.has("mouth"):
				m.set_shader_parameter("crust_at", Vector2(d.hot.mouth[0], d.hot.mouth[1]))
		m.set_shader_parameter("ripples", RIPPLES)
		m.set_shader_parameter("rows", Vector2(layers[i][1], layers[i][2]))
		m.set_shader_parameter("run", float(d.get("stream", {}).get("speed", 0.0)))
		for k in ["chop", "glint", "foam", "shimmer", "rain", "gust"]:
			if d.has(k):
				m.set_shader_parameter(k, float(d[k]))
		for k in ["pale", "white", "lamp"]:
			if d.has(k):
				m.set_shader_parameter(k, Vector3(d[k][0], d[k][1], d[k][2]))
		if d.has("posts"):
			var ps := PackedVector4Array()
			var pc := PackedVector3Array()
			for q in d.posts.slice(0, 16):
				ps.append(Vector4(q[0], q[1], q[2], q[3]))
				pc.append(Vector3(q[4], q[5], q[6]))
			m.set_shader_parameter("posts", ps.size())
			ps.resize(16)
			pc.resize(16)
			m.set_shader_parameter("post", ps)
			m.set_shader_parameter("post_c", pc)
		if d.has("still_from"):
			m.set_shader_parameter("still_from", Vector2(d.still_from[0], d.still_from[1]))
		if d.has("rain_at"):
			m.set_shader_parameter("rain_at", Vector4(d.rain_at[0], d.rain_at[1], d.rain_at[2], d.rain_at[3]))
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
		if not _fires.is_empty():      # the fires throw more unrest on what is near them than a painted one did
			m.set_shader_parameter("fire_flicker", 0.13)
		_mats.append(m)
	var n := 0
	for p in d.get("drips", []):
		n += 1
		_drips.append({"at": Vector2(p[0], p[1]), "from": float(p[2]), "every": float(p[3]), "next": 0.6 + 0.37 * float(n) * float(p[3]), "fall": -1.0})
	_push()

## The clouds the wind carries on (tools/art/room_sky.py, shaders/room_sky.gdshaderinc).
func _clouds(room: String, k: Dictionary, upper: TextureRect) -> void:
	var m := upper.material as ShaderMaterial
	var at := "res://assets/art/rooms/%s_sky" % room
	if m == null or not upper.visible or not ResourceLoader.exists(at + ".webp"):
		return
	m.set_shader_parameter("sky_strip", load(at + ".webp"))
	m.set_shader_parameter("sky_does", load(at + "k.webp"))
	m.set_shader_parameter("sky_mask", load(at + "m.webp"))
	m.set_shader_parameter("sky_rest", load(at + "r.webp"))
	m.set_shader_parameter("sky_lie", Vector4(k.wide, k.top, k.per[0], k.per[1]))
	m.set_shader_parameter("sky_how", Vector4(float(k.angle), float(k.amp), 0.0, 1.0 if k.has("lit") else 0.0))
	if k.has("lit"):
		m.set_shader_parameter("sky_lit", Vector2(k.lit[0], k.lit[1]))
	m.set_shader_parameter("sky_shift", Vector3(k.shift[0], k.shift[1], k.shift[2]))
	m.set_shader_parameter("sky_gain", float(k.gain))
	if k.has("beam"):
		m.set_shader_parameter("sky_beam", Vector4(k.beam[0], k.beam[1], k.beam[2], k.beam[3]))
		m.set_shader_parameter("sky_beam_c", Vector3(k.beam[4], k.beam[5], k.beam[6]))
	m.set_shader_parameter("sky_least", Vector3(k.least[0], k.least[1], k.least[2]))
	m.set_shader_parameter("sky_most", Vector3(k.most[0], k.most[1], k.most[2]))
	m.set_shader_parameter("sky_on", true)
	_sky = m
	_blown = float(k.wind)

## Cloth that ripples: the model drew it at so many places of a wave's way through it (tools/art/room_cloth.py), the shader shows them one after the other, each length at its own pace.
func _hang_cloth(room: String, k: Dictionary, on: TextureRect) -> void:
	var m := on.material as ShaderMaterial
	var at := "res://assets/art/rooms/%s_cloth.webp" % room
	if m == null or not ResourceLoader.exists(at):
		return
	m.set_shader_parameter("cloth", load(at))
	m.set_shader_parameter("cloth_at", Vector4(k.at[0], k.at[1], k.at[2], k.at[3]))
	m.set_shader_parameter("cloth_how", Vector4(k.sheet[0], k.sheet[1], k.n, k.pace))
	var cuts := PackedFloat32Array()
	for q in k.cuts.slice(0, 12):
		cuts.append(float(q))
	m.set_shader_parameter("cloth_cuts", cuts.size())
	cuts.resize(12)
	m.set_shader_parameter("cloth_cut", cuts)
	m.set_shader_parameter("cloth_on", true)
	_cloth = m

## A great wheel on its axle, no brake on it (the treadwheel on the foundry roof): heavier on one side, so it rocks, slowly, as the wind leans on it. Its pictures: tools/art/room_wheel.py.
func _hang_wheel(room: String, k: Dictionary, on: TextureRect) -> void:
	var m := on.material as ShaderMaterial
	var at := "res://assets/art/rooms/%s_wheel.webp" % room
	if m == null or not on.visible or not ResourceLoader.exists(at):
		return
	m.set_shader_parameter("wheel", load(at))
	m.set_shader_parameter("wheel_at", Vector4(k.at[0], k.at[1], k.at[2], k.at[3]))
	m.set_shader_parameter("wheel_how", Vector4(k.sheet[0], k.sheet[1], k.n, k.still))
	m.set_shader_parameter("wheel_on", true)
	_wheel = m
	_wheel_at = Vector4(0.0, 0.0, float(k.still), float(k.step))

func _rock_wheel(dt: float) -> void:
	var most := (_wheel_at.z - 0.2) * _wheel_at.w
	for i in clampi(ceili(dt * 60.0), 0, 12):
		var h := minf(1.0 / 60.0, dt)
		var w2 := 1.9      # once to and fro in four and a half seconds
		var q := _wheel_at.x
		_wheel_at.y += (-w2 * q + 27.0 * (RoomHang.wind(0.0, _t) - 0.2) - 0.42 * _wheel_at.y - w2 * 4.0 * signf(q) * maxf(0.0, absf(q) - most * 0.75)) * h
		_wheel_at.x = clampf(q + _wheel_at.y * h, -most, most)
	_wheel.set_shader_parameter("wheel_now", _wheel_at.z + _wheel_at.x / _wheel_at.w)

## A fire that was painted here (tools/art/room_plate.py took it out): flames side by side over its bed, the tallest toward the middle. The Pyre's burns black.
func _light_fire(f: Dictionary, map: Texture2D, black: bool, throat := false) -> void:
	var x0: float = f.x[0]
	var wide := maxf(float(f.x[1]) - x0, 4.0)
	var h: float = f.h
	var rng := RandomNumberGenerator.new()
	rng.seed = int(x0 * 7.0) + 3
	var fl := []
	var hue := 1.0 if black else 0.0
	if (h < 14.0 or f.has("candle")) and not black:
		var w := CANDLE.new().stand(Vector2(0.5 * (x0 + float(f.x[1])), (float(f.y) + 0.8) * 470.0 / 480.0), h, map, float(f.z))
		w.calm = UiStyle.reduced_motion()
		add_child(w)
		_fires.append(w)
		return
	if h < 14.0 or f.has("candle"):
		var c := FireBed.new().setup([{"at": Vector2(x0 + wide * 0.5, (float(f.y) + 0.5) * 470.0 / 480.0), "tall": h * 1.5, "wide": 0.62, "soft": 0.0, "crisp": 1.0, "gain": 4.0, "smoke": 0.0, "rate": 17.0, "hue": hue}], int(x0))
		c.calm = UiStyle.reduced_motion()
		c.in_room(map, float(f.z))
		add_child(c)
		_fires.append(c)
		return
	if throat:      # out of a vent: one body of flame, and one torn up out of it
		for i in 2:
			fl.append({"at": Vector2(x0 + wide * (0.44 + 0.12 * i), (float(f.y) - 0.015 * h) * 470.0 / 480.0), "tall": h * 1.45 * [1.0, 0.86][i], "wide": 0.62, "torn": i == 1, "crisp": 0.35, "gain": 2.8, "smoke": 0.35})
	# beds of flame side by side, two deep, each at another moment of the same fire; never drawn out in width: a long low fire is many small ones
	var w := maxf(minf(h * 0.95, maxf(wide * 1.22, h * 0.52)), 6.0)      # never wider than what it burns on
	var high := minf(1.9, h / w / 0.86)
	var n := clampi(ceili((wide - 0.35 * w) / (w * 0.72)), 1, 9)
	for row in (0 if throat else 2):
		for i in (n if row == 0 else maxi(1, n - 1)):
			var u := (float(i) + 0.5) / (n if row == 0 else maxi(1, n - 1))
			if n == 1:
				u = 0.44 + 0.12 * row
			elif wide > w:
				u = lerpf(0.36 * w / wide, 1.0 - 0.36 * w / wide, u)
			var k := (1.0 if row == 0 else 0.78) * rng.randf_range(0.90, 1.08)
			fl.append({"at": Vector2(x0 + wide * u, (float(f.y) + (0.0 if row == 0 else 0.035) * h) * 470.0 / 480.0), "bed": w * k, "high": high, "gain": 3.4 if black else 2.5, "crisp": 0.9, "hue": hue, "smoke": 0.3, "phase": (float(i) + 0.5 * row) / n + 0.13 * row})
	var b := FireBed.new().setup(fl, int(x0))
	b.calm = UiStyle.reduced_motion()
	b.in_room(map, float(f.z) - (1.2 if throat else 0.0))      # (out of a vent it stands before the jagged rim, or the rim cuts steps into it)
	add_child(b)
	_fires.append(b)
	# what it throws on the floor and the wall about it
	var gl := Sprite2D.new()
	gl.texture = RoomHang._shine()
	var add := CanvasItemMaterial.new()
	add.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	gl.material = add
	gl.position = Vector2(x0 + wide * 0.5, (float(f.y) - 0.25 * h) * 470.0 / 480.0)
	gl.scale = Vector2(wide * 1.3 + h * 2.6, h * 2.8) / 128.0
	gl.self_modulate = Color(0.20, 0.13, 0.33) if black else Color(1.0, 0.86, 0.7)
	b.add_child(gl)
	if black:      # (laid over it, its own light turned the black fire to violet vapour)
		b.move_child(gl, 0)
	b.shine = gl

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
	if not is_visible_in_tree():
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
	if data.has("fall"):      # spray hangs where falling water strikes
		_mist -= dt
		if _mist <= 0.0:
			_mist = randf_range(0.35, 0.7)
			for f in data.get("falls", []):
				var k := 652.0 / float(f.z)
				Elements.smoke(self, Vector2(randf_range(f.x[0], f.x[1]), (float(f.y[1]) + 1.0) * 470.0 / 480.0), 1.5 * k, 2.4, Color(0.86, 0.90, 0.88, 0.30), {"rise": Vector2(randf_range(-3.0, 3.0), -4.0), "from": 5.0})
	if not _drips.is_empty():
		queue_redraw()
	_push(dt)

func _push(dt := 0.0) -> void:
	var v := PackedVector4Array()
	for r in _rings:
		v.append(Vector4(r.at.x, r.at.y, r.t, r.k))
	v.resize(RINGS)
	if _sea != null:
		_sea.tick(_t)
	if _smoke != null:
		_smoke.tick(_t)
	if _hang != null:
		_hang.tick(dt)
	behind.tick(_t)
	for b in _fires:
		b.tick(dt, _t)
	before.tick(_t)
	if _cloth != null:
		_cloth.set_shader_parameter("cloth_now", _t)
	if _veil != null:
		_veil.tick(_t)
	if _scar != null:
		_scar.set_shader_parameter("scar_now", _t)
	if _wheel != null:
		_rock_wheel(dt)
	if _sky != null:
		_sky.set_shader_parameter("sky_gone", _blown * _t)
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
		# a drop: a bead, and behind it a tail that runs out to nothing, no longer than the eye holds it. (A line of even width was a stick)
		var r := clampf(0.0075 * k, 0.55, 1.15)
		var tail := minf((0.03 + v * 0.010) * k, 11.0)
		draw_colored_polygon(PackedVector2Array([a + Vector2(-r, 0.0), a + Vector2(-r * 0.55, -tail * 0.35), a + Vector2(0.0, -tail), a + Vector2(r * 0.55, -tail * 0.35), a + Vector2(r, 0.0)]), Color(col, 0.42))
		draw_circle(a, r, Color(col, 0.72))
