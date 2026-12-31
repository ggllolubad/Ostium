class_name Run
extends RefCounted
## The run layer: heroes between fights, the map, supplies, doom, rewards, camp, events, levels, gear,
## relics, save/load, and the meta progression that persists between runs. All state is one Dictionary (Run.r)
## so it saves to JSON as-is. Randomness is seeded from the run seed and a step counter.

## Save format version. Bump it when the shape of run.json or meta.json changes, and teach _migrate_* the step.
const SAVE_VERSION := 3
const LAYERS := 13
const SLOTS := ["weapon", "armor", "trinket1", "trinket2"]

static var r: Dictionary = {}
static var meta: Dictionary = {}
## Co-op (2026-12-02): a guest plays in the host's abbey. Its meta and run live in memory only, so its own saves on
## disk are never touched; the host's are the ones written. meta_hook (set by Coop) hears every meta save.
static var guest := false
static var meta_hook: Callable = Callable()
## Set when the abbey's save would not read at load: what happened, for the yard to tell the player once.
static var save_notice := ""
## What the last stop handed the company (a cache, a shrine, an event's choice), so its page can lay each thing out with
## its icon (playtest 2026-12-16: a node that gives items needs a clear screen of what was got). Each {icon, name, text}.
static var gains: Array = []
## What the last stop did to the heroes (the shrine, 2026-12-16 review): each {key, name, stat ("max_hp", "hp",
## "stress"), before, after}, so its page can show the price and the healing as well as the things got.
static var effects: Array = []
static var playtest_override := -1   # a guest follows the host's Debug switch: -1 own setting, 0 off, 1 on
static var C: Dictionary = Data._load_json("res://data/run.json")

# ------------------------------------------------------------------ rng
static func rnd() -> float:
	r.step = int(r.get("step", 0)) + 1
	# splitmix64 over (seed, step). The old string hash moved by 1 per step, so every roll in a run came out almost the
	# same (one encounter repeated, the same rewards and map nodes). Fixed 2026-11-25.
	var z: int = int(r.seed) * 0x5851F42D4C957F2D + int(r.step) * 0x14057B7EF767814F
	z = (z ^ (z >> 30)) * 0x3C79AC492BA7B653
	z = (z ^ (z >> 27)) * 0x1C69B3F74AC4AE35
	z = z ^ (z >> 31)
	return float((z & 0x7fffffff) % 1000003) / 1000003.0

static func rint(n: int) -> int:
	return int(floor(rnd() * n)) % max(1, n)

static func pick(arr: Array):
	return arr[rint(arr.size())] if arr.size() > 0 else null

static func has_asc(id: String) -> bool:
	return r.get("asc", []).has(id)

## How many times a vow is sworn: once at most, except on an endless descent, where a few may be sworn again.
static func asc_n(id: String) -> int:
	return r.get("asc", []).count(id)

## The current descent's shape (data/shapes.json). Saves from before shapes are Hunts.
static func shape_id() -> String:
	var k := String(r.get("shape", "hunt")) if not r.is_empty() else "hunt"
	return k if Data.SHAPES.shapes.has(k) else "hunt"

static func shape() -> Dictionary:
	return Data.SHAPES.shapes[shape_id()]

static func shape_of(k: String) -> Dictionary:
	return Data.SHAPES.shapes.get(k, Data.SHAPES.shapes.hunt)

## How many layers this descent's map has (start to the end room).
static func layers() -> int:
	if r.is_empty():
		return LAYERS
	if Endless.on():
		return int(Endless.d().layers)   # an endless descent's worlds are shorter than a Hunt
	var walked: int = r.get("map", {}).get("layers", []).size()   # the map it is on: a descent saved before a length changed keeps its own
	return walked if walked > 0 else layers_of(shape_id())

## How long a descent of this shape is: the browser demo's Hunt is shorter.
static func layers_of(k: String) -> int:
	return Demo.LAYERS if Demo.active() and k == "hunt" else int(shape_of(k).get("layers", LAYERS))

## The midpoint waypoint's layer: the guardian, the legendaries, the camp.
static func mid_layer() -> int:
	return int(layers() / 2)

## What sworn vows pay (playtest 2026-12-01): each vow adds VOW_OSTIA to the Ostia a descent earns and VOW_XP to the
## experience its fights give. `n` defaults to the current descent's vows.
const VOW_OSTIA := 0.10
const VOW_XP := 0.06
static func vow_mult(kind: String, n := -1) -> float:
	if n < 0:
		n = r.get("asc", []).size()
	return 1.0 + n * (VOW_OSTIA if kind == "ostia" else VOW_XP)

# ------------------------------------------------------------------ meta
static func meta_path() -> String:
	return SaveIO.path("meta.json")

static func run_path() -> String:
	return SaveIO.path("run.json")

static func meta_load() -> void:
	if guest:
		return   # a guest keeps the host's abbey it was sent
	meta = {"ostia": 0, "unlocked": [], "wins": 0, "runs": 0, "best_depth": 0, "doors": ["drowned"], "cleared": []}
	SaveIO.backup("meta.json")   # a dated copy of a save that reads, once a launch, before anything writes over it
	var v := SaveIO.read_json(meta_path())
	if v.is_empty() and SaveIO.exists(meta_path()):
		# the save is there and will not read (2026-12-10: this used to begin a new abbey without a word, and the next
		# save wrote over the damaged file). It is set aside untouched, and the newest backup that reads takes its place.
		var b := SaveIO.read_backup("meta.json")
		SaveIO.set_aside(meta_path())
		if not b.is_empty():
			v = b.v
			SaveIO.write_json(meta_path(), v)
			save_notice = "Your save could not be read. The abbey has been restored from the last backup that could (%s). The unreadable file is kept beside your saves as meta.json.unreadable." % String(b.name).get_basename()
		else:
			save_notice = "Your save could not be read and no backup was found, so a new abbey has been begun. The unreadable file is kept beside your saves as meta.json.unreadable."
		push_warning("Run.meta_load: " + save_notice)
	if not v.is_empty():
		meta.merge(_migrate_meta(Data._ints(v)), true)
	meta.version = SAVE_VERSION
	Abbey.ensure()
	if meta.get("unlock_recheck", false):
		meta.erase("unlock_recheck")
		Unlocks.recheck_save()   # the locked pool (2026-12-09): whatever this save has already earned opens
		SaveIO.write_json(meta_path(), meta)

static func meta_save() -> void:
	meta.version = SAVE_VERSION
	if not guest:
		SaveIO.write_json(meta_path(), meta)
	if meta_hook.is_valid():
		meta_hook.call()

## Brings an older meta save up to SAVE_VERSION. Version 0 is every save written before versioning existed.
static func _migrate_meta(v: Dictionary) -> Dictionary:
	var ver := int(v.get("version", 0))
	if ver > SAVE_VERSION:
		push_warning("meta.json was written by a newer Ostium (version %d); loading what this version understands." % ver)
	# 0 -> 1: no shape change; Abbey.ensure() fills in anything missing.
	# 1 -> 2: the Gate 3 card set replaced most card ids. Saved heroes keep the cards that still exist; a hero
	# left with fewer cards than the calling's starting deck gets that deck back, plus the curses it carried.
	if ver < 2:
		for list_key in ["roster", "recruits"]:
			for e in v.get(list_key, []):
				var h: Dictionary = e.get("hero", e) if e is Dictionary else {}
				if not h.has("deck") or not Data.HEROES.has(str(h.get("key", ""))):
					continue
				var kept: Array = h.deck.filter(func(c): return Data.CARDS.has(c))
				var start: Array = Data.HEROES[h.key].deck
				if kept.size() < start.size():
					kept = start.duplicate() + kept.filter(func(c): return Data.CARDS[c].get("rarity", "") in ["Curse", "Affliction", "A"])
				h.deck = kept
	# 2 -> 3: the locked card pool (2026-12-09). The save is checked against it once when it loads (see meta_load):
	# whatever it has already earned opens, the rest locks.
	if ver < 3 and not v.is_empty():
		v["unlock_recheck"] = true
	return v

## Brings an older run save up to SAVE_VERSION. Returns {} if the run cannot be carried forward.
static func _migrate_run(v: Dictionary) -> Dictionary:
	var ver := int(v.get("version", 0))
	if ver > SAVE_VERSION:
		push_warning("run.json was written by a newer Ostium (version %d)." % ver)
		return {}
	# 0 -> 1: a fight in progress was not saved before version 1; the room simply begins again.
	if ver < 1:
		v.erase("fight")
	# 1 -> 2: a run begun before the Gate 3 card set holds cards, rooms and foes that no longer exist; it ends.
	if ver < 2:
		return {}
	v.version = SAVE_VERSION
	return v

## The three callings a new save starts with. Every other calling is earned by a deed (Cole, 2026-12-12 and 2026-12-17,
## after Risk of Rain): heroes.json "unlock" holds it, and the Chapter House shows it with its progress. A save that
## bought a calling with Ostia before then keeps it (meta.unlocked).
const START_CALLINGS := ["bulwark", "duelist", "elementalist"]

static func class_unlocked(key: String) -> bool:
	return key in START_CALLINGS or meta.unlocked.has(key) or playtest_all()

## False only for what is made for the Vessel before it has come to the gate: a thing found or sold must not name the secret
## (as the album keeps its leaves sewn shut). Read from meta, which a co-op guest has from the host: both draw alike.
static func calling_known(cls) -> bool:
	return String(cls if cls != null else "") != "vessel" or class_unlocked("vessel") or r.get("heroes", []).any(func(h): return h.key == "vessel")

## The deed that earns a calling ({} for the starting three).
static func calling_task(key: String) -> Dictionary:
	return {} if key in START_CALLINGS else Data.HEROES.get(key, {}).get("unlock", {})

## Opens every calling whose deed is done. Returns the newly opened ones; each sends a recruit to the gate.
static func check_callings() -> Array:
	var fresh := []
	for k in Data.CLASS_ORDER:
		var t := calling_task(k)
		if t.is_empty() or String(t.get("kind", "")) == "secret" or meta.unlocked.has(k):
			continue
		if Unlocks.done(t):
			meta.unlocked.append(k)
			fresh.append(k)
			Abbey._recruit_now(k)
	return fresh

## Debug switch (doors screen): every calling unlocked and every door open. Stored in settings, not in the save.
static func playtest_all() -> bool:
	if Demo.active():
		return false   # the browser demo never unlocks the rest of the game
	if playtest_override >= 0:
		return playtest_override == 1
	return bool(UiStyle.settings.get("playtest_all", false))

## Doors follow the road (data/story.json): the Drowned Kingdom is open from the start, and clearing a world
## unseals the next door on the road. Once all fifteen are cleared, every door is open and the company may Cast Lots.
static func door_open(w: String) -> bool:
	if not Demo.world_in_demo(w):
		return false
	return all_cleared() or meta.get("doors", ["drowned"]).has(w)

## True when every world is cleared, or while the debug switch is on (all doors open, Cast Lots allowed).
static func all_cleared() -> bool:
	if playtest_all():
		return true
	for k in Data.STORY.order:
		if not meta.get("cleared", []).has(k):
			return false
	return true

## The next sealed door on the road, or "" when the road is fully open.
static func next_door() -> String:
	for k in Data.STORY.order:
		if not meta.get("doors", ["drowned"]).has(k):
			return k
	return ""

## The world before this one on the road ("" for the first).
static func prev_on_road(w: String) -> String:
	var i: int = Data.STORY.order.find(w)
	return Data.STORY.order[i - 1] if i > 0 else ""

static func open_doors_from(w: String) -> Array:
	var opened := []
	var i: int = Data.STORY.order.find(w)
	if i >= 0 and i + 1 < Data.STORY.order.size():
		var nk: String = Data.STORY.order[i + 1]
		if not meta.doors.has(nk):
			meta.doors.append(nk)
			opened.append(nk)
	return opened

## Cast Lots: a random door once the road is complete, never the same world twice in a row.
static func cast_lots() -> String:
	var pool: Array = Data.STORY.order.filter(func(k): return k != meta.get("last_world", ""))
	return pool[randi() % pool.size()]

static func world_name() -> String:
	return Data.WORLDS.get(r.get("world", "drowned"), Data.WORLDS.drowned).name

## Threat (Cole, 2026-11-25): every world's foes scale with the descents the abbey has cleared, never with which
## world is rolled, so a random late door on a young save is no harder than the first. Fixed when a descent starts.
## Index = descents cleared (capped at 14). Recalibrated 2026-12-03 to Cole's sloped target (bot clears about 50% at Door I,
## 35-40% by the later doors): HP and damage each x1.18-1.28 from the measured lever response (balance/sweeps/door1_dmg115,
## door1_hp115), then a second pass from sweep v8 (Door I had overshot to 36%; doors 7-13 sat 4-8 points high).
## Worlds are evened by worlds.json "difficulty"; the Drowned Kingdom is kept a gentler first door (about 62% at Door I).
## A flat 10% raise on 2026-12-11 was reverted on 2026-12-13 (Cole); these are the 2026-12-03 calibration again.
const THREAT_HP := [1.67, 1.8, 2.1, 2.46, 2.61, 2.82, 3.02, 3.32, 3.62, 3.87, 4.12, 4.4, 4.67, 4.87, 5.07]
const THREAT_DMG := [1.48, 1.67, 2.08, 2.52, 2.8, 3.16, 3.57, 4.09, 4.62, 5.16, 5.76, 6.38, 7.03, 7.65, 8.31]

