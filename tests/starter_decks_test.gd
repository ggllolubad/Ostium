extends SceneTree
# Alternate starting decks (2026-12-08): the 21 path decks are whole and sound, each task is counted by the game,
# a deck is bought only once its task is done, and a hero who brings one starts the descent on it.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func fresh() -> Dictionary:
	var s := Combat.new_state(["bulwark", "oracle", "hexweaver"], ["t_dummy", "t_dummy", "t_dummy"], 5)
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
	var all := StarterDecks.all()
	ok(all.size() == 21, "21 path decks (%d)" % all.size())
	var keys := {}
	var bad := []
	for id in all:
		var d: Dictionary = all[id]
		if d.cards.size() != 10:
			bad.append("%s has %d cards" % [id, d.cards.size()])
		for c in d.cards:
			if not Data.CARDS.has(c) or not String(Data.CARDS[c].cls) in [String(d.cls), "shared"]:
				bad.append("%s: %s" % [id, c])
		keys[String(d.task.key)] = true
	ok(bad.is_empty(), "every deck is ten of its own calling's cards %s" % [bad])
	ok(keys.size() == 21, "each deck has a task of its own")
	for cls in Data.CLASS_ORDER:
		ok(StarterDecks.for_calling(cls).size() == 3, "%s has a deck per path" % cls)

	# --- the tasks the new counts serve are counted
	var s := fresh()
	var bw: Dictionary = s.heroes[0]
	var orc: Dictionary = s.heroes[1]
	var hx: Dictionary = s.heroes[2]
	act(s, orc, "or_hold_the_hour", s.enemies[0].id)
	ok(int(s.tally.get("delay", 0)) == 1, "Hold the Hour counts a Delay")
	act(s, hx, "black_crape", s.enemies[1].id)
	ok(int(s.tally.get("status_doom", 0)) >= 2 and int(s.enemies[1].st.doom) == 2, "Black Crape lays 2 Doom and counts it")
	act(s, hx, "blood_price", s.enemies[1].id)
	ok(int(s.tally.get("self_hp", 0)) == 1, "Pricked Thumb counts HP lost to your own card")
	ok(int(s.tally.get("prime", 0)) >= 3, "Prime is counted (%d)" % int(s.tally.get("prime", 0)))
	Data.CARDS["t_omen"] = {"name": "Omen", "cost": 1, "rarity": "C", "target": "self", "fx": [{"t": "omen", "n": 2}], "text": "",
		"cls": "test", "use": [1, 2, 3, 4], "cat": "physical"}
	act(s, orc, "t_omen")
	ok(int(s.tally.get("omen", 0)) == 2, "Omen gains are counted (%d)" % int(s.tally.get("omen", 0)))

	# --- buying: only once earned, for its price; then a hero may bring it
	Run.meta = {"ostia": 500, "stats": {}, "cards_unlocked": [], "unlocked": [], "roster": [], "cleared": []}
	UiStyle.settings = {}
	var id := "duelist:bladedancer"
	ok(StarterDecks.buy(id) != "" and not StarterDecks.owned(id), "an unearned deck cannot be bought")
	Run.meta.stats["buff_momentum"] = 150
	ok(StarterDecks.task_done(id), "its task done once the count is met")
	ok(StarterDecks.buy(id) == "" and StarterDecks.owned(id) and int(Run.meta.ostia) == 500 - int(all[id].cost), "then Aldric signs it in for its price")
	var h := {"key": "duelist", "start_deck": id}
	ok(StarterDecks.cards_for(h) == all[id].cards, "a hero who brings it starts on its ten cards")
	ok(StarterDecks.choices(h) == ["", id], "the Prepare screen offers the standard starter and the bought deck")
	h.start_deck = "duelist:executioner"
	ok(StarterDecks.cards_for(h) == Data.HEROES.duelist.deck, "a deck not owned falls back to the standard starter")
	h.start_deck = "bulwark:thornguard"
	UiStyle.settings.playtest_all = true
	ok(StarterDecks.cards_for(h) == Data.HEROES.duelist.deck, "another calling's deck never applies")
	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
