class_name CardLie
extends Node2D
## A real card lying in a scene (Cole, 2026-12-23: "cards looked like a physical card sitting on the table"): thick, with a paper edge, a slight warp,
## a corner or two bent up, worn at the rim, lit by the place it lies in, and with a shadow that is tight where it touches and wide where it lifts.
## The face is the game's own card (UiCard) drawn once into a picture, so its words are right and stay sharp.
##
## How to lay one:
##     var c := CardLie.new()
##     parent.add_child(c)
##     c.lay(main, "bw_shield_rim", {"cam": cam, "at": Vector3(x, y, z), "yaw": 0.05, "w": 0.33, "light": light})      # "" for the card's back
##     c.raise(Rect2(...))          # it comes up to the eye, square, into that rect of the stage; raise(Rect2()) lays it down again
##     c.go(at, yaw, w, 0.4, true)  # it slides to another place; true: it turns over on the way, its back up at first
## "small": true   it will lie there no wider than a thumb: larger words on it, and no flavour (UiCard.small)
## "twin": CardLie   the same card once more, under that one: it shows that one's face.
## "late": 3   prints the face three frames later (for a card that starts with its back up)
## "whose": Texture2D   the back carries this portrait.   "face": Control of UiCard's size   anything else printed on card (a talent)
## cam    anything with see(Vector3) -> stage point (TableSet.Cam). Metres; x right, y up, z away from the eye.
## light  {"map": Texture2D, "rect": Rect2 of the stage it covers, "dir": Vector2}    how the place lights a white card, as a picture; dir: which way shadows fall (x, z), or
##        {"lamp": Vector3, "color": Color, "power": 1.0, "reach": 2.0, "fill": 0.18}  one lamp in the scene's metres
## A pile: lay backs at rising "at".y, each turned a little; every edge shows.

const FACE := preload("res://shaders/card_lie.gdshader")
const EDGE := preload("res://shaders/card_lie_edge.gdshader")
const SHADOW := preload("res://shaders/card_lie_shadow.gdshader")
const HELD := Color(1.0, 0.90, 0.75)       # a real card held up over cards that lie in lamp light, in that light too (card_lie.gdshader `held`)
const RIM := 0.075             # how far round the card its shadow may reach, metres

var nx := 18                    # how finely the sheet bends; a small card gets by with less
var ny := 24
var card_id := ""
var up := 0.0: set = _set_up   # 0 it lies, 1 it is at the eye
var turned := 1.0              # 0 its back is up, 1 its face
var hop := 0.0                 # how far off the ground it is on its way, metres
var thick := 0.0045
var _p := {}
var _to := Rect2()
var _h := PackedFloat32Array()
var _n := PackedVector2Array()
var _seed := 0
var _bends: Array = []
var _u: Vector3
var _v: Vector3
var _w := 0.33
var _hh := 0.447
var _face: MeshInstance2D
var _edge: MeshInstance2D
var _shadow: MeshInstance2D
var _mats: Array = []
var _vp: SubViewport
var _tw: Tween
var _go_tw: Tween
var _print_t: Texture2D
var _twins: Array = []          # more of the same card, lying under this one ("twin")