## Gate 3 creature HP against Gate 3 cards, by tier: the Threat curve was calibrated on the old cards, which hit
## harder, and elites and rulers ran twice their target length. The simulator overrides these (rules hp_<tier>).
const CONTENT_HP := {"foe": 0.55, "elite": 0.35, "boss": 0.34}
## Gate 3: foes hit a little harder to keep the shorter elite and ruler fights from getting easier (calibration pass 2).
const CONTENT_DMG := 1.1

## Foe HP and damage by company size (index = heroes in the fight), so every size is equally hard.
const PARTY_HP := [1.0, 0.5, 0.68, 1.0, 1.3]
const PARTY_DMG := [1.0, 0.7, 0.82, 1.0, 1.15]

## Foe HP and damage at a Threat step. An endless descent climbs past the last door: from there each step adds what the
## last few steps of the curve add.
static func threat_hp(t: int) -> float:
	var top := THREAT_HP.size() - 1
	return float(THREAT_HP[clampi(t, 0, top)]) + 0.22 * maxi(0, t - top)

static func threat_dmg(t: int) -> float:
	var top := THREAT_DMG.size() - 1
	return float(THREAT_DMG[clampi(t, 0, top)]) + 0.65 * maxi(0, t - top)

## Threat follows the furthest world reached (Cole, 2026-12-10): the worlds cleared, which on the road is the last door
## opened. It used to count every won descent of any shape, so a company that walked the safe shapes (the Delve, the
## Long Road) raised every world's foes while its doors stood still, and outran the curve the sweeps were tuned on.
## It holds on every descent, whichever door or shape is taken: an earlier door is fought at the furthest world's level.
static func threat() -> int:
	return clamp(meta.get("cleared", []).size(), 0, THREAT_HP.size() - 1)

static func asc_max() -> int:
	return min(15, int(meta.get("wins", 0)) + 1)

static func buy_unlock(id: String) -> bool:
	var u: Dictionary = C.unlocks[id]
	if meta.unlocked.has(id) or meta.ostia < u.cost:
		return false
	meta.ostia -= u.cost
	meta.unlocked.append(id)
	meta_save()
	return true

# ------------------------------------------------------------------ new run
## The supplies a company goes down with, by source: the order's base issue, the Chapter House works, what was
## bought in the Cellarium, and what sworn vows take away. The Prepare screen shows the same figures (playtest
## 2026-12-01: it showed only the bought ones). {total: {food..}, base: {..}, bought: {..}}
const BASE_SUPPLIES := {"food": 8, "light": 6, "medicine": 2, "tools": 2}
static func start_supplies_detail(asc: Array, shape_key := "hunt") -> Dictionary:
	var prov: Dictionary = meta.get("provisions", {})
	var base: Dictionary = BASE_SUPPLIES.duplicate()
	for k in shape_of(shape_key).get("supplies", {}):
		base[k] = int(base[k]) + int(shape_of(shape_key).supplies[k])   # a long road or a dark delve is issued more
	var un: Array = meta.get("unlocked", [])
	if un.has("provisioner"): base.food += 2
	if un.has("lamplighter"): base.light += 2
	if un.has("surgeon"): base.medicine += 1
	if asc.has("a_food"): base.food -= 3
	if asc.has("a_light"): base.light -= 2
	var bought := {}
	var total := {}
	for k in BASE_SUPPLIES:
		bought[k] = int(prov.get(k, 0))
		total[k] = max(0, int(base[k]) + int(bought[k]))
	return {"total": total, "base": base, "bought": bought}

static func start_supplies(asc: Array, shape_key := "hunt") -> Dictionary:
	return start_supplies_detail(asc, shape_key).total

## A descent with heroes from the persistent roster. Each hero is a copy; Abbey.return_home() writes them back.
static func new_run_roster(party: Array, objective: String, asc: Array, seed: int, world := "drowned") -> void:
	var prov: Dictionary = meta.provisions
	var belt: Array = prov.belt.duplicate()
	var shape_key: String = objective if Data.SHAPES.shapes.has(objective) else "hunt"   # older callers pass "boss"
	if belt.is_empty():
		belt = ["fl_heal"]
	var road := []
	if shape_key == Endless.SHAPE:
		road = Endless.shuffled(seed)   # its worlds come in an order of their own; the caller's is not used
		world = String(road.pop_front())
	r = {"seed": seed, "step": 0, "objective": shape_key, "shape": shape_key, "world": world, "threat": threat(), "asc": asc, "heroes": [], "gold": 60, "relics": meta.carried.duplicate(), "runes": [],
		"belt": belt, "belt_max": int(meta.belt_max), "stash": [],
		"supplies": start_supplies(asc, shape_key), "doom": 0, "nodes_moved": 0,
		"map": {}, "at": "", "fights_won": 0, "elites_won": 0, "pilgrim": int(shape_of(shape_key).get("pilgrim", 0)),
		"has_pearl": false, "log": [], "outcome": "", "pending": [], "visited_camp": false,
		"first_world": meta.get("cleared", []).is_empty()}   # no world won yet: the first rooms are kinder (Demo.NOT_FIRST; Cole, 2026-12-30)
	meta.last_world = world
	if shape_key == Endless.SHAPE:
		Endless.begin(party, road)
	if meta.unlocked.has("quartermaster"): r.gold += 40
	for src in party:
		var h: Dictionary = src.duplicate(true)
		var rs: Dictionary = Abbey.A.reasons.get(h.get("reason", ""), {})
		h.dead = false
		h.resolve = int(rs.get("resolve", 0))
		h.stress = min(200, int(h.stress) + int(rs.get("stress", 0)) + (25 if has_asc("a_stress") else 0))
		if has_asc("a_curse"):
			h.deck.append("dread")
		if meta.unlocked.has("armourer") and h.gear.armor.is_empty():
			h.gear.armor = {"id": pick(["a_padded_jack", "a_brigandine", "a_oilskin"]), "runes": []}
		# Rules v2, rule 17: each descent starts on the calling's starter deck; curses and afflictions carried home stay
		var carried: Array = h.deck.filter(func(c): return Data.CARDS.get(c, {}).get("rarity", "") in ["Curse", "Affliction", "A"])
		h.deck = StarterDecks.cards_for(h) + carried   # the standard starter, or the path deck the hero brings (2026-12-08)
		h.run_deck_path = Paths.deck_path(h)   # the path of the deck it brings this descent ("" for the standard)
		h.hp = max_hp(h)
		h.gear_start = h.gear.duplicate(true)   # what a company that turns back still has (see abandon)
		r.heroes.append(h)
		if String(h.get("subclass", "")) != "" and int(h.level) >= 4:
			path_taken(h)
	_gen_map()
	meta.provisions = {"food": 0, "light": 0, "medicine": 0, "tools": 0, "belt": []}
	meta.runs = int(meta.get("runs", 0)) + 1
	meta_save()
	save()
	Telemetry.run_start()

static func living() -> Array:
	var o := []
	for h in r.heroes:
		if not h.dead:
			o.append(h)
	return o

static func say(t: String) -> void:
	r.log.append(t)

# ------------------------------------------------------------------ hero stats
static func stats(h: Dictionary) -> Dictionary:
	var s := {}
	var add := func(d: Dictionary):
		for k in d:
			s[k] = s.get(k, 0) + d[k]
	for slot in SLOTS:
		var it: Dictionary = h.gear[slot]
		if it.is_empty():
			continue
		add.call(C.gear[it.id].stats)
		add.call(Abbey.temper_stats(it))
		for rn in it.get("runes", []):
			add.call(C.runes[rn].stats)
	for t in h.talents:
		add.call(C.talents[t].get("stats", {}))
	add.call(Abbey.reason_stats(h))
	for inj in h.injuries:
		var d: Dictionary = C.injuries[inj]
		for k in ["max_hp", "stress_res", "might", "armor"]:
			if d.has(k):
				s[k] = s.get(k, 0) + d[k]
	s["max_hp"] = s.get("max_hp", 0) + 4 * (int(h.level) - 1)
	return s

static func max_hp(h: Dictionary) -> int:
	return max(1, int(h.base_hp) + int(stats(h).get("max_hp", 0)))

static func grit(h: Dictionary) -> int:
	return max(0, int(Data.HEROES[h.key].grit) + int(stats(h).get("grit", 0)) - (1 if has_asc("a_injury") else 0))

static func full_deck(h: Dictionary) -> Array:
	var d: Array = h.deck.duplicate()
	for inj in h.injuries:
		if C.injuries[inj].has("card"):
			d.append(C.injuries[inj].card)
	return d

static func passives(h: Dictionary) -> Array:
	if h.subclass == "":
		return []
	var tiers: Array = C.subclass_passives.get(h.subclass, [[], [], []])
	var lv := Paths.passive_level(h)   # a hero whose deck matches its path runs a tier ahead (2026-12-09)
	var o := []
	for i in 3:
		if lv >= [4, 7, 10][i]:
			o += tiers[i]
	return o

## A hero walks its path this descent (chosen at level 4, or brought from earlier descents): the path claims its cards
## in the deck, a hero on the standard deck upgrades one card of its choice, and the deck-into-path pairing is seen.
static func path_taken(h: Dictionary) -> void:
	Paths.claim(h)
	if Paths.relation(h) == "match" and String(h.get("run_deck_path", "")) == "":
		r.pending.append({"kind": "upgrade", "hero": r.heroes.find(h)})
	var hk := Paths.hybrid_key(h)
	if hk != "":
		if not meta.has("hybrids_seen"):
			meta.hybrids_seen = []
		if not meta.hybrids_seen.has(hk):
			meta.hybrids_seen.append(hk)   # the glossary shows a hybrid once its pairing has been played

# ------------------------------------------------------------------ combat setup and results
static func combat_setup() -> Dictionary:
	var hs := []
	var res := 0
	var energy := 0
	var start := []
	var round_fx := []
	for id in r.relics:
		var rl: Dictionary = C.relics[id]
		energy += int(rl.get("energy", 0))
		res += int(rl.get("stress_res", 0))
		start += rl.get("start", [])
		round_fx += rl.get("round", [])
	for i in rank_order():
		var h: Dictionary = r.heroes[i]
		if h.dead:
			continue
		var st := stats(h)
		energy += int(st.get("energy", 0))
		var row := {"index": i, "key": h.key, "max_hp": max_hp(h), "hp": min(h.hp, max_hp(h)), "stress": h.stress, "resolve": h.resolve,
			"deck": full_deck(h), "grit": grit(h), "armor": max(0, int(Data.HEROES[h.key].armor) + int(st.get("armor", 0))), "stats": st, "passives": passives(h), "sub": h.get("subclass", ""),
			"level": int(h.get("level", 1))}
		row.merge(Paths.setup_row(h))
		if h.has("attuned"):
			row.attuned = int(h.attuned)
		hs.append(row)
	var lvl := doom_level()
	var tl := int(r.get("threat", 0))
	var foe_hp: float = threat_hp(tl) + 0.08 * lvl * (2 if has_asc("a_scaling") else 1) + 0.1 * asc_n("a_hp")
	var foe_might := asc_n("a_might") + (1 if r.supplies.light <= 0 else 0) + (lvl / 3)
	# company size (Rules v2 variants, 2026-11-25: 2 heroes cleared 2%, 3 heroes 40%, 4 heroes 93% at equal Threat)
	var n_alive: int = clampi(r.heroes.size(), 1, 4)   # the company that set out: a death does not make foes weaker
	foe_hp *= float(Combat.RULES.get("party_hp_%d" % n_alive, PARTY_HP[n_alive]))
	foe_hp *= float(shape().get("foe_hp", 1.0))   # shorter shapes hit harder per fight, so they carry the Hunt's risk
	var tier_hp := {}
	for t in CONTENT_HP:
		tier_hp[t] = float(Combat.RULES.get("hp_" + t, CONTENT_HP[t])) * float(Combat.RULES.get("hp_scale", 1.0))
	var foe_dmg: float = threat_dmg(tl) * float(Combat.RULES.get("party_dmg_%d" % n_alive, PARTY_DMG[n_alive])) * float(Combat.RULES.get("dmg_scale", CONTENT_DMG))
	# a world's own difficulty (worlds.json "difficulty", default 1): evens out worlds that are easier or harder than the
	# rest at every Threat, on foe HP and damage alike (2026-12-03, from sweep v8 averaged over doors 1, 4, 7, 10, 13)
	var wdiff := float(Data.WORLDS.get(r.get("world", ""), {}).get("difficulty", 1.0))
	var eased := Demo.ease_at(current_layer(), layers() - 1)   # the browser demo's first Hunt (demo.gd); 1 everywhere else
	foe_hp *= wdiff * eased
	foe_dmg *= wdiff * eased
	return {"heroes": hs, "world": r.get("world", ""), "belt": r.belt.duplicate(), "relics": r.relics.duplicate(), "energy": energy, "start": start, "round": round_fx, "stress_res": res, "foe_hp": foe_hp, "tier_hp": tier_hp, "foe_might": foe_might, "foe_dmg": foe_dmg,
		"boss_hp": 1.0 + 0.15 * asc_n("a_boss")}

