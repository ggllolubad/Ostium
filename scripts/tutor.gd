class_name Tutor
extends CanvasLayer
## Tips (playtest 2026-11-30; cut down 2026-12-23; text in data/tutorial.json). A tip plays once, the first time the
## game offers it (Tutor.offer). Two kinds of step: one to do (it has a wait: the screen dims round the thing named, an
## inked hand points at it, and it holds until the game reports the event, Tutor.event) and one to read (a click
## anywhere moves on). Tips are turned on or off on the welcome sheet (scripts/welcome.gd), in Settings and in the
## Codex, whose Tips tab lists them, at more length, to read or play again.
## Targets are resolved each frame by providers the screens register (Tutor.provide), so a light follows what it marks.

static var inst: Tutor = null
static var _data: Dictionary = {}
static var providers: Dictionary = {}   # prefix -> Callable(rest: String) -> Rect2 (empty Rect2 when not found)

const WIDTH := 400.0
const HAND_L := preload("res://assets/art/ui/ink/hand_l.png")
const HAND_R := preload("res://assets/art/ui/ink/hand_r.png")

var lesson_id := ""
var lesson: Dictionary = {}
var step := 0
var ctx: Dictionary = {}
var pending: Array = []   # [id, ctx] offered while another lesson was playing
var recent: Dictionary = {}   # event -> frame it came in: a step that opens on an event just reported moves on at once

var shade: _Shade
var blockers: Array = []
var box: PanelContainer
var who: Label
var body: RichTextLabel
var next_btn: Button
var skip_btn: Button
var count: Label
var hand: TextureRect   # the inked hand that points at what a step asks for
var shown_ms := 0       # when the step came up: a click meant for the step before does not dismiss it
var held_back := false  # what the step points at is not there yet: nothing is shown until it is (or LATE has passed)

const LATE := 2600       # ms: longer than any camera's way to a table or a floor
const SOON := Rect2(-9999, -9999, 0, 0)  # a provider's answer while the camera is on its way: wait, up to LATEST
const LATEST := 15000
const EDGE := Rect2(13, 13, 1574, 974)   # the ring stays whole on the stage

class _Shade extends Control:
	var hole := Rect2()
	var deep := 0.62   # how dark: a step to do is darkest, one to read lighter, a free one only hints
	var beat := 0.0    # 0..1, the ring's slow swell
	func _draw() -> void:
		var dark := Color(0.03, 0.02, 0.01, deep)
		var sz := size
		if hole.size == Vector2.ZERO:
			draw_rect(Rect2(Vector2.ZERO, sz), dark)
			return
		var h := hole.grow(8)
		h.position -= position   # the hole is in the stage's coordinates; the shade runs out to the window (Stage.bleed)
		draw_rect(Rect2(0, 0, sz.x, h.position.y), dark)
		draw_rect(Rect2(0, h.end.y, sz.x, sz.y - h.end.y), dark)
		draw_rect(Rect2(0, h.position.y, h.position.x, h.size.y), dark)
		draw_rect(Rect2(h.end.x, h.position.y, sz.x - h.end.x, h.size.y), dark)
		# a gilt rule between two of ink, ruled by hand (the corners cross), with a glow that swells and fades
		for k in 4:
			draw_rect(h.grow(4.0 + k * 3.0), Color(0.96, 0.78, 0.38, (0.30 - k * 0.07) * beat), false, 3.0)
		_ruled(h.grow(3), Color(0.13, 0.07, 0.04, 0.95), 5.0, 9.0)
		_ruled(h.grow(3), Color(0.89, 0.71, 0.37).lerp(Color(1.0, 0.92, 0.70), beat), 2.4, 7.0)
	func _ruled(q: Rect2, c: Color, w: float, over: float) -> void:
		draw_line(q.position - Vector2(over, 0), Vector2(q.end.x + over * 0.6, q.position.y), c, w, true)
		draw_line(Vector2(q.position.x - over * 0.5, q.end.y), q.end + Vector2(over, 0), c, w, true)
		draw_line(q.position - Vector2(0, over * 0.7), Vector2(q.position.x, q.end.y + over), c, w, true)
		draw_line(Vector2(q.end.x, q.position.y - over), q.end + Vector2(0, over * 0.6), c, w, true)

