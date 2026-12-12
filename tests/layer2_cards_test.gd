extends SceneTree
# The exhaust update's new cards (2026-12-11): each mechanic's cards played for real against their printed numbers.
# The rules themselves are in burn_test.gd; this checks the data in cards.json does what the cards say.
var fails := 0
const FILL := "bw_winter_vigil"   # a real card to fill an exhausted pile with

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func fresh(party: Array) -> Dictionary:
	var s := Combat.new_state(party, ["t_dummy", "t_dummy", "t_dummy"], 11)
	Combat.start_round(s)
	for h in s.heroes:
		h.hand = []
		h.exhaust = []
		h.discard = []
		h.block = 0
	return s

func pile(h: Dictionary, n: int) -> void:
	h.exhaust = []
	for i in n:
		h.exhaust.append(FILL)

## Builds the actions for [hero index, card id, target unit or null, extra fields]; cards go into the hands in order.
func acts(s: Dictionary, steps: Array) -> Array:
	var plan := []
	for st in steps:
		var h: Dictionary = s.heroes[int(st[0])]
		h.hand.append(String(st[1]))
		var c: Dictionary = Data.CARDS[String(st[1])]
		var tgt: int = s.enemies[0].id if c.target == "enemy" else h.id
		if st.size() > 2 and st[2] != null:
			tgt = int(st[2].id)
		var a := {"hero": h.id, "card": String(st[1]), "source": "hand", "hand_index": h.hand.size() - 1, "target": tgt, "x": 0, "cost": 0}
		if st.size() > 3:
			a.merge(st[3], true)
		plan.append(a)
	return plan

func run(s: Dictionary, plan: Array) -> Array:
	Combat.commit_cards(s, plan)
	var reasons := []
	for a in Combat.order_plan(s, plan):
		reasons.append(Combat.resolve_player_action(s, a))
	return reasons

