class_name Welcome
extends Control
## The welcome sheet (Cole, 2026-12-23): the first thing a new save sees once the title has gone, before any tip. It says
## what the game is in two sentences, that there is a lot to learn, and asks whether tips should play. Either answer can
## be changed in Settings (Game) or the Codex. A save that has already played never sees it.

const SHEET := Vector2(900, 588)
var on_done: Callable

## Whether this save still has to be asked. Saves from before the sheet count as asked once they have heard a tip or
## gone down.
static func due() -> bool:
	if Tutor.quiet or Run.guest or Run.meta.is_empty() or bool(Run.meta.get("welcomed", false)):
		return false
	return Tutor.done_list().is_empty() and int(Run.meta.get("runs", 0)) == 0 and not bool(Run.meta.get("tutor_off", false)) \
		and not bool(Run.meta.get("crypt_offered", false))

static func open(host: Control, done: Callable) -> Welcome:
	var w := Welcome.new()
	w.on_done = done
	host.add_child(w)
	w._build()
	return w

func _build() -> void:
	size = Vector2(1600, 1000)
	z_index = 90
	mouse_filter = Control.MOUSE_FILTER_STOP
	var dim := ColorRect.new()
	dim.color = Color(0.05, 0.03, 0.02, 0.5)
	dim.size = size
	Stage.bleed(dim)
	add_child(dim)
	var sheet := Panel.new()
	sheet.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14))
	sheet.size = SHEET
	sheet.position = (size - SHEET) / 2.0
	add_child(sheet)
	# ruled as the settings sheet is: a double red frame inset from the edge
	for r in [[16.0, 1.6, 0.7], [22.0, 0.8, 0.5]]:
		var fr := Line2D.new()
		var m: float = r[0]
		fr.points = PackedVector2Array([Vector2(m, m), Vector2(SHEET.x - m, m), SHEET - Vector2(m, m), Vector2(m, SHEET.y - m)])
		fr.closed = true
		fr.width = r[1]
		fr.default_color = Color(0.55, 0.12, 0.09, r[2])
		sheet.add_child(fr)
	_line(sheet, "Welcome to Ostium", 44, 70, 54, UiStyle.font_bl, UiStyle.RED_D)
	_line(sheet, "Lead a company of heroes from the abbey, through its doors, into other worlds. Your foes write down what they will do each round. You lay your cards into the same plan, then watch it all play out.", 136, 92, 23, UiStyle.font_rm, UiStyle.INK)
	# the demo says what there is to do in it, in order; the full game that tips will keep up with the player
	_line(sheet, "In this demo: four lessons in the crypt, then the hunt for the Drowned King." if Demo.active()
		else "There is a lot to learn. Tips explain each thing once, the first time you meet it.", 246, 34, 23, UiStyle.font_rm, UiStyle.INK)
	var yes := ShopPanel.make_button("Play with tips", Vector2(SHEET.x / 2 - 190, 306), Vector2(380, 66), func(): _choose(true), 27)
	Ink.banner(yes)
	sheet.add_child(yes)
	_line(sheet, "Best for a first visit", 382, 26, 18, UiStyle.font_it, UiStyle.BROWN)
	var no := ShopPanel.make_button("Play without tips", Vector2(SHEET.x / 2 - 190, 424), Vector2(380, 50), func(): _choose(false), 24)
	Ink.link(no, true)
	sheet.add_child(no)
	_line(sheet, "If you know deck-building roguelikes and would rather find your own way", 474, 26, 18, UiStyle.font_it, UiStyle.BROWN)
	_line(sheet, "Turn tips on or off at any time: Settings, Game.", 524, 28, 18, UiStyle.font_it, UiStyle.INK)
	modulate.a = 0.0
	create_tween().tween_property(self, "modulate:a", 1.0, 0.45)
	Sfx.play("ui.open")

func _line(sheet: Control, text: String, y: float, h: float, fs: int, font: Font, col: Color) -> void:
	var l := UiStyle.label(text, fs, font, col)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.position = Vector2(76, y)
	l.size = Vector2(SHEET.x - 152, h)
	sheet.add_child(l)

func _choose(tips: bool) -> void:
	Run.meta.welcomed = true
	Tutor.set_enabled(tips)   # saves
	Telemetry.event("welcome", "tips" if tips else "no tips")
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	var tw := create_tween()
	tw.tween_property(self, "modulate:a", 0.0, 0.3)
	tw.tween_callback(func():
		queue_free()
		if on_done.is_valid():
			on_done.call())
