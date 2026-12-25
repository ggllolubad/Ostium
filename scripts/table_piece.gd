class_name TablePiece
extends Node2D
## One thing lying on a keeper's table: its picture, its shadow, and how both stand while the camera moves. It rises off the cloth when the pointer is
## on it, and goes from place to place when it is taken up or put down.

const RISE := 11.0       # stage px it comes up
const SHADOW := preload("res://shaders/table_shadow.gdshader")
const CONTACT := preload("res://shaders/table_contact.gdshader")
const CHALK := preload("res://shaders/table_chalk.gdshader")

var kit: TableSet
var key := ""                # what it is (TableView._lay)
var ref: Variant = null      # the item's own record, where it has one
var place := ""
var id := ""
var spot := Vector2.ZERO     # where it lies, stage px of the table's view
var baked := false           # the pictures of the move have it drawn in: it is only shown when the camera has come to rest
var hit: Button = null
var world := Vector3.ZERO
var pic: Sprite2D
var views: Array = []        # the same thing drawn from the door and from half way: [{cam, spr, d}], for the camera's way
var shade: Sprite2D
var touch: Sprite2D = null   # its shadow as seen from the door, close about it
var _td := {}
var _door := Vector2(1, 0)     # places.<place>.door in table.json: how much smaller, and how many stage px further back, it stands seen from the door, where the low eye would lay it over its own price slip
var _dk := 1.0
var _tc: TableSet.Cam = null
var _tk := 1.0               # paper throws less than a bottle
var lift := 0.0: set = _set_lift
var trip := Vector2.ZERO     # how far it still is from its spot, while it travels
var grow := 1.0
var _d := {}
var _mat: ShaderMaterial
var _u := 1.0
var _tw: Tween
var _tl: Tween

## `under`: the layer of shadows; this node goes into the layer of things.
func setup(k: TableSet, plc: String, thing: String, at: Vector2, under: Node) -> TablePiece:
	kit = k
	place = plc
	id = thing
	baked = plc == "things"
	var S := k.sheet(plc)
	_d = S.map.get(thing, {})
	spot = Vector2(_d.at[0], _d.at[1]) if _d.has("at") else at
	var pl: Dictionary = (k.J.places as Dictionary).get(plc, {})
	if pl.has("door"):
		_door = Vector2(pl.door[0], pl.door[1])
	world = k.table.at(spot, float(pl.get("y", k.top + 0.008)))
	pic = _sprite(S.tex, _d.get("r", []))
	add_child(pic)
	shade = _sprite(S.sh, _d.get("s", []))
	_mat = ShaderMaterial.new()
	_mat.shader = SHADOW
	shade.material = _mat
	under.add_child(shade)
	for v in [["room_", k.room], ["mid_", k.mid]]:
		var vp := String(v[0]) + plc.get_slice("_", 0)
		if k.has_thing(vp, thing):
			var d: Dictionary = k.sheet(vp).map[thing]
			var sp := _sprite(k.sheet(vp).tex, d.r)
			add_child(sp)
			views.append({"cam": v[1], "spr": sp, "d": d})
			if v[0] == "room_" and d.has("s") and k.sheet(vp).sh != null:
				_touch(k.sheet(vp).sh, d, v[1], under)
	tree_exiting.connect(func():
		for n in [shade, touch]:
			if is_instance_valid(n):
				n.queue_free())
	pose(1.0)
	return self

## The sheet holds the ground's horizon too, far behind the thing: only what lies within a hand of it is used.
func _touch(t: Texture2D, d: Dictionary, cam: TableSet.Cam, under: Node) -> void:
	var px: float = d.s[2] / maxf(d.sw[0], 0.01)      # sheet px a stage px
	var up := cam.see(world + Vector3(0, 0, 0.2)).y - cam.see(world).y
	var skip := maxf(0.0, (up - 2.0 - float(d.so[1])) * px)
	if skip >= float(d.s[3]) - 4.0:
		return
	_td = {"o": [d.so[0], float(d.so[1]) + skip / px], "w": [d.sw[0], (float(d.s[3]) - skip) / px], "r": [d.s[0], float(d.s[1]) + skip, d.s[2], float(d.s[3]) - skip]}
	_tc = cam
	_tk = 0.4 if place == "ward" else 1.0
	touch = _sprite(t, _td.r)
	var m := ShaderMaterial.new()
	m.shader = CONTACT
	m.set_shader_parameter("spx", px)
	touch.material = m
	under.add_child(touch)

static func _sprite(t: Texture2D, r: Array) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = t
	s.centered = false
	s.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	if r.size() == 4:
		s.region_enabled = true
		s.region_filter_clip_enabled = true
		s.region_rect = Rect2(r[0], r[1], r[2], r[3])
	return s

