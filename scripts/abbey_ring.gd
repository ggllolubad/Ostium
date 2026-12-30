class_name AbbeyRing
extends Control
## The abbey yard as one round town (Cole, 2026-12-05: the abbey rebuild). Prototype: the baked 360-degree panorama of
## the yard (art/abbey_mock/yard3d/bake.py -> assets/art/hub/ring/yard_0/1.webp) shown through shaders/abbey_ring.gdshader, which
## turns it into a true perspective view at the current heading. The player turns by dragging, or with the arrow keys
## or A and D (the same on Windows and macOS); a turn coasts to a stop.
## Hovering a building lifts it, rings it in gold and shows its plaque (the hover mask, yard_mask.png, says which
## building is under the cursor); clicking it emits building_pressed. The abbey's hub (scripts/hub.gd show_garth) since
## 2026-12-05; tests/ring_shot.gd shoots it at given headings.

signal building_pressed(key: String)
signal saints_answered   ## the seven saints' heads touched in their order (the secret that shows the playtest switch)

## The seven saints in the gallery over the church door, left to right: each head as [azimuth, panorama row], written
## with the picture into yard.json by art/abbey_mock/yard3d/bake.py (Cole, 2026-12-20: a secret, "click all the heads of
## the statues on the front of the church in some order", the upper ones only). Touching them in SAINT_ORDER shows the
## playtest switch in Settings.
var saints: Array = []
const SAINT_R := 12.0                  # a head's reach, in stage px at the middle of the view
const SAINT_ORDER := [3, 0, 6, 1, 5, 2, 4]   # the middle saint, then the outer pair, then inward (left before right)
var _saint_step := 0

const PANO := "res://assets/art/hub/ring/yard_0.webp"   # and yard_1.webp: the strip in two halves (art/abbey_mock/yard3d/bake.py)
const PANO1 := "res://assets/art/hub/ring/yard_1.webp"
const META := "res://assets/art/hub/ring/yard.json"
const MASK := "res://assets/art/hub/ring/yard_mask.png"
const NAMES := {"church": ["The Church", "Descend"], "almonry": ["Almonry", "Stock & belt"], "smithy": ["Smithy", "Arms & runes"], "cellarium": ["Cellarium", "Provisions"],
	"infirmarium": ["Infirmarium", "Healing"], "guesthouse": ["Guesthouse", "The roster"], "scriptorium": ["Scriptorium", "The Codex"], "sacristy": ["Sacristy", "Relics & Teeth"],
	"chapter": ["Chapter House", "Unlocks & vows"]}
const FL := 760.0          # stage px per radian
const KEY_SPEED := 1.6     # radians per second with a key held
const FRICTION := 5.0      # how fast a flung turn settles

var heading := 0.0
var life: YardLife
## The title's view of the yard (1) or the player's own (0), and the way between them (hub.gd _set_pan): the title stands
## further back with the church whole at right of centre, the moon by its tower and the dark at left for the menu; going in,
## the view comes forward and down to where the player stands, turning to whatever they last faced (2026-12-23).
const TITLE_FL := 585.0                        # stage px per radian there: a wider view, so the whole front stands in it
const TITLE_EYE := Vector2(1085, 716)          # where its straight-ahead falls on the stage (a shifted lens: nothing leans)
const TITLE_LIFT := 40.0
const TITLE_HEAD := 0.0349                     # facing the church door
var view_fl := FL
var view_eye := Vector2(800, 600)
var lift := 0.0
var title := 0.0:
	set(v):
		title = v
		view_fl = lerpf(FL, TITLE_FL, v)
		view_eye = Vector2(800, 600).lerp(Vector2(800, TITLE_EYE.y) if ahead else TITLE_EYE, v)
		lift = TITLE_LIFT * v
		if _mat:
			_push()
var ahead := false                # from the title's distance, but straight at the church: through the gate (coop_gate.gd)
## the way the view looks: the player's heading, or the title's
func view_heading() -> float:
	return heading if ahead else lerp_angle(heading, TITLE_HEAD, title)
var _vel := 0.0
var _drag := false
var _rect: ColorRect
var _mat: ShaderMaterial
var _meta: Dictionary
var _mask: Image
var _hover := ""
var _hover_amt := 0.0
var _point := ""           # the building a tip points at (point_at), ringed on its own outline until the tip is gone
var _point_frame := -9
var _ringed := ""          # whose outline the shader is drawing
var _plaque: PanelContainer
var _plaque_name: Label
var _plaque_sub: Label
var _press_at := Vector2.ZERO
var _mouse_seen := false   # the pointer has moved over the view (so hover follows it as the view coasts)
## Whether the player may turn and click (the hub holds it off under the title, a panel or a transition)
var can_input: Callable = func(): return true
## Stage rects the plaque must not lie over (hub.gd: what its own signs and counters cover)
var keep_out: Callable = func(): return []
## Set before the ring enters the tree: the view stays turned to this building and only it can be entered (the browser
## demo, scripts/demo.gd). The others still name themselves on hover.
var lock := ""