## The company's standing order, front rank first, as indices into r.heroes. Swaps and pushes in a fight carry
## into the next one (playtest 2026-12-01); a run saved before this falls back to the order the company set out in.
static func rank_order() -> Array:
	var o: Array = []
	for i in r.get("ranks", []):
		if int(i) >= 0 and int(i) < r.heroes.size() and not o.has(int(i)):
			o.append(int(i))
	for i in r.heroes.size():
		if not o.has(i):
			o.append(i)
	return o

## Writes the fight's outcome back into the run. Returns a summary for the reward screen.
static func after_combat(s: Dictionary, node: Dictionary) -> Dictionary:
	Telemetry.fight(s, node)
	Abbey.record_fight(s)
	Unlocks.merge(s.get("tally", {}))   # lifetime counts for the card unlocks, won or lost
	# every foe slain pays Ostia at the end of the descent, elites and rulers more, so fighting is worth the risk
	for k in s.get("slain", []):
		if String(Data.ENEMIES.get(k, {}).get("tier", "foe")) == "foe":
			r.kills_foe = int(r.get("kills_foe", 0)) + 1
		else:
			r.kills_elite = int(r.get("kills_elite", 0)) + 1
	# the belt (Gate 2 decision 8): used flasks are gone, Fresh (brewed or refilled) ones spoil, Improved ones revert
	if s.has("belt"):
		var left: Array = s.belt.duplicate() + s.get("belt_next", [])
		var stocked := false   # Well-Stocked (the Apothecary's mastery): Fresh flasks no longer spoil
		for ch in s.get("heroes", []):
			if String(ch.get("mastery", "")) == "apothecary" and Combat.RULES.get("path_masteries", true):
				stocked = true
		for f in ([] if stocked else s.get("fresh_on_belt", [])):
			left.erase(f)
		for i in left.size():
			if String(left[i]).ends_with("+"):
				left[i] = String(left[i]).trim_suffix("+")
		r.belt = left
	var sum := {"won": s.outcome == "victory", "gold": 0, "xp": 0, "injuries": [], "deaths": [], "levels": []}
	# the Escort's pilgrim shelters behind the rearmost hero: its wounds cost heart, a Death's Door costs more
	if int(r.get("pilgrim", 0)) > 0 and not s.heroes.is_empty():
		var rear: Dictionary = s.heroes[-1]
		var before: int = int(r.heroes[int(rear.run_index)].hp)
		var lost: int = max(0, before - int(rear.hp)) + (20 if rear.get("was_dd", false) else 0)
		if lost > 0:
			r.pilgrim = max(0, int(r.pilgrim) - int(ceil(lost / 3.0)))
			say("The pilgrim loses heart (%d left)." % r.pilgrim)
	var alive_ids := {}
	var ranks := []
	for ch in s.heroes:
		alive_ids[ch.run_index] = ch
		ranks.append(int(ch.run_index))   # the line as the fight left it: the next fight starts in this order
	for i in rank_order():
		if not ranks.has(i):
			ranks.append(i)
	r.ranks = ranks
	for i in r.heroes.size():
		var h: Dictionary = r.heroes[i]
		if h.dead:
			continue
		if not alive_ids.has(i):
			h.dead = true
			sum.deaths.append(h.name)
			say("%s died in the %s." % [h.name, node.get("room_name", "dark")])
			continue
		var ch: Dictionary = alive_ids[i]
		h.attuned = int(ch.get("attuned", h.get("attuned", 3)))
		h.hp = max(1, ch.hp)
		if String(ch.get("mastery", "")) == "pactbound" and Combat.RULES.get("path_masteries", true):
			h.hp = min(max_hp(h), int(h.hp) + int(ch.get("self_lost", 0)))   # Blood Compact: what your own cards cost comes back
		h.stress = ch.stress
		h.resolve = ch.resolve
		# curses picked up in the fight join the deck
		var cur := {}
		for c in ch.discard + ch.draw + ch.hand + ch.exhaust:
			if c == "dread" or String(c).begins_with("aff_"):
				cur[c] = int(cur.get(c, 0)) + 1
		for c in cur:
			for k in max(0, int(cur[c]) - h.deck.count(c)):
				h.deck.append(c)
		if ch.get("was_dd", false) or ch.deaths_door:
			var inj: String = pick(C.injuries.keys())
			if not h.injuries.has(inj):
				h.injuries.append(inj)
				sum.injuries.append("%s: %s" % [h.name, C.injuries[inj].name])
	if living().is_empty():
		r.outcome = "defeat"
		return sum
	if not sum.won:
		r.outcome = "defeat"
		return sum
	if shape().has("pilgrim") and int(r.pilgrim) <= 0:
		r.outcome = "defeat"   # the pilgrim turns back; the company comes home with what it carries
		say("The pilgrim has no heart left and turns for home. The commission is lost.")
		return sum
	var tier: String = node.get("tier", "foe")
	var gold: int = {"foe": 18, "elite": 42, "guardian": 60, "boss": 100}.get(tier, 18) + rint(10)
	if tier == "elite" and has_relic("rl_bounty_ribbon"):
		gold += 30
		r.bounties = int(r.get("bounties", 0)) + 1   # each pays 10 Ostia when the descent ends
	gold = int(gold * gold_mult())
	r.gold += gold
	sum.gold = gold
	var xp: int = {"foe": 4, "elite": 10, "guardian": 16, "boss": 24}.get(tier, 4)   # Rules v2, rule 21
	xp = int(round(xp * vow_mult("xp") * float(shape().get("xp_mult", 1.0)) * (PRESS_ON_XP if pressed_on() else 1.0)))   # vows, the Purge and pressing on add experience
	sum.xp = xp
	for h in living():
		var before: int = h.level
		gain_xp(h, xp)
		if h.level > before:
			sum.levels.append("%s reaches level %d" % [h.name, h.level])
	r.fights_won += 1
	if tier == "elite":
		r.elites_won += 1
	if tier == "boss" or node.get("final", false):
		r.outcome = "victory" if objective_met() else "defeat"
	_fight_feats(s, tier)
	_queue_rewards(tier, node)
	if node.get("final", false) and r.outcome == "victory":
		_queue_final_rewards()
	save()
	return sum

## Card-unlock feats and counts from a won fight, then any cards they unlock (announced at the end of the descent).
static func _fight_feats(s: Dictionary, tier: String) -> void:
	var tl: Dictionary = s.get("tally", {})
	if int(s.get("round", 1)) <= 1:
		Unlocks.feat("one_round")
	if int(tl.get("taken", 0)) == 0:
		Unlocks.feat("flawless")
	if s.heroes.size() == 1 and r.heroes.size() >= 2:
		Unlocks.feat("last_stand")
	for h in s.heroes:
		if h.get("deaths_door", false):
			Unlocks.feat("deaths_door")
	if int(tl.get("conj", 0)) >= 5:
		Unlocks.feat("conj5")
	if tier == "elite" and int(s.get("round", 1)) <= 3:
		Unlocks.feat("elite_quick")
	var keys := {}
	for h in r.heroes:
		keys[h.key] = true
		if not h.dead and String(h.get("subclass", "")) != "":
			Unlocks.add("pathwins_" + String(h.subclass))
	if tier == "boss":
		for k in keys:
			Unlocks.add("rulers_" + String(k))
	_note_unlocks()

## `home`: the descent is over and the company is back, so a calling earned on it can come to the abbey now (its recruit
## waits at the freshly stocked gate). Mid-descent, callings wait for the walk home.
static func _note_unlocks(home := false) -> void:
	if home and not guest and not r.is_empty():
		var called := check_callings()
		if not called.is_empty():
			r.new_callings = r.get("new_callings", []) + called
			meta_save()
	var fresh := Unlocks.check()
	if fresh.is_empty():
		return
	if not r.has("new_cards"):
		r.new_cards = []
	r.new_cards += fresh
	for id in fresh:
		say("Lucan will want to hear of this: %s can now be found." % Data.CARDS[id].name)
	meta_save()

static func gold_mult() -> float:
	var m := 1.0
	for id in r.relics:
		m *= float(C.relics[id].get("gold_mult", 1.0))
	if has_asc("a_gold"):
		m *= 0.75
	return m

static func objective_met() -> bool:
	if shape().has("pilgrim"):
		return int(r.pilgrim) > 0
	return true

# ------------------------------------------------------------------ rewards queue (shown one screen at a time)
static func _queue_rewards(tier: String, node: Dictionary) -> void:
	# after the descent's last fight no card is offered: each descent starts on the starter deck, so it would go nowhere
	var last: bool = tier == "boss" or node.get("final", false)
	for h in ([] if last else living()):
		# the midpoint guardian offers each hero 3 legendaries of its path (Gate 2: build capstones at layer 7)
		r.pending.append({"kind": "legendary" if tier == "guardian" and not legendary_choices(h).is_empty() else "card", "hero": r.heroes.find(h)})
	var sh := shape()
	if tier == "boss" or (tier == "elite" and bool(sh.get("relic_every_elite", true))):
		r.pending.append({"kind": "relic"})
	if tier == "elite" or rnd() < float(sh.get("gear_chance", 0.25)):
		r.pending.append({"kind": "gear"})
	if rnd() < float(sh.get("rune_chance", 0.2)):
		r.pending.append({"kind": "rune"})
	if tier == "elite" and bool(sh.get("elite_upgrade", false)):
		for h in living():   # the Purge hones the company: an upgrade each after every elite
			r.pending.append({"kind": "upgrade", "hero": r.heroes.find(h)})
	for h in living():
		_queue_levelups(h)

## The end room of a shape that has no ruler: the Long Road's reliquary pays relics, the Delve's deepest cache a
## rare piece of gear for every hero.
static func _queue_final_rewards() -> void:
	var sh := shape()
	for i in max(0, int(sh.get("final_relics", 0)) - 1):   # one relic already came with the elite
		r.pending.append({"kind": "relic"})
	if bool(sh.get("cache_gear", false)):
		for h in living():
			r.pending.append({"kind": "gear", "tier": "boss"})
		r.pending.append({"kind": "rune"})

static func _queue_levelups(h: Dictionary) -> void:
	while int(h.get("levels_seen", 1)) < int(h.level):
		h.levels_seen = int(h.get("levels_seen", 1)) + 1
		var lv: int = h.levels_seen
		if lv == 4 and h.subclass == "":
			r.pending.append({"kind": "subclass", "hero": r.heroes.find(h)})
		else:
			r.pending.append({"kind": "talent", "hero": r.heroes.find(h), "level": lv})

static func gain_xp(h: Dictionary, n: int) -> void:
	h.xp = int(h.xp) + int(round(n * Abbey.xp_mult(h)))
	var lv := 1
	for i in C.xp_levels.size():
		if h.xp >= C.xp_levels[i]:
			lv = i + 1
	var old: int = h.level
	h.level = min(10, lv)
	if h.level > old:
		h.hp = int(h.hp) + 4 * (h.level - old)

static func card_choices(h: Dictionary, n := -1) -> Array:
	if n < 0:
		n = int(shape().get("card_choices", 3)) if not r.is_empty() else 3   # the Purge offers four
	if has_asc("a_choice"):
		n = min(n, 2)
	var pool := Data.pool(h.key, h.subclass)
	var by := {"C": [], "U": [], "R": [], "X": []}
	for id in pool:
		by[Data.CARDS[id].rarity].append(id)
	var out := []
	var guard := 0
	var depth := float(current_layer()) / layers()
	var up: float = float(shape().get("card_rarity", 0.0)) if not r.is_empty() else 0.0
	var fit := offer_fit(h)
	while out.size() < n and guard < 60:
		guard += 1
		var roll := rnd()
		var rar := "R" if roll < 0.06 + 0.1 * depth + up else ("U" if roll < 0.38 + 0.1 * depth + up else "C")
		if h.subclass != "" and rnd() < 0.3:
			rar = "X"
		var arr: Array = by[rar]
		if out.is_empty() and not arr.is_empty():
			# Nudged offers (Cole, 2026-12-16): the first card is drawn leaning toward what the hero already holds, its
			# path and the callings beside it; the others stay as random as before. The order is shuffled below.
			var nid := _pick_weighted(arr, fit)
			if nid != "":
				out.append(nid)
			continue
		# the neutral pool is offered rarely; a world's own cards only inside that world (redesign plan)
		var side := rnd()
		if side < 0.06 and not Data.neutral_pool().is_empty():
			arr = Data.neutral_pool()
		elif side < 0.2 and not Data.world_pool(String(r.get("world", ""))).is_empty():
			arr = Data.world_pool(String(r.get("world", "")))
		if arr.is_empty():
			continue
		var id: String = pick(arr)
		if not out.has(id):
			out.append(id)
	for i in range(out.size() - 1, 0, -1):   # the nudged card is not always first
		var j := int(rnd() * (i + 1)) % (i + 1)
		var t = out[i]
		out[i] = out[j]
		out[j] = t
	return out