func lay(main: Node, cid: String, p: Dictionary) -> void:
	card_id = cid
	_p = p
	_seed = int(p.get("seed", hash(cid)))
	_w = float(p.get("w", 0.33))
	_hh = _w * float(UiCard.H) / UiCard.W
	if _w < 0.2:
		nx = 6
		ny = 8
	thick = float(p.get("thick", 0.030 * _w))
	var a := float(p.get("yaw", 0.0))
	_u = Vector3(cos(a), 0, sin(a))
	_v = Vector3(-sin(a), 0, cos(a))
	_shape()
	_shadow = _part(SHADOW)
	_edge = _part(EDGE)
	_face = _part(FACE)
	var m: ShaderMaterial = _face.material
	m.set_shader_parameter("size", Vector2(_w, _hh))
	m.set_shader_parameter("noise", UiCard.NOISE)
	m.set_shader_parameter("seed", Vector2(_seed % 97, _seed % 89) / 97.0)
	(_shadow.material as ShaderMaterial).set_shader_parameter("half_size", Vector2(_w, _hh) * 0.5)
	(_shadow.material as ShaderMaterial).set_shader_parameter("rim", RIM)
	_face.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	if p.has("twin"):                     # another of the same card, under it: one print does for both
		_print_t = UiCard.BACK
		(p.twin as CardLie)._twins.append(self)
	elif cid == "" and not p.has("whose") and not p.has("face"):
		_print_t = UiCard.BACK
	elif int(p.get("late", 0)) > 0:       # its back is up at first: the face is printed some frames later, so that several cards are not all printed at once
		_print_t = UiCard.BACK
		_later(main, int(p.late))
	else:
		_print(main)
	_side()
	_build()

func _part(sh: Shader) -> MeshInstance2D:
	var n := MeshInstance2D.new()
	var m := ShaderMaterial.new()
	m.shader = sh
	n.material = m
	var L: Dictionary = _p.get("light", {})
	if L.has("map"):
		m.set_shader_parameter("map", L.map)
		m.set_shader_parameter("map_rect", Vector4(L.rect.position.x, L.rect.position.y, L.rect.size.x, L.rect.size.y))
		m.set_shader_parameter("mapped", true)
	elif L.has("lamp"):
		m.set_shader_parameter("plain", L.get("color", Color.WHITE))
	m.set_shader_parameter("dir", _dir())
	_mats.append(m)
	add_child(n)
	return n

## Which way the light travels over the floor (x, z), as long as a shadow is against the height that throws it.
func _dir() -> Vector2:
	var L: Dictionary = _p.get("light", {})
	if L.has("lamp"):
		var d: Vector3 = _p.at - L.lamp
		return Vector2(d.x, d.z) / maxf(0.2, -d.y)
	return L.get("dir", Vector2(0.6, -0.5))

func _later(main: Node, frames: int) -> void:
	for i in frames:
		await get_tree().process_frame
	if is_inside_tree():
		_print(main)
		_side()

## The card itself, drawn once at the size it is read at.
func _print(main: Node) -> void:
	var k: float = 1.75 * maxf(1.0, get_viewport().get_screen_transform().get_scale().x if is_inside_tree() else 1.0) * 1.15
	_vp = SubViewport.new()
	_vp.transparent_bg = true
	_vp.size = Vector2i(Vector2(UiCard.W, UiCard.H) * k)
	_vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(_vp)
	if _p.has("face"):
		var f: Control = _p.face
		f.scale = Vector2(k, k)
		_vp.add_child(f)
	elif card_id == "":
		_vp.add_child(_whose(k))
	else:
		var c := UiCard.new()
		c.small = bool(_p.get("small", false))
		c.setup(main, int(_p.get("hero", -1)), -1, card_id)
		c.reward_cb = func(): pass
		c.scale = Vector2(k, k)
		c._halo.visible = false
		_vp.add_child(c)
	_print_t = _vp.get_texture()
	for t in _twins:
		if is_instance_valid(t):
			t._print_t = _print_t
			t._side()
	_still.call_deferred()

## A card's back with the hero it waits for on it.
func _whose(k: float) -> Control:
	var b := TextureRect.new()
	b.texture = UiCard.BACK
	b.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	b.size = Vector2(UiCard.W, UiCard.H) * k
	b.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	var o := TextureRect.new()
	o.texture = _p.whose
	o.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	o.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	o.size = Vector2(112, 134.4) * k
	o.position = Vector2((UiCard.W - 112) * 0.5, 54) * k
	b.add_child(o)
	return b

func _side() -> void:
	_face.texture = _print_t if turned >= 0.5 or _p.has("whose") else UiCard.BACK

