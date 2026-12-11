extends Node
## A controller as a pointer (2026-12-10). The whole game is played with the mouse, so a controller drives the pointer:
## the left stick (or the D-pad) moves it, and the buttons are the mouse buttons and the few keys the game has.
##   A        left click                 X        right click (takes a card back out of the Ordo)
##   B        Esc (cancel, close)        Y        play the Ordo
##   Start    Esc (opens the settings)   LB / RB  the hand to the left / to the right
##   right stick   scroll
## Nothing here runs until a controller is connected and used. The pointer's speed is a setting (Controls page).
const DEAD := 0.22
const SPEEDS := {"slow": 620.0, "normal": 980.0, "fast": 1450.0}   # stage px per second at full tilt
var used := false          # a controller has moved the pointer or pressed a button this session
var _scroll := 0.0

static func speed() -> float:
	return float(SPEEDS.get(String(UiStyle.settings.get("pad_speed", "normal")), 980.0))

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS

## The stick's push as a vector no longer than 1, with the dead centre taken out and a soft start (fine aim near the
## centre, full speed at the edge).
static func curve(v: Vector2) -> Vector2:
	var l := v.length()
	if l < DEAD:
		return Vector2.ZERO
	var k: float = clamp((l - DEAD) / (1.0 - DEAD), 0.0, 1.0)
	return v / l * (k * k * 0.75 + k * 0.25)

func _process(dt: float) -> void:
	var pads := Input.get_connected_joypads()
	if pads.is_empty():
		return
	var v := Vector2.ZERO
	var sc := 0.0
	for d in pads:
		var s := Vector2(Input.get_joy_axis(d, JOY_AXIS_LEFT_X), Input.get_joy_axis(d, JOY_AXIS_LEFT_Y))
		if Input.is_joy_button_pressed(d, JOY_BUTTON_DPAD_LEFT): s.x -= 0.6
		if Input.is_joy_button_pressed(d, JOY_BUTTON_DPAD_RIGHT): s.x += 0.6
		if Input.is_joy_button_pressed(d, JOY_BUTTON_DPAD_UP): s.y -= 0.6
		if Input.is_joy_button_pressed(d, JOY_BUTTON_DPAD_DOWN): s.y += 0.6
		if s.length() > v.length():
			v = s
		var ry := Input.get_joy_axis(d, JOY_AXIS_RIGHT_Y)
		if absf(ry) > absf(sc):
			sc = ry
	v = curve(v.limit_length(1.0))
	if v != Vector2.ZERO:
		used = true
		move_pointer(v * speed() * dt)
	if absf(sc) > 0.35:
		_scroll += absf(sc) * dt * 14.0
		while _scroll >= 1.0:
			_scroll -= 1.0
			_click(MOUSE_BUTTON_WHEEL_DOWN if sc > 0.0 else MOUSE_BUTTON_WHEEL_UP, true)
			_click(MOUSE_BUTTON_WHEEL_DOWN if sc > 0.0 else MOUSE_BUTTON_WHEEL_UP, false)
	else:
		_scroll = 0.0

## Moves the pointer by `by` stage px, kept inside the window, and tells the game it moved (some systems send no
## mouse event of their own when a program moves the pointer).
func move_pointer(by: Vector2) -> void:
	var vp := get_viewport()
	var r := vp.get_visible_rect()
	var p := (vp.get_mouse_position() + by).clamp(r.position + Vector2(2, 2), r.end - Vector2(2, 2))
	vp.warp_mouse(p)
	var mv := InputEventMouseMotion.new()
	mv.position = vp.get_final_transform() * p
	mv.global_position = mv.position
	mv.relative = by
	Input.parse_input_event(mv)

func _where() -> Vector2:
	var vp := get_viewport()
	return vp.get_final_transform() * vp.get_mouse_position()

func _click(button: int, down: bool) -> void:
	var b := InputEventMouseButton.new()
	b.button_index = button
	b.pressed = down
	b.position = _where()
	b.global_position = b.position
	if button == MOUSE_BUTTON_WHEEL_DOWN or button == MOUSE_BUTTON_WHEEL_UP:
		b.factor = 1.0
	Input.parse_input_event(b)

func _key(k: int, down: bool) -> void:
	var e := InputEventKey.new()
	e.keycode = k
	e.physical_keycode = k
	e.pressed = down
	Input.parse_input_event(e)

func _input(ev: InputEvent) -> void:
	if not (ev is InputEventJoypadButton):
		return
	var b := ev as InputEventJoypadButton
	used = true
	match b.button_index:
		JOY_BUTTON_A:
			_click(MOUSE_BUTTON_LEFT, b.pressed)
		JOY_BUTTON_X:
			_click(MOUSE_BUTTON_RIGHT, b.pressed)
		JOY_BUTTON_B, JOY_BUTTON_START:
			_key(KEY_ESCAPE, b.pressed)
		JOY_BUTTON_Y:
			_key(Keys.code("play"), b.pressed)
		JOY_BUTTON_LEFT_SHOULDER, JOY_BUTTON_RIGHT_SHOULDER:
			if b.pressed:
				var m := get_tree().root.get_node_or_null("Main")
				if m != null and m.has_method("pad_step_hand"):
					m.pad_step_hand(-1 if b.button_index == JOY_BUTTON_LEFT_SHOULDER else 1)
		_:
			return
	get_viewport().set_input_as_handled()