## How well each card of a calling's pool fits a hero, for the nudged slot: a card's arch names its leanings ("core",
## a path, a path plus another calling's mechanic such as "elementalist_courses"). The hero's path counts most, then the
## leanings already in the deck, then another living hero's calling; core cards fit every deck a little. Weight 1 is a
## card that fits nothing; the most a card can weigh is 8, so the slot leans but never locks.
static func offer_fit(h: Dictionary) -> Dictionary:
	var held := {}
	for cid in h.get("deck", []):
		var c: Dictionary = Data.CARDS.get(cid, {})
		for t in String(c.get("arch", "")).split("+", false):
			if t != "core":
				held[t] = int(held.get(t, 0)) + 1
	var company := {}
	if not r.is_empty():
		for o in living():
			if String(o.key) != String(h.key):
				company[String(o.key)] = true
	var sub := String(h.get("subclass", ""))
	var w := {}
	for id in Data.pool(String(h.key), sub):
		var s := 0.0
		for t in String(Data.CARDS[id].get("arch", "")).split("+", false):
			if t == "core":
				s += 0.5
			elif t == sub:
				s += 4.0
			elif held.has(t):
				s += min(4.0, float(held[t]))
			elif t.contains("_") and company.has(t.get_slice("_", 0)):
				s += 2.0
		w[id] = 1.0 + min(7.0, s)
	return w

## One id from `arr`, by the weights in `w` (an id missing from `w` weighs 1).
static func _pick_weighted(arr: Array, w: Dictionary) -> String:
	var total := 0.0
	for id in arr:
		total += float(w.get(id, 1.0))
	if total <= 0.0:
		return ""
	var x := rnd() * total
	for id in arr:
		x -= float(w.get(id, 1.0))
		if x <= 0.0:
			return id
	return arr[-1]

## Up to 3 legendaries for a hero: its own path's, or any of its calling's when it has no path yet.
static func legendary_choices(h: Dictionary) -> Array:
	var own := []
	var any := []
	for id in Data.CARDS:
		var c: Dictionary = Data.CARDS[id]
		if c.rarity != "L" or c.cls != h.key or id.ends_with("+") or h.deck.has(id) or Unlocks.is_locked(id):
			continue
		any.append(id)
		if c.get("sub", "") == h.get("subclass", ""):
			own.append(id)
	var src: Array = own if own.size() > 0 else any
	var out := []
	while out.size() < 3 and out.size() < src.size():
		var id: String = pick(src)
		if not out.has(id):
			out.append(id)
	return out

## `but`: pieces not to give, those that already lie in the same haul.
static func gear_drop(tier := "foe", but: Array = []) -> Dictionary:
	var ids: Array = C.gear.keys()
	var want := "R" if (tier == "boss" or rnd() < 0.12) else ("U" if rnd() < 0.4 else "C")
	var cand := []
	for id in ids:
		if C.gear[id].rarity == want and calling_known(C.gear[id].get("cls")):
			cand.append(id)
	var other := cand.filter(func(id): return not but.has(id))
	return {"id": pick(cand if other.is_empty() else other), "runes": []}

## Relics the company can be offered (2026-12-16): not held, not a hoard relic (those come only from a ruler's hoard),
## and a calling relic only when that calling is in the company.
static func relic_pool() -> Array:
	var keys := {}
	for h in r.get("heroes", []):
		if not h.get("dead", false):
			keys[String(h.key)] = true
	var out := []
	for id in C.relics:
		var rl: Dictionary = C.relics[id]
		if r.relics.has(id) or String(rl.get("hoard", "")) != "":
			continue
		if String(rl.get("cls", "")) != "" and not keys.has(String(rl.cls)):
			continue
		out.append(id)
	return out

## Drop weight by tier: Common 6, Uncommon 3, Rare 1.
const RELIC_WEIGHT := {"C": 6, "U": 3, "R": 1}
## What a relic costs at a merchant, by tier.
const RELIC_PRICE := {"C": 120, "U": 160, "R": 220}

static func relic_drop() -> String:
	var cand := relic_pool()
	if cand.is_empty():
		return ""
	var total := 0
	for id in cand:
		total += int(RELIC_WEIGHT.get(String(C.relics[id].get("tier", "C")), 6))
	var roll := rnd() * total
	for id in cand:
		roll -= int(RELIC_WEIGHT.get(String(C.relics[id].get("tier", "C")), 6))
		if roll < 0:
			return id
	return cand[-1]

## True while the company can be given a relic: under its cap, and one is left that it does not hold.
static func relic_left() -> bool:
	return r.relics.size() < relic_cap() and not relic_pool().is_empty()

## True while the company carries the relic (for the relics read outside fights: prices, camps, the map).
static func has_relic(id: String) -> bool:
	return not r.is_empty() and r.get("relics", []).has(id)

## The belt's size on this descent (the Cork Bandolier adds a loop).
static func belt_max() -> int:
	return int(r.get("belt_max", 3)) + (1 if has_relic("rl_cork_bandolier") else 0)

## A merchant's price: the vow on prices, then the Fence's Thumb-Ring (20% less) and the Moneylender's Scale (50% more).
static func shop_price(base: int) -> int:
	var m := 1.0
	if has_relic("rl_fences_thumb_ring"):
		m *= 0.8
	if has_relic("rl_moneylenders_scale"):
		m *= 1.5
	return int(round(price(base) * m))

## How many relics a company can hold at once on a descent (carried down and found). It grows with the worlds cleared
## (Cole, 2026-12-10), as Threat does; it used to grow with every won descent of any shape, so a company could hold 10
## while still at Door I.
static func relic_cap() -> int:
	if Endless.on():
		return mini(Endless.RELIC_MAX, 4 + mini(6, maxi(meta.get("cleared", []).size(), int(Endless.d().base))) + Endless.RELIC_ROOM * int(Endless.d().cleared))
	return 4 + min(6, meta.get("cleared", []).size()) + (int(shape().get("relic_cap_bonus", 0)) if not r.is_empty() else 0) \
		+ (PRESS_ON_RELICS if pressed_on() else 0)

# ------------------------------------------------------------------ map
static func _gen_map() -> void:
	var nodes := {}
	var layers := []
	var N := layers_of(shape_id())   # not layers(): the map of the descent before may still be there (press_on)
	var mid := mid_layer()
	for L in N:
		var n := 1 if L in [0, mid, N - 1] else 2 + rint(3)
		var row := []
		for i in n:
			var id := "n%d_%d" % [L, i]
			var t := _node_type(L)
			var node := {"id": id, "layer": L, "x": (i + 1.0) / (n + 1.0) + (rnd() - 0.5) * 0.06, "type": t, "links": [], "visited": false, "revealed": L <= 1}
			nodes[id] = node
			row.append(id)
		layers.append(row)
	# links: each node joins the nearest one or two nodes of the next layer; every next node gets at least one parent
	for L in N - 1:
		var a: Array = layers[L]
		var b: Array = layers[L + 1]
		for id in a:
			var x: float = nodes[id].x
			var sorted := b.duplicate()
			sorted.sort_custom(func(p, q): return abs(nodes[p].x - x) < abs(nodes[q].x - x))
			nodes[id].links.append(sorted[0])
			if sorted.size() > 1 and rnd() < 0.55:
				nodes[id].links.append(sorted[1])
		for id in b:
			var has_parent := false
			for p in a:
				if nodes[p].links.has(id):
					has_parent = true
			if not has_parent:
				var best: String = a[0]
				for p in a:
					if abs(nodes[p].x - nodes[id].x) < abs(nodes[best].x - nodes[id].x):
						best = p
				nodes[best].links.append(id)
	nodes[layers[0][0]].type = "start"
	nodes[layers[mid][0]].type = "waypoint"
	_pace_map(nodes, layers)
	# the end room: the ruler on a Hunt, otherwise the shape's own elite fight (reliquary, gauntlet, cache, gate)
	var last: Dictionary = nodes[layers[N - 1][0]]
	if String(shape().final) == "ruler":
		last.type = "boss"
	else:
		last.type = "elite"
		last.final = true
		last.final_name = String(shape().get("final_name", "The end of the road"))
	r.map = {"nodes": nodes, "layers": layers}
	r.at = layers[0][0]
	nodes[r.at].visited = true
	_reveal()

## Pacing rules laid over the rolled map (playtest 2026-12-01: a lucky row of events, shops and camps let a company
## walk past most of the fighting). Every path:
## - opens with a fight on layer 1;
## - never meets more rooms without a fight in a row than the shape allows (quiet_run: 1 on a Hunt, 2 on the Long
##   Road, 0 on the Purge); the start counts as quiet, the waypoint's guardian as a fight;
## - finds camps only where they are worth having: not before layer 3, not beside the waypoint's own camp, not on the
##   layer before the camp row, and the camp row before the end stays.
const QUIET := ["event", "merchant", "shrine", "camp", "hidden"]
static func _pace_map(nodes: Dictionary, layers: Array) -> void:
	var N := layers.size()
	var mid := mid_layer()
	var sh := shape()
	var allow := int(sh.get("quiet_run", 1))
	var row_camps: bool = bool(sh.get("camp_row", true))
	var qrun := {}   # node id -> rooms without a fight in a row, ending at it
	for id in layers[0]:
		qrun[id] = 1
	for L in range(1, N):
		for id in layers[L]:
			var n: Dictionary = nodes[id]
			if L == 1 and n.type != "waypoint":
				n.type = "combat"
			elif L == N - 1:
				pass   # the end room is set after pacing
			elif not (row_camps and L == N - 2) and n.type != "waypoint":
				if row_camps and L == N - 3 and QUIET.has(n.type) and n.type != "merchant":
					n.type = "combat"   # a last fight (or a merchant) before the camp row
				if n.type == "camp" and (L < 3 or L in [mid - 1, mid + 1] or (row_camps and L == N - 3)):
					n.type = "event" if rnd() < 0.5 and allow > 0 else "combat"
			var before := 0
			for pid in layers[L - 1]:
				if nodes[pid].links.has(id):
					before = max(before, int(qrun.get(pid, 0)))
			if QUIET.has(n.type) and not (row_camps and L == N - 2):
				if before + 1 > allow:
					n.type = "combat"
					qrun[id] = 0
				else:
					qrun[id] = before + 1
			else:
				qrun[id] = 1 if (row_camps and L == N - 2) else 0

static func _node_type(L: int) -> String:
	var sh := shape()
	var N := layers_of(shape_id())   # not layers(): the map of the descent before may still be there (press_on)
	if bool(sh.get("camp_row", true)) and L == N - 2:
		return "camp"   # a row of camps before the end, as Slay the Spire sets rest sites before its bosses
	var w: Dictionary = sh.weights.duplicate()
	if L < int(sh.get("elite_from", 3)):
		w.elite = 0
	elif has_asc("a_elite"):
		w.elite = int(w.elite) + 6
	if L < 2:
		w.camp = 0
	var total := 0
	for k in w:
		total += int(w[k])
	var x := rnd() * total
	for k in w:
		x -= int(w[k])
		if x <= 0:
			return k
	return "combat"

static func node(id: String) -> Dictionary:
	return r.map.nodes.get(id, {})

static func current_layer() -> int:
	return int(node(r.at).get("layer", 0))

## Where the company may go from here: along its roads forward, or back along a road to a room it has not been in
## (Cole, 2026-12-08: a road that branches off behind you can still be taken). A room once entered is never entered
## again, so there is no walking back over the same ground.
static func next_nodes() -> Array:
	var out := []
	for id in node(r.at).get("links", []):
		if not bool(node(id).get("visited", false)):
			out.append(id)
	out.append_array(back_nodes())
	return out

## The rooms behind the company that a road joins to where it stands, and that it has not entered.
static func back_nodes() -> Array:
	var out := []
	var L := current_layer()
	if r.is_empty() or not r.has("map") or L <= 0:
		return out
	for id in r.map.layers[L - 1]:
		var n: Dictionary = r.map.nodes[id]
		if not bool(n.get("visited", false)) and n.links.has(r.at):
			out.append(id)
	return out

