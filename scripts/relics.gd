class_name Relics
extends RefCounted
## The relics that act inside a fight beyond the plain "start" / "round" / "energy" effects in data/run.json
## (the relic set of 2026-12-16, design and balance review in the Docs "Ostium relics: the new set"). The run passes
## the company's relics into the fight as setup.relics; Combat calls the hooks below at the moments named. Numbers
## live here beside their rule. Every course a relic lays comes from no hero (NOBODY): it spends no Focus, feeds no
## Tithe and counts toward no unlock tally. Run-side relics (prices, camps, the map) are read in Run with Run.has_relic.

const NOBODY := {"side": "relic", "st": {"focus": 0}, "id": -1}

static func has(s: Dictionary, id: String) -> bool:
	return s.get("relics", []).has(id)

## Once per key per round (the round's trigger table is cleared at round start).
static func _once_round(s: Dictionary, key: String) -> bool:
	if s.triggers.has(key):
		return false
	s.triggers[key] = 1
	return true

## Once per key per fight.
static func _once_fight(s: Dictionary, key: String) -> bool:
	var f: Dictionary = s.get("relic_once", {})
	if f.has(key):
		return false
	f[key] = true
	s.relic_once = f
	return true

# ------------------------------------------------------------------ foes
## A foe enters the fight, at the start or summoned later: "every foe" relics reach it too.
static func foe_enters(s: Dictionary, e: Dictionary) -> void:
	if has(s, "rl_gamblers_teeth"):
		e.st.might += 2
	if has(s, "rl_rush_poppet"):
		e.st.hex += 2
	if has(s, "rl_weathervane"):
		var el: String = Data.ELEMENTS[Combat._rand(s) % Data.ELEMENTS.size()]
		Combat._apply_element(s, NOBODY, e, el, 1, "stable")

# ------------------------------------------------------------------ round flow
## Extra vigour for the round, added once the round's vigour is set.
static func round_vigour(s: Dictionary) -> int:
	var v := 0
	if has(s, "rl_gamblers_teeth"):
		v += 1
	if has(s, "rl_hour_candle") and int(s.round) >= 3 and int(s.round) % 3 == 0:
		v += 2
	return v

## A hero's Block as a new round opens (in place of clearing it). Fortified Block is kept and Iron Hinge adds to it;
## otherwise it clears, or half stays with Mason's Plumb-Bob when the hero neither moved nor was moved last round.
static func block_at_round(s: Dictionary, h: Dictionary, fortified: bool) -> int:
	if fortified:
		return int(h.block) + (3 if has(s, "rl_iron_hinge") and int(h.block) > 0 else 0)
	if has(s, "rl_plumb_bob") and not h.get("moved_last", true):
		return int(h.block) / 2
	return 0

## After the round's Block is settled and before cards are drawn.
static func round_start(s: Dictionary, prime_kept: int) -> void:
	if has(s, "rl_water_clock") and prime_kept > 0:
		for h in s.heroes:
			Combat._gain_block(s, h, min(prime_kept, 4))
	if has(s, "rl_rearguard_horn") and not s.heroes.is_empty():
		s.heroes[-1].st.dodge += 1
	if has(s, "rl_garden_seed"):
		for e in s.enemies.duplicate():
			if not e.dead and int(e.st.blight) > 0 and e.get("seeded", false):
				Combat._apply_element(s, NOBODY, e, "toxin", 1, "stable")

## Extra cards a hero draws at the round's start.
static func extra_draw(s: Dictionary, h: Dictionary) -> int:
	return 1 if has(s, "rl_cutpurses_thimble") and not s.heroes.is_empty() and s.heroes[0] == h else 0

## The round's end, after the rites and before the ticks: Wall Rivet, Copper Coil, Tally Stick.
static func round_end(s: Dictionary) -> void:
	if has(s, "rl_wall_rivet") and not s.enemies.is_empty():
		var best: Dictionary = {}
		for h in s.heroes:
			if not h.dead and int(h.block) > 0 and (best.is_empty() or int(h.block) > int(best.block)):
				best = h
		if not best.is_empty():
			var n: int = min(12, int(best.block) / 2)
			if n > 0:
				best.block -= n
				Combat._ev(s, {"t": "status", "unit": best.id, "text": "Wall Rivet"})
				Combat._hurt(s, best, s.enemies[0], n, {})
	if has(s, "rl_copper_coil"):
		for e in s.enemies.duplicate():
			if not e.dead and int(e.elements.lightning) > 0:
				Combat._static_tick(s, e)
	if has(s, "rl_tally_stick"):
		var kept: int = min(1, int(s.get("vigour_left", 0)) - int(s.get("banked", 0)))
		if kept > 0:
			s.bonus_energy += kept

