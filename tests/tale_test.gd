extends SceneTree
# The story's pages (scripts/tale.gd): every world has its words, each is told once, in the right place, and a save
# from before them owes nothing for the worlds it had cleared.
var fails := 0

func ok(c: bool, what: String) -> void:
	if not c:
		print("FAIL %s" % what)
		fails += 1

func _tag(ui, prefix: String) -> Button:
	for b in ui.screen.find_children("*", "Button", true, false):
		if String((b as Button).text).begins_with(prefix) and not b.is_queued_for_deletion():
			return b
	return null

func _press(ui, prefix: String) -> void:
	var b := _tag(ui, prefix)
	ok(b != null, "a button \"%s\" on the screen" % prefix)
	if b != null:
		b.pressed.emit()
	for i in 3:
		await process_frame

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_tale"
	Tutor.quiet = true
	UiStyle.load_fonts()
	var order: Array = Data.STORY.order
	for wk in order:
		var t := Tale.world(wk)
		for k in ["arrive", "found", "won", "abbot"]:
			ok(String(t.get(k, "")).length() > 20, "%s has its %s" % [wk, k])
		for k in Tale.world(wk).get("art", {}):
			ok(ResourceLoader.exists("res://assets/art/%s.webp" % Tale.world(wk).art[k]), "%s has its %s picture" % [wk, k])
		ok(String(t.arrive).length() <= 300, "%s arrive fits its page (%d)" % [wk, String(t.arrive).length()])
		ok(String(t.found).length() <= 300, "%s found fits its page (%d)" % [wk, String(t.found).length()])
		ok(String(t.won).length() <= 270, "%s won fits its page (%d)" % [wk, String(t.won).length()])
		ok(String(Data.WORLDS[wk].lead).length() <= 170, "%s lead fits (%d)" % [wk, String(Data.WORLDS[wk].lead).length()])
	for sh in Tale.D.keepers:
		ok(Abbey.A.keepers.has(sh) and order.has(String(Tale.D.keepers[sh].world)), "keeper %s" % sh)
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.meta_load()
	Abbey.ensure()
	ok(Tale.intro_due(), "a new save is welcomed")
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	for i in 3:
		await process_frame
	Run.meta["welcomed"] = true
	m.open_church()
	for i in 3:
		await process_frame
	var ui = m.run_ui
	for b in Tale.D.intro:
		await _press(ui, String(b.reply))
	ok(Tale.told("intro") and not Tale.intro_due(), "the welcome is said once")
	Run.meta["crypt_offered"] = true
	ui.crypt_offer_open = false
	# the first descent: the arrival, then the map
	ui.hub_world = "drowned"
	ui.hub_obj = "hunt"
	ui.hub_commission = "bell_below"
	ui._begin_run()
	for i in 3:
		await process_frame
	ok(Tale.owes("arrive") and Tale.owes("found") and Tale.owes("won"), "a first Hunt owes its three pages")
	await _press(ui, "Go in")
	ok(ui.screen_kind == "map", "the arrival gives way to the map")
	ok(not Tale.owes("arrive"), "the arrival is told once")
	# behind the guardian
	for id in Run.r.map.nodes if Run.r.map.has("nodes") and Run.r.map.nodes is Dictionary else {}:
		if String(Run.node(id).get("type", "")) == "waypoint":
			Run.r.at = id
	ui.show_waypoint()
	await _press(ui, "Onward")
	ok(not Tale.owes("found") and Tale.told("found:drowned"), "the finding is told, then the camp opens")
	# the ruler falls
	Run.r.outcome = "victory"
	Run.r.pending = []
	ui.show_map()
	await _press(ui, "Onward")
	ok(Tale.told("won:drowned"), "the Tooth's page is told")
	ui.show_end()
	for i in 3:
		await process_frame
	ok(Run.meta.cleared.has("drowned") and Run.door_open("mire"), "the world is cleared and the next door open")
	Run.r = {}
	ok(Tale.abbot_owes() == "drowned", "the Abbot has a word to say")
	m.open_church()
	for i in 3:
		await process_frame
	ok(ui.hub_world == "mire", "the door just opened is the one looked at")
	await _press(ui, "Go on")
	ok(Tale.abbot_owes() == "", "and says it once")
	# a cleared world tells nothing again; a Long Road tells only the arrival
	Run.meta["roster"] = Run.meta.roster
	Abbey.start_descent("hunt", "drowned", 5)
	ok(Run.r.tale.is_empty(), "a cleared world owes nothing")
	Abbey.start_descent("road", "mire", 6)
	ok(Tale.owes("arrive") and not Tale.owes("won") and not Tale.owes("found"), "only a Hunt finds the way on")
	Run.r = {}
	# keepers: a word on their old world, once
	Run.meta["doors"] = order.slice(0, 5)
	var line := Tale.hello("almonry")
	ok(line == String(Tale.D.keepers.almonry.open), "Fenn speaks of the Pits when their door opens")
	Tale.hello("almonry", true)
	ok(Tale.hello("almonry") != String(Tale.D.keepers.almonry.open), "and once only")
	# an older save, half way down the road
	Run.meta = {"ostia": 0, "unlocked": [], "wins": 4, "runs": 9, "best_depth": 12, "doors": order.slice(0, 5), "cleared": order.slice(0, 4)}
	ok(not Tale.intro_due() and Tale.abbot_owes() == "", "an older save is not welcomed, and owes no old words")
	print("tale: %s (%d fails)" % ["PASS" if fails == 0 else "FAIL", fails])
	m.queue_free()
	await process_frame
	quit(1 if fails else 0)
