class_name Combat
extends RefCounted
## Deterministic combat model. The whole fight lives in one Dictionary `s` so it can be cloned
## with duplicate(true) for exact previews. Every function is static and mutates `s`.
## Events for the UI are appended to s.events; human-readable lines to s.log.

const TRIGGER_LIMIT := 5
## Intent targets that pick one hero, so a Taunt pulls them.
const SINGLE_TARGETS := ["front", "back", "rank2", "rank3", "random", "weakest", "most_stress", "marked", "most_cards", "heaviest",
	"healthiest", "most_burn", "most_played", "acted_last", "first_actor"]
## Combat Rules v2 switches (2026-11-25). The balance sim flips these to compare variants; the game uses the defaults.
static var RULES := {"vigour_per": 2, "vigour_flat": 0, "draw": 4, "hand_cap": 10, "hex": true, "az_v2": true, "drown_cap": 20,
	"virtues": true, "afflictions": true, "traits": true, "armor_k": 3,
	"phase_cap": true, "enrage": true, "enrage_might": 1, "enrage_from": 10, "enrage_from_ruler": 15}
const VIRTUES := ["steadfast", "stalwart", "vigilant", "rallying", "unbowed"]
## Momentum (playtest 2026-12-01): physical play builds it over several rounds for one big finisher. It loses only
## MOMENTUM_FADE a round (it used to halve) and never passes MOMENTUM_CAP.
const MOMENTUM_CAP := 12
const MOMENTUM_FADE := 1
## Tenacity (Cole, 2026-12-10): a unit that loses its turn to Stun or Freeze cannot be Stunned, Frozen or Delayed again
## until the end of its next round, so no unit loses two rounds running. The same rule holds for heroes and foes.
## A foe gains it as it loses its action (in the foes' phase) and one comes off at each round's end, so it still
## holds through the heroes' next turn. A hero gains it as it starts the round it loses, so it holds through that
## round's foes' phase, which is when the next Stun or Freeze would land.
const TENACITY_FOE := 2
const TENACITY_HERO := 1
const MAX_REACTION_POWER := 12

# ------------------------------------------------------------------ construction
static func new_state(hero_keys: Array, enemy_keys: Array, seed: int) -> Dictionary:
	var s := {"heroes": [], "enemies": [], "round": 0, "energy": 0, "next_id": 1, "rng": seed,
		"prime": 0, "last_actor": -1, "echoes": [], "enemy_queue": [], "hazards": {"hero": {}, "enemy": {}},
		"events": [], "log": [], "triggers": {}, "outcome": "", "sim": false, "lockdown_used": {},
		"bonus_energy": 0, "primes_consumed": 0, "reactions_round": 0, "last_target": -1, "belt": [],
		"belt_next": [], "belt_used": [], "fresh_on_belt": [], "improved": [], "flasks_used": 0, "rites": [], "rite_depth": 0}
	for k in hero_keys:
		s.heroes.append(_make_hero(s, k))
	for k in enemy_keys:
		s.enemies.append(_make_enemy(s, k))
	for h in s.heroes:
		h.draw = h.deck.duplicate()
		_shuffle(s, h.draw)
	s.vigour_base = int(RULES.vigour_per) * s.heroes.size() + int(RULES.vigour_flat)   # fixed for the fight (Rules v2, rule 1)
	return s

static func _blank_unit(s: Dictionary) -> Dictionary:
	var id: int = s.next_id
	s.next_id += 1
	var el := {}
	var fr := {}
	for e in Data.ELEMENTS:
		el[e] = 0
		fr[e] = false
	return {"id": id, "hp": 1, "max_hp": 1, "block": 0, "armor": 0, "plate": 0, "ward": 0, "dead": false, "elements": el, "fresh": fr,
		"st": {"bleed": 0, "stun": 0, "mark": 0, "vulnerable": 0, "might": 0, "focus": 0, "momentum": 0, "riposte": 0,
			"taunt": 0, "tenacity": 0, "freeze": 0, "freeze_bonus": 0, "neuro": 0, "silence": 0, "blight": 0, "lockdown": 0,
			"thorns": 0, "dodge": 0, "regen": 0, "hex": 0, "doom": 0, "fortify": 0, "anchor": 0, "cap": 0, "charge": 0, "empower": 0, "thrift": 0, "twice": 0, "telltale": 0,
			# the Pursuivant and the Billman (2026-12-17): the bow's Span, the next Shot's bonuses, and round flags
			"spanned": 0, "bow_extra": 0, "fouled": 0, "shot_dmg": 0, "shot_dmg_fight": 0, "shot_pierce": 0, "shot_pierce_fight": 0, "pierce_plus": 0,
			"shot_cheap": 0, "stake": 0, "unfallen": 0, "schiltron": 0, "shatterpoint": 0, "shoulder": 0, "auto_da_fe": 0, "bridle": 0, "book_of_names": 0, "net": 0,
			"notch": 0, "exposed": 0, "lined": 0, "dull": 0},
		"confess": {},
		"hollow": false, "moved": false, "guarded_by": -1, "postponed": false, "turned": -1, "omen": 0, "scars": 0,
		"held": {"fire": 0, "frost": 0, "lightning": 0, "water": 0, "toxin": 0, "void": 0}}

static func _make_hero(s: Dictionary, key: String) -> Dictionary:
	var d: Dictionary = Data.HEROES[key]
	var u := _blank_unit(s)
	u.merge({"side": "hero", "key": key, "name": d.name, "max_hp": d.hp, "hp": d.hp, "armor": d.armor, "grit": d.grit, "grit_max": d.grit,
		"deaths_door": false, "stress": 0, "resolve": 0, "deck": d.deck.duplicate(), "draw": [], "hand": [], "discard": [], "exhaust": [],
		"kit": d.kit.duplicate(), "kit_used": {}, "attuned": d.get("attuned", 3), "art": d.art, "color": d.color,
		"bonus_draw": 0, "next_hand": [], "played": 0}, true)
	return u

static func _make_enemy(s: Dictionary, key: String) -> Dictionary:
	var d: Dictionary = Data.ENEMIES[key]
	var u := _blank_unit(s)
	u.merge({"side": "enemy", "key": key, "name": d.name, "max_hp": d.hp, "hp": d.hp, "armor": d.armor, "intent": "", "intent_target": -1, "intent_lock": false,
		"art": d.art, "personality": d.get("personality", "ai"), "last_intent": "", "span": int(d.get("span", 1)), "phase": 0, "ai_override": [],
		"resist": d.get("resist", {}).duplicate(), "flags": d.get("flags", []).duplicate(), "used_once": {},
		"postponed_last": false}, true)
	u.plate = armor_cap(u)   # summoned mid-round foes arrive with full plating
	if int(d.get("ward", 0)) > 0:   # magical elites and rulers come warded (Ward pass, 2026-12-17); not scaled by Threat
		u.ward = int(d.ward)
		u.warded = true
	if not s.has("met"):
		s.met = []
	s.met.append(key)   # every foe that ever stood in the fight, for the Codex (slain foes leave s.enemies)
	return u

# ------------------------------------------------------------------ run setup
## setup: {heroes: [{key, max_hp, hp, stress, deck, grit, armor, stats, passives:[fx]}], energy, start:[fx], round:[fx], foe_hp, foe_might}
static func new_state_run(setup: Dictionary, enemy_keys: Array, seed: int) -> Dictionary:
	var keys := []
	for hs in setup.heroes:
		keys.append(hs.key)
	var s := new_state(keys, enemy_keys, seed)
	for i in s.heroes.size():
		var h: Dictionary = s.heroes[i]
		var hs: Dictionary = setup.heroes[i]
		h.max_hp = int(hs.max_hp)
		h.hp = clamp(int(hs.hp), 1, h.max_hp)
		h.stress = int(hs.stress)
		h.resolve = int(hs.get("resolve", 0))
		h.grit = int(hs.grit)
		h.grit_max = int(hs.grit)
		h.armor = int(hs.armor)
		h.deck = hs.deck.duplicate()
		h.draw = hs.deck.duplicate()
		_shuffle(s, h.draw)
		h.stats = hs.stats
		h.stress_res = int(hs.stats.get("stress_res", 0)) + int(setup.get("stress_res", 0))
		h.passives = hs.get("passives", [])
		h.run_index = int(hs.get("index", i))
		h.sub = String(hs.get("sub", ""))
		# paths that claim the deck (2026-12-09, scripts/paths.gd)
		h.level = int(hs.get("level", 1))
		h.path = String(hs.get("path", ""))
		h.deck_path = String(hs.get("deck_path", ""))
		h.rider_paths = hs.get("rider_paths", []).duplicate()
		h.mastery = String(hs.get("mastery", ""))
		h.hybrid = String(hs.get("hybrid", ""))
		h.st.might += int(hs.stats.get("might", 0))
		if hs.has("attuned"):
			h.attuned = int(hs.attuned)   # the course the hero ended the last fight on (playtest 2026-12-01)
	for e in s.enemies:
		var mult := float(setup.get("foe_hp", 1.0)) * (float(setup.get("boss_hp", 1.0)) if Data.ENEMIES[e.key].tier == "boss" else 1.0)
		mult *= float(setup.get("tier_hp", {}).get(Data.ENEMIES[e.key].tier, 1.0))   # Gate 3 content scale by tier
		e.max_hp = int(round(e.max_hp * mult))
		e.hp = e.max_hp
		e.st.might += int(setup.get("foe_might", 0))
	s.setup = setup
	s.relics = setup.get("relics", []).duplicate()
	for e in s.enemies:
		Relics.foe_enters(s, e)   # "every foe" relics (Gambler's Teeth, Rush Poppet, Weathervane)
	s.world = setup.get("world", "")
	s.foe_dmg = float(setup.get("foe_dmg", 1.0))
	s.belt = setup.get("belt", []).duplicate()
	return s

static func _apply_start_setup(s: Dictionary, setup: Dictionary) -> void:
	var ctx := {"x": 0, "half": false, "prime": 0}
	for h in s.heroes.duplicate():
		var st: Dictionary = h.get("stats", {})
		if st.get("block", 0) > 0:
			_gain_block(s, h, int(st.block))
		if st.get("ward", 0) > 0:
			h.ward += int(st.ward)
		for k in ["focus", "thorns", "regen", "riposte", "momentum", "dodge"]:
			if st.get(k, 0) > 0:
				h.st[k] += int(st[k])
		if st.get("front_block", 0) > 0:
			var f := in_front_of(s, h)   # the Billman's Long Bill and Gate Hook; nobody in rank 1 is in front
			if not f.is_empty():
				_gain_block(s, f, int(st.front_block))
		if st.get("held", 0) > 0 and h.get("key", "") == "vessel":
			_start_held(s, h, int(st.held), int(st.get("held_apart", 0)) > 0)
		var fxs: Array = setup.get("start", []) + h.get("passives", [])
		for fx in fxs:
			# a card's draw and vigour come next round; what a fight begins with is for this one, as its words say (the
			# Chronomancer's path and the Cracked Hourglass came a round late until 2026-12-30)
			if fx.t == "draw":
				_draw(s, h, int(fx.n))
				continue
			if fx.t == "energy":
				s.energy += int(fx.n)
				continue
			var tl: Array = [h]
			_exec(s, h, {"name": "start", "cat": "physical", "fx": [fx]}, tl, ctx.duplicate(), false)
		if st.get("spanned", 0) > 0:
			# the Pursuivant's weapons: the bow is brought to the fight Spanned. Nobody Spans it here (no relic answers it)
			h.st.spanned = max(int(h.st.spanned), min(span_cap(h), int(h.st.spanned) + int(st.spanned)))
			h.spanned_start = int(h.st.spanned)
		h.st.shot_pierce_fight = int(st.get("shot_pierce", 0))   # the Witch-Finder's Bow: waits for the first Shot
	if s.get("sim", false):
		s.events = []

## What the Vessel's weapon has it hold as the fight begins: n stacks of one random course, or 1 each of n different ones.
## Drawn from the fight's own numbers, so every player of a co-op company sees the same.
static func _start_held(s: Dictionary, v: Dictionary, n: int, apart: bool) -> void:
	var ring: Array = Data.ELEMENTS.duplicate()
	for i in (mini(n, ring.size()) if apart else 1):
		var e: String = ring[_rand(s) % ring.size()]
		ring.erase(e)
		_hold(s, v, e, 1 if apart else n)

## Which courses a "hold" effect puts on the Vessel. Rolled from the fight's own numbers, as _start_held is.
static func _hold_which(s: Dictionary, v: Dictionary, e: String, kinds: int) -> Array:
	match e:
		"all":
			return Data.ELEMENTS.duplicate()
		"missing":
			var left: Array = Data.ELEMENTS.filter(func(x): return int(v.held[x]) <= 0)
			var out := []
			while out.size() < kinds and not left.is_empty():
				var pick: String = left[_rand(s) % left.size()]
				left.erase(pick)
				out.append(pick)
			return out
		"random", "largest":
			var most := _largest(v, true) if e == "largest" else ""
			return [most if most != "" else String(Data.ELEMENTS[_rand(s) % Data.ELEMENTS.size()])]
	return [e]

# ------------------------------------------------------------------ helpers
## The fight's random numbers: a 64-bit step, then mixed so that every bit of the result moves (as Run.rnd does).
## Until 2026-12-10 this was a 31-bit linear step returned whole and used as `_rand(s) % n`: its low bits ran in
## short cycles, so a 50% roll alternated 0, 1, 0, 1, `% 4` went 2, 3, 0, 1 and every shuffle leaned on them.
static func _rand(s: Dictionary) -> int:
	s.rng = (int(s.rng) * 0x5851F42D4C957F2D + 0x14057B7EF767814F) & 0x7FFFFFFFFFFFFFFF
	var z: int = s.rng
	z = (z ^ (z >> 30)) * 0x3C79AC492BA7B653
	z = (z ^ (z >> 27)) * 0x1C69B3F74AC4AE35
	z = z ^ (z >> 31)
	return z & 0x7fffffff

static func _shuffle(s: Dictionary, arr: Array) -> void:
	for i in range(arr.size() - 1, 0, -1):
		var j := _rand(s) % (i + 1)
		var t = arr[i]
		arr[i] = arr[j]
		arr[j] = t

static func find(s: Dictionary, id: int) -> Dictionary:
	for u in s.heroes:
		if u.id == id:
			return u
	for u in s.enemies:
		if u.id == id:
			return u
	return {}

static func side_arr(s: Dictionary, u: Dictionary) -> Array:
	return s.heroes if u.side == "hero" else s.enemies

static func rank_of(s: Dictionary, u: Dictionary) -> int:
	var arr := side_arr(s, u)
	var r := 1
	for o in arr:
		if o == u:
			return r
		r += int(o.get("span", 1))
	return 0

## Every rank a (possibly multi-rank) unit occupies.
static func ranks_of(s: Dictionary, u: Dictionary) -> Array:
	var r0 := rank_of(s, u)
	var o := []
	for i in int(u.get("span", 1)):
		o.append(r0 + i)
	return o

static func card(id: String) -> Dictionary:
	return Data.CARDS[id]

static func _ev(s: Dictionary, e: Dictionary) -> void:
	s.events.append(e)

static func _log(s: Dictionary, text: String) -> void:
	if not s.sim or s.get("keep_log", false):   # the Tips book reads the Chronicle of its own sums
		s.log.append(text)

static func elements_on(u: Dictionary) -> int:
	var n := 0
	for e in Data.ELEMENTS:
		if u.elements[e] > 0:
			n += 1
	return n

# ------------------------------------------------------------------ round flow
static func start_round(s: Dictionary) -> void:
	if int(s.get("front_id", -1)) == -1:
		_front_check(s)   # the foe that opens the fight in rank 1 did not "come into" it
	s.round += 1
	var prime_kept: int = int(s.get("prime", 0))
	s.prime = 0
	s.foes_ticked = false
	s.first_actor_prev = s.get("first_actor", -1)
	s.first_actor = -1
	s.last_actor = -1
	s.prev_actor = -1
	s.pending_burn = {}
	for k in ["ordo_pos", "ordo_len", "ordo_spent_before", "ordo_attacks", "ordo_burnt", "vigour_spent", "vigour_left", "banked"]:
		s[k] = 0
	s.ordo_heroes = []
	s.echoes = []
	s.triggers = {}
	s.lockdown_used = {}
	s.primes_consumed = 0
	s.primed_actions = 0
	s.reactions_round = 0
	s.broke_block_round = 0
	s.last_target = -1
	for u in s.heroes + s.enemies:
		u.plate = armor_cap(u)   # Armor is plating that refills every round (playtest 2026-11-29)
	for u in s.heroes:
		if u.st.fortify > 0:
			u.st.fortify -= 1
			u.block = Relics.block_at_round(s, u, true)
		else:
			u.block = Relics.block_at_round(s, u, false)
	for h in s.heroes:
		if int(h.st.stun) > 0 or int(h.st.freeze) > 0:
			h.st.tenacity = max(int(h.st.tenacity), TENACITY_HERO)   # this round is lost: the next one cannot be
		h.kit_used = {}
		h.played = 0
		h.flask_round = false
		h.lost_round = 0
		h.took_round = {}
		h.spanned_start = int(h.st.get("spanned", 0))   # "if your bow was Spanned when the round began"
		h.moved_foes = 0
	s.flasks_last = int(s.get("flasks_used", 0))   # read by the Dosing Spoon
	s.flasks_used = 0
	s.belt += s.get("belt_next", [])
	s.belt_next = []
	s.energy = int(s.get("vigour_base", 2 * s.heroes.size())) + s.bonus_energy + Relics.round_vigour(s)
	s.carried = s.bonus_energy   # vigour brought into this round by Bank or next-round vigour
	s.bonus_energy = 0
	var setup: Dictionary = s.get("setup", {})
	if s.round == 1 and not setup.is_empty():
		s.energy += int(setup.get("energy", 0))
		for h in s.heroes:
			h.bonus_draw += int(h.get("stats", {}).get("draw", 0))
	Relics.round_start(s, prime_kept)
	for h in s.heroes:
		_draw(s, h, int(RULES.draw) + h.bonus_draw + (1 if h.get("virtue", "") == "vigilant" else 0) + Relics.extra_draw(s, h))
		h.bonus_draw = 0
		if h.get("virtue", "") == "stalwart":
			_gain_block(s, h, 6)
		for cid in h.next_hand:
			var nd: Dictionary = Data.CARDS.get(cid, {})
			if nd.has("on_draw"):
				if nd.get("draw_once", false):
					h.exhaust.append(cid)
					_affliction_out(s)
				else:
					h.discard.append(cid)
				_exec(s, h, {"name": nd.name, "cat": "physical", "fx": nd.on_draw}, [h], {"x": 0, "half": false, "prime": 0}, false)
			else:
				h.hand.append(cid)
				card_stat(s, h, cid, 0)
		h.next_hand = []
		h.prev_played = h.get("played_last", 0)
	choose_intents(s)
	if RULES.traits:
		for e in s.enemies.duplicate():
			_trait(s, e, "round_start", [e])
	_enrage(s)
	Paths.round_start(s, prime_kept)
	_rite_fire(s, "round_start", {})
	_log(s, "— Round %d —" % s.round)
	if not setup.is_empty():
		if s.round == 1:
			_apply_start_setup(s, setup)
		for fx in setup.get("round", []):
			for h in s.heroes.duplicate():
				_exec(s, h, {"name": "relic", "cat": "physical", "fx": [fx]}, [h], {"x": 0, "half": false, "prime": 0}, false)
		s.events = [] if s.get("sim", false) else s.events

## The round from which the foes grow bolder: later against a ruler or a midpoint guardian, whose fights run longer
## (the run layer names it in setup.enrage_from; other fights go by the tiers on the field). 0: never.
static func enrage_round(s: Dictionary) -> int:
	if not RULES.get("enrage", true) or s.get("no_enrage", false):
		return 0
	var setup: Dictionary = s.get("setup", {})
	if setup.has("enrage_from"):
		return int(setup.enrage_from)
	for k in s.get("met", []):
		if String(Data.ENEMIES.get(k, {}).get("tier", "foe")) == "boss":
			return int(RULES.enrage_from_ruler)
	return int(RULES.enrage_from)

## The enrage round for a fight of this tier (foe, elite, guardian, boss), for whoever builds the fight's setup.
static func enrage_from_for(tier: String) -> int:
	return int(RULES.enrage_from_ruler) if tier in ["guardian", "boss"] else int(RULES.enrage_from)

## Soft enrage (Cole, 2026-12-10): no fight had anything forcing it to end, and stalemates past 40 rounds happened
## (a lone hero who could neither die nor kill). From enrage_round() on, every foe gains Might at each round's start.
static func _enrage(s: Dictionary) -> void:
	var from := enrage_round(s)
	if from <= 0 or int(s.round) < from or s.enemies.is_empty():
		return
	var n := int(RULES.get("enrage_might", 1))
	for e in s.enemies:
		if not e.dead:
			e.st.might += n
	_ev(s, {"t": "status", "unit": s.enemies[0].id, "text": "The foes grow bolder", "sfx": "phase"})
	_log(s, "The fight has gone on too long: every foe gains %d Might." % n)

static func _draw(s: Dictionary, h: Dictionary, n: int) -> void:
	var drawn := 0
	var guard := 0
	while drawn < n and guard < 40:
		guard += 1
		if h.hand.size() >= int(RULES.hand_cap):
			return   # a full hand draws no more (the cap used to hold for Retain only, 2026-12-10)
		if h.draw.is_empty():
			if h.discard.is_empty():
				return
			h.draw = h.discard.duplicate()
			h.discard = []
			_shuffle(s, h.draw)
		var c: String = h.draw.pop_back()
		if c == "dread":
			s.energy = max(0, s.energy - 1)
			h.discard.append(c)
			_log(s, "%s draws Dread and loses 1 energy." % h.name)
			continue
		var cd: Dictionary = Data.CARDS.get(c, {})
		if cd.has("on_draw"):
			if cd.get("draw_once", false):
				h.exhaust.append(c)   # paid once: it burns when drawn (Lost Hour, Cole 2026-12-11)
				_affliction_out(s)
			else:
				h.discard.append(c)
			_exec(s, h, {"name": cd.name, "cat": "physical", "fx": cd.on_draw}, [h], {"x": 0, "half": false, "prime": 0}, false)
			_log(s, "%s draws %s." % [h.name, cd.name])
			continue
		if c == "festering":
			h.discard.append(c)
			_lose_hp(s, h, 2)
			_log(s, "%s's wound festers (2 HP)." % h.name)
			continue
		h.hand.append(c)
		card_stat(s, h, c, 0)
		drawn += 1

