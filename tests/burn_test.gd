extends SceneTree
# The exhaust update's rules (Cole, 2026-12-11). A card burns when it is played, not when the Ordo is:
#   "burnt"      cards exhausted before this one in the Ordo, by any hero (Wake, Kindled and some cards' numbers)
#   "exhausted"  the hero's own exhausted pile as it stands when the card is played (the pile-count cards)
# Wake takes 1 off the cost per card burnt before it, at most 2. Kindled fizzles unless a card has burnt before it.
# The Ordo preview and the real round must agree on all of it.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func card(id: String, d: Dictionary) -> void:
	var base := {"name": id, "cost": 1, "rarity": "C", "target": "enemy", "fx": [{"t": "dmg", "n": 1}], "text": id, "cls": "test",
		"use": [1, 2, 3, 4], "hit": [1, 2, 3, 4], "cat": "physical"}
	base.merge(d, true)
	Data.CARDS[id] = base

func fresh() -> Dictionary:
	var s := Combat.new_state(["bulwark", "duelist", "elementalist"], ["t_dummy", "t_dummy", "t_dummy"], 11)
	Combat.start_round(s)
	for h in s.heroes:
		h.hand = []
		h.exhaust = []
		h.discard = []
	return s

func plan_of(s: Dictionary, steps: Array) -> Array:
	var plan := []
	for st in steps:
		var h: Dictionary = s.heroes[int(st[0])]
		h.hand.append(String(st[1]))
		plan.append({"hero": h.id, "card": String(st[1]), "source": "hand", "hand_index": h.hand.size() - 1, "target": s.enemies[0].id, "x": 0, "cost": 0})
	return plan

## Plays the plan for real and returns [reason of each action, damage each action dealt to the first foe].
func run_plan(s: Dictionary, plan: Array) -> Array:
	Combat.commit_cards(s, plan)
	var reasons := []
	var dealt := []
	for a in Combat.order_plan(s, plan):
		var hp: int = int(s.enemies[0].hp)
		reasons.append(Combat.resolve_player_action(s, a))
		dealt.append(hp - int(s.enemies[0].hp))
	return [reasons, dealt]

## The same from the preview: the damage each action deals, read off the simulated events' running HP.
func preview_dealt(s: Dictionary, plan: Array) -> Array:
	var out := []
	for i in plan.size():
		var before: int = int(Combat.simulate(s, plan.slice(0, i), false).state.enemies[0].hp)
		var after: int = int(Combat.simulate(s, plan.slice(0, i + 1), false).state.enemies[0].hp)
		out.append(before - after)
	return out

