extends SceneTree
# The weapons of the three later callings and the four relics that go with them (Cole's list, 2026-12-24): nine weapons for the Billman, the
# Pursuivant and the Vessel, as the other six have theirs, and two relics each for pulling and for Spanning. Each does what its text says, and passes
# through everything the others' weapons pass through: spoils, the merchant, the smithy, runes, the armoury, the satchel, the save, selling, the way home.
const NINE := {"billman": ["w_hedge_bill", "w_long_bill", "w_gate_hook"], "pursuivant": ["w_worm_eaten_arbalest", "w_horn_bow", "w_witch_finders_bow"],
	"vessel": ["w_tin_ewer", "w_chrism_jar", "w_empty_monstrance"]}
const FOUR := {"rl_boarding_grapnel": ["C", "billman"], "rl_eel_spear": ["U", "billman"], "rl_windlass_crank": ["C", "pursuivant"], "rl_splintered_pavise": ["U", "pursuivant"]}
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

## A company of these callings below, with these weapons in hand and these relics carried.
func below(keys: Array, arms := {}, relics := []) -> void:
	Run.meta.roster = []
	Run.meta.party = []
	for k in keys:
		var h := Abbey.make_hero(k, "Exile")
		if arms.has(k):
			h.gear.weapon = {"id": arms[k], "runes": []}
		Run.meta.roster.append(h)
		Run.meta.party.append(h.id)
	var err := Abbey.start_descent("boss", "drowned", 4242)
	assert(err == "", err)
	Run.r.relics = relics.duplicate()

func fight(seed := 7, foes := ["t_dummy", "t_dummy", "t_dummy"]) -> Dictionary:
	var s := Combat.new_state_run(Run.combat_setup(), foes, seed)
	Combat.start_round(s)
	return s

func one(s: Dictionary, key: String) -> Dictionary:
	return s.heroes.filter(func(h): return h.key == key)[0]

func act(s: Dictionary, h: Dictionary, id: String, target := -1) -> void:
	h.hand.append(id)
	var a := {"hero": h.id, "card": id, "source": "hand", "hand_index": h.hand.size() - 1, "target": target, "x": 0, "cost": 1}
	Combat.commit_cards(s, [a])
	Combat.resolve_player_action(s, a)

func next_round(s: Dictionary) -> void:
	Combat.end_round(s)
	Combat.start_round(s)

func held(v: Dictionary) -> Array:
	return Data.ELEMENTS.filter(func(e): return int(v.held[e]) > 0).map(func(e): return [e, int(v.held[e])])

func _init() -> void:
	SaveIO.dir = "user://test_saves_new_gear"
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.meta_load()
	Data.ENEMIES["t_dummy"] = {"name": "Dummy", "hp": 200, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"wait": {"name": "Wait", "kind": "buff", "target": "self", "fx": [], "text": ""}}, "ai": [{"use": "wait"}]}
	data()
	billman()
	pursuivant()
	vessel()
	relics()
	ways()
	secret()
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	print("new_gear_test: ", "OK" if fails == 0 else "%d failed" % fails)
	quit(1 if fails > 0 else 0)

# ------------------------------------------------------------------
func data() -> void:
	var bad := []
	for k in Data.CLASS_ORDER:      # every calling, not only the three: the next one must not be forgotten either
		var own: Array = Run.C.gear.keys().filter(func(id): return Run.C.gear[id].cls == k and Run.C.gear[id].slot == "weapon")
		var kinds: Array = own.map(func(id): return [Run.C.gear[id].rarity, int(Run.C.gear[id].sockets)])
		kinds.sort()
		if kinds != [["C", 0], ["R", 2], ["U", 1]]:
			bad.append([k, own])
	ok(bad.is_empty(), "each of the %d callings has a common, an uncommon and a rare weapon, with 0, 1 and 2 sockets %s" % [Data.CLASS_ORDER.size(), bad])
	for k in NINE:
		for id in NINE[k]:
			if not Run.C.gear.has(id) or Run.C.gear[id].cls != k:
				bad.append(id)
	for id in FOUR:
		if not Run.C.relics.has(id) or String(Run.C.relics[id].tier) != FOUR[id][0] or String(Run.C.relics[id].cls) != FOUR[id][1]:
			bad.append(id)
	ok(bad.is_empty(), "the nine weapons and the four relics are there under their names %s" % [bad])
	var lost := []
	for id in NINE.values().reduce(func(a, b): return a + b, []) + FOUR.keys():
		if not ResourceLoader.exists("res://assets/art/icons/%s.png" % id) or not SpoilsThing.known(id):
			lost.append(id)
	ok(lost.is_empty(), "each has its icon and its thing on the floor %s" % [lost])