static func choose_intents(s: Dictionary) -> void:
	var q := []
	for i in s.enemies.size():
		var e: Dictionary = s.enemies[i]
		if e.postponed:
			# the Delayed action is owed (Cole, 2026-12-10): it comes this round, before the action the foe now chooses,
			# so Delay buys a round and never takes an action away (it used to replace this round's action)
			e.postponed = false
			var ow: Array = e.get("owed", [])
			ow.append({"intent": e.intent, "target": e.intent_target, "lock": e.get("intent_lock", false), "weak": e.get("delay_weak", false)})
			e.delay_weak = false
			e.owed = ow
		for k in e.get("owed", []).size():
			q.append(e.id)   # one place in the queue for each owed action, ahead of the foe's own
		if Data.ENEMIES[e.key].has("ai"):
			e.intent = EnemyAI.pick(s, e, i)
			e.last_intent = e.intent
			e.intent_target = _intent_target(s, e, Data.ENEMIES[e.key].intents[e.intent])
			q.append(e.id)
			continue
		# every foe has an "ai" list (the three hard-coded personalities that once chose moves here are gone, 2026-12-10);
		# one without it falls back on its first move
		var pick: String = Data.ENEMIES[e.key].intents.keys()[0]
		e.intent = pick
		e.last_intent = pick
		e.intent_target = _intent_target(s, e, Data.ENEMIES[e.key].intents[pick])
		q.append(e.id)
	s.enemy_queue = q

static func _intent_target(s: Dictionary, e: Dictionary, intent: Dictionary) -> int:
	e.intent_lock = false
	match intent.target:
		"front":
			for h in s.heroes:
				if h.deaths_door and e.personality == "mindless":
					e.intent_lock = true   # it has smelled blood: this one hero, wherever they stand
					return h.id
			return s.heroes[0].id if s.heroes.size() > 0 else -1
		"back":
			return s.heroes[-1].id if s.heroes.size() > 0 else -1
		"ally_lowest":
			var best: Dictionary = {}
			for o in s.enemies:
				if best.is_empty() or float(o.hp) / o.max_hp < float(best.hp) / best.max_hp:
					best = o
			return best.id
		"self":
			return e.id
		"rank2", "rank3":
			if s.heroes.is_empty():
				return -1
			return s.heroes[min(s.heroes.size() - 1, 1 if intent.target == "rank2" else 2)].id
		"random":
			if s.heroes.is_empty():
				return -1
			match e.personality:
				"cruel":
					return _most_stressed(s).id
				"cunning":
					return s.heroes[-1].id
			return s.heroes[_rand(s) % s.heroes.size()].id
		"weakest":
			var best: Dictionary = {}
			for h in s.heroes:
				if best.is_empty() or float(h.hp) / h.max_hp < float(best.hp) / best.max_hp:
					best = h
			return best.id if not best.is_empty() else -1
		"most_stress":
			return _most_stressed(s).id if not s.heroes.is_empty() else -1
		"ally_front":
			return s.enemies[0].id if not s.enemies.is_empty() else -1
		"marked", "most_cards", "heaviest", "healthiest", "most_burn", "most_played":
			var best: Dictionary = {}
			var bv := -1.0
			for h in s.heroes:
				var v := 0.0
				match intent.target:
					"marked": v = h.st.mark
					"most_cards": v = h.hand.size()
					"heaviest": v = h.block + h.armor
					"healthiest": v = h.hp
					"most_burn": v = h.elements.fire
					"most_played": v = h.get("played_last", 0)
				if v > bv:
					bv = v
					best = h
			return best.id if not best.is_empty() else -1
		"acted_last", "first_actor":
			var hid: int = int(s.get("acted_last" if intent.target == "acted_last" else "first_actor_prev", -1))
			var hh := find(s, hid)
			return hh.id if not hh.is_empty() and not hh.dead else (s.heroes[0].id if not s.heroes.is_empty() else -1)
		"all_allies", "all_heroes", "front2", "back2":
			return -1
	return -1

## Positional intents name a rank, not a hero: they strike whoever stands there when the blow lands, so Swap,
## push and pull move heroes into or out of them. Every other single-target intent keeps the hero it chose.
const RANK_TARGETS := ["front", "rank2", "rank3", "back"]

static func rank_victim(s: Dictionary, target: String) -> Dictionary:
	var live := []
	for h in s.heroes:
		if not h.dead:
			live.append(h)
	if live.is_empty():
		return {}
	match target:
		"front": return live[0]
		"rank2": return live[min(1, live.size() - 1)]
		"rank3": return live[min(2, live.size() - 1)]
		"back": return live[-1]
	return {}

## The hero (or foe, for ally intents) this enemy's intent would hit if it landed now, before Guard and Taunt.
static func victim_of(s: Dictionary, e: Dictionary) -> Dictionary:
	var it := intent_of(e)
	if it.is_empty():
		return {}
	if String(it.get("target", "")) in RANK_TARGETS and not e.get("intent_lock", false):
		return rank_victim(s, it.target)
	return find(s, e.intent_target)

static func _most_stressed(s: Dictionary) -> Dictionary:
	var best: Dictionary = {}
	for h in s.heroes:
		if best.is_empty() or h.stress > best.stress:
			best = h
	return best

static func intent_of(e: Dictionary) -> Dictionary:
	if e.intent == "":
		return {}
	return Data.ENEMIES[e.key].intents[e.intent]

# ------------------------------------------------------------------ planning
## Locked-down heroes act last; otherwise the plan keeps the player's order.
static func order_plan(s: Dictionary, plan: Array) -> Array:
	# the Ordo's vigour ledger, read by cards as quantities (Gate 3 interaction pass)
	var spent := 0
	for a in plan:
		spent += int(a.get("cost", 0))
	s.vigour_spent = spent
	s.vigour_left = max(0, int(s.get("energy", 0)) - spent)
	s.banked = 0
	s.ordo_len = plan.size()
	s.ordo_pos = 0
	s.ordo_spent_before = 0
	s.ordo_heroes = []
	s.ordo_attacks = 0
	# the burn ledger (exhaust update, 2026-12-11). ordo_burnt: cards that have gone to an exhausted pile so far in this
	# Ordo, any hero's (Wake and Kindled read it). pending_burn: per hero, this plan's exhausting cards that have not
	# resolved yet. commit_cards puts every played card in its pile at once, so the pile count a card reads
	# ("exhausted") takes these back out: a card burns when it is played, not when the Ordo is.
	s.ordo_burnt = 0
	var pend := {}
	for a in plan:
		if a.get("source", "") != "hand":
			continue
		var burns: int = (1 if _burn_kw(a.card) else 0) + a.get("offer_idx", []).size()
		if burns > 0:
			pend[a.hero] = int(pend.get(a.hero, 0)) + burns
	s.pending_burn = pend
	if s.get("preview", false):
		# what committing this plan would move, per hero: out of hand, into discard or exhaust (see q, pile reads)
		var po := {}
		for a in plan:
			if a.get("source", "") != "hand":
				continue
			var d: Dictionary = po.get(a.hero, {"hand": 0, "discard": 0, "exhaust": 0})
			d.hand -= 1
			d.hand -= a.get("offer_idx", []).size()
			d.exhaust += a.get("offer_idx", []).size()
			if _burn_kw(a.card):   # as commit_cards files it (a Temporary card too: it used to be counted as a discard here)
				d.exhaust += 1
			else:
				d.discard += 1
			po[a.hero] = d
		s.planned_out = po
	var first := []
	var last := []
	for a in plan:
		var h := find(s, a.hero)
		if not h.is_empty() and h.st.lockdown > 0:
			last.append(a)
		else:
			first.append(a)
	return first + last

## The vigour the given cards cost at their printed price (an X card counts 0).
static func _cost_sum(ids: Array) -> int:
	var n := 0
	for id in ids:
		n += max(0, int(card(id).cost))
	return n

## An affliction card has left a deck for the exhausted pile in the middle of the Ordo (Unbind, or a card that takes
## its own tokens out): it counts as a card exhausted before the cards that follow, and Rites that answer it fire.
static func _affliction_out(s: Dictionary) -> void:
	s.ordo_burnt = int(s.get("ordo_burnt", 0)) + 1
	_rite_fire(s, "affliction_out", {})

## True for a card that commit_cards files with the exhausted cards when it is played from the hand.
static func _burn_kw(cid: String) -> bool:
	var kw: Array = card(cid).get("kw", [])
	return kw.has("Exhaust") or kw.has("Rite") or kw.has("Temporary")

static func _deals_damage(c: Dictionary) -> bool:
	for f in c.get("fx", []):
		if String(f.get("t", "")) in ["dmg", "coup", "dmg_per_element", "execute"]:
			return true
	return false

## The vigour a card costs this hero now: Thrift takes 1 off each of its next cards (never below 0). X costs return -1.
## `s` is the state with the Ordo planned so far already simulated (the UI's preview, the planner's state), so a
## card's own `cost_less` can read the Ordo: {"per": quantity, "k": n, "max": m} takes k per unit off its cost.
## Quantities: "ordo" (cards already in the Ordo), "heroes" (heroes already in it), "others" (heroes other than this
## one already in it), "attacks" (attack cards in it),
## and any of the hero's own (hand, discard, exhaust, draw, played, scars, and its statuses).
## True when Thrift takes 1 off this card now (the card still costs something after cost_less).
static func thrift_used(s: Dictionary, h: Dictionary, cid: String) -> bool:
	var c := card(cid)
	if c.cost < 0 or h.is_empty() or h.st.get("thrift", 0) <= 0:
		return false
	var hc: Dictionary = h.duplicate(true)
	hc.st.thrift = 0
	return cost_of(s, hc, cid) > 0

static func cost_of(s: Dictionary, h: Dictionary, cid: String) -> int:
	var c := card(cid)
	if c.cost < 0:
		return -1
	var cost := int(c.cost)
	if c.has("cost_less") and not h.is_empty():
		var cl: Dictionary = c.cost_less
		var v := 0.0
		match String(cl.get("per", "")):
			"ordo": v = int(s.get("ordo_pos", 0))
			"heroes": v = s.get("ordo_heroes", []).size()
			"others": v = s.get("ordo_heroes", []).size() - (1 if s.get("ordo_heroes", []).has(h.id) else 0)
			"attacks": v = int(s.get("ordo_attacks", 0))
			"burnt": v = int(s.get("ordo_burnt", 0))   # Wake: cards exhausted before this one in the Ordo, any hero's
			_: v = q(s, h, h, String(cl.get("per", "")), {})
		var off := int(floor(v * float(cl.get("k", 1))))
		if cl.has("max"):
			off = min(off, int(cl.max))
		cost -= off
	if c.get("kw", []).has("Wake"):
		cost -= Relics.wake_off(s)   # Pyre Tongs
	if not h.is_empty():
		if c.has("free_if") and cond(s, h, h, String(c.free_if), {}):
			cost = 0   # The Arbalest: the Windlass costs 0
		if c.get("kw", []).has("Shot") and int(h.st.get("shot_cheap", 0)) > 0:
			cost -= 1   # Bolt After Bolt: the next Shot this round costs 1 less
	if cost > 0 and not h.is_empty() and h.st.get("thrift", 0) > 0:
		cost -= 1
	return max(0, cost)

## Offer (exhaust update): a hero cannot Offer when it would leave fewer than this many cards in the deck.
const OFFER_FLOOR := 6

## The cards in a hero's deck as the card about to resolve finds it: hand, draw and discard together. `s` is the real
## state during a round or the preview's; cards later in the Ordo that will burn are still counted (pending_burn).
static func deck_left(s: Dictionary, h: Dictionary) -> int:
	var n: int = h.get("hand", []).size() + h.get("draw", []).size() + h.get("discard", []).size()
	if s.get("preview", false):
		var po: Dictionary = s.get("planned_out", {}).get(h.id, {})
		n += int(po.get("hand", 0)) + int(po.get("discard", 0))
	return n + int(s.get("pending_burn", {}).get(h.id, 0))

## True when this hero could pay for an Offer card with cards now: enough other cards in hand, and the floor holds.
## `s` is the preview state after the Ordo planned so far; `free` is how many of the hero's hand cards are not in it.
static func can_offer(s: Dictionary, h: Dictionary, cid: String, free: int) -> bool:
	var n: int = int(card(cid).get("offer", 0))
	return n > 0 and free - 1 >= n and deck_left(s, h) - n - (1 if _burn_kw(cid) else 0) >= OFFER_FLOOR

## "" when the action is legal against state `s` (the state at that point of the plan), else a reason.
static func check_action(s: Dictionary, a: Dictionary) -> String:
	var h := find(s, a.hero)
	if h.is_empty() or h.dead:
		return "actor has fallen"
	var c := card(a.card)
	if c.target == "none":
		return "unplayable"
	if a.source == "hand" and h.st.freeze > 0:
		return "frozen: kit only"
	if h.st.get("stun", 0) > 0 and a.source != "belt":
		return "stunned this round"
	if a.source == "belt" and h.get("flask_round", false):
		return "one flask per hero a round"
	# Offer N: instead of its vigour, N other cards from the same hero's hand, which burn unplayed. Never below the floor.
	var given: Array = a.get("offer", [])
	if not given.is_empty() and not a.get("echo", false):
		if int(c.get("offer", 0)) != given.size():
			return "Offer %d: %d given" % [int(c.get("offer", 0)), given.size()]
		if deck_left(s, h) - given.size() - (1 if _burn_kw(a.card) else 0) < OFFER_FLOOR:
			return "cannot Offer: fewer than %d cards would be left in the deck" % OFFER_FLOOR
	# Kindled: plays only when a card has been exhausted before it in this Ordo, by any hero
	if a.source == "hand" and c.get("kw", []).has("Kindled") and not a.get("echo", false) and int(s.get("ordo_burnt", 0)) < 1:
		return "Kindled: no card has been exhausted before it in the Ordo"
	# Shot (2026-12-17): needs the bow Spanned when it resolves; a Span earlier in the Ordo loads it in time
	if c.get("kw", []).has("Shot") and int(h.st.get("spanned", 0)) < 1 and a.source != "belt":
		return "Shot: the bow is not Spanned"
	# "Pay N HP:" (Cole, 2026-12-11): a hero's own cards never take him below 1 HP, so a price he cannot pay in full
	# is not paid at all and the card does nothing
	if int(c.get("pay", 0)) > 0 and int(h.hp) - 1 < int(c.pay):
		return "cannot pay %d HP" % int(c.pay)
	var r := rank_of(s, h)
	if a.source != "belt" and not c.use.has(r):
		return "%s must be in rank %s" % [h.name, _ranks_text(c.use)]
	match c.target:
		"enemy":
			var t := find(s, a.target)
			if t.is_empty() or t.dead:
				return "target is gone"
			var hit_ok := false
			for rr in ranks_of(s, t):
				if c.get("hit", [rr]).has(rr):
					hit_ok = true
			if not hit_ok:
				return "target must be in rank %s" % _ranks_text(c.hit)
			# a taunting foe the card can reach must be the target (foes' Taunt, Gate 3)
			if t.st.get("taunt", 0) <= 0:
				for e in s.enemies:
					if e.dead or e.st.get("taunt", 0) <= 0:
						continue
					for rr in ranks_of(s, e):
						if c.get("hit", [rr]).has(rr):
							return "%s taunts: strike it first" % e.name
		"ally", "adjacent_ally", "ally_other":
			var t := find(s, a.target)
			if t.is_empty() or t.dead or t.side != "hero":
				return "ally is gone"
			if c.target == "ally_other" and t.id == h.id:
				return "must target another hero"
			if c.target == "adjacent_ally" and abs(rank_of(s, t) - r) != 1:
				return "ally must be adjacent"
		"all_enemies":
			if s.enemies.is_empty():
				return "no foes"
	return ""

static func _ranks_text(arr: Array) -> String:
	var parts := []
	for x in arr:
		parts.append(str(x))
	return "-".join(parts) if parts.size() > 1 else parts[0]

## Simulates the plan (player actions, echoes, then the enemy phase) on a clone.
## Returns {state, reasons} where reasons[i] matches the ordered plan.
static func simulate(s: Dictionary, plan: Array, include_enemies := true) -> Dictionary:
	var c: Dictionary = s.duplicate(true)
	c.sim = true
	c.preview = true   # an uncommitted plan: pile reads go through planned_out. (The balance tools run real fights with
	# sim set to skip logs; those commit their cards, so they must not be read as previews.)
	c.events = []
	var ordered := order_plan(c, plan)
	var reasons := []
	var primes := []   # the Prime waiting as each queued action begins (what it will take, if it lands)
	var kept := []     # for each queued action: 1 a Kept card that will be kept, -1 one that will exhaust, 0 any other card
	var gone := []     # for each queued action: true when the card will go to the exhausted pile
	for a in ordered:
		primes.append(int(c.get("prime", 0)))
		kept.append(0 if String(card(a.card).get("keep", "")) == "" or String(a.get("source", "")) != "hand" else (1 if keeps(c, a) else -1))
		gone.append(exhausts(c, a))
		reasons.append(resolve_player_action(c, a))
	var prime_next: int = int(c.get("prime", 0))   # the Prime the next card queued would take
	var victims := {}
	if include_enemies:
		resolve_echoes(c)
		for id in c.enemy_queue.duplicate():
			var n0: int = c.events.size()
			resolve_enemy_action(c, id)
			for k in range(n0, c.events.size()):
				var ev: Dictionary = c.events[k]
				if ev.get("t", "") == "act" and ev.get("unit", -1) == id:
					var vs: Array = victims.get(id, [])
					for tid in ev.get("targets", []):
						if not vs.has(tid):
							vs.append(tid)   # a foe paying an owed action acts twice: both its marks
					victims[id] = vs
					break
	return {"state": c, "reasons": reasons, "ordered": ordered, "victims": victims, "primes": primes, "prime_next": prime_next, "kept": kept, "gone": gone}

## Removes played cards from hands at commit; they go to discard or exhaust.
static func commit_cards(s: Dictionary, plan: Array) -> void:
	var used := {}
	var offered := {}
	for a in plan:
		if a.source == "belt":
			var bi: int = s.belt.find(a.card)
			if bi >= 0:
				s.belt.remove_at(bi)
			continue
		if a.source == "hand":
			if not used.has(a.hero):
				used[a.hero] = []
			used[a.hero].append(a.hand_index)
			for oi in a.get("offer_idx", []):   # Offer: the cards given up burn unplayed
				used[a.hero].append(int(oi))
				offered["%d:%d" % [int(a.hero), int(oi)]] = true
		else:
			var h := find(s, a.hero)
			h.kit_used[a.card] = true
			card_stat(s, h, a.card, 1)
	for hid in used:
		var h := find(s, hid)
		var idxs: Array = used[hid]
		idxs.sort()
		idxs.reverse()
		for i in idxs:
			var cid: String = h.hand[i]
			h.hand.remove_at(i)
			if offered.has("%d:%d" % [int(hid), int(i)]):
				h.exhaust.append(cid)
				continue
			card_stat(s, h, cid, 1)
			var ckw: Array = card(cid).get("kw", [])
			if ckw.has("Exhaust") or ckw.has("Rite") or ckw.has("Temporary"):
				h.exhaust.append(cid)   # a Temporary card is gone once played
			else:
				h.discard.append(cid)

## Kept cards (2026-12-11): a card whose text ends "Exhaust unless ..." carries "keep": "first" | "last" | "handoff"
## beside its Exhaust keyword. Played with its place in the Ordo right, it stays in the deck; played anywhere else it
## exhausts. True for the action that is ABOUT to resolve (its place is not yet counted) when it will be kept: the
## same reads the cards' own "first", "last" and "handoff" conditions make (q), so the Ordo preview, the burn on the
## played card and the round itself agree. A fizzled card still holds its place, so it is judged the same way.
static func keeps(s: Dictionary, a: Dictionary) -> bool:
	if a.get("echo", false) or String(a.get("source", "")) != "hand":
		return false
	var pos: int = int(s.get("ordo_pos", 0)) + 1
	match String(card(a.card).get("keep", "")):
		"first": return pos == 1
		"last": return pos >= int(s.get("ordo_len", 0))
		"handoff": return int(s.get("prev_actor", -1)) != -1 and int(s.get("prev_actor", -1)) != int(a.hero)
	return false

## True when the action about to resolve is a card that will go to its hero's exhausted pile: a Rite, a Temporary
## card, or an Exhaust card that its place in the Ordo does not keep. A flask is used up, not exhausted.
static func exhausts(s: Dictionary, a: Dictionary) -> bool:
	if a.get("echo", false) or String(a.get("source", "")) != "hand":
		return false
	var kw: Array = card(a.card).get("kw", [])
	return kw.has("Rite") or kw.has("Temporary") or (kw.has("Exhaust") and not keeps(s, a))