static func _reveal(extra := 0) -> void:
	var L := current_layer()
	var needle := has_relic("rl_cartographers_needle")   # elite rooms show from the start
	for id in r.map.nodes:
		var n: Dictionary = r.map.nodes[id]
		if n.layer <= L + 1 + extra or (needle and String(n.get("type", "")) == "elite"):
			n.revealed = true

static func scout_cost() -> int:
	if has_relic("rl_lantern_hook") and int(r.get("scout_free", -1)) != current_layer():
		return 0   # the Wayfarer's Lantern Hook: once on each layer, scouting is free
	return int(shape().get("scout_cost", 1))

static func scout() -> bool:
	if r.supplies.light < scout_cost():
		return false
	if scout_cost() == 0 and has_relic("rl_lantern_hook"):
		r.scout_free = current_layer()
	r.supplies.light -= scout_cost()
	_reveal(int(shape().get("scout_reveal", 3)))
	say("You spend light to scout ahead.")
	save()
	return true

static func doom_level() -> int:
	return int(r.doom) / 4

## Moves the company. Returns the node so the UI can open the right screen.
static func move_to(id: String) -> Dictionary:
	var n := node(id)
	r.at = id
	n.visited = true
	r.nodes_moved += 1
	var sh := shape()
	if r.nodes_moved % max(1, int(sh.get("doom_every", 1))) == 0:
		r.doom += 2 if has_asc("a_doom") else 1   # the Long Road's water rises at half pace
	if r.supplies.food > 0:
		r.supplies.food -= 1
	else:
		for h in living():
			add_stress(h, 12)
		say("No food. The company starves (+12 stress each).")
	if r.nodes_moved % max(1, int(sh.get("light_every", 2))) == 0 and r.supplies.light > 0:
		r.supplies.light -= 1   # the Delve burns a candle every step
	if r.supplies.light <= 0:
		var dark := int(sh.get("dark_hp", 0))
		for h in living():
			if dark > 0:
				h.hp = max(1, int(h.hp) - dark)   # the Delve's dark wounds: falls, bad air, things that bite
			else:
				add_stress(h, 4)
		if dark > 0:
			say("Blind in the dark, the company stumbles (-%d HP each)." % dark)
	# doom corrupts unvisited events into fights as the water rises
	if doom_level() >= 2:
		for nid in r.map.nodes:
			var o: Dictionary = r.map.nodes[nid]
			if not o.visited and o.type == "event" and rnd() < 0.15:
				o.type = "combat"
				o.corrupted = true
	_reveal()
	save()
	return n

static func add_stress(h: Dictionary, n: int) -> void:
	var res := float(stats(h).get("stress_res", 0))
	for id in r.relics:
		res += float(C.relics[id].get("stress_res", 0))
	h.stress = clamp(int(h.stress) + int(round(n * (1.0 - clamp(res, -50, 75) / 100.0))), 0, 200)

## The guardian at the waypoint (Rules v2, rule 20): one of this world's elite groups, fixed per descent.
static func guardian_room() -> int:
	var cand := []
	for i in Data.ENCOUNTERS.size():
		var e: Dictionary = Data.ENCOUNTERS[i]
		if e.tier == "elite" and e.get("world", "") == String(r.get("world", "")):
			cand.append(i)
	if cand.is_empty():
		return -1
	return cand[int(r.seed) % cand.size()]

static func room_for(n: Dictionary) -> int:
	if n.has("room"):
		return n.room
	var tier := "foe"
	match n.type:
		"elite": tier = "elite"
		"boss": tier = "boss"
	var L: int = n.layer
	var cand := []
	var w: String = r.get("world", "drowned")
	var first := -1
	for i in Data.ENCOUNTERS.size():
		var e: Dictionary = Data.ENCOUNTERS[i]
		if e.tier != tier or e.get("world", "drowned") != w:
			continue
		if first == -1:
			first = i
		if tier == "foe":
			var hard: bool = e.enemies.size() >= 3
			if L < 4 and hard and i > first + 2:
				continue
			if L < 3 and (Demo.easing() or bool(r.get("first_world", false))) and Demo.NOT_FIRST.has(String(e.name)):
				continue
		cand.append(i)
	if tier == "boss" and String(r.get("commission", "")) != "":
		for i in cand:
			if Data.ENCOUNTERS[i].enemies.has(r.commission):
				n.room = i
				n.tier = tier
				return i
	if tier == "boss" and w == "drowned":
		var want := "The Drowned King"
		for i in cand:
			if Data.ENCOUNTERS[i].name == want:
				n.room = i
				return i
	n.room = pick(cand)
	n.tier = tier
	return n.room

## Who actually stands in a node's fight (playtests 2026-11-29 and 2026-12-01, after Slay the Spire 2's pacing): in the
## first half of a world a common fight is usually 2 foes, sometimes 1, rarely 3; an elite fight is the elite alone or
## with one other; the midpoint guardian always brings one other. Rolled once per node and kept on it, so a save resumes the same line.
static func lineup(n: Dictionary, idx: int) -> Array:
	if n.has("lineup"):
		return n.lineup
	var e: Dictionary = Data.ENCOUNTERS[idx]
	var all: Array = e.enemies.duplicate()
	var out := all
	match String(e.tier):
		"foe":
			if int(n.get("layer", 0)) < mid_layer() and not bool(shape().get("full_packs", false)):   # the first half: before the midpoint guardian
				# playtest 2026-12-01: two foes is the usual fight in the first half; one foe now and then, three
				# rarely and never on the first two layers
				var roll := rnd()
				var early: bool = int(n.get("layer", 0)) <= 1
				var k := 1 if roll < (0.3 if early else 0.15) else (2 if (early or roll < 0.9) else 3)
				out = all.slice(0, min(k, all.size()))
		"elite":
			if n.get("final", false) and String(shape().final) == "full":
				n.lineup = all   # the Purge's gauntlet: the elite and its whole retinue
				return all
			var lead := ""
			var rest := []
			for k in all:
				if lead == "" and String(Data.ENEMIES[k].get("tier", "foe")) == "elite":
					lead = k
				else:
					rest.append(k)
			if lead == "":
				lead = all[0]
				rest.erase(lead)
			out = [lead]
			if not rest.is_empty() and (String(n.get("tier", "")) == "guardian" or n.get("final", false) or rnd() < 0.5):
				out.append(pick(rest))   # the midpoint guardian never stands alone (playtest 2026-12-01)
	n.lineup = out
	return out

# ------------------------------------------------------------------ camp and services
static func price(base: int) -> int:
	return int(round(base * (1.25 if has_asc("a_prices") else 1.0)))

static func field_camp(choice: String) -> String:
	if r.supplies.food < 2:
		return "Not enough food to make camp (2 needed)."
	r.supplies.food -= 2
	r.visited_camp = true   # read by the "win a descent without making camp" card unlock
	var mult := 0.5 if has_asc("a_heal") else 1.0
	var rest := 0.4 if has_relic("rl_field_kettle") else 0.3   # the Field Kettle
	var calm := 0.0 if has_relic("rl_hair_shirt") else 1.0   # the Hair Shirt: no stress shed at camps
	for h in living():
		if choice == "rest":
			# a night's sleep eases the nerves a little too (playtest 2026-12-01: resting left stress untouched)
			h.hp = min(max_hp(h), h.hp + int(max_hp(h) * rest * mult))
			h.stress = max(0, h.stress - int(10 * mult * calm))
		else:
			h.stress = max(0, h.stress - int(25 * mult * calm))
	save()
	return "The company sleeps. Wounds close and nerves settle a little." if choice == "rest" else "The company talks through the night. Stress eases."

## Deck thinning (Cole, 2026-12-08): a card reward may be traded for striking a card ("Strike one instead"), and a
## field camp may be spent striking one card per hero for 1 tools. Neither takes a deck below MIN_DECK cards, so a
## hero never draws their whole deck every round.
const MIN_DECK := 7

static func can_strike(h: Dictionary) -> bool:
	return h.get("deck", []).size() > MIN_DECK

## Basic cards (Cole, 2026-12-16): each calling's plain starting attack and defence. A card from the spoils may take a
## Basic card's place instead of joining the deck, so a hero builds without the deck growing. Upgrades stay Basic.
static func is_basic(cid: String) -> bool:
	return Data.CARDS.has(cid) and Data.CARDS[cid].get("kw", []).has("Basic")

## The different Basic cards in a hero's deck, in deck order.
static func basics(h: Dictionary) -> Array:
	var out := []
	for cid in h.get("deck", []):
		if is_basic(cid) and not out.has(cid):
			out.append(cid)
	return out

## Puts `new_cid` in the place of one copy of the Basic `old_cid`. Returns false if that is not possible.
static func swap_basic(h: Dictionary, old_cid: String, new_cid: String) -> bool:
	var i: int = h.get("deck", []).find(old_cid)
	if i < 0 or not is_basic(old_cid):
		return false
	h.deck[i] = new_cid
	Telemetry.removed(h, old_cid, "swap")
	save()
	return true

## The night spent mending the kit: costs the camp's 2 food and 1 tools; each hero then strikes one card (or passes).
static func camp_strike() -> String:
	if int(r.supplies.food) < 2:
		return "Not enough food to make camp (2 needed)."
	if int(r.supplies.get("tools", 0)) < 1:
		return "No tools to mend the kit with."
	r.supplies.food -= 2
	r.supplies.tools -= 1
	r.visited_camp = true
	save()
	return ""

static func infirmary_heal(h: Dictionary) -> String:
	var cost := price(20)
	if r.gold < cost: return "Not enough gold."
	r.gold -= cost
	h.hp = max_hp(h)
	save()
	return "%s is patched up." % h.name

static func treat_injury(h: Dictionary, use_medicine: bool) -> String:
	if h.injuries.is_empty(): return "Nothing to treat."
	if use_medicine:
		if r.supplies.medicine <= 0: return "No medicine."
		r.supplies.medicine -= 1
	else:
		var cost := price(35)
		if r.gold < cost: return "Not enough gold."
		r.gold -= cost
	var inj: String = h.injuries.pop_back()
	save()
	return "%s's %s is treated." % [h.name, C.injuries[inj].name]

## Dread and the worlds' afflictions (aff_<world>, what a broken resolve leaves in a deck since Rules v2): every place
## that counts or lifts "Dread" means both. Before 2026-12-10 only the card named dread was counted, so an affliction
## could never be lifted at the Infirmarium or by a respite, and came back on every descent.
static func is_dread(cid: String) -> bool:
	return cid == "dread" or cid.begins_with("aff_")

static func dread_count(deck: Array) -> int:
	var n := 0
	for cid in deck:
		if is_dread(String(cid)):
			n += 1
	return n

## Takes one Dread or affliction out of a deck (an affliction first: it is the worse card). Returns its id, or "".
static func lift_dread(deck: Array) -> String:
	for want_aff in [true, false]:
		for i in deck.size():
			var cid := String(deck[i])
			if is_dread(cid) and (cid != "dread") == want_aff:
				deck.remove_at(i)
				return cid
	return ""

static func respite(h: Dictionary) -> String:
	var cost := price(15)
	if r.gold < cost: return "Not enough gold."
	r.gold -= cost
	h.stress = max(0, h.stress - 40)
	var gone := lift_dread(h.deck)
	save()
	return "%s finds some peace%s." % [h.name, (" and sheds %s" % String(Data.CARDS[gone].name)) if gone != "" else ""]

static func remove_card(h: Dictionary, cid: String, cost: int) -> String:
	if r.gold < cost: return "Not enough gold."
	if not h.deck.has(cid): return ""
	r.gold -= cost
	h.deck.erase(cid)
	Telemetry.removed(h, cid, "shop")
	save()
	return "%s is struck from %s's deck." % [Data.CARDS[cid].name, h.name]

static func socket_rune(h: Dictionary, slot: String, rune: String) -> String:
	var it: Dictionary = h.gear[slot]
	if it.is_empty(): return "Nothing in that slot."
	if it.runes.size() >= Abbey.sockets(it): return "No free socket."
	if not r.runes.has(rune): return ""
	r.runes.erase(rune)
	it.runes.append(rune)
	save()
	return "%s set into %s." % [C.runes[rune].name, C.gear[it.id].name]

## `slot`: which of the two trinket places ("" for the first free one, else the first). What lay there goes into the pack.
static func equip(h: Dictionary, it: Dictionary, slot := "") -> String:
	var g: Dictionary = C.gear[it.id]
	if not can_wear(h, it):
		return "Only the %s can use that." % Data.HEROES[g.cls].name
	slot = place_for(h, it, slot)
	var old: Dictionary = h.gear[slot]
	h.gear[slot] = it
	for i in r.stash.size():       # this very thing: erase() would take the first of two that are alike, and leave this one in both places
		if is_same(r.stash[i], it):
			r.stash.remove_at(i)
			break
	if not old.is_empty():
		r.stash.append(old)
	h.hp = min(h.hp, max_hp(h))
	save()
	return "%s equips %s." % [h.name, g.name]

