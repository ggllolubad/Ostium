extends SceneTree
# Tenacity (Cole, 2026-12-10): a unit that loses its turn to Stun or Freeze cannot be Stunned, Frozen or Delayed again
# until the end of its next round. One rule for heroes and foes: no unit loses two rounds running.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

## How many times unit `id` acted in the events now held.
func acts(s: Dictionary, id: int) -> int:
	var n := 0
	for ev in s.events:
		if ev.get("t", "") == "act" and ev.get("unit", -1) == id:
			n += 1
	return n

## Plays the foes' phase and the round's end, then opens the next round. Returns how often `id` acted.
func foes_then_next(s: Dictionary, id: int) -> int:
	Combat.resolve_echoes(s)
	s.events = []
	for eid in s.enemy_queue.duplicate():
		Combat.resolve_enemy_action(s, eid)
	var n := acts(s, id)
	Combat.end_round(s)
	if s.outcome == "":
		Combat.start_round(s)
	return n

func fresh(foe: String) -> Dictionary:
	var s := Combat.new_state(["bulwark", "duelist", "elementalist"], [foe], 11)
	Combat.start_round(s)
	return s

func _init() -> void:
	# fixed test data, so the checks do not move when the game's content changes
	Data.ENEMIES["t_dummy"] = {"name": "Dummy", "hp": 400, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"hit": {"name": "Hit", "kind": "attack", "target": "front", "fx": [{"t": "dmg", "n": 1}], "text": ""}},
		"ai": [{"use": "hit"}]}
	Data.ENEMIES["t_stunner"] = {"name": "Stunner", "hp": 400, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"daze": {"name": "Daze", "kind": "debuff", "target": "front", "fx": [{"t": "status", "s": "stun", "n": 1}], "text": ""}},
		"ai": [{"use": "daze"}]}
	Data.ENEMIES["t_freezer"] = {"name": "Freezer", "hp": 400, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"ice": {"name": "Ice", "kind": "debuff", "target": "front",
			"fx": [{"t": "apply", "e": "frost", "n": 2, "attr": "stable"}, {"t": "apply", "e": "water", "n": 2, "attr": "volatile"}], "text": ""}},
		"ai": [{"use": "ice"}]}

	# ---- a foe Stunned every round acts every second round
	var s := fresh("t_dummy")
	var foe: Dictionary = s.enemies[0]
	var hero: Dictionary = s.heroes[0]
	var acted := []
	for r in 6:
		Combat._add_status(s, hero, foe, "stun", 1, false)
		acted.append(foes_then_next(s, foe.id))
	ok(acted == [0, 1, 0, 1, 0, 1], "a foe Stunned every round still acts every second round (%s)" % str(acted))

	# ---- the same for Freeze (frost, then a Volatile water stack: the Freeze Conjunction)
	s = fresh("t_dummy")
	foe = s.enemies[0]
	var el: Dictionary = s.heroes[2]
	acted = []
	for r in 6:
		Combat._apply_element(s, el, foe, "frost", 3, "stable")
		Combat._apply_element(s, el, foe, "water", 3, "volatile")
		acted.append(foes_then_next(s, foe.id))
	ok(acted == [0, 1, 0, 1, 0, 1], "a foe Frozen every round still acts every second round (%s)" % str(acted))

	# ---- Tenacity turns a Delay away too, and shows while it lasts
	s = fresh("t_dummy")
	foe = s.enemies[0]
	hero = s.heroes[0]
	Combat._add_status(s, hero, foe, "stun", 1, false)
	foes_then_next(s, foe.id)
	ok(int(foe.st.tenacity) > 0, "a foe that lost its action holds Tenacity through the heroes' next turn")
	Combat._delay(s, foe, hero)
	ok(not foe.get("postponed", false), "Tenacity turns a Delay away")
	Combat._add_status(s, hero, foe, "stun", 1, false)
	ok(int(foe.st.stun) == 0, "and a second Stun")
	foes_then_next(s, foe.id)
	ok(int(foe.st.tenacity) == 0, "Tenacity is gone at the end of that round")
	Combat._add_status(s, hero, foe, "stun", 1, false)
	ok(int(foe.st.stun) == 1, "after which a Stun lands again")

	# ---- a hero Stunned by a foe every round still plays every second round
	s = fresh("t_stunner")
	var lost := []
	for r in 6:
		var front: Dictionary = s.heroes[0]
		lost.append(1 if int(front.st.stun) > 0 else 0)
		foes_then_next(s, s.enemies[0].id)
	ok(lost == [0, 1, 0, 1, 0, 1], "a hero Stunned every round still plays every second round (%s)" % str(lost))

	# ---- and a hero Frozen by a foe every round
	s = fresh("t_freezer")
	lost = []
	for r in 6:
		var front: Dictionary = s.heroes[0]
		lost.append(1 if int(front.st.freeze) > 0 else 0)
		foes_then_next(s, s.enemies[0].id)
	ok(lost == [0, 1, 0, 1, 0, 1], "a hero Frozen every round still plays every second round (%s)" % str(lost))

	# ---- an unstunnable foe is still never Stunned or Frozen
	Data.ENEMIES["t_rock"] = Data.ENEMIES["t_dummy"].duplicate(true)
	Data.ENEMIES["t_rock"]["flags"] = ["unstunnable"]
	s = fresh("t_rock")
	foe = s.enemies[0]
	Combat._add_status(s, s.heroes[0], foe, "stun", 1, false)
	ok(int(foe.st.stun) == 0, "an unstunnable foe is never Stunned")

	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