# ------------------------------------------------------------------ resolution
static func resolve_player_action(s: Dictionary, a: Dictionary) -> String:
	var reason := check_action(s, a)
	var h := find(s, a.hero)
	var c := card(a.card)
	if keeps(s, a):
		# commit_cards put it with the exhausted cards, as it does every Exhaust card: kept, it goes to the discards
		if s.get("preview", false):
			var po: Dictionary = s.get("planned_out", {}).get(a.hero, {})
			if not po.is_empty():
				po.exhaust = int(po.get("exhaust", 0)) - 1
				po.discard = int(po.get("discard", 0)) + 1
		else:
			var at: int = h.exhaust.rfind(a.card)
			if at >= 0:
				h.exhaust.remove_at(at)
				h.discard.append(a.card)
				_log(s, "%s keeps %s." % [h.get("name", "?"), c.name])
	var burning: bool = exhausts(s, a)   # judged before its place is counted, as keeps() is
	var burnt_before: int = int(s.get("ordo_burnt", 0))
	var given: Array = [] if a.get("echo", false) else a.get("offer", [])
	if a.get("source", "") == "hand" and not a.get("echo", false) and (_burn_kw(a.card) or not given.is_empty()):
		var pb: Dictionary = s.get("pending_burn", {})
		pb[a.hero] = max(0, int(pb.get(a.hero, 0)) - (1 if _burn_kw(a.card) else 0) - given.size())
	if not given.is_empty():
		# the price burns first: the Offer card's own effect, and every card after it, finds these in the pile
		burnt_before += given.size()
		s.ordo_burnt = burnt_before
		var names := []
		for g in given:
			names.append(String(card(g).name))
		_log(s, "%s gives %s to the fire for %s." % [h.get("name", "?"), " and ".join(names), c.name])
	if burning:
		s.ordo_burnt = burnt_before + 1   # a fizzled card burns too: it is in the pile either way
	Relics.exhausted(s, h, given.size() + (1 if burning else 0), int(s.get("ordo_burnt", 0)) - given.size() - (1 if burning else 0))
	if not a.get("echo", false):
		s.ordo_pos = int(s.get("ordo_pos", 0)) + 1   # a fizzled card still holds its place, so the true last reads last
	if reason != "":
		_ev(s, {"t": "fizzle", "unit": a.hero, "text": "%s fizzles: %s" % [c.name, reason]})
		_log(s, "%s's %s fizzles (%s)." % [h.get("name", "?"), c.name, reason])
		return reason   # the Prime waiting for it stays for the next action (it used to be wiped, 2026-12-10)
	_ev(s, {"t": "act", "unit": h.id, "target": a.get("target", -1), "text": c.name, "card": a.card})
	_log(s, "%s uses %s." % [h.name, c.name])
	if not a.get("echo", false):
		tally(s, "cards_" + String(h.key))
	_static_tick(s, h)
	if h.dead:
		return "actor fell"
	if s.last_actor == h.id:
		_add_status(s, h, h, "momentum", 1, true)
		Paths.momentum_chain(s, h)
		Relics.chained(s, h)
	if s.last_actor == -1:
		s.first_actor = h.id
	s.last_actor = h.id
	s.acted_last = h.id
	var handoff: bool = s.get("prev_actor", -1) != -1 and s.get("prev_actor", -1) != h.id
	var ctx := {"x": a.get("x", 0), "course": int(a.get("course", -1)), "half": a.get("echo", false), "prime": 0 if a.get("echo", false) else s.prime,
		"follow": a.get("target", -1) != -1 and a.get("target", -1) == s.last_target,
		"burnt": burnt_before, "burning": burning, "offered": given.size(), "offered_cost": _cost_sum(given),
		"cost": int(a.get("cost", 0)), "base_cost": max(0, int(c.cost)), "handoff": handoff, "heroes_before": s.get("ordo_heroes", []).size() - (1 if s.get("ordo_heroes", []).has(h.id) else 0)}
	var relic_prime: int = 0 if a.get("echo", false) else Relics.card_prime(s, c)   # Kindling Coal
	ctx.prime = int(ctx.prime) + relic_prime
	ctx.first_bonus = 0 if a.get("echo", false) else Relics.finisher_bonus(s, h, c)   # Fencer's Cuff
	var thrifted: bool = a.get("thrift", false) if a.has("thrift") else (int(c.cost) > 0 and int(a.get("cost", 0)) < int(c.cost))
	if a.get("source", "") == "hand" and h.st.get("thrift", 0) > 0 and not a.get("echo", false) and thrifted:
		h.st.thrift -= 1   # Thrift: this card was planned at 1 less (a free card does not spend it)
	if not a.get("echo", false):
		s.prime = 0   # this action's own Prime effects build the next action's Prime
	var targets := _targets_for(s, h, c, a)
	var neuro: bool = h.st.neuro > 0
	if neuro:
		h.st.neuro = 0
	if a.get("source", "") == "belt":
		h.flask_round = true
		s.flasks_used = int(s.get("flasks_used", 0)) + 1
		tally(s, "flasks")   # starting-deck task (Apothecary)
		Paths.flask_used(s)
		s.belt_used.append(a.card)
		var fi: int = s.get("fresh_on_belt", []).find(a.card)
		if fi >= 0:
			s.fresh_on_belt.remove_at(fi)
	var grow_key := "%d:%s" % [h.id, String(a.card).trim_suffix("+")]
	ctx.grown = int(s.get("grown", {}).get(grow_key, 0))
	var opened := {}
	if not a.get("echo", false) and c.get("target", "") == "enemy" and not c.get("kw", []).has("Rite"):
		var tu := find(s, a.get("target", -1))
		if not tu.is_empty() and int(tu.st.get("twice", 0)) > 0:
			opened = tu   # Laid Open: this action against it resolves twice
			tu.st.twice = 0
	var prime0: int = int(ctx.get("prime", 0))
	ctx.prime_on = prime0   # Called Shot reads the Prime spent on it
	if c.get("kw", []).has("Shot"):
		_shot_begins(s, h, c, targets, ctx, a.get("echo", false))
	if not s.get("sim", false):
		s.cur_card = String(a.card).trim_suffix("+")   # the album credits this card with what its hits do (CardBook)
	_exec(s, h, c, targets, ctx, neuro)
	if ctx.get("shot", false) and not ctx.get("pierced", false) and int(ctx.get("pierce_bonus", 0)) > 0 and s.outcome == "":
		_pierce(s, h, c, {"t": "pierce", "n": 0}, ctx)   # a Shot with no Pierce of its own still takes what it was given
	if a.get("source", "") == "belt" and Relics.flask_used(s) and s.outcome == "" and not h.dead:
		_ev(s, {"t": "status", "unit": h.id, "text": "Glass-Blower's Pipe: again"})
		_exec(s, h, c, _targets_for(s, h, c, a), {"x": 0, "half": false, "prime": 0}, false)
	if not a.get("echo", false):
		_grew(s, grow_key)
	if not opened.is_empty() and not opened.dead and not h.dead and s.outcome == "":
		_ev(s, {"t": "status", "unit": opened.id, "text": "Laid Open: again"})
		_log(s, "%s's %s strikes again (Laid Open)." % [h.name, c.name])
		var ctx2 := ctx.duplicate()
		ctx2.prime = 0
		ctx2.consumed = 0
		ctx2.dealt = 0
		ctx2.erase("main")
		ctx2.grown = int(s.get("grown", {}).get(grow_key, 0))
		_exec(s, h, c, _targets_for(s, h, c, a), ctx2, false)
		_grew(s, grow_key)
	s.erase("cur_card")
	if int(ctx.get("prime", 0)) > 0:
		if ctx.get("prime_used", false):
			_prime_spent(s, int(ctx.prime))
		elif not a.get("echo", false):
			s.prime += max(0, int(ctx.prime) - relic_prime)   # Prime this action could not use carries to the next one (Gate 3)
	s.last_target = a.get("target", -1)
	h.played += 1
	if not a.get("echo", false):
		s.prev_actor = h.id
		s.ordo_spent_before = int(s.get("ordo_spent_before", 0)) + int(a.get("cost", 0))
		if not s.get("ordo_heroes", []).has(h.id):
			s.ordo_heroes = s.get("ordo_heroes", []) + [h.id]
		if c.get("target", "") in ["enemy", "all_enemies"] and _deals_damage(c):
			s.ordo_attacks = int(s.get("ordo_attacks", 0)) + 1
	if a.get("source", "") == "belt":
		_rite_fire(s, "flask", h)
	elif not a.get("echo", false):
		var subj: Dictionary = targets[0] if targets.size() > 0 and targets[0] != h else {}
		_rite_fire(s, "play", subj, h.id, "only", {"kw": c.get("kw", []), "cat": c.get("cat", "physical"), "handoff": ctx.get("handoff", false),
			"attack": c.get("target", "") in ["enemy", "all_enemies"] and _deals_damage(c),
			"cost": ctx.get("cost", 0), "base_cost": ctx.get("base_cost", 0), "heroes_before": ctx.get("heroes_before", 0)})
	if c.get("kw", []).has("Rite") and c.has("rite") and not a.get("echo", false):
		s.rites.append({"uid": s.next_id, "owner": h.id, "rite": c.rite, "name": c.name, "cat": c.get("cat", "physical"), "from_round": s.round})
		s.next_id += 1
		_ev(s, {"t": "status", "unit": h.id, "text": "Rite: " + c.name})
	if a.get("source", "") != "belt" and not a.get("echo", false):
		Paths.after_play(s, h, c, a, ctx, targets, prime0)
	else:
		Paths.after_action(s)
	if c.get("kw", []).has("Echo") and not a.get("echo", false):
		var e: Dictionary = a.duplicate()
		e.echo = true
		if Paths.echo_keeps_prime(h):
			e.prime = prime0   # the Chronomancer deck into Fatebinder: the Echo keeps its Prime
		e.echo_pos = int(s.get("ordo_pos", 0))
		e.echo_spent_before = int(s.get("ordo_spent_before", 0)) - int(a.get("cost", 0))
		s.echoes.append(e)
	return ""

static func resolve_echoes(s: Dictionary) -> void:
	for e in s.echoes:
		var h := find(s, e.hero)
		if h.is_empty():
			continue
		var c := card(e.card)
		_ev(s, {"t": "act", "unit": h.id, "target": e.get("target", -1), "text": c.name + " (Echo)", "card": e.card})
		_log(s, "%s's %s echoes." % [h.name, c.name])
		var targets := _targets_for(s, h, c, e)
		var ectx := {"x": e.get("x", 0), "half": true, "prime": int(e.get("prime", 0)), "cost": int(e.get("cost", 0)),
			"base_cost": max(0, int(c.cost)), "echo_pos": e.get("echo_pos", 0), "echo_spent_before": e.get("echo_spent_before", 0)}
		if c.get("kw", []).has("Shot"):
			if int(h.st.get("spanned", 0)) < 1:
				_ev(s, {"t": "fizzle", "unit": h.id, "text": "%s (Echo) fizzles: the bow is not Spanned" % c.name})
				continue   # an Echo of a Shot needs a fresh Span
			_shot_begins(s, h, c, targets, ectx, true)
		if not s.get("sim", false):
			s.cur_card = String(e.card).trim_suffix("+")
		_exec(s, h, c, targets, ectx, false)
		s.erase("cur_card")
		if int(ectx.prime) > 0 and ectx.get("prime_used", false):
			_prime_spent(s, int(ectx.prime))   # an Echo that kept its Prime spends it again
	s.echoes = []
	resolve_sly(s)

## Sly (2026-12-08): a hero who took no action this round plays the Sly cards in their hand for free once the Ordo
## and its Echoes are done, each at the foremost foe it can reach. Called from resolve_echoes, so every caller (the
## fight, the preview, the sims) gets it.
static func resolve_sly(s: Dictionary) -> void:
	for h in s.heroes.duplicate():
		if h.dead or int(h.get("played", 0)) > 0 or s.outcome != "" or int(h.st.get("freeze", 0)) > 0:
			continue   # a Frozen hero plays kit and flasks only, so no Sly card either
		var i := 0
		while i < h.hand.size():
			var cid: String = h.hand[i]
			var c := card(cid)
			if not c.get("kw", []).has("Sly"):
				i += 1
				continue
			var a := {"hero": h.id, "card": cid, "source": "sly", "cost": 0, "target": -1}
			if c.target == "enemy":
				for e in s.enemies:
					if not e.dead:
						a.target = e.id
						if check_action(s, a) == "":
							break
						a.target = -1
				if a.target == -1:
					i += 1
					continue   # nothing it can reach: it stays in hand and goes out with the rest
			elif c.target in ["ally", "ally_other", "adjacent_ally"]:
				i += 1
				continue
			h.hand.remove_at(i)
			h.discard.append(cid)
			card_stat(s, h, cid, 4)
			_ev(s, {"t": "status", "unit": h.id, "text": "Sly: " + c.name})
			resolve_player_action(s, a)
			if s.outcome != "":
				return

# ------------------------------------------------------------------ the bow (the Pursuivant, 2026-12-17)
## How many Spans a hero's bow holds: one, two with Brace of Bows (the Arbalester's mastery), one more under The Arbalest.
static func span_cap(h: Dictionary) -> int:
	return 1 + (1 if Paths.has_m(h, "arbalester") else 0) + int(h.get("st", {}).get("bow_extra", 0))

## Span: the bow becomes Spanned, up to what it holds. A Fouled Bolt drawn this round spoils the next Span.
static func _span(s: Dictionary, h: Dictionary, n: int) -> void:
	if n <= 0 or h.get("side", "") != "hero":
		if n < 0:
			h.st.spanned = max(0, int(h.st.spanned) + n)
		return
	if int(h.st.get("fouled", 0)) > 0:
		h.st.fouled = int(h.st.fouled) - 1
		_ev(s, {"t": "status", "unit": h.id, "text": "Fouled: the Span fails"})
		_log(s, "%s's bolt is fouled; the Span fails." % h.name)
		return
	var before: int = int(h.st.spanned)
	h.st.spanned = min(span_cap(h), before + n)
	if h.st.spanned > before:
		tally(s, "spans", h.st.spanned - before)
		_ev(s, {"t": "status", "unit": h.id, "text": "Spanned", "sfx": "status.spanned"})
		_log(s, "%s spans the bow." % h.name)
		Relics.spanned(s, h)   # Windlass Crank, Splintered Pavise

## A Shot uses the Span and takes the bonuses waiting for the next Shot.
static func _shot_begins(s: Dictionary, h: Dictionary, c: Dictionary, targets: Array, ctx: Dictionary, echo: bool) -> void:
	h.st.spanned = max(0, int(h.st.spanned) - 1)
	ctx.shot = true
	if not echo:
		ctx.first_bonus = int(ctx.get("first_bonus", 0)) + int(h.st.shot_dmg) + int(h.st.shot_dmg_fight)
		ctx.pierce_bonus = int(h.st.shot_pierce) + int(h.st.pierce_plus) + int(h.st.get("shot_pierce_fight", 0))
		h.st.shot_dmg = 0
		h.st.shot_dmg_fight = 0
		h.st.shot_pierce = 0
		h.st.shot_pierce_fight = 0
		h.st.shot_cheap = 0
		tally(s, "shots")
	else:
		ctx.pierce_bonus = int(h.st.pierce_plus)
	var t: Dictionary = targets[0] if targets.size() > 0 else {}
	Paths.shot_begins(s, h, t, ctx)

## The foes standing behind `t` in rank order (a wide foe counts once).
static func behind_of(s: Dictionary, t: Dictionary) -> Array:
	var arr: Array = side_arr(s, t)
	var i := arr.find(t)
	return [] if i < 0 else arr.slice(i + 1)

## Pierce N: after the hit, the foe directly behind the card's target takes N, plus any damage the target could not take
## because it died ("all": every foe behind). Physical, so Block stops it, unless the card names a course: then the
## course it carries is laid on that foe too.
static func _pierce(s: Dictionary, actor: Dictionary, c: Dictionary, fx: Dictionary, ctx: Dictionary) -> void:
	ctx.pierced = true
	var line: Array = ctx.get("behind", [])
	var main: Dictionary = ctx.get("main", {})
	if line.is_empty() and not main.is_empty() and not main.get("dead", false):
		line = behind_of(s, main)   # a rider's Pierce, or a Pierce with no hit before it
	var n: int = _amt(s, actor, main, fx, ctx) + int(ctx.get("pierce_bonus", 0)) + Paths.pierce_bonus(s, actor, main, ctx)
	var carry: int = int(ctx.get("overkill", 0))
	var all: bool = fx.get("all", false) or int(main.get("st", {}).get("lined", 0)) > 0   # Set Them in a Row
	var hits := 0
	for e in line:
		if typeof(e) != TYPE_DICTIONARY or e.get("dead", true) or e.get("side", "") != "enemy":
			continue
		var amount: int = n + carry
		if amount > 0:
			amount += _take_prime(ctx)
			var dealt := _attack(s, actor, e, amount, true, {})
			ctx.dealt = int(ctx.get("dealt", 0)) + dealt
			tally(s, "pierce", dealt)
			if e.dead:
				ctx.pierce_killed = true
				ctx.killed = true
		if fx.has("e") and not e.dead:
			_apply_element(s, actor, e, String(fx.e) if String(fx.e) != "chosen" else _chosen_course(ctx, main), int(fx.get("en", 1)), String(fx.get("attr", "stable")))
		Paths.pierced(s, actor, e)
		hits += 1
		carry = 0
		if not all:
			break
	if hits > 0:
		_ev(s, {"t": "status", "unit": actor.id, "text": "Pierce"})

## The course the player chose when queuing the card; unchosen (the bots), the target's largest course, else Fire.
static func _chosen_course(ctx: Dictionary, t: Dictionary) -> String:
	var pick: int = int(ctx.get("course", -1))
	if pick >= 0 and pick < Data.ELEMENTS.size():
		return Data.ELEMENTS[pick]
	var best := _largest(t, false) if not t.is_empty() and t.has("elements") else ""
	return best if best != "" else "fire"

# ------------------------------------------------------------------ Confess (the Pursuivant, 2026-12-17)
## A Confessed foe's resistance to a course steps down one level (two under Put to the Question) while it lasts:
## immune to resists, resists to normal, normal to weak. "physical" is a course for this.
const RESIST_STEPS := ["immune", "resist", "", "weak"]

static func res_of(t: Dictionary, e: String) -> String:
	var r: String = String(t.get("resist", {}).get(e, ""))
	var cf: Dictionary = t.get("confess", {})
	if not cf.has(e) or int(cf[e].get("rounds", 0)) <= 0:
		return r
	var i: int = RESIST_STEPS.find(r)
	return RESIST_STEPS[min(RESIST_STEPS.size() - 1, i + int(cf[e].get("steps", 1)))]

## The course a foe Confesses to when no one chose (the bots): what it resists most, physical first if the card allows.
static func _confess_default(t: Dictionary, phys: bool) -> String:
	var res: Dictionary = t.get("resist", {})
	if phys and String(res.get("physical", "")) in ["resist", "immune"]:
		return "physical"
	for lvl in ["immune", "resist"]:
		for el in Data.ELEMENTS:
			if String(res.get(el, "")) == lvl:
				return el
	var best := _largest(t, false)
	return best if best != "" else "fire"

static func confessed(t: Dictionary) -> bool:
	for e in t.get("confess", {}):
		if int(t.confess[e].get("rounds", 0)) > 0:
			return true
	return false

static func _confess(s: Dictionary, actor: Dictionary, t: Dictionary, e: String, rounds: int) -> void:
	if t.get("side", "") != "enemy" or t.dead:
		return
	if not t.has("confess"):
		t.confess = {}
	var steps: int = 2 if Paths.has_m(actor, "inquisitor") else 1   # Put to the Question
	var cur: Dictionary = t.confess.get(e, {})
	t.confess[e] = {"rounds": max(rounds, int(cur.get("rounds", 0))), "steps": max(steps, int(cur.get("steps", 0))), "fresh": true}
	tally(s, "confess")
	_ev(s, {"t": "status", "unit": t.id, "text": "Confesses: " + ("Physical" if e == "physical" else Data.ELEMENT_STATUS[e]), "sfx": "confess"})
	_log(s, "%s confesses to %s." % [t.name, e])
	Paths.confessed(s, actor, t, e)

static func _grew(s: Dictionary, key: String) -> void:
	if not s.has("grown"):
		s.grown = {}
	s.grown[key] = int(s.grown.get(key, 0)) + 1

## Play data (2026-12-08): per card, how often it was drawn, played, left unplayed at round end, kept by Retain and
## played by Sly, keyed "<calling>:<card id>". Read by Telemetry when the fight ends; the sims ignore it.
static func card_stat(s: Dictionary, h: Dictionary, cid: String, i: int) -> void:
	if s.get("sim", false):
		return
	if not s.has("cstats"):
		s.cstats = {}
	var k := "%s:%s" % [String(h.get("key", "?")), cid]
	var row: Array = s.cstats.get(k, [0, 0, 0, 0, 0])
	row[i] = int(row[i]) + 1
	s.cstats[k] = row

static func _targets_for(s: Dictionary, h: Dictionary, c: Dictionary, a: Dictionary) -> Array:
	match c.target:
		"self":
			return [h]
		"all_enemies":
			return s.enemies.duplicate()
		"all_allies":
			return s.heroes.duplicate()
		_:
			var t := find(s, a.get("target", -1))
			if t.is_empty():
				return []
			return [t]

## One place in the foes' queue. A foe that was Delayed last round holds a place for each action it owes, ahead of
## its own: the owed action is taken under the intent and target it had when it was Delayed, then the foe's own.
static func resolve_enemy_action(s: Dictionary, id: int) -> void:
	var e := find(s, id)
	if e.is_empty() or e.dead or e.get("postponed", false) or e.get("owed", []).is_empty():
		_enemy_act(s, id)
		return
	var o: Dictionary = e.owed.pop_front()
	var own := [e.intent, e.intent_target, e.get("intent_lock", false)]
	e.intent = String(o.intent)
	e.intent_target = int(o.target)
	e.intent_lock = bool(o.lock)
	e.owed_weak = bool(o.get("weak", false))   # Stopped Clock: this owed action's hits deal less (see _attack)
	_enemy_act(s, id)
	e.owed_weak = false
	e.intent = own[0]
	e.intent_target = own[1]
	e.intent_lock = own[2]

## The unit as the foes' queue shows it at place `i`: the foe itself, or, for a place that holds an owed action, a
## copy carrying that action's intent and target (for intent_of, victim_of and the interface; never to be changed).
static func queue_view(s: Dictionary, i: int) -> Dictionary:
	var q: Array = s.get("enemy_queue", [])
	if i < 0 or i >= q.size():
		return {}
	var e := find(s, q[i])
	if e.is_empty() or e.get("postponed", false):
		return e
	var k := 0   # which of this foe's places this is
	for j in i:
		if q[j] == q[i]:
			k += 1
	var ow: Array = e.get("owed", [])
	if k >= ow.size():
		return e
	var v: Dictionary = e.duplicate()
	v.intent = String(ow[k].intent)
	v.intent_target = int(ow[k].target)
	v.intent_lock = bool(ow[k].lock)
	v.owed_place = true
	return v

