extends SceneTree
# Paths that claim the deck (Cole, 2026-12-09): every rider does something when its card is played, the claim upgrades
# the path's cards, matching runs the passive a tier ahead, and a set of masteries and hybrids do what they say.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func fresh(cls: Array) -> Dictionary:
	var s := Combat.new_state(cls, ["t_brute", "t_brute", "t_brute"], 7)
	Combat.start_round(s)
	return s

func walk(h: Dictionary, path: String, mastery := "", hybrid := "") -> void:
	h.path = path
	h.level = 10 if mastery != "" else 4
	h.rider_paths = [path]
	h.mastery = mastery
	h.hybrid = hybrid
	if hybrid != "":
		h.rider_paths.append(hybrid.get_slice(">", 0))

func act(s: Dictionary, h: Dictionary, id: String, target := -1) -> void:
	h.hand.append(id)
	var a := {"hero": h.id, "card": id, "source": "hand", "hand_index": h.hand.size() - 1, "target": target, "x": 0, "cost": 1}
	Combat.commit_cards(s, [a])
	Combat.resolve_player_action(s, a)

func snap(s: Dictionary) -> String:
	var keep := []
	for u in s.heroes + s.enemies:
		keep.append([u.hp, u.block, u.ward, u.st, u.elements, u.get("held", {}), u.get("omen", 0)])
	return JSON.stringify([keep, s.prime])

## A state in which every rider's condition holds.
func primed(cls: String) -> Dictionary:
	var order := ["bulwark", cls, "oracle"] if cls != "bulwark" else ["duelist", cls, "oracle"]
	if cls == "oracle":
		order = ["bulwark", "oracle", "duelist"]
	var s := fresh(order)
	var h: Dictionary = s.heroes[1]
	for e in s.enemies:
		e.st.mark = 1
		e.st.hex = 4
		e.elements.frost = 2
		e.elements.water = 1
		e.delayed_round = s.round
	h.scars = 10
	h.played = 1
	h.lost_round = 1
	h.elements.toxin = 1
	s.flasks_used = 1
	s.reactions_round = 1
	if h.has("held"):
		for el in ["fire", "frost", "water", "toxin"]:
			h.held[el] = 2
	if cls in ["pursuivant", "billman"]:
		# the new callings' riders (2026-12-17): a Spanned bow, a warded and guarded foe that has been moved
		h.st.spanned = 1
		for e in s.enemies:
			e.ward = 4
			e.block = 20
			e.moved = true
	return s