## Retainer's Purse: the card a hero keeps over the round's end, beyond its Retain cards (its costliest, "" if none).
static func purse_keeps(s: Dictionary, h: Dictionary) -> String:
	if not has(s, "rl_retainers_purse"):
		return ""
	var best := ""
	for cid in h.hand:
		var c: Dictionary = Combat.card(cid)
		if c.get("kw", []).has("Retain") or c.get("kw", []).has("Temporary") or int(c.get("cost", 0)) < 0:
			continue
		if best == "" or int(c.cost) > int(Combat.card(best).cost):
			best = cid
	return best

# ------------------------------------------------------------------ cards and actions
static func wake_off(s: Dictionary) -> int:
	return 1 if has(s, "rl_pyre_tongs") else 0

## Cards a hero sends to its exhausted pile in one action (the played card and any given up to an Offer).
static func exhausted(s: Dictionary, h: Dictionary, n: int, before: int) -> void:
	if n <= 0 or h.is_empty():
		return
	if has(s, "rl_ash_urn"):
		Combat._gain_block(s, h, 2 * n)
	if has(s, "rl_charnel_lamp") and _once_round(s, "relic_lamp_%d" % int(h.id)):
		h.bonus_draw += 1
	if has(s, "rl_bone_dice") and before < 3 and before + n >= 3 and _once_round(s, "relic_dice"):
		s.bonus_energy += 1
		Combat._ev(s, {"t": "status", "unit": h.id, "text": "Bone Dice: +1 vigour next round"})

## Prime a relic adds to a card as it is played (Kindling Coal on Kindled cards).
static func card_prime(s: Dictionary, c: Dictionary) -> int:
	return 2 if has(s, "rl_kindling_coal") and c.get("kw", []).has("Kindled") else 0

## Fencer's Cuff: the Momentum a Finisher is about to spend, added to its first hit.
static func finisher_bonus(s: Dictionary, h: Dictionary, c: Dictionary) -> int:
	return int(h.st.momentum) if has(s, "rl_fencers_cuff") and c.get("kw", []).has("Finisher") else 0

## Whetted Spur: the first chained action each round gives a hero 1 more Momentum.
static func chained(s: Dictionary, h: Dictionary) -> void:
	if has(s, "rl_whetted_spur") and _once_round(s, "relic_spur_%d" % int(h.id)):
		Combat._add_status(s, h, h, "momentum", 1, true)

static func prime_bonus(s: Dictionary, actor: Dictionary) -> int:
	if has(s, "rl_almanac_page") and actor.get("side", "") == "hero" and _once_fight(s, "almanac"):
		return 2
	return 0

static func omen_bonus(s: Dictionary, actor: Dictionary) -> int:
	if has(s, "rl_scrying_bowl") and actor.get("side", "") == "hero" and _once_round(s, "relic_bowl_%d" % int(actor.id)):
		return 1
	return 0

## A flask was used: Wax Seal heals rank I. Returns true when it should take effect a second time (Glass-Blower's Pipe).
static func flask_used(s: Dictionary) -> bool:
	if has(s, "rl_wax_seal") and not s.heroes.is_empty():
		Combat._heal(s, s.heroes[0], 3)
	return has(s, "rl_glassblowers_pipe") and _once_round(s, "relic_pipe")

## Dosing Spoon: flasks used last round still count for Dosed.
static func flasks_counted(s: Dictionary) -> int:
	return int(s.get("flasks_used", 0)) + (int(s.get("flasks_last", 0)) if has(s, "rl_dosing_spoon") else 0)

