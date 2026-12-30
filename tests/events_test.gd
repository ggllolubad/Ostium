extends SceneTree
# Events (2026-12-10): 28 were added, two for each world outside the Drowned Kingdom. Every event is well formed,
# every option of every event does what its outcome says in a real descent, and an option that would give a relic is
# shut when the company can carry no more.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

const OUTCOMES := ["gold", "supply", "hp", "maxhp", "stress", "doom", "xp", "relic", "gear", "rune", "card", "curse", "remove_card", "fight"]
const WHO := ["all", "random", "highest", "lowest"]
const SUPPLIES := ["food", "tools", "light", "medicine"]

func fresh() -> void:
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	var err := Abbey.start_descent("boss", "drowned", 4242)
	assert(err == "", err)
	Run.r.gold = 200
	for k in SUPPLIES:
		Run.r.supplies[k] = 5

func _init() -> void:
	SaveIO.dir = "user://test_saves_events"
	fresh()
	var places: Array = Run.C.events.filter(func(e): return e.has("place"))      # these are walked in tests/sickbed_test.gd
	ok(places.size() == 1, "one event is a place of its own")
	var evs: Array = Run.C.events.filter(func(e): return not e.has("place"))
	ok(evs.size() == 68, "68 events (40 and the 28 new ones): %d" % evs.size())
	var ids := {}
	var per := {}
	var shape := true
	var wording := true
	for e in evs:
		ids[e.id] = true
		var w := String(e.get("world", "any"))
		per[w] = int(per.get(w, 0)) + 1
		shape = shape and e.options.size() == 3 and String(e.title) != "" and String(e.text) != "" and (w == "any" or Data.WORLDS.has(w))
		for o in e.options:
			shape = shape and String(o.label) != "" and o.has("after") and typeof(o.outcome) == TYPE_ARRAY
			for x in o.outcome:
				shape = shape and OUTCOMES.has(x.t) and WHO.has(String(x.get("who", "all"))) and (x.t != "supply" or SUPPLIES.has(x.s))
			for k in o.get("req", {}):
				shape = shape and (k == "gold" or SUPPLIES.has(k))
			# what an option costs is said on its label
			for k in o.get("req", {}):
				wording = wording and String(o.label).to_lower().contains("gold" if k == "gold" else String(k))
	ok(ids.size() == evs.size(), "every event has its own id")
	ok(shape, "every event has a title, a text and three options whose outcomes, targets and prices the game knows")
	ok(wording, "an option that needs gold or a supply says so on its label")
	var thin := []
	for w in Data.WORLDS:
		if int(per.get(w, 0)) < 4:
			thin.append("%s %d" % [w, int(per.get(w, 0))])
	ok(thin.is_empty(), "every world has at least four events of its own %s" % str(thin))
	ok(int(per.get("any", 0)) == 4, "and four more that can turn up anywhere")
	# every option of every event, taken in a real descent
	var ran := 0
	var bad := []
	for e in evs:
		for o in e.options:
			fresh()
			Run.r.world = String(e.get("world", "drowned"))
			var gold0: int = Run.r.gold
			var doom0: int = Run.r.doom
			var relics0: int = Run.r.relics.size()
			var stash0: int = Run.r.stash.size()
			var runes0: int = Run.r.runes.size()
			var sup0: Dictionary = Run.r.supplies.duplicate()
			var pend0: int = Run.r.pending.size()
			if not Run.option_ok(o):
				bad.append("%s / %s: shut with 200 gold and 5 of each supply" % [e.id, o.label])
				continue
			var res := Run.apply_option(o)
			ran += 1
			var dg := 0
			var dd := 0
			var ds := {}
			var want := {"relic": 0, "gear": 0, "rune": 0, "pending": 0}
			for x in o.outcome:
				match x.t:
					"gold": dg += int(x.n)
					"doom": dd += int(x.n)
					"supply": ds[x.s] = int(ds.get(x.s, 0)) + int(x.n)
					"relic": want.relic += 1
					"gear": want.gear += 1
					"rune": want.rune += 1
					"card", "remove_card": want.pending += 1
			var good: bool = Run.r.gold == gold0 + dg and Run.r.doom == max(0, doom0 + dd) and Run.r.relics.size() == relics0 + want.relic \
				and Run.r.stash.size() == stash0 + want.gear and Run.r.runes.size() == runes0 + want.rune and Run.r.pending.size() == pend0 + want.pending \
				and String(res.text) == String(o.after)
			for k in ds:
				good = good and int(Run.r.supplies[k]) == int(sup0[k]) + int(ds[k])
			for h in Run.living():
				good = good and h.hp >= 1 and h.hp <= Run.max_hp(h) and h.stress >= 0
			if not good:
				bad.append("%s / %s" % [e.id, o.label])
	ok(bad.is_empty(), "all %d options do what their outcome says %s" % [ran, str(bad)])
	# a full relic case shuts the option instead of taking its price for nothing
	fresh()
	var scales: Dictionary = {}
	for e in evs:
		if e.id == "sky_scales":
			scales = e
	var buy: Dictionary = scales.options[0]
	ok(Run.option_ok(buy) and not Run.option_relic_lost(buy), "The Scales: gold can be weighed for a relic while there is room for one")
	while Run.relic_left():
		Run.r.relics.append(Run.relic_drop())
	ok(not Run.option_ok(buy) and Run.option_relic_lost(buy), "with no room for a relic the option is shut, and the page can say why")
	ok(Run.option_ok(scales.options[1]) and Run.option_ok(scales.options[2]), "the other two options stay open")
	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