func _init() -> void:
	Data.ENEMIES["t_brute"] = {"name": "Brute", "hp": 300, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"hit": {"name": "Hit", "kind": "attack", "target": "front", "fx": [{"t": "dmg", "n": 3}], "text": ""}}, "ai": [{"use": "hit"}]}
	ok(Paths.D.paths.size() == 27 and Paths.D.hybrids.size() == 54, "27 paths and 54 hybrids in data/paths.json")

	# --- every rider changes the fight when its card is played
	var cards := {}
	for cid in Data.CARDS:
		var c: Dictionary = Data.CARDS[cid]
		if cid.ends_with("+") or not c.get("rarity", "") in ["S", "C"] or not c.get("target", "") in ["enemy", "self"]:
			continue
		for p in Paths.card_paths(cid):
			if not cards.has(p) and String(Paths.path(p).cls) == String(c.cls):
				cards[p] = cid
	for p in Paths.D.paths:
		var cls := String(Paths.path(p).cls)
		var cid := String(cards.get(p, ""))
		if cid == "":
			ok(false, "%s has a common card to carry its rider" % p)
			continue
		var tgt_enemy: bool = Data.CARDS[cid].target == "enemy"
		var ti := 0   # the first foe in the card's reach (a card for the back ranks aims past rank 1)
		var hit: Array = Data.CARDS[cid].get("hit", [1, 2, 3, 4])
		while ti < 2 and not hit.has(ti + 1):
			ti += 1
		Combat.RULES.path_riders = false
		var s0 := primed(cls)
		var h0: Dictionary = s0.heroes[1]
		walk(h0, p)
		act(s0, h0, cid, s0.enemies[ti].id if tgt_enemy else -1)
		Combat.RULES.path_riders = true
		var s1 := primed(cls)
		var h1: Dictionary = s1.heroes[1]
		walk(h1, p)
		act(s1, h1, cid, s1.enemies[ti].id if tgt_enemy else -1)
		ok(snap(s0) != snap(s1), "the %s rider does something on %s" % [p, Data.CARDS[cid].name])
	Combat.RULES.path_riders = true

	# --- a card of another path carries no rider; a hybrid's deck path cards take the walked path's rider
	var hs := {"subclass": "executioner", "level": 4, "key": "duelist", "run_deck_path": "bladedancer"}
	ok(Paths.relation(hs) == "hybrid" and Paths.hybrid_key(hs) == "bladedancer>executioner", "a Bladedancer deck walking Executioner is a hybrid")
	var row := Paths.setup_row(hs)
	ok(row.rider_paths.has("bladedancer") and row.hybrid == "bladedancer>executioner" and row.mastery == "", "the hybrid's deck path cards carry the rider")
	hs.run_deck_path = ""
	hs.level = 10
	ok(Paths.setup_row(hs).mastery == "executioner", "the standard deck matches any path and reaches its mastery")
	hs.level = 4
	ok(Paths.passive_level(hs) == 7, "a matching hero runs the passive a tier ahead")

	# --- the claim
	var rh := {"subclass": "bloodletter", "deck": ["du_lancet", "du_lancet", "du_parry", "du_letting_cut"]}
	ok(Paths.claim(rh) == 3 and rh.deck[0] == "du_lancet+" and rh.deck[2] == "du_parry", "the claim upgrades the path's cards and only them")

	# --- masteries
	var s := fresh(["duelist", "bulwark", "oracle"])
	var du: Dictionary = s.heroes[0]
	walk(du, "bladedancer", "bladedancer")
	Combat._add_status(s, du, du, "momentum", 18, true)
	ok(int(du.st.momentum) == 18, "Unbroken Measure: Momentum builds past 12 (%d)" % int(du.st.momentum))
	du.st.momentum = 6
	act(s, du, "du_close_the_measure", s.enemies[0].id)
	ok(int(du.st.momentum) == 3, "Unbroken Measure: a Finisher takes only half (%d left)" % int(du.st.momentum))

	s = fresh(["duelist", "bulwark", "oracle"])
	du = s.heroes[0]
	walk(du, "executioner", "executioner")
	var e: Dictionary = s.enemies[1]
	e.st.mark = 1
	e.hp = 40
	act(s, du, "du_sighting_cut", s.enemies[0].id)
	ok(e.dead, "The Headsman's Due: a Marked foe at 15% or less dies after a hero's action")

	s = fresh(["duelist", "bulwark", "oracle"])
	walk(s.heroes[0], "bloodletter", "bloodletter")
	s.enemies[0].st.bleed = 4
	Combat.end_round(s)
	ok(int(s.enemies[0].st.bleed) == 4, "Open Veins: Bleed on foes does not fall (%d)" % int(s.enemies[0].st.bleed))

	s = fresh(["bulwark", "duelist", "oracle"])
	var bw: Dictionary = s.heroes[0]
	walk(bw, "thornguard", "thornguard")
	bw.st.thorns = 6
	Combat.end_round(s)
	ok(int(bw.st.thorns) == 6, "Iron Maiden: Thorns do not halve")

	s = fresh(["oracle", "bulwark", "duelist"])
	walk(s.heroes[0], "fatebinder", "fatebinder")
	s.prime = 4
	Combat.end_round(s)
	Combat.start_round(s)
	ok(int(s.prime) == 4, "Woven Fate: unspent Prime carries into the next round (%d)" % int(s.prime))

	s = fresh(["bulwark", "hexweaver", "oracle"])
	walk(s.heroes[1], "doomsayer", "doomsayer")
	s.enemies[0].st.hex = 7
	Combat.end_round(s)
	ok(int(s.enemies[0].st.doom) == 2, "The Ripening: 1 Doom per 3 Hex (%d)" % int(s.enemies[0].st.doom))

	s = fresh(["hexweaver", "bulwark", "oracle"])
	var hx: Dictionary = s.heroes[0]
	walk(hx, "mirrorhex", "mirrorhex")
	var before := int(s.enemies[1].hp)
	Combat.resolve_enemy_action(s, s.enemies[0].id)
	ok(int(s.enemies[1].hp) < before and int(hx.hp) == int(hx.max_hp), "The Silvered Room: the first blow at the Mirrorhex strikes the foe beside its attacker")

	s = fresh(["hexweaver", "bulwark", "oracle"])
	hx = s.heroes[0]
	walk(hx, "pactbound", "pactbound")
	hx.st.bleed = 3
	var hp0 := int(hx.hp)
	Combat.end_round(s)
	ok(int(hx.hp) == hp0, "Blood Compact: ailments no longer hurt the Pactbound")

	s = fresh(["bulwark", "vessel", "oracle"])
	var ve: Dictionary = s.heroes[1]
	walk(ve, "mouth", "mouth")
	Combat._hold(s, ve, "fire", 12)
	ok(int(ve.held.fire) == 9, "Bottomless: the Mouth holds 9 (%d)" % int(ve.held.fire))

	# --- hybrids
	s = fresh(["duelist", "bulwark", "oracle"])
	du = s.heroes[0]
	walk(du, "executioner", "", "bladedancer>executioner")
	du.st.momentum = 3
	act(s, du, "du_close_the_measure", s.enemies[0].id)
	ok(int(s.enemies[0].st.mark) >= 1, "Bladedancer deck into Executioner: a Finisher spending Momentum Marks")

	s = fresh(["bulwark", "duelist", "oracle"])
	bw = s.heroes[0]
	walk(bw, "thornguard", "", "ironwarden>thornguard")
	bw.st.thorns = 2
	s.enemies[0].elements.frost = 4
	before = int(s.enemies[0].hp)
	Combat.resolve_enemy_action(s, s.enemies[0].id)
	ok(before - int(s.enemies[0].hp) == 4, "Ironwarden deck into Thornguard: +1 Thorns damage per 2 Frost (%d)" % (before - int(s.enemies[0].hp)))

	s = fresh(["bulwark", "hexweaver", "oracle"])
	hx = s.heroes[1]
	walk(hx, "doomsayer", "", "pactbound>doomsayer")
	act(s, hx, "martyrs_pin", s.enemies[1].id)
	ok(int(s.enemies[0].st.doom) == 2, "Pactbound deck into Doomsayer: HP paid to your cards is Doom on the front foe (%d)" % int(s.enemies[0].st.doom))

	s = fresh(["bulwark", "oracle", "duelist"])
	var orc: Dictionary = s.heroes[1]
	walk(orc, "augur", "", "chronomancer>augur")
	s.vigour_left = 3
	act(s, orc, "or_hourglass")
	ok(int(orc.get("omen", 0)) == 3, "Chronomancer deck into Augur: 1 Omen per vigour banked, and the Augur rider on a Chronomancer card (%d)" % int(orc.get("omen", 0)))

	s = fresh(["bulwark", "vessel", "oracle"])
	ve = s.heroes[1]
	walk(ve, "whole", "", "mouth>whole")
	ve.held.fire = 2
	act(s, ve, "ve_give_back", s.enemies[0].id)
	ok(int(ve.held.fire) == 1, "Mouth deck into Whole: giving the last stack leaves 1 held")

	s = fresh(["bulwark", "elementalist", "oracle"])
	var el: Dictionary = s.heroes[1]
	walk(el, "accumulator", "", "catalyst>accumulator")
	var course: String = Data.ELEMENTS[int(el.attuned)]
	act(s, el, "el_spark", s.enemies[0].id)
	# Spark lays 2 Volatile since it became a Kept card (2026-12-11; it laid 1, and this read 3)
	ok(int(s.enemies[0].elements[course]) == 5, "Catalyst deck into Accumulator: Spark's 2 Volatile stacks, meeting nothing, land as 4, plus 1 from the Accumulator rider on a Catalyst card (%d)" % int(s.enemies[0].elements[course]))

	# --- Catalyst from level 4: cards that lay a Volatile stack are kept in hand
	s = fresh(["bulwark", "elementalist", "oracle"])
	el = s.heroes[1]
	walk(el, "catalyst")
	el.hand = ["el_spark", "el_ward_sigil"]
	Combat.end_round(s)
	ok(el.hand.has("el_spark") and not el.hand.has("el_ward_sigil"), "the Catalyst keeps its Volatile cards in hand")

	print("paths test: %d failed" % fails)
	quit(1 if fails else 0)
