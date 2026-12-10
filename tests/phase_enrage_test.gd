extends SceneTree
# Two rulings of 2026-12-10: a ruler's phase holds (no one blow passes its next threshold), and a fight that runs long
# turns against the company (every foe gains Might each round from round 10, or 15 against a guardian or a ruler).
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func card(id: String, d: Dictionary) -> void:
	var base := {"name": id, "cost": 1, "rarity": "C", "target": "enemy", "fx": [], "text": id, "cls": "test", "use": [1, 2, 3, 4],
		"hit": [1, 2, 3, 4], "cat": "physical"}
	base.merge(d, true)
	Data.CARDS[id] = base

func play(s: Dictionary, h: Dictionary, id: String, target: int) -> String:
	h.hand.append(id)
	return Combat.resolve_player_action(s, {"hero": h.id, "card": id, "source": "hand", "hand_index": h.hand.size() - 1, "target": target, "x": 0, "cost": 0})

func fresh(foes: Array) -> Dictionary:
	var s := Combat.new_state(["bulwark", "duelist", "elementalist"], foes, 11)
	Combat.start_round(s)
	return s

func next_round(s: Dictionary) -> void:
	Combat.resolve_echoes(s)
	for eid in s.enemy_queue.duplicate():
		Combat.resolve_enemy_action(s, eid)
	Combat.end_round(s)
	if s.outcome == "":
		Combat.start_round(s)

func _init() -> void:
	var hit := {"hit": {"name": "Hit", "kind": "attack", "target": "front", "fx": [{"t": "dmg", "n": 0}], "text": ""}}
	Data.ENEMIES["t_dummy"] = {"name": "Dummy", "hp": 400, "armor": 0, "tier": "foe", "art": "", "resist": {}, "intents": hit, "ai": [{"use": "hit"}]}
	Data.ENEMIES["t_ruler"] = {"name": "Ruler", "hp": 200, "armor": 0, "tier": "boss", "art": "", "resist": {}, "intents": hit, "ai": [{"use": "hit"}],
		"phases": [{"at": 60, "ai": [{"use": "hit"}], "text": "second phase", "might": 1}, {"at": 30, "ai": [{"use": "hit"}], "text": "third phase", "might": 1}]}
	card("t_big", {"fx": [{"t": "dmg", "n": 500}]})
	card("t_twice", {"fx": [{"t": "dmg", "n": 500, "times": 2}]})
	card("t_small", {"fx": [{"t": "dmg", "n": 10}]})

	# ---- a ruler's phase holds
	var s := fresh(["t_ruler"])
	var boss: Dictionary = s.enemies[0]
	var h: Dictionary = s.heroes[0]
	play(s, h, "t_small", boss.id)
	ok(int(boss.hp) == 190 and int(boss.phase) == 0, "an ordinary blow above the threshold lands in full (190)")
	play(s, h, "t_big", boss.id)
	ok(int(boss.hp) == 120 and int(boss.phase) == 1 and not boss.dead, "a blow of 500 stops at the first threshold, 60%% of 200 (%d HP, phase %d)" % [int(boss.hp), int(boss.phase)])
	ok(int(boss.st.might) == 1, "and the phase it reached begins (its Might is given)")
	play(s, h, "t_big", boss.id)
	ok(int(boss.hp) == 60 and int(boss.phase) == 2 and not boss.dead, "the next stops at the second threshold, 30%% (%d HP, phase %d)" % [int(boss.hp), int(boss.phase)])
	play(s, h, "t_big", boss.id)
	ok(boss.dead and s.outcome == "victory", "with no threshold left, the blow kills")

	s = fresh(["t_ruler"])
	boss = s.enemies[0]
	play(s, s.heroes[0], "t_twice", boss.id)
	ok(int(boss.hp) == 60 and int(boss.phase) == 2, "each hit of a two-hit card is its own blow: two thresholds (%d HP, phase %d)" % [int(boss.hp), int(boss.phase)])

	s = fresh(["t_ruler"])
	boss = s.enemies[0]
	boss.elements.fire = 500
	boss.st.bleed = 500
	next_round(s)
	ok(not boss.dead and int(boss.hp) == 60, "Burn and Bleed ticks stop at a threshold each (%d HP)" % int(boss.hp))

	Combat.RULES.phase_cap = false
	s = fresh(["t_ruler"])
	play(s, s.heroes[0], "t_big", s.enemies[0].id)
	ok(s.outcome == "victory", "with the phase_cap rule off, damage carries through as before")
	Combat.RULES.phase_cap = true

	s = fresh(["t_dummy"])
	play(s, s.heroes[0], "t_big", s.enemies[0].id)
	ok(s.outcome == "victory", "a foe with no phases is not affected")

	# ---- the foes grow bolder
	s = fresh(["t_dummy"])
	var foe: Dictionary = s.enemies[0]
	var might := []
	for r in 12:
		might.append(int(foe.st.might))
		next_round(s)
	ok(might == [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3], "common fight: 1 Might a round from round 10 (%s)" % str(might))

	s = fresh(["t_ruler"])
	boss = s.enemies[0]
	for r in 14:
		next_round(s)
	ok(int(s.round) == 15 and int(boss.st.might) == 1, "ruler fight: from round 15 (round %d, Might %d)" % [int(s.round), int(boss.st.might)])
	next_round(s)
	ok(int(boss.st.might) == 2, "and one more each round after")

	ok(Combat.enrage_from_for("guardian") == 15 and Combat.enrage_from_for("boss") == 15 and Combat.enrage_from_for("elite") == 10 and Combat.enrage_from_for("foe") == 10,
		"the run layer asks for round 15 against guardians and rulers, round 10 otherwise")
	s = Combat.new_state(["bulwark", "duelist", "elementalist"], ["t_dummy"], 11)
	s.setup = {"enrage_from": 3}
	s.vigour_base = 6
	ok(Combat.enrage_round(s) == 3, "a fight's setup names its own enrage round")

	s = Combat.new_state(["bulwark", "duelist", "elementalist"], ["t_dummy"], 11)
	s.no_enrage = true
	Combat.start_round(s)
	for r in 12:
		next_round(s)
	ok(int(s.enemies[0].st.might) == 0, "the crypt's lessons never enrage")

	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
