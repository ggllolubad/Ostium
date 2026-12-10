extends SceneTree
# Fixes from the 2026-12-09 review (rulings of 2026-12-10): Threat by furthest world, afflictions lifted like Dread,
# the blood shrine never taking HP for nothing, and fight rolls that no longer run in short cycles.
var fails := 0
func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func _init() -> void:
	SaveIO.dir = "user://test_saves_review"
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.r = {}
	Run.meta_load()

	# ---- Threat follows the worlds cleared, not the descents won
	Run.meta.wins = 9
	Run.meta.cleared = []
	ok(Run.threat() == 0, "nine won descents with no world cleared: Threat 0")
	Run.meta.cleared = Data.STORY.order.slice(0, 4)
	ok(Run.threat() == 4, "four worlds cleared: Threat 4")
	Run.meta.cleared = Data.STORY.order.duplicate()
	ok(Run.threat() == Run.THREAT_HP.size() - 1, "every world cleared: Threat at its last step")
	Run.meta.cleared = Data.STORY.order.slice(0, 2)
	Abbey.start_descent("delve", "drowned", 5)
	ok(int(Run.r.threat) == 2, "an earlier door, and another shape, are fought at the furthest world's level")

	# ---- the relic cap follows the worlds cleared too (the Delve begun above has no cap bonus of its own)
	Run.meta.wins = 9
	ok(Run.relic_cap() == 4 + 2 + int(Run.shape().get("relic_cap_bonus", 0)), "two worlds cleared: a company holds 6 relics, whatever its wins (%d)" % Run.relic_cap())

	# ---- afflictions count as Dread and are lifted like it
	var h: Dictionary = Run.r.heroes[0]
	h.deck += ["dread", "aff_drowned"]
	ok(Run.dread_count(h.deck) == 2, "Dread and an affliction both count")
	Run.r.gold = 100
	var said := Run.respite(h)
	ok(not h.deck.has("aff_drowned") and h.deck.has("dread") and said.contains(String(Data.CARDS["aff_drowned"].name)), "a respite sheds the affliction first, and names it")
	Run.respite(h)
	ok(Run.dread_count(h.deck) == 0, "then the Dread")
	var rh: Dictionary = Run.meta.roster[0]
	rh.deck = rh.deck + ["aff_rime"]
	Run.meta.ostia = 100
	said = Abbey.lift_dread(rh)
	ok(not rh.deck.has("aff_rime") and int(Run.meta.ostia) == 100 - int(Abbey.A.infirmarium.dread.price), "Wenna lifts an affliction at the Infirmarium, for the price")
	ok(Abbey.lift_dread(rh).contains("no Dread") and int(Run.meta.ostia) == 100 - int(Abbey.A.infirmarium.dread.price), "and takes nothing when there is none")
	var s := Combat.new_state(["bulwark", "duelist", "elementalist"], ["thrall"], 4)
	s.world = "rime"
	Combat.start_round(s)
	var ch: Dictionary = s.heroes[0]
	ch.stress = 120
	ch.resolve = 0
	s.events = []
	Combat._resolve_test(s, ch)
	var label := ""
	for ev in s.events:
		if String(ev.get("text", "")).begins_with("AFFLICTION"):
			label = String(ev.text)
	ok(ch.discard.has("aff_rime") and label == "AFFLICTION: " + String(Data.CARDS["aff_rime"].name), "the fight names the affliction that takes hold (%s)" % label)

	# ---- the blood shrine
	var hardy: Dictionary = Run.living().reduce(func(a, b): return a if a.hp >= b.hp else b)
	var base: int = int(hardy.base_hp)
	Run.r.relics = Run.C.relics.keys().slice(0, Run.relic_cap())
	ok(not Run.relic_left(), "at the relic cap no relic can be given")
	Run.shrine("blood")
	ok(int(hardy.base_hp) == base, "so the shrine takes no blood")
	Run.r.relics = []
	ok(Run.relic_left(), "with room, one can")
	Run.shrine("blood")
	ok(Run.r.relics.size() == 1 and int(hardy.base_hp) == base - 6, "and 6 max HP buys a relic")

	# ---- fight rolls
	var st := {"rng": 987654321}
	var two := []
	var four := {}
	for i in 400:
		two.append(Combat._rand(st) % 2)
	var flips := 0
	for i in range(1, two.size()):
		if two[i] != two[i - 1]:
			flips += 1
	ok(flips > 150 and flips < 250, "a 50%% roll no longer alternates (%d flips in 399; it used to be 399)" % flips)
	for i in 4000:
		var k := "%d>%d" % [Combat._rand(st) % 4, Combat._rand(st) % 4]
		four[k] = int(four.get(k, 0)) + 1
	ok(four.size() == 16, "every pair of consecutive rolls of 4 turns up (%d of 16; it used to be 4)" % four.size())
	var a := Combat.new_state(["bulwark", "duelist", "elementalist"], ["thrall"], 77)
	var b := Combat.new_state(["bulwark", "duelist", "elementalist"], ["thrall"], 77)
	Combat.start_round(a)
	Combat.start_round(b)
	ok(var_to_str(a.heroes) == var_to_str(b.heroes), "the same seed still deals the same hands")

	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
