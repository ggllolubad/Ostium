class_name GreatDoor
extends Control
## The great door in the middle of the church, which leads to the endless descent (Cole, 2026-12-30). Until the first world is cleared it stands shut, chained and locked, as the church's own picture has it.
## Then, on the next visit, a key is set in its lock, the shackles fall, the two leaves open, and behind them something turns: nobody knows where it leads. From then on it stands open in the church,
## and is pressed like any other door.
## Pictures: art/abbey_mock/ink3/menus_set.py church (the open door laid over the church), great_door.py ship (the unlocking, frame by frame).
## This class is the unlocking as it is shown, over the church; the static parts are the door as it stands there.

const DIR := "res://assets/art/ui/setting_out/"
const FILM := DIR + "unlock/"
const AHEAD := 9                       # frames read ahead of the one shown; those behind are let go
static var _j := {}

# ------------------------------------------------------------------ as it stands in the church
static func data(n: String) -> Dictionary:
	if not _j.has(n):
		_j[n] = Lighting._json(DIR + n + ".json")
	return _j[n]

static func drawn() -> bool:
	return ResourceLoader.exists(DIR + "church_great.webp") and not data("church_great").is_empty()

static func has_film() -> bool:
	return ResourceLoader.exists(FILM + "first.webp") and ResourceLoader.exists(FILM + "last.webp") and not data("unlock/unlock").is_empty()

## The first world is cleared, and the door has not yet been seen to open.
static func waits() -> bool:
	return DisplayServer.get_name() != "headless" and Endless.open() and drawn() and has_film() and not bool(Run.meta.get("endless_door", false))

## What turns behind it, for a doorway of this size.
static func swirl(r: Rect2, strength := 1.0, foot := Color.BLACK) -> ColorRect:
	var c := ColorRect.new()
	c.position = r.position
	c.size = r.size
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.set_meta("no_flair", true)
	var m := ShaderMaterial.new()
	m.shader = preload("res://shaders/door_swirl.gdshader")
	m.set_shader_parameter("noise", UiCard.NOISE)
	m.set_shader_parameter("worlds", load(DIR + "worlds.webp"))
	m.set_shader_parameter("aspect", r.size.x / r.size.y)
	m.set_shader_parameter("strength", strength)
	m.set_shader_parameter("foot", Vector3(foot.r, foot.g, foot.b))
	if UiStyle.reduced_motion():
		m.set_shader_parameter("speed", 0.35)
	c.material = m
	return c

## What spills over the threshold: a low mist in the same light, so that nothing ends there in a straight line.
static func mist(r: Rect2) -> Node2D:
	var g := Node2D.new()
	for q in [[0.96, 1.30, 0.20, 0.62], [1.02, 1.75, 0.13, 0.50], [1.00, 0.85, 0.09, 0.55]]:       # how far down, how wide, how high, how bright
		var s := Sprite2D.new()
		s.texture = load("res://assets/art/ui/shop/light.png")
		s.material = SettingOut._add()
		s.position = Vector2(r.get_center().x, r.position.y + r.size.y * q[0])
		s.scale = Vector2(r.size.x * q[1], r.size.y * q[2]) * 1.5 / s.texture.get_size()
		s.modulate = Color(0.40, 0.33, 0.80, q[3])
		g.add_child(s)
		if not UiStyle.reduced_motion():
			g.tree_entered.connect(func():
				var t := s.create_tween().set_loops()
				t.tween_property(s, "modulate:a", q[3] * 0.62, 2.1 + q[1]).set_trans(Tween.TRANS_SINE)
				t.tween_property(s, "modulate:a", q[3], 2.1 + q[1]).set_trans(Tween.TRANS_SINE), CONNECT_ONE_SHOT)
	return g

## The door open in the church, over the church's own picture. Laid before the other doors, so nothing of theirs is covered.
static func stand(ui: RunUI) -> void:
	if not Endless.open() or not drawn() or waits():
		return
	var d := data("church_great")
	var r: Array = d.swirl
	var s := swirl(Rect2(r[0], r[1], r[2], r[3]).grow(2.0), 1.15, Color8(76, 65, 75))
	var p := _laid(ui, "church_great", d)
	ui.screen.add_child(s)
	var f := mist(Rect2(r[0], r[1], r[2], r[3]))
	ui.screen.add_child(f)
	ui.screen.move_child(f, 1)
	ui.screen.move_child(p, 1)                    # on the church's own picture, under the shade that lies over all of it
	ui.screen.move_child(s, 1)

static func _laid(ui: RunUI, n: String, d: Dictionary) -> TextureRect:
	var t: TextureRect = ui._church_img(DIR + n + ".webp", Vector2.ZERO, Vector2.ZERO)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_SCALE
	t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	t.position = Vector2(d.at[0], d.at[1])
	t.size = Vector2(d.size[0], d.size[1])
	return t

