class_name GreatDoor
extends Control
## The great door in the middle of the church, which leads to the endless descent (Cole, 2026-12-30). Until the first world is cleared it stands shut, chained and locked, as the church's own picture has it.
## Then, on the next visit, a key is set in its lock, the shackles fall, the two leaves open, and behind them something turns: nobody knows where it leads. From then on it stands open in the church,
## and is pressed like any other door.
## Pictures: art/abbey_mock/ink3/menus_set.py church (the open door laid over the church), great_door.py ship near|wide (the unlocking, frame by frame).
## The unlocking is two shots (2027-01-01): close before the lock, a gloved hand with the key (frames n_*, over near.webp); then, as the lock has sprung, the whole door (frames u_*, over first.webp).
## This class is the unlocking as it is shown, over the church; the static parts are the door as it stands there.

const DIR := "res://assets/art/ui/setting_out/"
const FILM := DIR + "unlock/"
const LANDS := 16                       # the picture of the whole door in which the lock strikes the floor (great_door.py state: two beats after it sprang, and it falls for half a second)
const AHEAD := 12                       # frames read ahead of the one shown; those behind are let go
const FOOT := Color(0.22, 0.17, 0.40)          # the light that lies over the whirl's foot, where the floor is torn off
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
static func swirl(r: Rect2, strength := 1.0, foot := Color.BLACK, mist_from := 0.86) -> ColorRect:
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
	m.set_shader_parameter("mist_from", mist_from)
	m.set_shader_parameter("foot", Vector3(foot.r, foot.g, foot.b))
	if UiStyle.reduced_motion():
		m.set_shader_parameter("speed", 0.35)
	c.material = m
	return c

## What spills over the threshold: a low mist in the same light, so that nothing ends there in a straight line.
static func mist(r: Rect2) -> Node2D:
	var g := Node2D.new()
	for q in [[0.97, 1.20, 0.16, 0.36], [1.03, 1.60, 0.11, 0.30], [1.00, 0.80, 0.07, 0.30]]:       # how far down, how wide, how high, how bright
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
	var field := slab()
	ui.screen.add_child(field)
	ui.screen.move_child(field, 1)

## Its own field in the slab on the floor, drawn barred and shut: open now, it is laid out in the colours behind the door, as still as the other fields' stone.
static func slab() -> Polygon2D:
	var box := Rect2(756.0, 824.0, 70.5, 46.5)
	var p := Polygon2D.new()
	p.polygon = PackedVector2Array([Vector2(756.2, 870.2), Vector2(757.2, 837.5), Vector2(758.2, 830.0), Vector2(765.0, 827.0), Vector2(776.2, 825.4), Vector2(788.8, 824.8),
		Vector2(802.5, 825.4), Vector2(813.8, 827.0), Vector2(820.2, 830.0), Vector2(822.0, 837.5), Vector2(826.0, 870.2)])
	p.texture = UiCard.NOISE                       # a polygon without a picture has no place on it to give its shader
	p.uv = PackedVector2Array(Array(p.polygon).map(func(v): return (v - box.position) / box.size * p.texture.get_size()))
	var s := swirl(box, 0.62, Color8(40, 34, 44), 2.0)
	p.material = s.material
	(p.material as ShaderMaterial).set_shader_parameter("speed", 0.0)
	s.free()
	p.set_meta("no_flair", true)
	return p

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
var at := -0.9                         # seconds from the first frame; before that the lock is seen as it hangs
var shown := -1                        # the frame shown, counted through both shots: the near one's first, then the whole door's
var near := 0                          # how many of them are the near shot's
var held := {}                         # frame -> its picture, or true while it is being read
var _turned := 40.0
var stage: Node2D                      # what moves nearer
var close: TextureRect
var first: TextureRect
var last: TextureRect
var turns: ColorRect
var haze: Node2D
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
	near = int(J.get("near", 0))
	stage = Node2D.new()
	add_child(stage)
	close = _whole("near")
	first = _whole("first")
	first.visible = false
	last = _whole("last")
	last.modulate.a = 0.0
	var r: Array = J.swirl
	turns = swirl(Rect2(r[0], r[1], r[2], r[3]), 0.0, FOOT)
	turns.visible = false
	stage.add_child(turns)
	haze = mist(Rect2(r[0], r[1], r[2], r[3]))
	haze.modulate.a = 0.0
	stage.add_child(haze)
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
	if UiFlair.wiping():                         # the ink is running off the screen: it runs off the lock itself, and nothing opens twice
		veil.color.a = 0.0
	else:
		modulate.a = 0.0                         # first wholly dark, then the lock out of the dark: never both at once
		var t := create_tween()
		t.tween_property(self, "modulate:a", 1.0, 0.35)
		t.tween_property(veil, "color:a", 0.0, 0.6)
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
	return FILM + ("n_%02d.webp" % f if f < near else "u_%03d.webp" % (f - near))