func _ready() -> void:
	set_anchors_preset(Control.PRESET_TOP_LEFT)
	position = Vector2.ZERO
	size = Stage.SIZE
	mouse_filter = Control.MOUSE_FILTER_STOP
	_rect = ColorRect.new()
	_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_mat = ShaderMaterial.new()
	_mat.shader = preload("res://shaders/abbey_ring.gdshader")
	var tex: Texture2D = load(PANO)
	_mat.set_shader_parameter("pano", tex)
	_mat.set_shader_parameter("pano1", load(PANO1))
	var meta: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(META))
	_meta = meta
	saints = meta.get("saints", [])
	var mtex: Texture2D = load(MASK)
	_mask = mtex.get_image()
	if _mask.is_compressed():
		_mask.decompress()
	_mat.set_shader_parameter("mask", mtex)
	_mat.set_shader_parameter("mask_size", Vector2(mtex.get_width(), mtex.get_height()))
	_mat.set_shader_parameter("pano_fl", float(meta.get("fl", FL)))
	_mat.set_shader_parameter("pano_hz", float(meta.get("hz", 720.0)))
	# the whole strip's size, not one half's: the shader finds which half holds a column from it, and a half's own
	# width (strip / 2 + both pads) put the halves' joins a few columns out, a seam through the church and past the
	# gatehouse (Cole, 2026-12-06)
	var split: Dictionary = meta.get("split", {})
	_mat.set_shader_parameter("pano_size", Vector2(float(meta.get("width", tex.get_width())), float(meta.get("height", tex.get_height()))))
	_mat.set_shader_parameter("pano_pad", float(split.get("pad", 8)))
	_rect.material = _mat
	add_child(_rect)
	_rect.position = Vector2.ZERO
	_rect.size = Stage.SIZE
	Stage.bleed(_rect)   # the view runs out to the window's edges on any screen shape
	life = YardLife.new()   # the people of the yard, over the panorama and under the plaque (scripts/yard_life.gd)
	add_child(life)
	life.setup(self, meta)
	_build_plaque()
	if lock != "" and _meta.get("buildings", {}).has(lock):
		heading = wrapf(float(_meta.buildings[lock].az), -PI, PI)
	_push()

# ---- hover
func _build_plaque() -> void:
	UiStyle.load_fonts()
	_plaque = PanelContainer.new()
	_plaque.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_plaque.add_theme_stylebox_override("panel", UiStyle.box(Color(0.086, 0.078, 0.102, 0.92), Color(0.77, 0.63, 0.38), 2, true))
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", -2)
	_plaque_name = UiStyle.label("", 22, UiStyle.font_sc, Color(0.94, 0.89, 0.77))
	_plaque_sub = UiStyle.label("", 15, UiStyle.font_it, Color(0.77, 0.67, 0.47))
	for l in [_plaque_name, _plaque_sub]:
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		v.add_child(l)
	_plaque.add_child(v)
	_plaque.visible = false
	add_child(_plaque)

## The stage point (x, y) as a point on the panorama: [azimuth in radians, row]
func _pano_at(p: Vector2) -> Vector2:
	var t := (p.x - 800.0) / FL
	var a := heading + atan(t)
	var v := float(_meta.get("hz", 720.0)) + (p.y - 600.0 - lift) / FL * float(_meta.get("fl", FL)) / sqrt(1.0 + t * t)
	return Vector2(a, v)

## The gallery saint whose head is under a stage point (0-6, left to right), or -1
func saint_at(p: Vector2) -> int:
	var q := _pano_at(p)
	var vk: float = FL / float(_meta.get("fl", FL))   # panorama rows to stage px
	for i in saints.size():
		var da: float = absf(wrapf(q.x - float(saints[i][0]), -PI, PI)) * FL
		var dv: float = absf(q.y - float(saints[i][1])) * vk
		if da * da + dv * dv <= SAINT_R * SAINT_R:
			return i
	return -1

