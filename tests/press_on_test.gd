extends SceneTree
# Pressing on (Cole, 2026-12-16): a won first descent may go on into a second of any shape, through any open door.
# The first descent's story is kept at once; its Ostia wait for the homecoming and are halved if the second is lost,
# along with everything found below. Two descents at most.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func _ruler_win() -> void:
	var idx := -1
	for i in Data.ENCOUNTERS.size():
		if String(Data.ENCOUNTERS[i].get("tier", "")) == "boss" and String(Data.ENCOUNTERS[i].get("world", "")) == String(Run.r.world):
			idx = i
			break
	if idx < 0:
		for i in Data.ENCOUNTERS.size():
			if String(Data.ENCOUNTERS[i].get("tier", "")) == "boss":
				idx = i
				break
	var s := Combat.new_state_run(Run.combat_setup(), Data.ENCOUNTERS[idx].enemies, 11)
	s.outcome = "victory"
	Run.after_combat(s, {"type": "boss", "tier": "boss", "final": true})
	Run.r.pending = []

func _first(won_second: bool) -> int:
	SaveIO.dir = "user://test_saves"
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	var err := Abbey.start_descent("hunt", "drowned", 777 if won_second else 778)
	ok(err == "", "a Hunt starts " + err)
	return 0

func _init() -> void:
	# --- a won Hunt stands at the threshold
	_first(true)
	ok(not Run.can_press_on(), "no pressing on mid-descent")
	_ruler_win()
	ok(Run.r.outcome == "victory" and Run.can_press_on(), "a won first descent may press on")
	var next: String = Data.STORY.order[1]
	var ws := Run.press_on_worlds()
	ok(ws.has("drowned") and ws.has(next), "the door just opened is offered, and the world below again %s" % [ws])
	ok(not Run.meta.cleared.has("drowned"), "nothing is filed before the choice")
	var h: Dictionary = Run.r.heroes[0]
	h.deck.append(Run.card_choices(h)[0])
	var deck: Array = h.deck.duplicate()
	var hp: int = int(h.hp)
	var food: int = int(Run.r.supplies.food)
	ok(Run.press_on("hunt", "no_such_world") != "", "a shut door is refused")
	ok(Run.press_on("parade", next) != "", "an unknown shape is refused")
	var gift := Run.threshold_relic()
	ok(gift == Run.threshold_relic(), "the threshold's relic is drawn once and kept")
	var err := Run.press_on("purge", next)
	ok(gift == "" or Run.r.relics.has(gift), "pressing on takes up the threshold's relic (%s)" % gift)
	ok(Run.PRESS_ON_OSTIA >= 1.5 and Run.PRESS_ON_XP > 1.0, "the second descent pays half again the Ostia, and more experience")
	ok(err == "", "the company presses on into a Purge " + err)
	ok(Run.pressed_on() and int(Run.r.descent_no) == 2, "this is the second descent")
	ok(Run.meta.cleared.has("drowned") and Run.meta.doors.has(next), "the first descent's world and door are kept at once")
	ok(int(Run.r.first.ostia) > 0, "the first descent's Ostia wait for the homecoming (%d)" % int(Run.r.first.ostia))
	ok(String(Run.r.world) == next and Run.shape_id() == "purge" and String(Run.r.outcome) == "", "a new descent in the chosen world")
	ok(not Run.r.map.is_empty() and Run.r.at != "" or not Run.next_nodes().is_empty(), "a new map is drawn")
	ok(Run.r.heroes[0].deck == deck and int(Run.r.heroes[0].hp) == hp, "decks and wounds go down with the company")
	ok(int(Run.r.supplies.food) == food + Run.PRESS_ON_SUPPLIES.food, "a little more food at the threshold")
	ok(int(Run.r.threat) == min(Run.threat() + Run.PRESS_ON_THREAT, Run.THREAT_HP.size() - 1), "the foes stand a step fiercer")
	var bonus: int = int(Run.shape().get("relic_cap_bonus", 0))
	ok(Run.relic_cap() == 4 + min(6, Run.meta.cleared.size()) + bonus + Run.PRESS_ON_RELICS, "room for one more relic (%d)" % Run.relic_cap())
	# --- the second descent won: no third, and both descents pay in full
	Run.r.outcome = "victory"
	ok(not Run.can_press_on(), "two descents at most")
	var o0: int = int(Run.meta.ostia)
	var first_o: int = int(Run.r.first.ostia)
	var paid := Run.end_run()
	ok(paid >= first_o and int(Run.meta.ostia) == o0 + paid, "a won second descent brings the first one's Ostia home whole (%d of %d)" % [paid, first_o])

	# --- a second descent lost: the first's Ostia halved, everything found below left behind, the story kept
	_first(false)
	_ruler_win()
	Run.r.stash.append(Run.gear_drop())
	Run.r.runes.append(Run.C.runes.keys()[0])
	ok(Run.press_on("hunt", "drowned") == "", "pressing on into the same world's Hunt")
	ok(String(Run.r.commission) != "", "a Hunt is sent after a ruler")
	var f2: int = int(Run.r.first.ostia)
	for x in Run.r.heroes:
		x.dead = true
	Run.r.outcome = "defeat"
	var armoury0: int = Run.meta.armoury.size()
	var runes0: int = Run.meta.runes.size()
	var paid2 := Run.end_run()
	ok(Run.meta.cleared.has("drowned"), "a fall below never undoes the first descent's Tooth")
	ok(Run.meta.armoury.size() == armoury0 and Run.meta.runes.size() == runes0, "nothing found below comes home")
	ok(paid2 >= int(round(f2 * Run.PRESS_ON_LOSS)) and paid2 < f2 + 200, "the first descent's Ostia are halved (%d from %d)" % [paid2, f2])
	if fails == 0:
		print("PASS  pressing on")
	quit()