func _init() -> void:
	Data.ENEMIES["t_dummy"] = {"name": "Dummy", "hp": 500, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"hit": {"name": "Hit", "kind": "attack", "target": "front", "fx": [{"t": "dmg", "n": 3}], "text": ""}},
		"ai": [{"use": "hit"}]}

	# ---------------- the data
	var ids := ["bw_cinder_wall", "bw_last_ditch", "bw_stand_fast", "bw_break_the_bench", "bw_hot_rivet", "bw_slag_plate", "bw_knock_off_the_scale",
		"du_burnt_bridges", "du_no_quarter", "du_second_wind", "du_hot_iron", "ve_ember_bowl", "ve_feretory", "ve_censer", "ve_kindling",
		"ve_banked_fire", "ve_cover_the_fire", "ve_hearth_cakes", "ve_last_log", "al_potash", "al_calx", "al_slow_match", "al_feed_the_furnace",
		"ash_circle", "grave_goods", "rushlight", "burnt_offering", "whipping_boy", "bonfire", "bad_bargain", "settle_up", "ledger",
		"or_ash_reading", "or_spent_candles", "or_burnt_wick", "or_borrowed_hours", "or_small_hours", "or_stroke_of_twelve",
		"el_soot", "el_clinker", "el_burn_the_notes", "el_paper_spill", "el_tinderbox", "el_flashover", "el_chimney_fire"]
	var missing := []
	for id in ids:
		var c: Dictionary = Data.CARDS.get(id, {})
		if c.is_empty() or not c.has("up") or String(c.get("flavour", "")) == "" or String(c.get("note", "")) == "":
			missing.append(id)
	ok(ids.size() == 45 and missing.is_empty(), "45 new cards, each with an upgrade, flavour and an art note (%s)" % str(missing))
	var tok: Dictionary = Data.CARDS.get("blood_debt_token", {})
	ok(tok.get("name", "") == "Blood Debt" and tok.get("on_draw", []) == Data.CARDS["weld_burn"].on_draw and tok.get("kw", []) == Data.CARDS["weld_burn"].kw, "the Blood Debt token is a Weld Burn by another name")
	var by := {"Wake": 0, "Kindled": 0, "Offer": 0}
	for id in ids:
		for k in by:
			if Data.CARDS[id].get("kw", []).has(k):
				by[k] += 1
	ok(by == {"Wake": 6, "Kindled": 6, "Offer": 6}, "6 Wake, 6 Kindled and 6 Offer cards (%s)" % str(by))

	# ---------------- Bulwark, Duelist, Vessel
	var s := fresh(["bulwark", "duelist", "vessel"])
	var b: Dictionary = s.heroes[0]
	var d: Dictionary = s.heroes[1]
	var v: Dictionary = s.heroes[2]
	var e: Dictionary = s.enemies[0]
	pile(b, 3)
	run(s, acts(s, [[0, "bw_cinder_wall"]]))
	ok(int(b.block) == 8, "Cinder Wall with 3 exhausted: 8 Block (%d)" % int(b.block))
	pile(b, 9)
	b.block = 0
	run(s, acts(s, [[0, "bw_cinder_wall"], [0, "bw_last_ditch"]]))
	ok(int(b.block) == 11 and int(b.st.thorns) == 8 and int(b.st.taunt) > 0, "with 9: Cinder Wall stops at 11, Last Ditch gives 8 Thorns and Taunt (%d, %d)" % [int(b.block), int(b.st.thorns)])

	s = fresh(["bulwark", "duelist", "vessel"])
	b = s.heroes[0]
	d = s.heroes[1]
	ok(Combat.cost_of(Combat.simulate(s, [], false).state, b, "bw_stand_fast") == 2, "Stand Fast costs 2")
	var burn := acts(s, [[1, "du_the_crowd_watches"]])
	ok(Data.CARDS["du_the_crowd_watches"].get("kw", []).has("Exhaust") and Combat.cost_of(Combat.simulate(s, burn, false).state, b, "bw_stand_fast") == 1, "and 1 after the Duelist's Spectacle has burnt")
	d.hand = []
	var draw0: int = b.draw.size()
	var hp0: int = int(s.enemies[0].hp)
	run(s, acts(s, [[0, "bw_hot_rivet"], [0, "bw_slag_plate"]]))
	ok(hp0 - int(s.enemies[0].hp) == 9 and int(b.block) == 10 and b.draw.count("weld_burn") == 2 and b.draw.size() == draw0 + 2, "Hot Rivet deals 9, Slag Plate gives 10 Block, and two Weld Burns are in the draw pile")
	b.block = 0
	var r := run(s, acts(s, [[0, "bw_knock_off_the_scale"], [1, "du_hot_iron"]]))
	ok(int(b.block) == 8 and b.draw.count("weld_burn") == 0 and b.exhaust.count("weld_burn") == 2, "Knock Off the Scale takes both out for 8 Block (%d)" % int(b.block))
	ok(r[1] == "", "and the Weld Burns leaving kindle Hot Iron")

	s = fresh(["bulwark", "duelist", "vessel"])
	d = s.heroes[1]
	e = s.enemies[0]
	hp0 = int(e.hp)
	r = run(s, acts(s, [[1, "du_hot_iron"]]))
	ok(r[0].begins_with("Kindled") and int(e.hp) == hp0, "Hot Iron alone fizzles")
	pile(d, 3)
	d.st.momentum = 0
	run(s, acts(s, [[1, "du_no_quarter"]]))
	ok(hp0 - int(e.hp) == 5, "No Quarter with 3 exhausted deals 5 (%d)" % (hp0 - int(e.hp)))
	pile(d, 4)
	hp0 = int(e.hp)
	var mo: int = int(d.st.momentum)
	run(s, acts(s, [[1, "du_no_quarter"]]))
	ok(hp0 - int(e.hp) == 10 and int(d.st.momentum) > mo, "with 4 it deals 10 and gives Momentum (%d)" % (hp0 - int(e.hp)))
	pile(d, 9)
	hp0 = int(e.hp)
	run(s, acts(s, [[0, "bw_cinder_wall"], [1, "du_burnt_bridges"]]))
	ok(hp0 - int(e.hp) == 10, "Burnt Bridges stops at 10 (%d)" % (hp0 - int(e.hp)))

	s = fresh(["bulwark", "duelist", "vessel"])
	v = s.heroes[2]
	e = s.enemies[0]
	for el in Data.ELEMENTS:
		v.held[el] = 0
	v.held.fire = 5
	pile(v, 4)
	hp0 = int(e.hp)
	run(s, acts(s, [[2, "ve_ember_bowl"]]))
	ok(int(v.held.fire) == 1 and int(e.elements.fire) == 4, "Ember Bowl with 4 exhausted gives 4 of 5 held Fire (held %d, on the foe %d)" % [int(v.held.fire), int(e.elements.fire)])
	run(s, acts(s, [[2, "ve_feretory", null, {"course": Data.ELEMENTS.find("frost")}]]))
	ok(int(v.held.frost) == 3 and int(v.block) == 3, "Feretory with 4 exhausted holds 3 of the course chosen, Frost (%d)" % int(v.held.frost))
	run(s, acts(s, [[2, "ve_kindling", null, {"course": Data.ELEMENTS.find("water")}]]))
	ok(int(v.held.water) == 2 and v.exhaust.has("ve_kindling"), "Kindling holds 2 Water and exhausts")
	for h in s.heroes:
		h.hp = int(h.max_hp) - 10
	pile(v, 5)
	run(s, acts(s, [[2, "ve_hearth_cakes"]]))
	ok(int(s.heroes[0].hp) == int(s.heroes[0].max_hp) - 6 and int(s.heroes[1].hp) == int(s.heroes[1].max_hp) - 6, "Hearth Cakes with 5 exhausted heals every hero 4")
	pile(v, 7)
	v.block = 0
	hp0 = int(e.hp)
	run(s, acts(s, [[2, "ve_last_log"], [2, "ve_banked_fire"], [2, "ve_cover_the_fire"]]))
	ok(hp0 - int(e.hp) == 18, "Last Log with 7 exhausted deals 18 (%d)" % (hp0 - int(e.hp)))
	ok(int(v.block) == 16, "Banked Fire gives 11 Block and Cover the Fire 5 more (%d)" % int(v.block))
	var held_now: int = int(v.held.frost)
	v.held_fresh = {}
	Combat.end_round(s)
	ok(int(v.held.frost) == held_now, "and her held stacks did not fade this round")

	# ---------------- Alchemist, Hexweaver
	s = fresh(["bulwark", "alchemist", "hexweaver"])
	var al: Dictionary = s.heroes[1]
	var hx: Dictionary = s.heroes[2]
	e = s.enemies[0]
	pile(al, 6)
	s.heroes[0].hp = int(s.heroes[0].max_hp) - 20
	var bhp: int = int(s.heroes[0].hp)
	run(s, acts(s, [[1, "al_potash"], [1, "al_calx", s.heroes[0]], [1, "al_feed_the_furnace"]]))
	ok(int(e.elements.toxin) == 5, "Potash with 6 exhausted applies 5 Toxin (%d)" % int(e.elements.toxin))
	ok(int(s.heroes[0].hp) - bhp == 9, "Calx with 6 exhausted heals 9 (%d)" % (int(s.heroes[0].hp) - bhp))
	ok(s.belt_next.has("fl_firepot") and s.belt_next.has("fl_brinejar"), "Feed the Furnace brews a Fire Pot and a Brine Jar")
	pile(hx, 4)
	hp0 = int(e.hp)
	run(s, acts(s, [[2, "ash_circle"], [2, "grave_goods"]]))
	ok(int(e.st.hex) == 4 and hp0 - int(e.hp) == 3, "Ash Circle with 4 exhausted: 3 damage and 4 Hex (%d)" % int(e.st.hex))
	ok(int(s.enemies[1].st.doom) == 3 and int(s.enemies[2].st.doom) == 3, "Grave Goods with 4 exhausted: 3 Doom on every foe (%d)" % int(s.enemies[1].st.doom))

	s = fresh(["bulwark", "alchemist", "hexweaver"])
	hx = s.heroes[2]
	e = s.enemies[0]
	hx.draw = [FILL, FILL, FILL, FILL, FILL, FILL, FILL, FILL]
	run(s, acts(s, [[2, "bad_bargain"], [2, "bad_bargain"], [2, "bad_bargain"]]))
	ok(hx.draw.count("blood_debt_token") == 3, "three Bad Bargains leave three Blood Debts in the draw pile")
	Combat.start_round(s)
	hx.hand = []
	for pl in ["draw", "discard"]:
		while hx[pl].has("blood_debt_token"):
			hx[pl].erase("blood_debt_token")
	hx.draw = ["blood_debt_token", FILL, "blood_debt_token", FILL, FILL, "blood_debt_token", FILL, FILL]
	hx.st.thrift = 0
	hp0 = int(e.hp)
	var o1: int = int(s.enemies[1].hp)
	r = run(s, acts(s, [[2, "ledger"], [2, "settle_up"], [2, "rushlight", null, {"thrift": false}]]))
	ok(hp0 - int(e.hp) == 18 and o1 - int(s.enemies[1].hp) == 6, "Settle Up: 12 for three debts; Ledger answers twice, 3 to every foe each time (%d, %d)" % [hp0 - int(e.hp), o1 - int(s.enemies[1].hp)])
	ok(int(hx.st.thrift) == 2 and not hx.draw.has("blood_debt_token"), "and 2 Thrift; the debts are out of the deck")
	ok(r[2] == "" and int(e.st.hex) == 4 and int(e.st.doom) == 2, "Rushlight, kindled by them: 4 Hex and 2 Doom")

	s = fresh(["bulwark", "alchemist", "hexweaver"])
	hx = s.heroes[2]
	e = s.enemies[0]
	hx.hand = ["burnt_offering", "passing_bell"]   # a 2-cost card to give up
	hp0 = int(e.hp)
	var plan := acts(s, [[2, "whipping_boy", null, {"offer": ["passing_bell"], "offer_idx": [1]}]])
	run(s, plan)
	ok(hp0 - int(e.hp) == 13 and hx.exhaust == ["passing_bell"], "Whipping Boy given a 2-cost card deals 13 (%d)" % (hp0 - int(e.hp)))
	hp0 = int(e.hp)
	hx.hand = []
	run(s, acts(s, [[2, "whipping_boy"]]))
	ok(hp0 - int(e.hp) == 7, "paid for with vigour it deals 7 (%d)" % (hp0 - int(e.hp)))
	hx.hand = [FILL, FILL]
	hp0 = int(s.enemies[2].hp)
	var hh: int = int(hx.hp)
	run(s, acts(s, [[2, "bonfire", null, {"offer": [FILL, FILL], "offer_idx": [0, 1]}]]))
	ok(hp0 - int(s.enemies[2].hp) == 10 and hh - int(hx.hp) == 3, "Bonfire: two cards given, 3 HP lost, 10 to every foe")

	# ---------------- Oracle, Elementalist
	s = fresh(["bulwark", "oracle", "elementalist"])
	var orc: Dictionary = s.heroes[1]
	var elm: Dictionary = s.heroes[2]
	e = s.enemies[0]
	pile(orc, 8)
	for h in s.heroes:
		h.ward = 0
	run(s, acts(s, [[1, "or_spent_candles"]]))
	ok(int(s.heroes[0].ward) == 3 and int(elm.ward) == 3, "Spent Candles with 8 exhausted: 3 Ward each (%d)" % int(s.heroes[0].ward))
	hp0 = int(e.hp)
	var o2: int = int(s.enemies[1].hp)
	run(s, acts(s, [[1, "or_small_hours"], [1, "or_stroke_of_twelve"]]))
	ok(int(Combat.q(s, e, e, "delayed", {})) == 1 and int(Combat.q(s, s.enemies[1], s.enemies[1], "delayed", {})) == 1, "Small Hours Delays the target and the foe behind it")
	ok(hp0 - int(e.hp) == 4 + 21 and o2 - int(s.enemies[1].hp) == 4, "4 to each; Stroke of Twelve then deals 21 to the Delayed foe (%d)" % (hp0 - int(e.hp)))
	var be: int = int(s.bonus_energy)
	run(s, acts(s, [[1, "or_borrowed_hours"], [1, "or_burnt_wick"]]))
	ok(int(s.bonus_energy) - be == 2 and orc.exhaust.has("or_burnt_wick"), "Borrowed Time brings 2 vigour next round; Burnt Wick exhausts")

	s = fresh(["bulwark", "oracle", "elementalist"])
	elm = s.heroes[2]
	e = s.enemies[0]
	elm.st.focus = 0
	hp0 = int(s.enemies[1].hp)
	r = run(s, acts(s, [[2, "el_tinderbox"], [2, "el_paper_spill"], [1, "or_burnt_wick"], [2, "el_tinderbox"], [2, "el_chimney_fire"]]))
	ok(r[0].begins_with("Kindled") and r[3] == "", "Tinderbox fizzles first in the Ordo and plays after two cards have burnt")
	ok(int(elm.st.focus) == 1 + 4, "Paper Spill gives 1 Focus and Tinderbox 4 after two burns (%d)" % int(elm.st.focus))
	ok(hp0 - int(s.enemies[1].hp) == 9, "Chimney Fire after two burns deals 9 to every foe (%d)" % (hp0 - int(s.enemies[1].hp)))
	pile(elm, 6)
	var el_name: String = Data.ELEMENTS[int(elm.get("attuned", 0))]
	var before: int = int(s.enemies[2].elements[el_name])
	run(s, acts(s, [[2, "el_soot", s.enemies[2]]]))
	ok(int(s.enemies[2].elements[el_name]) - before >= 4, "Soot with 6 exhausted applies 4 of the attuned course (%d)" % (int(s.enemies[2].elements[el_name]) - before))

	# ---------------- self-made curses in every calling (Cole, 2026-12-11): five tokens, each with its own price
	var curses := {"overreach": ["du_all_in", "du_reckless_lunge", "du_find_your_feet"], "bad_batch": ["al_untested_dose", "al_rough_cut", "al_pour_it_out"],
		"blotted_page": ["el_scrawl", "el_crib_notes", "el_clean_copy"], "lost_hour": ["or_candle_both_ends", "or_hasty_reckoning", "or_make_up_the_hours"],
		"cracked_seal": ["ve_overfill", "ve_tip_the_bowl", "ve_mend_the_seals"]}
	var bad := []
	for t in curses:
		if not Data.CARDS.has(t) or not Data.CARDS[t].get("kw", []).has("Unplayable"):
			bad.append(t)
		for i in 3:
			var cc: Dictionary = Data.CARDS.get(curses[t][i], {})
			var want_fx: String = "purge" if i == 2 else "add"
			if cc.is_empty() or not cc.get("fx", []).any(func(f): return String(f.t) == want_fx and String(f.card) == t):
				bad.append(curses[t][i])
	for id in ["borrowed_malice", "pawned_charm"]:
		if not Data.CARDS.get(id, {}).get("fx", []).any(func(f): return String(f.t) == "add" and String(f.card) == "blood_debt_token"):
			bad.append(id)
	ok(bad.is_empty(), "five tokens; in each of five callings two cards take the token and one takes them out; two open Hexweaver cards take a Blood Debt (%s)" % str(bad))

	# the Duelist: Overreach
	s = fresh(["bulwark", "duelist", "hexweaver"])
	d = s.heroes[1]
	e = s.enemies[0]
	hp0 = int(e.hp)
	run(s, acts(s, [[1, "du_all_in"], [1, "du_reckless_lunge"]]))
	ok(hp0 - int(e.hp) == 16 and d.draw.count("overreach") == 2, "All In deals 10, Reckless Lunge 6, and two Overreaches are in her draw pile")
	d.draw = [FILL, "overreach"]
	d.hand = []
	d.st.vulnerable = 0
	Combat._draw(s, d, 1)
	ok(int(d.st.vulnerable) > 0 and d.hand == [FILL] and d.discard.has("overreach"), "an Overreach drawn makes her Vulnerable and is replaced")
	# Unbind reaches it from another hero's deck, and the foe takes its price
	d.draw = ["overreach"]
	d.discard = []
	e.st.vulnerable = 0
	run(s, acts(s, [[2, "bind_the_fear"]]))
	ok(d.exhaust.has("overreach") and not d.draw.has("overreach") and int(e.st.vulnerable) > 0, "the Hexweaver's Unbind takes an Overreach out of the Duelist's deck and the foe becomes Vulnerable")
	d.draw = ["overreach", FILL, "overreach"]
	d.block = 0
	run(s, acts(s, [[1, "du_find_your_feet"]]))
	ok(int(d.block) == 8 and not d.draw.has("overreach"), "Find Your Feet takes two out for 8 Block (%d)" % int(d.block))

	# the Alchemist and the Vessel
	s = fresh(["bulwark", "vessel", "alchemist"])
	v = s.heroes[1]
	al = s.heroes[2]
	e = s.enemies[0]
	run(s, acts(s, [[2, "al_rough_cut"], [2, "al_untested_dose", s.heroes[0]]]))
	ok(int(e.elements.toxin) == 4 and int(e.elements.fire) == 2 and al.draw.count("bad_batch") == 2, "Rough Cut applies 4 Toxin and 2 Fire; two Bad Batches are in his draw pile")
	al.draw = [FILL, "bad_batch"]
	al.hand = []
	var tox: int = int(al.elements.toxin)
	var ahp: int = int(al.hp)
	Combat._draw(s, al, 1)
	ok(int(al.elements.toxin) - tox == 2 and ahp - int(al.hp) == 2 and al.hand == [FILL], "a Bad Batch drawn costs him 2 HP and 2 Toxin and is replaced")
	al.draw = ["bad_batch", "bad_batch"]
	al.discard = []
	var et: int = int(e.elements.toxin)
	run(s, acts(s, [[2, "al_pour_it_out"]]))
	ok(int(e.elements.toxin) - et == 6, "Pour It Out: 3 Toxin for each of two (%d)" % (int(e.elements.toxin) - et))
	for el in Data.ELEMENTS:
		v.held[el] = 0
	run(s, acts(s, [[1, "ve_overfill", null, {"course": Data.ELEMENTS.find("frost")}]]))
	ok(int(v.held.frost) == 5 and v.draw.count("cracked_seal") == 1, "Overfill holds 5 Frost and leaves a Cracked Seal")
	v.draw = [FILL, "cracked_seal"]
	v.hand = [FILL, FILL]
	v.discard = []
	Combat._draw(s, v, 1)
	ok(v.hand.size() == 2 and v.discard.has("cracked_seal") and v.discard.count(FILL) == 1, "a Cracked Seal drawn discards a card from her hand and is replaced")
	v.draw = ["cracked_seal"]
	v.discard = ["cracked_seal"]
	v.block = 0
	run(s, acts(s, [[1, "ve_mend_the_seals"]]))
	ok(int(v.block) == 10, "Mend the Seals: 5 Block for each of two (%d)" % int(v.block))

	# the Oracle and the Elementalist
	s = fresh(["bulwark", "oracle", "elementalist"])
	orc = s.heroes[1]
	elm = s.heroes[2]
	e = s.enemies[0]
	be = int(s.bonus_energy)
	run(s, acts(s, [[1, "or_candle_both_ends"], [1, "or_hasty_reckoning"]]))
	ok(int(s.bonus_energy) - be == 3 and orc.draw.count("lost_hour") == 2 and int(Combat.q(s, e, e, "delayed", {})) == 1, "Candle at Both Ends: 3 vigour next round; Hasty Reckoning Delays; two Lost Hours in her draw pile")
	orc.draw = [FILL, "lost_hour"]
	orc.hand = []
	var en: int = int(s.energy)
	Combat._draw(s, orc, 1)
	ok(en - int(s.energy) == 1 and orc.hand == [FILL], "a Lost Hour drawn costs the company 1 vigour this round and is replaced")
	ok(orc.exhaust.has("lost_hour") and not orc.discard.has("lost_hour"), "and it is exhausted: it is paid once, not every reshuffle")
	orc.draw = ["lost_hour"]
	orc.discard = []
	orc.exhaust = []
	Combat.start_round(s)
	ok(not orc.draw.has("lost_hour") and not orc.discard.has("lost_hour") and orc.exhaust.has("lost_hour"), "drawn at the start of a round, the same")
	orc.draw = ["lost_hour", "lost_hour"]
	orc.discard = []
	orc.ward = 0
	var om: int = int(orc.get("omen", 0))
	run(s, acts(s, [[1, "or_make_up_the_hours"]]))
	ok(int(orc.ward) == 4 and int(orc.get("omen", 0)) - om == 2, "Make Up the Hours: 1 Omen and 2 Ward for each of two")
	run(s, acts(s, [[2, "el_scrawl"], [2, "el_crib_notes"]]))
	ok(elm.draw.count("blotted_page") == 2, "Scrawl and Crib Notes leave two Blotted Pages")
	elm.draw = [FILL, "blotted_page"]
	elm.hand = []
	Combat._draw(s, elm, 2)
	ok(elm.hand.has("blotted_page") and elm.hand.size() == 2, "a Blotted Page drawn sits in the hand and is not replaced")
	ok(Combat.check_action(s, {"hero": elm.id, "card": "blotted_page", "source": "hand", "hand_index": elm.hand.find("blotted_page"), "target": -1, "x": 0, "cost": 0}) == "unplayable", "it cannot be played")
	# it can pay for an Offer card
	elm.draw = [FILL, FILL, FILL, FILL, FILL, FILL]
	elm.hand = ["blotted_page"]
	r = run(s, acts(s, [[2, "el_burn_the_notes", null, {"offer": ["blotted_page"], "offer_idx": [0]}]]))
	ok(r[0] == "" and elm.exhaust.has("blotted_page"), "a Blotted Page in hand pays for Burn the Notes")
	elm.draw = ["blotted_page", FILL]
	elm.hand = ["blotted_page"]
	var el2: String = Data.ELEMENTS[int(elm.get("attuned", 0))]
	elm.hand.append("el_clean_copy")
	var pv_cc := Combat.simulate(s, [{"hero": elm.id, "card": "el_clean_copy", "source": "hand", "hand_index": 1, "target": s.enemies[1].id, "x": 0, "cost": 0}], false)
	var pe: Dictionary = Combat.find(pv_cc.state, elm.id)
	ok(pe.hand.size() == 2 and int(Combat.q(pv_cc.state, pe, pe, "exhausted", {})) == elm.exhaust.size() + 2, "the preview keeps the hand as it is and still counts both Blotted Pages as exhausted")
	elm.hand.pop_back()
	var b2: int = int(s.enemies[1].elements[el2])
	run(s, acts(s, [[2, "el_clean_copy", s.enemies[1]]]))
	ok(int(s.enemies[1].elements[el2]) - b2 >= 4 and not elm.draw.has("blotted_page") and not elm.hand.has("blotted_page"), "Clean Copy takes both out, from hand and draw pile, for 4 Volatile")

	# the curse-clearing rares count at most 4 curses (2026-12-11 audit); every copy still leaves the deck
	s = fresh(["bulwark", "duelist", "vessel"])
	b = s.heroes[0]
	b.draw = ["weld_burn", "weld_burn", "weld_burn", "weld_burn", "weld_burn", "weld_burn", FILL]
	b.discard = []
	b.block = 0
	run(s, acts(s, [[0, "bw_knock_off_the_scale"]]))
	ok(int(b.block) == 16 and not b.draw.has("weld_burn") and b.exhaust.count("weld_burn") == 6, "Knock Off the Scale with 6 Weld Burns: all 6 out, 16 Block (%d)" % int(b.block))

	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
