extends SceneTree
# The Offer choosing on the fight screen (exhaust update, 2026-12-11), through the real scene with a stand-in card:
# clicking an Offer card and its target asks for its price; a card from the same hero's hand pays it (that card leaves
# the hand, the Ordo says what was given up, the vigour is untouched); taking the Offer card out returns the card;
# clicking the Offer card again, or the button, pays its vigour instead; with no vigour it can still be Offered.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func wait(n := 3) -> void:
	for i in n:
		await process_frame

func _initialize() -> void:
	root.size = Vector2i(1600, 1000)
	SaveIO.dir = "user://test_saves_offer_ui"
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await wait(3)
	Tutor.quiet = true
	var base: Dictionary = Data.CARDS["bw_k_bar_the_door"].duplicate(true)
	base.merge({"name": "Stand-in Offer", "cost": 2, "rarity": "U", "target": "self", "kw": ["Offer"], "offer": 1,
		"text": "Offer 1. Gain 11 Block.", "fx": [{"t": "block", "n": 11}]}, true)
	base.erase("up")
	Data.CARDS["t_offer_ui"] = base
	m.party = ["bulwark", "duelist", "oracle"]
	m._start_encounter(3)
	m.hub.visible = false
	var bul := {}
	for h in m.s.heroes:
		if h.key == "bulwark":
			bul = h
			h.hand = ["t_offer_ui", "bw_spiteful_guard", "bw_winter_vigil", "bw_shield_rim"]
	m.refresh_all()
	await wait()
	var e0: int = int(m.energy_left())

	# --- click the card: its price is asked for
	m.on_card_clicked(bul.id, 0)
	await wait()
	ok(not m.offering.is_empty() and m.plan.is_empty(), "an Offer card waits for its price before it joins the Ordo")
	ok(String(m.hint_l.text).begins_with("Offer: give up 1"), "the hint says what to do (%s)" % String(m.hint_l.text).substr(0, 60))
	var pay: Button = null
	for c in m.hand_layer.get_children():
		if c is Button and c.has_meta("offer_pay"):
			pay = c
	ok(pay != null and not pay.disabled and pay.text == "Pay 2 vigour", "the button that pays its vigour is beside the hand")

	# --- another hero's card cannot be given
	var other: Dictionary = m.s.heroes[1] if m.s.heroes[1].id != bul.id else m.s.heroes[0]
	m.on_card_clicked(other.id, 0)
	ok(not m.offering.is_empty() and m.plan.is_empty(), "another hero's card cannot be given up")

	# --- give a card
	m.on_card_clicked(bul.id, 2)
	await wait()
	ok(m.offering.is_empty() and m.plan.size() == 1, "giving a card puts the Offer card in the Ordo")
	var a: Dictionary = m.plan[0]
	ok(a.offer == ["bw_winter_vigil"] and a.offer_idx == [2] and int(a.cost) == 0, "the action carries the card given and costs no vigour (%s, %d)" % [str(a.get("offer")), int(a.cost)])
	ok(int(m.energy_left()) == e0, "the vigour is untouched")
	ok(int(m._hand_n.get(bul.id, -1)) == 2, "both cards have left the hand (%d shown)" % int(m._hand_n.get(bul.id, -1)))
	ok(m.preview.reasons == [""], "the preview plays it (%s)" % str(m.preview.reasons))
	ok(int(m.preview.state.planned_out[bul.id].exhaust) == 1, "the exhausted pile will grow by 1")
	ok(String(m.timeline_plan.get_child(0).tooltip_text).begins_with("Gives up Winter Vigil"), "the chip says what is given up")

	# --- moving it re-prices the Ordo but an Offered card stays paid for in cards
	m._recost()
	ok(int(m.plan[0].cost) == 0, "re-pricing the Ordo leaves it paid for in cards")

	# --- take it back
	m.remove_slot(0)
	await wait()
	ok(m.plan.is_empty() and int(m._hand_n.get(bul.id, -1)) == 4, "taking the Offer card out of the Ordo returns the card given")

	# --- pay vigour instead: the card again, and the button
	m.on_card_clicked(bul.id, 0)
	m.on_card_clicked(bul.id, 0)
	await wait()
	ok(m.plan.size() == 1 and int(m.plan[0].cost) == 2 and m.plan[0].get("offer", []).is_empty() and int(m.energy_left()) == e0 - 2, "clicking the card again pays its vigour")
	m.remove_slot(0)
	m.on_card_clicked(bul.id, 0)
	await wait()
	for c in m.hand_layer.get_children():
		if c is Button and c.has_meta("offer_pay"):
			c.pressed.emit()
	await wait()
	ok(m.plan.size() == 1 and int(m.plan[0].cost) == 2, "so does the button")
	m.remove_slot(0)

	# --- Esc or right-click leaves the choice
	m.on_card_clicked(bul.id, 0)
	m.cancel_targeting()
	ok(m.offering.is_empty() and m.plan.is_empty(), "cancelling leaves the choice with nothing played")

	# --- with no vigour it can still be Offered, and cannot be paid for
	m.s.energy = 0
	m.refresh_all()
	m.on_card_clicked(bul.id, 0)
	await wait()
	ok(not m.offering.is_empty(), "with no vigour the Offer card can still be picked")
	m.on_card_clicked(bul.id, 0)
	ok(m.plan.is_empty() and not m.offering.is_empty(), "it cannot be paid for")
	m.on_card_clicked(bul.id, 1)
	await wait()
	ok(m.plan.size() == 1 and m.plan[0].offer == ["bw_spiteful_guard"], "and a card pays for it")

	# --- play the Ordo: the card given is exhausted unplayed
	m.s.energy = 6
	var ex0: int = bul.exhaust.size()
	Combat.commit_cards(m.s, m.plan)
	ok(bul.exhaust.size() == ex0 + 1 and bul.exhaust.has("bw_spiteful_guard") and bul.discard.has("t_offer_ui"), "committed: the card given is in the exhausted pile, the Offer card in the discards")

	# --- at the floor of 6 the choice is not offered: the card is paid for
	var m2 = load("res://scenes/main.tscn").instantiate()
	m.queue_free()
	root.add_child(m2)
	await wait(3)
	m2.party = ["bulwark", "duelist", "oracle"]
	m2._start_encounter(3)
	m2.hub.visible = false
	for h in m2.s.heroes:
		if h.key == "bulwark":
			bul = h
			h.hand = ["t_offer_ui", "bw_spiteful_guard", "bw_winter_vigil", "bw_shield_rim"]
			h.draw = ["bw_shield_rim", "bw_shield_rim"]
			h.discard = []
	m2.refresh_all()
	m2.on_card_clicked(bul.id, 0)
	await wait()
	ok(m2.offering.is_empty() and m2.plan.size() == 1 and int(m2.plan[0].cost) == 2, "with 6 cards in the deck the card is simply paid for")

	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
