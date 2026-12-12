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

	# --- Offer: the card's vigour, or cards from the same hero's hand, which burn unplayed
	card("t_offer", {"kw": ["Offer"], "offer": 1, "cost": 2, "text": "Offer 1. t_offer",
		"fx": [{"t": "dmg", "n": 2}, {"t": "dmg", "n": 0, "per": "offered_cost", "k": 3, "if": "offered"}]})
	card("t_dear", {"cost": 2})
	s = fresh()
	h = s.heroes[1]
	var draw0: int = h.draw.size()
	plan = plan_of(s, [[1, "t_dear"], [1, "t_offer"], [1, "t_kind"], [1, "t_pile"]])
	plan.remove_at(0)   # t_dear stays in the hand: it is what the Offer card burns
	plan[0].offer = ["t_dear"]
	plan[0].offer_idx = [0]
	pv = preview_dealt(s, plan)
	var sim: Dictionary = Combat.simulate(s, plan, false)
	ok(sim.reasons == ["", "", ""], "Offered: the card plays, and the card given up kindles the next (%s)" % str(sim.reasons))
	ok(int(sim.state.planned_out[h.id].exhaust) == 1 and int(sim.state.planned_out[h.id].hand) == -4, "preview: one more exhausted, four fewer in hand (%s)" % str(sim.state.planned_out[h.id]))
	r = run_plan(s, plan)
	ok(r[1] == [8, 5, 1] and pv == r[1], "it deals 2, plus 3 for each vigour the card given up costs (2); the pile then reads 1 (%s, preview %s)" % [str(r[1]), str(pv)])
	ok(h.exhaust == ["t_dear"] and h.discard.has("t_offer") and h.hand.is_empty(), "the card given up is exhausted, unplayed; the Offer card is discarded")
	ok(int(h.get("played", 0)) == 3, "three cards were played, not four (%d)" % int(h.get("played", 0)))
	# paid for with vigour: nothing burns and the Offered bonus does not happen
	s = fresh()
	plan = plan_of(s, [[1, "t_offer"], [1, "t_kind"]])
	r = run_plan(s, plan)
	ok(r[1] == [2, 0] and r[0][1].begins_with("Kindled") and s.heroes[1].exhaust.is_empty(), "paid for with vigour it deals 2 and burns nothing (%s)" % str(r[1]))
	# the floor of 6
	s = fresh()
	h = s.heroes[1]
	h.draw = []
	plan = plan_of(s, [[1, "t_plain"], [1, "t_plain"], [1, "t_plain"], [1, "t_plain"], [1, "t_dear"], [1, "t_offer"]])
	var offer_act: Dictionary = plan[5]
	offer_act.offer = ["t_dear"]
	offer_act.offer_idx = [4]
	ok(Combat.deck_left(Combat.simulate(s, [], false).state, h) == 6, "six cards in the deck")
	ok(not Combat.can_offer(Combat.simulate(s, [], false).state, h, "t_offer", 6), "at 6 cards a hero cannot Offer")
	ok(Combat.simulate(s, [offer_act], false).reasons[0].begins_with("cannot Offer"), "and an Offer made anyway fizzles (%s)" % Combat.simulate(s, [offer_act], false).reasons[0])
	h.draw = ["t_plain"]
	ok(Combat.can_offer(Combat.simulate(s, [], false).state, h, "t_offer", 6), "at 7 cards the Offer is allowed")
	ok(Combat.simulate(s, [offer_act], false).reasons[0] == "", "and it plays")
	Combat.commit_cards(s, [offer_act])
	Combat.order_plan(s, [offer_act])
	ok(Combat.resolve_player_action(s, offer_act) == "" and Combat.deck_left(s, h) == 6, "for real too, leaving 6")
	ok(not Combat.can_offer(s, h, "t_offer", 1), "a hero needs another card in hand to Offer")
	offer_act.offer = ["t_dear", "t_plain"]
	ok(Combat.check_action(s, offer_act).begins_with("Offer 1"), "the number given must match the card (%s)" % Combat.check_action(s, offer_act))
	ok(Data.KEYWORDS.has("Offer"), "Offer has its tooltip line")

	# --- tokens taken out of the deck: each counts as a card burnt, and a Rite can answer it (twice a round here)
	card("t_purge", {"fx": [{"t": "purge", "card": "weld_burn"}, {"t": "dmg", "n": 0, "per": "consumed", "k": 4}]})
	card("t_ledger", {"kw": ["Rite", "Exhaust"], "target": "self", "fx": [],
		"rite": {"on": "affliction_out", "per_round": 2, "fx": [{"t": "dmg", "n": 3, "to": "all_enemies"}]}})
	s = fresh()
	h = s.heroes[1]
	h.draw = ["weld_burn", "t_plain", "weld_burn", "t_plain", "t_plain", "t_plain", "t_plain"]
	h.discard = ["weld_burn"]
	plan = plan_of(s, [[1, "t_ledger"], [1, "t_purge"], [1, "t_before"]])
	pv = preview_dealt(s, plan)
	r = run_plan(s, plan)
	ok(r[1] == [0, 18, 4], "three Weld Burns out: 4 each, the Rite answers twice for 3, and four cards have burnt before the next (%s)" % str(r[1]))
	ok(pv == r[1], "the preview agrees (%s)" % str(pv))
	ok(h.exhaust.count("weld_burn") == 3 and not h.draw.has("weld_burn") and not h.discard.has("weld_burn"), "the tokens are in the exhausted pile")

	# --- "your held stacks do not fade at the end of this round"
	card("t_cover", {"target": "self", "fx": [{"t": "keep_held"}]})
	for covered in [false, true]:
		var sv := Combat.new_state(["bulwark", "vessel", "duelist"], ["t_dummy", "t_dummy", "t_dummy"], 11)
		Combat.start_round(sv)
		var v: Dictionary = sv.heroes[1]
		v.hand = []
		v.held.fire = 3
		v.held_fresh = {}
		if covered:
			var pc := plan_of(sv, [[1, "t_cover"]])
			pc[0].target = v.id
			Combat.commit_cards(sv, pc)
			for a in Combat.order_plan(sv, pc):
				Combat.resolve_player_action(sv, a)
		Combat.end_round(sv)
		ok(int(v.held.fire) == (3 if covered else 2), "held Fire after the round end, %s: %d" % ["covered" if covered else "uncovered", int(v.held.fire)])
		if covered:
			Combat.start_round(sv)
			Combat.end_round(sv)
			ok(int(v.held.fire) == 2, "the next round it fades as usual (%d)" % int(v.held.fire))

	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