## A touch on a saint's head: the right one presses in like a stone button and moves the order on; any other gives a
## dull dead knock and starts the order again, and if some were already pressed they grind back out a moment later
## (Cole, 2026-12-20: a stone press when right, a duller sound when wrong, and a separate reset sound). The answer
## itself (the seventh) is hub.gd's. True when the touch was on a head, so the click does not also open the church.
func touch_saint(i: int) -> bool:
	if i < 0 or Demo.active():
		return false
	if i == SAINT_ORDER[_saint_step]:
		_saint_step += 1
		if _saint_step >= SAINT_ORDER.size():
			_saint_step = 0
			saints_answered.emit()
		else:
			Sfx.play("hub.saint.press")
		return true
	var had := _saint_step
	_saint_step = 0
	Sfx.play("hub.saint.wrong")
	if had > 0 and is_inside_tree():
		get_tree().create_timer(0.32).timeout.connect(func(): Sfx.play("hub.saint.reset"))
	return true

## The building under a stage point, or ""
func building_at(p: Vector2) -> String:
	var q := _pano_at(p)
	var mw := _mask.get_width()
	var mh := _mask.get_height()
	var x := int(posmod(int(floor(fposmod(q.x / TAU, 1.0) * mw)), mw))
	var y := int(clamp(q.y / float(_meta.get("height", 1244)) * mh, 0, mh - 1))
	var c := _mask.get_pixel(x, y)
	for k in _meta.get("buildings", {}):
		var col: Array = _meta.buildings[k].colour
		if absf(c.r * 255.0 - col[0]) < 20 and absf(c.g * 255.0 - col[1]) < 20 and absf(c.b * 255.0 - col[2]) < 20 and (col[0] + col[1] + col[2]) > 0:
			return k
	return ""

func hover_at(p: Vector2) -> void:
	var k := building_at(p)
	if k == "gate":
		k = ""
	if k != _hover:
		_hover = k
		if k != "":
			_ring_on(k)
			_plaque_name.text = NAMES.get(k, [k, ""])[0]
			_plaque_sub.text = NAMES.get(k, [k, ""])[1] if lock == "" or k == lock else "In the full game"
	mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND if _hover != "" else Control.CURSOR_ARROW

func _ring_on(k: String) -> void:
	_ringed = k
	var col: Array = _meta.buildings[k].colour
	_mat.set_shader_parameter("hover_col", Vector3(col[0] / 255.0, col[1] / 255.0, col[2] / 255.0))

## A tip points at a building: the same gold ring as under the pointer, on the building's own outline, slowly swelling.
## Asked for again every frame the tip is up; under the pointer another building still answers as always.
func point_at(key: String) -> void:
	if _meta.get("buildings", {}).has(key):
		_point = key
		_point_frame = Engine.get_process_frames()

func _place_plaque() -> void:
	_plaque.visible = _hover != "" and _hover_amt > 0.02
	if not _plaque.visible:
		return
	var b: Dictionary = _meta.buildings[_hover]
	var rel := wrapf(float(b.az) - heading, -PI, PI)
	if absf(rel) > 1.3:
		_plaque.visible = false
		return
	var t := tan(rel)
	var x := 800.0 + FL * t
	var y := 600.0 + lift + (float(b.v) - float(_meta.hz)) * FL / float(_meta.fl) * sqrt(1.0 + t * t)
	_plaque.reset_size()
	var r := Rect2(Vector2(x - _plaque.size.x * 0.5, maxf(8.0 - Stage.off.y, y - _plaque.size.y - 10.0)), _plaque.size)
	r.position.x = clampf(r.position.x, 12.0 - Stage.off.x, 1588.0 + Stage.off.x - r.size.x)   # whole, also where its house is half out of the view
	# a tall house's plaque stands at the top of the view: under whatever the hub keeps there (the Ostia, the company), never over it
	for k: Rect2 in keep_out.call():
		if r.grow(12.0).intersects(k):
			r.position.y = k.end.y + 14.0
	_plaque.position = r.position.round()
	_plaque.modulate.a = _hover_amt

func set_heading(h: float) -> void:
	if lock != "":
		return
	heading = h
	_push()

func _push() -> void:
	_mat.set_shader_parameter("heading", view_heading())
	_mat.set_shader_parameter("fl", view_fl)
	_mat.set_shader_parameter("eye", view_eye)
	_mat.set_shader_parameter("lift", lift)
	_mat.set_shader_parameter("title", title)
	_mat.set_shader_parameter("rect_origin", _rect.position)
	_mat.set_shader_parameter("rect_size", _rect.size)

func _gui_input(e: InputEvent) -> void:
	if not can_input.call():
		_drag = false
		return
	if e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT:
		_drag = e.pressed
		if e.pressed:
			_vel = 0.0
			_press_at = e.position
		elif e.position.distance_to(_press_at) < 6.0 and touch_saint(saint_at(e.position)):
			pass   # a saint's head, not the church door
		elif e.position.distance_to(_press_at) < 6.0 and _hover != "":
			building_pressed.emit(_hover)   # a click, not the end of a drag
		accept_event()
	elif e is InputEventMouseMotion and not _drag:
		_mouse_seen = true
		hover_at(e.position)
	elif e is InputEventMouseMotion and _drag and lock == "":
		var d: float = -e.relative.x / FL   # the yard follows the cursor
		heading += d
		_vel = d / max(get_process_delta_time(), 1.0 / 240.0)
		accept_event()