func _still() -> void:
	for i in 8:
		if not is_inside_tree():
			return
		await get_tree().process_frame
	if is_instance_valid(_vp):
		_vp.render_target_update_mode = SubViewport.UPDATE_DISABLED

# ------------------------------------------------------------------ its shape
## How high the sheet stands over the ground at every point: bowed by the damp, a little twisted, one or two corners bent up.
func _shape() -> void:
	var r := RandomNumberGenerator.new()
	r.seed = _seed
	var k := float(_p.get("wear", 1.0))
	var bow := Vector2(r.randf_range(0.002, 0.005), r.randf_range(0.0012, 0.0035)) * k * _w / 0.33
	var twist := r.randf_range(-0.0035, 0.0035) * k * _w / 0.33
	var corners := [Vector2(-1, 1), Vector2(1, 1), Vector2(1, -1), Vector2(-1, -1)]
	var first := r.randi() % 4
	_bends = [[corners[first], r.randf_range(0.085, 0.13) * _w / 0.33, r.randf_range(0.011, 0.018) * k * _w / 0.33]]   # Cole, 2026-12-24: higher read as damage
	if r.randf() < 0.55:
		_bends.append([corners[(first + 2) % 4], r.randf_range(0.04, 0.07) * _w / 0.33, r.randf_range(0.003, 0.006) * k * _w / 0.33])
	_h.resize((nx + 1) * (ny + 1))
	_n.resize(_h.size())
	var low := 9.0
	for j in ny + 1:
		for i in nx + 1:
			var a := (float(i) / nx - 0.5) * 2.0
			var b := (float(j) / ny - 0.5) * 2.0
			var h := bow.x * a * a + bow.y * b * b + twist * a * b
			for c in _bends:
				var s: float = (1.0 - c[0].x * a) * _w * 0.5 + (1.0 - c[0].y * b) * _hh * 0.5
				var t: float = maxf(0.0, 1.0 - s / c[1])
				h += c[2] * t * t * (1.6 - 0.6 * t)
			_h[j * (nx + 1) + i] = h
			low = minf(low, h)
	for q in _h.size():
		_h[q] -= low
	for j in ny + 1:
		for i in nx + 1:
			var x0 := maxi(i - 1, 0)
			var x1 := mini(i + 1, nx)
			var y0 := maxi(j - 1, 0)
			var y1 := mini(j + 1, ny)
			_n[j * (nx + 1) + i] = Vector2(-(_h[j * (nx + 1) + x1] - _h[j * (nx + 1) + x0]) / ((x1 - x0) * _w / nx), -(_h[y1 * (nx + 1) + i] - _h[y0 * (nx + 1) + i]) / ((y1 - y0) * _hh / ny))

func _height(a: float, b: float) -> float:
	var x := clampf(a, 0, 1) * nx
	var y := clampf(b, 0, 1) * ny
	var i := mini(int(x), nx - 1)
	var j := mini(int(y), ny - 1)
	var q := j * (nx + 1) + i
	return lerpf(lerpf(_h[q], _h[q + 1], x - i), lerpf(_h[q + nx + 1], _h[q + nx + 2], x - i), y - j)

func _stage(a: float, b: float, h: float) -> Vector2:
	var x := (a - 0.5) * _w
	var y := h * (1.0 - 0.7 * up) + 0.05 * sin(up * PI * 0.5) + hop
	if turned < 1.0:                # over its long side
		var t := cos(turned * PI)
		y += absf(sin(turned * PI)) * (_w * 0.5 + x * signf(t))
		x *= absf(t)
	var p: Vector3 = _p.at + _u * x + _v * ((b - 0.5) * _hh) + Vector3(0, y, 0)
	var s: Vector2 = _p.cam.see(p)
	if up <= 0.0 or _to.size.x <= 0.0:
		return s
	return s.lerp(_to.position + Vector2(a, 1.0 - b) * _to.size, up)

