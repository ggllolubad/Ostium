class_name Shrine
extends Node2D
## The low stone table in the church's nave: fifteen sunk places in the order of the doors, in each the things of that world's three slain rulers (trophies.gd says
## which were brought back). This is one picture of what lies in them, as seen from the church, from half way, from over the table or from near one place:
## the empty table is drawn once for each view, and the things, the outlines of what is missing and the lit candles are laid on it by what the save says.
## Drawn by art/abbey_mock/ink3/shrine.py, which writes the numbers too: table.json (the plane of its top, the places, the cameras) and <view>.json (where each piece lies).
## scripts/shrine_view.gd leans in over it. In words a player reads it is "the stone table", never an altar.

const DIR := "res://assets/art/hub/tables/church/"
const LAY := preload("res://shaders/shrine.gdshader")
const LIGHT := preload("res://shaders/shrine_light.gdshader")
const WIDE := Rect2(-400, -125, 2400, 1250)

static var _j := {}
static var _views := {}

var view := ""
var J := {}                    # <view>.json
var ground: MeshInstance2D     # the empty table, where this view has a picture of its own
var bits: MeshInstance2D
var lights: MeshInstance2D     # what the burning candles throw round them, and the candles themselves
var flames: MeshInstance2D
var ring: MeshInstance2D       # the light round one place
var ring_of := ""
var lifted := ""               # a ruler whose thing is in the hand: only its tag lies there
var _m: Array = []             # their materials
var _t := 0.0

## The switch: on since Cole's word (2026-12-24, 19:05). While it is off, on for one's own look: "stone_table": true in settings.json, or `-- --stone-table` on the command line.
const ON := true
static func on() -> bool:
	return exists() and (ON or bool(UiStyle.settings.get("stone_table", false)) or OS.get_cmdline_user_args().has("--stone-table"))

static func exists() -> bool:
	return ResourceLoader.exists(DIR + "church_bits.webp")

static func numbers() -> Dictionary:
	if _j.is_empty():
		_j = Data._load_json(DIR + "table.json")
	return _j

static func tile(w: String) -> Dictionary:
	return numbers().tiles.get(w, {})

## What each place shows now: open (its door), have [the three], all.
static func state() -> Dictionary:
	var o := {}
	for w in numbers().rulers:
		var h: Array = Trophies.rulers(w).map(func(r): return Trophies.have(r))
		o[w] = {"open": Run.door_open(w) or h.has(true), "have": h, "all": not h.has(false)}
	return o

static func make(v: String) -> Shrine:
	var s := Shrine.new()
	s.view = v
	if not _views.has(v):
		_views[v] = Data._load_json(DIR + v + ".json")
	s.J = _views[v]
	return s

static func ground_path(v: String) -> String:
	return DIR + ("table.webp" if v == "top" else v + ".webp")

static func bits_path(v: String) -> String:
	return DIR + v + "_bits.webp"