func _init() -> void:
	Data.ENEMIES["t_dummy"] = {"name": "Dummy", "hp": 500, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"hit": {"name": "Hit", "kind": "attack", "target": "front", "fx": [{"t": "dmg", "n": 3}], "text": ""}},
		"ai": [{"use": "hit"}]}
	card("t_plain", {})
	card("t_burn", {"kw": ["Exhaust"]})
	card("t_last", {"kw": ["Exhaust"], "keep": "last"})
	card("t_rite", {"kw": ["Rite", "Exhaust"], "target": "self", "fx": []})
	card("t_pile", {"fx": [{"t": "dmg", "n": 0, "per": "exhausted", "k": 1}]})
	card("t_pile_burn", {"kw": ["Exhaust"], "fx": [{"t": "dmg", "n": 0, "per": "exhausted", "k": 1}]})
	card("t_before", {"fx": [{"t": "dmg", "n": 0, "per": "burnt", "k": 1}]})
	card("t_kind", {"kw": ["Kindled"], "text": "Kindled. t_kind", "fx": [{"t": "dmg", "n": 5}]})
	card("t_wake", {"kw": ["Wake"], "cost": 2, "cost_less": {"per": "burnt", "k": 1, "max": 2}, "text": "Wake. t_wake"})
	card("t_wake3", {"kw": ["Wake"], "cost": 3, "cost_less": {"per": "burnt", "k": 1, "max": 2}, "text": "Wake. t_wake3"})

	# --- the pile count: a card later in the Ordo has not burnt yet
	var s := fresh()
	var plan := plan_of(s, [[1, "t_pile"], [1, "t_burn"], [1, "t_pile"], [1, "t_burn"], [1, "t_pile"]])
	var pv := preview_dealt(s, plan)
	ok(pv == [0, 1, 1, 1, 2], "preview: the pile reads 0, then 1 after one burn, then 2 after two (%s)" % str(pv))
	var r := run_plan(s, plan)
	ok(r[1] == [0, 1, 1, 1, 2], "the round reads the same (%s)" % str(r[1]))
	ok(s.heroes[1].exhaust.size() == 2, "and the pile holds 2 at the end")

	# --- it is the hero's own pile, fight-long, and a burning card does not count itself
	s = fresh()
	s.heroes[1].exhaust = ["t_burn", "t_burn"]
	plan = plan_of(s, [[0, "t_burn"], [1, "t_pile"], [1, "t_pile_burn"], [1, "t_pile"]])
	pv = preview_dealt(s, plan)
	r = run_plan(s, plan)
	ok(r[1] == [1, 2, 2, 3], "2 from earlier rounds; another hero's burn adds nothing; the burning card reads 2, the next reads 3 (%s)" % str(r[1]))
	ok(pv == r[1], "the preview agrees (%s)" % str(pv))

	# --- a Kept card that is kept never reaches the pile; one out of place does
	s = fresh()
	plan = plan_of(s, [[1, "t_last"], [1, "t_pile"], [1, "t_last"]])
	pv = preview_dealt(s, plan)
	r = run_plan(s, plan)
	ok(r[1] == [1, 1, 1] and pv == r[1], "a 'last' card played first burns and counts 1; the one played last is kept (%s, preview %s)" % [str(r[1]), str(pv)])
	ok(s.heroes[1].exhaust == ["t_last"] and s.heroes[1].discard.has("t_last"), "piles: one exhausted, one back in the deck")

	# --- cards burnt before this one in the Ordo, by any hero
	s = fresh()
	plan = plan_of(s, [[1, "t_before"], [0, "t_burn"], [2, "t_rite"], [1, "t_before"], [1, "t_last"], [1, "t_plain"], [1, "t_before"]])
	pv = preview_dealt(s, plan)
	r = run_plan(s, plan)
	ok(r[1] == [0, 1, 0, 2, 1, 1, 3], "0, then 2 after a burn and a Rite from other heroes, then 3 after a misplaced Kept card (%s)" % str(r[1]))
	ok(pv == r[1], "the preview agrees (%s)" % str(pv))
	Combat.start_round(s)
	ok(int(s.ordo_burnt) == 0 and s.pending_burn.is_empty(), "the count starts again each round")

	# --- Kindled
	s = fresh()
	plan = plan_of(s, [[1, "t_kind"]])
	ok(Combat.simulate(s, plan, false).reasons[0].begins_with("Kindled"), "Kindled alone in the Ordo fizzles (%s)" % Combat.simulate(s, plan, false).reasons[0])
	s = fresh()
	plan = plan_of(s, [[1, "t_kind"], [0, "t_burn"], [1, "t_kind"]])
	var reasons: Array = Combat.simulate(s, plan, false).reasons
	r = run_plan(s, plan)
	ok(r[0][0].begins_with("Kindled") and r[0][2] == "" and r[1] == [0, 1, 5], "before the burn it fizzles; after another hero's burn it plays (%s, %s)" % [str(r[0]), str(r[1])])
	ok(reasons == r[0], "the preview gives the same reasons")
	s = fresh()
	plan = plan_of(s, [[0, "t_plain"], [0, "t_last"], [1, "t_kind"]])
	ok(Combat.simulate(s, plan, false).reasons[2] == "", "a Kept card out of its place kindles it")
	s = fresh()
	plan = plan_of(s, [[0, "t_plain"], [1, "t_kind"], [0, "t_last"]])
	ok(Combat.simulate(s, plan, false).reasons[1].begins_with("Kindled"), "a Kept card that will be kept does not")
	s = fresh()
	plan = plan_of(s, [[0, "t_burn"]])
	var after: Dictionary = Combat.simulate(s, plan, false).state
	s.heroes[1].hand.append("t_kind")
	var cand := {"hero": s.heroes[1].id, "card": "t_kind", "source": "hand", "hand_index": 0, "target": s.enemies[0].id, "x": 0, "cost": 1}
	ok(Combat.check_action(after, cand) == "", "the fight screen's check lets it be queued after a burn")
	ok(Combat.check_action(Combat.simulate(s, [], false).state, cand).begins_with("Kindled"), "and refuses it into an empty Ordo")

	# --- Wake
	s = fresh()
	var h: Dictionary = s.heroes[1]
	ok(Combat.cost_of(Combat.simulate(s, [], false).state, h, "t_wake") == 2, "Wake: full cost with nothing burnt")
	plan = plan_of(s, [[0, "t_burn"]])
	ok(Combat.cost_of(Combat.simulate(s, plan, false).state, h, "t_wake") == 1, "1 less after one burn, any hero's")
	plan = plan_of(s, [[0, "t_burn"], [2, "t_burn"], [1, "t_burn"]])
	var st3: Dictionary = Combat.simulate(s, plan, false).state
	ok(Combat.cost_of(st3, h, "t_wake") == 0 and Combat.cost_of(st3, h, "t_wake3") == 1, "at most 2 less: a 2 becomes 0, a 3 becomes 1, after three burns")
	ok(Data.KEYWORDS.has("Wake") and Data.KEYWORDS.has("Kindled"), "both keywords have their tooltip line")

	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