# ------------------------------------------------------------------ data and state
static func data() -> Dictionary:
	if _data.is_empty():
		_data = Data._load_json("res://data/tutorial.json")
	return _data

static func lesson_of(id: String) -> Dictionary:
	return data().get("lessons", {}).get(id, data().get("crypt", {}).get(id, {}))

static func speaker(key: String) -> String:
	return String(data().get("speakers", {}).get(key, key))

static func done_list() -> Array:
	if Run.meta.is_empty():
		return []
	if not Run.meta.has("tutor_done"):
		Run.meta.tutor_done = []
	if int(Run.meta.get("tutor_v", 1)) < 2:
		# the first fight's one long lesson became four short tips (2026-12-23): a save that has heard it knows them all
		Run.meta.tutor_v = 2
		if Run.meta.tutor_done.has("combat_basics"):
			Run.meta.tutor_done.append_array(["combat_order", "combat_ranks", "combat_swap"])
	if int(Run.meta.tutor_v) < 3:
		Run.meta.tutor_v = 3   # what a round will cost has its own tip since 2026-12-30: not news to a save that has fought
		if Run.meta.tutor_done.has("combat_basics"):
			Run.meta.tutor_done.append("combat_answer")
	return Run.meta.tutor_done

static func is_done(id: String) -> bool:
	return done_list().has(id)

static var quiet := false   # co-op: lessons are off for everyone in the company (Cole, 2026-12-02)

static func enabled() -> bool:
	if quiet:
		return false
	return not Run.meta.is_empty() and not bool(Run.meta.get("tutor_off", false))

static func set_enabled(on: bool) -> void:
	Run.meta.tutor_off = not on
	Run.meta_save()

## Lets the lesson play again the next time its moment comes.
static func replay(id: String) -> void:
	done_list().erase(id)
	Run.meta.tutor_off = false
	Run.meta_save()

static func install(parent: Node) -> void:
	if inst != null and is_instance_valid(inst):
		return
	inst = Tutor.new()
	parent.add_child(inst)

static func provide(prefix: String, cb: Callable) -> void:
	providers[prefix] = cb

static func busy() -> bool:
	return inst != null and is_instance_valid(inst) and inst.lesson_id != ""

## The game offers a lesson at its moment; it plays unless done, off, or another is playing (then it waits its turn).
static func offer(id: String, c: Dictionary = {}) -> void:
	if inst == null or not is_instance_valid(inst) or not enabled() or is_done(id) or lesson_of(id).is_empty():
		return
	if inst.lesson_id == id:
		return
	if inst.lesson_id != "":
		if not inst.pending.any(func(p): return p[0] == id):
			inst.pending.append([id, c])
		return
	inst._start(id, c)

## Every tip plays again, from the first.
static func replay_all() -> void:
	done_list().clear()
	Run.meta.tutor_off = false
	Run.meta_save()

## Puts the current lesson away without marking it done (the player left for the title); it is offered again later.
static func shelve() -> void:
	if inst == null or not is_instance_valid(inst) or inst.lesson_id == "":
		return
	inst.lesson_id = ""
	inst.lesson = {}
	inst.pending.clear()
	inst.visible = false

## The game reports what the player did; a waiting step that names it moves on.
static func event(name: String) -> void:
	if inst == null or not is_instance_valid(inst):
		return
	inst.recent[name] = Engine.get_process_frames()
	if not busy():
		return
	var w: String = inst._cur().get("wait", "")
	if w == "":
		return
	w = inst._fill(w)
	if name == "aim_dropped":   # Esc or a right-click let go of the card: ask for it again
		if inst.step > 0 and (w == "queued" or w.begins_with("kit:")) and String(inst.lesson.steps[inst.step - 1].get("wait", "")) in ["card_clicked", "kit_clicked", "course_asked"]:
			inst.step -= 1
			inst._show()
		return
	if name == w or (w.ends_with("*") and name.begins_with(w.trim_suffix("*"))):
		inst.recent.clear()   # spent, with all that led up to it: a next step only takes what comes after (a self-aimed card is clicked, then queued)
		inst._advance.call_deferred()
	elif bool(inst._cur().get("free", false)) and (name == "ordo_played" or name.begins_with("room:") or name.begins_with("place:")):
		inst._finish(true)   # the player went on without it: the tip does not follow them

