extends SceneTree
# The card audit (Cole, 2026-12-09): flexible cards take the rider, the two new rite triggers (a course turned into
# another, HP paid to your own card) fire, and every new legendary and bridge card does what its text says.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func fresh(cls: Array) -> Dictionary:
	var s := Combat.new_state(cls, ["t_brute", "t_brute", "t_brute"], 11)
	Combat.start_round(s)
	return s

func act(s: Dictionary, h: Dictionary, id: String, target := -1) -> void:
	h.hand.append(id)
	var a := {"hero": h.id, "card": id, "source": "hand", "hand_index": h.hand.size() - 1, "target": target, "x": 0, "cost": 1}
	Combat.commit_cards(s, [a])
	Combat.resolve_player_action(s, a)

## The foes act (each strikes the hero in rank 1), then the round ends and the next begins.
func next_round(s: Dictionary, foes_act := true) -> void:
	if foes_act:
		for id in s.enemy_queue.duplicate():
			if s.outcome != "":
				break
			Combat.resolve_enemy_action(s, id)
	Combat.end_round(s)
	Combat.start_round(s)

func sum_st(arr: Array, k: String) -> int:
	var n := 0
	for u in arr:
		if not u.dead:
			n += int(u.st.get(k, 0))
	return n

func sum_el(arr: Array, e: String) -> int:
	var n := 0
	for u in arr:
		if not u.dead:
			n += int(u.elements.get(e, 0))
	return n

func hp(arr: Array) -> int:
	var n := 0
	for u in arr:
		n += int(u.hp)
	return n

