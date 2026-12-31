extends SceneTree
# The Empty Sickbed (scripts/sickbed_view.gd, the event "empty_sickbed"): how often it comes, what each thing does, two of the four and no more, whom the bottle is for, what a reload finds, the screen
# itself: everything pressed where it lies, the way on.
# godot --headless --path . --script res://tests/sickbed_test.gd
var fails := 0
var m
var ui

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func fr(k := 3) -> void:
	for i in k:
		await process_frame

func fresh(party := []) -> void:
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	var err := Abbey.start_descent("boss", "drowned", 4242)
	assert(err == "", err)
	for h in Run.living():
		h.hp = 10
		h.stress = 40

func ev() -> Dictionary:
	return Run.C.events.filter(func(e): return e.id == "empty_sickbed")[0]

## How many of `k` rooms it is, each room asked in a company that has not met it here yet.
func share(k: int) -> float:
	var c := 0
	for i in k:
		Run.r.event_worlds = {}
		Run.r.events_seen = []
		c += int(Run.event_for({"id": "x%d" % i}).id == "empty_sickbed")
	return float(c) / k

func texts() -> String:
	return "\n".join(ui.screen.find_children("*", "Label", true, false).filter(func(l): return not l.is_queued_for_deletion()).map(func(l): return String(l.text)))

func button(t: String) -> Button:
	for b in ui.screen.find_children("*", "Button", true, false):
		if not b.is_queued_for_deletion() and b.text == t:
			return b
	return null

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_sickbed"
	Tutor.quiet = true
	fresh()
	# ---- how often
	var few := share(3000)
	Run.r.endless = {"world": 1}
	var many := share(3000)
	Run.r.erase("endless")
	var one: float = 1.0 / Run.C.events.filter(func(e): return e.get("world", "drowned") == "drowned").size()
	ok(few > one and few < 0.25, "in a descent about one event in five or six is this one (%.3f, another %.3f)" % [few, one])
	ok(many > few * 1.5 and many < 0.5, "in the endless descent it comes a good deal more often (%.3f)" % many)
	Run.r.event_worlds = {"empty_sickbed": "drowned"}
	ok(Run.event_odds(ev()) == 0.0, "once in a world")
	Run.r.world = "rime"
	ok(Run.event_odds(ev()) > 0.0, "and it may come again in the next")
	Run.r.world = "drowned"
	Run.r.event_worlds = {}
	for h in Run.living():
		h.hp = Run.max_hp(h)
		h.stress = 0
	ok(Run.event_odds(ev()) == 0.0 and share(400) == 0.0, "a company that needs nothing does not find it")
	# ---- what each does
	fresh()
	var n := {"id": "t", "type": "event", "event": "empty_sickbed"}
	var hs := Run.living()
	var hp0 := hs.map(func(h): return int(h.hp))
	ok(Run.things_left(n) == 2, "two things may be taken")
	Run.take_thing(n, "salve")
	ok(range(hs.size()).all(func(i): return int(hs[i].hp) == mini(Run.max_hp(hs[i]), hp0[i] + roundi(Run.max_hp(hs[i]) * 0.15))), "salve and linen: every hero heals 15%")
	ok(Run.take_thing(n, "salve").is_empty() and Run.things_left(n) == 1, "a thing is there once")
	var med := int(Run.r.supplies.medicine)
	Run.take_thing(n, "chest")
	ok(int(Run.r.supplies.medicine) == med + 1, "the chest: 1 Medicine")
	ok(Run.take_thing(n, "bed").is_empty() and hs.all(func(h): return int(h.stress) == 40), "a third thing is not to be had")
	n = {"id": "t2", "type": "event", "event": "empty_sickbed"}
	hp0 = hs.map(func(h): return int(h.hp))
	Run.take_thing(n, "bottle", hs[1])
	ok(int(hs[1].hp) == mini(Run.max_hp(hs[1]), hp0[1] + roundi(Run.max_hp(hs[1]) * 0.30)) and int(hs[0].hp) == hp0[0], "the bottle: 30% for the hero it is given to, nothing for another")
	Run.take_thing(n, "bed")
	ok(hs.all(func(h): return int(h.stress) == 30), "sit a while: every hero sheds 10 stress")
	hs[0].hp = Run.max_hp(hs[0]) - 1
	Run.apply_option(ev().options[0])
	ok(int(hs[0].hp) == Run.max_hp(hs[0]), "nobody is healed past the most he can have")
	# ---- the screen
	fresh()
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await fr()
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.visible = false
	ui = m.run_ui
	hs = Run.living()
	n = Run.node(Run.next_nodes()[0])
	n.type = "event"
	n.event = "empty_sickbed"
	Run.r.at = n.id
	ui.show_event(n)
	await fr()
	ok(SickbedView.there() and ["stuff", "near_11", "near_10", "near_01", "lit_bed", "lit_bottle", "lit_salve", "lit_chest"].all(func(f): return ResourceLoader.exists(SickbedView.DIR + f + ".webp")), "all its pictures are there")
	ok(texts().contains("The Empty Sickbed") and texts().contains("two things"), "its name and what may be taken are on the wall")
	for t in ["Salve and Linen", "The Last Bottle", "Sit a While", "Search the Chest"]:
		ok(button(t) != null and texts().contains(t), "%s: named, and pressed where it lies" % t)
	ok(button("Walk on") != null, "one can always walk on")
	button("The Last Bottle").pressed.emit()
	await fr()
	ok(texts().contains("Who drinks it?") and hs.all(func(h): return button(String(h.name)) != null) and button("Salve and Linen") == null, "the bottle asks who drinks it")
	button("Put it back").pressed.emit()
	await fr()
	ok(Run.things_left(n) == 2 and button("The Last Bottle") != null, "and can be put back")
	button("The Last Bottle").pressed.emit()
	await fr()
	var was := int(hs[1].hp)
	button(String(hs[1].name)).pressed.emit()
	await fr()
	ok(int(hs[1].hp) == mini(Run.max_hp(hs[1]), was + roundi(Run.max_hp(hs[1]) * 0.30)) and button("The Last Bottle") == null and texts().contains("one thing more"), "it is drunk, gone from the place, and one thing more is left")
	ui.show_event(n)
	await fr()
	ok(button("The Last Bottle") == null and button("Salve and Linen") != null, "come back to, the place is as it was left")
	button("Sit a While").pressed.emit()
	await fr()
	ok(hs.all(func(h): return int(h.stress) == 30) and button("Search the Chest") == null and button("Walk on") != null, "after the second thing only the way on is left")
	button("Walk on").pressed.emit()
	await fr()
	ok(String(Run.r.resolving) == "" and ui.screen.find_child("Sickbed", true, false) == null, "and it leads to the map")
	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