# ------------------------------------------------------------------ the overlay
func _ready() -> void:
	layer = 90
	UiStyle.load_fonts()
	# a themed root, so the lesson's parchment, fonts and buttons match the rest of the game
	var root_c := Control.new()
	root_c.theme = UiStyle.make_theme()
	root_c.set_anchors_preset(Control.PRESET_FULL_RECT)
	root_c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(root_c)
	shade = _Shade.new()
	shade.set_anchors_preset(Control.PRESET_FULL_RECT)
	shade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root_c.add_child(shade)
	shade.set_anchors_preset(Control.PRESET_TOP_LEFT)
	shade.size = Stage.SIZE
	Stage.bleed(shade)
	for i in 4:   # four blockers frame the hole: clicks land only on what the step shows
		var b := Control.new()
		b.mouse_filter = Control.MOUSE_FILTER_STOP
		b.gui_input.connect(_on_click)
		root_c.add_child(b)
		blockers.append(b)
	hand = TextureRect.new()
	hand.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hand.size = Vector2(128, 68)
	root_c.add_child(hand)
	box = PanelContainer.new()
	box.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14, Vector2(18, 14)))
	box.mouse_filter = Control.MOUSE_FILTER_STOP
	box.set_meta("no_flair", true)
	box.gui_input.connect(_on_click)
	root_c.add_child(box)
	var col := VBoxContainer.new()
	col.add_theme_constant_override("separation", 8)
	box.add_child(col)
	var top := HBoxContainer.new()
	top.mouse_filter = Control.MOUSE_FILTER_IGNORE
	col.add_child(top)
	who = UiStyle.label("", 16, UiStyle.font_sc, UiStyle.BROWN)
	who.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top.add_child(who)
	count = UiStyle.label("", 16, UiStyle.font_it, UiStyle.BROWN)
	top.add_child(count)
	body = UiStyle.rich(22)
	body.add_theme_font_override("normal_font", UiStyle.font_rm)
	body.add_theme_font_override("italics_font", UiStyle.font_it)
	body.add_theme_color_override("default_color", UiStyle.INK)
	body.custom_minimum_size = Vector2(WIDTH, 0)
	body.mouse_filter = Control.MOUSE_FILTER_IGNORE
	col.add_child(body)
	var row := HBoxContainer.new()
	row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	row.add_theme_constant_override("separation", 10)
	col.add_child(row)
	var gap := Control.new()
	gap.mouse_filter = Control.MOUSE_FILTER_IGNORE
	gap.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(gap)
	skip_btn = _small("Skip", func(): _finish(true))
	skip_btn.tooltip_text = "Close this tip. To turn every tip off: Settings, Game."
	row.add_child(skip_btn)
	next_btn = _small("Next", _advance)
	row.add_child(next_btn)
	visible = false

func _small(t: String, cb: Callable) -> Button:
	var b := Button.new()
	b.text = t
	b.focus_mode = Control.FOCUS_NONE
	b.add_theme_font_size_override("font_size", 15)
	if t == "Next":
		UiStyle.red_button(b)
	else:
		Ink.link(b)
	b.custom_minimum_size = Vector2(0, 34)
	b.pressed.connect(cb)
	return b

