extends SceneTree
# "Pay N HP:" cards (Cole, 2026-12-11): the price is paid first and in full. A hero's own cards never take him below
# 1 HP, so a price he cannot pay in full is not paid at all: the card fizzles, and the Ordo preview says so beforehand.
# Also checks the four pay cards in data/cards.json and the ten older Exhaust cards raised the same day.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func fresh() -> Dictionary:
	var s := Combat.new_state(["bulwark", "duelist", "elementalist"], ["t_dummy", "t_dummy", "t_dummy"], 11)
	Combat.start_round(s)
	for h in s.heroes:
		h.hand = []
		h.exhaust = []
		h.discard = []
	return s

func act(s: Dictionary, hero: int, id: String, target: int) -> Dictionary:
	var h: Dictionary = s.heroes[hero]
	h.hand.append(id)
	return {"hero": h.id, "card": id, "source": "hand", "hand_index": h.hand.size() - 1, "target": target, "x": 0, "cost": 0}

func _init() -> void:
	Data.ENEMIES["t_dummy"] = {"name": "Dummy", "hp": 200, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"hit": {"name": "Hit", "kind": "attack", "target": "front", "fx": [{"t": "dmg", "n": 3}], "text": ""}},
		"ai": [{"use": "hit"}]}

	# --- paid in full: Tempering takes 2 HP and gives its Armor and Block
	var s := fresh()
	var b: Dictionary = s.heroes[0]
	var hp0: int = int(b.hp)
	var armor0: int = int(b.get("armor", 0))
	var block0: int = int(b.block)
	var a := act(s, 0, "bw_blood_for_iron", b.id)
	ok(Combat.check_action(s, a) == "", "Tempering can be played at full HP")
	Combat.commit_cards(s, [a])
	Combat.resolve_player_action(s, a)
	ok(hp0 - int(b.hp) == 2, "Tempering takes 2 HP (took %d)" % (hp0 - int(b.hp)))
	ok(int(b.get("armor", 0)) - armor0 == 1, "and gives 1 Armor (%d)" % (int(b.get("armor", 0)) - armor0))
	ok(int(b.block) - block0 == 6, "and 6 Block (%d)" % (int(b.block) - block0))

	# --- the price cannot be paid in full: nothing is paid and nothing happens, and the preview says why
	s = fresh()
	b = s.heroes[0]
	b.hp = 2   # 1 HP of room: 2 cannot be paid
	block0 = int(b.block)
	a = act(s, 0, "bw_blood_for_iron", b.id)
	ok(Combat.check_action(s, a) == "cannot pay 2 HP", "at 2 HP, Tempering cannot pay 2 (%s)" % Combat.check_action(s, a))
	var pv := Combat.simulate(s, [a], false)
	ok(pv.reasons.size() == 1 and String(pv.reasons[0]) == "cannot pay 2 HP", "the Ordo preview shows the fizzle and its reason (%s)" % str(pv.reasons))
	Combat.commit_cards(s, [a])
	Combat.resolve_player_action(s, a)
	ok(int(b.hp) == 2 and int(b.block) == block0, "nothing is paid and nothing is gained (hp %d, block %d)" % [int(b.hp), int(b.block) - block0])
	b.hp = 3
	ok(Combat.check_action(s, act(s, 0, "bw_blood_for_iron", b.id)) == "", "at 3 HP it can pay 2 and stay at 1")

	# --- Iron Rose: 1 HP, Thorns doubled, then 1 more
	s = fresh()
	b = s.heroes[0]
	b.st.thorns = 4
	hp0 = int(b.hp)
	a = act(s, 0, "bw_rose_of_iron", b.id)
	Combat.commit_cards(s, [a])
	Combat.resolve_player_action(s, a)
	ok(hp0 - int(b.hp) == 1 and int(b.st.thorns) == 9, "Iron Rose: 1 HP, 4 Thorns become 9 (hp -%d, thorns %d)" % [hp0 - int(b.hp), int(b.st.thorns)])

	# --- Lifeblood: 4 HP, the other hero heals 6 and gains 1 Thrift
	s = fresh()
	b = s.heroes[0]
	var d: Dictionary = s.heroes[1]
	d.hp = int(d.hp) - 10
	var dhp: int = int(d.hp)
	hp0 = int(b.hp)
	a = act(s, 0, "bw_bleed_for_them", d.id)
	Combat.commit_cards(s, [a])
	Combat.resolve_player_action(s, a)
	ok(hp0 - int(b.hp) == 4 and int(d.hp) - dhp == 6 and int(d.st.get("thrift", 0)) == 1,
		"Lifeblood: 4 HP paid, 6 healed, 1 Thrift (paid %d, healed %d, thrift %d)" % [hp0 - int(b.hp), int(d.hp) - dhp, int(d.st.get("thrift", 0))])

	# --- the data: four pay cards, each with its upgrade, none reading the HP lost
	var pays := []
	for id in Data.CARDS:
		if int(Data.CARDS[id].get("pay", 0)) > 0 and String(Data.CARDS[id].get("cls", "")) != "test" and not String(id).ends_with("+"):
			pays.append(String(Data.CARDS[id].name))
	pays.sort()
	ok(pays == ["Iron Rose", "Lifeblood", "Tempering", "Tithe of Blood"], "the four pay cards (%s)" % str(pays))
	ok(int(Combat.card("bw_blood_for_iron+").get("pay", 0)) == 2 and String(Combat.card("bw_blood_for_iron+").text).begins_with("Pay 2 HP: "), "an upgraded pay card still pays")

	# --- the ten older Exhaust cards raised to the new strength
	var want := {"bw_ring_the_helm": "Deal 12.", "du_haemorrhage": "Apply 3 Bleed", "el_stored_breath": "Gain 3 Focus", "el_full_ring": "Deal 7.",
		"el_pressure": "Gain 5 Block", "take_their_wounds": "Gain 3 Block.", "or_borrowed_time": "Gain 5 stress", "ve_six_breaths": "Gain 4 Block",
		"w_foundry_quench": "Gain 6 Block", "bw_blood_for_iron": "6 Block"}
	for id in want:
		ok(String(Data.CARDS[id].text).contains(want[id]), "%s reads '%s'" % [Data.CARDS[id].name, want[id]])
	s = fresh()
	var e: Dictionary = s.enemies[0]
	var ehp: int = int(e.hp)
	a = act(s, 0, "bw_ring_the_helm", e.id)
	Combat.commit_cards(s, [a])
	Combat.resolve_player_action(s, a)
	ok(ehp - int(e.hp) == 12, "Ring the Helm deals 12 (%d)" % (ehp - int(e.hp)))

	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
