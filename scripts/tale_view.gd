class_name TaleView
extends RefCounted
## The story's screens (Tale has the words and what is owed): the Abbot in the church, and the pages a descent turns.
## They are built with RunUI's own page, picture and buttons, so in co-op they are pressed in lockstep like the rest.

const ABBOT := "res://assets/art/rigs_li/ky_abbot_room/full.webp"
const ABBOT_INK := Rect2(222, 788, 966, 823)   # what is drawn on his sheet: the man, the rail, the candles

# ------------------------------------------------------------------ the Abbot
## The church has opened: the Abbot speaks if he has something to say. True if he does; `after` runs when he is done.
static func church(ui: RunUI, after: Callable) -> bool:
	if Tale.intro_due():
		var beats: Array = Tale.D.intro
		_talk(ui, beats, "Skip", func():
			Tale.tell("intro")
			Run.meta_save()
			after.call())
		return true
	var wk := Tale.abbot_owes()
	if wk != "":
		_talk(ui, [{"say": String(Tale.world(wk).abbot), "reply": "Go on"}], "", func():
			for w in Data.STORY.order:   # one word a visit, on the newest: two worlds cleared in one descent are one visit
				if Tale.told("won:" + w):
					Tale.tell("abbot:" + w)
			Run.meta_save()
			after.call())
		return true
	return false

## A conversation: he kneels at the left with the sealed door before him; his words are written out at the right, and
## each reply brings the next.
static func _talk(ui: RunUI, beats: Array, skip: String, done: Callable) -> void:
	var from := ui.screen.get_child_count()
	ui._dusk()
	var at := AtlasTexture.new()
	at.atlas = load(ABBOT)
	at.region = ABBOT_INK
	var man := TextureRect.new()
	man.texture = at
	man.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	man.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	man.size = ABBOT_INK.size * 0.72
	man.position = Vector2(64, 806 - man.size.y)
	man.modulate = Color(0.96, 0.9, 0.82)
	man.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ui.screen.add_child(man)
	ui._panel(Vector2(790, 300), Vector2(690, 430))
	ui._lbl("The Abbot", Vector2(832, 330), Vector2(600, 44), 32, UiStyle.font_bl, UiStyle.RED_D)
	ui._rule(Vector2(832, 380), 606, 1)
	var leaf := Control.new()
	leaf.name = "AbbotSays"
	leaf.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ui.screen.add_child(leaf)
	ui._rise(from)
	_beat(ui, leaf, from, beats, 0, skip, done)

static func _beat(ui: RunUI, leaf: Control, from: int, beats: Array, i: int, skip: String, done: Callable) -> void:
	for c in leaf.get_children():
		leaf.remove_child(c)
		c.queue_free()
	var close := func():
		var parts := []
		for k in range(from, ui.screen.get_child_count()):
			parts.append(ui.screen.get_child(k))
		ui._sink(parts)
		done.call()
	var t := ui._rich("[i]\u201c%s\u201d[/i]" % String(beats[i].say), Vector2(832, 400), Vector2(606, 216), 27, leaf)
	UiFlair.write_in(t, 0.7, 0.05)
	var last := i + 1 >= beats.size()
	var b := ui._btn(String(beats[i].reply), Vector2(832, 634), Vector2(606 if last or skip == "" else 440, 58),
		close if last else func(): _beat(ui, leaf, from, beats, i + 1, skip, done), leaf)
	b.add_theme_font_size_override("font_size", 24)
	if not last and skip != "":
		var s := ui._btn(skip, Vector2(1298, 641), Vector2(140, 44), close, leaf)
		Ink.link(s, true, false)

# ------------------------------------------------------------------ the pages of a descent
static func _onward(ui: RunUI, kind: String, text: String, next: Callable) -> void:
	ui._go(text, Vector2(ui.STORY_X + ui.STORY_W / 2 - 200, 780), Vector2(400, 66), func():
		Tale.turned(kind)
		next.call())

## The page's picture: the one the world names for it (tale.json, art), else a room of that world.
static func _picture(ui: RunUI, kind: String, room: int) -> void:
	var wk := String(Run.r.get("world", "drowned"))
	var rooms: Array = Data.WORLDS[wk].rooms
	var named := String(Tale.world(wk).get("art", {}).get(kind, "rooms/%s_far" % String(rooms[clampi(room, 0, rooms.size() - 1)])))
	ui._story_art("res://assets/art/%s.webp" % named, ui.STORY_ART_POS, ui.STORY_ART_SIZE)