static func _enemy_act(s: Dictionary, id: int) -> void:
	_foes_turn_start(s)
	var e := find(s, id)
	if e.is_empty() or e.dead or s.outcome != "":
		return
	var intent := intent_of(e)
	if intent.is_empty():
		return
	if e.postponed:
		_ev(s, {"t": "status", "unit": e.id, "text": "Waits"})
		return
	e.astrolabe = false   # the Stilled Astrolabe Hand's opening lasts until the foe next acts
	Paths.foe_turn(s, e)
	if e.dead or s.outcome != "":
		return
	if e.st.stun > 0:
		e.st.stun = 0
		e.st.tenacity = TENACITY_FOE
		_ev(s, {"t": "status", "unit": e.id, "text": "Stunned", "sfx": "stun"})
		_log(s, "%s is stunned and loses its action." % e.name)
		if RULES.traits:
			_trait(s, e, "lost_action", [e])
		return
	if e.st.freeze > 0:
		e.st.freeze = 0
		e.st.tenacity = TENACITY_FOE
		_ev(s, {"t": "status", "unit": e.id, "text": "Frozen", "sfx": "frozen"})
		_log(s, "%s is frozen solid and loses its action." % e.name)
		if RULES.traits:
			_trait(s, e, "lost_action", [e])
		return
	_static_tick(s, e)
	if e.dead:
		return
	# a foe's Block lasts from its own action until its next one, through the heroes' turn; Fortify keeps it one action
	# more per stack, as a hero's Fortify keeps it one round more (2026-12-03: foes spent it at round start, so 1 did nothing)
	if e.st.fortify > 0:
		e.st.fortify -= 1
	else:
		e.block = 0
	var fx: Array = intent.fx
	var name: String = intent.name
	if e.st.silence > 0:
		e.st.silence = 0
		e.st.tenacity = TENACITY_FOE   # Drown is a lost action like Stun and Freeze (Cole, 2026-12-16)
		fx = [{"t": "dmg", "n": 3}]
		name = "Choked Blow"
	elif e.st.neuro > 0:
		e.st.neuro = 0
		fx = [intent.fx[0]]
	var targets := []
	match intent.target:
		"all_heroes":
			targets = s.heroes.duplicate()
		"front2":
			targets = s.heroes.slice(0, 2)
		"back2":
			targets = s.heroes.slice(max(0, s.heroes.size() - 2))
		"all_allies":
			targets = s.enemies.duplicate()
		"self":
			targets = [e]
		"ally_lowest", "ally_front":
			var t := find(s, e.intent_target)
			if t.is_empty():
				t = e
			targets = [t]
		_:
			var t := victim_of(s, e)
			if t.is_empty() or t.dead:
				if s.heroes.is_empty():
					return
				t = s.heroes[0] if intent.target == "front" else s.heroes[-1]
			if intent.kind == "attack":
				t = _redirect_hero_target(s, t)
				var mt := Paths.mirror(s, e, t)
				if not mt.is_empty():
					t = mt   # The Silvered Room: the blow strikes the foe beside its attacker
					tally(s, "turned")
					Paths.turned(s, e)
			targets = [t]
	if e.turned != -1:
		var v := find(s, e.turned)
		e.turned = -1
		if not v.is_empty() and not v.dead and intent.kind == "attack":
			targets = [v]
			tally(s, "turned")   # starting-deck task: a foe's attack turned on its own
			Paths.turned(s, e)
	var tids := []
	for tt in targets:
		tids.append(tt.id)
	_ev(s, {"t": "act", "unit": e.id, "target": targets[0].id if targets.size() == 1 else -1, "targets": tids, "text": name, "intent": intent.duplicate(true)})
	_log(s, "%s: %s." % [e.name, name])
	s.enemy_phase = true
	_exec(s, e, {"name": name, "cat": "physical", "attr": "", "fx": fx}, targets, {"x": 0, "half": false, "prime": 0}, false)
	s.enemy_phase = false

static func _redirect_hero_target(s: Dictionary, t: Dictionary) -> Dictionary:
	for h in s.heroes:
		if h.st.taunt > 0:
			if h != t:
				_ev(s, {"t": "status", "unit": h.id, "text": "Taunt!"})
				_log(s, "%s draws the blow (Taunt)." % h.name)
			return h
	if t.guarded_by != -1:
		var g := find(s, t.guarded_by)
		if not g.is_empty() and not g.dead:
			_ev(s, {"t": "status", "unit": g.id, "text": "Guard!"})
			_log(s, "%s guards %s." % [g.name, t.name])
			return g
	return t

static func _redirect_enemy_target(s: Dictionary, t: Dictionary) -> Dictionary:
	if t.guarded_by != -1:
		var g := find(s, t.guarded_by)
		if not g.is_empty() and not g.dead:
			_ev(s, {"t": "status", "unit": g.id, "text": "Guard!"})
			_log(s, "%s guards %s." % [g.name, t.name])
			return g
	return t

static func _static_tick(s: Dictionary, u: Dictionary) -> void:
	var st: int = u.elements.lightning
	if st > 0 and Paths.ailments_hurt(u):
		_ev(s, {"t": "status", "unit": u.id, "text": "Static"})
		_hurt(s, null, u, st, {"magic": true})   # a course: past Block, into Armor

# ------------------------------------------------------------------ quantities and conditions
## A named quantity read by card scaling ("per") and conditions ("if"). "t." prefix reads the target.
static func q(s: Dictionary, actor: Dictionary, t: Dictionary, name: String, ctx: Dictionary) -> float:
	var u: Dictionary = actor
	var key := name
	if name.begins_with("t."):
		u = t
		key = name.substr(2)
	elif name.begins_with("m."):
		u = ctx.get("main", {})
		key = name.substr(2)
	elif name.begins_with("f."):
		u = in_front_of(s, actor)   # the hero in front of you ({} in rank 1: every read is 0)
		key = name.substr(2)
	match key:
		"x": return ctx.get("x", 0)
		"lost": return ctx.get("lost", 0)
		"burnt": return ctx.get("burnt", s.get("ordo_burnt", 0))   # cards exhausted before this one in the Ordo
		"offered": return ctx.get("offered", 0)             # cards given up for this Offer card (0 when it was paid for)
		"offered_cost": return ctx.get("offered_cost", 0)   # the vigour those cards cost
		"carried": return s.get("carried", 0)
		"base_cost": return ctx.get("base_cost", 0)
		"vigour_left": return s.get("vigour_left", 0)
		"vigour_spent": return s.get("vigour_spent", 0)
		"vigour_pool": return s.get("energy", 0)
		"cost": return ctx.get("cost", 0)
		"ordo_pos": return ctx.get("echo_pos", s.get("ordo_pos", 0))
		"ordo_len": return s.get("ordo_len", 0)
		"ordo_after": return max(0, int(s.get("ordo_len", 0)) - int(s.get("ordo_pos", 0)))
		"spent_before": return ctx.get("echo_spent_before", s.get("ordo_spent_before", 0))
		"heroes_before": return ctx.get("heroes_before", 0)
		"handoff": return 1 if ctx.get("handoff", false) and not ctx.get("half", false) else 0
		"first": return 1 if int(s.get("ordo_pos", 0)) == 1 and not ctx.get("half", false) else 0
		"last": return 1 if int(s.get("ordo_pos", 0)) >= int(s.get("ordo_len", 0)) and not ctx.get("half", false) else 0
		"consumed": return ctx.get("consumed", 0)
		"ward_foes": return ctx.get("ward_foes", 0)            # foes this card took Ward from
		"armor_lost": return ctx.get("armor_lost", 0)          # Armor this card broke
		"handoff_front":
			# the hero in front of you acted just before this card
			var fr := in_front_of(s, actor)
			return 1 if ctx.get("handoff", false) and not ctx.get("half", false) and not fr.is_empty() and int(s.get("prev_actor", -1)) == int(fr.id) else 0
		"broke_block": return s.get("broke_block_round", 0)    # foes made to lose Block this round
		"foes_block":
			var n := 0
			for e in s.enemies:
				if not e.dead and int(e.block) > 0:
					n += 1
			return n
		"foes_armor":
			var n := 0
			for e in s.enemies:
				if not e.dead and int(e.armor) > 0:
					n += 1
			return n
		"ward_lost": return ctx.get("ward_lost", 0)            # Ward this card took, all foes together
		"pierce_killed": return 1 if ctx.get("pierce_killed", false) else 0
		"prime_on": return ctx.get("prime_on", 0)              # the Prime that was waiting for this card
		"foes_fire":
			var n := 0
			for e in s.enemies:
				if not e.dead and e.elements.fire > 0:
					n += 1
			return n
		"vessel_kinds":
			for h in s.heroes:
				if h.get("key", "") == "vessel" and not h.dead:
					return q(s, h, h, "held_kinds", ctx)
			return 0
		"dealt": return ctx.get("dealt", 0)
		"killed": return 1 if ctx.get("killed", false) else 0
		"prime_count": return s.get("primes_consumed", 0)
		"primed_actions": return s.get("primed_actions", 0)
		"reactions": return s.get("reactions_round", 0)
		"enemies": return (s.enemies if actor.get("side", "hero") == "hero" else s.heroes).size()
		"allies": return side_arr(s, actor).size()
		"ally_hurt":
			for o in side_arr(s, actor):
				if o != actor and float(o.hp) / o.max_hp < 0.5:
					return 1
			return 0
		"ally_hurt75":
			for o in side_arr(s, actor):
				if float(o.hp) / o.max_hp <= 0.75:
					return 1
			return 0
		"hero_dd":
			for h in s.heroes:
				if h.deaths_door:
					return 1
			return 0
		"hero_stress":
			var m := 0
			for h in s.heroes:
				m = max(m, h.stress)
			return m
		"allies_dd":
			var n := 0
			for h in s.heroes:
				if h.deaths_door:
					n += 1
			return n
		"same_target": return 1 if ctx.get("follow", false) else 0
		"round": return s.round
		"incoming": return _incoming(s, -1)
		"incoming_me": return _incoming(s, actor.id)
		"attackers":
			var n := 0
			for e in s.enemies:
				if strikes(s, e, actor):
					n += 1
			return n
		"elements_all":
			var seen := {}
			for e in s.enemies:
				for el in Data.ELEMENTS:
					if e.elements[el] > 0:
						seen[el] = true
			return seen.size()
		"total_bleed":
			var n := 0
			for e in s.enemies:
				n += e.st.bleed
			return n
		"total_frost":
			var n := 0
			for e in s.enemies:
				n += e.elements.frost
			return n
		"total_hex":
			var n := 0
			for e in s.enemies:
				n += e.st.hex
			return n
		"total_doom":
			var n := 0
			for e in s.enemies:
				n += e.st.doom
			return n
		"flasks": return s.get("belt", []).size()
		"foes_frosted":
			var n := 0
			for e in s.enemies:
				if not e.dead and e.elements.frost > 0:
					n += 1
			return n
		"flasks_used": return Relics.flasks_counted(s)
	if u.is_empty():
		return 0
	match key:
		"hp", "max_hp", "block", "armor", "ward", "stress", "grit", "omen", "played", "resolve":
			return u.get(key, 0)
		"missing_hp": return u.max_hp - u.hp
		"hp_pct": return 100.0 * u.hp / max(1, u.max_hp)
		"dd": return 1 if u.get("deaths_door", false) else 0
		"rank": return rank_of(s, u)
		"elements", "spectrum": return elements_on(u)
		"ailments": return _debuff_count(u)
		"delayed": return 1 if int(u.get("delayed_round", -1)) == int(s.round) else 0
		"incoming_to": return _incoming(s, u.id)
		"targeted":
			var n := 0
			for e in s.enemies:
				if strikes(s, e, u):
					n += 1
			return n
		"scars": return u.get("scars", 0)
		"lost_round": return u.get("lost_round", 0)
		"held_total", "held_kinds", "held_max", "held_min":
			var tot := 0
			var kinds := 0
			var mx := 0
			var mn := 99
			for el in Data.ELEMENTS:
				var v: int = u.get("held", {}).get(el, 0)
				tot += v
				if v > 0:
					kinds += 1
					mn = min(mn, v)
				mx = max(mx, v)
			match key:
				"held_total": return tot
				"held_kinds": return kinds
				"held_max": return mx
			return mn if kinds > 0 else 0
		"el_total":
			var n := 0
			for el in Data.ELEMENTS:
				n += u.elements[el]
			return n
		"el_max":
			var n := 0
			for el in Data.ELEMENTS:
				n = max(n, u.elements[el])
			return n
		"attuned": return u.elements[Data.ELEMENTS[actor.get("attuned", 0)]]
		"attacking":
			var it := intent_of(u) if u.side == "enemy" else {}
			return 1 if not it.is_empty() and it.kind == "attack" else 0
		"targeting_me":
			if u.side == "hero":
				for e in s.enemies:
					if strikes(s, e, u):
						return 1
				return 0
			var it := intent_of(u) if u.side == "enemy" else {}
			return 1 if u.side == "enemy" and strikes(s, u, actor) else 0
		"moved": return 1 if u.moved else 0
		"spanned": return u.st.get("spanned", 0)
		"moved_foes": return u.get("moved_foes", 0)
		"spanned_start": return u.get("spanned_start", 0)
		"confessed": return 1 if confessed(u) else 0
		"behind": return behind_of(s, u).size()
		"exhaust", "discard", "hand", "draw":
			var n: int = u.get(key, []).size()
			# the Ordo preview (simulate) never commits the planned cards, so it sees them still in hand and not yet
			# in discard or exhaust; correct it so the preview reads what the real round will read
			if s.get("preview", false) and u.get("side", "") == "hero":
				var pl: Dictionary = s.get("planned_out", {}).get(u.id, {})
				n += int(pl.get(key, 0))
			return max(0, n)
		"exhausted":
			# "your exhausted cards": the pile as it stands when this card is played. Cards later in the Ordo have not
			# burnt yet, and the card being played does not count itself.
			var ex: int = u.get("exhaust", []).size()
			if s.get("preview", false) and u.get("side", "") == "hero":
				ex += int(s.get("planned_out", {}).get(u.id, {}).get("exhaust", 0))
			ex -= int(s.get("pending_burn", {}).get(u.get("id", -1), 0))
			if ctx.get("burning", false) and u == actor:
				ex -= 1
			return max(0, ex)
		"debuffs": return _debuff_count(u)
	if Data.ELEMENTS.has(key):
		return u.elements[key]
	if key.begins_with("held_") and Data.ELEMENTS.has(key.substr(5)):
		return u.get("held", {}).get(key.substr(5), 0)
	if key == "mark":
		return marked(s, u)
	if u.st.has(key):
		return u.st[key]
	return 0

## A unit's Mark, counting Toad-Stone (a foe with 6 or more Hex counts as Marked).
static func marked(s: Dictionary, u: Dictionary) -> int:
	var m: int = int(u.get("st", {}).get("mark", 0))
	return m if m > 0 else (1 if Relics.toad_marked(s, u) else 0)

static func cond(s: Dictionary, actor: Dictionary, t: Dictionary, c: String, ctx: Dictionary) -> bool:
	if c == "":
		return true
	for alt in c.split("|"):   # "a|b&c": a, or b and c
		var ok := true
		for part in alt.split("&"):
			if not _cond1(s, actor, t, part.strip_edges(), ctx):
				ok = false
				break
		if ok:
			return true
	return false

## The hero standing directly in front of `u` (rank one nearer the foes), or {} in rank 1.
static func in_front_of(s: Dictionary, u: Dictionary) -> Dictionary:
	if u.is_empty() or u.get("side", "") != "hero":
		return {}
	var i: int = s.heroes.find(u)
	return s.heroes[i - 1] if i > 0 and not s.heroes[i - 1].dead else {}

static func _cond1(s: Dictionary, actor: Dictionary, t: Dictionary, c: String, ctx: Dictionary) -> bool:
	for op in [">=", "<=", "==", "!=", ">", "<"]:
		var i := c.find(op)
		if i > 0:
			var lhs := q(s, actor, t, c.substr(0, i), ctx)
			var rs := c.substr(i + op.length())
			var rhs := float(rs) if rs.is_valid_float() else q(s, actor, t, rs, ctx)
			match op:
				">=": return lhs >= rhs
				"<=": return lhs <= rhs
				"==": return lhs == rhs
				"!=": return lhs != rhs
				">": return lhs > rhs
				"<": return lhs < rhs
	if c.begins_with("!"):
		return q(s, actor, t, c.substr(1), ctx) == 0
	return q(s, actor, t, c, ctx) > 0

## Does foe e's planned attack land on hero h? Follows the redirection the strike will really take: Taunt pulls a
## single-target blow, Guard takes it for the guarded hero, front2/back2 hit by rank, all_heroes hits everyone.
static func strikes(s: Dictionary, e: Dictionary, h: Dictionary) -> bool:
	var it := intent_of(e)
	if it.is_empty() or it.kind != "attack" or e.dead or e.get("postponed", false) or h.is_empty() or h.dead:
		return false
	match String(it.target):
		"all_heroes": return true
		"front2": return rank_of(s, h) <= 2
		"back2": return rank_of(s, h) >= 3
	var victim: Dictionary = victim_of(s, e)
	if it.target in SINGLE_TARGETS:
		for th in s.heroes:
			if not th.dead and th.st.get("taunt", 0) > 0:
				victim = th
				break
	if not victim.is_empty() and victim.get("guarded_by", -1) != -1:
		var g := find(s, victim.guarded_by)
		if not g.is_empty() and not g.dead:
			victim = g
	return not victim.is_empty() and victim.id == h.id

static func _incoming(s: Dictionary, only_id: int) -> int:
	var total := 0
	for e in s.enemies:
		var it := intent_of(e)
		if it.is_empty() or it.kind != "attack" or e.get("postponed", false) or e.dead:
			continue
		if only_id != -1 and not strikes(s, e, find(s, only_id)):
			continue
		for f in it.fx:
			if f.t == "dmg":
				total += (int(f.n) + e.st.might) * int(f.get("times", 1))
	return total

static func _debuff_count(u: Dictionary) -> int:
	var n := 0
	for el in Data.ELEMENTS:
		n += u.elements[el]
	for k in ["bleed", "vulnerable", "mark", "hex", "doom"]:
		n += u.st.get(k, 0)
	return n

## Scaled amount: n + k * per, capped by max; halved for echoes.
static func _amt(s: Dictionary, actor: Dictionary, t: Dictionary, fx: Dictionary, ctx: Dictionary) -> int:
	var n: float = fx.get("n", 0)
	if fx.has("per"):
		n += float(fx.get("k", 1)) * q(s, actor, t, fx.per, ctx)
	if fx.has("grow"):
		n += float(fx.grow) * int(ctx.get("grown", 0))   # grows by this much each time the card has resolved this fight
	if fx.has("max"):
		n = min(n, float(fx.max))
	var v := int(floor(n))
	if ctx.get("half", false) and v != 0:
		v = int(ceil(v / 2.0)) if v > 0 else -int(ceil(-v / 2.0))   # an Echo halves sheds and losses too
	return v

# ------------------------------------------------------------------ effects
static func _fx_targets(s: Dictionary, actor: Dictionary, fx: Dictionary, base: Array) -> Array:
	var to: String = fx.get("to", "")
	match to:
		"", "target":
			return base
		"self":
			return [actor]
		"all_enemies":
			return (s.enemies if actor.side == "hero" else s.heroes).duplicate()
		"all_allies":
			return side_arr(s, actor).duplicate()
		"allies_other":
			var o := []
			for u in side_arr(s, actor):
				if u != actor:
					o.append(u)
			return o
		"adjacent", "behind", "in_front":
			var o := []
			for t in base:
				var arr := side_arr(s, t)
				var i := arr.find(t)
				var js := [i - 1, i + 1] if to == "adjacent" else ([i + 1] if to == "behind" else [i - 1])
				for j in js:
					if j >= 0 and j < arr.size() and not o.has(arr[j]):
						o.append(arr[j])
			return o
		"front_enemy":
			var arr: Array = s.enemies if actor.side == "hero" else s.heroes
			return [arr[0]] if arr.size() > 0 else []
		"rear_enemy":
			var arr: Array = s.enemies if actor.side == "hero" else s.heroes
			return [arr[arr.size() - 1]] if arr.size() > 0 else []
		"behind_all":
			# the card's target and every foe behind it
			var o := []
			for t in base:
				if not o.has(t):
					o.append(t)
				for b in behind_of(s, t):
					if not o.has(b):
						o.append(b)
			return o
		"and_behind":
			var o := []
			for t in base:
				if not o.has(t):
					o.append(t)
				var bl := behind_of(s, t)
				if not bl.is_empty() and not o.has(bl[0]):
					o.append(bl[0])
			return o
		"only_behind_all":
			var o := []
			for t in base:
				for b in behind_of(s, t):
					if not o.has(b):
						o.append(b)
			return o
		"in_front_or_self":
			var f := in_front_of(s, actor)
			return [f] if not f.is_empty() else [actor]
		"victim":
			# the hero the card's foe means to strike (after Taunt and Guard)
			var o := []
			for t in base:
				if t.get("side", "") == "enemy":
					for h in s.heroes:
						if strikes(s, t, h) and not o.has(h):
							o.append(h)
			return o
		"most_afflicted":
			var best: Dictionary = {}
			for h in s.heroes:
				if not h.dead and (best.is_empty() or _debuff_count(h) > _debuff_count(best)):
					best = h
			return [best] if not best.is_empty() else []
		"ranks":
			# the foes in the listed ranks ("r": [1, 2]); "r_x": ranks 1 to X (at most 4)
			var arr: Array = s.enemies if actor.side == "hero" else s.heroes
			var rr: Array = fx.get("r", [])
			var o := []
			for u in arr:
				if u.dead:
					continue
				for r in ranks_of(s, u):
					if rr.has(r) and not o.has(u):
						o.append(u)
			return o
		"front2":
			var arr: Array = s.enemies if actor.side == "hero" else s.heroes
			return arr.slice(0, 2)
		"self_adjacent":
			var arr := side_arr(s, actor)
			var i := arr.find(actor)
			var o := []
			for j in [i - 1, i + 1]:
				if i >= 0 and j >= 0 and j < arr.size():
					o.append(arr[j])
			return o
		"killer":
			var k := find(s, int(actor.get("last_hit_by", -1)))
			return [k] if not k.is_empty() and not k.dead else []
		"lowest_ally":
			var best: Dictionary = {}
			for u in side_arr(s, actor):
				if best.is_empty() or float(u.hp) / u.max_hp < float(best.hp) / best.max_hp:
					best = u
			return [best] if not best.is_empty() else []
		"attackers":
			var o := []
			for e in s.enemies:
				if strikes(s, e, actor):
					o.append(e)
			return o
	return base

