class_name TableSet
extends RefCounted
## What one keeper's table is made of (Cole, 2026-12-23): its layout, its two cameras, its pictures. One is held while the player is in that room and
## let go at the door. The pictures are drawn by art/abbey_mock/ink3/table_<shop>.py and tools/art/items3d/shoot.py from the room's own scene.

const DIR := "res://assets/art/hub/tables/"
## The tables there are; every other shop keeps its panel (ShopPanel). The old panel of a shop with a table comes back with
## `-- --old-panels` on the command line or "shop_tables": false in settings.json.
const SHOPS := {"smithy": "res://scripts/table_smithy.gd", "cellarium": "res://scripts/table_cellarium.gd", "almonry": "res://scripts/table_almonry.gd", "sacristy": "res://scripts/table_sacristy.gd", "infirmarium": "res://scripts/table_infirmarium.gd", "scriptorium": "res://scripts/table_scriptorium.gd", "guesthouse": "res://scripts/table_guesthouse.gd", "chapter": "res://scripts/table_chapter.gd"}

static var now: TableSet = null

var shop := ""
var J := {}
var room := Cam.new()
var table := Cam.new()
var mid := Cam.new()            # half way between the two: the things are drawn from there as well
var top := 0.8
var laid := {}                 # name -> the nets its writing goes through (LaidInk): the leaves of an open book, a slip that lies askew
var steps := 24
var reach: Dictionary = {}      # stage px that full colour stands for in each picture's flow: [frame] -> px
var _sheets := {}
var _want: Array = []
var _held := {}

static func has(which: String) -> bool:
	return SHOPS.has(which) and bool(UiStyle.settings.get("shop_tables", true)) and not OS.get_cmdline_user_args().has("--old-panels") \
		and ResourceLoader.exists(DIR + which + "/table.webp")

## The set for this shop, its pictures asked for on a loader thread at the door of the room.
static func enter(which: String) -> TableSet:
	if now == null or now.shop != which:
		now = TableSet.new()
		now._open(which)
	return now

static func leave() -> void:
	now = null

func _open(which: String) -> void:
	shop = which
	J = Lighting._json(DIR + which + "/table.json")
	room.read(J.room)
	table.read(J.camera)
	mid.read(J.mid)
	top = float(J.top)
	var m: Dictionary = Lighting._json(DIR + which + "/move.json")
	reach = m.get("reach", {})
	laid = Lighting._json(DIR + which + "/laid.json") if FileAccess.file_exists(DIR + which + "/laid.json") else {}
	steps = int(m.get("steps", 24))
	_want = [dir() + "table.webp"]
	for i in range(0, steps + 1):
		if i > 0:
			_want.append(frame_path(i))
		_want.append(flow_path(i))
	for p in ["things"] + (J.places as Dictionary).keys():
		_want.append(sheet_path(p))
		_want.append(sheet_path(p, "_s"))
	if DisplayServer.get_name() != "headless":
		for p in _want:
			if ResourceLoader.exists(p):
				ResourceLoader.load_threaded_request(p)

## The nets of these names, together.
func nets(names: Array) -> Array:
	var out := []
	for n in names:
		out.append_array(laid.get(n, []))
	return out

func dir() -> String:
	return DIR + shop + "/"

func frame_path(i: int) -> String:
	return dir() + "move/m%02d.webp" % i

func flow_path(i: int) -> String:
	return dir() + "move/f%02d.webp" % i

func sheet_path(place: String, tail := "") -> String:
	return dir() + ("things" if place == "things" else "items/" + place) + tail + ".webp"

## A picture of the set: from the loader thread if it is done, waited for if it is not.
func tex(p: String) -> Texture2D:
	if not _held.has(p):
		var t: Texture2D = null
		if ResourceLoader.exists(p):
			var st := ResourceLoader.load_threaded_get_status(p)
			t = ResourceLoader.load_threaded_get(p) if st == ResourceLoader.THREAD_LOAD_IN_PROGRESS or st == ResourceLoader.THREAD_LOAD_LOADED else load(p)
		_held[p] = t
	return _held[p]

## A sheet of things: {tex, sh, map: {id: {r, s, o, w, so, sw}}}
func sheet(place: String) -> Dictionary:
	if not _sheets.has(place):
		_sheets[place] = {"tex": tex(sheet_path(place)), "sh": tex(sheet_path(place, "_s")), "map": Lighting._json(sheet_path(place).replace(".webp", ".json"))}
	return _sheets[place]

func has_thing(place: String, id: String) -> bool:
	return ((J.places as Dictionary).has(place) or place == "things") and (sheet(place).map as Dictionary).has(id)

## The camera at the moment u of the way, 0 the room, 1 the table (table_cam.py `between`: keep the two alike).
func between(u: float) -> Cam:
	return Cam.mix(room, table, ease_in(u))

static func ease_in(u: float) -> float:
	var t := clampf(u, 0.0, 1.0)
	return t * t * t * (t * (6.0 * t - 15.0) + 10.0) * 0.55 + (3.0 * t * t - 2.0 * t * t * t) * 0.45

## The camera of the drawn rooms: where the eye is, how far it looks down, its lens. Points in metres, pictures in stage px.
class Cam:
	var eye := Vector3(0, 1.62, 1.25)
	var fl := 860.0
	var hz := 500.0
	var th := 0.0
	var ph := 0.0
	var _r := Vector3.RIGHT
	var _u := Vector3.UP
	var _f := Vector3(0, 0, 1)

	func read(d: Dictionary) -> void:
		eye = Vector3(d.cx, d.E, d.cz)
		fl = d.FL
		hz = d.HZ
		th = d.th
		ph = d.ph
		_turn()

	func _turn() -> void:
		var a := cos(th)
		var b := sin(th)
		var c := cos(ph)
		var d := sin(ph)
		_r = Vector3(a, 0, -b)
		_u = Vector3(b * d, c, a * d)
		_f = Vector3(b * c, -d, a * c)

	static func mix(a: Cam, b: Cam, u: float) -> Cam:
		var o := Cam.new()
		o.eye = a.eye.lerp(b.eye, u)
		o.fl = exp(log(a.fl) * (1.0 - u) + log(b.fl) * u)
		o.hz = lerpf(a.hz, b.hz, u)
		o.th = lerpf(a.th, b.th, u)
		o.ph = a.ph + (b.ph - a.ph) * (0.8 * u + 0.2 * u * u)
		o._turn()
		return o

	func see(p: Vector3) -> Vector2:
		var q := p - eye
		var z := q.dot(_f)
		return Vector2(800.0 + fl * q.dot(_r) / z, hz - fl * q.dot(_u) / z)

	## stage px a metre at p
	func scale_at(p: Vector3) -> float:
		return fl / (p - eye).dot(_f)

	## the point at height y that the stage pixel s sees
	func at(s: Vector2, y: float) -> Vector3:
		var d := _r * ((s.x - 800.0) / fl) + _u * (-(s.y - hz) / fl) + _f
		return eye + d * ((y - eye.y) / d.y)

	## how steeply the eye looks at p: the sine, 1 from straight above
	func steep(p: Vector3) -> float:
		var q := p - eye
		return clampf(-q.y / q.length(), 0.05, 1.0)