## Through the door for the first time: what this place was, and why the company has come.
static func arrive(ui: RunUI, next: Callable) -> void:
	Telemetry.where("story: arrive")
	var wk := String(Run.r.get("world", "drowned"))
	var w: Dictionary = Data.WORLDS[wk]
	ui._writ(String(w.name), "Door %s  \u00b7  %s" % [ui.ROMAN[int(w.story)], w.act_name], wk)
	_picture(ui, "arrive", 0)
	var t := ui._rich("[i]" + UiFlair.initial(String(Tale.world(wk).arrive), 64) + "[/i]", Vector2(ui.STORY_X, 192), Vector2(ui.STORY_W, 340), 28)
	UiFlair.write_in(t, 1.1, 0.25)
	ui._page_rule(Vector2(ui.STORY_X, 560))
	ui._lbl("What the company has come to learn", Vector2(ui.STORY_X, 588), Vector2(ui.STORY_W, 28), 19, UiStyle.font_sc, UiStyle.RED_D)
	ui._lbl(Tale.question(wk), Vector2(ui.STORY_X, 620), Vector2(ui.STORY_W, 76), 28, UiStyle.font_rm, UiStyle.INK)
	_onward(ui, "arrive", "Go in", next)

## Behind the midpoint guardian: the thing that points to the next door.
static func found(ui: RunUI, next: Callable) -> void:
	Telemetry.where("story: found")
	var wk := String(Run.r.get("world", "drowned"))
	ui._writ("What the Company Finds", Run.world_name(), wk)
	_picture(ui, "found", 1)
	var t := ui._rich("[i]" + UiFlair.initial(String(Tale.world(wk).found), 64) + "[/i]", Vector2(ui.STORY_X, 192), Vector2(ui.STORY_W, 340), 28)
	UiFlair.write_in(t, 1.1, 0.25)
	var nw := Tale.next_world(wk)
	if nw != "":
		ui._page_rule(Vector2(ui.STORY_X, 560))
		ui._lbl("Where it leads", Vector2(ui.STORY_X, 588), Vector2(ui.STORY_W, 28), 19, UiStyle.font_sc, UiStyle.RED_D)
		ui._lbl("%s. Its door opens when a ruler falls here." % Data.WORLDS[nw].name, Vector2(ui.STORY_X, 620), Vector2(ui.STORY_W, 76), 26, UiStyle.font_rm, UiStyle.INK)
	_onward(ui, "found", "Onward", next)

## The ruler has fallen: what the company has learned here, the sentence Lucan will write, and the way on.
static func won(ui: RunUI, next: Callable) -> void:
	Telemetry.where("story: won")
	var wk := String(Run.r.get("world", "drowned"))
	ui._writ("The Tooth Is Won", Run.world_name(), wk)
	_picture(ui, "won", 99)
	var t := ui._rich("[i]" + UiFlair.initial(String(Tale.world(wk).won), 58) + "[/i]", Vector2(ui.STORY_X, 186), Vector2(ui.STORY_W, 222), 25)
	UiFlair.write_in(t, 1.0, 0.25)
	ui._page_rule(Vector2(ui.STORY_X, 412))
	ui._lbl("Lucan will write", Vector2(ui.STORY_X, 434), Vector2(ui.STORY_W, 26), 19, UiStyle.font_sc, UiStyle.RED_D)
	ui._rich(String(Abbey.A.pages[wk]), Vector2(ui.STORY_X, 464), Vector2(ui.STORY_W, 108), 24)
	ui._page_rule(Vector2(ui.STORY_X, 578))
	var nw := Tale.next_world(wk)
	ui._lbl("The road goes on to %s" % String(Data.WORLDS[nw].name).replace("The ", "the ") if nw != "" else "The road ends where it began", Vector2(ui.STORY_X, 600), Vector2(ui.STORY_W, 26), 19, UiStyle.font_sc, UiStyle.RED_D)
	ui._rich(String(Data.WORLDS[nw].lead) if nw != "" else String(Data.STORY.finale), Vector2(ui.STORY_X, 630), Vector2(ui.STORY_W, 116), 24)
	_onward(ui, "won", "Onward", next)