func _build() -> void:
	var V := PackedVector2Array()
	var U := PackedVector2Array()
	var C := PackedColorArray()
	var I := PackedInt32Array()
	for j in ny + 1:
		for i in nx + 1:
			var q := j * (nx + 1) + i
			var a := float(i) / nx
			var b := float(j) / ny
			V.append(_stage(a, b, _h[q] + thick))
			U.append(Vector2(a, 1.0 - b))
			var n: Vector2 = _u_xz(_n[q])
			C.append(Color(n.x * 0.5 + 0.5, n.y * 0.5 + 0.5, clampf(_h[q] * 20.0, 0, 1), _lamp_at(a, b)))
			if i < nx and j < ny:
				I.append_array([q, q + 1, q + nx + 1, q + 1, q + nx + 2, q + nx + 1])
	_face.mesh = _mesh(V, U, C, I)
	# the paper's edge, all the way round: what the face hides is covered by it
	V = PackedVector2Array(); U = PackedVector2Array(); C = PackedColorArray(); I = PackedInt32Array()
	var ring: Array = []
	for i in nx: ring.append([float(i) / nx, 0.0, Vector2(0, -1)])
	for j in ny: ring.append([1.0, float(j) / ny, Vector2(1, 0)])
	for i in nx: ring.append([1.0 - float(i) / nx, 1.0, Vector2(0, 1)])
	for j in ny + 1: ring.append([0.0, 1.0 - float(j) / ny, Vector2(-1, 0)])
	var run := 0.0
	for k in ring.size():
		var g: Array = ring[k]
		var h := _height(g[0], g[1])
		var n: Vector2 = _u_xz(g[2])
		var top := _stage(g[0], g[1], h + thick)
		var foot := _stage(g[0], g[1], h)
		# only the sides that are turned to the eye: seen from above, the far ones are under the face
		var seen := (foot - top).dot(Vector2(n.x, -n.y)) > 0.0
		var col := Color(n.x * 0.5 + 0.5, n.y * 0.5 + 0.5, 0, 1.0 if seen else 0.0)
		if (g[0] == 0.0 or g[0] == 1.0) and (g[1] == 0.0 or g[1] == 1.0):      # the corners are round, and so is the edge under them
			foot = _stage(lerpf(g[0], 0.5, 0.030), lerpf(g[1], 0.5, 0.022), h)
		V.append(_stage(lerpf(g[0], 0.5, 0.034), lerpf(g[1], 0.5, 0.025), h + thick))      # well under the face, so that no gap shows between them
		V.append(foot)
		U.append(Vector2(run, 0))
		U.append(Vector2(run, 1))
		C.append(col)
		C.append(col)
		run += _w / nx
		if k > 0:
			var q := k * 2
			I.append_array([q - 2, q, q - 1, q, q + 1, q - 1])
	_edge.mesh = _mesh(V, U, C, I)
	# its shadow on the ground
	V = PackedVector2Array(); U = PackedVector2Array(); C = PackedColorArray(); I = PackedInt32Array()
	var d := _dir()
	var rim := RIM * (1.0 + up + hop * 6.0)
	var SX := nx
	var SY := ny
	var wn := _w * (1.0 if turned >= 1.0 or turned <= 0.0 else maxf(0.10, absf(cos(turned * PI))))      # on its edge it hardly throws one
	(_shadow.material as ShaderMaterial).set_shader_parameter("half_size", Vector2(wn, _hh) * 0.5)
	for j in SY + 1:
		for i in SX + 1:
			var x := (float(i) / SX - 0.5) * (wn + 2.0 * rim)
			var y := (float(j) / SY - 0.5) * (_hh + 2.0 * rim)
			var h := _height(x / wn + 0.5, y / _hh + 0.5) + thick * 0.5 + 0.05 * up + hop
			var p: Vector3 = _p.at + _u * x + _v * y + Vector3(d.x, 0, d.y) * h
			V.append(_p.cam.see(p))
			U.append(Vector2(x, y))
			C.append(Color(clampf(h * 12.0, 0, 1), 0, 0, 1))
			if i < SX and j < SY:
				var q := j * (SX + 1) + i
				I.append_array([q, q + 1, q + SX + 1, q + 1, q + SX + 2, q + SX + 1])
	_shadow.mesh = _mesh(V, U, C, I)
	for m in _mats:
		m.set_shader_parameter("up", up)