# ------------------------------------------------------------------ hits
## Damage added to a hit before Vulnerable (hero attackers) or taken off it before Threat (foe attackers).
static func hit_mod(s: Dictionary, src: Dictionary, t: Dictionary) -> int:
	var d := 0
	if src.get("side", "") == "hero":
		if has(s, "rl_martyrs_chain"):
			d += 3
		if has(s, "rl_flagellants_scourge") and int(src.get("stress", 0)) >= 50:
			d += 2
		if t.get("side", "") == "enemy" and has(s, "rl_rime_glass_lens") and int(t.elements.frost) > 0:
			d += 1
	elif src.get("side", "") == "enemy" and has(s, "rl_lead_ampoule"):
		d -= min(3, int(src.elements.toxin) / 3)   # counted like Weaken, before Threat
	return d

## Multiplier on a hit after its flat changes (Grave-Dirt Locket, Cracked Prism, Stilled Astrolabe Hand).
static func hit_mult(s: Dictionary, src: Dictionary, t: Dictionary) -> float:
	var m := 1.0
	if src.get("side", "") != "hero" or t.get("side", "") != "enemy":
		return m
	if has(s, "rl_grave_dirt_locket") and src.get("deaths_door", false):
		m *= 1.5
	if has(s, "rl_cracked_prism") and Combat.elements_on(t) >= 3:
		m *= 1.25
	if t.get("astrolabe", false):
		m *= 1.5
	return m

## Drum of the Charge: a hero at 8 or more Momentum hits past Block.
static func pierces(s: Dictionary, src: Dictionary) -> bool:
	return has(s, "rl_drum_of_the_charge") and src.get("side", "") == "hero" and int(src.st.get("momentum", 0)) >= 8

## A foe's attack on a hero was Dodged (dodged) or stopped completely by Block alone.
static func foe_stopped(s: Dictionary, e: Dictionary, h: Dictionary, dodged: bool) -> void:
	if e.get("side", "") != "enemy" or h.get("side", "") != "hero" or e.dead:
		return
	if has(s, "rl_black_mirror_shard") and _once_round(s, "relic_mirror"):
		e.st.doom += 3
		Combat._ev(s, {"t": "status", "unit": e.id, "text": "Doom +3"})
	if not dodged and has(s, "rl_scolds_bridle"):
		Combat._apply_element(s, NOBODY, e, "frost", 1, "stable")

## Church Nail: a hero's Thorns also bleed the attacker.
static func thorns_hit(s: Dictionary, h: Dictionary, attacker: Dictionary) -> void:
	if has(s, "rl_church_nail") and h.get("side", "") == "hero" and not attacker.dead:
		Combat._add_status(s, h, attacker, "bleed", 1, false)

# ------------------------------------------------------------------ statuses
## Extra stacks on a status as it lands (Butcher's Hook: Bleed on a Marked foe).
static func status_bonus(s: Dictionary, src: Dictionary, t: Dictionary, name: String) -> int:
	if name == "bleed" and has(s, "rl_butchers_hook") and src.get("side", "") == "hero" and t.get("side", "") == "enemy" and Combat.marked(s, t) > 0:
		return 1
	return 0

static func gained_status(s: Dictionary, t: Dictionary, name: String) -> void:
	if name == "taunt" and t.get("side", "") == "hero" and has(s, "rl_rusted_gate_key"):
		Combat._gain_block(s, t, 4)

## Toad-Stone: a foe with 6 or more Hex counts as Marked.
static func toad_marked(s: Dictionary, t: Dictionary) -> bool:
	return has(s, "rl_toad_stone") and t.get("side", "") == "enemy" and int(t.st.get("hex", 0)) >= 6

## Witch Bottle: a card or flask took ailments off a hero.
static func cleansed_hero(s: Dictionary, h: Dictionary, n: int) -> void:
	if n > 0 and h.get("side", "") == "hero" and has(s, "rl_witch_bottle") and not s.enemies.is_empty():
		Combat._add_status(s, h, s.enemies[0], "hex", 1, false)

static func delayed(s: Dictionary, actor: Dictionary, t: Dictionary) -> void:
	if has(s, "rl_sundial_gnomon"):
		Combat._add_status(s, actor if not actor.is_empty() else t, t, "vulnerable", 1, false)

static func swapped(s: Dictionary, a: Dictionary, b: Dictionary) -> void:
	if has(s, "rl_rope_pin") and a.get("side", "") == "hero":
		Combat._gain_block(s, a, 3)
		Combat._gain_block(s, b, 3)

