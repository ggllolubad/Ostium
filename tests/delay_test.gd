extends SceneTree
# Delay (Cole, 2026-12-10): the Delayed action is owed. It comes next round on top of that round's own action, so a
# Delay buys time and never takes an action away; the Delayed foe gains Tenacity for the round it pays.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

## The names of the actions foe `id` took in the events now held, in order.
func acts(s: Dictionary, id: int) -> Array:
	var o := []
	for ev in s.events:
		if ev.get("t", "") == "act" and ev.get("unit", -1) == id:
			o.append(String(ev.get("text", "")))
	return o

func foes_then_next(s: Dictionary, id: int) -> Array:
	Combat.resolve_echoes(s)
	s.events = []
	for eid in s.enemy_queue.duplicate():
		Combat.resolve_enemy_action(s, eid)
	var o := acts(s, id)
	Combat.end_round(s)
	if s.outcome == "":
		Combat.start_round(s)
	return o

func fresh() -> Dictionary:
	var s := Combat.new_state(["bulwark", "duelist", "oracle"], ["t_two"], 11)
	Combat.start_round(s)
	return s

func _init() -> void:
	# a foe that alternates two moves, so an owed action can be told from the round's own
	Data.ENEMIES["t_two"] = {"name": "Two", "hp": 400, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"a": {"name": "Alpha", "kind": "attack", "target": "front", "fx": [{"t": "dmg", "n": 1}], "text": ""},
			"b": {"name": "Beta", "kind": "attack", "target": "back", "fx": [{"t": "dmg", "n": 1}], "text": ""}},
		"ai": [{"use": "a", "every": 2}, {"use": "b"}]}

	var s := fresh()
	var foe: Dictionary = s.enemies[0]
	var hero: Dictionary = s.heroes[2]
	var first: String = String(Combat.intent_of(foe).name)
	Combat._delay(s, foe, hero)
	ok(foe.postponed and int(foe.st.tenacity) > 0, "a Delayed foe is put off and gains Tenacity")
	var r1 := foes_then_next(s, foe.id)
	ok(r1.is_empty(), "it takes no action in the round it is Delayed")
	var own: String = String(Combat.intent_of(foe).name)
	ok(s.enemy_queue.count(foe.id) == 2, "next round it holds two places in the queue")
	var v0 := Combat.queue_view(s, 0)
	var v1 := Combat.queue_view(s, 1)
	ok(v0.get("owed_place", false) and String(Combat.intent_of(v0).name) == first, "the first shows the owed action (%s)" % first)
	ok(not v1.get("owed_place", false) and String(Combat.intent_of(v1).name) == own, "the second its own for the round (%s)" % own)
	Combat._delay(s, foe, hero)
	ok(not foe.postponed, "Tenacity turns away a Delay in the round it pays")
	Combat._add_status(s, hero, foe, "stun", 1, false)
	ok(int(foe.st.stun) == 0, "and a Stun")
	var r2 := foes_then_next(s, foe.id)
	ok(r2 == [first, own], "it takes the owed action, then its own (%s)" % str(r2))
	ok(foe.get("owed", []).is_empty() and s.enemy_queue.count(foe.id) == 1, "after which nothing is owed")
	Combat._delay(s, foe, hero)
	ok(foe.postponed, "the round after, it can be Delayed again")
	var r3 := foes_then_next(s, foe.id)
	var r4 := foes_then_next(s, foe.id)
	ok(r1.size() + r2.size() + r3.size() + r4.size() == 4, "over four rounds with two Delays it still takes four actions")

	# ---- a Stun laid before the Delay costs the owed action, not both
	s = fresh()
	foe = s.enemies[0]
	hero = s.heroes[2]
	Combat._delay(s, foe, hero)
	foes_then_next(s, foe.id)
	foe.st.stun = 1   # set directly: Tenacity would turn a played Stun away
	var rs := foes_then_next(s, foe.id)
	ok(rs.size() == 1, "a Stunned foe that owes an action loses one of the two, not both (%s)" % str(rs))

	# ---- a foe slain while it owes an action leaves the queue sound
	s = Combat.new_state(["bulwark", "duelist", "oracle"], ["t_two", "t_two"], 11)
	Combat.start_round(s)
	foe = s.enemies[0]
	var other: Dictionary = s.enemies[1]
	Combat._delay(s, foe, s.heroes[2])
	foes_then_next(s, foe.id)
	Combat._kill(s, foe)
	var ro := foes_then_next(s, other.id)
	ok(ro.size() == 1 and s.outcome == "", "a foe slain while it owes an action: the other acts once and nothing breaks")

	# ---- Stopped Clock (the Chronomancer's mastery): the owed action deals 25% less, and no one Delays twice running
	Data.ENEMIES["t_hard"] = {"name": "Hard", "hp": 400, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"hit": {"name": "Hit", "kind": "attack", "target": "front", "fx": [{"t": "dmg", "n": 8}], "text": ""}}, "ai": [{"use": "hit"}]}
	var lost := {}
	for mastery in ["", "chronomancer"]:
		s = Combat.new_state(["bulwark", "duelist", "oracle"], ["t_hard"], 11)
		Combat.start_round(s)
		foe = s.enemies[0]
		hero = s.heroes[2]
		hero.mastery = mastery
		var front: Dictionary = s.heroes[0]
		front.armor = 0
		front.plate = 0
		front.max_hp = 200
		front.hp = 200
		Combat._delay(s, foe, hero)
		foes_then_next(s, foe.id)
		front.block = 0
		front.plate = 0
		if mastery != "":
			Combat._delay(s, foe, hero)
			ok(not foe.postponed, "Stopped Clock no longer Delays the same foe two rounds in a row")
		var hp0: int = int(front.hp)
		Combat.resolve_echoes(s)
		s.events = []
		Combat.resolve_enemy_action(s, s.enemy_queue[0])   # the owed action only
		lost[mastery] = hp0 - int(front.hp)
		var hp1: int = int(front.hp)
		Combat.resolve_enemy_action(s, s.enemy_queue[1])   # the round's own
		if mastery != "":
			ok(hp1 - int(front.hp) == int(lost[""]), "the round's own action is not weakened (%d)" % (hp1 - int(front.hp)))
	ok(Paths.delay_weakens({"side": "hero", "mastery": "chronomancer"}), "the Chronomancer's mastery is read")
	ok(int(lost[""]) == 8 and int(lost["chronomancer"]) == 6, "an action Stopped Clock put off deals 25%% less (%d against %d)" % [int(lost["chronomancer"]), int(lost[""])])

	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