## Its hit box, ring and name, as the other doors have them.
static func press(ui: RunUI, hover_name: Label, underway: bool) -> void:
	if not Endless.open() or not drawn() or waits():
		return
	var d := data("church_great")
	var rim := _laid(ui, "church_great_rim", d)
	rim.visible = false
	var box: Rect2 = ui._door_box(d.poly)
	var alone: bool = ui.main.coop.session()
	var tip := String(Data.SHAPES.shapes[Endless.SHAPE].name) + "\n" + String(Data.SHAPES.shapes[Endless.SHAPE].text)
	var b := Endless.best()
	if int(b.get("worlds", 0)) > 0 or int(b.get("rooms", 0)) > 0:
		tip += "\nThe furthest yet: %s and %s cleared." % [SettingOutPages.plural(int(b.worlds), "world"), SettingOutPages.plural(int(b.rooms), "room")]
	if alone:
		tip += "\n\nNot open in co-op."
	elif underway:
		tip += "\n\nA descent is already under way."
	var hit: Button = ui._btn("Endless descent", box.position, box.size, func(): ui.hub_endless = true; ui.show_prepare(), null, tip)
	CampView._clear(hit)
	hit.disabled = hit.disabled or alone or underway
	hit.mouse_entered.connect(func():
		rim.visible = true
		hover_name.text = "The Endless Descent"
		hover_name.add_theme_color_override("font_color", UiStyle.CREAM)
		hover_name.position = Vector2(box.get_center().x - 130, box.end.y + 4)
		hover_name.visible = true)
	hit.mouse_exited.connect(func():
		rim.visible = false
		hover_name.visible = false)
	if not alone and not underway:
		var sc: Control = ui.screen
		Tutor.provide("endless", func(_x: String) -> Rect2:
			return Rect2(ui.screen.get_global_transform() * box.position, box.size) if is_instance_valid(sc) and sc == ui.screen else Rect2())
		Tutor.offer.call_deferred("endless")

# ------------------------------------------------------------------ the unlocking
var ui: RunUI
var J := {}
var at := -1.2                         # seconds from the first frame; before that the hall is seen as it is
var shown := -1
var held := {}                         # frame -> its picture, or true while it is being read
var _turned := 40.0
var stage: Node2D                      # what moves nearer
var first: TextureRect
var last: TextureRect
var turns: ColorRect
var pic: TextureRect
var veil: ColorRect
var over := false
var _done := {}

## Shown once, the first time the church is entered after the first world is cleared, when nothing else is being said there.
static func play(u: RunUI) -> void:
	if not waits() or u.main.coop.session() or u.get_node_or_null("GreatDoor") != null:
		return
	if Tutor.busy():                         # a tip is being read: as soon as it is put away
		var again := Timer.new()
		again.wait_time = 0.5
		again.autostart = true
		again.timeout.connect(func(): if not Tutor.busy(): again.queue_free(); play(u))
		u.screen.add_child(again)
		return
	var g := GreatDoor.new()
	g.name = "GreatDoor"
	g.ui = u
	u.add_child(g)

func _ready() -> void:
	size = Vector2(1600, 1000)
	z_index = 200
	mouse_filter = Control.MOUSE_FILTER_STOP
	J = data("unlock/unlock")
	var dark := ColorRect.new()
	dark.color = Color.BLACK
	dark.size = size
	dark.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(dark)
	Stage.bleed(dark)
	stage = Node2D.new()
	add_child(stage)
	first = _whole("first")
	last = _whole("last")
	last.modulate.a = 0.0
	var r: Array = J.swirl
	turns = swirl(Rect2(r[0], r[1], r[2], r[3]), 0.0)
	stage.add_child(turns)
	pic = TextureRect.new()
	pic.position = Vector2(J.box[0], J.box[1])
	pic.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	pic.size = Vector2(J.box[2], J.box[3])
	pic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	stage.add_child(pic)
	veil = ColorRect.new()                       # out of the church's picture, through the dark, and back into it
	veil.color = Color.BLACK
	veil.size = size
	veil.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(veil)
	Stage.bleed(veil)
	modulate.a = 0.0
	var t := create_tween()
	t.tween_property(self, "modulate:a", 1.0, 0.45)
	t.tween_property(veil, "color:a", 0.0, 0.7)
	_read(0)
	_show(0)

func _whole(n: String) -> TextureRect:
	var t := TextureRect.new()
	t.texture = load(FILM + n + ".webp")
	t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	Stage.centre(t, SettingOut.DRAWN)
	stage.add_child(t)
	return t

func _path(f: int) -> String:
	return FILM + "u_%02d.webp" % f

