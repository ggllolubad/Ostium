extends SceneTree
## The browser demo's own rules (scripts/demo.gd), headless: its first Hunt is gentler and rises to the King, the slow
## armoured pair is not met in the first rooms, all of it only in the demo and only until the King has fallen once, and
## the crypt teaches what a round will cost with cards that do what they say.
##   godot --headless --path . --script res://tests/demo_test.gd
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func descend(sd: int) -> void:
	Run.new_run_roster(Run.meta.roster, "hunt", [], sd, "drowned")

func rooms(layer: int) -> Dictionary:   # the fights met in one layer over many maps
	var out := {}
	for sd in 40:
		descend(sd)
		for id in Run.r.map.nodes:
			var n: Dictionary = Run.node(String(id))
			if int(n.layer) == layer and n.type == "combat":
				out[String(Data.ENCOUNTERS[Run.room_for(n)].name)] = true
	return out

func hp_at(layer: int) -> float:
	for id in Run.r.map.nodes:
		if int(Run.node(String(id)).layer) == layer:
			Run.r.at = String(id)
			break
	return float(Run.combat_setup().foe_hp)

func _init() -> void:
	SaveIO.dir = "user://test_saves_demo"
	SaveIO.remove(Run.meta_path())
	Run.meta = {}
	Run.meta_load()
	Demo._on = 0
	Run.meta.cleared = ["drowned"]   # a new player is spared it in the full game as well, until a world is won
	var hard := rooms(1)
	ok(hard.has(Demo.NOT_FIRST[0]), "the full game may open on %s" % Demo.NOT_FIRST[0])
	Run.meta.cleared = []
	ok(not rooms(1).has(Demo.NOT_FIRST[0]), "but not on a player's first descents")
	descend(7)
	ok(Run.layers() == 13, "the full game's Hunt is 13 layers")
	var full := [hp_at(1), hp_at(12)]
	Demo._on = 1
	ok(Run.layers() == 13, "a demo descent saved before keeps the length of its map")
	var soft := rooms(1)
	ok(not soft.is_empty() and not soft.has(Demo.NOT_FIRST[0]), "the demo does not (%s)" % str(soft.keys()))
	descend(7)
	ok(Run.layers() == Demo.LAYERS and Run.r.map.layers.size() == Demo.LAYERS, "the demo's is %d" % Demo.LAYERS)
	var eased := [hp_at(1), hp_at(Demo.LAYERS - 1)]
	ok(is_equal_approx(eased[0] / full[0], Demo.EASE_FROM) and is_equal_approx(eased[1] / full[1], Demo.EASE_TO), "foes start gentler and rise to the King (%.2f, %.2f)" % [eased[0] / full[0], eased[1] / full[1]])
	Run.meta.demo_done = true
	ok(is_equal_approx(hp_at(1), full[0]), "once the King has fallen it plays as the full game does")
	Run.meta.demo_done = false
	Demo._on = 0
	# the crypt: the first foes take what the card says
	for f in Data.CRYPT.fights:
		for e in f.enemies:
			ok(not Data.ENEMIES[e.key].get("flags", []).has("swarm"), "%s: %s takes a card's full damage" % [f.name, e.key])
	ok(Data.CRYPT.fights.map(func(f): return f.heroes.size()) == [1, 2, 3, 3], "the crypt's company grows a hero at a time")
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	print("demo_test: %s" % ("PASS" if fails == 0 else "%d failed" % fails))
	quit(1 if fails > 0 else 0)