func billman() -> void:
	below(["bulwark", "billman", "duelist"], {"billman": "w_hedge_bill"})
	var s := fight()
	ok(int(one(s, "billman").st.might) == 1 and int(one(s, "bulwark").block) == 0, "Hedge Bill: 1 Might, nothing else")
	below(["bulwark", "billman", "duelist"], {"billman": "w_long_bill"})
	s = fight()
	ok(int(one(s, "billman").st.might) == 1 and int(one(s, "bulwark").block) == 4 and int(one(s, "billman").block) == 0 and int(one(s, "duelist").block) == 0, "Long Bill: 1 Might, and only the hero in front has 4 Block")
	below(["bulwark", "billman", "duelist"], {"billman": "w_gate_hook"})
	s = fight()
	ok(int(one(s, "billman").st.might) == 2 and int(one(s, "bulwark").block) == 4 and int(one(s, "billman").block) == 4 and int(one(s, "duelist").block) == 0, "Gate Hook: 2 Might, 4 Block to him and to the hero in front")
	below(["billman", "bulwark"], {"billman": "w_gate_hook"})
	s = fight()
	ok(int(one(s, "billman").block) == 4 and int(one(s, "bulwark").block) == 0, "in rank I nobody stands in front: only his own Block")

func pursuivant() -> void:
	var might := {"w_worm_eaten_arbalest": 0, "w_horn_bow": 1, "w_witch_finders_bow": 2}
	for id in might:
		below(["bulwark", "pursuivant"], {"pursuivant": id})
		var s := fight()
		var p := one(s, "pursuivant")
		ok(int(p.st.spanned) == 1 and int(p.spanned_start) == 1 and int(p.st.might) == might[id], "%s: the fight begins with the bow Spanned, %d Might" % [Run.C.gear[id].name, might[id]])
		act(s, p, "pv_quarrel", s.enemies[0].id)
		ok(int(p.st.spanned) == 0 and int(s.enemies[0].hp) < int(s.enemies[0].max_hp), "and the first Shot needs no Span")
	below(["bulwark", "pursuivant"])
	var none := fight()
	ok(int(one(none, "pursuivant").st.spanned) == 0, "with no weapon the bow comes slack, as before")
	# the first Shot's Pierce: 1 more than the same Shot with the Horn Bow and 1 more Might, and it waits for a later round
	var took := []
	for id in ["w_horn_bow", "w_witch_finders_bow"]:
		below(["bulwark", "pursuivant"], {"pursuivant": id})
		var s := fight()
		var p := one(s, "pursuivant")
		p.st.might = 0
		next_round(s)
		p.st.might = 0
		var row := []
		for i in 2:
			p.st.spanned = 1
			var hp: int = s.enemies[1].hp
			act(s, p, "pv_quarrel", s.enemies[0].id)
			row.append(hp - int(s.enemies[1].hp))
		took.append(row)
	ok(took[1][0] == took[0][0] + 1 and took[1][1] == took[0][1], "Witch-Finder's Bow: the first Shot of the fight has Pierce 1 more, the second does not, and it keeps until round 2 %s" % [took])

func vessel() -> void:
	var seen := {}
	var same := true
	for sd in range(1, 41):
		below(["bulwark", "vessel"], {"vessel": "w_tin_ewer"})
		var a := held(one(fight(sd), "vessel"))
		var b := held(one(fight(sd), "vessel"))
		same = same and a == b
		if a.size() != 1 or a[0][1] != 1:
			same = false
		seen[a[0][0]] = true
	ok(same, "Tin Ewer: 1 stack of one course, the same for every player who has the same fight")
	ok(seen.size() == 6, "and over many fights every course comes (%d of 6)" % seen.size())
	below(["bulwark", "vessel"], {"vessel": "w_chrism_jar"})
	var v := one(fight(), "vessel")
	ok(held(v).size() == 1 and held(v)[0][1] == 2 and int(v.block) == 4, "Chrism Jar: 2 stacks of one course, 4 Block")
	var good := true
	below(["bulwark", "vessel"], {"vessel": "w_empty_monstrance"})
	for sd in range(1, 21):
		v = one(fight(sd), "vessel")
		good = good and held(v).size() == 3 and held(v).all(func(x): return x[1] == 1) and int(v.block) == 6
	ok(good, "Empty Monstrance: 1 stack each of three different courses, 6 Block")
	ok(one(fight(), "bulwark").held.values().all(func(n): return int(n) == 0), "nobody else holds anything")

