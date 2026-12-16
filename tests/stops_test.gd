extends SceneTree
# Playtest 2026-12-16: stops that give items say exactly what was got (Run.gains, laid out by RunUI._spoils_row); a
# hidden cache is a choice; the camp stays the room being resolved, so Back from its sub-screens returns to it.
func _init() -> void:
	SaveIO.dir = "user://test_saves"
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	var err := Abbey.start_descent("boss", "drowned", 4242)
	assert(err == "", err)
	# the cache: no tools, nothing taken and nothing listed
	Run.r.supplies.tools = 0
	var g0: int = Run.r.gold
	Run.hidden_cache()
	assert(Run.gains.is_empty() and Run.r.gold == g0, "a sealed cache gives nothing")
	# with tools: one spent, gold and a rune taken and both listed with their icons
	Run.r.supplies.tools = 1
	var runes0: int = Run.r.runes.size()
	Run.hidden_cache()
	assert(int(Run.r.supplies.tools) == 0, "prying spends one tools")
	assert(Run.gains.size() == 2, "gold and a rune listed")
	assert(String(Run.gains[0].icon) == "gold" and int(Run.r.gold) > g0, "the gold is listed and paid")
	assert(Run.r.runes.size() == runes0 + 1 and String(Run.gains[1].icon) == Run.r.runes[-1], "the rune is listed and held")
	for g in Run.gains:
		assert(UiStyle.icon(String(g.icon)) != null, "every gain has an icon: " + String(g.icon))
	# an event choice: items listed, a cost not
	var res := Run.apply_option({"after": "", "outcome": [{"t": "gear"}, {"t": "rune"}, {"t": "gold", "n": -10}, {"t": "supply", "s": "food", "n": 2}]})
	assert(res.gains.size() == 3, "gear, rune and food listed; the gold paid is not")
	for g in res.gains:
		assert(UiStyle.icon(String(g.icon)) != null, "every gain has an icon: " + String(g.icon))
	# the shrine's gaze lists its gear, and the stress it gave each hero
	var st0 := {}
	for h in Run.living():
		st0[h.key] = int(h.stress)
	Run.shrine("fear")
	assert(Run.gains.size() == 1 and Run.C.gear.has(String(Run.gains[0].icon)), "the shrine's gear is listed")
	for e in Run.effects:
		assert(e.stat == "stress" and int(e.before) == st0[e.key] and int(e.after) > int(e.before), "each hero's stress is reported")
	# blood: the hardiest hero named before is the one who bleeds, and the loss is reported
	var hd: Dictionary = Run.hardiest()
	var mx0 := Run.max_hp(hd)
	Run.r.relics = []
	Run.shrine("blood")
	assert(Run.max_hp(hd) == mx0 - 6, "the hardiest hero gives 6 max HP")
	assert(Run.effects.size() == 1 and Run.effects[0].key == hd.key and int(Run.effects[0].after) == mx0 - 6, "the blood is reported")
	Run.shrine("prayer")
	assert(Run.gains.is_empty(), "a prayer gives no things")
	Run.end_run()
	print("PASS  stops: caches, shrines and events list what they give")
	quit()