func _init() -> void:
	Data.ENEMIES["t_brute"] = {"name": "Brute", "hp": 300, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"hit": {"name": "Hit", "kind": "attack", "target": "front", "fx": [{"t": "dmg", "n": 3}], "text": ""}}, "ai": [{"use": "hit"}]}

	# --- a flexible card takes the rider of the path its hero walks; a path card of another path does not
	var flex := ""
	var other := ""
	for cid in Data.CARDS:
		var c: Dictionary = Data.CARDS[cid]
		if c.get("cls", "") != "bulwark" or cid.ends_with("+") or c.get("target", "") != "self":
			continue
		if flex == "" and c.get("rarity", "") == "C" and Paths.card_paths(cid).is_empty():
			flex = cid
		if other == "" and c.get("rarity", "") == "C" and Paths.card_paths(cid) == ["ironwarden"]:
			other = cid
	var s := fresh(["bulwark", "duelist", "oracle"])
	var bw: Dictionary = s.heroes[0]
	bw.path = "thornguard"
	bw.rider_paths = ["thornguard"]
	act(s, bw, flex)
	ok(int(bw.st.thorns) >= 1, "a Thornguard playing %s (no path) gains the Thornguard's Thorns (%d)" % [Data.CARDS[flex].name, int(bw.st.thorns)])
	var t0 := int(bw.st.thorns)
	act(s, bw, other)
	ok(int(bw.st.thorns) == t0, "an Ironwarden card (%s) does not" % Data.CARDS[other].name)
	ok(not Paths.flexible("al_quintessence", "alchemist") and Paths.flexible(flex, "bulwark") and not Paths.flexible(flex, "duelist"),
		"Fifth Phial is an Apothecary card; a flexible card takes only its own calling's riders")

	# --- the two new rite triggers
	s = fresh(["bulwark", "alchemist", "oracle"])
	var al: Dictionary = s.heroes[1]
	var e0: Dictionary = s.enemies[0]
	act(s, al, "al_the_great_work")
	e0.elements.water = 3
	var before := int(e0.hp)
	act(s, al, "al_base_to_gold", e0.id)   # Deal 4. Turn all Water on the target into Lightning.
	ok(int(e0.elements.lightning) >= 3 and before - int(e0.hp) >= 7, "Philosopher's Egg: a course turned on a foe deals 3 more (%d dealt)" % (before - int(e0.hp)))

	s = fresh(["bulwark", "hexweaver", "oracle"])
	var hx: Dictionary = s.heroes[1]
	hx.elements.toxin = 1   # one ailment carried
	act(s, hx, "the_open_door")
	var th0 := int(hx.st.get("thrift", 0))
	act(s, hx, "tithe_of_blood")   # Lose 2 HP.
	ok(int(hx.st.get("thrift", 0)) - th0 == 2, "The Open Door: HP paid to your own card gives 1 Thrift plus 1 per ailment (%d)" % (int(hx.st.get("thrift", 0)) - th0))
	act(s, hx, "tithe_of_blood")
	ok(int(hx.st.get("thrift", 0)) - th0 == 2, "only the first time each round")
	var hex0 := sum_st(s.enemies, "hex")
	act(s, hx, "hags_bargain")
	act(s, hx, "tithe_of_blood")
	ok(sum_st(s.enemies, "hex") - hex0 >= 12, "The Hag's Bargain: 2 Hex on every foe, and 2 more each when HP is paid (%d)" % (sum_st(s.enemies, "hex") - hex0))

	# --- the new legendaries, one rite each
	s = fresh(["bulwark", "duelist", "oracle"])
	bw = s.heroes[0]
	act(s, bw, "bw_the_anvil")
	before = int(s.enemies[0].hp)
	Combat.end_round(s)
	ok(int(s.enemies[0].hp) == before - 3, "The Anvil: half its 6 Block to the front foe at round end (%d)" % (before - int(s.enemies[0].hp)))

	s = fresh(["bulwark", "duelist", "oracle"])
	bw = s.heroes[0]
	act(s, bw, "bw_sanctuary")
	ok(int(bw.st.get("taunt", 0)) >= 1, "Sanctuary: Taunt")
	next_round(s, false)
	ok(int(s.heroes[1].ward) >= 1 and int(s.heroes[2].ward) >= 1, "Sanctuary: the others gain Ward each round")

	s = fresh(["bulwark", "duelist", "oracle"])
	bw = s.heroes[0]
	act(s, bw, "bw_rime_briar")
	next_round(s)
	ok(sum_el(s.enemies, "frost") >= 1, "The Rime Briar: a foe that strikes the Thornguard gains Frost (%d)" % sum_el(s.enemies, "frost"))

	s = fresh(["duelist", "bulwark", "oracle"])
	var du: Dictionary = s.heroes[0]
	act(s, du, "du_blood_for_blood")
	next_round(s)
	ok(sum_st(s.enemies, "bleed") >= 2, "Blood for Blood: a foe that strikes the Duelist bleeds (%d)" % sum_st(s.enemies, "bleed"))

	s = fresh(["duelist", "bulwark", "oracle"])
	du = s.heroes[0]
	act(s, du, "du_st_elmos_fire")
	act(s, du, "du_lunge", s.enemies[0].id)
	ok(int(s.enemies[0].elements.lightning) >= 1, "Saint Elmo's Fire: a physical card lays Lightning")

	s = fresh(["duelist", "bulwark", "oracle"])
	du = s.heroes[0]
	s.enemies[0].hp = 200   # 100 missing
	act(s, du, "du_found_wanting", s.enemies[0].id)
	before = int(s.enemies[0].hp)
	act(s, du, "du_lunge", s.enemies[0].id)
	var plain := fresh(["duelist", "bulwark", "oracle"])
	plain.enemies[0].hp = 200
	act(plain, plain.heroes[0], "du_lunge", plain.enemies[0].id)
	ok(before - int(s.enemies[0].hp) == 200 - int(plain.enemies[0].hp) + 6, "Found Wanting: 6 more on a foe missing 100 HP")

	s = fresh(["bulwark", "elementalist", "oracle"])
	var el: Dictionary = s.heroes[1]
	act(s, el, "el_bottomless_inkwell")
	var f0 := int(el.st.focus)
	next_round(s, false)
	var att: String = Data.ELEMENTS[int(el.get("attuned", 0))]
	ok(int(el.st.focus) >= f0 and sum_el(s.enemies, att) >= 3, "The Bottomless Inkwell: the attuned course on every foe each round")

	s = fresh(["bulwark", "elementalist", "alchemist"])
	el = s.heroes[1]
	act(s, el, "el_grand_conjunction")
	before = hp(s.enemies)
	s.enemies[0].elements.fire = 2
	s.enemies[0].elements.water = 2
	act(s, s.heroes[2], "al_reagent", s.enemies[0].id)   # Conjoin 2
	ok(hp(s.enemies) < before - 6, "The Grand Conjunction: every foe takes 3 on the first Conjunction")

	s = fresh(["bulwark", "elementalist", "oracle"])
	act(s, s.heroes[1], "el_painted_sky")
	next_round(s, false)
	var all_have := true
	for e in s.enemies:
		if Combat.elements_on(e) < 1:
			all_have = false
	ok(all_have, "The Painted Sky: every foe gains a course it lacks")

	s = fresh(["bulwark", "hexweaver", "oracle"])
	act(s, s.heroes[1], "charnel_house", s.enemies[0].id)
	Combat.end_round(s)
	ok(int(s.enemies[0].st.get("doom", 0)) >= 1, "The Charnel House: Toxin becomes Doom at round end")

	s = fresh(["bulwark", "hexweaver", "oracle"])
	act(s, s.heroes[1], "briar_mirror")
	next_round(s)
	ok(sum_st(s.enemies, "hex") >= 3, "The Briar Mirror: a foe that hits another hero gains Hex (%d)" % sum_st(s.enemies, "hex"))

	s = fresh(["bulwark", "oracle", "duelist"])
	var orc: Dictionary = s.heroes[1]
	act(s, orc, "or_hollow_hour")
	s.enemies[0].delayed_round = s.round
	var v0 := int(s.enemies[0].elements.void)
	var v1 := int(s.enemies[1].elements.void)
	Combat.end_round(s)
	ok(int(s.enemies[0].elements.void) >= v0 + 2 and int(s.enemies[1].elements.void) <= v1, "The Hollow Hour: a Delayed foe gains 2 Void at round end, the others none")

	s = fresh(["bulwark", "oracle", "duelist"])
	orc = s.heroes[1]
	s.heroes[0].stress = 20
	act(s, orc, "or_watch_fire")
	next_round(s, false)
	ok(int(s.heroes[0].stress) < 20 and int(orc.get("omen", 0)) >= 1, "The Watch-Fire: stress shed and an Omen each round")

	s = fresh(["bulwark", "oracle", "duelist"])
	act(s, s.heroes[1], "or_measured_thread")
	next_round(s, false)
	ok(int(s.heroes[0].st.get("focus", 0)) >= 1, "The Measured Thread: the others gain Focus each round")

	s = fresh(["vessel", "bulwark", "duelist"])
	var ve: Dictionary = s.heroes[0]
	s.heroes[1].elements.fire = 3
	s.heroes[1].hp = int(s.heroes[1].max_hp) - 10
	act(s, ve, "ve_common_table")
	var h1 := int(s.heroes[1].hp)
	Combat.end_round(s)
	ok(int(s.heroes[1].elements.fire) == 0 and int(s.heroes[1].hp) > h1, "The Common Table: takes the company's courses, heals them at round end")

	s = fresh(["bulwark", "vessel", "duelist"])
	ve = s.heroes[1]
	act(s, ve, "ve_unbroken_circle")
	var whole := true
	for e in Data.ELEMENTS:
		if int(ve.held[e]) < 1:
			whole = false
	ok(whole, "The Unbroken Circle: the Vessel holds every course")
	before = int(s.enemies[0].hp)
	act(s, ve, "ve_last_word", s.enemies[0].id)
	ok(int(s.enemies[0].hp) < before, "The Last Word: deals per stack given")

	s = fresh(["bulwark", "alchemist", "duelist"])
	s.enemies[0].elements.toxin = 3
	act(s, s.heroes[1], "al_plague_pyre", s.enemies[0].id)
	s.events = []
	Combat.end_round(s)
	ok(s.events.any(func(ev): return ev.get("t", "") in ["element", "reaction"]), "The Plague Pyre: Volatile Fire on a foe with 3 or more Toxin at round end")
	s = fresh(["bulwark", "alchemist", "duelist"])
	act(s, s.heroes[1], "al_chymical_wedding")
	ok(sum_el(s.enemies, "fire") >= 6 and sum_el(s.enemies, "water") >= 6, "The Chymical Wedding: Fire and Water on every foe")
	s = fresh(["alchemist", "bulwark", "duelist"])
	s.heroes[1].hp = 20
	act(s, s.heroes[0], "al_leech_book")
	var hb := int(s.heroes[1].hp)
	Combat.end_round(s)
	ok(int(s.heroes[1].hp) > hb, "The Leech-Book: the most wounded hero heals at round end")

	# --- bridge cards
	s = fresh(["bulwark", "duelist", "oracle"])
	bw = s.heroes[0]
	s.enemies[0].elements.frost = 1
	s.enemies[1].elements.frost = 1
	act(s, bw, "bw_hoarfrost_barbs")
	ok(int(bw.st.thorns) == 4, "Hoarfrost Barbs: 2 Thorns and 1 per frosted foe (%d)" % int(bw.st.thorns))
	bw.st.thorns = 5
	s.enemies[0].elements.frost = 3
	before = int(s.enemies[0].hp)
	act(s, bw, "bw_icebound_retort", s.enemies[0].id)
	ok(before - int(s.enemies[0].hp) >= 8, "Icebound Retort: Thorns plus Frost (%d)" % (before - int(s.enemies[0].hp)))
	s = fresh(["bulwark", "hexweaver", "oracle"])
	hx = s.heroes[1]
	hx.elements.toxin = 1
	hx.elements.void = 1
	act(s, hx, "mourning_pin", s.enemies[0].id)
	ok(int(s.enemies[0].st.doom) == 4, "Mourning Pin: 2 Doom plus 1 per ailment (%d)" % int(s.enemies[0].st.doom))
	act(s, hx, "knell_glass", s.enemies[1].id)
	ok(int(s.enemies[1].st.doom) == int(s.enemies[1].st.hex), "Knell Glass: Doom equal to Hex on a foe that means to attack")

	print("audit cards: %s" % ("all passed" if fails == 0 else "%d failed" % fails))
	quit(1 if fails > 0 else 0)