func relics() -> void:
	below(["bulwark", "billman"], {}, ["rl_boarding_grapnel", "rl_eel_spear"])
	var s := fight()
	var b := one(s, "billman")
	act(s, b, "bm_hook", s.enemies[1].id)
	ok(int(b.block) == 4 and s.enemies.any(func(e): return int(e.st.bleed) == 1), "a pull: Boarding Grapnel gives 4 Block, Eel-Spear lays 1 Bleed on the foe")
	act(s, b, "bm_hook", s.enemies[2].id)
	ok(int(b.block) == 4 and s.enemies.reduce(func(n, e): return n + int(e.st.bleed), 0) == 2, "a second pull that round: no more Block, 1 Bleed again")
	Combat._exec(s, b, {"name": "t", "cat": "physical", "fx": [{"t": "push", "n": 1}]}, [s.enemies[0]], {"x": 0, "half": false, "prime": 0}, false)
	Combat._exec(s, one(s, "bulwark"), {"name": "t", "cat": "physical", "fx": [{"t": "pull", "n": 1}]}, [s.enemies[1]], {"x": 0, "half": false, "prime": 0}, false)
	ok(s.enemies.reduce(func(n, e): return n + int(e.st.bleed), 0) == 2, "a push is no pull, and another hero's pull is not the Billman's")
	next_round(s)
	b.block = 0
	act(s, b, "bm_hook", s.enemies[1].id)
	ok(int(b.block) == 4, "the next round pays again")
	below(["bulwark", "pursuivant"], {"pursuivant": "w_horn_bow"}, ["rl_windlass_crank", "rl_splintered_pavise"])
	s = fight()
	var p := one(s, "pursuivant")
	ok(int(p.block) == 0 and int(p.st.shot_dmg_fight) == 0, "a bow brought Spanned was not Spanned here: no relic answers it")
	act(s, p, "pv_windlass")
	ok(int(p.block) == 0, "nor does a Span the bow has no room for")
	p.st.spanned = 0
	act(s, p, "pv_windlass")
	ok(int(p.block) == 3 and int(p.st.shot_dmg_fight) == 3, "a Span: Splintered Pavise gives 3 Block, Windlass Crank 3 more on the next Shot")
	p.st.spanned = 0
	act(s, p, "pv_windlass")
	ok(int(p.block) == 6 and int(p.st.shot_dmg_fight) == 3, "a second Span that round: 3 Block again, no more damage")
	next_round(s)
	ok(int(p.st.shot_dmg_fight) == 3, "and the damage waits for the Shot, whatever round it comes in")