static func can_wear(h: Dictionary, it: Dictionary) -> bool:
	var g: Dictionary = C.gear[it.id]
	return not h.get("dead", false) and (g.cls == null or g.cls == h.key)

## The place `it` would lie in on this hero; `want` counts only where it fits (a trinket has two places).
static func place_for(h: Dictionary, it: Dictionary, want := "") -> String:
	var kind: String = C.gear[it.id].slot
	if kind != "trinket":
		return kind
	if want in ["trinket1", "trinket2"]:
		return want
	return "trinket1" if h.gear.trinket1.is_empty() else ("trinket2" if h.gear.trinket2.is_empty() else "trinket1")

## A thing taken off a hero, into the pack (the inventory, 2026-12-24).
static func take_off(h: Dictionary, slot: String) -> String:
	var it: Dictionary = h.gear.get(slot, {})
	if it.is_empty() or h.dead:
		return ""
	h.gear[slot] = {}
	r.stash.append(it)
	h.hp = min(h.hp, max_hp(h))
	save()
	return "%s takes off %s." % [h.name, C.gear[it.id].name]

## A thing handed straight from one hero to another. If their place is taken, what lay there comes back in exchange when the giver can use it, else it goes into the pack.
static func hand_on(from: Dictionary, slot: String, to: Dictionary, to_slot := "") -> String:
	var it: Dictionary = from.gear.get(slot, {})
	if it.is_empty() or is_same(from, to) or from.dead or not can_wear(to, it):
		return ""
	to_slot = place_for(to, it, to_slot)
	var old: Dictionary = to.gear[to_slot]
	to.gear[to_slot] = it
	from.gear[slot] = {}
	if not old.is_empty():
		if can_wear(from, old):
			from.gear[slot] = old
		else:
			r.stash.append(old)
	for h in [from, to]:
		h.hp = min(h.hp, max_hp(h))
	save()
	return "%s hands %s to %s." % [from.name, C.gear[it.id].name, to.name]

static func merchant_stock() -> Dictionary:
	var n := node(r.at)
	if n.has("stock"):
		return n.stock
	var cards := []
	for h in living():
		for c in card_choices(h, 2):
			cards.append({"hero": r.heroes.find(h), "card": c, "price": shop_price({"C": 45, "U": 70, "R": 110, "X": 85, "N": 60, "W": 70, "L": 150}.get(Data.CARDS[c].rarity, 60))})
	var gear := []
	for i in 3:
		var it := gear_drop()
		for again in 8:   # never the same piece twice on one table (2026-12-24)
			if not gear.any(func(g): return g.item.id == it.id):
				break
			it = gear_drop()
		gear.append({"item": it, "price": shop_price({"C": 50, "U": 85, "R": 140}[C.gear[it.id].rarity])})
	var relic := relic_drop()
	Telemetry.shop_stock(cards)
	var stock := {"cards": cards, "gear": gear, "relic": {"id": relic, "price": shop_price(int(RELIC_PRICE.get(String(C.relics[relic].get("tier", "C")), 150)))} if relic != "" else {}, "rune": {"id": pick(C.runes.keys()), "price": shop_price(60)},
		"flasks": [{"card": pick(C.consumables), "price": shop_price(25)}, {"card": pick(C.consumables), "price": shop_price(25)}],
		"supplies": {"food": shop_price(10), "light": shop_price(12), "medicine": shop_price(30), "tools": shop_price(25)}}
	n.stock = stock
	return stock

static func spend(n: int) -> bool:
	if r.gold < n:
		return false
	r.gold -= n
	return true

## The hero the shrine bleeds: the one with the most HP now (named on the shrine's choice before it is made).
static func hardiest() -> Dictionary:
	var lv := living()
	return lv.reduce(func(a, b): return a if a.hp >= b.hp else b) if not lv.is_empty() else {}

static func _effect(h: Dictionary, stat: String, before: int, after: int) -> void:
	if before != after:
		effects.append({"key": String(h.get("key", "")), "name": String(h.get("name", "")), "stat": stat, "before": before, "after": after})

static func shrine(choice: String) -> String:
	gains = []
	effects = []
	match choice:
		"blood":
			if not relic_left():
				return "The saint has nothing left to give, and asks for nothing."   # no blood taken (2026-12-10)
			var h: Dictionary = hardiest()
			var mx0 := max_hp(h)
			h.base_hp = int(h.base_hp) - 6
			h.hp = min(h.hp, max_hp(h))
			_effect(h, "max_hp", mx0, max_hp(h))
			var rl := relic_drop()
			if rl != "" and r.relics.size() < relic_cap():
				r.relics.append(rl)
				_gain_relic(rl)
				save()
				return "%s bleeds into the font. Out of the reddened water rises %s." % [h.name, C.relics[rl].name]
			save()
			return "%s bleeds into the font. The saint takes the blood and gives nothing back." % h.name
		"fear":
			for h in living():
				var s0 := int(h.stress)
				add_stress(h, 18)
				_effect(h, "stress", s0, int(h.stress))
			var it := gear_drop("elite")
			r.stash.append(it)
			_gain_gear(it)
			save()
			return "You look into the font, and something looks back. When the water stills, there is %s on the bottom." % C.gear[it.id].name
		"prayer":
			if not spend(0 if has_relic("rl_candle_stub") else price(30)):   # the Shrine Candle Stub
				return "Not enough gold."
			for h in living():
				var hp0 := int(h.hp)
				var s0 := int(h.stress)
				h.hp = min(max_hp(h), h.hp + 10)
				h.stress = max(0, h.stress - 10)
				_effect(h, "hp", hp0, int(h.hp))
				_effect(h, "stress", s0, int(h.stress))
			save()
			return "The company kneels and lights the candles. Wounds close a little; fear ebbs."
	return ""

# ------------------------------------------------------------------ events
static func event_for(n: Dictionary) -> Dictionary:
	if not n.has("event"):
		var seen: Array = r.get("events_seen", [])
		var cand := []
		var here := []
		for e in C.events:
			if e.get("world", r.get("world", "drowned")) == r.get("world", "drowned") and event_odds(e) > 0.0:
				here.append(e)
		for e in here:
			if e.has("odds") or not seen.has(e.id):
				cand.append(e)
		if cand.all(func(c): return c.has("odds")):
			cand = here
		var e: Dictionary = _pick_event(cand)
		n.event = e.id
		if e.has("odds"):
			var at: Dictionary = r.get("event_worlds", {})
			at[e.id] = r.get("world", "drowned")
			r.event_worlds = at
		else:
			seen.append(e.id)
		r.events_seen = seen
	for e in C.events:
		if e.id == n.event:
			return e
	return {}

## How often an event comes, next to the others (1.0). One with "odds" (The Empty Sickbed) has its own number for a descent and for the endless one, comes at most once in a world, may come again in
## the next, and stays away while nobody is hurt or shaken (Cole, 2026-12-30: "a little bit more rare in regular descents and more frequent in endless descents").
static func event_odds(e: Dictionary) -> float:
	if not e.has("odds"):
		return 1.0
	if r.get("event_worlds", {}).get(e.id, "") == r.get("world", "drowned"):
		return 0.0
	if not living().any(func(h): return int(h.hp) < max_hp(h) or int(h.stress) > 0):
		return 0.0
	return float(e.odds.endless if not r.get("endless", {}).is_empty() else e.odds.descent)

static func _pick_event(cand: Array) -> Dictionary:
	var all := 0.0
	for e in cand:
		all += event_odds(e)
	var x := rnd() * all
	for e in cand:
		x -= event_odds(e)
		if x < 0.0:
			return e
	return cand[-1]

## An event with "take" is a place with things lying in it: as many of its options may be taken as it says, each once. What was taken stays on the room, so a reload finds it so.
static func things_left(n: Dictionary) -> int:
	return maxi(0, int(event_for(n).get("take", 0)) - n.get("taken", []).size())

static func take_thing(n: Dictionary, id: String, hero := {}) -> Dictionary:
	var got: Array = n.get("taken", [])
	if got.has(id) or things_left(n) <= 0:
		return {}
	for o in event_for(n).options:
		if o.get("id", "") == id:
			got.append(id)
			n.taken = got
			return apply_option(o, hero)
	return {}

static func option_ok(o: Dictionary) -> bool:
	if option_relic_lost(o):
		return false
	var req: Dictionary = o.get("req", {})
	for k in req:
		if k == "gold":
			if r.gold < req[k]:
				return false
		elif r.supplies.get(k, 0) < req[k]:
			return false
	return true

## True when the option would give a relic and the company can carry no more (2026-12-10: such an option used to take
## its price and give nothing). The event page shuts the option and says why.
static func option_relic_lost(o: Dictionary) -> bool:
	for x in o.get("outcome", []):
		if x.get("t", "") == "relic":
			return not relic_left()
	return false

## Applies an event option. Returns {text, fight?, card_for?, remove?}. `hero`: whom the player named, for an outcome whose "who" is "pick" (without one: whoever is worst hurt).
static func apply_option(o: Dictionary, hero := {}) -> Dictionary:
	var res := {"text": o.after, "notes": []}
	gains = []
	for x in o.outcome:
		var who: Array = _who(x.get("who", "all")) if x.get("who", "all") != "pick" else ([hero] if not hero.is_empty() else [worst_hurt()])
		match x.t:
			"gold":
				r.gold = max(0, r.gold + int(x.n))
				res.notes.append("%+d gold" % x.n)
				if int(x.n) > 0:
					_gain("gold", "%d gold" % int(x.n), "Spend it at merchants and the camp.")
			"supply":
				r.supplies[x.s] = max(0, r.supplies[x.s] + int(x.n))
				res.notes.append("%+d %s" % [x.n, x.s])
				if int(x.n) > 0:
					_gain_supply(String(x.s), int(x.n))
			"hp":
				for h in who:
					h.hp = clamp(h.hp + int(x.n), 1, max_hp(h))
				res.notes.append("%+d HP (%s)" % [x.n, _names(who)])
			"heal":
				for h in who:
					h.hp = mini(max_hp(h), int(h.hp) + heal_of(h, int(x.pct)))
				res.notes.append("+%d%% HP (%s)" % [int(x.pct), _names(who)])
			"maxhp":
				for h in who:
					h.base_hp = int(h.base_hp) + int(x.n)
					h.hp = min(h.hp, max_hp(h))
				res.notes.append("%+d max HP (%s)" % [x.n, _names(who)])
			"stress":
				for h in who:
					if x.n > 0:
						add_stress(h, int(x.n))
					else:
						h.stress = max(0, h.stress + int(x.n))
				res.notes.append("%+d stress (%s)" % [x.n, _names(who)])
			"doom":
				r.doom = max(0, r.doom + int(x.n))
				res.notes.append("doom %+d" % x.n)
			"xp":
				for h in living():
					gain_xp(h, int(x.n))
					_queue_levelups(h)
				res.notes.append("+%d experience" % x.n)
			"relic":
				var rl := relic_drop()
				if rl != "" and r.relics.size() < relic_cap():
					r.relics.append(rl)
					res.notes.append("relic: " + C.relics[rl].name)
					_gain_relic(rl)
			"gear":
				var it := gear_drop()
				r.stash.append(it)
				res.notes.append("gear: " + C.gear[it.id].name)
				_gain_gear(it)
			"rune":
				var rn: String = pick(C.runes.keys())
				r.runes.append(rn)
				res.notes.append("rune: " + C.runes[rn].name)
				_gain_rune(rn)
			"card":
				var h: Dictionary = pick(living())
				r.pending.append({"kind": "card", "hero": r.heroes.find(h)})
			"curse":
				for h in who:
					h.deck.append("dread")
				res.notes.append("Dread curse (%s)" % _names(who))
			"remove_card":
				r.pending.append({"kind": "remove", "hero": r.heroes.find(pick(living()))})
			"fight":
				res.fight = true
	res.gains = gains.duplicate(true)
	save()
	return res

static func heal_of(h: Dictionary, pct: int) -> int:
	return int(round(max_hp(h) * pct / 100.0))

static func worst_hurt() -> Dictionary:
	var l := living()
	var b: Dictionary = l[0]
	for h in l:
		if float(h.hp) / max_hp(h) < float(b.hp) / max_hp(b):
			b = h
	return b

static func _who(w: String) -> Array:
	var l := living()
	if l.is_empty():
		return []
	match w:
		"all": return l
		"random": return [pick(l)]
		"highest":
			var b: Dictionary = l[0]
			for h in l:
				if h.hp > b.hp:
					b = h
			return [b]
		"lowest":
			var b: Dictionary = l[0]
			for h in l:
				if h.hp < b.hp:
					b = h
			return [b]
	return l

static func _names(a: Array) -> String:
	var o := []
	for h in a:
		o.append(h.name)
	return ", ".join(o)

static func _gain(icon: String, name: String, text: String) -> void:
	gains.append({"icon": icon, "name": name, "text": text})