func _read(f: int) -> void:
	for i in range(f, mini(f + AHEAD, int(J.n))):
		if not held.has(i):
			held[i] = true
			ResourceLoader.load_threaded_request(_path(i), "Texture2D")
	for i in held.keys():
		if i < f - 1 and held[i] is Texture2D:
			held.erase(i)

## The frame, if it has been read: a slow disk holds the film, it never skips.
func _show(f: int) -> bool:
	if not held.has(f):
		_read(f)
	if held[f] is bool:
		if f > 0 and ResourceLoader.load_threaded_get_status(_path(f)) == ResourceLoader.THREAD_LOAD_IN_PROGRESS:
			return false
		held[f] = ResourceLoader.load_threaded_get(_path(f))
	pic.texture = held[f]
	shown = f
	_read(f)
	return true

func _once(k: String, sound: String, opts := {}) -> void:
	if not _done.has(k):
		_done[k] = true
		Sfx.play(sound, opts)

func _process(dt: float) -> void:
	if over:
		return
	var fps := float(J.fps)
	var n := int(J.n)
	at += minf(dt, 0.1)
	var f := clampi(int(at * fps), 0, n - 1)
	if f != shown:
		if not _show(mini(f, shown + 1)):
			at -= minf(dt, 0.1)
	var s := shown
	if s >= 9:
		_once("in", "ui.press", {"pitch": 0.7})
	if s >= 13:
		_once("turn", "door.unlock")
	if s >= int(J.spring):
		_once("spring", "hit.blocked", {"vol_db": -8.0, "pitch": 1.2})
	if s >= int(J.spring) + 8:
		_once("lock", "hit.blunt", {"vol_db": -9.0, "pitch": 0.9})
	if s >= int(J.fall) + 6:
		_once("chains", "armor.break", {"vol_db": -7.0, "pitch": 0.75})
	if s >= int(J.fall) + 11:
		_once("chains2", "armor.break", {"vol_db": -10.0, "pitch": 0.62})
	if s >= int(J.open):
		_once("open", "door.open", {"pitch": 0.8})
	# awake by the time it begins to pull at what lies before the door (Cole, 2026-12-30: "make the vortex suck those in, and that's how those despawn")
	var pull := float(J.get("pull", n))
	var wide := float(J.get("wide", n - 2))
	if s >= int(pull) + 2:
		_once("pull", "cast.void", {"vol_db": -5.0, "pitch": 0.45})
	if s >= int(pull) + 5:
		_once("drag", "armor.break", {"vol_db": -13.0, "pitch": 0.9})
	if s >= int(pull) + 13:
		_once("drag2", "armor.break", {"vol_db": -14.0, "pitch": 0.72})
	if s >= int(pull) + 27:
		_once("gone", "door.open", {"vol_db": -10.0, "pitch": 0.5})
	var woken := smoothstep(float(J.open) - 2.0, pull + 8.0, at * fps)
	last.modulate.a = smoothstep(float(J.open), wide, at * fps)
	_turned += dt * lerpf(1.0, 2.6, smoothstep(pull - 6.0, pull + 8.0, at * fps) * (1.0 - smoothstep(float(n) - 10.0, float(n) + 8.0, at * fps)))        # it turns faster while it draws them in
	(turns.material as ShaderMaterial).set_shader_parameter("ahead", _turned)
	(turns.material as ShaderMaterial).set_shader_parameter("strength", woken * 1.1)
	if not UiStyle.reduced_motion():
		var u := smoothstep(float(J.open) - 8.0, float(n) + 20.0, at * fps)        # a step nearer as it opens
		stage.scale = Vector2.ONE * lerpf(1.0, 1.34, u)
		var shake := 0.0
		if s in [int(J.fall) + 9, int(J.fall) + 10, int(J.fall) + 14, int(J.fall) + 15]:
			shake = 3.0 if Engine.get_process_frames() % 2 else -2.0
		stage.position = Vector2(800, 520) * (1.0 - stage.scale.x) + Vector2(0, shake)
	if at * fps > n + 20.0:
		_leave(0.9)

func _gui_input(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.pressed and at > -0.4:
		accept_event()
		_leave(0.4)

func _unhandled_key_input(ev: InputEvent) -> void:
	if ev.is_pressed() and not ev.is_echo() and at > -0.4:
		get_viewport().set_input_as_handled()
		_leave(0.4)

## Seen, or passed over with a press: the church again, with its door open.
func _leave(secs: float) -> void:
	if over:
		return
	over = true
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	Run.meta.endless_door = true
	Run.meta_save()
	var t := create_tween()
	t.tween_property(veil, "color:a", 1.0, secs * 0.6)
	t.tween_callback(func():
		stage.visible = false
		if is_instance_valid(ui) and ui.visible:
			ui.show_hub()
			ui.move_child(self, -1))
	t.tween_property(self, "modulate:a", 0.0, secs)
	t.tween_callback(queue_free)
