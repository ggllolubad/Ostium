class_name NoteWatch
extends RefCounted
## Every note that opens under the pointer (a fighter's slip, a hand's note, a word explained on a card) is handed in here
## with the thing it explains, and goes when the pointer is no longer on that thing or the thing is no longer in view.
## Each of them also closes itself; this is the net under them (Cole, 2026-12-28: the third note that stayed on the
## screen for good). A new kind of note that opens on hover calls NoteWatch.hold(note, thing) where it is made.
## Test: tests/stuck_notes_test.gd, which plays a fight under a wandering pointer and fails if one is ever left.

const LINGER := 0.35      # longer than any of them takes to fade by itself
static var _held := []    # [note, the thing it is about, seconds it has been away]
static var caught := 0    # how many had to be taken away here: each is a bug in the note itself (the test reads this)
static var last := ""     # what the last of them was
static var mouse := Vector2.ZERO   # without a window there is no mouse to ask: the test says where it is

static func hold(note: Control, about: Control) -> void:
	_held.append([weakref(note), weakref(about), 0.0])

## Is the pointer on it, and is it in view?
static func pointed(c: Control) -> bool:
	if c == null or c.is_queued_for_deletion() or not c.is_visible_in_tree():
		return false
	var p := c.get_local_mouse_position() if DisplayServer.has_feature(DisplayServer.FEATURE_MOUSE) else c.get_global_transform_with_canvas().affine_inverse() * mouse
	return bool(c.call("_has_point", p)) if c.has_method("_has_point") else Rect2(Vector2.ZERO, c.size).has_point(p)

## Once a frame (main.gd _process).
static func sweep(dt: float) -> void:
	for i in range(_held.size() - 1, -1, -1):
		var h: Array = _held[i]
		var n: Control = h[0].get_ref()
		if n == null or n.is_queued_for_deletion():
			_held.remove_at(i)
			continue
		if pointed(h[1].get_ref()):
			h[2] = 0.0
			continue
		h[2] += dt
		if h[2] > LINGER:
			caught += 1
			last = String(n.get_meta("note", n.get_class()))
			n.queue_free()
			_held.remove_at(i)

static func open() -> int:
	return _held.filter(func(h): return h[0].get_ref() != null and not (h[0].get_ref() as Control).is_queued_for_deletion()).size()