static func _exec(s: Dictionary, actor: Dictionary, c: Dictionary, targets: Array, ctx: Dictionary, only_first: bool) -> void:
	var list: Array = c.fx
	if only_first and list.size() > 1:
		list = [list[0]]
		_ev(s, {"t": "status", "unit": actor.id, "text": "Neurotoxin"})
	var physical: bool = c.get("cat", "physical") == "physical"
	for k in ["consumed", "dealt"]:
		if not ctx.has(k):
			ctx[k] = 0
	if not ctx.has("main"):
		ctx.main = targets[0] if targets.size() > 0 else {}
	for fi in list.size():
		var fx: Dictionary = list[fi]
		if actor.dead or s.outcome != "":
			return
		if fx.t == "dmg" and fx.get("bonus", false):
			continue   # folded into the hit before it (see below)
		if fx.get("r_x", false):
			fx = fx.duplicate()
			fx.r = range(1, min(4, int(ctx.get("x", 0))) + 1)   # "the foes in ranks 1 to X"
		var tl := _fx_targets(s, actor, fx, targets)
		if fx.t in ["self_block", "self_status", "armor", "advance", "retreat", "attune", "attune_to", "prime", "energy", "omen", "self_dmg", "self_stress", "to_front", "span"] and not fx.has("to"):
			tl = [actor]
		if fx.t == "pierce":
			# Pierce runs once for the card, along the line behind its target (see _pierce)
			if c_if_ok(s, actor, ctx.get("main", {}), String(fx.get("if", "")), ctx):
				_pierce(s, actor, c, fx, ctx)
			continue
		var c_if: String = fx.get("if", "")
		for t in tl.duplicate():
			if typeof(t) != TYPE_DICTIONARY or t.is_empty():
				continue
			if t.dead and fx.t != "add":
				continue
			if c_if != "" and not cond(s, actor, t, c_if, ctx):
				continue
			if fx.t == "dmg":
				# "Deal N more" (bonus) effects right after this hit add to it rather than striking again
				var extra := 0
				for bj in range(fi + 1, list.size()):
					var b: Dictionary = list[bj]
					if b.t != "dmg" or not b.get("bonus", false):
						break
					if String(b.get("if", "")) == "" or cond(s, actor, t, String(b["if"]), ctx):
						extra += _amt(s, actor, t, b, ctx)
				ctx.bonus = extra
			_fx1(s, actor, c, fx, t, ctx, physical)
			ctx.bonus = 0
			if actor.dead or s.outcome != "":
				break
	_check_outcome(s)

static func c_if_ok(s: Dictionary, actor: Dictionary, t: Dictionary, c_if: String, ctx: Dictionary) -> bool:
	return c_if == "" or cond(s, actor, t, c_if, ctx)

static func _fx1(s: Dictionary, actor: Dictionary, c: Dictionary, fx: Dictionary, t: Dictionary, ctx: Dictionary, physical: bool) -> void:
	var n := _amt(s, actor, t, fx, ctx)
	match fx.t:
		"dmg":
			var times: int = fx.get("times", 1)
			if fx.has("times_per"):
				times += int(q(s, actor, t, fx.times_per, ctx))
			var tt: Dictionary = t
			if actor.side == "hero" and tt.side == "enemy":
				tt = _redirect_enemy_target(s, tt)
			n += int(ctx.get("bonus", 0))
			for i in times:
				if tt.dead or actor.dead:
					break
				if n + int(ctx.prime) <= 0:
					break   # a hit of nothing does not land: no Might, no Dodge spent, no Thorns or Riposte
				var amount: int = n + _take_prime(ctx) + int(ctx.get("first_bonus", 0))   # Prime: every hit on every target (Cole, 2026-12-11)
				ctx.first_bonus = 0   # Fencer's Cuff: the Finisher's first hit only
				if tt.get("flags", []).has("swarm"):
					# Swarm: single-target hits deal half, hits on every foe deal 50% more
					var wide: bool = c.get("target", "") == "all_enemies" or fx.get("to", "") == "all_enemies"
					amount = int(ceil(amount * 1.5)) if wide else int(floor(amount * 0.5))
				if not ctx.has("behind") and tt.get("side", "") == "enemy":
					ctx.behind = behind_of(s, tt)   # the line a Pierce on this card follows, taken before the hit
				var room0: int = int(tt.hp) + int(tt.block) + plating(tt)
				var dealt := _attack(s, actor, tt, amount, physical, fx)
				ctx.dealt += dealt
				if tt.dead:
					ctx.killed = true
					ctx.overkill = int(ctx.get("overkill", 0)) + max(0, amount - room0)   # carried by a Pierce
				if fx.has("lifesteal") and dealt > 0:
					_heal(s, actor, int(ceil(dealt * float(fx.lifesteal) / 100.0)))
		"coup":
			var d: int = 4 + 4 * actor.st.momentum + int(ctx.get("first_bonus", 0))
			ctx.first_bonus = 0
			actor.st.momentum = Paths.momentum_kept(actor, int(actor.st.momentum))
			if marked(s, t) > 0:
				d *= 2
				t.st.mark = 0
			if ctx.half:
				d = int(ceil(d / 2.0))
			ctx.dealt += _attack(s, actor, t, d + _take_prime(ctx), true, {})
		"dmg_per_element":
			ctx.dealt += _attack(s, actor, t, n * elements_on(t) + _take_prime(ctx), false, {})
		"block", "self_block", "block_target":
			_gain_block(s, t, n + _take_prime(ctx, "b%d" % int(t.id)))
		"armor":
			t.armor = max(0, t.armor + n)
			t.plate = clamp(t.plate + n * int(RULES.armor_k), 0, armor_cap(t))
			_ev(s, {"t": "status", "unit": t.id, "text": ("%+d Armor" % n), "sfx": "armor.gain" if n > 0 else ""})
			_log(s, "%s %s %d Armor." % [t.name, "gains" if n >= 0 else "loses", abs(n)])
		"ward":
			if actor.get("side", "") == "hero" and t.side == "hero":
				tally(s, "ward", max(1, n))
			var w: int = max(0, n - t.elements["void"])
			if t.side == "enemy":
				w = Paths.foe_ward(s, t, w)   # Witch's Bridle, Book of Names
				if w > 0:
					t.warded = true
			t.ward += w
			_ev(s, {"t": "status", "unit": t.id, "text": "+%d Ward" % w, "sfx": "ward.gain"})
		"status", "self_status":
			if n > 0:
				_add_status(s, actor, t, fx.s, n, false)
		"clear":
			if fx.s == "charge":
				actor.st.charge = 0   # a countdown is always the creature's own
			else:
				t.st[fx.s] = 0
		"apply":
			var ae: String = String(fx.e)
			if ae == "largest":
				ae = _largest(ctx.get("main", t), false)
			elif ae == "held":
				ae = _largest(actor, true) if actor.has("held") else ""   # the course the Vessel holds most of; what it holds is not spent
			elif ae == "chosen":
				ae = _chosen_course(ctx, ctx.get("main", t))
			if ae != "":
				_apply_element(s, actor, t, ae, n + _course_prime(ctx, actor, t, ae), fx.get("attr", c.get("attr", "stable")))
		"apply_x":
			if ctx.x > 0:
				_apply_element(s, actor, t, fx.e, ctx.x if not ctx.half else int(ceil(ctx.x / 2.0)), fx.get("attr", "volatile"))
		"apply_attuned":
			_apply_element(s, actor, t, Data.ELEMENTS[actor.get("attuned", 0)], n + _course_prime(ctx, actor, t, Data.ELEMENTS[actor.get("attuned", 0)]) + Paths.attuned_bonus(actor, t), fx.get("attr", c.get("attr", "stable")))
		"apply_next":
			var pick: int = int(ctx.get("course", -1))   # the course the player chose when queuing the card
			var el: String = Data.ELEMENTS[pick] if pick >= 0 and pick < Data.ELEMENTS.size() else Data.ELEMENTS[(actor.get("attuned", 0) + 1) % 6]
			_apply_element(s, actor, t, el, n + _course_prime(ctx, actor, t, el), fx.get("attr", c.get("attr", "stable")))
		"hold_choice":
			# the Vessel holds stacks of a course the player chose when queuing the card (unchosen: her largest, else Fire)
			var hp: int = int(ctx.get("course", -1))
			var hel: String = Data.ELEMENTS[hp] if hp >= 0 and hp < Data.ELEMENTS.size() else _largest(actor, true)
			if hel == "":
				hel = "fire"
			if actor.has("held") and n > 0:
				_hold(s, actor, hel, n + _course_prime(ctx, actor, actor, hel))   # course stacks: Prime raises them
		"hold":
			# the Vessel's path passives (Cole, 2026-12-27): courses it brings to the fight on its own skin. `e` is a course,
			# "random" (one course), "largest" (adds to what it holds most of; empty-handed, a random one), "all", or
			# "missing" (1 each of `kinds` courses it does not hold yet)
			if actor.has("held") and n > 0:
				for el in _hold_which(s, actor, String(fx.e), int(fx.get("kinds", 1))):
					_hold(s, actor, el, n)
		"apply_missing":
			var left: int = int(fx.get("up_to", 99))   # how many of the missing courses to fill, in ring order
			for el in Data.ELEMENTS:
				if left > 0 and t.elements[el] == 0 and not t.dead:
					_apply_element(s, actor, t, el, max(1, n) + _course_prime(ctx, actor, t, el), "stable")
					left -= 1
		"react":
			var best := ""
			if fx.has("e"):
				best = String(fx.e) if t.elements[String(fx.e)] > 0 else ""
			else:
				for el in Data.ELEMENTS:
					if t.elements[el] > 0 and (best == "" or t.elements[el] > t.elements[best]):
						best = el
			if best != "":
				t.elements[best] -= 1
				_apply_element(s, actor, t, best, max(1, n) + _take_prime(ctx, "r%d" % int(t.id)), "volatile")
		"attune":
			var pick: int = int(ctx.get("course", -1))
			if pick >= 0 and pick < Data.ELEMENTS.size():
				actor.attuned = pick   # the player chose the course when queuing the card (Signet)
			else:
				for i in max(1, n):
					actor.attuned = (actor.attuned + 1) % Data.ELEMENTS.size()
			_ev(s, {"t": "status", "unit": actor.id, "text": "Attuned: " + Data.ELEMENTS[actor.attuned].capitalize()})
			_log(s, "%s attunes to %s." % [actor.name, Data.ELEMENTS[actor.attuned]])
			Paths.attuned_to(s, actor)
		"attune_to":
			actor.attuned = Data.ELEMENTS.find(fx.e)
			_ev(s, {"t": "status", "unit": actor.id, "text": "Attuned: " + fx.e.capitalize()})
			Paths.attuned_to(s, actor)
		"push":
			var r0 := rank_of(s, t)
			_move(s, t, max(1, n))
			_moved_by(s, actor, t, r0)
		"pull":
			var r0 := rank_of(s, t)
			_move(s, t, -max(1, n))
			_moved_by(s, actor, t, r0)
		"advance":
			if actor.side == "enemy" and t == actor and Paths.netted(s):
				return   # Net and Bill: foes cannot step about
			var r0 := rank_of(s, t)
			_move(s, t, -max(1, n))
			if t == actor and rank_of(s, t) < r0:
				Relics.advanced(s, t)   # Spurred Boot
		"retreat":
			if actor.side == "enemy" and t == actor and Paths.netted(s):
				return
			_move(s, t, max(1, n))
		"to_front":
			_move(s, t, -4)
		"swap":
			var arr := side_arr(s, actor)
			var i := arr.find(actor)
			var j := arr.find(t)
			if actor.side == "enemy" and Paths.netted(s):
				return
			if i >= 0 and j >= 0 and i != j and actor.st.anchor == 0 and t.st.anchor == 0:
				arr[i] = t
				arr[j] = actor
				if actor.side == "hero" and j == i - 1:
					Paths.swapped_forward(s, actor, t)   # the Shieldmate deck into Hookman
				actor.moved = true
				t.moved = true
				_ev(s, {"t": "move", "unit": actor.id})
				_log(s, "%s swaps with %s." % [actor.name, t.name])
				Relics.swapped(s, actor, t)   # Rope Pin
		"guard":
			if t != actor:
				t.guarded_by = actor.id
				_ev(s, {"t": "status", "unit": t.id, "text": "Guarded"})
				_log(s, "%s guards %s." % [actor.name, t.name])
		"guard_weakest":
			var best: Dictionary = {}
			for o in side_arr(s, actor):
				if o != actor and (best.is_empty() or float(o.hp) / o.max_hp < float(best.hp) / best.max_hp):
					best = o
			if not best.is_empty():
				best.guarded_by = actor.id
				best.guard_fresh = actor.side == "enemy"
				_ev(s, {"t": "status", "unit": best.id, "text": "Guarded"})
		"prime":
			n += Relics.prime_bonus(s, actor)   # Almanac Page
			s.prime += n
			if actor.side == "hero":
				tally(s, "prime", n)
			_ev(s, {"t": "status", "unit": actor.id, "text": "Prime +%d" % n})
			_log(s, "%s primes the next action (+%d)." % [actor.name, n])
		"bash_stun":
			if marked(s, t) > 0 or t.moved:
				_add_status(s, actor, t, "stun", 1, false)
		"heal":
			_heal(s, t, n + _take_prime(ctx, "h%d" % int(t.id)))
			Paths.healed(s, actor, t)
		"stress":
			if t.side == "hero":
				if n > 0:
					n = int(round(n * (1.0 - clamp(t.get("stress_res", 0), -50, 75) / 100.0)))
				var before: int = t.stress
				t.stress = clamp(t.stress + n, 0, 200)
				var dlt: int = t.stress - before
				if dlt != 0:
					_ev(s, {"t": "stress", "unit": t.id, "n": dlt})
					_log(s, "%s %s %d stress." % [t.name, "gains" if dlt > 0 else "sheds", abs(dlt)])
		"self_stress":
			actor.stress = clamp(actor.stress + n, 0, 200)
			_ev(s, {"t": "stress", "unit": actor.id, "n": n})
		"self_dmg":
			if actor.side == "hero":
				# your own cards cannot put you at Death's Door, or cost Grit once you are there (Gate 3 review)
				var room: int = max(0, int(actor.hp) - 1)
				if room > 0:
					_hurt(s, null, actor, min(n, room), {"pure": true})
					tally(s, "self_hp", min(n, room))   # starting-deck task: HP paid to your own cards
					Paths.self_paid(s, actor, min(n, room))
					_rite_fire(s, "self_hp", actor, actor.id, "only")   # rites that answer HP paid to your own cards
				ctx["lost"] = int(ctx.get("lost", 0)) + min(n, room)   # what the card really cost: later effects can read "lost"
			else:
				_hurt(s, null, actor, n, {"pure": true})
		"draw":
			if t.side == "hero":
				t.bonus_draw += n
				_ev(s, {"t": "status", "unit": t.id, "text": "+%d draw next round" % n})
		"bank":
			# vigour_left stays the round's unspent vigour (banked vigour is still unspent); Bank can only keep what
			# no earlier Bank has already kept
			var kept: int = min(n, int(s.get("vigour_left", 0)) - int(s.get("banked", 0)))
			if kept > 0:
				s.bonus_energy += kept
				s.banked = int(s.get("banked", 0)) + kept
				_ev(s, {"t": "status", "unit": actor.id, "text": "%d vigour banked" % kept})
				Paths.banked(s, actor, kept)
		"lose_vigour":
			# the company's vigour for this round drops now (a Lost Hour drawn; Dread does the same by its own rule)
			s.energy = max(0, int(s.energy) - max(1, n))
			_ev(s, {"t": "status", "unit": actor.id, "text": "-%d vigour" % max(1, n)})
		"energy":
			s.bonus_energy += n
			_ev(s, {"t": "status", "unit": actor.id, "text": "+%d vigour next round" % n})
		"add":
			if t.side == "hero" and String(fx.get("pile", "")) == "draw":
				for i in max(1, n):   # shuffled into the draw pile, for this fight only
					t.draw.insert(_rand(s) % (t.draw.size() + 1), fx.card)
				_ev(s, {"t": "status", "unit": t.id, "text": "+ " + Data.CARDS[fx.card].name})
				_log(s, "%s shuffles %s into their draw pile." % [t.name, Data.CARDS[fx.card].name])
			elif t.side == "hero":
				for i in max(1, n):
					t.next_hand.append(fx.card)
				_ev(s, {"t": "status", "unit": t.id, "text": "+ " + Data.CARDS[fx.card].name})
				_log(s, "%s will have %s next round." % [t.name, Data.CARDS[fx.card].name])
		"purge":
			# every copy of one token card (a Blood Debt, a Weld Burn) leaves the actor's deck for this fight; later
			# effects read how many through "consumed"
			var out := 0
			for pile in ["hand", "draw", "discard"]:
				var arr: Array = actor[pile]
				for j in range(arr.size() - 1, -1, -1):
					if String(arr[j]) == String(fx.card):
						if pile == "hand" and s.get("preview", false):
							# a preview keeps the hand as it is, so the queued cards' hand indices still match; the pile
							# counts follow through planned_out instead
							var po: Dictionary = s.get("planned_out", {}).get(actor.id, {})
							if not s.get("planned_out", {}).has(actor.id):
								s.planned_out[actor.id] = po
							po["hand"] = int(po.get("hand", 0)) - 1
							po["exhaust"] = int(po.get("exhaust", 0)) + 1
						else:
							arr.remove_at(j)
							actor.exhaust.append(String(fx.card))
						out += 1
						_affliction_out(s)
			ctx["consumed"] = int(ctx.get("consumed", 0)) + out
			if out > 0:
				_ev(s, {"t": "status", "unit": actor.id, "text": "- %d %s" % [out, Data.CARDS[fx.card].name]})
				_log(s, "%s takes %d %s out of the deck." % [actor.name, out, Data.CARDS[fx.card].name])
		"keep_held":
			actor.hold_round = int(s.round)   # the Vessel's held stacks do not fade at the end of this round
		"consume":
			var amt := 0
			if fx.has("e"):
				# "attuned" is the actor's attuned course; "frac" takes only that share, rounded down (Spill the Well: half)
				var ce: String = Data.ELEMENTS[actor.get("attuned", 0)] if fx.e == "attuned" else String(fx.e)
				amt = t.elements[ce]
				if fx.has("frac"):
					amt = int(floor(amt * float(fx.frac)))
				t.elements[ce] -= amt
			elif fx.s in ["block", "ward", "omen"]:
				amt = t.get(fx.s, 0)
				if fx.has("up_to"):
					amt = min(amt, int(fx.up_to) + _take_prime(ctx, "u%d" % int(t.id)))
				var before: int = int(t.get(fx.s, 0))
				t[fx.s] = Paths.omen_spent(s, t, amt) if fx.s == "omen" else before - amt
				if actor.get("side", "") == "hero" and t.get("side", "") == "enemy" and amt > 0:
					if fx.s == "ward":
						ctx.ward_lost = int(ctx.get("ward_lost", 0)) + amt
						ctx.ward_foes = int(ctx.get("ward_foes", 0)) + 1
						tally(s, "ward_stripped", amt)
						_ev(s, {"t": "status", "unit": t.id, "text": "-%d Ward" % amt, "sfx": "ward.negate"})
					elif fx.s == "block":
						tally(s, "block_broken", amt)
						s.broke_block_round = int(s.get("broke_block_round", 0)) + 1
						_ev(s, {"t": "status", "unit": t.id, "text": "-%d Block" % amt})
						if int(t.block) == 0:
							Paths.block_broken(s, actor, t)
			elif fx.s == "elements":
				for el in Data.ELEMENTS:
					amt += t.elements[el]
					t.elements[el] = 0
			else:
				amt = t.st.get(fx.s, 0)
				t.st[fx.s] = Paths.momentum_kept(t, amt) if fx.s == "momentum" else 0
			ctx.consumed += amt
		"double":
			if fx.has("e"):
				t.elements[fx.e] *= 2
			elif fx.get("s", "") == "largest":
				var best := ""
				for el in Data.ELEMENTS:
					if t.elements[el] > 0 and (best == "" or t.elements[el] > t.elements[best]):
						best = el
				if best != "":
					t.elements[best] *= 2
			else:
				t.st[fx.s] = t.st.get(fx.s, 0) * 2
				if fx.s == "momentum":
					t.st.momentum = min(MOMENTUM_CAP, int(t.st.momentum))
			_ev(s, {"t": "status", "unit": t.id, "text": "Doubled"})
		"spread":
			var arr := side_arr(s, t)
			var i := arr.find(t)
			for j in [i - 1, i + 1]:
				if j >= 0 and j < arr.size():
					for el in (Data.ELEMENTS if fx.get("e", "all") == "all" else [fx.e]):
						var amount: int = t.elements[el] if n <= 0 else min(n, t.elements[el])
						if amount > 0:
							_apply_element(s, actor, arr[j], el, amount, "stable")
		"convert":
			var amount: int = t.elements[fx.from]
			t.elements[fx.from] = 0
			if amount > 0:
				t.elements[fx.e] += amount
				t.fresh[fx.e] = true
				if actor.side == "hero":
					tally(s, "convert")   # starting-deck task: one course turned into another
					Paths.converted(s, actor, t, fx.e)
					_rite_fire(s, "convert", t)   # rites that answer a course turned into another, on that foe
				_ev(s, {"t": "element", "unit": t.id, "e": fx.e, "n": amount})
		"cleanse":
			var left: int = max(1, n)
			var left0: int = left
			for el in Data.ELEMENTS:
				var r: int = min(left, t.elements[el])
				t.elements[el] -= r
				left -= r
			for k in ["bleed", "vulnerable", "mark", "hex", "doom", "lockdown", "freeze", "neuro"]:
				var r: int = min(left, t.st.get(k, 0))
				t.st[k] -= r
				left -= r
			_ev(s, {"t": "status", "unit": t.id, "text": "Cleansed"})
			if actor.get("side", "") == "hero":
				Relics.cleansed_hero(s, t, left0 - left)   # Witch Bottle
		"transfer":
			var src: Dictionary = actor
			if fx.get("from", "self") == "ally_most":
				var best := -1
				for h in s.heroes:
					if h != actor and _debuff_count(h) > best:
						best = _debuff_count(h)
						src = h
			var moved := 0
			# n > 0 moves only the n largest ailments (each one with all its stacks); no n moves every ailment
			var ail := []
			for el in Data.ELEMENTS:
				if src.elements[el] > 0:
					ail.append(["e", el, src.elements[el]])
			for k in ["bleed", "vulnerable", "mark", "hex", "doom"]:
				if src.st.get(k, 0) > 0:
					ail.append(["s", k, src.st[k]])
			ail.sort_custom(func(a, b): return a[2] > b[2])
			if fx.has("n") and int(fx.n) > 0:
				ail = ail.slice(0, int(fx.n))
			for a in ail:
				moved += int(a[2])
				if a[0] == "e":
					src.elements[a[1]] = 0
					# moved stacks keep their size: the mover's Focus neither swells nor is spent by a transfer
					_apply_element(s, {"side": "hazard", "st": {"focus": 0}, "id": -1}, t, a[1], int(a[2]), "stable")
				else:
					t.st[a[1]] = t.st.get(a[1], 0) + int(a[2])
					src.st[a[1]] = 0
			ctx.consumed += moved
			if actor.get("side", "") == "hero":
				Relics.cleansed_hero(s, src, moved)   # Witch Bottle: ailments taken off a hero
			_ev(s, {"t": "status", "unit": t.id, "text": "Transferred %d" % moved})
			_log(s, "%s transfers %d afflictions onto %s." % [actor.name, moved, t.name])
		"execute":
			n += _take_prime(ctx, "x%d" % int(t.id))   # Prime raises the execute threshold
			var eff_hp: int = t.hp - int(t.st.get("doom", 0)) - Paths.execute_doom(actor, t)   # Doom lowers every execute check
			if t.side == "enemy" and not t.dead and eff_hp <= n and _next_threshold_hp(t) > 0:
				# a boss with phases left is driven down to its next threshold instead
				t.hp = _next_threshold_hp(t)
				_ev(s, {"t": "reaction", "unit": t.id, "text": "Broken"})
				_check_phase(s, t)
				_rite_fire(s, "execute", t)
			elif t.side == "enemy" and not t.dead and eff_hp <= n:
				_ev(s, {"t": "reaction", "unit": t.id, "text": "Executed"})
				_log(s, "%s is executed." % t.name)
				_kill(s, t)
				ctx.killed = true
				if actor.side == "hero":
					tally(s, "execute")   # starting-deck task
					Relics.executed(s)   # Hangman's Knot
				_rite_fire(s, "execute", {})
		"delay":
			_delay(s, t, actor)
		"turn":
			if t.side == "enemy":
				var arr: Array = s.enemies
				var i := arr.find(t)
				var victim: Dictionary = {}
				for j in [i + 1, i - 1]:
					if j >= 0 and j < arr.size():
						victim = arr[j]
						break
				var it := intent_of(t)
				if not victim.is_empty() and not it.is_empty() and it.kind == "attack":
					t.turned = victim.id
					_ev(s, {"t": "status", "unit": t.id, "text": "Turned on " + victim.name.split(" ")[-1]})
					_log(s, "%s's attack is turned on %s." % [t.name, victim.name])
		"span":
			_span(s, t, n if fx.has("n") else 1)
		"confess":
			var rounds: int = int(fx.get("rounds", 2))
			var ce: String = String(fx.get("e", "chosen"))
			var list := []
			match ce:
				"chosen":
					var pick: int = int(ctx.get("course", -1))
					if pick == Data.ELEMENTS.size() and fx.get("phys", false):
						list = ["physical"]
					elif pick >= 0 and pick < Data.ELEMENTS.size():
						list = [Data.ELEMENTS[pick]]
					else:
						list = [_confess_default(t, fx.get("phys", false))]
				"carried":
					for el in Data.ELEMENTS:
						if t.elements[el] > 0:
							list.append(el)
				"all":
					list = Data.ELEMENTS + ["physical"]
				"vessel_largest":
					for hv in s.heroes:
						if hv.get("key", "") == "vessel" and not hv.dead and _largest(hv, true) != "":
							list = [_largest(hv, true)]
				_:
					list = [ce]
			for el in list:
				_confess(s, actor, t, el, rounds)
		"copy_courses":
			# every course on the card's main target is laid on this unit too, stack for stack
			var src_u: Dictionary = ctx.get("main", {})
			if not src_u.is_empty() and src_u != t:
				for el in Data.ELEMENTS:
					if int(src_u.elements[el]) > 0:
						_apply_element(s, actor, t, el, int(src_u.elements[el]), "stable")
		"stress_take_one":
			# take up to n stress off the target hero onto yourself
			if t.side == "hero" and t != actor:
				var r: int = min(n, int(t.stress))
				t.stress -= r
				actor.stress = min(200, int(actor.stress) + r)
				if r > 0:
					_ev(s, {"t": "stress", "unit": t.id, "n": -r})
					_ev(s, {"t": "stress", "unit": actor.id, "n": r})
		"steal_block":
			var amount: int = t.block
			t.block = 0
			if amount > 0:
				_gain_block(s, actor, amount)
				Paths.block_taken(s, actor, t, amount)
		"omen":
			n += Relics.omen_bonus(s, actor)   # Scrying Bowl
			actor.omen = actor.get("omen", 0) + n
			if actor.side == "hero":
				tally(s, "omen", n)
			_ev(s, {"t": "status", "unit": actor.id, "text": "Omen +%d" % n})
		"cap":
			actor.st.cap = actor.st.get("cap", 0) + n
		"grit":
			if t.side == "hero":
				t.grit += n
				_ev(s, {"t": "status", "unit": t.id, "text": "+%d Grit" % n})
		"kill_self_hp":
			# convert all but 1 HP into Block
			var lost: int = max(0, t.hp - 1)
			t.hp = 1
			_gain_block(s, t, int(lost * float(fx.get("k", 1))))
		"summon":
			_summon(s, actor, fx)
		"discard_random":
			if t.side == "hero" and not t.hand.is_empty():
				var i: int = _rand(s) % t.hand.size()
				t.discard.append(t.hand[i])
				t.hand.remove_at(i)
		"lose_armor":
			var a0: int = int(t.armor)
			t.armor = max(0, t.armor - (max(1, n) if not fx.get("all", false) else int(t.armor)))
			t.plate = min(t.plate, armor_cap(t))
			if actor.get("side", "") == "hero" and a0 > int(t.armor):
				ctx.armor_lost = int(ctx.get("armor_lost", 0)) + a0 - int(t.armor)
				tally(s, "armor_broken", a0 - int(t.armor))
				_ev(s, {"t": "status", "unit": t.id, "text": "-%d Armor" % (a0 - int(t.armor)), "sfx": "armor.break"})
		"stress_take":
			# take stress from every other hero onto the actor
			var total := 0
			for h in s.heroes:
				if h != actor:
					var r: int = min(n, h.stress)
					h.stress -= r
					total += r
					if r > 0:
						_ev(s, {"t": "stress", "unit": h.id, "n": -r})
			actor.stress = min(200, actor.stress + total)
			if total > 0:
				_ev(s, {"t": "stress", "unit": actor.id, "n": total})
		"take":
			# move course stacks from the target onto the Vessel (Ward does not stop a Take)
			var els: Array = Data.ELEMENTS if fx.get("e", "") == "all" else [fx.get("e", "") if fx.get("e", "") not in ["", "largest"] else _largest(t, false)]
			var took := 0
			for el in els:
				if el == "" or t.elements[el] <= 0:
					continue
				var amt: int = t.elements[el] if n <= 0 else min(n, t.elements[el])
				t.elements[el] -= amt
				took += amt
				var held_before: int = int(actor.get("held", {}).get(el, 0))
				_hold(s, actor, el, amt)
				Paths.took(s, actor, t, el, amt, held_before)
			ctx.consumed += took
			if t.side == "hero" and took > 0:
				tally(s, "taken_heroes", took)   # starting-deck task: stacks taken off the company
		"give":
			# move held stacks onto the target, Stable unless the card says Volatile
			var els: Array = Data.ELEMENTS if fx.get("e", "") == "all" else [fx.get("e", "") if fx.get("e", "") not in ["", "largest"] else _largest(actor, true)]
			var gave := 0
			for el in els:
				if el == "" or actor.held[el] <= 0:
					continue
				var amt: int = actor.held[el] if n <= 0 else min(n, actor.held[el])
				amt = Paths.give_amount(actor, el, amt)
				if amt <= 0:
					continue
				actor.held[el] -= amt
				gave += amt
				_apply_element(s, actor, t, el, amt, Paths.give_attr(actor, el, fx.get("attr", "stable")))
				Paths.gave(s, actor, t, el, amt, 0)
			Paths.gave(s, actor, t, "", 0, gave)
			if actor.get("key", "") == "vessel":
				Relics.gave_back(s, actor, gave)   # Alms Dish
			ctx.consumed += gave
			if t.side == "enemy" and gave > 0:
				tally(s, "given", gave)   # starting-deck task: stacks given to foes
		"even":
			# even out held stacks across the courses held (The Weighing)
			var kinds := []
			var tot := 0
			for el in Data.ELEMENTS:
				if actor.held[el] > 0:
					kinds.append(el)
					tot += actor.held[el]
			for i in kinds.size():
				actor.held[kinds[i]] = int(tot / kinds.size()) + (1 if i < tot % kinds.size() else 0)
		"lose_hp":
			_hurt(s, null, t, n, {"pure": true})   # the target loses HP through Block and Armor (afflictions, curses)
		"brew":
			for i in max(1, n):
				var bid := Paths.brewed_id(s, actor, String(fx.card))
				s.belt_next.append(bid)
				s.fresh_on_belt.append(bid)
			_ev(s, {"t": "status", "unit": actor.id, "text": "Brews " + Data.CARDS[fx.card].name})
			_log(s, "%s brews %s (on the belt next round)." % [actor.name, Data.CARDS[fx.card].name])
		"refill":
			for i in max(1, n):
				if s.belt_used.is_empty():
					break
				var f: String = s.belt_used.pop_back()
				s.belt_next.append(f)
				s.fresh_on_belt.append(f)
				_ev(s, {"t": "status", "unit": actor.id, "text": "Refills " + Data.CARDS[f].name})
		"improve":
			for i in max(1, n):
				var done := false
				for arr_name in ["belt", "belt_next"]:
					var arr: Array = s[arr_name]
					for j in arr.size():
						var f: String = arr[j]
						if not f.ends_with("+") and Data.CARDS.has(f + "+"):
							arr[j] = f + "+"
							s.improved.append(f)
							var fi: int = s.fresh_on_belt.find(f)
							if fi >= 0:
								s.fresh_on_belt[fi] = f + "+"
							_ev(s, {"t": "status", "unit": actor.id, "text": "Improves " + Data.CARDS[f].name})
							done = true
							break
					if done:
						break
		"unbind":
			var found := false
			for h in s.heroes:
				for pile in ["hand", "draw", "discard"]:
					var arr: Array = h[pile]
					for j in arr.size():
						var cd: Dictionary = Data.CARDS.get(arr[j], {})
						if cd.get("rarity", "") in ["A", "Affliction"]:
							var cid: String = arr[j]
							arr.remove_at(j)
							h.exhaust.append(cid)
							_log(s, "%s unbinds %s from %s." % [actor.name, cd.name, h.name])
							_affliction_out(s)
							if t.side == "enemy" and not t.dead:
								var harm := []
								for f in cd.get("on_draw", []):
									if not f.t in ["energy", "draw", "discard_random", "add"]:
										var g: Dictionary = f.duplicate()
										g.erase("to")
										harm.append(g)
								_exec(s, actor, {"name": cd.name, "cat": "physical", "fx": harm}, [t], {"x": 0, "half": false, "prime": 0}, false)
							found = true
							break
					if found:
						break
				if found:
					break
			if t.side == "enemy" and not t.dead and n > 0:
				_add_status(s, actor, t, "hex", n, false)
		_:
			push_error("unknown fx type: " + str(fx.t))