func _read(f: int) -> void:
	for i in range(f, mini(f + AHEAD, near + int(J.n))):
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
	var b: Array = J.nbox if f < near else J.box
	pic.position = Vector2(b[0], b[1])
	pic.size = Vector2(b[2], b[3])
	close.visible = f < near
	first.visible = f >= near
	turns.visible = f >= near + int(J.open) - 8       # before that only the lock and the chains are laid over the still, and nothing is open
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
	var f := clampi(int(at * fps), 0, near + n - 1)
	if f != shown:
		if not _show(mini(f, shown + 1)):
			at -= minf(dt, 0.1)
	# --- close before the lock
	if shown >= int(J.into) - 4:
		_once("in", "ui.press", {"pitch": 0.7})
	if shown >= int(J.turn) + 2:
		_once("turn", "door.unlock")
	if shown >= int(J.spring):
		_once("spring", "hit.blocked", {"vol_db": -8.0, "pitch": 1.2})
	if shown < near:
		if not UiStyle.reduced_motion():                                     # leaning in, hardly to be seen
			stage.scale = Vector2.ONE * lerpf(1.0, 1.05, smoothstep(-0.9, near / fps, at))
			stage.position = Vector2(760, 480) * (1.0 - stage.scale.x)
		return
	# --- the whole door; s and p: pictures since it came
	var s := shown - near
	var p := at * fps - near
	if s >= LANDS:
		_once("lock", "hit.blunt", {"vol_db": -9.0, "pitch": 0.9})
	if s >= int(J.fall) + 12:
		_once("chains", "armor.break", {"vol_db": -7.0, "pitch": 0.75})
	if s >= int(J.fall) + 22:
		_once("chains2", "armor.break", {"vol_db": -10.0, "pitch": 0.62})
	if s >= int(J.open):
		_once("open", "door.open", {"pitch": 0.8})
	# awake by the time it begins to pull at what lies before the door (Cole, 2026-12-30: "make the vortex suck those in, and that's how those despawn")
	var pull := float(J.pull)
	var wide := float(J.wide)
	if s >= int(pull) + 4:
		_once("pull", "cast.void", {"vol_db": -5.0, "pitch": 0.45})
	if s >= int(pull) + 10:
		_once("drag", "armor.break", {"vol_db": -13.0, "pitch": 0.9})
	if s >= int(pull) + 26:
		_once("drag2", "armor.break", {"vol_db": -14.0, "pitch": 0.72})
	if s >= int(pull) + 54:
		_once("gone", "door.open", {"vol_db": -10.0, "pitch": 0.5})
	var woken := smoothstep(float(J.open) - 4.0, pull + 16.0, p)
	last.modulate.a = smoothstep(float(J.open), wide, p)
	haze.modulate.a = smoothstep(float(J.open) + 8.0, wide, p)
	_turned += dt * lerpf(1.0, 2.6, smoothstep(pull - 12.0, pull + 16.0, p) * (1.0 - smoothstep(float(n) - 20.0, float(n) + 16.0, p)))        # it turns faster while it draws them in
	(turns.material as ShaderMaterial).set_shader_parameter("ahead", _turned)
	(turns.material as ShaderMaterial).set_shader_parameter("strength", woken * 1.1)
	(turns.material as ShaderMaterial).set_shader_parameter("foot", Vector3(FOOT.r, FOOT.g, FOOT.b) * woken)
	_burn(p, pull)
	if s >= LANDS:
		_land()
	if not UiStyle.reduced_motion():
		var u := smoothstep(float(J.open) - 16.0, float(n) + 40.0, p)        # a step nearer as it opens
		stage.scale = Vector2.ONE * lerpf(1.0, 1.34, u)
		var shake := 0.0
		for hit in [[LANDS, 1.5], [35, 0.55], [43, 0.7]]:          # the lock, and then the heaviest of the chains, as each strikes the floor
			if s >= hit[0] and s < hit[0] + 5:
				shake = [3.0, -2.5, 1.6, -0.9, 0.4][s - hit[0]] * hit[1]
		stage.position = Vector2(800, 520) * (1.0 - stage.scale.x) + Vector2(0, shake)
	if p > n + 16.0:
		_leave(0.9)

