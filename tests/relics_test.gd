extends SceneTree
# The ten relics of the second relic brief (2026-12-10): each does what its text says in a fight built from a real run setup.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func fight(relics: Array) -> Dictionary:
	Run.r.relics = relics.duplicate()
	var s := Combat.new_state_run(Run.combat_setup(), ["barrow_draugr", "barrow_draugr", "barrow_draugr"], 7)
	Combat.start_round(s)
	return s

func _init() -> void:
	SaveIO.dir = "user://test_saves"
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	var err := Abbey.start_descent("boss", "drowned", 4242)
	assert(err == "", err)
	for id in ["rl_censer_chain", "rl_smoked_glass", "rl_whetstone_psalter", "rl_knotted_cord", "rl_thurible", "rl_warding_salt",
			"rl_barbed_rosary", "rl_door_wedge", "rl_tithe_box", "rl_beggars_bowl"]:
		ok(Run.C.relics.has(id) and ResourceLoader.exists("res://assets/art/icons/%s.png" % id), "%s is in the pool with its icon" % id)
	var base := fight([])
	var n: int = base.heroes.size()
	var all := func(s: Dictionary, f: Callable) -> bool:
		return s.heroes.all(f)
	ok(all.call(fight(["rl_censer_chain"]), func(h): return h.st.thrift == 1), "Censer Chain: each hero has 1 Thrift (first card costs 1 less)")
	ok(all.call(fight(["rl_smoked_glass"]), func(h): return h.st.dodge == 1), "Smoked Glass: 1 Dodge")
	ok(all.call(fight(["rl_whetstone_psalter"]), func(h): return h.st.empower == 4), "Whetstone Psalter: Empower 4 on the first hit")
	var kc := fight(["rl_knotted_cord"])
	ok(range(n).all(func(i): return kc.heroes[i].grit == base.heroes[i].grit + 1), "Knotted Cord: 1 more Grit")
	ok(fight(["rl_thurible"]).prime == base.prime + n, "Thurible: Prime 1 per hero")
	var ws := fight(["rl_warding_salt"])
	ok(range(n).all(func(i): return ws.heroes[i].ward == base.heroes[i].ward + 1), "Warding Salt: 1 Ward in round 1")
	ok(all.call(fight(["rl_barbed_rosary"]), func(h): return h.st.riposte == 2), "Barbed Rosary: 2 Riposte")
	# Door Wedge: Block from round 1 is still there in round 2 and gone in round 3; without it, it is gone in round 2
	var dw := fight(["rl_door_wedge"])
	for h in dw.heroes: h.block = 6
	Combat.start_round(dw)
	ok(dw.heroes.all(func(h): return h.block == 6), "Door Wedge: round 1 Block kept into round 2")
	Combat.start_round(dw)
	ok(dw.heroes.all(func(h): return h.block == 0), "Door Wedge: gone in round 3")
	var nb := fight([])
	for h in nb.heroes: h.block = 6
	Combat.start_round(nb)
	ok(nb.heroes.all(func(h): return h.block == 0), "without it, round 1 Block is gone in round 2")
	var tb := fight(["rl_tithe_box"])
	ok(tb.energy == base.energy + 2, "Tithe Box: +2 vigour on round 1")
	ok(range(n).all(func(i): return tb.heroes[i].stress == base.heroes[i].stress + 5), "Tithe Box: 5 stress")
	Run.r.relics = ["rl_beggars_bowl"]
	ok(is_equal_approx(Run.gold_mult(), 1.4), "Beggar's Bowl: 40% more gold")
	ok(int(Run.combat_setup().stress_res) == -10, "Beggar's Bowl: 10% more stress")
	var bb := Combat.new_state_run(Run.combat_setup(), ["barrow_draugr"], 7)
	Combat.start_round(bb)
	var h0: Dictionary = bb.heroes[0]
	var st0: int = h0.stress
	Combat._exec(bb, h0, {"name": "t", "cat": "physical", "fx": [{"t": "stress", "n": 10}]}, [h0], {"x": 0, "half": false, "prime": 0}, false)
	ok(h0.stress - st0 == 11, "Beggar's Bowl: 10 stress lands as 11")
	print("relics: %d failed" % fails)
	quit(1 if fails > 0 else 0)