## Prime (Cole, 2026-12-11): the whole of it adds to every part of the card that has a number of its own to raise:
## each hit on each target, Block, healing, course stacks, a Conjoin and an Execute's mark. Statuses are not raised.
## The action keeps its Prime to the end; _play counts it as spent once, by its points, if any part used it.
static func _prime_spent(s: Dictionary, points: int) -> void:
	s.primes_consumed = int(s.get("primes_consumed", 0)) + points   # "per Prime spent this round" counts points
	s.primed_actions = int(s.get("primed_actions", 0)) + 1          # "each primed action" counts actions

## A hit passes no key: every hit on every target is raised. Every other part passes one (kind and target, and the
## course for stacks), so a card raises each kind of number once per target: "Apply 3 Toxin, and 2 more if..." adds
## the Prime once, as the one number printed large on the card does.
static func _take_prime(ctx: Dictionary, key := "") -> int:
	var p: int = int(ctx.get("prime", 0))
	if p <= 0:
		return 0
	if key != "":
		var seen: Dictionary = ctx.get("primed", {})
		if seen.has(key):
			return 0
		seen[key] = true
		ctx.primed = seen
	ctx.prime_used = true
	return p

## Prime on course stacks. A course a hero's card lays on another hero is a price, not a gift (Cauterize's Fire), and
## is not raised; the Vessel holding stacks is.
static func _course_prime(ctx: Dictionary, actor: Dictionary, t: Dictionary, el: String) -> int:
	if actor.get("side", "") == "hero" and t.get("side", "") == "hero" and t.get("key", "") != "vessel":
		return 0
	return _take_prime(ctx, "e%d_%s" % [int(t.id), el])

## The effects of a card that Prime raises.
const PRIME_FX := ["dmg", "coup", "dmg_per_element", "block", "self_block", "block_target", "apply", "apply_attuned",
	"apply_next", "apply_missing", "hold_choice", "react", "heal", "execute"]

static func takes_prime(c: Dictionary) -> bool:
	for fx in c.get("fx", []):
		if PRIME_FX.has(String(fx.get("t", ""))):
			return true
	return false

## Delay (Cole, 2026-12-10): the foe's action is put off to the next round and is owed: it comes then, ahead of that
## round's own action (choose_intents), so a Delay buys time and never takes an action away. The Delayed foe gains
## Tenacity, so it cannot be Delayed, Stunned or Frozen in the round it pays; no one is exempt from that. The
## Chronomancer's Stopped Clock weakens what its Delay puts off: that owed action deals STOPPED_CLOCK less.
const STOPPED_CLOCK := 0.25

static func _delay(s: Dictionary, t: Dictionary, actor := {}) -> void:
	if t.side != "enemy" or t.dead:
		return
	if s.lockdown_used.get(t.id, false) or t.st.tenacity > 0:
		_ev(s, {"t": "status", "unit": t.id, "text": "Tenacity"})
		return
	s.lockdown_used[t.id] = true
	t.delayed_round = s.round
	tally(s, "delay")   # starting-deck task (only heroes Delay foes)
	Paths.delayed(s, actor, t)
	if s.enemy_queue.has(t.id):
		t.postponed = true
		t.delay_weak = Paths.delay_weakens(actor)
		t.st.tenacity = max(int(t.st.tenacity), TENACITY_FOE)
		_ev(s, {"t": "status", "unit": t.id, "text": "Delayed"})
		Relics.delayed(s, actor, t)   # Sundial Gnomon
		_log(s, "%s's action is put off to next round, when it comes on top of that round's own." % t.name)

static func _attack(s: Dictionary, src: Dictionary, t: Dictionary, base: int, physical: bool, opts: Dictionary) -> int:
	if t.is_empty() or t.dead:
		return 0
	if t.st.get("dodge", 0) > 0:
		t.st.dodge -= 1
		_ev(s, {"t": "status", "unit": t.id, "text": "Dodged", "sfx": "dodge"})
		_log(s, "%s dodges." % t.name)
		Relics.foe_stopped(s, src, t, true)   # Black Mirror Shard
		return 0
	var d: int = base + src.st.might - src.elements.frost + Relics.hit_mod(s, src, t)
	if src.st.get("empower", 0) > 0:
		d += int(src.st.empower)   # a one-shot bonus on the next hit, then spent
		src.st.empower = 0
	if src.get("side", "") == "enemy" and float(s.get("foe_dmg", 1.0)) != 1.0:
		d = int(round(d * float(s.foe_dmg)))   # Threat (Rules v2): foes hit harder with every descent cleared
	if src.get("owed_weak", false):
		d = int(floor(d * (1.0 - STOPPED_CLOCK)))   # an action the Chronomancer's Stopped Clock put off
	if RULES.hex:
		d -= min(int(src.st.get("hex", 0) / 2), int(d / 2))   # Hex: 1 less per 2 stacks, never more than half the blow
	d = max(0, d)
	if t.st.vulnerable > 0:
		d = int(ceil(d * 1.5))
	var rm := Relics.hit_mult(s, src, t)
	if rm != 1.0:
		d = int(ceil(d * rm))
	if physical:
		match res_of(t, "physical"):
			"immune": d = 0
			"resist": d = int(d * 0.7)
			"weak": d = int(ceil(d * 1.3))
	d = Paths.line_mod(s, src, t, d)   # The Schiltron
	if src.get("side", "") == "hero" and t.get("side", "") == "enemy":
		d += int(t.st.get("exposed", 0))   # Feed Them the Point: every hero's hits on it deal more this round
		if int(src.st.get("notch", 0)) > 0:
			var nb: int = min(int(t.block), int(src.st.notch))   # Notch the Edge: its Block goes first
			t.block -= nb
			src.st.notch = 0
			if nb > 0:
				_ev(s, {"t": "status", "unit": t.id, "text": "-%d Block" % nb})
	if int(src.get("st", {}).get("dull", 0)) > 0:
		d = max(0, d - int(src.st.dull))   # a Cracked Haft: the next hit deals less
		src.st.dull = 0
	if physical and t.st.freeze > 0 and int(t.st.freeze_bonus) > 0:
		if int(src.get("st", {}).get("shatterpoint", 0)) > 0 and t.side == "enemy":
			t.st.freeze_bonus = int(t.st.freeze_bonus) * 2   # Shatterpoint: double, and the plate cracks with the ice
			t.armor = max(0, int(t.armor) - 1)
			t.plate = min(int(t.plate), armor_cap(t))
		# Shatter (playtest 2026-12-01): the first physical hit cracks the ice for its bonus. A frozen foe still loses
		# its next turn (Freeze has to stop the blow it promises); a frozen hero is knocked free.
		d += t.st.freeze_bonus
		t.st.freeze_bonus = 0
		if t.side == "hero":
			t.st.freeze = 0
		_ev(s, {"t": "reaction", "unit": t.id, "text": "Shatter", "sfx": "shatter"})
		_log(s, "%s's ice shatters." % t.name if t.side == "enemy" else "%s shatters free of the ice." % t.name)
	var block0: int = int(t.block)
	var plate0: int = int(t.get("plate", 0))
	var dealt := _hurt(s, src, t, d, {"true": opts.get("true", false), "pierce": opts.get("past_block", false) or Relics.pierces(s, src), "magic": not physical})
	if dealt == 0 and d > 0 and physical and int(t.block) < block0 and int(t.get("plate", 0)) == plate0 and not t.dead:
		Relics.foe_stopped(s, src, t, false)   # stopped completely by Block alone: Black Mirror Shard, Scold's Bridle
	if dealt > 0 and t.side == "hero" and src.get("side", "") == "enemy":
		var hb: Dictionary = t.get("hit_by", {})
		hb[src.id] = true   # the Last Bastion deck into Ironwarden reads who hit it this round
		t.hit_by = hb
	if not t.dead and int(t.st.get("telltale", 0)) > 0 and src.get("side", "") == "hero" and t.side == "enemy":
		_add_status(s, src, t, "bleed", 1, false)   # Telltale: every hero hit on it this round bleeds it
	if not t.dead and not src.dead:
		if t.st.riposte > 0 and _trigger(s, "riposte_%d" % t.id):
			_ev(s, {"t": "status", "unit": t.id, "text": "Riposte", "sfx": "riposte"})
			_log(s, "%s ripostes." % t.name)
			_hurt(s, t, src, t.st.riposte, {})
			t.st.riposte -= 1
		if not src.dead and t.st.get("thorns", 0) > 0 and _trigger(s, "thorns_%d" % t.id):
			_ev(s, {"t": "status", "unit": src.id, "text": "Thorns", "sfx": "thorns"})
			_log(s, "%s is pierced by thorns." % src.name)
			_hurt(s, t, src, t.st.thorns + Paths.thorns_bonus(s, t, src), {})
			Paths.thorns_hit(s, t, src)
			Relics.thorns_hit(s, t, src)   # Church Nail
	return dealt

## Lifetime tallies for the card unlocks (Unlocks): what the company did in this fight, merged into the save after it.
## Previews (s.sim) never count.
static func tally(s: Dictionary, key: String, n: int = 1) -> void:
	if s.get("sim", false) or n <= 0:
		return
	if not s.has("tally"):
		s.tally = {}
	s.tally[key] = int(s.tally.get(key, 0)) + n

static func tally_max(s: Dictionary, key: String, n: int) -> void:
	if s.get("sim", false):
		return
	if not s.has("tally"):
		s.tally = {}
	s.tally[key] = max(int(s.tally.get(key, 0)), n)

static func _trigger(s: Dictionary, key: String) -> bool:
	var n: int = s.triggers.get(key, 0)
	if n >= TRIGGER_LIMIT:
		return false
	s.triggers[key] = n + 1
	return true