func _gui_input(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.pressed and at > -0.4:
		accept_event()
		_leave(0.4)

func _unhandled_key_input(ev: InputEvent) -> void:
	if ev.is_pressed() and not ev.is_echo() and at > -0.4:
		get_viewport().set_input_as_handled()
		_leave(0.4)

var _fires: Array = []
## The candles before the door: flames of the game's own, which lean toward the doorway while the whirl draws.
func _burn(p: float, pull: float) -> void:
	if not J.has("wicks") or not WrittenOn.known("wick"):
		return
	if _fires.is_empty():
		for w in J.wicks:
			var d: Dictionary = WrittenOn.things().wick
			var f := WrittenOn.thing("wick", Color(1.12, 1.06, 1.0), false)
			f.position = Vector2(w[0], w[1])
			f.set_meta("k", float(w[2]) * 1.9 / float(d.w[1]))
			stage.add_child(f)
			_fires.append(f)
	var drawn_ := smoothstep(pull, pull + 18.0, p) * (1.0 - smoothstep(float(J.n) - 14.0, float(J.n) + 6.0, p))
	var still := UiStyle.reduced_motion()
	for i in _fires.size():
		var f: Node2D = _fires[i]
		var t := 0.0 if still else at * (1.0 + 0.13 * (i % 3)) + i * 1.7
		var k: float = f.get_meta("k")
		f.scale = Vector2(1.0 + 0.07 * sin(t * 11.0), 1.0 + 0.10 * sin(t * 8.3) + 0.06 * sin(t * 17.0) - 0.22 * drawn_) * k
		f.skew = 0.10 * sin(t * 3.1) + 0.05 * sin(t * 7.7)
		f.rotation = signf(800.0 - f.position.x) * drawn_ * (0.85 + 0.16 * sin(t * 14.0))

var _landed := false
## Dust and splinters of ice where the lock comes down.
func _land() -> void:
	if _landed:
		return
	_landed = true
	if UiStyle.reduced_motion():
		return
	for q in [[22, 0.75, Vector2(40, 150), Vector2(0, -12), Vector2(46, 110), Color(0.55, 0.60, 0.72, 0.30)], [26, 0.55, Vector2(120, 330), Vector2(0, 760), Vector2(3, 9), Color(0.82, 0.90, 1.0, 0.95)]]:
		var c := CPUParticles2D.new()
		c.position = Vector2(820, 905)
		c.amount = q[0]
		c.lifetime = q[1]
		c.one_shot = true
		c.explosiveness = 0.95
		c.direction = Vector2(0, -1)
		c.spread = 82.0
		c.gravity = q[3]
		c.initial_velocity_min = q[2].x
		c.initial_velocity_max = q[2].y
		c.damping_min = 60.0
		c.damping_max = 120.0
		c.texture = Vfx.DOT
		c.scale_amount_min = q[4].x / Vfx.DOT.get_width()
		c.scale_amount_max = q[4].y / Vfx.DOT.get_width()
		c.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
		c.emission_rect_extents = Vector2(60, 8)
		var g := Gradient.new()
		g.set_color(0, q[5])
		g.set_color(1, Color(q[5], 0.0))
		c.color_ramp = g
		stage.add_child(c)
		c.emitting = true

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