## A hero Advanced itself (moved forward at least one rank by its own card).
static func advanced(s: Dictionary, h: Dictionary) -> void:
	if not has(s, "rl_spurred_boot") or h.get("side", "") != "hero":
		return
	var got: Dictionary = s.get("relic_boot", {})
	if int(got.get(h.id, 0)) < 3 and _once_round(s, "relic_boot_%d" % int(h.id)):
		got[h.id] = int(got.get(h.id, 0)) + 1
		s.relic_boot = got
		h.st.might += 1
		Combat._ev(s, {"t": "status", "unit": h.id, "text": "Might +1"})

# ------------------------------------------------------------------ the Vessel
static func tithe(s: Dictionary) -> int:
	return 2 if has(s, "rl_tithe_penny") and _once_round(s, "relic_penny") else 1

static func gave_back(s: Dictionary, v: Dictionary, n: int) -> void:
	if n > 0 and has(s, "rl_alms_dish"):
		Combat._gain_block(s, v, n)

# ------------------------------------------------------------------ the Billman and the Pursuivant (2026-12-24)
## The Billman moved a foe forward by a card or a path.
static func pulled(s: Dictionary, h: Dictionary, t: Dictionary) -> void:
	if h.get("key", "") != "billman":
		return
	if has(s, "rl_boarding_grapnel") and _once_round(s, "relic_grapnel_%d" % int(h.id)):
		Combat._gain_block(s, h, 4)
	if has(s, "rl_eel_spear") and not t.dead:
		Combat._add_status(s, h, t, "bleed", 1, false)

## The Pursuivant's bow went from slack to Spanned (or took one Span more). A bow brought to the fight Spanned does not count.
static func spanned(s: Dictionary, h: Dictionary) -> void:
	if h.get("key", "") != "pursuivant":
		return
	if has(s, "rl_windlass_crank") and _once_round(s, "relic_crank_%d" % int(h.id)):
		h.st.shot_dmg_fight += 3
	if has(s, "rl_splintered_pavise"):
		Combat._gain_block(s, h, 3)

# ------------------------------------------------------------------ deaths, Death's Door, healing
static func can_heal(s: Dictionary, u: Dictionary) -> bool:
	return not (has(s, "rl_martyrs_chain") and u.get("side", "") == "hero")

static func foe_died(s: Dictionary, e: Dictionary) -> void:
	if has(s, "rl_leech_jar") and int(e.st.get("bleed", 0)) > 0:
		for h in s.heroes.duplicate():
			Combat._heal(s, h, 2)
	if has(s, "rl_ash_cross"):
		for h in s.heroes:
			h.stress = max(0, int(h.stress) - 2)
	if has(s, "rl_gallows_thread"):
		for o in s.enemies:
			if not o.dead and o != e:
				o.st.doom += 2
				Combat._ev(s, {"t": "status", "unit": o.id, "text": "Doom +2"})

## A foe was killed by an Execute: Hangman's Knot, up to 2 vigour a round.
static func executed(s: Dictionary) -> void:
	if not has(s, "rl_hangmans_knot"):
		return
	var n: int = int(s.triggers.get("relic_knot", 0))
	if n < 2:
		s.triggers.relic_knot = n + 1
		s.bonus_energy += 1

static func at_deaths_door(s: Dictionary, h: Dictionary) -> void:
	if has(s, "rl_last_rites_oil") and _once_fight(s, "last_rites"):
		for o in s.heroes:
			if o != h:
				o.stress = max(0, int(o.stress) - 10)
				Combat._ev(s, {"t": "stress", "unit": o.id, "n": -10})

static func off_deaths_door(s: Dictionary, h: Dictionary) -> void:
	if has(s, "rl_coffin_nail") and _once_fight(s, "coffin_%d" % int(h.id)):
		h.st.might += 2
		Combat._ev(s, {"t": "status", "unit": h.id, "text": "Might +2"})

# ------------------------------------------------------------------ Conjunctions
static func conjunction(s: Dictionary, src: Dictionary) -> void:
	if src.get("side", "") == "hero" and has(s, "rl_lodestone"):
		for h in s.heroes:
			Combat._gain_block(s, h, 3)