static func _gain_relic(rl: String) -> void:
	_gain(rl, C.relics[rl].name, String(C.relics[rl].text))

static func _gain_gear(it: Dictionary) -> void:
	var gd: Dictionary = C.gear[it.id]
	var who := (" Only the %s can use it." % Data.HEROES[gd.cls].name) if gd.get("cls") != null else ""
	_gain(String(it.id), gd.name, "Gear, in the pack. " + String(gd.text) + who)

static func _gain_rune(rn: String) -> void:
	_gain(rn, C.runes[rn].name, "A rune, to set at a forge. " + String(C.runes[rn].text))

static func _gain_supply(k: String, n: int) -> void:
	var nm := {"food": "Bread", "light": "Candles", "medicine": "Tinctures", "tools": "Tools"}
	_gain(k, "%d %s" % [n, nm.get(k, k.capitalize())], "Added to the company's supplies.")

static func hidden_cache() -> String:
	gains = []
	var bar := has_relic("rl_pry_bar_tip")   # the Pry-Bar Tip opens it without tools
	if r.supplies.tools <= 0 and not bar:
		return "A hidden cache, sealed. You have no tools to open it."
	if not bar:
		r.supplies.tools -= 1
	var g := 40 + rint(40)
	r.gold += g
	_gain("gold", "%d gold" % g, "Spend it at merchants and the camp.")
	var rn: String = pick(C.runes.keys())
	r.runes.append(rn)
	_gain_rune(rn)
	var extra := ""
	if bool(shape().get("cache_gear", false)):
		var it := gear_drop()   # the Delve's caches hold kit as well
		r.stash.append(it)
		_gain_gear(it)
		extra = " and %s" % C.gear[it.id].name
	save()
	return "You pry the cache open: %d gold, a %s%s." % [g, C.runes[rn].name, extra]

# ------------------------------------------------------------------ end of run, save and load
## A descent saved and left can be given up from the church (Cole, 2026-12-08): the company turns back. It ends as a
## loss, every hero who went comes home with extra stress, and the descent pays only a share of its Ostia
## (data/abbey.json "abandon"). Loads the saved descent first; false if there is none.
## Turning back always costs more than finishing (Cole, 2026-12-10; before this it cost 20 stress and half the Ostia and
## kept everything else, so leaving a lost fight beat losing it). Between rooms: the stress, half the descent's Ostia,
## half the gold's worth, no vow pay, and of everything found below only one thing of the player's choice comes home
## (`keep`, an index into finds(); -1 for nothing). In a fight it is a rout: the foes' shown intents land first, heroes
## left at Death's Door come home Shattered, the stress is higher and nothing found comes home. Experience stays.
static func abandon(keep := -1) -> bool:
	if r.is_empty() and not load_run():
		return false
	if Endless.on() and String(r.get("outcome", "")) == "victory":
		Endless.reach_mark()   # the ruler is down: this is a mark, and leaving from a mark is going home, not turning back
		return true
	var ab: Dictionary = Abbey.A.get("abandon", {})
	var rout := in_fight()
	var found := finds()
	var kept: Dictionary = found[keep] if not rout and keep >= 0 and keep < found.size() else {}
	if rout:
		_rout(saved_fight().s)
	r["left_below"] = found.filter(func(q): return kept.is_empty() or q != kept)
	r.erase("fight")
	r.outcome = "abandoned"
	r.rout = rout
	for h in r.heroes:
		if h.has("gear_start"):
			h.gear = h.gear_start.duplicate(true)   # the kit they set out in; what they put on below is a find
			h.hp = min(int(h.hp), max_hp(h))
		if not h.get("dead", false):
			h.stress = min(200, int(h.stress) + int(ab.get("rout_stress", 35) if rout else ab.get("stress", 20)))
	r.stash = [kept.item] if String(kept.get("kind", "")) == "gear" else []
	r.runes = [kept.id] if String(kept.get("kind", "")) == "rune" else []
	r.relics = r.get("relics", []).filter(func(id): return meta.get("carried", []).has(id) or (String(kept.get("kind", "")) == "relic" and id == kept.id))
	if Endless.on():
		Endless.turned_back()   # what was banked at the last mark comes home whatever happens
	say("The company breaks and runs from the fight." if rout else "The company turns back before the descent is done.")
	if not kept.is_empty():
		say("It brings home %s and leaves the rest." % String(kept.name))
	save()
	return true

## True while the saved descent stands in a fight: turning back now is a rout.
static func in_fight() -> bool:
	return not r.is_empty() and not saved_fight().is_empty()

## What the company found below and would carry home: gear in the pack, loose runes, and relics it did not carry
## down. A hero's own starting piece taken off below and lying in the pack is theirs, not a find. Each entry:
## {kind: gear | rune | relic, name, item | id}.
static func finds() -> Array:
	var out := []
	if r.is_empty():
		return out
	var mine := []
	for h in r.get("heroes", []):
		if not h.has("gear_start"):
			continue
		for slot in SLOTS:
			var a: Dictionary = h.gear_start[slot]
			if not a.is_empty() and _gear_key(a) != _gear_key(h.gear[slot]):
				mine.append(_gear_key(a))
	for it in r.get("stash", []):
		var k := _gear_key(it)
		if mine.has(k):
			mine.erase(k)
			continue
		out.append({"kind": "gear", "item": it, "name": Abbey.item_name(it)})
	for rn in r.get("runes", []):
		out.append({"kind": "rune", "id": rn, "name": String(C.runes[rn].name)})
	for id in r.get("relics", []):
		if not meta.get("carried", []).has(id):
			out.append({"kind": "relic", "id": id, "name": String(C.relics[id].name)})
	return Endless.since_mark(out) if Endless.on() else out

## What was found below and stays there, asked as a descent closes and before it is let go (HomePage shows it): all of it where a company falls on its second descent, what was found since the last waystone where
## an endless one falls, and what was not carried off where they turned back. A company that falls on a first descent brings its finds home.
static func left_below() -> Array:
	if r.is_empty():
		return []
	if r.has("left_below"):
		return r.left_below
	if String(r.get("outcome", "")) != "victory" and String(r.get("outcome", "")) != "abandoned" and (pressed_on() or Endless.on()):
		return finds()
	return []

static func _gear_key(it: Dictionary) -> String:
	return "" if it.is_empty() else "%s:%d" % [String(it.id), int(it.get("temper", 0))]

## The rout: the foes strike as the company flees (every intent they were showing resolves), then the fight's wounds
## and stress go back onto the heroes. One who falls is dead; one left at Death's Door is carried home Shattered.
static func _rout(s: Dictionary) -> void:
	if String(s.get("outcome", "")) == "":
		for id in s.get("enemy_queue", []).duplicate():
			Combat.resolve_enemy_action(s, id)
	var alive := {}
	for ch in s.get("heroes", []):
		alive[int(ch.get("run_index", -1))] = ch
	for i in r.heroes.size():
		var h: Dictionary = r.heroes[i]
		if h.get("dead", false):
			continue
		if not alive.has(i):
			h.dead = true
			say("%s fell as the company fled." % h.name)
			continue
		var ch: Dictionary = alive[i]
		h.hp = max(1, int(ch.hp))
		h.stress = int(ch.stress)
		if ch.get("deaths_door", false):
			h.routed = true
			say("%s was carried out from Death's Door." % h.name)

## True while a descent of your own is saved and not finished: the company is still below, so the abbey keeps its
## hands off them (no changing the company, healing, re-arming or recruiting) until it is finished or given up.
static func descent_underway() -> bool:
	return not guest and has_save()

static func end_run() -> int:
	Telemetry.run_end()
	var depth := current_layer()
	var o := Endless.close() if Endless.on() else _close_descent()
	if pressed_on():
		# the second descent (Cole, 2026-12-16): a win raises its own Ostia and brings the first descent's home whole;
		# a fall or a turning back halves the first descent's, and nothing found in either comes home
		var won: bool = r.outcome == "victory"
		if won:
			o = int(round(o * PRESS_ON_OSTIA))
		var first := int(r.get("first", {}).get("ostia", 0))
		o += first if won else int(round(first * PRESS_ON_LOSS))
		if not won and r.outcome != "abandoned":
			_lose_finds()   # turning back already left them below (abandon); a company that falls loses them too
	if not r.heroes.is_empty() and r.heroes[0].has("id"):
		var home := Abbey.return_home()
		o += int(home.ostia)
		r["home_lines"] = home.lines
	meta.ostia = int(meta.ostia) + o
	meta.best_depth = max(int(meta.get("best_depth", 0)), depth)
	_note_unlocks(true)   # after the roster comes home and the Ostia are paid, so levels, clears and Ostia held count
	# cards earned outside this descent's fights (an older save checked against the locked pool) are shown with these
	var pend: Array = Unlocks.take_pending().filter(func(id): return not r.get("new_cards", []).has(id) and Data.CARDS.has(id))
	if not pend.is_empty():
		r.new_cards = pend + r.get("new_cards", [])
	meta_save()
	if not guest:
		SaveIO.remove(run_path())   # a guest's own descent in progress, if any, is not theirs to close here
	return o

## What a won descent counts for, beyond its Ostia: wins with each calling, pair and path, the feats, and the most vows
## sworn on a cleared world (which opens the vow cards in the Ledger). An endless descent earns it at every ruler slain,
## without the no-camp feat, since its short worlds pass few camps.
static func _credit_win(camp_feat: bool) -> void:
	var keys := {}
	for h in r.heroes:
		keys[h.key] = true
	for k in keys:
		Unlocks.add("wins_" + String(k))
	var ks: Array = keys.keys()
	ks.sort()
	for i in ks.size():
		for j in range(i + 1, ks.size()):
			Unlocks.add("winpair_%s_%s" % [ks[i], ks[j]])   # two callings won together (the Billman's deed)
	var subs := {}
	for h in r.heroes:
		if String(h.get("subclass", "")) != "":
			subs[String(h.subclass)] = true
	for sk in subs:
		Unlocks.add("pathruns_" + sk)   # a descent won with this path in the company: its locked legendary (2026-12-09)
	if camp_feat and not r.get("visited_camp", false):
		Unlocks.feat("no_camp")
	if r.heroes.all(func(h): return not h.get("dead", false)):
		Unlocks.feat("full_company")
	meta.wins = int(meta.get("wins", 0)) + 1
	var st: Dictionary = meta.get("stats", {})
	st["best_vows_clear"] = max(int(st.get("best_vows_clear", 0)), r.get("asc", []).size())
	meta.stats = st

## One descent's close, before the company goes home or presses on: the Ostia it earned, and on a win its story (the
## world cleared, the door opened, the ruler's hoard), feats and unlock counts. Vows and a turning back scale the Ostia.
static func _close_descent() -> int:
	var depth := current_layer()
	var o := 4 * depth + 20 * int(r.elites_won) + (60 if r.outcome == "victory" else 0)
	o += 3 * int(r.get("kills_foe", 0)) + 12 * int(r.get("kills_elite", 0))   # per foe slain; elites and rulers count 12
	o += 10 * int(r.get("bounties", 0))   # the Bounty Ribbon
	if r.outcome == "victory":
		_credit_win(true)
		var sh := shape()
		o += int(sh.get("ostia", 50)) + int(sh.get("ostia_per_layer", 0)) * depth
		Unlocks.feat("shape_" + shape_id())   # shape cards in the Ledger (Cole, 2026-12-02)
		_shape_victory_extras()
		o = int(round(o * _board_payout()))
		var w: String = r.get("world", "drowned")
		var hunt := shape_id() == "hunt"   # only a ruler slain clears a world and opens the next door
		if hunt and not meta.cleared.has(w):
			meta.cleared.append(w)
			o += 40
		if hunt:
			o += _ruler_hoard()
		r["opened"] = open_doors_from(w) if hunt else []
		r["road_done"] = hunt and all_cleared() and meta.cleared.size() == Data.STORY.order.size() and not meta.get("road_announced", false)
		# the Prismatic's secret ending (Gate 2 decision 11): the Torn Sky cleared with a living Prismatic Elementalist
		# unlocks the Vessel, a seventh calling
		if hunt and w == "sky" and not meta.unlocked.has("vessel") and Data.HEROES.has("vessel"):
			for h in r.heroes:
				if h.key == "elementalist" and h.get("subclass", "") == "prismatic" and not h.get("dead", false):
					meta.unlocked.append("vessel")
					r["vessel_unlocked"] = true
					break
		if r.road_done:
			meta.road_announced = true
	# vows pay (playtest 2026-12-01): every vow sworn adds to the descent's Ostia, won or lost
	if r.outcome != "abandoned":
		o = int(round(o * vow_mult("ostia")))   # no vow is honoured on a descent given up (2026-12-10)
	if r.outcome == "abandoned":
		o = int(round(o * float(Abbey.A.get("abandon", {}).get("ostia_mult", 0.5))))
	meta.shape_history = (meta.get("shape_history", []) + [shape_id()]).slice(-6)   # read when the board is redrawn
	return o

