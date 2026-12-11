extends SceneTree
# Prime (Cole, 2026-12-11): the whole of it adds to every part of the next card, on every hit and every target;
# "Prime spent this round" counts points, once per action; a card about to take Prime shows its raised numbers.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func card(id: String, d: Dictionary) -> void:
	var base := {"name": id, "cost": 1, "rarity": "C", "target": "self", "fx": [], "text": id, "cls": "test", "use": [1, 2, 3, 4],
		"hit": [1, 2, 3, 4], "cat": "physical"}
	base.merge(d, true)
	Data.CARDS[id] = base

func fresh() -> Dictionary:
	var s := Combat.new_state(["bulwark", "duelist", "elementalist"], ["t_dummy", "t_dummy", "t_dummy"], 11)
	Combat.start_round(s)
	return s

func play(s: Dictionary, h: Dictionary, id: String, target := -1) -> String:
	h.hand.append(id)
	return Combat.resolve_player_action(s, {"hero": h.id, "card": id, "source": "hand", "hand_index": h.hand.size() - 1, "target": target, "x": 0, "cost": 0})

func primed_words(text: String, p: int) -> String:
	return UiStyle.primed_text(text, p).replace(UiStyle.PRIME_OPEN, "<").replace(UiStyle.PRIME_CLOSE, ">")

