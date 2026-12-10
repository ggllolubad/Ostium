extends SceneTree
# Smaller rules fixes from the 2026-12-09 review: the Tithe is paid on what lands, a fizzled card keeps the Prime
# waiting for it, and the hand cap holds on the draw.
var fails := 0
func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func _init() -> void:
	Data.ENEMIES["t_plain"] = {"name": "Plain", "hp": 400, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"hit": {"name": "Hit", "kind": "attack", "target": "front", "fx": [{"t": "dmg", "n": 1}], "text": ""}}, "ai": [{"use": "hit"}]}
	Data.ENEMIES["t_fireproof"] = Data.ENEMIES["t_plain"].duplicate(true)
	Data.ENEMIES["t_fireproof"]["resist"] = {"fire": "immune", "frost": "resist"}
	Data.CARDS["t_strike"] = {"name": "t_strike", "cost": 1, "rarity": "C", "target": "enemy", "fx": [{"t": "dmg", "n": 1}], "text": "", "cls": "test",
		"use": [1, 2, 3, 4], "hit": [1, 2, 3, 4], "cat": "physical"}

	# ---- the Tithe
	var s := Combat.new_state(["bulwark", "vessel", "elementalist"], ["t_plain", "t_fireproof"], 11)
	Combat.start_round(s)
	var ves: Dictionary = s.heroes[1]
	var el: Dictionary = s.heroes[2]
	var plain: Dictionary = s.enemies[0]
	var proof: Dictionary = s.enemies[1]
	Combat._apply_element(s, el, plain, "fire", 2, "stable")
	ok(int(ves.held.fire) == 1, "a course that lands gives the Vessel his Tithe")
	Combat._apply_element(s, el, proof, "fire", 2, "stable")
	ok(int(ves.held.fire) == 1, "a course the foe is immune to gives him nothing")
	Combat._apply_element(s, el, proof, "frost", 1, "stable")
	ok(int(ves.held.frost) == 0, "nor one resisted away to nothing")
	plain.ward = 5
	Combat._apply_element(s, el, plain, "water", 2, "stable")
	ok(int(ves.held.water) == 0 and int(plain.ward) == 3, "nor one a Ward takes whole")
	Combat._apply_element(s, el, plain, "toxin", 4, "stable")
	ok(int(ves.held.toxin) == 1 and int(plain.elements.toxin) == 1, "one that gets past a Ward in part does")

	# ---- Prime and a fizzle
	s = Combat.new_state(["bulwark", "duelist", "elementalist"], ["t_plain"], 11)
	Combat.start_round(s)
	var h: Dictionary = s.heroes[0]
	s.prime = 3
	h.hand.append("t_strike")
	var why := Combat.resolve_player_action(s, {"hero": h.id, "card": "t_strike", "source": "hand", "hand_index": h.hand.size() - 1, "target": -99, "x": 0, "cost": 0})
	ok(why != "" and int(s.prime) == 3, "a fizzled card leaves the Prime for the next action (%s)" % why)
	var hp0: int = int(s.enemies[0].hp)
	h.hand.append("t_strike")
	Combat.resolve_player_action(s, {"hero": h.id, "card": "t_strike", "source": "hand", "hand_index": h.hand.size() - 1, "target": s.enemies[0].id, "x": 0, "cost": 0})
	ok(hp0 - int(s.enemies[0].hp) >= 4, "which then spends it (%d damage from a 1-damage card)" % (hp0 - int(s.enemies[0].hp)))

	# ---- the hand cap
	s = Combat.new_state(["bulwark", "duelist", "elementalist"], ["t_plain"], 11)
	Combat.start_round(s)
	h = s.heroes[0]
	while h.hand.size() < int(Combat.RULES.hand_cap):
		h.hand.append("t_strike")
	h.draw = ["t_strike", "t_strike", "t_strike"]
	Combat._draw(s, h, 3)
	ok(h.hand.size() == int(Combat.RULES.hand_cap) and h.draw.size() == 3, "a full hand draws no more (%d cards)" % h.hand.size())
	h.hand.pop_back()
	Combat._draw(s, h, 3)
	ok(h.hand.size() == int(Combat.RULES.hand_cap) and h.draw.size() == 2, "and one short of full draws one")

	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
