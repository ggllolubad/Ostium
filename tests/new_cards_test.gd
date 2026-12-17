extends SceneTree
# The path-rework cards (Cole, 2026-12-09): Misericorde, Bloodied Oath, Corked Bottle, Spill the Well, Opened Seam and
# Telltale do what their text says, and the reworked starting decks hold them.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func fresh(cls: Array) -> Dictionary:
	var s := Combat.new_state(cls, ["t_dummy", "t_dummy", "t_dummy"], 5)
	Combat.start_round(s)
	return s

func act(s: Dictionary, h: Dictionary, id: String, target := -1) -> void:
	h.hand.append(id)
	var a := {"hero": h.id, "card": id, "source": "hand", "hand_index": h.hand.size() - 1, "target": target, "x": 0, "cost": 1}
	Combat.commit_cards(s, [a])
	Combat.resolve_player_action(s, a)

func _init() -> void:
	Data.ENEMIES["t_dummy"] = {"name": "Dummy", "hp": 200, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"wait": {"name": "Wait", "kind": "buff", "target": "self", "fx": [], "text": ""}}, "ai": [{"use": "wait"}]}

	# --- Misericorde: 3, and Execute 5 only on a Marked foe
	var s := fresh(["duelist", "bulwark", "alchemist"])
	var du: Dictionary = s.heroes[0]
	var e0: Dictionary = s.enemies[0]
	var e1: Dictionary = s.enemies[1]
	var e2: Dictionary = s.enemies[2]
	e0.hp = 7
	e1.hp = 7
	e1.st.mark = 1
	act(s, du, "du_misericorde", e0.id)
	ok(not e0.dead and int(e0.hp) == 4, "Misericorde deals 3 to an unmarked foe and does not execute (%d)" % int(e0.hp))
	act(s, du, "du_misericorde", e1.id)
	ok(e1.dead, "Misericorde executes a Marked foe left at 4")

	# --- Bloodied Oath: 2 HP, 1 Thrift (2 upgraded)
	var bw: Dictionary = s.heroes[1]
	var hp0 := int(bw.hp)
	act(s, bw, "bw_bloodied_oath")
	ok(int(bw.hp) == hp0 - 2 and int(bw.st.thrift) == 1, "Bloodied Oath costs 2 HP and gives 1 Thrift")
	ok(Data.CARDS.bw_bloodied_oath.kw.has("Retain"), "Bloodied Oath is Retained")

	# --- Corked Bottle: Fire only when Dosed
	var al: Dictionary = s.heroes[2]
	act(s, al, "al_corked_bottle", e2.id)
	ok(int(e2.elements.fire) == 0, "Corked Bottle lays no Fire without a flask this round")
	s.flasks_used = 1
	act(s, al, "al_corked_bottle", e2.id)
	ok(int(e2.elements.fire) == 2, "Corked Bottle lays 2 Fire when Dosed (%d)" % int(e2.elements.fire))

	# --- Spill the Well: 2 per stack of the attuned course, up to 12; half of it is removed
	s = fresh(["bulwark", "elementalist", "oracle"])
	var el: Dictionary = s.heroes[1]
	var course: String = Data.ELEMENTS[el.get("attuned", 0)]
	var t: Dictionary = s.enemies[0]
	t.elements[course] = 5
	var before := int(t.hp)
	act(s, el, "el_spill_the_well", t.id)
	ok(before - int(t.hp) == 10, "Spill the Well deals 2 per stack (%d)" % (before - int(t.hp)))
	ok(int(t.elements[course]) == 3, "Spill the Well removes half, rounded down (%d left)" % int(t.elements[course]))
	t.elements[course] = 9
	before = int(t.hp)
	act(s, el, "el_spill_the_well", t.id)
	ok(before - int(t.hp) == 12, "Spill the Well stops at 12 (%d)" % (before - int(t.hp)))

	# --- Opened Seam: 3 Bleed, 4 more on a Marked foe (2 and 3 before it gained Exhaust, 2026-12-11)
	s = fresh(["duelist", "bulwark", "oracle"])
	du = s.heroes[0]
	act(s, du, "du_opened_seam", s.enemies[0].id)
	ok(int(s.enemies[0].st.bleed) == 3, "Opened Seam applies 3 Bleed")
	s.enemies[1].st.mark = 1
	act(s, du, "du_opened_seam", s.enemies[1].id)
	ok(int(s.enemies[1].st.bleed) == 7, "Opened Seam applies 7 Bleed to a Marked foe (%d)" % int(s.enemies[1].st.bleed))

	# --- Telltale: Marks, and every hero hit on the foe this round bleeds it; gone at round end
	var tt: Dictionary = s.enemies[1]   # rank 2: the Duelist's blades reach ranks 1 and 2 (2026-12-17)
	act(s, du, "du_telltale", tt.id)
	ok(int(tt.st.mark) >= 1 and int(tt.st.telltale) == 1, "Telltale Marks the foe and lays Telltale")
	var b0 := int(tt.st.bleed)
	act(s, du, "du_sighting_cut", tt.id)
	act(s, du, "du_sighting_cut", tt.id)
	ok(int(tt.st.bleed) == b0 + 2, "each hit on a Telltale foe applies 1 Bleed (%d)" % (int(tt.st.bleed) - b0))
	Combat.end_round(s)
	ok(int(tt.st.telltale) == 0, "Telltale ends with the round")

	# --- the reworked starting decks hold the new cards
	var want := {"duelist:executioner": "du_misericorde", "bulwark:last_bastion": "bw_bloodied_oath",
		"alchemist:apothecary": "al_corked_bottle", "elementalist:accumulator": "el_spill_the_well",
		"duelist:bloodletter": "du_deep_cut", "hexweaver:pactbound": "take_the_rot", "vessel:whole": "ve_mouthful"}
	for k in want:
		ok(StarterDecks.deck(k).get("cards", []).has(want[k]), "%s holds %s" % [k, want[k]])

	print("new cards test: %d failed" % fails)
	quit(1 if fails else 0)
