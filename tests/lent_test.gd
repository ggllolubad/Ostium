extends SceneTree
# The Prior's wardens (Cole, 2026-12-21): a company that cannot be fielded never ends a save. While fewer than two
# guests can go down, the abbey lends a level 1 Bulwark, Duelist and Elementalist for one descent. What they win
# comes home; they do not. Each descent they make counts toward the guests' rest, and they are lent again for as
# long as the company still cannot go. The last part of this test is the rule itself: from any abbey, with no
# Ostia at all and every descent lost, another descent can always be begun.
var fails := 0
func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func fresh() -> void:
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.r = {}
	Run.meta_load()

## The whole company falls below and the descent is closed.
func fall() -> void:
	for h in Run.r.heroes:
		h.dead = true
	Run.r.outcome = "defeat"
	Run.end_run()
	Run.r = {}

## Stands every guest who can go down at the cross, up to the door's four (all of it free).
func muster() -> void:
	for h in Run.meta.roster:
		if Abbey.can_descend(h) and not Run.meta.party.has(h.id) and Abbey.party_heroes().size() < int(Abbey.A.party_max):
			Abbey.toggle_party(int(h.id))

func _init() -> void:
	SaveIO.dir = "user://test_saves_lent"
	var pmin := int(Abbey.A.party_min)

	# ---- a new abbey has its own company and no wardens
	fresh()
	ok(not Abbey.lent(), "a new abbey fields its own company")
	ok(Abbey.party_heroes().size() == 3 and Abbey.party_heroes().all(func(h): return not h.get("lent", false)), "three guests stand at the cross, none lent")

	# ---- the dead end: everyone Shattered, nothing to pay with
	for h in Run.meta.roster:
		h.shattered = int(Abbey.A.shattered_runs)
	Run.meta.ostia = 0
	Run.meta_save()
	ok(Abbey.able_count() == 0 and Abbey.lent(), "with every guest Shattered the wardens are lent")
	var line := Abbey.party_heroes()
	ok(line.size() == 3 and line.all(func(h): return h.get("lent", false)), "three wardens stand at the cross")
	ok(line.map(func(h): return String(h.key)) == Abbey.A.roster_start.map(func(p): return String(p[0])), "a Bulwark, a Duelist and an Elementalist, the Bulwark in front")
	ok(line.all(func(h): return int(h.level) == 1 and h.gear.values().all(func(g): return g.is_empty())), "each is level 1 with no gear")
	var guest_names: Array = Run.meta.roster.map(func(h): return String(h.name).split(" ")[0])
	var warden_names: Array = line.map(func(h): return String(h.name).split(" ")[0])
	ok(warden_names.all(func(n): return not guest_names.has(n)) and warden_names.size() == 3 and warden_names[0] != warden_names[1] and warden_names[1] != warden_names[2] and warden_names[0] != warden_names[2],
		"no warden shares a first name with a guest or another warden (%s)" % ", ".join(warden_names))
	ok(Abbey.toggle_party(int(line[0].id)) != "" and Abbey.party_heroes().size() == 3, "a warden cannot be left behind")
	var roster0: int = Run.meta.roster.size()
	var party0: Array = Run.meta.party.duplicate()
	ok(Abbey.start_descent("hunt", "drowned", 11) == "", "the descent begins")
	ok(Run.r.heroes.size() == 3 and Run.r.heroes.all(func(h): return h.get("lent", false)), "the three wardens go down")
	ok(Run.meta.roster.size() == roster0 and Run.meta.party == party0, "the roster and the saved company are untouched")

	# ---- what the wardens win comes home; they do not
	var relic: String = Run.C.relics.keys().filter(func(k): return not Run.meta.relics.has(k))[0]
	var gear_id: String = Run.C.gear.keys()[0]
	Run.r.relics = Run.r.relics + [relic]
	Run.r.stash = [{"id": gear_id, "runes": []}]
	Run.r.gold = 100
	var armoury0: int = Run.meta.armoury.size()
	var codex0: int = Run.meta.codex.cards.size()
	Run.r.outcome = "defeat"
	for h in Run.r.heroes:
		h.dead = true
	var paid := Run.end_run()
	var home: Array = Run.r.get("home_lines", [])
	Run.r = {}
	ok(paid > 0 and int(Run.meta.ostia) == paid, "the descent's Ostia are paid to the abbey (%d)" % paid)
	ok(Run.meta.relics.has(relic), "the relic found below comes home")
	ok(Run.meta.armoury.size() == armoury0 + 1, "the gear found below reaches the armoury")
	ok(Run.meta.codex.cards.size() > codex0, "the Codex has seen the wardens' cards")
	ok(Run.meta.roster.size() == roster0 and Run.meta.roster.all(func(h): return not h.get("lent", false)), "no warden is in the roster")
	ok(Run.meta.roster.all(func(h): return int(h.shattered) == int(Abbey.A.shattered_runs) - 1), "the wardens' descent counts as a descent of rest for every guest")
	ok(home.any(func(l): return String(l).contains("wardens go back")) and home.any(func(l): return String(l).contains("lends three")), "the homecoming says the wardens leave and that they are lent again")
	ok(Abbey.lent() and Abbey.party_heroes().all(func(h): return h.get("lent", false)), "still too few: they are lent again")

	# ---- a second descent brings the company back, and the wardens are gone
	Run.meta.ostia = 0
	ok(Abbey.start_descent("hunt", "drowned", 12) == "", "the second lent descent begins")
	fall()
	ok(Run.meta.roster.all(func(h): return Abbey.can_descend(h)), "after two descents of rest every guest is on their feet")
	ok(not Abbey.lent() and Abbey.party_heroes().size() == 3 and Abbey.party_heroes().all(func(h): return not h.get("lent", false)), "the company is the player's own again")
	ok(Abbey.start_descent("hunt", "drowned", 13) == "", "and it can go down")
	fall()

	# ---- one guest still standing: they may take the fourth place, and the ranks can be changed
	fresh()
	for i in Run.meta.roster.size():
		Run.meta.roster[i].shattered = 0 if i == 1 else 2
	var own_id: int = int(Run.meta.roster[1].id)
	ok(Abbey.lent() and Abbey.able_count() == 1, "one guest able is still too few")
	line = Abbey.party_heroes()
	ok(line.size() == 4 and int(line[3].id) == own_id and line.slice(0, 3).all(func(h): return h.get("lent", false)), "the guest stands in the fourth place behind the wardens")
	Abbey.move_party(own_id, 0)
	ok(int(Abbey.party_heroes()[0].id) == own_id, "dragged to the front, the guest takes rank I")
	Abbey.move_party(int(Abbey.party_heroes()[3].id), 1)
	ok(Abbey.party_heroes().size() == 4 and int(Abbey.party_heroes()[0].id) == own_id, "a warden can be moved along the line too")
	Abbey.toggle_party(own_id)
	ok(Abbey.party_heroes().size() == 3, "the guest can be left behind")
	Abbey.toggle_party(own_id)
	ok(Abbey.party_heroes().size() == 4, "and taken back")
	ok(Abbey.start_descent("hunt", "drowned", 14) == "" and Run.r.heroes.size() == 4, "four go down")
	ok(int(Run.r.heroes[0].id) == own_id, "in the ranks chosen")
	fall()
	ok(int(Abbey.hero(own_id).shattered) == int(Abbey.A.shattered_runs), "the guest who fell is Shattered like any other")

	# ---- a second guest able ends the loan
	fresh()
	for h in Run.meta.roster:
		h.shattered = 2
	Run.meta.roster[0].shattered = 0
	ok(Abbey.lent(), "one able: lent")
	Run.meta.roster[1].shattered = 0
	ok(not Abbey.lent() and Abbey.party_heroes().size() == 2, "two able: the company is the player's own")

	# ---- every bed taken, everyone Shattered: a recruit would have nowhere to sleep, the wardens need no bed
	fresh()
	while Run.meta.roster.size() < Abbey.beds():
		Run.meta.roster.append(Abbey.make_hero("duelist", "Debt"))
	for h in Run.meta.roster:
		h.shattered = 2
	Run.meta.ostia = 0
	ok(Run.meta.roster.size() == Abbey.beds() and Abbey.lent(), "a full guesthouse, all Shattered")
	ok(Abbey.start_descent("hunt", "drowned", 15) == "" and Run.r.heroes.size() == 3, "the wardens still go down")
	fall()

	# ---- the rule: with no Ostia and every descent lost, another descent can always be begun
	fresh()
	var stuck := 0
	var lent_runs := 0
	for k in 12:
		Run.meta.ostia = 0
		muster()
		var party := Abbey.party_heroes()
		if party.size() < pmin:
			stuck += 1
			break
		if party.any(func(h): return h.get("lent", false)):
			lent_runs += 1
		if Abbey.start_descent("hunt", "drowned", 100 + k) != "":
			stuck += 1
			break
		fall()
	ok(stuck == 0, "twelve lost descents in a row with an empty purse: a descent could be begun every time")
	ok(lent_runs > 0 and lent_runs < 12, "some of them with the wardens, some with the company's own (%d lent)" % lent_runs)

	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
