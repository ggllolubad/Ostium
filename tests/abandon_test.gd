extends SceneTree
# Turning back (Cole, 2026-12-10): abandoning a descent always costs more than finishing it. Between rooms one find
# comes home; out of a fight it is a rout, with the foes' blows landing first and nothing found coming home.
var fails := 0
func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

## A fresh abbey and a Hunt begun, with finds in the pack: two pieces of gear, a rune and a relic not carried down.
func begin(seed: int) -> void:
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.r = {}
	Run.meta_load()
	Abbey.start_descent("hunt", "drowned", seed)
	var gear_ids: Array = Run.C.gear.keys()
	Run.r.stash = [{"id": gear_ids[0], "runes": []}, {"id": gear_ids[1], "runes": []}]
	Run.r.runes = [Run.C.runes.keys()[0]]
	Run.r.relics = [Run.C.relics.keys()[0]]
	Run.r.gold = 200
	Run.save()

func roster_hero(i: int) -> Dictionary:
	return Abbey.hero(int(Run.r.heroes[i].id))

func _init() -> void:
	SaveIO.dir = "user://test_saves_abandon"
	var ab: Dictionary = Abbey.A.abandon

	# ---- between rooms: one find of the player's choice comes home
	begin(5)
	ok(not Run.in_fight(), "between rooms a descent is not in a fight")
	var found := Run.finds()
	ok(found.size() == 4, "the finds are the two pieces of gear, the rune and the relic (%d)" % found.size())
	var stress0: int = int(Run.r.heroes[0].stress)
	var ostia0: int = int(Run.meta.ostia)
	var armoury0: int = Run.meta.armoury.size()
	var runes0: int = Run.meta.runes.size()
	var relics0: int = Run.meta.relics.size()
	ok(Run.abandon(1), "the descent is given up, keeping the second find")
	ok(String(Run.r.outcome) == "abandoned" and not bool(Run.r.rout), "it ends as abandoned, not as a rout")
	ok(int(Run.r.heroes[0].stress) == min(200, stress0 + int(ab.stress)), "each hero takes the turning-back stress (%d)" % int(ab.stress))
	ok(Run.r.stash.size() == 1 and String(Run.r.stash[0].id) == String(found[1].item.id), "the chosen piece is the only gear left in the pack")
	ok(Run.r.runes.is_empty() and Run.r.relics.is_empty(), "the rune and the relic are left behind")
	Run.end_run()
	ok(Run.meta.armoury.size() == armoury0 + 1, "one piece reaches the armoury")
	ok(Run.meta.runes.size() == runes0 and Run.meta.relics.size() == relics0, "no rune and no relic reach the abbey")
	var gold_ostia := int(int(200 / int(Abbey.A.gold_rate)) * float(ab.gold_mult))
	ok(int(Run.meta.ostia) - ostia0 <= gold_ostia + 4 * 13, "the gold is melted at half rate (%d ostia for 200 gold)" % gold_ostia)
	ok(not SaveIO.exists(Run.run_path()), "the descent's save is closed")

	# ---- keeping nothing
	begin(6)
	ok(Run.abandon(-1) and Run.r.stash.is_empty() and Run.r.runes.is_empty() and Run.r.relics.is_empty(), "with nothing chosen, nothing comes home")
	Run.end_run()

	# ---- gear put on below is a find; the kit a hero set out in stays theirs
	begin(7)
	var h0: Dictionary = Run.r.heroes[0]
	var start_weapon: Dictionary = h0.gear.weapon.duplicate(true)
	var slot_item := {"id": "", "runes": []}
	for gid in Run.C.gear:
		var g: Dictionary = Run.C.gear[gid]
		if String(g.slot) == "weapon" and (g.cls == null or String(g.cls) == String(h0.key)) and (start_weapon.is_empty() or gid != String(start_weapon.id)):
			slot_item.id = gid
			break
	Run.r.stash = [slot_item]
	Run.equip(h0, slot_item)
	ok(String(h0.gear.weapon.id) == String(slot_item.id), "a found weapon is put on below")
	ok(Run.finds().filter(func(f): return String(f.kind) == "gear").is_empty(), "a hero's own piece lying in the pack is not a find")
	Run.abandon(-1)
	ok(var_to_str(h0.gear.weapon) == var_to_str(start_weapon), "turning back, the hero has the weapon they set out with")
	ok(Run.r.stash.is_empty(), "and the found weapon is left behind")
	Run.end_run()

	# ---- out of a fight: a rout
	begin(8)
	var setup := Run.combat_setup()
	var s := Combat.new_state_run(setup, ["thrall", "thrall"], 3)
	Combat.start_round(s)
	s.heroes[0].hp = 0
	s.heroes[0].deaths_door = true   # the front hero is already at Death's Door when the company runs
	s.heroes[0].grit = 9
	var back: Dictionary = s.heroes[-1]
	var back_i: int = int(back.run_index)
	var back_hp: int = int(back.hp)
	var front_i: int = int(s.heroes[0].run_index)
	Run.save_fight(0, s, [])
	ok(Run.in_fight(), "a saved fight makes turning back a rout")
	stress0 = int(Run.r.heroes[back_i].stress)
	armoury0 = Run.meta.armoury.size()
	ok(Run.abandon(0), "the company breaks and runs")
	ok(bool(Run.r.rout) and not Run.r.has("fight"), "it is a rout and the fight is gone from the save")
	ok(Run.r.stash.is_empty() and Run.r.runes.is_empty() and Run.r.relics.is_empty(), "nothing found comes home from a rout, whatever was chosen")
	ok(int(Run.r.heroes[back_i].stress) >= min(200, stress0 + int(ab.rout_stress)), "each hero takes the rout's stress (%d)" % int(ab.rout_stress))
	ok(bool(Run.r.heroes[front_i].get("routed", false)), "the hero at Death's Door is carried out")
	var front_id: int = int(Run.r.heroes[front_i].id)
	Run.end_run()
	ok(int(Abbey.hero(front_id).get("shattered", 0)) == int(ab.rout_shattered), "and comes home Shattered for %d descent" % int(ab.rout_shattered))
	ok(Run.meta.armoury.size() == armoury0, "no gear reaches the armoury")

	# ---- the foes' shown blows land as the company flees
	begin(9)
	setup = Run.combat_setup()
	s = Combat.new_state_run(setup, ["thrall"], 3)
	Combat.start_round(s)
	var victim: Dictionary = Combat.victim_of(s, s.enemies[0])
	var it: Dictionary = Combat.intent_of(s.enemies[0])
	var hits: bool = String(it.kind) == "attack" and not victim.is_empty()
	var v_i: int = int(victim.get("run_index", 0))
	var v_hp: int = int(victim.get("hp", 0))
	var v_block: int = int(victim.get("block", 0))
	Run.save_fight(0, s, [])
	Run.abandon()
	ok(not hits or int(Run.r.heroes[v_i].hp) < v_hp or v_block > 0, "the foe's shown attack lands on the fleeing company (%d -> %d HP)" % [v_hp, int(Run.r.heroes[v_i].hp)])
	Run.end_run()

	# ---- no vow pays on a descent given up
	begin(10)
	Run.r.asc = ["a_food", "a_light", "a_stress"]
	Run.r.elites_won = 2   # so the descent has Ostia of its own for a vow to multiply
	var plain: int = 4 * Run.current_layer() + 20 * int(Run.r.elites_won)
	var debts := 0   # what the heroes' own reasons pay on coming home, vows or none
	for h in Run.r.heroes:
		debts += int(Abbey.A.reasons.get(h.get("reason", ""), {}).get("ostia", 0))
	var before: int = int(Run.meta.ostia)
	Run.r.gold = 0
	ok(Run.vow_mult("ostia") > 1.0, "three vows would raise a finished descent's Ostia")
	Run.abandon(-1)
	var paid: int = Run.end_run()
	var want: int = int(round(plain * float(ab.ostia_mult))) + debts
	ok(paid == want and int(Run.meta.ostia) - before == paid, "but add nothing to an abandoned descent's (%d, expected %d)" % [paid, want])

	print("FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
