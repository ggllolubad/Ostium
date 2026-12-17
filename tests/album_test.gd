extends SceneTree
# The card album (Cole, 2026-12-17): every card belongs to exactly one section and comes in album order; a card's
# state is locked, missing or set; the lifetime record counts fights, cards taken and descents, and a real fight
# credits a played card with its own damage and Block (and nothing once it has resolved); the screen builds, turns its
# leaves, filters, lifts a card out and closes.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func blank_meta() -> Dictionary:
	return {"ostia": 0, "unlocked": [], "wins": 0, "runs": 3, "cleared": [], "roster": [], "stats": {}, "cards_unlocked": [],
		"codex": {"foes": {}, "cards": [], "studied": []}}

func _initialize() -> void:
	UiStyle.settings["playtest_all"] = false
	SaveIO.dir = "user://album_test/"
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(SaveIO.dir))
	Run.meta = blank_meta()
	Run.r = {}

	# --- sections and order
	var secs := CardBook.sections()
	ok(secs.slice(0, Data.CLASS_ORDER.size()) == Data.CLASS_ORDER, "the callings come first, in the house order")
	ok(secs.has("worlds") and secs.has("neutral") and secs.has("grim"), "world cards, common stock and afflictions have tabs")
	var seen := {}
	var dup := 0
	for s in secs:
		for id in CardBook.cards(s):
			if seen.has(id):
				dup += 1
			seen[id] = s
	var plain := 0
	var lost := []
	for id in Data.CARDS:
		if not id.ends_with("+"):
			plain += 1
			if not seen.has(id):
				lost.append(id)
	ok(dup == 0 and lost.is_empty() and seen.size() == plain, "every card is in exactly one section (%d cards, %d missing, %d twice)" % [plain, lost.size(), dup])
	var bw := CardBook.cards("bulwark")
	var gi: Array = bw.map(func(id): return CardBook.GROUP_ORDER.find(CardBook.group_of(id)))
	var sorted_ok := true
	for i in range(1, gi.size()):
		if int(gi[i]) < int(gi[i - 1]):
			sorted_ok = false
	ok(sorted_ok and CardBook.group_of(bw[0]) == "S", "a calling opens on its starting deck and runs in rarity order")
	ok(CardBook.sealed("vessel") and not CardBook.sealed("bulwark"), "the Vessel's leaves stay sewn shut until it is found")
	Run.meta.unlocked.append("vessel")
	ok(not CardBook.sealed("vessel"), "and open once it is")

	# --- states
	var locked := ""
	for id in Unlocks.tasks():
		locked = id
		break
	ok(locked != "" and CardBook.state(locked) == "locked", "a card still to be earned is locked (%s)" % locked)
	var brace := "bw_brace"          # Block on himself
	var strike := "bw_mace_blow"     # one blow at a foe
	ok(Data.CARDS.has(brace) and Data.CARDS.has(strike), "test cards found: %s, %s" % [brace, strike])
	ok(CardBook.state(strike) == "missing", "an open card never carried home is missing")
	Run.meta.roster = [{"id": 1, "key": "bulwark", "deck": [strike]}]
	ok(CardBook.state(strike) == "set", "a card in a hero's own deck is set down")
	Run.meta.roster = []

	# --- the record
	CardBook.record_fight({"cstats": {"bulwark:%s" % brace: [3, 2, 0, 0, 1]}, "cdeal": {brace: [0, 0, 0, 14]}})
	CardBook.record_fight({"cstats": {"bulwark:%s+" % brace: [1, 1, 0, 0, 0]}, "cdeal": {}})
	var row := CardBook.row(brace)
	ok(int(row.get("d", 0)) == 4 and int(row.get("p", 0)) == 4 and int(row.get("bl", 0)) == 14, "fights add drawn, played (by hand and Sly, upgraded too) and Block: %s" % str(row))
	CardBook.record_fight({"sim": true, "cstats": {"bulwark:%s" % brace: [9, 9, 0, 0, 0]}})
	ok(int(CardBook.row(brace).get("p", 0)) == 4, "a simulated fight records nothing")
	CardBook.taken(brace + "+")
	CardBook.taken("!strike")
	CardBook.taken("")
	ok(int(CardBook.row(brace).get("t", 0)) == 1, "taking a card counts once; a strike or a pass does not")
	CardBook.descent_home({"outcome": "victory", "heroes": [{"deck": [brace, brace + "+", strike]}]})
	CardBook.descent_home({"outcome": "defeat", "heroes": [{"deck": [brace]}]})
	row = CardBook.row(brace)
	ok(int(row.c) == 2 and int(row.w) == 1 and int(row.first) == 3, "descents home: came home twice, won once, first on descent 3: %s" % str(row))
	ok(CardBook.state(strike) == "set" and CardBook.collected(strike), "a card that came home is set down")
	var t := CardBook.tally("bulwark")
	ok(int(t[0]) >= 2 and int(t[1]) == CardBook.cards("bulwark").size(), "the tally counts what is set down: %s" % str(t))

	# --- a real fight credits the card that dealt the blow, and only while it resolves
	Data.ENEMIES["t_dummy"] = {"name": "Dummy", "hp": 200, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"hit": {"name": "Hit", "kind": "attack", "target": "front", "fx": [{"t": "dmg", "n": 3}], "text": ""}},
		"ai": [{"use": "hit"}]}
	var s := Combat.new_state(["bulwark", "duelist", "elementalist"], ["t_dummy", "t_dummy", "t_dummy"], 11)
	Combat.start_round(s)
	var d: Dictionary = s.heroes[0]
	d.hand = [strike]
	var foe: Dictionary = s.enemies[0]
	var hp0 := int(foe.hp)
	var a := {"hero": d.id, "card": strike, "source": "hand", "hand_index": 0, "target": foe.id, "x": 0, "cost": 0}
	Combat.commit_cards(s, [a])
	Combat.resolve_player_action(s, a)
	var lost_hp := hp0 - int(foe.hp)
	var v: Array = s.get("cdeal", {}).get(strike, [0, 0, 0, 0])
	ok(lost_hp > 0 and int(v[0]) == lost_hp and int(v[1]) == lost_hp, "%s's blow is its own: dealt %d, credited %s" % [strike, lost_hp, str(v)])
	ok(not s.has("cur_card"), "nothing is credited once the card has resolved")
	var b: Dictionary = s.heroes[0]
	b.hand = [brace]
	var a2 := {"hero": b.id, "card": brace, "source": "hand", "hand_index": 0, "target": b.id, "x": 0, "cost": 0}
	var blk0 := int(b.block)
	Combat.commit_cards(s, [a2])
	Combat.resolve_player_action(s, a2)
	ok(int(s.cdeal.get(brace, [0, 0, 0, 0])[3]) == int(b.block) - blk0 and int(b.block) > blk0, "%s's Block is credited to it" % brace)
	s.sim = true
	s.erase("cdeal")
	d.hand = [strike]
	var a3 := {"hero": d.id, "card": strike, "source": "hand", "hand_index": 0, "target": foe.id, "x": 0, "cost": 0}
	Combat.commit_cards(s, [a3])
	Combat.resolve_player_action(s, a3)
	ok(not s.has("cdeal"), "a simulated fight credits nothing")

	# --- the screen
	var al := CardAlbum.new()
	al.sec = "bulwark"
	root.add_child(al)
	await process_frame
	await process_frame
	var pockets := al.leaf_l.get_children().filter(func(c): return c.has_meta("id")).size() + al.leaf_r.get_children().filter(func(c): return c.has_meta("id")).size()
	ok(pockets == 18, "a spread holds eighteen cards (%d)" % pockets)
	var first := String(al.leaf_l.get_children().filter(func(c): return c.has_meta("id"))[0].get_meta("id"))
	ok(first == bw[0], "the first pocket holds the section's first card")
	al.turn(1)
	await create_timer(1.0).timeout
	ok(al.spread == 1 and not al.turning, "the leaf turns")
	var first2 := String(al.leaf_l.get_children().filter(func(c): return c.has_meta("id"))[0].get_meta("id"))
	ok(first2 == bw[18], "the next spread starts at the nineteenth card (%s)" % first2)
	al.turn(-1)
	await create_timer(1.0).timeout
	ok(al.spread == 0, "and turns back")
	al.only = "L"
	al._refresh()
	ok(al._list().all(func(id): return CardBook.group_of(id) == "L") and al._list().size() > 0, "a token shows one frame metal alone")
	al.only = ""
	al.show = "set"
	al._refresh()
	ok(al._list().all(func(id): return CardBook.state(id) == "set"), "\"set down\" shows only cards set down (%d)" % al._list().size())
	al.show = "all"
	al._refresh()
	al._open_section("grim")
	await process_frame
	ok(al.sec == "grim" and al._list().size() == CardBook.cards("grim").size(), "a tongue opens its section")
	al._lift_open(al._list()[0], Vector2(200, 200))
	await process_frame
	ok(al.lift != null, "a card lifts out")
	al._lift_step(1)
	ok(al.lift_id == al._list()[1], "the arrow moves to the next card")
	al._lift_close()
	ok(al.lift == null, "and it is set back")
	al.close()
	await create_timer(0.6).timeout
	ok(not is_instance_valid(al), "the album shuts")

	print("album_test: %s" % ("PASS" if fails == 0 else "%d FAILED" % fails))
	quit(1 if fails > 0 else 0)