## Armor's plating: 3 per point of Armor (RULES.armor_k), refilled at the start of every round.
static func armor_cap(u: Dictionary) -> int:
	return max(0, int(u.get("armor", 0))) * int(RULES.armor_k)

## What the plating can still soak this round. Toxin holds back 1 Armor's worth a stack, once for the whole round and
## not from each hit (Cole, 2026-12-30): 4 Armor under 3 Toxin soaks 3 in all, from one hit or from many.
static func plating(u: Dictionary) -> int:
	return maxi(0, int(u.get("plate", 0)) - maxi(0, int(u.elements.toxin)) * int(RULES.armor_k))

## The three defences (playtest 2026-12-01): Block stops physical harm only; Armor plating soaks everything, physical,
## magical and course damage alike; Ward stops course stacks as they land (in _apply_element), nothing else.
## opts: true / magic (magical: past Block, into Armor), pierce (past Block), pure (past everything: Bleed, self-harm)
static func _hurt(s: Dictionary, src, t: Dictionary, amount: int, opts: Dictionary) -> int:
	if t.dead:
		return 0
	var d: int = amount
	var blocked := 0
	var soaked := 0
	if not opts.get("pure", false):
		if not (opts.get("pierce", false) or opts.get("true", false) or opts.get("magic", false)):
			blocked = min(t.block, d)
			t.block -= blocked
			d -= blocked
		# Armor plating soaks what gets past Block; Toxin eats into the plating it can use
		soaked = min(plating(t), d)
		t.plate = int(t.get("plate", 0)) - soaked
		d -= soaked
		blocked += soaked
	d = min(d, _phase_room(t))   # a ruler's phase holds: no one blow passes its next threshold
	_ev(s, {"t": "dmg", "unit": t.id, "n": d, "blocked": blocked, "plate": soaked, "magic": opts.get("magic", false) or opts.get("pure", false)})
	if d > 0:
		_log(s, "%s takes %d%s." % [t.name, d, (" (%d blocked)" % blocked) if blocked > 0 else ""])
	elif blocked > 0:
		_log(s, "%s blocks %d." % [t.name, blocked])
	if blocked > 0 and t.side == "hero":
		add_resolve(t, 3)
	if src != null and typeof(src) == TYPE_DICTIONARY and src.has("id"):
		t.last_hit_by = src.id
	_lose_hp(s, t, d)
	if src != null and typeof(src) == TYPE_DICTIONARY and src.get("side", "") == "hero" and t.side == "enemy":
		if s.has("cur_card"):
			CardBook.dealt(s, d, t.dead)
		tally(s, "dmg_" + String(src.key), d)
		tally_max(s, "hit_" + String(src.key), d)
		if t.dead:
			tally(s, "kills_" + String(src.key))
	if t.side == "hero" and d > 0:
		tally(s, "taken", d)
	if t.dead and src != null and src.get("side", "") == "hero":
		add_resolve(src, 12)
	if RULES.traits and d > 0 and not t.dead and t.side == "enemy" and src != null and src.get("side", "") == "hero" and _trigger(s, "trait_hit_%d" % t.id):
		_trait(s, t, "hit", [src])
	if (d > 0 or blocked > 0) and t.side == "hero" and src != null and src.get("side", "") == "enemy" and not src.dead:
		_rite_fire(s, "hit", src, t.id, "only")
		_rite_fire(s, "ally_hit", src, t.id, "except", {"struck": t.id})
	return d

static func _lose_hp(s: Dictionary, u: Dictionary, d: int) -> void:
	if d <= 0 or u.dead:
		return
	if u.side == "hero":
		if u.deaths_door:
			if u.grit > 0:
				u.grit -= 1
				_ev(s, {"t": "status", "unit": u.id, "text": "Grit holds (%d left)" % u.grit})
				_log(s, "%s endures on Death's Door (%d Grit left)." % [u.name, u.grit])
			else:
				_kill(s, u)
			return
		if int(u.st.get("unfallen", 0)) > 0 and int(u.hp) - d < 1:
			d = max(0, int(u.hp) - 1)   # Hold Them Up: held on their feet this round
			if d <= 0:
				_ev(s, {"t": "status", "unit": u.id, "text": "Held up"})
				return
		u.scars = min(int(u.max_hp), int(u.get("scars", 0)) + min(d, int(u.hp)))
		u.lost_round = int(u.get("lost_round", 0)) + min(d, int(u.hp))
		u.hp -= d
		if u.hp <= 0:
			u.hp = 0
			u.deaths_door = true
			u.was_dd = true
			if u.side == "hero":
				tally(s, "deaths_door_" + String(u.get("key", "")))   # starting-deck task (Last Bastion)
			u.stress = min(200, u.stress + 10)
			_ev(s, {"t": "dd", "unit": u.id})
			_log(s, "%s is at Death's Door!" % u.name)
			Paths.at_deaths_door(s, u)
			Relics.at_deaths_door(s, u)   # Last Rites Oil
	else:
		u.hp -= min(d, _phase_room(u))
		_check_phase(s, u)
		if u.hp <= 0:
			u.hp = 0
			_kill(s, u)

## Bosses change their rules at HP thresholds. Nothing passes a threshold in one go (Cole, 2026-12-10): a blow, a
## Conjunction or a tick that would carry a ruler past its next threshold stops there, the rest is lost, and the
## phase begins. Before this only executes stopped at a threshold, and one large hit could kill a ruler with every
## phase left unseen. Each hit of a many-hit card is its own blow, so the next one goes on from the threshold.
## RULES.phase_cap turns it off for the simulators.
static func _phase_room(u: Dictionary) -> int:
	if not RULES.get("phase_cap", true) or u.get("side", "") != "enemy":
		return 1 << 30
	var floor_hp := _next_threshold_hp(u)
	if floor_hp <= 0 or int(u.hp) <= floor_hp:
		return 1 << 30
	return int(u.hp) - floor_hp

static func _check_phase(s: Dictionary, u: Dictionary) -> void:
	var phases: Array = Data.ENEMIES[u.key].get("phases", [])
	while u.phase < phases.size() and u.hp > 0 and float(u.hp) / u.max_hp * 100.0 <= float(phases[u.phase].at):
		var ph: Dictionary = phases[u.phase]
		u.phase += 1
		u.ai_override = ph.ai
		if ph.has("might"):
			u.st.might += int(ph.might)
		if ph.has("heal"):
			u.hp = min(u.max_hp, u.hp + int(ph.heal))
		if ph.has("resist"):   # a phase may change what the ruler resists (the Riven Jarl's two halves)
			u.resist = ph.resist.duplicate()
		_ev(s, {"t": "reaction", "unit": u.id, "text": "Phase %d" % (u.phase + 1), "sfx": "phase"})
		_log(s, "%s: %s" % [u.name, ph.text])
		if ph.has("fx"):
			_exec(s, u, {"name": "phase", "cat": "physical", "fx": ph.fx}, [u], {"x": 0, "half": false, "prime": 0}, false)
		if RULES.traits:
			_trait(s, u, "phase", [u])

static func _next_threshold_hp(u: Dictionary) -> int:
	var phases: Array = Data.ENEMIES[u.key].get("phases", [])
	if u.phase < phases.size():
		return int(floor(u.max_hp * float(phases[u.phase].at) / 100.0))
	return -1

static func _kill(s: Dictionary, u: Dictionary) -> void:
	if u.dead:
		return
	if u.side == "enemy":
		Paths.foe_dying(s, u, behind_of(s, u))   # The Stake, Heretic's Stake: what passes to the foe behind
		if u.get("warded", false) or int(u.ward) > 0:
			tally(s, "kill_warded")   # the Pursuivant's unlock counts warded foes slain
	u.dead = true
	if RULES.traits and u.side == "enemy":
		var proxy: Dictionary = u.duplicate(false)
		proxy.dead = false
		_trait(s, proxy, "death", [proxy])
	_ev(s, {"t": "death", "unit": u.id})
	_log(s, "%s falls." % u.name)
	side_arr(s, u).erase(u)
	s.enemy_queue.erase(u.id)
	if u.side == "enemy":
		if not s.has("slain"):
			s.slain = []
		s.slain.append(u.key)
	for o in s.heroes + s.enemies:
		if o.guarded_by == u.id:
			o.guarded_by = -1
	if u.side == "enemy":
		if RULES.traits:
			for o in s.enemies.duplicate():
				if not o.dead:
					_trait(s, o, "ally_death", [o])
		Relics.foe_died(s, u)
		_rite_fire(s, "kill", u)
		_front_check(s)
		# sim test (2026-12-03, off by default): when a ruler falls, its court breaks and flees, so the fight ends with it
		if RULES.get("court_breaks", false) and String(Data.ENEMIES.get(u.get("key", ""), {}).get("tier", "")) == "boss":
			for o in s.enemies.duplicate():
				if not o.dead:
					o.dead = true
					_ev(s, {"t": "death", "unit": o.id})
					_log(s, "%s breaks and flees." % o.name)
					s.enemies.erase(o)
					s.enemy_queue.erase(o.id)
	_check_outcome(s)

static func _check_outcome(s: Dictionary) -> void:
	if s.outcome != "":
		return
	if s.enemies.is_empty():
		s.outcome = "victory"
	elif s.heroes.is_empty():
		s.outcome = "defeat"

static func _gain_block(s: Dictionary, u: Dictionary, n: int) -> void:
	if u.st.blight > 0 and u.side == "enemy":
		_ev(s, {"t": "status", "unit": u.id, "text": "Blighted"})
		return
	var g: int = max(0, n - u.elements["void"])
	u.block += g
	if u.side == "hero":
		tally(s, "block_" + String(u.key), g)
		if s.has("cur_card"):
			CardBook.blocked(s, g)
	_ev(s, {"t": "block", "unit": u.id, "n": g})

static func _heal(s: Dictionary, u: Dictionary, n: int) -> void:
	if u.dead or not Relics.can_heal(s, u):
		return   # Martyr's Chain: no healing for the company during fights
	if u.st.blight > 0:
		_ev(s, {"t": "status", "unit": u.id, "text": "Blighted"})
		_log(s, "%s cannot be healed (Blight)." % u.name)
		return
	var h: int = max(0, n - u.elements.toxin)
	if u.side == "hero" and u.deaths_door and h > 0:
		u.deaths_door = false
		Relics.off_deaths_door(s, u)   # Coffin Nail
	if u.side == "hero":
		tally(s, "heal", min(h, int(u.max_hp) - int(u.hp)))
	u.hp = min(u.max_hp, u.hp + h)
	_ev(s, {"t": "heal", "unit": u.id, "n": h})
	_log(s, "%s heals %d." % [u.name, h])

static func _add_status(s: Dictionary, src: Dictionary, t: Dictionary, name: String, n: int, quiet: bool) -> void:
	if t.dead:
		return
	# a Stun that Tenacity turns away must leave no trace: marking it fresh (below) would keep the hero's old Stun
	# through the round's end and cost them a second round
	if name == "stun" and (t.st.tenacity > 0 or t.get("flags", []).has("unstunnable")):
		_ev(s, {"t": "status", "unit": t.id, "text": "Tenacity"})
		return
	if s.get("enemy_phase", false):
		if not t.has("fresh_st"):
			t.fresh_st = {}
		t.fresh_st[name] = true
	n += Relics.status_bonus(s, src, t, name)   # Butcher's Hook
	match name:
		"stun":
			t.st.stun = 1
		"taunt":
			t.st.taunt = 1
		"vulnerable":
			t.st.vulnerable = max(t.st.vulnerable, n)
		"fortify":
			t.st.fortify = max(t.st.fortify, n)
		"momentum":
			t.st.momentum = min(Paths.momentum_cap(t), int(t.st.momentum) + n)   # a long build-up pays off, never a one-shot
		"twice":
			t.st.twice = 1   # Laid Open: a flag, not a count
		"telltale":
			t.st.telltale = 1   # Telltale (Cole, 2026-12-09): a flag for the round; each hit on it applies 1 Bleed
		"stake":
			t.st.stake = max(int(t.st.get("stake", 0)), n)   # Heretic's Stake: if it dies this round, Fire passes on
			t.stake_by = src.get("id", -1)
		_:
			t.st[name] = t.st.get(name, 0) + n
	if name == "mark" and src.get("side", "") == "hero":
		Paths.marked(s, src, t)
	Relics.gained_status(s, t, name)   # Rusted Gate Key
	if src.get("side", "") == "hero":
		tally(s, ("status_" if t.side == "enemy" else "buff_") + name, max(1, n))
	if not quiet:
		var label: String = {"twice": "Laid Open"}.get(name, name.capitalize())
		_ev(s, {"t": "status", "unit": t.id, "text": "%s %s" % [label, ("+%d" % n) if n > 1 and not name in ["twice", "telltale"] else ""], "sfx": "status." + name})
		_log(s, "%s gains %s %d." % [t.name, label, n])

## A hero's card moved a foe: the rites and paths that answer it, and the foe now in rank 1.
static func _moved_by(s: Dictionary, actor: Dictionary, t: Dictionary, r0: int) -> void:
	if t.side != "enemy" or t.dead or rank_of(s, t) == r0:
		return
	if actor.get("side", "") == "hero":
		tally(s, "foes_moved")
		actor.moved_foes = int(actor.get("moved_foes", 0)) + 1
		if rank_of(s, t) < r0:
			Relics.pulled(s, actor, t)   # Boarding Grapnel, Eel-Spear
		Paths.foe_moved(s, actor, t, r0)
		_rite_fire(s, "move", t, actor.id, "only")   # "the first foe you move each round"
		_rite_fire(s, "foe_moved", t)                 # "the first time each round a foe is moved"
	_front_check(s)

## A foe that comes into rank 1 (pulled, pushed past, or stepping up as the front foe falls) sets off "front" rites.
static func _front_check(s: Dictionary) -> void:
	var f: Dictionary = {}
	for e in s.enemies:
		if not e.dead:
			f = e
			break
	if f.is_empty():
		return
	if int(s.get("front_id", -1)) != int(f.id):
		var was: int = int(s.get("front_id", -1))
		s.front_id = f.id
		if was != -1 and s.round > 0:
			_rite_fire(s, "front", f)

static func _move(s: Dictionary, u: Dictionary, delta: int) -> void:
	if u.st.get("anchor", 0) > 0 or u.get("flags", []).has("immovable"):
		_ev(s, {"t": "status", "unit": u.id, "text": "Anchored"})
		return
	var arr := side_arr(s, u)
	var i := arr.find(u)
	if i < 0:
		return
	var j: int = clamp(i + delta, 0, arr.size() - 1)
	if i == j:
		return
	arr.remove_at(i)
	arr.insert(j, u)
	for k in range(min(i, j), max(i, j) + 1):
		arr[k].moved = true
	_ev(s, {"t": "move", "unit": u.id})
	_log(s, "%s is moved to rank %d." % [u.name, j + 1])
	if RULES.traits and u.side == "enemy":
		_trait(s, u, "moved", [u])

# ------------------------------------------------------------------ elements and reactions
static func _apply_element(s: Dictionary, src: Dictionary, t: Dictionary, e: String, n: int, attr: String) -> void:
	if t.dead or n <= 0:
		return
	if t.get("key", "") == "vessel":
		_hold(s, t, e, n)   # the body rule: courses settle on the Vessel's skin and wait
		return
	if src.side == "hero" and src.st.focus > 0 and int(s.get("rite_depth", 0)) == 0:
		n += src.st.focus   # a rite firing does not spend the hero's Focus
		src.st.focus = 0
	var rs: String = res_of(t, e)
	if rs == "immune":
		_ev(s, {"t": "status", "unit": t.id, "text": "Immune"})
		_log(s, "%s is immune to %s." % [t.name, Data.ELEMENT_STATUS[e]])
		return
	elif rs == "resist":
		n = n / 2
		if n <= 0:
			_ev(s, {"t": "status", "unit": t.id, "text": "Resisted"})
			return
	elif rs == "weak":
		n = int(ceil(n * 1.5))
	if t.side == "enemy" and src.get("side", "") == "hero" and confessed(t):
		n += Paths.auto_da_fe(s)
	if t.ward > 0:
		var w: int = min(t.ward, n)
		t.ward -= w
		n -= w
		_ev(s, {"t": "status", "unit": t.id, "text": "Ward absorbs %d" % w, "sfx": "ward.negate"})
		if n <= 0:
			return
	# the Vessel's Tithe (Cole, 2026-12-02): a course another hero lays on a foe also settles 1 stack on the Vessel,
	# so he fills from the company's own play (usage study: rounds starting empty-handed 64% -> 31%). It is paid on
	# what lands (2026-12-10): a course the foe is immune to, resists away or Wards off gives him nothing
	if RULES.get("vessel_tithe", true) and src.get("side", "") == "hero" and src.get("key", "") != "vessel" and t.side == "enemy":
		for hv in s.heroes:
			if hv.get("key", "") == "vessel" and not hv.dead:
				_hold(s, hv, e, Relics.tithe(s))   # Tithe Penny: 2 the first time each round
	if src.get("side", "") == "hero" and t.side == "enemy":
		tally(s, "apply_" + e, n)
		tally(s, "apply_any", n)
	var live := 0
	if attr == "volatile":
		var reacted := false
		for o in Data.ELEMENTS:
			if o == e or t.elements[o] <= 0 or t.dead:
				continue
			var consumed: int = min(n * 2, t.elements[o])
			t.elements[o] -= consumed
			_set_off(s, src, t, e, n, o, consumed)
			reacted = true
		if reacted:
			return
		live = n
		n = Paths.lone_volatile(src, e, n)
	elif RULES.get("volatile_lives", true):
		n = _meets_live(s, src, t, e, n)
		if n <= 0 or t.dead:
			return
	t.elements[e] += n
	t.fresh[e] = true
	if t.side == "enemy" and src.get("side", "") == "hero" and not t.get("rainbow", false) and elements_on(t) >= 6:
		t.rainbow = true
		tally(s, "spectrum6")   # starting-deck task: a foe bearing all six courses
	if live > 0 and RULES.get("volatile_lives", true):
		# a Volatile stack that met nothing stays live until the round ends (Cole, 2026-12-30), so which of two cards comes
		# first does not matter; then it settles, and every stack on the unit sits Stable (end_round)
		t.live = t.get("live", {})
		t.live[e] = {"n": live_of(t, e) + live, "by": int(src.get("id", -1))}
	_ev(s, {"t": "element", "unit": t.id, "e": e, "n": n, "vol": attr == "volatile"})
	_log(s, "%s gains %d %s." % [t.name, n, Data.ELEMENT_STATUS[e]])
	if RULES.traits and t.side == "enemy" and src.get("side", "") == "hero" and _trigger(s, "trait_course_%d" % t.id):
		_trait(s, t, "course", [t], e)

## How many of a unit's stacks of a course are still live: Volatile, laid this round, met by nothing yet.
static func live_of(u: Dictionary, e: String) -> int:
	return mini(int(u.get("live", {}).get(e, {}).get("n", 0)), int(u.elements[e]))

## n Volatile stacks of e meet `used` stacks of o on t: the Conjunction, credited to whoever laid the Volatile course.
static func _set_off(s: Dictionary, src: Dictionary, t: Dictionary, e: String, n: int, o: String, used: int) -> void:
	s.reactions_round = s.get("reactions_round", 0) + 1
	s.last_consumed = used   # read by the Brimstone Lamp
	_reaction(s, src, t, e, o, min(MAX_REACTION_POWER + src.get("st", {}).get("cap", 0), n + used) + Paths.used_up_bonus(src, o, used))

## A Stable course lands on a unit that carries live stacks of others: each sets off its Conjunction at once, as it would
## have done had it landed second, and is spent. Returns how many of the landing stacks are left to settle.
static func _meets_live(s: Dictionary, src: Dictionary, t: Dictionary, e: String, n: int) -> int:
	for o in Data.ELEMENTS:
		var v := live_of(t, o)
		if o == e or v <= 0 or n <= 0 or t.dead:
			continue
		var by := find(s, int(t.live[o].by))
		t.live.erase(o)
		t.elements[o] -= v
		var used: int = min(v * 2, n)
		n -= used
		_ev(s, {"t": "element", "unit": t.id, "e": e, "n": used, "vol": false})
		_set_off(s, by if not by.is_empty() else src, t, o, v, e, used)
	return n

## The Vessel holds up to HOLD_CAP stacks of each course (Gate 2 decision 10); overflow is lost.
const HOLD_CAP := 6

static func _hold(s: Dictionary, v: Dictionary, e: String, n: int) -> void:
	var before: int = v.held[e]
	var was_whole := Data.ELEMENTS.all(func(x): return int(v.held[x]) > 0)
	v.held[e] = min(Paths.hold_cap(v), before + n)
	if not was_whole and Data.ELEMENTS.all(func(x): return int(v.held[x]) > 0):
		tally(s, "whole")   # starting-deck task: the Vessel becomes Whole
	v.held_fresh = v.get("held_fresh", {})
	v.held_fresh[e] = true
	_ev(s, {"t": "element", "unit": v.id, "e": e, "n": v.held[e] - before})
	_log(s, "%s holds %d %s." % [v.name, v.held[e], Data.ELEMENT_STATUS[e]])

## The largest course a unit carries (held stacks for the Vessel), or "".
static func _largest(u: Dictionary, held: bool) -> String:
	var src: Dictionary = u.held if held else u.elements
	var best := ""
	for el in Data.ELEMENTS:
		if src[el] > 0 and (best == "" or src[el] > src[best]):
			best = el
	return best

static func reaction_key(a: String, b: String) -> String:
	var p := [a, b]
	p.sort()
	return "%s+%s" % p