## Everything a view needs, asked for on a loader thread.
static func ask(v: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	for p in [bits_path(v)] + ([ground_path(v)] if v == "top" or v.begins_with("near_") else []):
		if ResourceLoader.exists(p) and ResourceLoader.load_threaded_get_status(p) == ResourceLoader.THREAD_LOAD_INVALID_RESOURCE:
			ResourceLoader.load_threaded_request(p)

static func asked(v: String) -> bool:
	for p in [bits_path(v), ground_path(v)]:
		if ResourceLoader.load_threaded_get_status(p) == ResourceLoader.THREAD_LOAD_IN_PROGRESS:
			return false
	return true

static func pic(p: String) -> Texture2D:
	if not ResourceLoader.exists(p):
		return null
	var st := ResourceLoader.load_threaded_get_status(p)
	return ResourceLoader.load_threaded_get(p) if st == ResourceLoader.THREAD_LOAD_IN_PROGRESS or st == ResourceLoader.THREAD_LOAD_LOADED else load(p)

func _part(sh: Shader, t: Texture2D) -> MeshInstance2D:
	var n := MeshInstance2D.new()
	var m := ShaderMaterial.new()
	m.shader = sh
	n.material = m
	n.texture = t
	n.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	add_child(n)
	_m.append(m)
	return n

func _ready() -> void:
	var t := pic(bits_path(view))
	if view == "top" or view.begins_with("near_"):
		ground = _part(LAY, pic(ground_path(view)))
		ground.mesh = _mesh([[WIDE, Rect2(0, 0, 1, 1), 1.0]], 24)
	ring = _part(LAY, t)
	bits = _part(LAY, t)
	lights = _part(LIGHT, t)
	flames = _part(LAY, t)
	warp(Basis.IDENTITY)
	dress()
	set_process(not UiStyle.reduced_motion())

## The candles burn: their light is never quite still.
func _process(dt: float) -> void:
	_t += dt
	lights.self_modulate.a = 0.93 + 0.05 * sin(_t * 7.3) * sin(_t * 2.1) + 0.02 * sin(_t * 17.0)

## Lays down what the save says lies there.
func dress() -> void:
	var st := state()
	var a := []      # what lies there; under it the dust round what is missing
	var b := []
	var c := []
	var near := String(J.get("world", ""))
	for w in numbers().rulers:
		var s: Dictionary = st[w]
		if not s.open:
			a.append("e:" + w)
		for i in 3:
			var r: String = numbers().rulers[w][i]
			if s.have[i]:
				a.append(("g:" if r == lifted else "t:") + r)
			elif s.open:
				b.append("o:" + r)
		if s.all:
			c.append("c:" + w)
	bits.mesh = _of(b + a)
	lights.mesh = _of(c)
	flames.mesh = _of(c.map(func(k): return "f:" + String(k).substr(2)))
	if near != "" and st[near].all and ground != null:
		var g := pic(DIR + "near_%s_lit.png" % near)
		for m in [_m[0], _m[2]]:
			m.set_shader_parameter("glow", g)
			m.set_shader_parameter("lit", 1.0 if g != null else 0.0)

func show_ring(w: String) -> void:
	ring_of = w
	ring.mesh = _of(["r:" + w]) if w != "" else null

func has_bit(k: String) -> bool:
	return (J.get("bits", {}) as Dictionary).has(k)

func bit_rect(k: String) -> Rect2:
	var b: Array = J.bits[k].at
	return Rect2(b[0], b[1], b[2], b[3])

func _of(names: Array) -> ArrayMesh:
	var q := []
	var t := bits.texture if bits != null else ring.texture
	if t == null:
		return null
	var z := t.get_size()
	for k in names:
		if has_bit(k):
			var r: Array = J.bits[k].r
			q.append([bit_rect(k), Rect2(r[0] / z.x, r[1] / z.y, r[2] / z.x, r[3] / z.y), 1.0])
	return _mesh(q, 3) if not q.is_empty() else null

## Pieces as one mesh, each cut into n x n so that it can be laid in perspective.
static func _mesh(q: Array, n: int) -> ArrayMesh:
	var v := PackedVector2Array()
	var uv := PackedVector2Array()
	var col := PackedColorArray()
	var ix := PackedInt32Array()
	for p in q:
		var r: Rect2 = p[0]
		var u: Rect2 = p[1]
		var o := v.size()
		for j in n + 1:
			for i in n + 1:
				var f := Vector2(float(i) / n, float(j) / n)
				v.append(r.position + r.size * f)
				uv.append(u.position + u.size * f)
				col.append(Color(1, 1, 1, p[2]))
		for j in n:
			for i in n:
				var k := o + j * (n + 1) + i
				ix.append_array([k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1])
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = v
	a[Mesh.ARRAY_TEX_UV] = uv
	a[Mesh.ARRAY_COLOR] = col
	a[Mesh.ARRAY_INDEX] = ix
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	return m

func warp(h: Basis) -> void:
	for m in _m:
		m.set_shader_parameter("h", h)

## a: the things; g: the ground under them (this view's own picture of the empty table).
func fade(a: float, g := -1.0, edge := 0.0) -> void:
	for m in _m:
		m.set_shader_parameter("fade", a)
		m.set_shader_parameter("edge", edge)
	if ground != null and g >= 0.0:
		_m[0].set_shader_parameter("fade", g)
		ground.visible = g > 0.003
	bits.visible = a > 0.003
	lights.visible = bits.visible
	flames.visible = bits.visible
	ring.visible = bits.visible

# ------------------------------------------------------------------ the plane of its top
## Where the points of a plane are seen: o its zero, x and v its two ways. Basis * (x, v, 1) gives the stage point (divide by z).
static func plane(cam: TableSet.Cam, o: Vector3, x: Vector3, v: Vector3) -> Basis:
	var f := func(d: Vector3) -> Vector3:
		var z := d.dot(cam._f)
		return Vector3(800.0 * z + cam.fl * d.dot(cam._r), cam.hz * z - cam.fl * d.dot(cam._u), z)
	return Basis(f.call(x), f.call(v), f.call(o - cam.eye))

## The table's top as a camera of the church sees it.
static func top_plane(cam: TableSet.Cam) -> Basis:
	var p: Dictionary = numbers().plane
	var s := sin(float(p.SL))
	var c := cos(float(p.SL))
	return plane(cam, Vector3(0, p.H0, p.Z0), Vector3(1, 0, 0), Vector3(0, s, c))

static func see(h: Basis, p: Vector2) -> Vector2:
	var q := h * Vector3(p.x, p.y, 1.0)
	return Vector2(q.x, q.y) / q.z

## The cameras over the table in the table's own measure (x across, y out of the stone, z up the slope), so that one can glide into the other.
static func over_cam(w := "") -> TableSet.Cam:
	var n := numbers()
	var c := TableSet.Cam.new()
	if w == "":
		c.read(n.camera)
		var s := sin(float(n.plane.SL))
		var k := cos(float(n.plane.SL))
		var y: float = c.eye.y - float(n.plane.H0)
		var z: float = c.eye.z - float(n.plane.Z0)
		c.eye = Vector3(c.eye.x, y * k - z * s, y * s + z * k)
		c.ph += float(n.plane.SL)
	else:
		c.read(n.near)
		var t := tile(w)
		var k := float(t.k)
		c.eye = Vector3(float(t.q[0]) + c.eye.x / k, (c.eye.y - float(n.near_at.TOP)) / k, float(t.q[1]) + (c.eye.z - float(n.near_at.NZ) - float(t.off)) / k)
	c._turn()
	return c

static func over_plane(c: TableSet.Cam) -> Basis:
	return plane(c, Vector3.ZERO, Vector3(1, 0, 0), Vector3(0, 0, 1))

## The four corners of a place, or of its opening, under a plane's view: lower left, lower right, upper right, upper left.
static func corners(h: Basis, w: String, opening := false) -> PackedVector2Array:
	var q: Array = tile(w).q
	var x0: float = q[0] - q[2] / 2.0
	var x1: float = q[0] + q[2] / 2.0
	var v0: float = q[1]
	var v1: float = q[1] + q[3]
	if opening:
		x0 += 0.034
		x1 -= 0.034
		v0 += 0.125
		v1 -= 0.035
	return PackedVector2Array([see(h, Vector2(x0, v0)), see(h, Vector2(x1, v0)), see(h, Vector2(x1, v1)), see(h, Vector2(x0, v1))])
