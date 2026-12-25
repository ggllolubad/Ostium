extends SceneTree
# The relic set of 2026-12-16 (79 relics after Cole's balance review): each does what its text says, in fights built
# from a real run setup, plus the run-side relics, the drop rules (tiers, hoard-only, calling relics) and Drown's
# Tenacity rule.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func fight(relics: Array, foes := ["barrow_draugr", "barrow_draugr", "barrow_draugr"]) -> Dictionary:
	Run.r.relics = relics.duplicate()
	var s := Combat.new_state_run(Run.combat_setup(), foes, 7)
	Combat.start_round(s)
	return s

func act(s: Dictionary, actor: Dictionary, fx: Array, t: Dictionary) -> void:
	Combat._exec(s, actor, {"name": "t", "cat": "physical", "fx": fx}, [t], {"x": 0, "half": false, "prime": 0}, false)

func bare(s: Dictionary) -> void:
	for u in s.heroes + s.enemies:
		u.armor = 0
		u.plate = 0
		u.block = 0
		u.st.dodge = 0
		u.st.might = 0
		u.st.hex = 0
		u.resist = {}
		for e in Data.ELEMENTS:
			u.elements[e] = 0

func _init() -> void:
	SaveIO.dir = "user://test_saves"
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	var err := Abbey.start_descent("boss", "drowned", 4242)
	assert(err == "", err)
	# ---- data
	var R: Dictionary = Run.C.relics
	ok(R.size() == 107, "107 relics (24 + 79 + the four of 2026-12-24): %d" % R.size())
	ok(R.values().all(func(v): return String(v.get("tier", "")) in ["C", "U", "R", "H"] and String(v.get("text", "")) != ""), "every relic has a tier and text")
	var worlds := {}
	for id in R:
		if String(R[id].get("hoard", "")) != "":
			worlds[String(R[id].hoard)] = true
	ok(worlds.size() == 15 and Data.STORY.order.all(func(w): return worlds.has(w)), "one hoard relic for each of the 15 worlds")
	ok(UiStyle.icon("rl_lodestone") != null, "a relic not yet drawn shows the placeholder icon")
	# ---- drops: never a hoard relic, a calling relic only with that calling, weighted by tier
	var keys := {}
	for h in Run.r.heroes:
		keys[String(h.key)] = true
	Run.r.relics = []
	var seen := {}
	for i in 400:
		var id := Run.relic_drop()
		seen[id] = int(seen.get(id, 0)) + 1
	ok(seen.keys().all(func(id): return String(R[id].get("hoard", "")) == ""), "relic drops never give a hoard relic")
	ok(seen.keys().all(func(id): return String(R[id].get("cls", "")) == "" or keys.has(String(R[id].cls))), "calling relics drop only with their calling")
	var by := {"C": 0, "U": 0, "R": 0}
	for id in seen:
		by[String(R[id].tier)] += int(seen[id])
	ok(by.C > by.U and by.U > by.R, "drops lean on Common, then Uncommon, then Rare: %s" % str(by))
	# ---- foes as they enter
	var base := fight([])
	bare(base)
	var gt := fight(["rl_gamblers_teeth"])
	ok(gt.enemies.all(func(e): return int(e.st.might) == int(base.enemies[0].st.might) + 2 or int(e.st.might) >= 2), "Gambler's Teeth: every foe has 2 Might")
	ok(gt.energy == fight([]).energy + 1, "Gambler's Teeth: +1 vigour every round")
	ok(fight(["rl_rush_poppet"]).enemies.all(func(e): return int(e.st.hex) >= 2), "Rush Poppet: every foe begins with 2 Hex")
	ok(fight(["rl_weathervane"]).enemies.all(func(e): return Combat.elements_on(e) >= 1), "Weathervane: every foe begins with a course")
	# ---- round flow
	var hc := fight(["rl_hour_candle"])
	var e1: int = hc.energy
	Combat.start_round(hc)
	Combat.start_round(hc)
	ok(hc.energy == e1 + 2, "Notched Hour-Candle: +2 vigour on round 3")
	var ih := fight(["rl_iron_hinge"])
	ih.heroes[0].block = 6
	ih.heroes[0].st.fortify = 1
	Combat.start_round(ih)
	ok(ih.heroes[0].block == 9, "Iron Hinge: Fortified Block grows by 3")
	var pb := fight(["rl_plumb_bob"])
	pb.heroes[0].block = 6
	pb.heroes[1].block = 6
	pb.heroes[1].moved = true
	Combat.end_round(pb)
	Combat.start_round(pb)
	ok(pb.heroes[0].block == 3 and pb.heroes[1].block == 0, "Mason's Plumb-Bob: half kept when the hero did not move")
	var wc := fight(["rl_water_clock"])
	for h in wc.heroes: h.block = 0
	wc.prime = 6
	Combat.start_round(wc)
	ok(wc.heroes.all(func(h): return h.block == 4), "Water-Clock: 1 Block per unspent Prime, up to 4")
	var rh := fight(["rl_rearguard_horn"])
	ok(int(rh.heroes[-1].st.dodge) >= 1, "Rearguard Horn: the last rank has Dodge")
	var ct := fight(["rl_cutpurses_thimble"])
	ok(ct.heroes[0].hand.size() == fight([]).heroes[0].hand.size() + 1, "Cutpurse's Thimble: rank I draws 1 more")
	# ---- round end
	var wr := fight(["rl_wall_rivet"])
	bare(wr)
	wr.heroes[0].block = 30
	var hp0: int = wr.enemies[0].hp
	Relics.round_end(wr)
	ok(wr.heroes[0].block == 18 and wr.enemies[0].hp == hp0 - 12, "Wall Rivet: spends half the Block, up to 12, as damage")
	var cc := fight(["rl_copper_coil"])
	bare(cc)
	cc.enemies[0].elements.lightning = 3
	hp0 = cc.enemies[0].hp
	Relics.round_end(cc)
	ok(cc.enemies[0].hp == hp0 - 3, "Copper Coil: Static ticks at round end")
	var ts := fight(["rl_tally_stick"])
	ts.vigour_left = 2
	ts.banked = 0
	ts.bonus_energy = 0
	Relics.round_end(ts)
	ok(ts.bonus_energy == 1, "Tally Stick: 1 unspent vigour carries over")
	# ---- hits
	var hb := fight([])
	bare(hb)
	var mc := fight(["rl_martyrs_chain"])
	bare(mc)
	ok(Combat._attack(mc, mc.heroes[0], mc.enemies[0], 5, true, {}) == Combat._attack(hb, hb.heroes[0], hb.enemies[0], 5, true, {}) + 3, "Martyr's Chain: hits deal 3 more")
	var before: int = mc.heroes[0].hp
	mc.heroes[0].hp -= 5
	Combat._heal(mc, mc.heroes[0], 4)
	ok(mc.heroes[0].hp == before - 5, "Martyr's Chain: no healing in fights")
	var la := fight(["rl_lead_ampoule"])
	bare(la)
	la.enemies[0].elements.toxin = 9
	hb.enemies[0].elements.toxin = 9
	ok(Combat._attack(la, la.enemies[0], la.heroes[0], 6, true, {}) < Combat._attack(hb, hb.enemies[0], hb.heroes[0], 6, true, {}), "Lead Ampoule: a foe with 9 Toxin hits for less")
	var dr := fight(["rl_drum_of_the_charge"])
	bare(dr)
	dr.heroes[0].st.momentum = 8
	dr.enemies[0].block = 20
	ok(Combat._attack(dr, dr.heroes[0], dr.enemies[0], 5, true, {}) == 5, "Drum of the Charge: hits go past Block at 8 Momentum")
	var gd := fight(["rl_grave_dirt_locket"])
	bare(gd)
	gd.heroes[0].deaths_door = true
	ok(Combat._attack(gd, gd.heroes[0], gd.enemies[0], 10, true, {}) == 15, "Grave-Dirt Locket: 50% more at Death's Door")
	var cp := fight(["rl_cracked_prism"])
	bare(cp)
	for el in ["fire", "frost", "water"]:
		cp.enemies[0].elements[el] = 1
	var cpd := Combat._attack(cp, cp.heroes[0], cp.enemies[0], 8, true, {})
	ok(cpd >= 9, "Cracked Prism: more damage to a foe with 3 courses (%d from 8, Weaken counted)" % cpd)
	var bm := fight(["rl_black_mirror_shard", "rl_scolds_bridle"])
	bare(bm)
	bm.heroes[0].block = 50
	Combat._attack(bm, bm.enemies[0], bm.heroes[0], 4, true, {})
	ok(int(bm.enemies[0].st.doom) == 3 and int(bm.enemies[0].elements.frost) == 1, "Black Mirror Shard and Scold's Bridle: a blow stopped by Block")
	Combat._attack(bm, bm.enemies[1], bm.heroes[0], 4, true, {})
	ok(int(bm.enemies[1].st.doom) == 0, "Black Mirror Shard: once each round")
	# ---- statuses
	var bh := fight(["rl_butchers_hook"])
	bare(bh)
	bh.enemies[0].st.mark = 1
	act(bh, bh.heroes[0], [{"t": "status", "s": "bleed", "n": 2}], bh.enemies[0])
	ok(int(bh.enemies[0].st.bleed) == 3, "Butcher's Hook: Bleed on a Marked foe adds 1")
	var tsn := fight(["rl_toad_stone"])
	tsn.enemies[0].st.hex = 6
	ok(Combat.marked(tsn, tsn.enemies[0]) == 1 and Combat.marked(fight([]), fight([]).enemies[0]) == 0, "Toad-Stone: 6 Hex counts as Marked")
	var gk := fight(["rl_rusted_gate_key"])
	var b0: int = gk.heroes[0].block
	act(gk, gk.heroes[0], [{"t": "status", "s": "taunt", "n": 1}], gk.heroes[0])
	ok(gk.heroes[0].block == b0 + 4, "Rusted Gate Key: Taunt brings 4 Block")
	var sg := fight(["rl_sundial_gnomon"])
	sg.enemy_queue = [sg.enemies[0].id]
	sg.enemies[0].st.tenacity = 0
	Combat._delay(sg, sg.enemies[0], sg.heroes[0])
	ok(int(sg.enemies[0].st.vulnerable) == 1, "Sundial Gnomon: a Delayed foe is Vulnerable")
	var ap := fight(["rl_almanac_page"])
	var p0: int = ap.prime
	act(ap, ap.heroes[0], [{"t": "prime", "n": 1}], ap.heroes[0])
	act(ap, ap.heroes[0], [{"t": "prime", "n": 1}], ap.heroes[0])
	ok(ap.prime == p0 + 4, "Almanac Page: the first Prime is 2 more, once")
	var wb := fight(["rl_witch_bottle"])
	wb.heroes[0].st.bleed = 3
	var hex0: int = wb.enemies[0].st.hex
	act(wb, wb.heroes[1], [{"t": "cleanse", "n": 3}], wb.heroes[0])
	ok(int(wb.enemies[0].st.hex) == hex0 + 1, "Witch Bottle: a cleanse lays Hex on the foremost foe")
	# ---- deaths and Death's Door
	var lj := fight(["rl_leech_jar", "rl_gallows_thread", "rl_ash_cross"])
	for h in lj.heroes:
		h.hp = 10
		h.stress = 20
	lj.enemies[0].st.bleed = 2
	Combat._kill(lj, lj.enemies[0])
	ok(lj.heroes.all(func(h): return h.hp == 12 and h.stress == 18), "Leech Jar and Pilgrim's Ash Cross: a bleeding foe dies")
	ok(lj.enemies.all(func(e): return int(e.st.doom) == 2), "Gallows Thread: the others gain 2 Doom")
	var hk := fight(["rl_hangmans_knot"])
	hk.bonus_energy = 0
	for i in 3:
		hk.enemies[i].hp = 3
	for i in 3:
		if hk.outcome == "":
			act(hk, hk.heroes[0], [{"t": "execute", "n": 5}], hk.enemies[0])
	ok(hk.bonus_energy == 2, "Hangman's Knot: 1 vigour an Execute, up to 2 a round")
	var cn := fight(["rl_coffin_nail", "rl_last_rites_oil"])
	for h in cn.heroes: h.stress = 30
	var m0: int = cn.heroes[0].st.might
	Combat._lose_hp(cn, cn.heroes[0], 9999)
	ok(cn.heroes[1].stress == 20, "Last Rites Oil: the others shed 10 stress")
	Combat._heal(cn, cn.heroes[0], 5)
	Combat._lose_hp(cn, cn.heroes[0], 9999)
	Combat._heal(cn, cn.heroes[0], 5)
	ok(int(cn.heroes[0].st.might) == m0 + 2, "Coffin Nail: 2 Might, the first time only")
	# ---- movement
	var rp := fight(["rl_rope_pin", "rl_spurred_boot"])
	var rb0: int = rp.heroes[0].block
	act(rp, rp.heroes[0], [{"t": "swap"}], rp.heroes[1])
	ok(rp.heroes[1].block == rb0 + 3, "Rope Pin: a Swap gives both 3 Block")
	var back: Dictionary = rp.heroes[-1]
	var mg0: int = back.st.might
	act(rp, back, [{"t": "advance", "n": 1}], back)
	act(rp, back, [{"t": "advance", "n": 1}], back)
	ok(int(back.st.might) == mg0 + 1, "Spurred Boot: 1 Might, once a round")
	# ---- exhaust
	var ex := fight(["rl_ash_urn", "rl_bone_dice", "rl_charnel_lamp"])
	ex.bonus_energy = 0
	var eb0: int = ex.heroes[0].block
	Relics.exhausted(ex, ex.heroes[0], 1, 0)
	Relics.exhausted(ex, ex.heroes[0], 2, 1)
	ok(ex.heroes[0].block == eb0 + 6 and ex.bonus_energy == 1 and ex.heroes[0].bonus_draw == 1, "Ash Urn, Bone Dice and Charnel Lamp")
	# ---- Conjunctions
	var lo := fight(["rl_lodestone"])
	var lb0: int = lo.heroes[0].block
	Combat._reaction(lo, lo.heroes[0], lo.enemies[0], "fire", "water", 2)
	ok(lo.heroes[0].block == lb0 + 3, "Lodestone: 3 Block on a Conjunction")
	var one := fight([])
	bare(one)
	var tw := fight(["rl_twin_wick_candle"])
	bare(tw)
	var t1: int = one.enemies[0].hp
	var t2: int = tw.enemies[0].hp
	Combat._reaction(one, one.heroes[0], one.enemies[0], "fire", "water", 2)
	Combat._reaction(tw, tw.heroes[0], tw.enemies[0], "fire", "water", 2)
	ok(t2 - tw.enemies[0].hp > t1 - one.enemies[0].hp, "Twin-Wick Candle: the first Conjunction goes off twice")
	var tw2: int = tw.enemies[1].hp
	Combat._reaction(tw, tw.heroes[0], tw.enemies[1], "fire", "water", 2)
	ok(tw2 - tw.enemies[1].hp == t1 - one.enemies[0].hp, "Twin-Wick Candle: once a fight")
	var fe := fight([])
	Combat._reaction(fe, fe.enemies[1], fe.heroes[0], "fire", "water", 2)
	var lo2 := fight(["rl_lodestone"])
	var lb2: int = lo2.heroes[1].block
	Combat._reaction(lo2, lo2.enemies[1], lo2.heroes[0], "fire", "water", 2)
	ok(lo2.heroes[1].block == lb2, "Lodestone: a foe's Conjunction pays nothing")
	# ---- Drown and Tenacity
	var dn := fight([])
	dn.enemies[0].st.tenacity = 1
	Combat._reaction(dn, dn.heroes[0], dn.enemies[0], "void", "water", 3)
	ok(int(dn.enemies[0].st.silence) == 0, "Drown: Tenacity turns it away")
	dn.enemies[1].st.tenacity = 0
	Combat._reaction(dn, dn.heroes[0], dn.enemies[1], "void", "water", 3)
	ok(int(dn.enemies[1].st.silence) == 1, "Drown: silences a foe without Tenacity")
	Combat.choose_intents(dn)
	dn.enemy_queue = [dn.enemies[1].id]
	Combat._enemy_act(dn, dn.enemies[1].id)
	ok(int(dn.enemies[1].st.tenacity) == Combat.TENACITY_FOE, "Drown: the silenced foe gains Tenacity as it loses its action")
	# ---- hoard relics
	var sgn := fight(["rl_drowned_signet"])
	bare(sgn)
	for h in sgn.heroes: h.stress = 10
	var shp: int = sgn.enemies[0].hp
	Combat._reaction(sgn, sgn.heroes[0], sgn.enemies[0], "void", "water", 3)
	ok(sgn.enemies[0].hp == shp - 6 and sgn.heroes.all(func(h): return h.stress == 7), "The Drowned King's Signet: damage and stress shed")
	ok(Relics.zero_mult(fight(["rl_last_hours_hand"]), fight([]).heroes[0]) == 4, "The Last Hour's Hand: Absolute Zero at 4x")
	var bw := fight(["rl_black_wick"])
	bw.enemies[0].hollow = true
	ok(Relics.burn_tick(bw, bw.enemies[0], 4) == 6, "Black Wick: a Hollow foe's Burn deals 50% more")
	var ml := fight(["rl_mire_ladle"])
	Combat._reaction(ml, ml.heroes[0], ml.enemies[0], "toxin", "water", 2)
	ok(int(ml.hazards.enemy.values()[0]) == 5, "Mire Ladle: the pool lasts 5 rounds")
	# ---- run-side relics
	Run.r.relics = []
	var p100 := Run.shop_price(100)
	Run.r.relics = ["rl_fences_thumb_ring"]
	ok(Run.shop_price(100) == int(round(p100 * 0.8)), "Fence's Thumb-Ring: merchants 20% less")
	Run.r.relics = ["rl_moneylenders_scale"]
	ok(Run.shop_price(100) == int(round(p100 * 1.5)) and is_equal_approx(Run.gold_mult(), 2.0), "Moneylender's Scale: double gold, dearer merchants")
	Run.r.relics = ["rl_cork_bandolier"]
	ok(Run.belt_max() == int(Run.r.belt_max) + 1, "Cork Bandolier: the belt holds 1 more")
	Run.r.relics = ["rl_pry_bar_tip"]
	Run.r.supplies.tools = 0
	Run.hidden_cache()
	ok(not Run.gains.is_empty(), "Pry-Bar Tip: a cache opens without tools")
	Run.r.relics = ["rl_candle_stub"]
	var g0: int = Run.r.gold
	Run.shrine("prayer")
	ok(Run.r.gold == g0, "Shrine Candle Stub: prayer costs no gold")
	Run.r.relics = ["rl_field_kettle"]
	Run.r.supplies.food = 2
	var hh: Dictionary = Run.living()[0]
	hh.hp = 1
	Run.field_camp("rest")
	ok(hh.hp == 1 + int(Run.max_hp(hh) * 0.4), "Field Kettle: rest heals 40%")
	# ---- the hoard gives this world's relic first
	Run.r.relics = []
	Run.r.outcome = "victory"
	Run.meta.relics = {}
	Run.end_run()
	ok(String(Run.r.get("hoard_relic", "")) == "rl_drowned_signet", "the Drowned King's hoard gives his Signet first")
	print("relics2: %d failed" % fails)
	quit(1 if fails > 0 else 0)