## How much of the lamp reaches this point of the card (1 without a lamp): it falls off across the face.
func _lamp_at(a: float, b: float) -> float:
	var L: Dictionary = _p.get("light", {})
	if not L.has("lamp"):
		return 1.0
	var d: Vector3 = L.lamp - (_p.at + _u * ((a - 0.5) * _w) + _v * ((b - 0.5) * _hh))
	var r := d.length()
	return clampf(float(L.get("power", 1.0)) * maxf(d.y / r, 0.0) / (1.0 + pow(r / float(L.get("reach", 2.0)), 2.0)) + float(L.get("fill", 0.18)), 0.0, 1.0)

func _u_xz(n: Vector2) -> Vector2:
	return Vector2(_u.x * n.x + _v.x * n.y, _u.z * n.x + _v.z * n.y)

static func _mesh(V: PackedVector2Array, U: PackedVector2Array, C: PackedColorArray, I: PackedInt32Array) -> ArrayMesh:
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = V
	a[Mesh.ARRAY_TEX_UV] = U
	a[Mesh.ARRAY_COLOR] = C
	a[Mesh.ARRAY_INDEX] = I
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a, [], {}, Mesh.ARRAY_FLAG_USE_2D_VERTICES)
	return m

# ------------------------------------------------------------------ up to the eye and down again
func _set_up(v: float) -> void:
	up = v
	if _face != null:
		_build()

func raise(to: Rect2, dur := 0.16) -> Tween:
	if to.size.x > 0.0:
		_to = to
	if _tw != null and _tw.is_valid():
		_tw.kill()
	_tw = create_tween()
	_tw.tween_property(self, "up", 1.0 if to.size.x > 0.0 else 0.0, dur).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	return _tw

## To another place: at `to`, turned by `yaw`, as wide as `w`. `over`: its back is up when it starts and its face when it lands.
func go(to: Vector3, yaw: float, w: float, dur := 0.4, over := false, delay := 0.0) -> Tween:
	var a: Vector3 = _p.at
	var y0 := atan2(_u.z, _u.x)
	var w0 := _w
	if over:
		turned = 0.0
		_side()
	if _go_tw != null and _go_tw.is_valid():
		_go_tw.kill()
	_go_tw = create_tween()
	if delay > 0.0:
		_go_tw.tween_interval(delay)
	_go_tw.tween_method(func(t: float):
		_p.at = a.lerp(to, t)
		var q := lerpf(y0, yaw, t)
		_u = Vector3(cos(q), 0, sin(q))
		_v = Vector3(-sin(q), 0, cos(q))
		_w = lerpf(w0, w, t)
		_hh = _w * float(UiCard.H) / UiCard.W
		hop = 0.07 * sin(t * PI)
		if over:
			turned = smoothstep(0.15, 0.85, t)
			_side()
		for m in _mats:
			m.set_shader_parameter("size", Vector2(_w, _hh))
			m.set_shader_parameter("half_size", Vector2(_w, _hh) * 0.5)
		_build(), 0.0, 1.0, dur).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN_OUT)
	return _go_tw

## The four corners as they lie on the stage (bottom left, bottom right, top right, top left), for whoever wants to know where the pointer is.
func outline() -> PackedVector2Array:
	return PackedVector2Array([_stage(0, 0, 0), _stage(1, 0, 0), _stage(1, 1, 0), _stage(0, 1, 0)])