## How it stands at the moment u of the camera's way. `c`: the camera there (kit.between(u)).
func pose(u: float, c: TableSet.Cam = null) -> void:
	_u = u
	if _d.is_empty():
		return
	var up := lift * RISE
	if u >= 1.0:
		position = spot + trip
		pic.position = Vector2(_d.o[0], _d.o[1]) * grow - Vector2(0, up)
		pic.scale = Vector2(_d.w[0] / _d.r[2], _d.w[1] / _d.r[3]) * grow * (1.0 + 0.03 * lift)
		shade.position = position + Vector2(_d.so[0], _d.so[1]) * grow
		shade.scale = Vector2(_d.sw[0] / _d.s[2], _d.sw[1] / _d.s[3]) * grow
		pic.modulate.a = 1.0
		pic.visible = true
		visible = true
		shade.visible = true
		if touch != null:
			touch.visible = false
		for v in views:
			v.spr.visible = false
		if hit != null:
			for n in hit.get_children():        # the words on its tag go up with it
				if n is Control:
					if not n.has_meta("rest"):
						n.set_meta("rest", (n as Control).position.y)
					(n as Control).position.y = float(n.get_meta("rest")) - up
		return
	if baked:
		visible = false
		shade.visible = false
		if touch != null:
			touch.visible = false
		return
	if c == null:
		c = kit.between(u)
	var near := smoothstep(0.0, 0.6, u)
	_dk = lerpf(_door.x, 1.0, near)
	position = c.see(world) + Vector2(0, _door.y * (1.0 - near))
	var st := _stand(pic, _d, kit.table, c)
	shade.position = position + Vector2(_d.so[0], _d.so[1] * st.y) * st.x
	shade.scale = Vector2(_d.sw[0] / _d.s[2], _d.sw[1] / _d.s[3] * st.y) * st.x
	pic.modulate.a = 1.0
	if touch != null:
		_stand(touch, _td, _tc, c)
		touch.position += position
		touch.modulate.a = _tk * (1.0 - smoothstep(0.28, 0.45, u))
		touch.visible = touch.modulate.a > 0.0
	if views.size() == 2:
		# each picture is shown while the eye is near the place it was drawn from; the later one comes in over the earlier
		var w := [1.0, smoothstep(0.30, 0.40, u), smoothstep(0.60, 0.70, u)]
		for i in 2:
			var v: Dictionary = views[i]
			var spr: Sprite2D = v.spr
			_stand(spr, v.d, v.cam, c)
			spr.visible = w[i + 1] < 1.0 and w[i] > 0.0
			spr.modulate.a = w[i]
		pic.modulate.a = w[2]
		pic.visible = w[2] > 0.0
		move_child(pic, -1)

## A picture drawn from `from`, as it stands seen from `c`: nearer or farther, and flatter the lower the eye is. Returns both factors.
func _stand(s: Sprite2D, d: Dictionary, from: TableSet.Cam, c: TableSet.Cam) -> Vector2:
	var k := c.scale_at(world) / from.scale_at(world) * _dk
	var q := c.steep(world) / from.steep(world)
	s.position = Vector2(d.o[0], d.o[1] * q) * k
	s.scale = Vector2(d.w[0] / d.r[2], d.w[1] / d.r[3] * q) * k
	return Vector2(k, q)

func _set_lift(v: float) -> void:
	lift = v
	if _mat != null:
		_mat.set_shader_parameter("lift", v)
	z_index = 1 if v > 0.02 else 0
	if _u >= 1.0:
		pose(1.0)

func raise(on: bool) -> void:
	if _tl != null and _tl.is_valid():
		_tl.kill()
	_tl = create_tween()
	_tl.tween_property(self, "lift", 1.0 if on else 0.0, 0.13 if on else 0.18).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT if on else Tween.EASE_IN)

## Comes from another spot, or down onto its own.
func come(from: Vector2, size_there := 1.0) -> void:
	if _tw != null and _tw.is_valid():
		_tw.kill()
	var a := from - spot
	var far_ := a.length() > 4.0
	var go := func(u: float) -> void:
		trip = a * (1.0 - u)
		grow = lerpf(size_there, 1.0, u)
		lift = (sin(u * PI) * 1.6 if far_ else 1.0 - u)
	go.call(0.0)
	_tw = create_tween()
	_tw.tween_method(go, 0.0, 1.0, clampf(0.16 + a.length() / 3600.0, 0.16, 0.36)).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)

## Picked up and gone; `to`: put down there first.
func go(to := Vector2.INF) -> void:
	if hit != null:
		hit.queue_free()
		hit = null
	var tw := create_tween()
	if to != Vector2.INF and to.distance_to(spot) > 4.0:
		var a := to - spot
		tw.tween_method(func(v: float):
			trip = a * v
			lift = sin(v * PI) * 1.6, 0.0, 1.0, 0.26).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
		tw.tween_property(self, "modulate:a", 0.0, 0.10)
		tw.parallel().tween_property(shade, "modulate:a", 0.0, 0.10)
	else:
		tw.tween_property(self, "lift", 1.6, 0.14)
		tw.parallel().tween_property(self, "modulate:a", 0.0, 0.16)
		tw.parallel().tween_property(shade, "modulate:a", 0.0, 0.16)
	tw.tween_callback(queue_free)

## The chalk line where it lay.
static func mark(k: TableSet, plc: String, thing: String, at: Vector2) -> Node2D:
	var n := Node2D.new()
	var d: Dictionary = k.sheet(plc).map.get(thing, {})
	if d.is_empty():
		return n
	var s := _sprite(k.sheet(plc).tex, d.r)
	var m := ShaderMaterial.new()
	m.shader = CHALK
	s.material = m
	s.position = at + Vector2(d.o[0], d.o[1])
	s.scale = Vector2(d.w[0] / d.r[2], d.w[1] / d.r[3])
	n.add_child(s)
	return n