func _init() -> void:
	Data.ENEMIES["t_dummy"] = {"name": "Dummy", "hp": 200, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"hit": {"name": "Hit", "kind": "attack", "target": "front", "fx": [{"t": "dmg", "n": 3}], "text": ""}},
		"ai": [{"use": "hit"}]}
	card("t_prime", {"fx": [{"t": "prime", "n": 3}]})
	card("t_hit", {"target": "enemy", "fx": [{"t": "dmg", "n": 4}]})
	card("t_three", {"target": "enemy", "fx": [{"t": "dmg", "n": 2, "times": 3}]})
	card("t_all", {"target": "all_enemies", "fx": [{"t": "dmg", "n": 2}]})
	card("t_parts", {"target": "enemy", "fx": [{"t": "dmg", "n": 4}, {"t": "apply", "e": "fire", "n": 2, "attr": "stable"},
		{"t": "block", "n": 3, "to": "self"}, {"t": "status", "s": "hex", "n": 1}]})
	card("t_more", {"target": "enemy", "fx": [{"t": "apply", "e": "toxin", "n": 3, "attr": "stable"}, {"t": "apply", "e": "toxin", "n": 2, "attr": "stable"}]})
	card("t_exec", {"target": "enemy", "fx": [{"t": "dmg", "n": 1}, {"t": "execute", "n": 5}]})
	card("t_count", {"target": "enemy", "fx": [{"t": "dmg", "n": 0, "per": "prime_count", "k": 1}]})
	card("t_acts", {"target": "enemy", "fx": [{"t": "dmg", "n": 0, "per": "primed_actions", "k": 1}]})
	card("t_hex", {"target": "enemy", "fx": [{"t": "status", "s": "hex", "n": 2}]})
	card("t_burn_friend", {"target": "ally", "fx": [{"t": "heal", "n": 2}, {"t": "apply", "e": "fire", "n": 1, "attr": "stable"}]})

	# --- every hit
	var s := fresh()
	var h: Dictionary = s.heroes[1]
	var e: Dictionary = s.enemies[0]
	play(s, h, "t_prime")
	var hp0: int = e.hp
	play(s, h, "t_three", e.id)
	ok(hp0 - e.hp == 3 * (2 + 3), "Prime 3 adds to each of three hits (lost %d, want 15)" % (hp0 - e.hp))
	ok(int(s.prime) == 0, "the Prime is spent by the card that used it")

	# --- every target
	s = fresh()
	h = s.heroes[1]
	play(s, h, "t_prime")
	var before := []
	for en in s.enemies:
		before.append(int(en.hp))
	play(s, h, "t_all")
	var all_ok := true
	for i in s.enemies.size():
		if before[i] - int(s.enemies[i].hp) != 2 + 3:
			all_ok = false
	ok(all_ok, "Prime 3 adds to the hit on every foe")

	# --- every part, statuses left alone
	s = fresh()
	h = s.heroes[1]
	e = s.enemies[0]
	play(s, h, "t_prime")
	hp0 = e.hp
	var blk0: int = h.block
	play(s, h, "t_parts", e.id)
	ok(hp0 - e.hp == 4 + 3, "damage part raised (lost %d, want 7)" % (hp0 - e.hp))
	ok(int(e.elements.fire) == 2 + 3, "course part raised in full, not by half (Fire %d, want 5)" % int(e.elements.fire))
	ok(h.block - blk0 == 3 + 3, "Block part raised (gained %d, want 6)" % (h.block - blk0))
	ok(int(e.st.hex) == 1, "a status is not raised (Hex %d, want 1)" % int(e.st.hex))

	# --- one raise per kind of number per target: an "N more" clause adds no Prime of its own
	s = fresh()
	h = s.heroes[1]
	e = s.enemies[0]
	play(s, h, "t_prime")
	play(s, h, "t_more", e.id)
	ok(int(e.elements.toxin) == 3 + 2 + 3, "two Toxin effects on one foe take the Prime once (Toxin %d, want 8)" % int(e.elements.toxin))

	# --- an Execute after a hit still gets the Prime
	s = fresh()
	h = s.heroes[1]
	e = s.enemies[0]
	e.hp = 5 + 3 + 1 + 3   # dies only if the mark is 5 + 3 after a hit of 1 + 3
	play(s, h, "t_prime")
	play(s, h, "t_exec", e.id)
	ok(e.dead, "Prime raises the Execute that follows a hit")
	s = fresh()
	h = s.heroes[1]
	e = s.enemies[0]
	e.hp = 5 + 3 + 1 + 3 + 1
	play(s, h, "t_prime")
	play(s, h, "t_exec", e.id)
	ok(not e.dead, "and by no more than its points (a foe 1 HP above the raised mark lives)")

	# --- the count: points, once per action; primed actions counted apart
	s = fresh()
	h = s.heroes[1]
	e = s.enemies[0]
	play(s, h, "t_prime")
	play(s, h, "t_parts", e.id)   # three parts take the Prime 3
	ok(int(s.primes_consumed) == 3, "Prime 3 used by a three-part card counts as 3 spent (%d)" % int(s.primes_consumed))
	ok(int(s.get("primed_actions", 0)) == 1, "and as one Primed action")
	hp0 = e.hp
	play(s, h, "t_count", e.id)
	ok(hp0 - e.hp == 3, "'per Prime spent' reads the points (dealt %d, want 3)" % (hp0 - e.hp))
	hp0 = e.hp
	play(s, h, "t_acts", e.id)
	ok(hp0 - e.hp == 1, "'each primed action' reads the actions (dealt %d, want 1)" % (hp0 - e.hp))

	# --- Prime a card cannot use still carries
	s = fresh()
	h = s.heroes[1]
	e = s.enemies[0]
	play(s, h, "t_prime")
	play(s, h, "t_hex", e.id)
	ok(int(s.prime) == 3 and int(s.primes_consumed) == 0, "a card with nothing to raise leaves the Prime waiting")
	hp0 = e.hp
	play(s, h, "t_hit", e.id)
	ok(hp0 - e.hp == 4 + 3, "and the next card takes it")

	# --- a course a hero's card lays on another hero is not raised
	s = fresh()
	h = s.heroes[1]
	var friend: Dictionary = s.heroes[0]
	friend.hp = friend.max_hp - 10
	play(s, h, "t_prime")
	var fh: int = friend.hp
	play(s, h, "t_burn_friend", friend.id)
	ok(friend.hp - fh == 2 + 3, "healing a friend is raised")
	ok(int(friend.elements.fire) == 1, "the Fire it costs them is not (Fire %d, want 1)" % int(friend.elements.fire))

	# --- the plan preview says what each queued card will take, and what waits
	s = fresh()
	h = s.heroes[1]
	e = s.enemies[0]
	h.hand = ["t_prime", "t_hit", "t_prime"]
	var plan := [
		{"hero": h.id, "card": "t_prime", "source": "hand", "hand_index": 0, "target": -1, "x": 0, "cost": 0},
		{"hero": h.id, "card": "t_hit", "source": "hand", "hand_index": 1, "target": e.id, "x": 0, "cost": 0},
		{"hero": h.id, "card": "t_prime", "source": "hand", "hand_index": 2, "target": -1, "x": 0, "cost": 0}]
	var pv := Combat.simulate(s, plan, false)
	ok(pv.primes == [0, 3, 0], "preview: the Prime each queued card will take (%s)" % str(pv.primes))
	ok(int(pv.prime_next) == 3, "preview: the Prime waiting for the next card (%d)" % int(pv.prime_next))
	ok(Combat.takes_prime(Data.CARDS["t_hit"]) and not Combat.takes_prime(Data.CARDS["t_hex"]), "takes_prime tells a raisable card from one that is not")

	# --- the words on the card
	ok(primed_words("Deal 5. Apply 2 Fire.", 3) == "Deal <8>. Apply <5> Fire.", "words: hit and course raised")
	ok(primed_words("Deal 3, or 8 if the target means to attack you.", 2) == "Deal <5>, or <10> if the target means to attack you.", "words: both values of one hit")
	ok(primed_words("Deal 7. If the target is Marked, Execute 5.", 4) == "Deal <11>. If the target is Marked, Execute <9>.", "words: the Execute")
	ok(primed_words("Deal 5. Dosed: deal 3 more.", 2) == "Deal <7>. Dosed: deal 3 more.", "words: 'N more' is left alone")
	ok(primed_words("Deal 2 per Bleed on the target (not spent), up to 20.", 2) == "Deal 2 per Bleed on the target (not spent), up to 20.", "words: a rate is left alone")
	ok(primed_words("Deal 12 more.", 3) == "Deal 12 more.", "words: no part of a longer number is taken")
	ok(primed_words("Gain 3 Thorns and 3 Block.", 2) == "Gain 3 Thorns and <5> Block.", "words: Block raised, Thorns not")
	ok(primed_words("Apply 4 Hex.", 3) == "Apply 4 Hex.", "words: a status is left alone")
	ok(primed_words("Gain 2 Momentum. Rite: each Finisher you play also deals 5 to each foe.", 3).find("<") < 0, "words: nothing after 'Rite:' changes")
	ok(primed_words("Apply 3 Toxin, and 1 to the foes beside it.", 2) == "Apply <5> Toxin, and <3> to the foes beside it.", "words: the stacks beside it")
	ok(primed_words("Conjoin 1, or 2 if another hero acted before this.", 2) == "Conjoin <3>, or <4> if another hero acted before this.", "words: Conjoin")
	ok(UiStyle.primed_text("Deal 5.", 0) == "Deal 5.", "words: no Prime, no change")
	ok(UiStyle.prime_marks(UiStyle.primed_text("Deal 5.", 2)).find("[color=#" + UiStyle.PRIME_INK + "]") >= 0, "the raised number is set in the Prime ink")
	# no card without a raisable part has a number raised, and the real cards' words survive the marking
	var wrong := []
	var touched := 0
	for id in Data.CARDS:
		var c: Dictionary = Data.CARDS[id]
		if String(c.get("cls", "")) == "test" or String(c.get("target", "")) == "none":
			continue   # an unplayable card (a curse, an affliction) is never Primed
		var t := UiStyle.primed_text(String(c.get("text", "")), 5)
		var marked := t.find(UiStyle.PRIME_OPEN) >= 0
		if marked:
			touched += 1
		if marked and not Combat.takes_prime(c):
			wrong.append(id)
		if UiStyle.prime_plain(UiStyle.primed_text(String(c.get("text", "")), 0)) != String(c.get("text", "")):
			wrong.append(id + " (text changed at Prime 0)")
	ok(wrong.is_empty(), "no card with nothing to raise shows a raised number (%s)" % str(wrong.slice(0, 6)))
	ok(touched >= 400, "the raised numbers are found on most cards that have one (%d cards)" % touched)

	print("FAILS: %d" % fails)
	quit()