## What this descent has earned so far, as _close_descent will count it (a ruler's hoard melted down comes on top): the Ostia that lie on the table at the threshold. It changes nothing.
static func ostia_won() -> int:
	var depth := current_layer()
	var won: bool = r.outcome == "victory"
	var o := 4 * depth + 20 * int(r.elites_won) + (60 if won else 0) + 3 * int(r.get("kills_foe", 0)) + 12 * int(r.get("kills_elite", 0)) + 10 * int(r.get("bounties", 0))
	if won:
		o += int(shape().get("ostia", 50)) + int(shape().get("ostia_per_layer", 0)) * depth
		for b in meta.get("board", []):
			if String(b.shape) == shape_id():
				o = int(round(o * (float(Data.SHAPES.board.bonuses.ostia.mult) if String(b.bonus) == "ostia" else 1.0)))
				break
		if shape_id() == "hunt" and not meta.cleared.has(r.get("world", "drowned")):
			o += 40
	return int(round(o * vow_mult("ostia"))) if r.outcome != "abandoned" else int(round(o * float(Abbey.A.get("abandon", {}).get("ostia_mult", 0.5))))

# ------------------------------------------------------------------ pressing on (Cole, 2026-12-16)
## After a won descent the company may press on into a second instead of going home: any shape, through any open door
## (the one this descent just opened among them). Deck, relics, gear, gold, supplies, wounds and stress go with it. The
## first descent's story is kept at once (a Tooth, a cleared world, an opened door, the ruler's hoard), so a fall below
## never undoes it; its Ostia wait for the homecoming. Two descents at most: past that it snowballs, and two already run
## well over two hours.
const MAX_DESCENTS := 2
const PRESS_ON_THREAT := 1     # the second descent's foes stand this many Threat steps above a fresh one's
const PRESS_ON_OSTIA := 1.5    # a won second descent pays this much more (Cole: 1.25 gave too little reason to go)
const PRESS_ON_XP := 1.25      # experience in the second descent (kept even if it is lost, as all experience is)
const PRESS_ON_LOSS := 0.5     # the first descent's Ostia, if the second ends in a fall or a turning back
const PRESS_ON_RELICS := 1     # extra relic room in the second descent
## The supplies found at the threshold: half the order's issue, plus what the new shape is issued on top.
const PRESS_ON_SUPPLIES := {"food": 4, "light": 3, "medicine": 1, "tools": 1}

static func pressed_on() -> bool:
	return not r.is_empty() and int(r.get("descent_no", 1)) > 1

## True when the company stands at the threshold of a won first descent and may press on.
static func can_press_on() -> bool:
	return not r.is_empty() and String(r.get("outcome", "")) == "victory" and int(r.get("descent_no", 1)) < MAX_DESCENTS \
		and not living().is_empty() and r.get("pending", []).is_empty() and not guest and not Demo.active() and not Endless.on()

## The doors the company may take from the threshold: every door already open, and the one this Hunt has just opened.
static func press_on_worlds() -> Array:
	var out := []
	var next := ""
	if shape_id() == "hunt":
		var i: int = Data.STORY.order.find(String(r.get("world", "")))
		if i >= 0 and i + 1 < Data.STORY.order.size():
			next = Data.STORY.order[i + 1]
	for w in Data.STORY.order:
		if (door_open(w) or w == next) and Demo.world_in_demo(w):
			out.append(w)
	return out

## The relic waiting at the threshold (2026-12-16): drawn once and kept on the save, so the Threshold screen can show
## it and a reload offers the same one. The company takes it up only by pressing on, and it is a find like any other:
## lost if the second descent is.
static func threshold_relic() -> String:
	if not r.has("threshold_offer"):
		r["threshold_offer"] = relic_drop()
		save()
	return String(r.threshold_offer)

## Starts the second descent where the first ended. `commission` is the ruler for a Hunt ("" picks the world's first).
static func press_on(shape_key: String, world: String, commission := "") -> String:
	if not can_press_on():
		return "The company cannot press on from here."
	if not Data.SHAPES.shapes.has(shape_key):
		return "No such commission."
	if not press_on_worlds().has(world):
		return "That door is shut."
	var gift := threshold_relic()
	var first := {"shape": shape_id(), "world": String(r.get("world", "")), "depth": current_layer(), "fights": int(r.fights_won)}
	first["ostia"] = _close_descent()   # the story is kept now; the Ostia come home with the company, or half of them
	first["opened"] = r.get("opened", []).duplicate()
	first["lines"] = r.get("gift_lines", []).duplicate()
	r["first"] = first
	r.descent_no = 2
	r.shape = shape_key
	r.objective = shape_key
	r.world = world
	r.threat = clamp(threat() + PRESS_ON_THREAT, 0, THREAT_HP.size() - 1)
	r.seed = int(r.seed) * 31 + 7919
	_fresh_road()
	r.pilgrim = int(shape_of(shape_key).get("pilgrim", 0))
	for k in ["opened", "gift_lines", "road_done", "vessel_unlocked", "hoard_relic"]:
		r.erase(k)
	if shape_key == "hunt":
		var coms: Array = Data.COMMISSIONS.get(world, [])
		var ok := false
		for c in coms:
			ok = ok or String(c.ruler) == commission
		r.commission = commission if ok else (String(coms[0].ruler) if not coms.is_empty() else "")
	var sup: Dictionary = r.supplies
	for k in PRESS_ON_SUPPLIES:
		sup[k] = int(sup.get(k, 0)) + int(PRESS_ON_SUPPLIES[k]) + int(shape_of(shape_key).get("supplies", {}).get(k, 0))
	meta.last_world = world
	if gift != "" and C.relics.has(gift) and not r.relics.has(gift) and r.relics.size() < relic_cap():
		r.relics.append(gift)
		_gain_relic(gift)
		say("At the threshold the company takes up %s." % String(C.relics[gift].name))
	r.erase("threshold_offer")
	_gen_map()
	say("The company does not turn for home. It presses on to %s." % world_name())
	Telemetry.event("press_on", "%s %s" % [shape_key, world])
	meta_save()
	save()
	return ""

## Everything a descent counts from its own start, set back for the next one the same company walks (pressing on, or the
## next world of an endless descent). The map is drawn by the caller, once the world and its ruler are set.
static func _fresh_road() -> void:
	r.map = {}
	r.at = ""
	r.outcome = ""
	r.pending = []
	r.doom = 0
	r.nodes_moved = 0
	r.fights_won = 0
	r.elites_won = 0
	r.visited_camp = false
	r.commission = ""
	for k in ["kills_foe", "kills_elite", "bounties", "resolving"]:
		r.erase(k)

## A company that falls in its second descent leaves below everything found in both: the stash, runes, relics it did
## not carry down, and any found gear its heroes put on.
static func _lose_finds() -> void:
	for h in r.heroes:
		if h.has("gear_start"):
			h.gear = h.gear_start.duplicate(true)
			h.hp = min(int(h.hp), max_hp(h))
	r.stash = []
	r.runes = []
	r.relics = r.get("relics", []).filter(func(id): return meta.get("carried", []).has(id))

## The ruler's hoard (Cole, 2026-12-16: slaying a ruler should pay into the abbey, not only end the descent): every
## ruler slain sends home a relic the abbey has never held, veiled, for Sister Ide to name. Relics the company carries
## out are left out of the draw, since those come home anyway. Once the abbey holds every relic, the hoard pays Ostia
## instead (returned, to be added to the descent's).
const HOARD_OSTIA := 40
static func _ruler_hoard() -> int:
	var held: Dictionary = meta.get("relics", {})
	meta["relics"] = held
	var cand := []
	var own := ""
	for id in C.relics:
		if held.has(id) or r.relics.has(id):
			continue
		var hw := String(C.relics[id].get("hoard", ""))
		if hw == String(r.get("world", "")):
			own = id   # this world's own hoard relic comes first
		elif hw == "" and calling_known(C.relics[id].get("cls")):
			cand.append(id)   # then any relic the abbey lacks; other worlds' hoard relics wait for their rulers
	if own != "":
		cand = [own]
	var lines: Array = r.get("gift_lines", [])
	if cand.is_empty():
		lines.append("The ruler's hoard holds nothing the abbey lacks; Fenn melts it down for %d ostia." % HOARD_OSTIA)
		r["gift_lines"] = lines
		return HOARD_OSTIA
	var id: String = pick(cand)
	held[id] = "veiled"
	r["hoard_relic"] = id
	lines.append("[color=#a9822f]From the ruler's hoard: a relic the abbey has never held, still veiled. Sister Ide will name it.[/color]")
	r["gift_lines"] = lines
	return 0

## What a won shape brings home beyond Ostia: the Escort's pilgrim takes the vows as a veteran recruit.
static func _shape_victory_extras() -> void:
	var lvl := int(shape().get("recruit", 0))
	if lvl > 0:
		var h := Abbey.recruit_gift(lvl, "The pilgrim you brought through")
		if not h.is_empty():
			r["gift_lines"] = r.get("gift_lines", []) + ["%s, the pilgrim, takes the order's vows: a level %d %s waits at the Guesthouse gate, no fee." % [h.name, lvl, Data.HEROES[h.key].name]]

## The commission board's bonus for this shape, if it was posted: paid once, then the posting is struck. Returns the
## Ostia multiplier (1.0 when the bonus is something else or there is none).
static func _board_payout() -> float:
	var board: Array = meta.get("board", [])
	for i in board.size():
		var b: Dictionary = board[i]
		if String(b.shape) != shape_id():
			continue
		board.remove_at(i)
		var lines: Array = r.get("gift_lines", [])
		var mult := 1.0
		match String(b.bonus):
			"ostia":
				mult = float(Data.SHAPES.board.bonuses.ostia.mult)
				lines.append("The Prior's posting pays: +50% Ostia.")
			"relic":
				var cand := []
				for id in C.relics:
					if not meta.relics.has(id) and String(C.relics[id].get("hoard", "")) == "" and calling_known(C.relics[id].get("cls")):
						cand.append(id)
				if not cand.is_empty():
					var id: String = pick(cand)
					meta.relics[id] = "veiled"
					lines.append("The Prior's posting pays: a veiled relic for Sister Ide.")
			"recruit":
				var h := Abbey.recruit_gift(2, "A veteran sent by the Prior")
				if not h.is_empty():
					lines.append("The Prior's posting pays: %s, a level 2 %s, waits at the gate." % [h.name, Data.HEROES[h.key].name])
			"card":
				var locked := Unlocks.posting_pool(r.heroes)   # early and steady cards only, never a legendary (2026-12-09)
				if not locked.is_empty():
					var cid: String = pick(locked)
					Unlocks._meta().cards_unlocked.append(cid)
					if not r.has("new_cards"):
						r.new_cards = []
					r.new_cards.append(cid)   # shown on the unlock screen, with the posting as how it was earned
					var why: Dictionary = r.get("new_card_why", {})
					why[cid] = "The Prior's posting paid it"
					r.new_card_why = why
		r["gift_lines"] = lines
		return mult
	return 1.0

static func save() -> void:
	if r.is_empty() or guest:
		return
	r.version = SAVE_VERSION
	SaveIO.write_json(run_path(), r)

## A run save that can still be carried forward (one from before the Gate 3 card set cannot, and is not offered).
static func has_save() -> bool:
	if not SaveIO.exists(run_path()):
		return false
	var v := SaveIO.read_json(run_path())
	return not v.is_empty() and not _migrate_run(Data._ints(v)).is_empty()

static func load_run() -> bool:
	var v := SaveIO.read_json(run_path())
	if v.is_empty():
		return false
	v = _migrate_run(Data._ints(v))
	if v.is_empty():
		return false
	r = v
	return true

# ------------------------------------------------------------------ a fight in progress
## The whole fight state is kept in the run save after every round, and again the moment a round is committed
## (with the committed Ordo), so leaving or crashing mid-fight resumes the same round, hand and foes exactly.
static func save_fight(idx: int, state: Dictionary, committed: Array) -> void:
	if r.is_empty():
		return
	r.fight = {"idx": idx, "node": r.get("at", ""), "blob": SaveIO.pack({"s": state, "plan": committed})}
	save()

## The saved fight for the room the company is in, or {} if there is none (or it belongs to another room).
static func saved_fight() -> Dictionary:
	var f: Dictionary = r.get("fight", {})
	if f.is_empty() or String(f.get("node", "")) != String(r.get("at", "")):
		return {}
	var v = SaveIO.unpack(String(f.get("blob", "")))
	if typeof(v) != TYPE_DICTIONARY or typeof(v.get("s")) != TYPE_DICTIONARY or v.s.is_empty():
		return {}
	return {"idx": int(f.idx), "s": v.s, "plan": v.get("plan", [])}

static func clear_fight() -> void:
	r.erase("fight")