static func _reaction(s: Dictionary, src: Dictionary, t: Dictionary, a: String, b: String, p: int) -> void:
	var p_in := p   # the power as it arrived, for the Twin-Wick Candle's second firing
	if src.get("side", "") == "hero":
		tally(s, "conj")
		tally(s, "conj_" + reaction_key(a, b))
	var key := reaction_key(a, b)
	var r: Dictionary = Data.REACTIONS[key]
	var ra: String = res_of(t, a)
	var rb: String = res_of(t, b)
	if ra in ["resist", "immune"] or rb in ["resist", "immune"]:
		p = max(1, p / 2)
	elif ra == "weak" or rb == "weak":
		p = int(ceil(p * 1.5))
	p = Paths.reaction_power(s, src, t, p)
	_ev(s, {"t": "reaction", "unit": t.id, "text": r.name, "sfx": "conj." + key})
	if src.get("side", "") == "hero":
		add_resolve(src, 8)
		_rite_fire(s, "conjunction", t)
		Relics.conjunction(s, src)   # Lodestone
	_log(s, "%s! (%s on %s, power %d)" % [r.name, key.replace("+", " + "), t.name, p])
	match key:
		"fire+frost":
			# the plating shatters the moment the shock lands (Cole, 2026-12-07): none left this round, so the shock's own
			# damage and every hit after it go straight through; the Armor it refills from next round is lowered too
			t.armor = max(0, t.armor - int(ceil(p / 2.0)))
			t.plate = 0
			_hurt(s, src, t, p, {"magic": true})
		"fire+lightning":
			_hurt(s, src, t, 2 * p, {"pierce": true})
			var arr := side_arr(s, t)
			var i := arr.find(t)
			for j in [i - 1, i + 1]:
				if j >= 0 and j < arr.size():
					_apply_element(s, src, arr[j], "fire", int(ceil(p / 2.0)), "stable")
		"fire+water":
			_hurt(s, src, t, 2 * p, {"magic": true})
			_add_status(s, src, t, "vulnerable", 1, false)
		"fire+toxin":
			_hurt(s, src, t, 3 * p, {"magic": true})
		"fire+void":
			t.elements.fire += p
			t.fresh.fire = true
			t.hollow = true
		"frost+lightning":
			if t.side == "enemy":
				if s.lockdown_used.get(t.id, false):
					_ev(s, {"t": "status", "unit": t.id, "text": "Tenacity"})
				else:
					s.lockdown_used[t.id] = true
					if s.enemy_queue.has(t.id):
						s.enemy_queue.erase(t.id)
						s.enemy_queue.append(t.id)
			else:
				t.st.lockdown = 2
		"frost+water":
			if t.st.tenacity > 0 or t.get("flags", []).has("unstunnable"):
				_ev(s, {"t": "status", "unit": t.id, "text": "Tenacity"})
			else:
				t.st.freeze = 2 if t.side == "hero" else 1
				t.st.freeze_bonus = p * 2
		"frost+toxin":
			t.cryo = int(t.get("cryo", 0)) + (t.max_hp - max(1, t.max_hp - p))   # shown on the unit as Cryo-rot
			t.max_hp = max(1, t.max_hp - p)
			t.hp = min(t.hp, t.max_hp)
		"frost+void":
			if not RULES.az_v2:
				if t.side == "enemy":
					if t.hp <= p * 4:
						_kill(s, t)
					else:
						_hurt(s, src, t, p, {"magic": true})
				else:
					t.hp = 0
					t.deaths_door = true
					_ev(s, {"t": "dd", "unit": t.id})
			elif t.side == "enemy":
				# Rules v2, rule 6: killed at 2x power HP or less; a ruler with phases left drops to its next phase
				var az_hp: int = t.hp - int(t.st.get("doom", 0))   # Doom lowers this execute too (Gate 2 decision 1)
				var az_k := Relics.zero_mult(s, src)   # The Last Hour's Hand: 4x for the company
				if az_hp <= p * az_k and _next_threshold_hp(t) > 0:
					t.hp = _next_threshold_hp(t)
					_check_phase(s, t)
				elif az_hp <= p * az_k:
					_kill(s, t)
				else:
					_hurt(s, src, t, p, {"magic": true})
			else:
				_hurt(s, src, t, 2 * p, {"pierce": true})
		"lightning+water":
			_hurt(s, src, t, 2 * p, {"magic": true})
			for o in side_arr(s, t).duplicate():
				if o != t and not o.dead and o.elements.water > 0:
					o.elements.water -= 1
					o.chained = true   # read by the Wrecker's Lantern
					_hurt(s, src, o, p, {"magic": true})
		"lightning+toxin":
			t.st.neuro = 1
		"lightning+void":
			_hurt(s, src, t, 2 * p, Relics.discharge_opts(s, src))   # Antler of the Torn Sky: through Armor too
		"toxin+water":
			var side: String = t.side
			s.hazards[side][rank_of(s, t)] = 3
		"void+water":
			if t.side == "enemy":
				# Drown is a lost action, so Tenacity turns it away as it does Stun and Freeze (Cole, 2026-12-16): a foe
				# cannot be Drowned on two of its actions running
				if int(t.st.tenacity) > 0:
					_ev(s, {"t": "status", "unit": t.id, "text": "Tenacity"})
				else:
					t.st.silence = 1
			else:
				var sn: int = min(p * 3, int(RULES.drown_cap))   # Rules v2, rule 7
				t.stress = min(200, t.stress + sn)
				_ev(s, {"t": "stress", "unit": t.id, "n": sn})
		"toxin+void":
			t.st.blight = 2
	Paths.reacted(s, src, t, a, b, p)
	Relics.hoard(s, src, t, key, p)
	if Relics.twin(s, src) and not t.dead and s.outcome == "":
		_ev(s, {"t": "status", "unit": t.id, "text": "Twin-Wick: again"})
		_reaction(s, src, t, a, b, p_in)

# ------------------------------------------------------------------ rites (Gate 3: lasting card effects)
## Fires every rite listening for `on`. subject: the trigger's target (empty for none). owner/mode filter by owner:
## "only" keeps rites owned by `owner`, "except" skips them. info carries the played card's kw and cat for "play".
static func _rite_fire(s: Dictionary, on: String, subject: Dictionary, owner := -1, mode := "", info := {}) -> void:
	if s.get("rites", []).is_empty() or int(s.get("rite_depth", 0)) > 2 or s.outcome != "":
		return
	s.rite_depth = int(s.get("rite_depth", 0)) + 1
	for r in s.rites.duplicate():
		var rt: Dictionary = r.rite
		if rt.get("on", "") != on:
			continue
		if mode == "only" and r.owner != owner:
			continue
		if mode == "except" and r.owner == owner:
			continue
		var h := find(s, r.owner)
		if h.is_empty() or h.dead:
			continue
		if rt.has("kw") and not info.get("kw", []).has(rt.kw):
			continue
		if rt.has("cat") and info.get("cat", "") != rt.cat:
			continue
		if rt.get("attack", false) and not info.get("attack", false):
			continue   # "your attacks": cards that deal damage to a foe
		if rt.get("front_only", false):
			var fr := in_front_of(s, h)
			if fr.is_empty() or int(fr.id) != int(info.get("struck", -1)):
				continue   # "the hero in front of you is struck"
		var pr := int(rt.get("per_round", 0))
		var key := "rite_%d" % int(r.uid)
		if pr > 0 and int(s.triggers.get(key, 0)) >= pr:
			continue
		if rt.has("rounds") and s.round > int(r.get("from_round", 0)) + int(rt.rounds):
			continue
		if on == "play" and not subject.is_empty() and subject.get("side", "") == "hero" and not rt.get("allies", false):
			continue   # a "play" rite answers cards played on foes unless it says allies
		if on == "play" and subject.is_empty() and not rt.get("allies", false):
			# a card with no foe target (a self or kit card): a rite aimed at "that foe" has nothing to land on, so it
			# must not fall back on its own owner (checker, interaction pass)
			var aims := false
			for f in rt.get("fx", []):
				var hostile: bool = String(f.t) in ["dmg", "coup", "dmg_per_element", "apply", "apply_attuned", "apply_next",
					"apply_missing", "execute", "push", "pull", "delay", "turn", "steal_block", "bash_stun", "double", "spread",
					"convert", "consume", "transfer", "lose_hp", "lose_armor", "unbind"] \
					or (String(f.t) == "status" and String(f.get("s", "")) in ["bleed", "mark", "vulnerable", "hex", "doom", "stun"])
				if hostile and String(f.get("to", "")) in ["", "target"]:
					aims = true
			if aims:
				continue
		var t: Dictionary = subject if not subject.is_empty() and not subject.get("dead", false) else h
		var rctx := {"x": 0, "half": false, "prime": 0, "consumed": 0, "dealt": 0,
			"handoff": info.get("handoff", false), "cost": info.get("cost", 0), "base_cost": info.get("base_cost", 0),
			"heroes_before": info.get("heroes_before", 0)}   # a play rite reads the card that set it off
		if not subject.is_empty():
			rctx.main = subject   # m. reads the trigger's subject, even a foe that just died
		if rt.has("if") and not cond(s, h, t, String(rt["if"]), rctx):
			continue
		s.triggers[key] = int(s.triggers.get(key, 0)) + 1
		_ev(s, {"t": "status", "unit": h.id, "text": r.name})
		_exec(s, h, {"name": r.name, "cat": r.cat, "fx": rt.get("fx", [])}, [t], rctx, false)
		if s.outcome != "":
			break
	s.rite_depth = int(s.rite_depth) - 1

# ------------------------------------------------------------------ traits and summons (Rules v2, rules 14 and 15)
## An enemy trait: {"on": "round_start" | "hit" | "death", "fx": [...], "name", "text"}. Targets: the trait's fx "to",
## else `base` (the enemy itself at round start and on death, the hero that hit it on "hit").
static func _trait(s: Dictionary, e: Dictionary, on: String, base: Array, course := "") -> void:
	for tr in Data.ENEMIES[e.key].get("traits", []):
		if tr.get("on", "") != on:
			continue
		if tr.has("e") and course != "" and tr.e != course:
			continue
		_ev(s, {"t": "status", "unit": e.id, "text": tr.get("name", "Trait")})
		_exec(s, e, {"name": tr.get("name", "trait"), "cat": tr.get("cat", "physical"), "fx": tr.fx}, base, {"x": 0, "half": false, "prime": 0}, false)

## Calls a new enemy into the rearmost free rank (at most 4 ranks; large enemies take 2). It shows no intent and does
## not act until next round. fx: {"t": "summon", "e": key, "max": n per summoner per fight}
static func _summon(s: Dictionary, actor: Dictionary, fx: Dictionary) -> void:
	if actor.side != "enemy":
		return
	var used := 0
	for e in s.enemies:
		used += int(e.get("span", 1))
	var d: Dictionary = Data.ENEMIES.get(fx.e, {})
	if d.is_empty() or used + int(d.get("span", 1)) > 4:
		return
	var key := "summons_%d" % actor.id
	if int(s.get(key, 0)) >= int(fx.get("max", 2)):
		return
	s[key] = int(s.get(key, 0)) + 1
	var u := _make_enemy(s, fx.e)
	var setup: Dictionary = s.get("setup", {})
	if not setup.is_empty():
		u.max_hp = int(round(u.max_hp * float(setup.get("foe_hp", 1.0))))
		u.hp = u.max_hp
		u.st.might += int(setup.get("foe_might", 0))
	u.summoned = true
	Relics.foe_enters(s, u)
	if fx.get("front", false):
		s.enemies.insert(0, u)
	else:
		s.enemies.append(u)
	_ev(s, {"t": "summon", "unit": u.id, "by": actor.id, "text": u.name})
	_log(s, "%s calls %s." % [actor.name, u.name])

# ------------------------------------------------------------------ end of round
## Damage and healing over time. Each side's statuses tick at the start of its own turn: foes' just before the first
## foe acts (so a foe its afflictions kill never strikes), heroes' at round end, straight before their next turn.
## late=false: Burn and Bleed (before hazards); late=true: Regen and Doom (after).
static func _tick_dots(s: Dictionary, units: Array, late: bool) -> void:
	if not late:
		for u in units:
			if u.dead:
				continue
			var burn: int = max(0, u.elements.fire - u.elements.water)
			if burn > 0:
				burn += Paths.burn_bonus(s, u)
				burn = Relics.burn_tick(s, u, burn)   # Salamander Ash, Black Wick
				_ev(s, {"t": "status", "unit": u.id, "text": "Burn"})
				_log(s, "%s burns." % u.name)
				if Paths.ailments_hurt(u):
					_hurt(s, null, u, burn, {"magic": true})   # a course: past Block, into Armor; Ward is the answer as it lands
			if not u.dead and u.st.bleed > 0:
				_ev(s, {"t": "status", "unit": u.id, "text": "Bleed"})
				_log(s, "%s bleeds." % u.name)
				if Paths.ailments_hurt(u):
					_hurt(s, null, u, u.st.bleed, {"pure": true})   # Bleed is the body failing: nothing stops it
				if not Paths.bleed_holds(s, u):
					u.st.bleed -= 1
		return
	for u in units:
		if u.dead:
			continue
		if u.st.regen > 0:
			_heal(s, u, u.st.regen)
			u.st.regen -= 1
		if u.side == "enemy" and u.st.doom > 0 and u.st.doom >= u.hp:
			if _next_threshold_hp(u) > 0:
				# a ruler with phases left is broken to its next phase instead (Gate 2 decision 7)
				u.hp = _next_threshold_hp(u)
				_ev(s, {"t": "reaction", "unit": u.id, "text": "Doom breaks"})
				_log(s, "Doom breaks %s." % u.name)
				u.st.doom = 0   # the Doom is spent breaking the phase
				_check_phase(s, u)
			else:
				_ev(s, {"t": "reaction", "unit": u.id, "text": "Doom"})
				_log(s, "Doom claims %s." % u.name)
				_kill(s, u)
				Paths.doom_death(s)

## The foes' turn opens: their statuses tick once, before any of them acts.
static func _foes_turn_start(s: Dictionary) -> void:
	if s.get("foes_ticked", false):
		return
	s.foes_ticked = true
	_tick_dots(s, s.enemies.duplicate(), false)
	_tick_dots(s, s.enemies.duplicate(), true)
	_check_outcome(s)

static func end_round(s: Dictionary) -> void:
	if s.outcome != "":
		return
	if RULES.traits:
		for e in s.enemies.duplicate():
			if not e.dead:
				_trait(s, e, "round_end", [e])
	_rite_fire(s, "round_end", {})
	if s.outcome != "":
		return
	Relics.round_end(s)   # Wall Rivet, Copper Coil, Tally Stick
	if s.outcome != "":
		return
	var foes_left: bool = not s.get("foes_ticked", false)
	_tick_dots(s, s.heroes.duplicate(), false)
	if foes_left:
		_tick_dots(s, s.enemies.duplicate(), false)   # no foe acted this round, so their statuses tick now
	for side in ["hero", "enemy"]:
		var arr: Array = s.heroes if side == "hero" else s.enemies
		var hz: Dictionary = s.hazards[side]
		for r in hz.keys():
			var occ: Dictionary = {}
			for o in arr:   # the unit standing in rank r, counting wide foes' spans (the same ranks rank_of uses)
				var r0 := rank_of(s, o)
				if not o.dead and int(r) >= r0 and int(r) < r0 + int(o.get("span", 1)):
					occ = o
			if hz[r] > 0 and not occ.is_empty():
				_apply_element(s, {"side": "hazard", "st": {"focus": 0}}, occ, "toxin", int(s.get("hazard_pow", {}).get("%s:%d" % [side, int(r)], 1)), "stable")
			hz[r] -= 1
			if hz[r] <= 0:
				hz.erase(r)
				s.get("hazard_pow", {}).erase("%s:%d" % [side, int(r)])
	_tick_dots(s, s.heroes.duplicate(), true)
	if foes_left:
		_tick_dots(s, s.enemies.duplicate(), true)
	if s.outcome != "":
		return
	Paths.ripening(s)
	for u in s.heroes + s.enemies:
		if not Paths.thorns_keep(u):
			u.st.thorns = int(u.st.thorns / 2)
		u.st.momentum = max(0, int(u.st.momentum) - MOMENTUM_FADE)   # carries across rounds (playtest 2026-12-01)
		u.st.riposte = int(u.st.riposte / 2)
		u.st.focus = int(u.st.focus / 2)
		var fs: Dictionary = u.get("fresh_st", {})
		u.fresh_st = {}
		if not (u.side == "enemy" and fs.has("dodge")):
			u.st.dodge = 0
		if not fs.has("anchor"):
			u.st.anchor = max(0, u.st.anchor - 1)
		u.turned = -1
		u.erase("live")   # what is still Volatile when the round ends settles
		for e in Data.ELEMENTS:
			if u.fresh[e]:
				u.fresh[e] = false
			elif u.elements[e] > 0 and not (e == "fire" and u.hollow) and not Paths.keeps_course(s, u, e):
				u.elements[e] -= 1
		if u.elements.fire == 0:
			u.hollow = false
		if u.get("key", "") == "vessel":
			var hf: Dictionary = u.get("held_fresh", {})
			for e in Data.ELEMENTS:
				if hf.get(e, false):
					hf[e] = false
				elif u.held[e] > 0 and RULES.get("hold_decay", true) and not Paths.hold_keeps(u) and int(u.get("hold_round", -1)) != int(s.round):
					u.held[e] -= 1
		# statuses laid in the foes' phase (fs) skip this round's decay, so they last through the next round
		if not fs.has("vulnerable"):
			u.st.vulnerable = max(0, u.st.vulnerable - 1)
		if not fs.has("taunt"):
			u.st.taunt = 0
		u.st.tenacity = max(0, int(u.st.tenacity) - 1)   # lasts through the unit's next round (see TENACITY_FOE)
		u.st.twice = 0   # Laid Open lasts the round it was laid
		for k in ["shot_dmg", "shot_pierce", "shot_cheap", "fouled", "stake", "unfallen", "shoulder", "notch", "exposed", "lined", "dull"]:
			u.st[k] = 0   # "this round" bonuses and flags (the Pursuivant and the Billman)
		var cf: Dictionary = u.get("confess", {})
		for ce in cf.keys():
			cf[ce].rounds = int(cf[ce].rounds) - 1
			if int(cf[ce].rounds) <= 0:
				cf.erase(ce)
		u.st.telltale = 0   # so does Telltale
		if not fs.has("mark"):
			u.st.mark = max(0, u.st.mark - 1)
		if not fs.has("blight"):
			u.st.blight = max(0, u.st.blight - 1)
		if not fs.has("lockdown"):
			u.st.lockdown = max(0, u.st.lockdown - 1)
		if u.side == "hero":
			u.st.freeze = max(0, u.st.freeze - 1)
			if not fs.has("stun"):
				u.st.stun = 0   # a stunned hero loses one round of cards
		if not (u.side == "enemy" and u.get("guard_fresh", false)):
			u.guarded_by = -1
		u.guard_fresh = false
		u.moved_last = u.moved   # read by Mason's Plumb-Bob next round
		u.moved = false
	for h in s.heroes:
		h.played_last = h.played
		var keep := []
		var purse := Relics.purse_keeps(s, h)   # Retainer's Purse: the costliest card left in hand stays
		for cid in h.hand:
			var pursed: bool = purse != "" and cid == purse
			if pursed:
				purse = ""
			if (pursed or card(cid).get("kw", []).has("Retain") or Paths.retains(h, cid)) and keep.size() < int(RULES.hand_cap):
				keep.append(cid)
				card_stat(s, h, cid, 3)
			elif card(cid).get("kw", []).has("Temporary"):
				h.exhaust.append(cid)   # a Temporary card left unplayed fades at round end
				card_stat(s, h, cid, 2)
			else:
				h.discard.append(cid)
				card_stat(s, h, cid, 2)
		h.hand = keep
		h.kept = keep.duplicate()   # what stayed in hand over the round's end (the hand is dealt again round the rest)
		if h.stress >= 100:
			_resolve_test(s, h)
	_check_outcome(s)

static func _resolve_test(s: Dictionary, h: Dictionary) -> void:
	if h.resolve >= 50:
		if not RULES.virtues:
			h.stress = 50
			h.st.might += 2
			_heal(s, h, 6)
			_ev(s, {"t": "status", "unit": h.id, "text": "VIRTUE: Steadfast", "sfx": "virtue"})
			return
		# Rules v2, rule 11: one of five virtues; half the time the calling's own leaning, half the time any of the five
		var lean: Dictionary = {"bulwark": "stalwart", "duelist": "steadfast", "elementalist": "vigilant", "alchemist": "rallying",
			"oracle": "vigilant", "hexweaver": "unbowed", "vessel": "vigilant", "pursuivant": "vigilant", "billman": "stalwart"}
		var v: String = lean.get(h.key, "steadfast") if _rand(s) % 2 == 0 else VIRTUES[_rand(s) % VIRTUES.size()]
		h.virtue = v
		h.stress = 40
		match v:
			"steadfast":
				h.st.might += 2
				_heal(s, h, 6)
			"rallying":
				for o in s.heroes:
					if o != h:
						o.stress = max(0, o.stress - 15)
						_gain_block(s, o, 4)
			"unbowed":
				h.grit += 2
				_heal(s, h, 10)
		_ev(s, {"t": "status", "unit": h.id, "text": "VIRTUE: " + v.capitalize(), "sfx": "virtue"})
		_log(s, "%s's resolve is tested... %s!" % [h.name, v.capitalize()])
	else:
		h.stress = 60
		var aff := "dread"
		if RULES.afflictions and Data.CARDS.has("aff_" + str(s.get("world", ""))):
			aff = "aff_" + str(s.world)
		h.discard.append(aff)
		var aff_name := String(Data.CARDS.get(aff, {}).get("name", "Dread"))
		_ev(s, {"t": "status", "unit": h.id, "text": "AFFLICTION: " + aff_name, "sfx": "affliction"})
		_log(s, "%s's resolve is tested... %s takes hold (it joins the deck)." % [h.name, aff_name])

## Most resolve a hero can earn in one fight, so a long fight cannot be stalled out to farm it.
const RESOLVE_PER_FIGHT := 30

## Heroic acts fill the resolve meter: up to RESOLVE_PER_FIGHT a fight, and never past 100.
static func add_resolve(h: Dictionary, n: int) -> void:
	var room: int = RESOLVE_PER_FIGHT - int(h.get("resolve_gained", 0))
	var gain: int = clampi(n, 0, max(0, min(room, 100 - int(h.resolve))))
	h.resolve = int(h.resolve) + gain
	h.resolve_gained = int(h.get("resolve_gained", 0)) + gain

