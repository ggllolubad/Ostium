class_name InkFace
extends Control
## What a Button wears (2026-12-23): its drawn face, behind its words. The states lie one over another and fade, so a
## button warms, sinks and greys in a tenth of a second instead of changing in one frame.

var btn: BaseButton
var kind := ""
var boxes := {}           # "" / _hover / _down / _off -> InkBox
var mix := {"_hover": 0.0, "_down": 0.0, "_off": 0.0}
var goal := {"_hover": 0.0, "_down": 0.0, "_off": 0.0}
var over := false
var down := false
var focus := false
const SPEED := {"_hover": 9.0, "_down": 22.0, "_off": 6.0}

static func dress(b: BaseButton, k: String) -> InkFace:
	var f := InkFace.new()
	f.btn = b
	f.kind = k
	f.set_meta("no_flair", true)
	f.set_meta("ink_part", true)
	f.mouse_filter = Control.MOUSE_FILTER_IGNORE
	f.show_behind_parent = true
	var piece := float(posmod(hash((b as Button).text if b is Button else "") + hash(str(roundi(b.position.x)) + str(roundi(b.position.y))), 97)) / 97.0
	for st in ["", "_hover", "_down", "_off"]:
		var x: InkBox = InkBox.strip(k, st) if InkBox.STRIPS.has(k) else InkBox.make(k + st)
		x.piece = piece
		f.boxes[st] = x
	b.add_child(f)
	b.resized.connect(f._sync)
	b.draw.connect(f._sync)
	b.mouse_entered.connect(f._over.bind(true))
	b.mouse_exited.connect(f._over.bind(false))
	b.button_down.connect(f._press.bind(true))
	b.button_up.connect(f._press.bind(false))
	# reached with the keyboard it warms as under the pointer; a click also takes the focus, and then it does not
	b.focus_entered.connect(f._focus.bind(true))
	b.focus_exited.connect(f._focus.bind(false))
	f._sync()
	for s in f.mix:
		f.mix[s] = f.goal[s]      # as it stands when it is first seen
	f.set_process(false)
	return f

func _over(on: bool) -> void:
	over = on
	down = down and on
	_sync()

func _press(on: bool) -> void:
	down = on
	_sync()

func _focus(on: bool) -> void:
	focus = on and _by_key()
	_sync()

static func _by_key() -> bool:
	for a in ["ui_focus_next", "ui_focus_prev", "ui_up", "ui_down", "ui_left", "ui_right"]:
		if Input.is_action_pressed(a):
			return true
	return false

func _sync() -> void:
	if not is_instance_valid(btn):
		return
	if size != btn.size:
		size = btn.size
		queue_redraw()
	var off := btn.disabled
	goal["_off"] = 1.0 if off else 0.0
	goal["_down"] = 1.0 if down and not off else 0.0
	goal["_hover"] = 1.0 if (over or focus) and not off else 0.0
	for s in mix:
		if not is_equal_approx(mix[s], goal[s]):
			if not is_inside_tree():
				mix[s] = goal[s]
			set_process(true)
			queue_redraw()

func _process(dt: float) -> void:
	var still := true
	for s in mix:
		mix[s] = move_toward(mix[s], goal[s], dt * SPEED[s])
		still = still and is_equal_approx(mix[s], goal[s])
	queue_redraw()
	if still:
		set_process(false)

func _draw() -> void:
	var r := Rect2(Vector2.ZERO, size)
	var ci := get_canvas_item()
	var top := ""
	for s in ["_off", "_down", "_hover"]:   # a state that covers wholly needs nothing under it
		if mix[s] >= 0.999:
			top = s
			break
	while top != "" and (boxes[top] as InkBox).tex == null:   # a state this thing has no picture for
		top = "_hover" if top == "_down" else ""
	(boxes[top] as InkBox).paint(ci, r, Color.WHITE)
	if top == "_off":
		return
	for s in ["_hover", "_down", "_off"]:
		if s != top and mix[s] > 0.001 and not (top == "_down" and s == "_hover"):
			(boxes[s] as InkBox).paint(ci, r, Color(1, 1, 1, smoothstep(0.0, 1.0, mix[s])))
