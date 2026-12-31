extends SceneTree
# The endless descent (Cole, 2026-12-30): world after world in shuffled order; every ruler slain is a mark where all is
# banked, the company may go home, or swears one vow of three with a reward and goes on. A fall costs what was found since
# the last mark; Ostia are paid either way, raised by the rooms and more by the worlds. The story is not touched.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func _fresh(seed: int) -> void:
	SaveIO.dir = "user://test_saves"
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.r = {}
	Run.meta_load()
	var err := Abbey.start_descent(Endless.SHAPE, "drowned", seed)
	ok(err == "", "an endless descent starts " + err)

## Walks to the world's end room by room without fighting, then slays its ruler.
func _slay() -> void:
	while Run.current_layer() < Run.layers() - 1:
		for h in Run.living():
			h.stress = 0
		var ahead: Array = Run.node(Run.r.at).links
		Run.move_to(ahead[0])
	var n: Dictionary = Run.node(Run.r.at)
	var idx := Run.room_for(n)
	ok(Data.ENCOUNTERS[idx].enemies.has(Run.r.commission), "the ruler named on the map is the one at its end (%s)" % Run.r.commission)
	var s := Combat.new_state_run(Run.combat_setup(), Run.lineup(n, idx), 11)
	s.outcome = "victory"
	Run.after_combat(s, n)
	ok(Run.r.outcome == "victory", "the ruler falls")
	Run.r.pending = []

func _fall() -> void:
	for h in Run.r.heroes:
		h.dead = true
	Run.r.outcome = "defeat"

