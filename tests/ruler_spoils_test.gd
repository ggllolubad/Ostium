extends SceneTree
# Cole, 2026-12-16: a slain ruler's spoils were queued and then skipped (the map saw the descent was over and went
# straight to the end screen). Now they are paid before the end screen, with no card picks (each descent starts on the
# starter deck), and every ruler sends home a relic the abbey has never held, veiled, for Sister Ide.

func _ruler_win() -> Dictionary:
	var idx := -1
	for i in Data.ENCOUNTERS.size():
		if String(Data.ENCOUNTERS[i].get("tier", "")) == "boss":
			idx = i
			break
	assert(idx >= 0, "there is a ruler encounter")
	var s := Combat.new_state_run(Run.combat_setup(), Data.ENCOUNTERS[idx].enemies, 11)
	s.outcome = "victory"
	return Run.after_combat(s, {"type": "boss", "tier": "boss", "final": true})

func _init() -> void:
	SaveIO.dir = "user://test_saves"
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	var err := Abbey.start_descent("hunt", "drowned", 5151)
	assert(err == "", err)
	Run.r.pending = []
	var sum := _ruler_win()
	assert(sum.won and Run.r.outcome == "victory", "the ruler falls and the descent is won")
	var kinds: Array = Run.r.pending.map(func(p): return String(p.kind))
	assert(kinds.has("relic"), "the ruler's relic is queued: " + str(kinds))
	assert(not kinds.has("card") and not kinds.has("legendary"), "no card picks after the last fight: " + str(kinds))
	# the map pays queued spoils before the end screen when a descent is won (RunUI.show_map)
	var src := FileAccess.get_file_as_string("res://scripts/run_ui.gd")
	var at_end := src.find("if Run.r.outcome != \"\":")
	var paid := src.find("if Run.r.outcome == \"victory\" and not Run.r.pending.is_empty():", at_end)
	var ended := src.find("show_end()", at_end)
	assert(at_end >= 0 and paid > at_end and paid < ended, "won descents show their spoils before the end screen")
	# the hoard: a relic the abbey never held, veiled
	var before: Dictionary = Run.meta.get("relics", {}).duplicate()
	Run.r.pending = []
	Run.end_run()
	var fresh := []
	for id in Run.meta.relics:
		if not before.has(id):
			fresh.append(id)
	assert(fresh.size() >= 1, "the ruler's hoard sends a relic home")
	assert(Run.meta.relics[Run.r.hoard_relic] == "veiled" and not before.has(Run.r.hoard_relic), "it is new to the abbey and veiled")
	assert(Run.r.gift_lines.any(func(l): return String(l).contains("From the ruler's hoard")), "the end screen says so")
	# a second ruler slain draws a different relic
	var first: String = Run.r.hoard_relic
	err = Abbey.start_descent("hunt", "drowned", 5152)
	assert(err == "", err)
	_ruler_win()
	Run.r.pending = []
	Run.end_run()
	assert(String(Run.r.hoard_relic) != first and Run.meta.relics.has(String(Run.r.hoard_relic)), "a second ruler brings another relic")
	# once the abbey holds every relic, the hoard pays Ostia instead
	for id in Run.C.relics:
		Run.meta.relics[id] = "known"
	err = Abbey.start_descent("hunt", "drowned", 5153)
	assert(err == "", err)
	_ruler_win()
	Run.r.pending = []
	Run.end_run()
	assert(not Run.r.has("hoard_relic"), "no relic left to give")
	assert(Run.r.gift_lines.any(func(l): return String(l).contains("%d ostia" % Run.HOARD_OSTIA)), "the hoard pays Ostia instead")
	# other shapes have no ruler and no hoard
	err = Abbey.start_descent("road", "drowned", 5154)
	if err == "":
		Run.r.outcome = "victory"
		Run.end_run()
		assert(not Run.r.has("hoard_relic"), "only a ruler slain pays the hoard")
	print("PASS  ruler spoils: paid before the end screen, no card picks, a new veiled relic from the hoard")
	quit()
