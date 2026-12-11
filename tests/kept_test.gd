extends SceneTree
# Kept cards (Cole, 2026-12-11): a card that says "Exhaust unless this is first / last in the Ordo" or "... unless it is
# played on a Handoff" goes back to the deck when its place in the Ordo is right, and exhausts anywhere else. The Ordo
# preview, the pile counts and the round itself agree. Also checks the Layer 1 cards in data/cards.json.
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

## Puts the cards in their heroes' hands, in order, and returns the plan that plays them in that order.
func plan_of(s: Dictionary, steps: Array) -> Array:
	var plan := []
	for st in steps:
		var h: Dictionary = s.heroes[int(st[0])]
		h.hand.append(String(st[1]))
		plan.append({"hero": h.id, "card": String(st[1]), "source": "hand", "hand_index": h.hand.size() - 1, "target": s.enemies[0].id, "x": 0, "cost": 0})
	return plan

## Plays a plan the way the fight screen does: commit, order, then each action. Returns what keeps() said before each.
func run_plan(s: Dictionary, plan: Array) -> Array:
	Combat.commit_cards(s, plan)
	var said := []
	for a in Combat.order_plan(s, plan):
		said.append(Combat.keeps(s, a))
		Combat.resolve_player_action(s, a)
	return said

func _init() -> void:
	Data.ENEMIES["t_dummy"] = {"name": "Dummy", "hp": 200, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"hit": {"name": "Hit", "kind": "attack", "target": "front", "fx": [{"t": "dmg", "n": 3}], "text": ""}},
		"ai": [{"use": "hit"}]}
	card("t_plain", {})
	card("t_burn", {"kw": ["Exhaust"]})
	card("t_first", {"kw": ["Exhaust"], "keep": "first"})
	card("t_last", {"kw": ["Exhaust"], "keep": "last"})
	card("t_hand", {"kw": ["Exhaust"], "keep": "handoff"})

	# --- last
	var s := fresh()
	var d: Dictionary = s.heroes[1]
	var said := run_plan(s, plan_of(s, [[1, "t_plain"], [1, "t_last"]]))
	ok(d.discard.has("t_last") and not d.exhaust.has("t_last"), "played last in the Ordo, a 'last' card goes back to the deck")
	ok(said == [false, true], "keeps() says so before the card resolves (%s)" % str(said))
	s = fresh()
	d = s.heroes[1]
	run_plan(s, plan_of(s, [[1, "t_last"], [1, "t_plain"]]))
	ok(d.exhaust.has("t_last") and not d.discard.has("t_last"), "played before the end, it exhausts")
	s = fresh()
	d = s.heroes[1]
	run_plan(s, plan_of(s, [[1, "t_last"]]))
	ok(d.discard.has("t_last"), "alone in the Ordo it is both first and last: kept")

	# --- first
	s = fresh()
	d = s.heroes[1]
	run_plan(s, plan_of(s, [[1, "t_first"], [1, "t_plain"]]))
	ok(d.discard.has("t_first") and d.exhaust.is_empty(), "played first, a 'first' card is kept")
	s = fresh()
	d = s.heroes[1]
	run_plan(s, plan_of(s, [[0, "t_plain"], [1, "t_first"]]))
	ok(d.exhaust.has("t_first"), "played second, it exhausts")

	# --- Handoff
	s = fresh()
	d = s.heroes[1]
	run_plan(s, plan_of(s, [[0, "t_plain"], [1, "t_hand"]]))
	ok(d.discard.has("t_hand"), "straight after another hero's card, a 'Handoff' card is kept")
	s = fresh()
	d = s.heroes[1]
	run_plan(s, plan_of(s, [[1, "t_hand"], [0, "t_plain"]]))
	ok(d.exhaust.has("t_hand"), "first in the Ordo is no Handoff: it exhausts")
	s = fresh()
	d = s.heroes[1]
	run_plan(s, plan_of(s, [[0, "t_plain"], [1, "t_plain"], [1, "t_hand"]]))
	ok(d.exhaust.has("t_hand"), "after the same hero's own card: it exhausts")

	# --- plain Exhaust and plain cards are as they were
	s = fresh()
	d = s.heroes[1]
	run_plan(s, plan_of(s, [[1, "t_burn"], [1, "t_plain"]]))
	ok(d.exhaust == ["t_burn"] and d.discard == ["t_plain"], "an Exhaust card exhausts and a plain card is discarded, wherever they stand")

	# --- two of the same Kept card: one kept, one burnt
	s = fresh()
	d = s.heroes[1]
	run_plan(s, plan_of(s, [[1, "t_last"], [1, "t_last"]]))
	ok(d.exhaust == ["t_last"] and d.discard == ["t_last"], "two copies: the one played last is kept, the other exhausts")

	# --- the Ordo preview: what each chip says, and the pile counts the plan will leave
	s = fresh()
	d = s.heroes[1]
	var plan := plan_of(s, [[1, "t_last"], [0, "t_plain"], [1, "t_hand"], [1, "t_burn"], [1, "t_last"]])
	var pv := Combat.simulate(s, plan, false)
	ok(pv.kept == [-1, 0, 1, 0, 1], "preview: 'last' first exhausts, Handoff after another hero is kept, 'last' at the end is kept (%s)" % str(pv.kept))
	ok(pv.gone == [true, false, false, true, false], "preview: the chips with burnt edges are the misplaced 'last' card and the plain Exhaust card (%s)" % str(pv.gone))
	card("t_rite", {"kw": ["Rite", "Exhaust"]})
	card("t_temp", {"kw": ["Temporary"]})
	ok(Combat.exhausts(s, {"hero": d.id, "card": "t_rite", "source": "hand"}), "a Rite will exhaust")
	ok(Combat.exhausts(s, {"hero": d.id, "card": "t_temp", "source": "hand"}), "a Temporary card will exhaust")
	ok(not Combat.exhausts(s, {"hero": d.id, "card": "t_burn", "source": "belt"}), "a flask from the belt is used up, not exhausted")
	ok(not Combat.exhausts(s, {"hero": d.id, "card": "t_burn", "source": "hand", "echo": true}), "an echo of a card exhausts nothing")
	ok(not Combat.exhausts(s, {"hero": d.id, "card": "t_plain", "source": "hand"}), "a plain card does not exhaust")
	var po: Dictionary = pv.state.planned_out.get(d.id, {})
	ok(int(po.get("exhaust", 0)) == 2 and int(po.get("discard", 0)) == 2, "preview: the Duelist's plan leaves 2 exhausted and 2 discarded (%s)" % str(po))
	ok(d.hand.size() == 4 and d.exhaust.is_empty(), "the preview moves nothing in the real fight")
	run_plan(s, plan)
	ok(d.exhaust.size() == 2 and d.discard.size() == 2, "and the round does the same (exhausted %s, discarded %s)" % [str(d.exhaust), str(d.discard)])

	# --- a card later in the Ordo that counts the exhausted pile sees a Kept card as kept
	card("t_count", {"fx": [{"t": "dmg", "n": 0, "per": "exhaust", "k": 1}]})
	s = fresh()
	d = s.heroes[1]
	var e: Dictionary = s.enemies[0]
	plan = plan_of(s, [[0, "t_plain"], [1, "t_hand"], [1, "t_count"]])
	Combat.commit_cards(s, plan)
	var ord := Combat.order_plan(s, plan)
	Combat.resolve_player_action(s, ord[0])
	Combat.resolve_player_action(s, ord[1])
	var hp0: int = e.hp
	Combat.resolve_player_action(s, ord[2])
	ok(hp0 - e.hp == 0, "a card counting the exhausted pile after a kept card counts 0 (dealt %d)" % (hp0 - e.hp))

	# --- the Layer 1 cards in the data
	var plain := 0
	var kept := 0
	for id in Data.CARDS:
		var c: Dictionary = Data.CARDS[id]
		if String(id).ends_with("+") or not c.has("keep") or String(c.get("cls", "")) == "test":
			continue
		kept += 1
		var up: Dictionary = Data.CARDS.get(String(id) + "+", {})
		if not (c.get("kw", []).has("Exhaust") and String(c.text).contains("Exhaust unless") and up.get("kw", []).has("Exhaust")
				and String(up.get("keep", "")) == String(c.keep) and String(up.get("text", "")).contains("Exhaust unless")):
			ok(false, "%s: a Kept card and its upgrade both say and carry Exhaust and the same keep" % c.name)
	ok(kept == 21, "21 Kept cards in the data (%d)" % kept)
	for id in ["bw_spiteful_guard", "du_the_crowd_watches", "ve_spit_through", "al_cauterize", "hand_it_back", "or_starlit_ward", "el_blot_spread"]:
		var c: Dictionary = Data.CARDS[id]
		if c.get("kw", []).has("Exhaust") and not c.has("keep") and String(c.text).ends_with(" Exhaust.") and Data.CARDS[id + "+"].get("kw", []).has("Exhaust"):
			plain += 1
	ok(plain == 7, "one plain Exhaust rework checked in each calling (%d of 7)" % plain)

	# --- a real one: Sweep is kept first in the Ordo and exhausts second
	s = fresh()
	d = s.heroes[1]
	run_plan(s, plan_of(s, [[1, "du_sweep"], [1, "t_plain"]]))
	ok(d.discard.has("du_sweep"), "Sweep first in the Ordo is kept")
	s = fresh()
	d = s.heroes[1]
	run_plan(s, plan_of(s, [[1, "t_plain"], [1, "du_sweep"]]))
	ok(d.exhaust.has("du_sweep"), "Sweep second in the Ordo exhausts")

	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
