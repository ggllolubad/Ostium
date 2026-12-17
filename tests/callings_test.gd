extends SceneTree
# The Pursuivant and the Billman (2026-12-17): the bow (Span, Shot), Pierce, Confess, moving foes, the deeds that bring
# the callings to the abbey, and each path's mastery doing what it says.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func fresh(cls: Array, foes := ["t_dummy", "t_dummy", "t_dummy"]) -> Dictionary:
	var s := Combat.new_state(cls, foes, 11)
	Combat.start_round(s)
	return s

func walk(h: Dictionary, path: String, mastery := "") -> void:
	h.path = path
	h.level = 10 if mastery != "" else 4
	h.rider_paths = [path]
	h.mastery = mastery
	h.hybrid = ""

func plan(h: Dictionary, id: String, target := -1) -> Dictionary:
	h.hand.append(id)
	return {"hero": h.id, "card": id, "source": "hand", "hand_index": h.hand.size() - 1, "target": target, "x": 0, "cost": 1}

func act(s: Dictionary, h: Dictionary, id: String, target := -1) -> void:
	var a := plan(h, id, target)
	Combat.commit_cards(s, [a])
	Combat.resolve_player_action(s, a)

func _init() -> void:
	Data.ENEMIES["t_dummy"] = {"name": "Dummy", "hp": 200, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"wait": {"name": "Wait", "kind": "buff", "target": "self", "fx": [], "text": ""}}, "ai": [{"use": "wait"}]}
	Data.ENEMIES["t_frail"] = {"name": "Frail", "hp": 5, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"wait": {"name": "Wait", "kind": "buff", "target": "self", "fx": [], "text": ""}}, "ai": [{"use": "wait"}]}
	Data.ENEMIES["t_salamander"] = {"name": "Salamander", "hp": 200, "armor": 0, "tier": "foe", "art": "", "resist": {"fire": "immune"},
		"intents": {"wait": {"name": "Wait", "kind": "buff", "target": "self", "fx": [], "text": ""}}, "ai": [{"use": "wait"}]}

	# --- the bow: a Shot needs a Span and spends it; the bow holds one
	var s := fresh(["bulwark", "pursuivant"])
	var pv: Dictionary = s.heroes[1]
	var e0: Dictionary = s.enemies[0]
	ok(int(pv.st.spanned) == 0, "the bow starts unspanned")
	ok(Combat.check_action(s, plan(pv, "pv_quarrel", e0.id)) != "", "a Shot cannot be loosed from an unspanned bow")
	pv.hand.clear()
	act(s, pv, "pv_windlass")
	ok(int(pv.st.spanned) == 1, "the Windlass spans the bow")
	act(s, pv, "pv_windlass")
	ok(int(pv.st.spanned) == 1, "the bow holds one Span")
	var hp0: int = int(e0.hp)
	var hp1: int = int(s.enemies[1].hp)
	act(s, pv, "pv_quarrel", e0.id)
	ok(int(pv.st.spanned) == 0, "the Shot spends the Span")
	ok(int(e0.hp) == hp0 - 8, "the Quarrel deals 8 (%d)" % (hp0 - int(e0.hp)))
	ok(int(s.enemies[1].hp) == hp1 - 2, "Pierce 2 carries into the foe behind (%d)" % (hp1 - int(s.enemies[1].hp)))
	ok(int(s.tally.get("shots", 0)) == 1 and int(s.tally.get("spans", 0)) == 1, "Shots and Spans are counted")

	# --- Pierce carries what goes past a dying target
	s = fresh(["bulwark", "pursuivant"], ["t_frail", "t_dummy", "t_dummy"])
	pv = s.heroes[1]
	pv.st.spanned = 1
	var frail: Dictionary = s.enemies[0]   # the dead leave s.enemies, so hold them by reference
	var behind: Dictionary = s.enemies[1]
	hp1 = int(behind.hp)
	act(s, pv, "pv_quarrel", frail.id)
	ok(frail.dead, "the Quarrel kills the frail foe")
	ok(int(behind.hp) == hp1 - 5, "Pierce 2 plus the 3 past its death reach the foe behind (%d)" % (hp1 - int(behind.hp)))

	# --- Brace of Bows: the Arbalester's bow holds two
	s = fresh(["bulwark", "pursuivant"])
	pv = s.heroes[1]
	walk(pv, "arbalester", "arbalester")
	ok(Combat.span_cap(pv) == 2, "Brace of Bows: the bow holds two Spans")

	# --- Confess steps a resistance down; Put to the Question steps it two
	s = fresh(["bulwark", "pursuivant"], ["t_salamander", "t_dummy", "t_dummy"])
	pv = s.heroes[1]
	var sal: Dictionary = s.enemies[0]
	ok(Combat.res_of(sal, "fire") == "immune", "the salamander is immune to Fire")
	act(s, pv, "pv_ordeal_by_fire", sal.id)
	ok(Combat.res_of(sal, "fire") == "resist" and Combat.confessed(sal), "Ordeal by Fire: it Confesses, immune becomes resists")
	ok(int(sal.elements.fire) > 0, "and the Fire it lays now takes hold (%d)" % int(sal.elements.fire))
	s = fresh(["bulwark", "pursuivant"], ["t_salamander", "t_dummy", "t_dummy"])
	pv = s.heroes[1]
	walk(pv, "inquisitor", "inquisitor")
	act(s, pv, "pv_ordeal_by_fire", s.enemies[0].id)
	ok(Combat.res_of(s.enemies[0], "fire") == "", "Put to the Question: immune steps down to normal")
	for i in 3:
		Combat.end_round(s)
		Combat.start_round(s)
	ok(not Combat.confessed(s.enemies[0]) and Combat.res_of(s.enemies[0], "fire") == "immune", "the Confession lapses after its rounds")

	# --- warded foes slain are counted (the Pursuivant's deed)
	s = fresh(["bulwark", "pursuivant"], ["t_frail", "t_dummy", "t_dummy"])
	pv = s.heroes[1]
	var witch: Dictionary = s.enemies[0]
	witch.ward = 1
	witch.warded = true
	pv.st.spanned = 1
	act(s, pv, "pv_silvered_quarrel", witch.id)
	ok(witch.dead and int(s.tally.get("kill_warded", 0)) == 1, "a warded foe slain counts toward the Pursuivant's deed")

	# --- the Billman: moving foes, the Hookman rider, Undertow
	s = fresh(["bulwark", "billman"])
	var bm: Dictionary = s.heroes[1]
	var back: Dictionary = s.enemies[2]
	act(s, bm, "bm_hook_the_knee", back.id)
	ok(Combat.ranks_of(s, back)[0] == 2 and back.moved, "Hook the Knee pulls the foe forward a rank")
	ok(int(s.tally.get("foes_moved", 0)) == 1, "moving a foe is counted")
	s = fresh(["bulwark", "billman"])
	bm = s.heroes[1]
	walk(bm, "hookman", "hookman")
	back = s.enemies[2]
	back.elements.frost = 2
	back.elements.fire = 2
	var rx: int = int(s.get("reactions_round", 0))
	act(s, bm, "bm_hook", back.id)
	ok(int(s.get("reactions_round", 0)) > rx, "Undertow: a moved foe's Stable stack turns Volatile and meets the other course")

	# --- Breaker: Splitter leaves a foe with no Block and no Armor Vulnerable
	s = fresh(["bulwark", "billman"])
	bm = s.heroes[1]
	walk(bm, "breaker", "breaker")
	s.enemies[0].block = 3
	act(s, bm, "bm_beak_spike", s.enemies[0].id)
	ok(int(s.enemies[0].block) == 0 and int(s.enemies[0].st.get("vulnerable", 0)) > 0, "Splitter: stripped bare, the foe is Vulnerable")

	# --- Shieldmate: Shoulder to Shoulder
	s = fresh(["bulwark", "billman"])
	bm = s.heroes[1]
	walk(bm, "shieldmate", "shieldmate")
	var bw: Dictionary = s.heroes[0]
	act(s, bw, Data.HEROES.bulwark.deck.filter(func(c): return Data.CARDS[c].target == "enemy")[0], s.enemies[0].id)
	ok(int(bm.st.get("shoulder", 0)) == 3, "Shoulder to Shoulder: the hero in front attacks, the Billman's next hit gains 3 (%d)" % int(bm.st.get("shoulder", 0)))

	# --- Pyrewarden: The Stake passes a dying foe's Fire to the one behind
	s = fresh(["bulwark", "pursuivant"], ["t_frail", "t_dummy", "t_dummy"])
	pv = s.heroes[1]
	walk(pv, "pyrewarden", "pyrewarden")
	frail = s.enemies[0]
	behind = s.enemies[1]
	frail.elements.fire = 4
	pv.st.spanned = 1
	act(s, pv, "pv_quarrel", frail.id)
	ok(frail.dead and int(behind.elements.fire) >= 4, "The Stake: the dead foe's Fire passes behind (%d)" % int(behind.elements.fire))

	# --- every calling but the first three is earned, and each deed is counted by the game
	for k in Data.CLASS_ORDER:
		var t := Run.calling_task(k)
		if k in Run.START_CALLINGS:
			ok(t.is_empty(), "%s is open from the start" % k)
		else:
			ok(not t.is_empty() and String(t.text) != "", "%s has a deed: %s" % [k, String(t.get("text", ""))])

	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