## Twin-Wick Candle: true when this Conjunction (the company's first of the fight) should go off a second time.
static func twin(s: Dictionary, src: Dictionary) -> bool:
	return src.get("side", "") == "hero" and has(s, "rl_twin_wick_candle") and _once_fight(s, "twin")

## The hoard relics: each strengthens its world's Conjunction when the company sets it off. Called after the
## Conjunction's own effect, with its power p (and for Combust the Toxin it used).
static func hoard(s: Dictionary, src: Dictionary, t: Dictionary, key: String, p: int) -> void:
	if src.get("side", "") != "hero" or t.dead and key != "fire+toxin":
		return
	match key:
		"void+water":
			if has(s, "rl_drowned_signet") and t.side == "enemy":
				Combat._hurt(s, src, t, 2 * p, {"pierce": true})
				for h in s.heroes:
					h.stress = max(0, int(h.stress) - 3)
		"fire+frost":
			if has(s, "rl_leviathan_molar"):
				for o in Combat.side_arr(s, t):
					if o != t:
						o.plate = 0
		"fire+lightning":
			if has(s, "rl_canary_cage"):
				var arr := Combat.side_arr(s, t)
				var i := arr.find(t)
				for j in [i - 1, i + 1]:
					if i >= 0 and j >= 0 and j < arr.size():
						Combat._apply_element(s, NOBODY, arr[j], "lightning", 2, "stable")
		"fire+water":
			if has(s, "rl_bathhouse_token"):
				t.st.vulnerable = max(int(t.st.vulnerable), 2)
				Combat._heal(s, src, 3)
		"fire+toxin":
			if has(s, "rl_brimstone_lamp") and not t.dead:
				var back: int = int(s.get("last_consumed", 0)) / 2
				if back > 0:
					t.elements.toxin += back
		"frost+lightning":
			if has(s, "rl_astrolabe_hand") and t.side == "enemy":
				t.astrolabe = true
		"frost+water":
			if has(s, "rl_figurehead_eye") and int(t.st.freeze) > 0:
				t.st.freeze_bonus = int(t.st.freeze_bonus) * 2
				t.block = 0
		"frost+toxin":
			if has(s, "rl_barrow_arm_ring"):
				var more: int = min(p, int(t.max_hp) - 1)
				t.max_hp -= more
				t.cryo = int(t.get("cryo", 0)) + more
				t.hp = min(t.hp, t.max_hp)
				t.armor = max(0, int(t.armor) - 1)
		"lightning+water":
			if has(s, "rl_wreckers_lantern"):
				for o in Combat.side_arr(s, t).duplicate():
					if not o.dead and (o == t or o.get("chained", false)):
						Combat._apply_element(s, NOBODY, o, "lightning", 2, "stable")
					o.erase("chained")
		"lightning+toxin":
			if has(s, "rl_queens_stinger"):
				Combat._hurt(s, src, t, 2 * p, {"pierce": true})
		"toxin+water":
			if has(s, "rl_mire_ladle"):
				var r := Combat.rank_of(s, t)
				s.hazards[t.side][r] = 5
				var pw: Dictionary = s.get("hazard_pow", {})
				pw["%s:%d" % [t.side, r]] = 2
				s.hazard_pow = pw
		"toxin+void":
			if has(s, "rl_garden_seed"):
				t.st.blight = max(int(t.st.blight), 3)
				t.seeded = true

## Absolute Zero's execute multiplier (The Last Hour's Hand doubles it for the company).
static func zero_mult(s: Dictionary, src: Dictionary) -> int:
	return 4 if src.get("side", "") == "hero" and has(s, "rl_last_hours_hand") else 2

## Discharge goes through Armor too (Antler of the Torn Sky).
static func discharge_opts(s: Dictionary, src: Dictionary) -> Dictionary:
	return {"pure": true} if src.get("side", "") == "hero" and has(s, "rl_torn_sky_antler") else {"true": true}

## Burn ticking on a unit: Salamander Ash and Black Wick (foes only).
static func burn_tick(s: Dictionary, u: Dictionary, burn: int) -> int:
	if u.get("side", "") != "enemy":
		return burn
	if has(s, "rl_salamander_ash"):
		burn += 1
	if has(s, "rl_black_wick") and u.get("hollow", false):
		burn = int(ceil(burn * 1.5))
	return burn