## A click anywhere moves a step on that only asks to be read.
func _on_click(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT and next_btn.visible and not held_back \
			and Time.get_ticks_msec() - shown_ms > 350:
		_advance()

## *Stars* mark the words to pick out.
static func rubric(t: String) -> String:
	var parts := t.split("*")
	var out := ""
	for i in parts.size():
		out += parts[i] if i % 2 == 0 else "[color=#%s]%s[/color]" % [UiStyle.RED_D.to_html(false), parts[i]]
	return out

func _cur() -> Dictionary:
	var st: Array = lesson.get("steps", [])
	return st[step] if step < st.size() else {}

func _fill(t: String) -> String:
	for k in ctx:
		t = t.replace("{%s}" % k, str(ctx[k]))
	return keys_in(t)

## A tip names a shortcut by its id, so it follows a key the player changed.
static func keys_in(t: String) -> String:
	if t.contains("{key_"):
		for a in Keys.ACTIONS:
			t = t.replace("{key_%s}" % a[0], Keys.name_of(a[0]))
	return t

func _start(id: String, c: Dictionary) -> void:
	lesson_id = id
	lesson = lesson_of(id)
	ctx = c
	step = 0
	visible = true
	_show()

func _show() -> void:
	var st := _cur()
	shown_ms = Time.get_ticks_msec()
	var n: int = lesson.get("steps", []).size()
	who.text = String(lesson.get("title", ""))
	count.text = "%d of %d" % [step + 1, n] if n > 1 else ""
	body.text = rubric(_fill(String(st.get("demo", st.get("text", "")) if Demo.active() else st.get("text", ""))))
	next_btn.visible = String(st.get("wait", "")) == ""
	skip_btn.visible = not next_btn.visible
	next_btn.text = "Got it" if step == n - 1 else "Next"
	box.modulate.a = 0.0
	box.create_tween().tween_property(box, "modulate:a", 1.0, 0.18)
	_place()
	var w := _fill(String(st.get("wait", "")))
	if w != "" and int(recent.get(w, -10)) >= Engine.get_process_frames() - 1:
		_advance.call_deferred()   # the player already did it (a self-aimed card is queued as it is clicked)

func _advance() -> void:
	if lesson_id == "":
		return
	step += 1
	if step >= lesson.get("steps", []).size():
		_finish(false)
		return
	_show()

func _finish(_skipped: bool) -> void:
	if lesson_id != "":
		Telemetry.event("lesson_ended" if _skipped else "lesson_done", "%s@%d" % [lesson_id, step])   # where players give up on a lesson
	if lesson_id != "" and not done_list().has(lesson_id):
		done_list().append(lesson_id)
		if not _skipped:   # a lesson of the crypt, heard out, stands for the ordinary tips it covers
			for id in lesson.get("covers", []):
				if not done_list().has(id):
					done_list().append(id)
		Run.meta_save()
	lesson_id = ""
	lesson = {}
	visible = false
	if not pending.is_empty() and enabled():
		var p: Array = pending.pop_front()
		if not is_done(p[0]):
			_start(p[0], p[1])

func _target() -> Rect2:
	var t: String = _fill(String(_cur().get("target", "")))
	if t == "":
		return Rect2()
	var prefix := t.get_slice(":", 0)
	var rest := t.substr(prefix.length() + 1) if t.contains(":") else ""
	if providers.has(prefix) and (providers[prefix] as Callable).is_valid():
		var r = providers[prefix].call(rest if rest != "" else prefix)
		if r is Rect2:
			return r
	return Rect2()

## A provider calls this when the thing it stands for is outlined where it stands: the tip then draws no box round it and
## leaves the rest of the screen unshaded. The rect it returns still says where the tip and the hand go.
static var _traced := -9
static func traced() -> void:
	_traced = Engine.get_process_frames()

func _place() -> void:
	var hole := _target()
	var drawn: bool = _traced == Engine.get_process_frames() and bool(_cur().get("free", false))   # a step that holds the screen keeps its box
	var late: bool = hole.size == Vector2.ZERO and String(_cur().get("target", "")) != "" and Time.get_ticks_msec() - shown_ms < (LATEST if hole == SOON else LATE)
	if hole == SOON:
		hole = Rect2()
	if held_back and not late:
		shown_ms = Time.get_ticks_msec() if hole.size != Vector2.ZERO else shown_ms   # it can be read from now on
	held_back = late
	box.visible = not late
	shade.visible = not late and not drawn
	if hole.size != Vector2.ZERO:
		hole = hole.intersection(EDGE) if hole.intersects(EDGE) else hole
	shade.hole = hole
	shade.queue_redraw()
	var vs := Vector2(1600, 1000)   # the stage (scripts/stage.gd), not the window
	var waiting := String(_cur().get("wait", "")) != ""
	var free := waiting and bool(_cur().get("free", false))
	shade.deep = 0.18 if free else (0.62 if waiting else 0.42)
	var still := UiStyle.reduced_motion()
	var clock := Time.get_ticks_msec() / 1000.0
	shade.beat = 0.6 if still else 0.5 + 0.5 * sin(clock * 3.4)
	# without a hole (or while only reading) the whole screen is held; a waiting step frees just the hole;
	# a free step (play more cards, then the Ordo) leaves the whole screen playable and only marks its target
	var h := hole.grow(8) if (waiting and hole.size != Vector2.ZERO) else Rect2(vs / 2.0, Vector2.ZERO)
	var wr := Rect2(-Stage.off, Stage.vs)   # the blockers hold the whole window, its margins too
	var rects := [Rect2(wr.position.x, wr.position.y, wr.size.x, h.position.y - wr.position.y), Rect2(wr.position.x, h.end.y, wr.size.x, wr.end.y - h.end.y),
		Rect2(wr.position.x, h.position.y, h.position.x - wr.position.x, h.size.y), Rect2(h.end.x, h.position.y, wr.end.x - h.end.x, h.size.y)]
	if free:
		rects = [Rect2(), Rect2(), Rect2(), Rect2()]
	for i in 4:
		blockers[i].position = rects[i].position
		blockers[i].size = rects[i].size
	box.reset_size()
	if _cur().has("at"):   # a step may name the place of its box: the middle of its upper edge
		box.position = Vector2(float(_cur().at[0]) - box.size.x / 2.0, minf(float(_cur().at[1]), vs.y - box.size.y - 12.0))
	elif hole.size == Vector2.ZERO:
		box.position = Vector2((vs.x - box.size.x) / 2.0, vs.y * 0.36)
	else:
		# beside the hole: below it if there is room, else above, kept on screen
		var x: float = clamp(hole.get_center().x - box.size.x / 2.0, 12.0, vs.x - box.size.x - 12.0)
		var y: float = hole.end.y + 22.0
		if y + box.size.y > vs.y - 12.0:
			y = hole.position.y - box.size.y - 22.0
		if y < 12.0:   # a tall target: sit beside it instead
			y = clamp(hole.get_center().y - box.size.y / 2.0, 12.0, vs.y - box.size.y - 12.0)
			x = hole.end.x + 22.0 if hole.end.x + 22.0 + box.size.x < vs.x else maxf(12.0, hole.position.x - box.size.x - 22.0)
		box.position = Vector2(x, y)
	_point(hole, waiting and bool(_cur().get("hand", true)), 0.0 if still else 6.0 + 6.0 * sin(clock * 5.0))

## The hand stands outside the ring and nudges toward it, on whichever side the tip has left clear.
func _point(hole: Rect2, on: bool, nudge: float) -> void:
	hand.visible = on and hole.size != Vector2.ZERO
	if not hand.visible:
		return
	var y := clampf(hole.get_center().y - 34.0, 8.0, 924.0)
	var left := Rect2(hole.position.x - 154.0, y, 128, 68)
	var from_left := left.position.x > 8.0 and not left.intersects(Rect2(box.position, box.size))
	hand.texture = HAND_R if from_left else HAND_L
	hand.position = Vector2(left.position.x + nudge if from_left else minf(hole.end.x + 26.0, 1464.0) - nudge, y)

func _process(_dt: float) -> void:
	if visible and lesson_id != "":
		_place()
