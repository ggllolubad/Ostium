class_name SpoilsFall
extends Node2D
## The camera going down from the end of a fight to the floor where the foes fell (Cole, 2026-12-23), about 0.8 s, at the player's own frame rate and without blur.
## Nothing is drawn beforehand: the room was built in metres, so the fight's last picture is stood up again where it was (the wall and the fighters on an upright plane, the ground on the ground) and the
## floor picture is laid on the same ground; one eye then moves from the fight's place to the place over the floor.

const STAGE_Z := 6.3           # where the fighters stand, metres from the fight's eye (art/party/scenes/room3)
const FIGHT_EYE := Vector3(0, 1.2, 0)
const FIGHT_FL := 652.0        # its lens and the middle of its picture, in the painting's units (1480 x 480)
const FIGHT_MID := Vector2(740, 300)

var shot: Texture2D            # the fight's last picture
var shot_rect: Rect2           # where it lies on the stage
var floor_tex: Texture2D
var to: TableSet.Cam           # the eye over the floor
var ground := 0.0
var floor_rect := Rect2(-400, -125, 2400, 1250)   # what the floor's picture shows, stage px
var _k := 1.0                  # stage px a painting unit
var _o := Vector2.ZERO         # where the painting's corner lies on the stage
var _wall: MeshInstance2D
var _near: MeshInstance2D
var _floor: MeshInstance2D

func setup(room_root: Control, on: CanvasItem) -> void:
	var t := on.get_global_transform().affine_inverse() * room_root.get_global_transform()
	_o = t * Vector2(60, 96)          # main.gd _room_layer
	_k = t.get_scale().x
	var dark := ColorRect.new()
	dark.color = Color(0.03, 0.025, 0.03)
	Stage.bleed(dark)
	dark.size = Stage.SIZE
	add_child(dark)
	_wall = _part(shot)
	_near = _part(shot)
	_floor = _part(floor_tex)

func _part(t: Texture2D) -> MeshInstance2D:
	var m := MeshInstance2D.new()
	m.texture = t
	m.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	add_child(m)
	return m

## The eye at the moment u: where it is, how far it looks down, its lens and the middle of its picture on the stage.
## It goes forward first and looks down as it arrives: never so far down that the foot of the view would see ground nearer than the floor's picture reaches.
func _eye(u: float) -> Array:
	var e := TableSet.ease_in(u)
	var go := TableSet.ease_in(minf(1.0, u * 1.14))
	var fl := exp(lerpf(log(FIGHT_FL * _k), log(to.fl), e))
	var mid := (_o + FIGHT_MID * Vector2(_k, _k * 0.97917)).lerp(Vector2(800, to.hz), e)
	var eye := FIGHT_EYE.lerp(to.eye, go)
	var foot := atan((shot_rect.end.y - mid.y) / fl)                     # from the middle of the view down to its foot
	var back := to.eye.z - eye.z                                        # how far behind its last place it still is
	var most := atan((eye.y - ground) / maxf(back + 0.10, 0.05)) - foot
	var far := smoothstep(0.3, 1.1, back)                                # from far off the fight's own ground still serves
	return [eye, minf(to.ph * (0.75 * e + 0.25 * e * e), lerpf(maxf(most, 0.0), to.ph, far)), fl, mid]

func show_at(u: float) -> void:
	var c := _eye(u)
	var w := shot_rect
	var fy := _o.y + (FIGHT_MID.y + (FIGHT_EYE.y - ground) * FIGHT_FL / STAGE_Z) * _k * 0.97917
	_wall.mesh = _sheet(c, 14, 10, func(a: float, b: float) -> Array:
		var s := Vector2(w.position.x + a * w.size.x, lerpf(w.position.y, fy, b))
		var q := (s - _o) / Vector2(_k, _k * 0.97917)
		return [Vector3((q.x - FIGHT_MID.x) * STAGE_Z / FIGHT_FL, FIGHT_EYE.y - (q.y - FIGHT_MID.y) * STAGE_Z / FIGHT_FL, STAGE_Z), (s - w.position) / w.size, 1.0])
	_near.mesh = _sheet(c, 14, 12, func(a: float, b: float) -> Array:
		var s := Vector2(w.position.x + a * w.size.x, lerpf(fy, w.end.y, b))
		var q := (s - _o) / Vector2(_k, _k * 0.97917)
		var z := (FIGHT_EYE.y - ground) * FIGHT_FL / (q.y - FIGHT_MID.y)
		return [Vector3((q.x - FIGHT_MID.x) * z / FIGHT_FL, ground, z), (s - w.position) / w.size, 1.0])
	var on := smoothstep(0.12, 0.5, u)
	var rim := 1.0 - smoothstep(0.55, 0.95, u)
	_floor.mesh = _sheet(c, 24, 16, func(a: float, b: float) -> Array:
		var s := floor_rect.position + floor_rect.size * Vector2(a, b)
		var f := minf(minf(a, 1.0 - a) * 7.0, minf(b, 1.0 - b) * 6.0)      # its rim is soft until it fills the view
		return [to.at(s, ground), Vector2(a, b), on * lerpf(1.0, clampf(f, 0.0, 1.0), rim)])
	_wall.modulate = Color(1, 1, 1, 1.0 - smoothstep(0.86, 0.97, u))

## A sheet of the world as this eye sees it: f(a, b) -> [point, uv, how solid].
func _sheet(c: Array, nx: int, ny: int, f: Callable) -> ArrayMesh:
	var V := PackedVector2Array()
	var U := PackedVector2Array()
	var C := PackedColorArray()
	var I := PackedInt32Array()
	var cs := cos(c[1])
	var sn := sin(c[1])
	for j in ny + 1:
		for i in nx + 1:
			var r: Array = f.call(float(i) / nx, float(j) / ny)
			var q: Vector3 = r[0] - c[0]
			var y := q.y * cs + q.z * sn
			var z := q.z * cs - q.y * sn
			var a: float = r[2]
			if z < 0.32:               # beside or behind the eye
				a = 0.0
				z = 0.32
			V.append(c[3] + Vector2(q.x, -y) * (c[2] / z))
			U.append(r[1])
			C.append(Color(1, 1, 1, a))
			if i < nx and j < ny:
				var k := j * (nx + 1) + i
				I.append_array([k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1])
	return CardLie._mesh(V, U, C, I)
