extends SceneTree
# 2026-12-08: the four reworked cards' mechanics (Sly, grow, Laid Open, an affliction shuffled into the draw pile),
# the per-card counts a fight keeps, and the play-data records (descents and sessions) written to the outbox.
# Uses the real cards (Flourish, Cupping Glass, Shackle, Welded Barbs) so the checks follow their data.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func fresh() -> Dictionary:
	var s := Combat.new_state(["bulwark", "duelist", "elementalist"], ["t_dummy", "t_dummy", "t_dummy"], 11)
	for h in s.heroes:
		h.draw = []
		h.discard = []
		h.hand = []
	Combat.start_round(s)
	return s

func act(s: Dictionary, h: Dictionary, id: String, target := -1) -> String:
	h.hand.append(id)
	var a := {"hero": h.id, "card": id, "source": "hand", "hand_index": h.hand.size() - 1, "target": target, "x": 0, "cost": 1}
	Combat.commit_cards(s, [a])
	return Combat.resolve_player_action(s, a)

func _init() -> void:
	Data.ENEMIES["t_dummy"] = {"name": "Dummy", "hp": 80, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"wait": {"name": "Wait", "kind": "buff", "target": "self", "fx": [], "text": ""}}, "ai": [{"use": "wait"}]}
	Data.CARDS["t_hit"] = {"name": "Hit", "cost": 1, "rarity": "C", "target": "enemy", "fx": [{"t": "dmg", "n": 10}], "text": "",
		"cls": "test", "use": [1, 2, 3, 4], "hit": [1, 2, 3, 4], "cat": "physical"}
	Data.CARDS["t_unbind"] = {"name": "Unbind", "cost": 1, "rarity": "C", "target": "enemy", "fx": [{"t": "unbind", "n": 1}], "text": "",
		"cls": "test", "use": [1, 2, 3, 4], "hit": [1, 2, 3, 4], "cat": "physical"}

	# --- Sly: Flourish plays itself when its hero takes no action
	var s := fresh()
	var du: Dictionary = s.heroes[1]
	du.hand.append("du_feather_cut")
	var front: Dictionary = s.enemies[0]
	act(s, s.heroes[0], "t_hit", front.id)   # another hero acts; the Duelist does not
	var hp1: int = front.hp
	Combat.resolve_echoes(s)
	ok(front.hp == hp1 - 2, "Sly: Flourish strikes the front foe for 2 at the Ordo's end (%d -> %d)" % [hp1, front.hp])
	ok(du.st.momentum == 2, "Sly: and its hero gains 2 Momentum (%d)" % du.st.momentum)
	ok(not du.hand.has("du_feather_cut") and du.discard.has("du_feather_cut"), "Sly: the card goes to the discard")
	ok(s.cstats.get("duelist:du_feather_cut", [0, 0, 0, 0, 0])[4] == 1, "Sly play is counted for play data")
	var s2 := fresh()
	var du2: Dictionary = s2.heroes[1]
	du2.hand.append("du_feather_cut")
	act(s2, du2, "t_hit", s2.enemies[0].id)
	var e2hp: int = s2.enemies[0].hp
	Combat.resolve_echoes(s2)
	ok(s2.enemies[0].hp == e2hp and du2.hand.has("du_feather_cut"), "Sly: a hero who acted keeps it in hand, unplayed")
	Combat.end_round(s2)
	ok(s2.cstats.get("duelist:du_feather_cut", [0, 0, 0, 0, 0])[2] == 1, "a card left in hand at round end counts as unplayed")

	# --- Cupping Glass heals 2 more each time it has resolved this fight
	var s3 := fresh()
	var du3: Dictionary = s3.heroes[1]
	var bw3: Dictionary = s3.heroes[0]
	var heals := []
	for i in 3:
		bw3.hp = 10
		act(s3, du3, "du_cupping_glass", s3.enemies[0].id)
		heals.append(bw3.hp - 10)
	ok(heals == [1, 3, 5], "Cupping Glass heals 1, then 3, then 5 (%s)" % [heals])
	var s3b := fresh()
	s3b.heroes[0].hp = 10
	act(s3b, s3b.heroes[1], "du_cupping_glass", s3b.enemies[0].id)
	ok(s3b.heroes[0].hp == 11, "the growth is per fight: a new fight starts at 1 again")

	# --- Shackle: the target is Laid Open, and the next hero action against it resolves twice
	var s4 := fresh()
	var du4: Dictionary = s4.heroes[1]
	var back: Dictionary = s4.enemies[2]
	act(s4, du4, "du_drag_them_up", back.id)
	ok(back.st.twice == 1 and back.st.mark >= 1, "Snagged Blade marks the target and lays it open")
	var hpb: int = back.hp
	act(s4, s4.heroes[0], "t_hit", back.id)
	ok(hpb - back.hp == 20, "the next action against it resolves twice (%d damage)" % (hpb - back.hp))
	ok(back.st.twice == 0, "Laid Open is spent")
	var hpc: int = back.hp
	act(s4, s4.heroes[0], "t_hit", back.id)
	ok(hpc - back.hp == 10, "the action after it resolves once (%d)" % (hpc - back.hp))
	act(s4, du4, "du_drag_them_up", s4.enemies[0].id)
	Combat.end_round(s4)
	ok(s4.enemies.all(func(e): return e.st.twice == 0), "Laid Open fades at round end if unused")

	# --- Welded Barbs: a Weld Burn goes into the draw pile, hurts when drawn, and Unbind can lift it
	var s5 := fresh()
	var bw5: Dictionary = s5.heroes[0]
	var hp5: int = bw5.hp
	act(s5, bw5, "bw_welded_barbs")
	ok(bw5.draw.has("weld_burn"), "Welded Barbs shuffles a Weld Burn into the draw pile")
	ok(hp5 - bw5.hp == 2 and bw5.st.thorns == 9, "it costs 2 HP and gives 9 Thorns (lost %d, thorns %d)" % [hp5 - bw5.hp, bw5.st.thorns])
	bw5.draw = ["t_hit", "weld_burn"]   # the burn on top, a real card under it for the replacement draw
	bw5.discard = []
	var hp6: int = bw5.hp
	Combat._draw(s5, bw5, 1)
	ok(hp6 - bw5.hp == 2 and bw5.hand.has("t_hit"), "drawing the Weld Burn costs 2 HP, and a replacement is drawn")
	bw5.draw = ["weld_burn"]
	act(s5, s5.heroes[2], "t_unbind", s5.enemies[0].id)
	ok(not bw5.draw.has("weld_burn"), "Unbind lifts the Weld Burn")

	# --- play data: a descent and a session land in the outbox
	SaveIO.dir = OS.get_user_data_dir().path_join("playdata_test")
	DirAccess.make_dir_recursive_absolute(SaveIO.dir)
	for f in ["playdata/current.json", "playdata/session.json"]:
		SaveIO.remove(SaveIO.path(f))
	var da := DirAccess.open(SaveIO.path("playdata/outbox"))
	if da != null:
		for f in da.get_files():
			da.remove(f)
	Telemetry.force = true
	UiStyle.settings = {}
	Run.meta = {"cleared": [], "unlocked": []}
	Run.r = {"seed": 77, "world": "drowned", "shape": "hunt", "threat": 0, "asc": [], "outcome": "",
		"heroes": [{"key": "duelist", "subclass": "", "level": 1, "deck": ["du_first_touch"], "dead": false}], "fights_won": 0}
	Telemetry.run_start()
	ok(not Telemetry.cur.is_empty() and Telemetry.cur.kind == "descent", "a descent record starts")
	Telemetry.offer(Run.r.heroes[0], "card", ["du_feather_cut", "du_cupping_glass"], "du_feather_cut")
	Telemetry.fight(s, {"type": "fight"})
	ok(Telemetry.cur.fights.size() == 1 and Telemetry.cur.fights[0].cards.has("duelist:du_feather_cut"), "a fight's card counts join the record")
	Telemetry.cur = {}   # as after a restart: the record comes back from disk
	Run.r.outcome = "victory"
	Telemetry.run_end()
	var files := Telemetry._outbox_files()
	ok(files.size() == 1, "the finished descent waits in the outbox (%d files)" % files.size())
	var rec := SaveIO.read_json(files[0]) if files.size() > 0 else {}
	ok(rec.get("offers", []).size() == 1 and rec.get("end", {}).get("outcome", "") == "victory", "it holds the offer and the outcome")
	ok(String(rec.get("player", "")).length() == 16 and String(rec.get("id", "")).length() == 12, "anonymous ids are hex of the right length")
	UiStyle.settings = {}   # a new player's first launch
	Telemetry.session_start(self)
	Telemetry.where("abbey: garth")
	Telemetry.event("lesson_ended", "combat@2")
	Telemetry.sess.places["abbey: garth"] = [30, 5]
	Telemetry.session_end("quit")
	files = Telemetry._outbox_files()
	ok(files.size() == 2, "the session joins it on quit")
	var sr := {}
	for f in files:
		var r := SaveIO.read_json(f)
		if r.get("kind", "") == "session":
			sr = r
	ok(sr.get("path", []).size() == 1 and sr.get("events", []).size() == 1 and sr.get("quit", "") == "quit", "the session holds its path, events and how it ended")
	ok(sr.get("launches", 0) == 1 and sr.get("first_launch", false), "launches are counted")
	# a session the game never closed is finished at the next launch
	Telemetry.session_start(self)
	Telemetry.sess.erase("quit")
	Telemetry._save_session()
	Telemetry.sess = {}
	Telemetry.session_start(self)
	var unclean := 0
	for f in Telemetry._outbox_files():
		if SaveIO.read_json(f).get("quit", "") == "unclean":
			unclean += 1
	ok(unclean == 1, "a session left open is sent as unclean at the next launch")
	Telemetry.session_end("quit")
	ok(Telemetry.RELAY_URL == "" or Telemetry.RELAY_URL.begins_with("https://"), "the relay address is https or unset")
	# --- deck thinning: never below the smallest deck; mending the kit costs 2 food and 1 tools
	var hh := {"deck": ["a", "b", "c", "d", "e", "f", "g", "h"]}
	ok(Run.can_strike(hh), "an 8-card deck can be struck")
	hh.deck.pop_back()
	ok(not Run.can_strike(hh), "a %d-card deck cannot" % Run.MIN_DECK)
	Run.r.supplies = {"food": 2, "tools": 0}
	ok(Run.camp_strike() != "" and Run.r.supplies.food == 2, "no tools: the camp cannot mend the kit, and no food is spent")
	Run.r.supplies.tools = 1
	ok(Run.camp_strike() == "" and Run.r.supplies.food == 0 and Run.r.supplies.tools == 0, "mending the kit spends 2 food and 1 tools")
	print("outbox: " + SaveIO.path("playdata/outbox"))
	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