func _init() -> void:
	# --- who may walk it
	SaveIO.dir = "user://test_saves"
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	Run.meta.runs = 3
	Endless.rehearse = true
	ok(not Endless.open(), "shut until the first world is cleared, however many descents were lost")
	Run.meta.cleared = ["drowned"]
	ok(Endless.open(), "open once it is")
	Endless.rehearse = false
	ok(Endless.open() == Endless.LIVE, "players see it only once it is released whole (LIVE is %s)" % Endless.LIVE)
	Endless.rehearse = true

	# --- the first world
	_fresh(4242)
	var worlds: Array = [String(Run.r.world)] + Run.r.endless.road
	var uniq := {}
	for w in worlds:
		uniq[w] = true
	ok(worlds.size() == Data.STORY.order.size() and uniq.size() == worlds.size(), "every world once, in shuffled order")
	ok(Endless.shuffled(1) != Endless.shuffled(2) and Endless.shuffled(7) == Endless.shuffled(7), "each run has an order of its own, the same on a reload")
	ok(Run.layers() == Endless.LAYERS and Run.r.map.layers.size() == Endless.LAYERS, "a world is eight layers long")
	ok(int(Run.r.threat) == 0, "a level 1 company begins at the first step")
	ok(not Run.can_press_on(), "no pressing on from an endless descent")
	var vows0: int = Run.r.asc.size()
	Run.r.stash.append(Run.gear_drop())
	_slay()
	Run.r.heroes[0].hp = 1
	Run.r.heroes[0].stress = 80
	var wins0 := int(Run.meta.wins)
	var veiled0: int = Run.meta.relics.size()
	Endless.reach_mark()
	Endless.reach_mark()
	var e := Endless.d()
	ok(Endless.at_mark() and int(e.cleared) == 1, "a mark is reached once, however often it is asked")
	ok(int(e.rooms) == Endless.LAYERS - 1, "seven rooms cleared in the first world (%d)" % int(e.rooms))
	ok(int(Run.r.heroes[0].hp) > 1 and int(Run.r.heroes[0].stress) == 80 - Endless.REST_STRESS, "the company rests")
	ok(int(Run.meta.wins) == wins0 + 1 and Run.meta.relics.size() == veiled0 + 1, "the win and the ruler's hoard are kept at once")
	ok(Run.meta.cleared.is_empty() and Run.meta.doors == ["drowned"], "the story is not touched: no world cleared, no door opened")
	ok(int(Run.meta.endless.worlds) == 1, "the furthest yet is written down")
	# --- the three vows
	ok(e.offer.size() == 3, "three vows are offered")
	var seen := {}
	for o in e.offer:
		seen[o.vow] = true
		ok(not Run.has_asc(o.vow) and Endless.vow_text(o.vow) != "" and Endless.reward_name(o.reward) != "" and Endless.reward_text(o.reward) != "", "%s for %s: %s" % [o.vow, o.reward.kind, Endless.reward_text(o.reward).left(60)])
	ok(seen.size() == 3 and e.offer.map(func(o): return Endless.WEIGHT[o.vow]) == [1, 2, 3], "one light, one hard, one grievous")
	var saved: Array = e.offer.duplicate(true)
	Run.save()
	Run.r = {}
	ok(Run.load_run() and Endless.at_mark() and JSON.stringify(Endless.d().offer) == JSON.stringify(saved), "a reload stands at the same mark with the same offer")
	ok(Endless.go_on(7) != "", "no fourth vow")
	var deck: Array = Run.r.heroes[0].deck.duplicate()
	var next: String = Endless.d().road[0]
	Endless.d().offer[0] = {"vow": "a_food", "again": 0, "reward": {"kind": "purse"}}
	var gold0 := int(Run.r.gold)
	var food0 := int(Run.r.supplies.food)
	ok(Endless.go_on(0) == "", "the vow is sworn and the company goes on")
	ok(String(Run.r.world) == next and Run.r.outcome == "" and Run.layers() == Endless.LAYERS and Run.r.map.layers.size() == Endless.LAYERS, "the next world is drawn")
	ok(Run.r.asc.size() == vows0 + 1 and int(Run.r.gold) == gold0 + Endless.PURSE and int(Run.r.supplies.food) == food0 + Endless.SUPPLIES.food - 3, "the vow binds, the reward is paid")
	ok(int(Run.r.threat) == Endless.FIRST_STEP and Run.r.heroes[0].deck == deck, "the foes stand higher, the decks go along")
	ok(Endless.threat_after(0) == 0 and Endless.threat_after(2) == Endless.FIRST_STEP + Endless.STEP, "one step to the second world, two to each after it")
	ok(Endless.go_on(0) != "", "no going on without a mark")

	# --- turning back in the second world: the bank comes home, the rest does not, bar one thing
	Run.move_to(Run.node(Run.r.at).links[0])
	var banked: int = Endless.d().bank.stash.size()
	Run.r.stash.append(Run.gear_drop())
	Run.r.runes.append(Run.C.runes.keys()[0])
	ok(Run.finds().size() == 2, "only what was found since the mark is at stake (%d)" % Run.finds().size())
	var keepsake: Dictionary = Run.r.duplicate(true)
	var meta0: Dictionary = Run.meta.duplicate(true)
	ok(Run.abandon(-1) and Run.r.stash.size() == banked and Run.r.runes.is_empty(), "turning back keeps the bank and leaves the rest")
	var turned := Run.end_run()
	# --- a fall from the same place
	Run.meta = meta0
	Run.r = keepsake
	var base := int(Run.r.endless.ostia)
	_fall()
	var armoury0: int = Run.meta.armoury.size()
	var runes0: int = Run.meta.runes.size()
	Run.end_run()
	var q: Dictionary = Run.r.endless.result
	ok(Run.meta.armoury.size() == armoury0 + banked and Run.meta.runes.size() == runes0, "a fall brings home the bank and no more")
	ok(Abbey.hero(int(Run.r.heroes[0].id)).shattered > 0, "the fallen come home Shattered")
	ok(int(q.worlds) == 1 and int(q.rooms) == Endless.LAYERS - 1, "the room it fell in is not counted (%d rooms)" % int(q.rooms))
	ok(is_equal_approx(q.raise, 1.0 + (Endless.LAYERS - 1) * Endless.ROOM_OSTIA + Endless.WORLD_OSTIA) and int(q.total) == int(round(base * float(q.raise) * Run.vow_mult("ostia", vows0 + 1))), "all the Ostia is paid, raised (%d from %d)" % [int(q.total), base])
	ok(turned <= int(q.total) + 200, "turning back pays no more than falling")

	# --- a fall before the first mark
	_fresh(77)
	Run.r.stash.append(Run.gear_drop())
	_fall()
	var a0: int = Run.meta.armoury.size()
	Run.end_run()
	ok(Run.meta.armoury.size() == a0 and int(Run.r.endless.result.worlds) == 0, "before the first mark nothing found comes home")

	# --- the long way: every vow, the road coming round again, every reward; then home from a mark
	_fresh(9)
	var kinds := {}
	for w in 18:
		_slay()
		if w == 3:
			Run.r.heroes[1].dead = true
		Endless.reach_mark()
		var d := Endless.d()
		if w == 3:
			ok(d.offer.any(func(o): return o.reward.kind == "raise"), "somebody fallen can be brought back")
		var i := w % 3
		for j in 3:
			if d.offer[j].reward.kind == "raise" or not kinds.has(d.offer[j].reward.kind):
				i = j
		kinds[d.offer[i].reward.kind] = true
		var was := String(Run.r.world)
		ok(Endless.go_on(i) == "" and String(Run.r.world) != was, "world %d: %s" % [w + 2, Run.r.world])
		ok(Run.r.relics.size() <= Run.relic_cap(), "relics fit (%d of %d)" % [Run.r.relics.size(), Run.relic_cap()])
		Run.r.pending = []
	ok(not Run.r.heroes[1].dead, "the fallen hero walks again")
	ok(kinds.size() >= 8, "the rewards vary (%s)" % ", ".join(kinds.keys()))
	ok(Run.asc_n("a_hp") + Run.asc_n("a_might") + Run.asc_n("a_boss") > 3, "once all are sworn, the heaviest repeat")
	var su := Run.combat_setup()
	ok(int(su.foe_might) >= Run.asc_n("a_might") and is_equal_approx(su.boss_hp, 1.0 + 0.15 * Run.asc_n("a_boss")), "and each time counts")
	ok(Run.threat_dmg(18) > Run.threat_dmg(14) and Run.threat_hp(18) > Run.threat_hp(14), "the foes go on growing past the last door")
	_slay()
	Endless.reach_mark()
	var worth := Endless.worth_now()
	ok(Run.abandon(-1) and Run.r.outcome == "victory", "leaving from a mark is going home, not turning back")
	Run.end_run()
	ok(int(Run.r.endless.result.total) == worth and bool(Run.r.endless.result.home), "going home pays what the mark said (%d)" % worth)
	ok(int(Run.meta.endless.worlds) == 19 and Run.meta.cleared.is_empty(), "nineteen worlds, and the story still waits")
	print("PASS  the endless descent" if fails == 0 else "%d failed" % fails)
	quit(1 if fails > 0 else 0)