## Everything the others' weapons pass through.
func ways() -> void:
	below(["billman", "pursuivant", "vessel"], {}, [])
	Run.meta.unlocked += ["billman", "pursuivant", "vessel"]
	var all: Array = NINE.values().reduce(func(a, b): return a + b, [])
	var seen := {}
	for i in 1500:
		seen[Run.gear_drop(["foe", "elite", "boss"][i % 3]).id] = true
	ok(all.all(func(id): return seen.has(id)), "each of the nine is found after fights, in caches and at events")
	var sold := {}
	var stalls := {}
	Run.r.gold = 9999
	for i in 160:
		Run.node(Run.r.at).erase("stock")
		for g in Run.merchant_stock().gear:
			sold[g.item.id] = true
		if i < 90:
			Abbey.refresh_stocks()
			for g in Run.meta.stock.gear:
				stalls[g.item.id] = true
	ok(all.all(func(id): return sold.has(id)), "the merchant below sells them")
	ok(all.filter(func(id): return stalls.has(id)).size() >= 8, "Brother Fenn sells them to an abbey with these callings (%d of 9 in 90 stocks)" % all.filter(func(id): return stalls.has(id)).size())
	var offered := {}
	for i in 1500:
		offered[Run.relic_drop()] = true
	ok(FOUR.keys().all(func(id): return offered.has(id)), "the four relics are offered to a company with these callings")
	# the satchel: on, off, across; only on their own hands
	var h: Dictionary = Run.r.heroes[0]
	var wrong := []
	for k in NINE:
		var own: Dictionary = Run.r.heroes.filter(func(x): return x.key == k)[0]
		for id in NINE[k]:
			var it := {"id": id, "runes": []}
			Run.r.stash = [it]
			for x in Run.r.heroes:
				if Run.can_wear(x, it) != (x.key == k):
					wrong.append([id, x.key])
			Run.equip(own, it)
			if own.gear.weapon != it or not Run.r.stash.is_empty():
				wrong.append([id, "not put on"])
			for i in int(Run.C.gear[id].sockets):
				Run.r.runes = ["r_wrath"]
				Run.socket_rune(own, "weapon", "r_wrath")
			if own.gear.weapon.runes.size() != int(Run.C.gear[id].sockets):
				wrong.append([id, "runes"])
			Run.take_off(own, "weapon")
			if not own.gear.weapon.is_empty() or Run.r.stash.size() != 1:
				wrong.append([id, "not taken off"])
	ok(wrong.is_empty(), "put on, runes set, taken off, and only by whom they are for %s" % [wrong])
	# the save
	Run.r.stash = []
	Run.r.relics = FOUR.keys()
	for k in NINE:
		Run.r.heroes.filter(func(x): return x.key == k)[0].gear.weapon = {"id": NINE[k][2], "runes": ["r_wrath"], "temper": 1}
	Run.save()
	var before := JSON.stringify(Run.r)
	Run.r = {}
	Run.load_run()
	ok(JSON.stringify(Run.r) == before, "a save and a load leave them as they were")
	# turning back: what was put on below is a find, and one find comes home
	var finds := Run.finds().filter(func(f): return f.kind == "relic").map(func(f): return f.id)
	ok(FOUR.keys().all(func(id): return finds.has(id)), "the relics count among what was found below")
	Run.r.stash = [{"id": "w_gate_hook", "runes": []}]
	var i := -1
	for f in Run.finds():
		i += 1
		if f.kind == "gear" and f.item.id == "w_gate_hook":
			break
	Run.abandon(i)
	ok(Run.r.stash.size() == 1 and Run.r.stash[0].id == "w_gate_hook", "a company that turns back may bring one of them home")
	# the smithy, the armoury, Brother Fenn's scales
	Run.meta.ostia = 9999
	Run.meta.runes = ["r_wrath"]
	var odd := []
	for id in all:
		var it := {"id": id, "runes": []}
		var own: Dictionary = Run.meta.roster.filter(func(x): return x.key == Run.C.gear[id].cls)[0]
		var might := int(Run.stats(own).get("might", 0))
		Run.meta.armoury.append(it)
		Abbey.temper(it)
		Abbey.temper(it)
		if int(Run.C.gear[id].sockets) < 2:
			Abbey.cut_socket(it)
		Abbey.set_rune(it, "r_wrath")
		Abbey.equip(own, it)
		if int(Run.stats(own).get("might", 0)) != might + 2 + 1 + int(Run.C.gear[id].stats.get("might", 0)):
			odd.append([id, Run.stats(own)])
		Abbey.strip_rune(it, 0)
		Abbey.unequip(own, "weapon")
		var purse: int = Run.meta.ostia
		Abbey.sell(it)
		if int(Run.meta.ostia) <= purse or Run.meta.armoury.has(it):
			odd.append([id, "not sold"])
	ok(odd.is_empty(), "tempered twice, a socket cut, a rune set and prised out, worn, hung back and sold %s" % [odd])

## The Vessel is the game's secret: until it has come, nothing made for it is found or sold.
func secret() -> void:
	below(["bulwark", "duelist"])
	Run.meta.unlocked = []
	Run.playtest_override = 0
	var told := []
	for i in 1200:
		var id: String = Run.gear_drop(["foe", "elite", "boss"][i % 3]).id
		if NINE.vessel.has(id):
			told.append(id)
	for i in 60:
		Abbey.refresh_stocks()
		for q in Run.meta.stock.relics:
			if String(Run.C.relics[q.id].get("cls", "")) == "vessel":
				told.append(q.id)
	ok(told.is_empty(), "before the Vessel has come, nothing of its own is found or sold %s" % [told])
	Run.playtest_override = -1