func _process(dt: float) -> void:
	var k := 0.0
	var live: bool = can_input.call()
	if not live and _hover != "":
		_hover = ""
		mouse_default_cursor_shape = Control.CURSOR_ARROW
	if not live or lock != "":
		pass
	elif Input.is_key_pressed(KEY_LEFT) or Input.is_physical_key_pressed(KEY_A):
		k -= 1.0
	if live and lock == "" and (Input.is_key_pressed(KEY_RIGHT) or Input.is_physical_key_pressed(KEY_D)):
		k += 1.0
	if k != 0.0:
		_vel = lerp(_vel, k * KEY_SPEED, clamp(dt * 8.0, 0.0, 1.0))
	elif not _drag:
		_vel = lerp(_vel, 0.0, clamp(dt * FRICTION, 0.0, 1.0))
	if not _drag:
		heading += _vel * dt
	heading = wrapf(heading, -PI, PI)
	if live and _mouse_seen and not _drag and absf(_vel) > 0.001:
		hover_at(get_local_mouse_position())
	var pointing := _hover == "" and _point != "" and Engine.get_process_frames() - _point_frame <= 2
	if pointing and _ringed != _point:
		_ring_on(_point)
	var beat := 0.95 if UiStyle.reduced_motion() else 0.88 + 0.12 * sin(Time.get_ticks_msec() / 1000.0 * 3.4)
	_hover_amt = move_toward(_hover_amt, 1.0 if _hover != "" else (beat if pointing else 0.0), dt * 6.0)
	_mat.set_shader_parameter("hover_amt", _hover_amt)
	_place_plaque()
	_push()

## A building's own extent on the panorama, from the hover mask: [azimuth left of its middle, right of it, its top row].
var _extents := {}
func _extent(key: String) -> Array:
	if _extents.has(key):
		return _extents[key]
	var b: Dictionary = _meta.buildings[key]
	var mw := _mask.get_width()
	var mh := _mask.get_height()
	var out := [0.0, 0.0, float(b.v)]
	var mid := fposmod(float(b.az) / TAU, 1.0) * mw
	var half := int(0.75 / TAU * mw)
	for dx in range(-half, half + 1, 2):
		var x := posmod(int(mid) + dx, mw)
		for y in range(0, mh, 2):
			var c := _mask.get_pixel(x, y)
			if absf(c.r * 255.0 - b.colour[0]) < 20 and absf(c.g * 255.0 - b.colour[1]) < 20 and absf(c.b * 255.0 - b.colour[2]) < 20:
				var a := float(dx) / mw * TAU
				out = [minf(out[0], a), maxf(out[1], a), minf(out[2], float(y) / mh * float(_meta.get("height", 1244)))]
				break
	_extents[key] = out
	return out

## Where a building stands on the stage at the current heading (its whole front, from its roof down to the ground), or an
## empty rect when it is behind the player: lessons point at buildings with it (hub.gd)
func rect_of(key: String) -> Rect2:
	var b: Dictionary = _meta.get("buildings", {}).get(key, {})
	if b.is_empty():
		return Rect2()
	var rel := wrapf(float(b.az) - heading, -PI, PI)
	if absf(rel) > 0.75:
		return Rect2()
	var ex := _extent(key)
	var x0 := 800.0 + FL * tan(maxf(rel + ex[0], -1.2))
	var x1 := 800.0 + FL * tan(minf(rel + ex[1], 1.2))
	var t := tan(rel)
	var top: float = 600.0 + lift + (ex[2] - float(_meta.hz)) * FL / float(_meta.fl) * sqrt(1.0 + t * t)
	var foot := 600.0 + 90.0
	return Rect2(x0, top, maxf(80.0, x1 - x0), maxf(80.0, foot - top))

## Turn smoothly to face a building (a lesson pointing at it)
var _facing := ""
func face(key: String, secs := 1.2) -> void:
	var b: Dictionary = _meta.get("buildings", {}).get(key, {})
	if b.is_empty() or _facing == key or lock != "":
		return
	_facing = key
	_vel = 0.0
	var to := heading + wrapf(float(b.az) - heading, -PI, PI)
	var tw := create_tween()
	tw.tween_method(set_heading, heading, to, secs).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	tw.tween_callback(func(): _facing = "")
