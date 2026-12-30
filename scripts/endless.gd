class_name Endless
extends RefCounted
## The endless descent (Cole, 2026-12-27 and 2026-12-30): world after world in a shuffled order until the company falls
## or chooses to go home. Every ruler slain is a save point, a waystone to the player and `mark` in the code: what the company holds is banked there, it may
## climb home with all of it, or swear one more vow (one of three, each with its own reward) and go on.
##
## It stands apart from the story: no Tooth, no door opened, no world cleared. It does count for everything a won
## descent counts for in the Ledger (wins with a calling, rulers slain), and each ruler's hoard is still sent home.
##
## A later fall costs what was found since the last mark, and the fallen come home Shattered as in any lost descent.
## All the Ostia is paid either way, raised for every room behind the company and more for every world.
##
## State lives in Run.r.endless, so it is saved with the run: {world: number of the world walked now (from 1), cleared,
## rooms: rooms cleared in the worlds behind, ostia: what those worlds earned before the raise, road: the worlds still to
## come, layers: this world's length, base: the Threat it began at, bank, at_mark, offer, result}.

const SHAPE := "endless"
## The first world is as long as a Hunt, so the company meets its first ruler with a Hunt's worth of cards; the worlds
## after it are shorter, since the deck comes along.
const FIRST_LAYERS := 13
const NEXT_LAYERS := 8
## A strange world at level 1 is harder than the Drowned Kingdom, which the story keeps gentle as its first door, and each
## ruler after the first meets a deck that has snowballed. So foes in the first world have this share of their HP and
## damage, and each world after it is STEP Threat higher. Bot clears of the worlds entered, vows mixed (2026-12-30, level 1,
## 70 runs): 47, 42, 50 and 28% for worlds 1 to 4 at two steps; at one step (59 runs) 47, 64, 77 and 64%, easier as it went. (The simulators override both: rules endless_ease, endless_step.)
const EASE := 0.88
const STEP := 2
const ROOM_OSTIA := 0.01     # each room cleared, in any world, raises the whole run's Ostia by this
const WORLD_OSTIA := 0.20    # and each world by this
const WORLD_WORTH := 110     # a world cleared, before the raise (a won Hunt's 60 for the win and 50 for the ruler)
const REST_HP := 0.5         # at the mark every hero gets back this share of the HP they lack
const REST_STRESS := 25      # and sheds this much stress
const RELIC_ROOM := 1        # more relics may be held for each world cleared
const RELIC_MAX := 14
## The supplies waiting at each mark.
const SUPPLIES := {"food": 4, "light": 3, "medicine": 1, "tools": 1}
const PURSE := 120
const LARDER := {"food": 5, "light": 3, "medicine": 1, "tools": 1}

## How heavy each vow is to carry through an endless descent. The mark offers one of each weight, and the reward beside it
## is drawn from the same row.
const WEIGHT := {
	"a_food": 1, "a_light": 1, "a_gold": 1, "a_prices": 1,
	"a_stress": 2, "a_elite": 2, "a_doom": 2, "a_choice": 2, "a_heal": 2, "a_curse": 2,
	"a_hp": 3, "a_might": 3, "a_boss": 3, "a_injury": 3, "a_scaling": 3}
## These may be sworn again and again once the others run out: each time adds as much as the first.
const REPEATS := ["a_hp", "a_might", "a_boss"]
## Vows that act once as an ordinary descent begins act at the start of every world here, and say so.
const TEXT := {
	"a_food": "3 less Food at every waystone.",
	"a_light": "2 less Light at every waystone.",
	"a_stress": "Every hero gains 25 stress on entering each world.",
	"a_curse": "A Dread joins every deck on entering each world."}
const REWARDS := {1: ["purse", "larder", "whet"], 2: ["relic", "gear", "hone"], 3: ["relics", "legend", "mend"]}

## The Threat a company of this average level meets first: the door whose reference company (balance/descent.gd REF) stands
## at that level. It reads the company and not the story, so a player who only walks the endless road is met as fairly
## as one who has cleared ten doors.
const LEVEL_THREAT := [0, 0, 1, 2, 3, 5, 6, 8, 9, 11, 13]

# ------------------------------------------------------------------ asking
static func on() -> bool:
	return not Run.r.is_empty() and Run.r.has("endless")

static func d() -> Dictionary:
	return Run.r.get("endless", {})

## Open once the abbey has sent one company down, won or lost: the story's first door teaches the game, and nobody has to
## win it to come here. Not in the browser demo (one world), nor for a guest.
static func open() -> bool:
	if Demo.active() or Run.guest:
		return false
	return Run.playtest_all() or int(Run.meta.get("runs", 0)) >= 1

static func at_mark() -> bool:
	return on() and bool(d().get("at_mark", false))

static func best() -> Dictionary:
	return Run.meta.get("endless", {"worlds": 0, "rooms": 0, "runs": 0})

static func base_threat(party: Array) -> int:
	if party.is_empty():
		return 0
	var sum := 0
	for h in party:
		sum += clampi(int(h.get("level", 1)), 1, 10)
	return LEVEL_THREAT[clampi(int(round(float(sum) / party.size())), 1, 10)]

static func vow(id: String) -> Dictionary:
	for a in Run.C.ascension:
		if String(a.id) == id:
			return a
	return {}

static func vow_text(id: String) -> String:
	return String(TEXT.get(id, vow(id).get("text", "")))

## The vows sworn so far, each once with how many times: [[id, n], ...].
static func sworn() -> Array:
	var out := []
	for id in Run.r.get("asc", []):
		var seen := false
		for o in out:
			if o[0] == id:
				o[1] += 1
				seen = true
		if not seen:
			out.append([id, 1])
	return out

## Foe HP and damage in the world walked now, as a share of what its Threat gives.
static func ease() -> float:
	return float(Combat.RULES.get("endless_ease", EASE)) if on() and int(d().world) == 1 else 1.0

# ------------------------------------------------------------------ the road
## Every world once, in an order of its own for each run.
static func shuffled(seed: int, not_first := "") -> Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = hash("road:%d" % seed)
	var pool: Array = Data.STORY.order.duplicate()
	var out := []
	while not pool.is_empty():
		out.append(pool.pop_at(rng.randi() % pool.size()))
	if out.size() > 1 and String(out[0]) == not_first:
		out.append(out.pop_front())   # never the same world twice running
	return out

## Called by Run.new_run_roster as an endless descent begins, before its first map is drawn.
static func begin(party: Array, road: Array) -> void:
	var b := base_threat(party)
	Run.r.endless = {"world": 1, "cleared": 0, "rooms": 0, "ostia": 0, "road": road, "layers": FIRST_LAYERS, "base": b,
		"bank": {}, "at_mark": false, "offer": []}
	Run.r.threat = b
	Run.r.commission = _ruler()

static func _ruler() -> String:
	var rs: Array = Data.WORLDS[String(Run.r.world)].bosses
	return String(rs[Run.rint(rs.size())])

# ------------------------------------------------------------------ what it has earned
## The rooms cleared in the world walked now: every room entered, less the one the company fell in or ran from.
static func rooms_here() -> int:
	var n := int(Run.r.get("nodes_moved", 0))
	if String(Run.r.get("outcome", "")) == "defeat" or bool(Run.r.get("rout", false)):
		n -= 1
	return maxi(0, n)

## What the world walked now has earned, before the raise.
static func earned_here(cleared: bool) -> int:
	var r := Run.r
	return 4 * rooms_here() + 20 * int(r.elites_won) + 3 * int(r.get("kills_foe", 0)) + 12 * int(r.get("kills_elite", 0)) \
		+ 10 * int(r.get("bounties", 0)) + (WORLD_WORTH if cleared else 0)

static func raise(rooms: int, worlds: int) -> float:
	return 1.0 + ROOM_OSTIA * rooms + WORLD_OSTIA * worlds

## What going home from the mark would pay now, vows included (the gold Fenn melts comes on top).
static func worth_now() -> int:
	var e := d()
	return int(round(int(e.ostia) * raise(int(e.rooms), int(e.cleared)) * Run.vow_mult("ostia")))

# ------------------------------------------------------------------ the mark
## A ruler has fallen and its spoils are taken: the world is counted, the company rests, everything it holds is banked and
## three vows are drawn. Safe to call again (a reload at the mark finds it done).
static func reach_mark() -> void:
	if not on() or at_mark():
		return
	var r := Run.r
	var e := d()
	e.at_mark = true
	e.ostia = int(e.ostia) + earned_here(true)
	e.rooms = int(e.rooms) + rooms_here()
	e.cleared = int(e.cleared) + 1
	Run._credit_win(false)
	e.ostia = int(e.ostia) + Run._ruler_hoard()
	r.erase("hoard_relic")
	for h in Run.living():
		var mx := Run.max_hp(h)
		h.hp = mini(mx, int(h.hp) + int(ceil(maxi(0, mx - int(h.hp)) * REST_HP)))
		h.stress = maxi(0, int(h.stress) - REST_STRESS)
	if e.road.is_empty():
		e.road = shuffled(int(r.seed) + int(e.world), String(r.world))   # all fifteen walked: they come round again
	_bank()
	_draw_offer()
	_record()   # a world cleared is on the record at once, whatever comes after
	Run._note_unlocks()
	Run.meta_save()
	Run.save()

static func _bank() -> void:
	var r := Run.r
	d().bank = {"stash": r.get("stash", []).duplicate(true), "runes": r.get("runes", []).duplicate(), "relics": r.get("relics", []).duplicate(),
		"gold": int(r.get("gold", 0))}
	for h in r.heroes:
		h.gear_start = h.gear.duplicate(true)   # what a fall or a turning back returns each hero to

static func _draw_offer() -> void:
	var held: Array = Run.r.get("asc", [])
	var out := []
	var taken := []
	for w in [1, 2, 3]:
		# one of this weight not sworn yet; when a row is empty, one from the nearest row, then one that repeats
		var cand: Array = []
		for ww in [w, w + 1, w - 1, w + 2, w - 2]:
			if cand.is_empty():
				cand = WEIGHT.keys().filter(func(k): return int(WEIGHT[k]) == ww and not held.has(k) and not taken.has(k))
		if cand.is_empty():
			cand = REPEATS.filter(func(k): return not taken.has(k))
		var id := String(Run.pick(cand))
		taken.append(id)
		out.append({"vow": id, "again": held.count(id), "reward": _draw_reward(int(WEIGHT[id]), out)})
	d().offer = out

static func _draw_reward(w: int, others: Array) -> Dictionary:
	var kinds: Array = REWARDS[w].duplicate()
	var used: Array = others.map(func(o): return String(o.reward.kind))
	var room: int = Run.relic_cap() - Run.r.relics.size()
	if w == 3 and Run.r.heroes.any(func(h): return h.get("dead", false)):
		kinds = ["raise"]   # somebody lies fallen: the heaviest vow brings them back
	if w == 3 and Run.living().all(func(h): return Run.legendary_choices(h).is_empty()):
		kinds.erase("legend")
	kinds = kinds.filter(func(k): return not used.has(k) and not (k == "relic" and room < 1) and not (k == "relics" and room < 2))
	if kinds.is_empty():
		kinds = ["purse"]
	var out := {"kind": String(Run.pick(kinds))}
	if out.kind in ["relic", "relics"]:
		# the very relic is shown, so the bargain can be weighed; never one already on the table
		var on_table := []
		for o in others:
			on_table += o.reward.get("relics", [])
		var got := []
		for i in (1 if out.kind == "relic" else 2):
			for t in 12:
				var id := Run.relic_drop()
				if id != "" and not got.has(id) and not on_table.has(id):
					got.append(id)
					break
		out.relics = got
		if got.is_empty():
			out = {"kind": "purse"}
	elif out.kind == "raise":
		for h in Run.r.heroes:
			if h.get("dead", false):
				out.hero = Run.r.heroes.find(h)
				break
	return out

## What a reward gives, in one line for the mark.
static func reward_name(rw: Dictionary) -> String:
	match String(rw.kind):
		"purse": return "A full purse"
		"larder": return "A full larder"
		"whet": return "The whetstone"
		"relic": return String(Run.C.relics[rw.relics[0]].name)
		"gear": return "Arms from the dead"
		"hone": return "Struck and honed"
		"relics": return "Two relics"
		"legend": return "A legend each"
		"mend": return "Made whole"
		"raise": return "%s walks again" % String(Run.r.heroes[int(rw.hero)].name).get_slice(" ", 0)
	return ""

static func reward_text(rw: Dictionary) -> String:
	match String(rw.kind):
		"purse": return "%d gold." % PURSE
		"larder": return "%d Food, %d Light, %d Medicine and %d Tools." % [LARDER.food, LARDER.light, LARDER.medicine, LARDER.tools]
		"whet": return "Every hero upgrades a card."
		"relic": return String(Run.C.relics[rw.relics[0]].text)
		"gear": return "Rare gear for every hero."
		"hone": return "Every hero removes a card, then upgrades one."
		"relics": return "  ".join(rw.relics.map(func(id): return "%s: %s" % [Run.C.relics[id].name, Run.C.relics[id].text]))
		"legend": return "Every hero chooses a legendary card."
		"mend": return "Every hero is healed in full, sheds all stress, and has every injury treated and every Dread lifted."
		"raise": return "%s returns to the company at half HP." % String(Run.r.heroes[int(rw.hero)].name)
	return ""

# ------------------------------------------------------------------ going on
## Swears vow `i` of the three, takes its reward and walks into the next world. "" when it worked.
static func go_on(i: int) -> String:
	if not at_mark():
		return "The company is not at a waystone."
	var e := d()
	if i < 0 or i >= e.offer.size():
		return "No such vow."
	var o: Dictionary = e.offer[i]
	var r := Run.r
	r.asc.append(String(o.vow))
	r.world = String(e.road.pop_front())
	e.world = int(e.world) + 1
	e.layers = NEXT_LAYERS
	e.at_mark = false
	e.offer = []
	r.threat = int(e.base) + int(Combat.RULES.get("endless_step", STEP)) * int(e.cleared)
	r.seed = int(r.seed) * 31 + 7919
	Run._fresh_road()
	r.commission = _ruler()
	Run.meta.last_world = r.world
	# the supplies at the mark, less what the vows take; then what the vows lay on the company at each world's door
	for k in SUPPLIES:
		var n: int = int(SUPPLIES[k]) - (3 if k == "food" and Run.has_asc("a_food") else 0) - (2 if k == "light" and Run.has_asc("a_light") else 0)
		r.supplies[k] = maxi(0, int(r.supplies.get(k, 0)) + n)
	_pay(o.reward)
	for h in Run.living():
		if Run.has_asc("a_stress"):
			h.stress = mini(200, int(h.stress) + 25)
		if Run.has_asc("a_curse"):
			h.deck.append("dread")
	Run._gen_map()
	Run.say("The company swears %s and goes on, into %s." % [String(vow(String(o.vow)).name), Run.world_name()])
	Run.meta_save()
	Run.save()
	return ""

## A reward taken. What needs a choice is queued and asked before the new map opens. A reward belongs to the world being
## entered, so a fall there loses the relics and gear in it, as it loses anything found since the mark.
static func _pay(rw: Dictionary) -> void:
	var r := Run.r
	var ask := func(kind: String) -> void:
		for h in Run.living():
			r.pending.append({"kind": kind, "hero": r.heroes.find(h)})
	match String(rw.kind):
		"purse":
			r.gold = int(r.gold) + PURSE
		"larder":
			for k in LARDER:
				r.supplies[k] = int(r.supplies.get(k, 0)) + int(LARDER[k])
		"whet":
			ask.call("upgrade")
		"hone":
			for h in Run.living():
				r.pending.append({"kind": "remove", "hero": r.heroes.find(h)})
				r.pending.append({"kind": "upgrade", "hero": r.heroes.find(h)})
		"relic", "relics":
			for id in rw.relics:
				if not r.relics.has(id):
					r.relics.append(id)
		"gear":
			for h in Run.living():
				r.pending.append({"kind": "gear", "tier": "boss"})
		"legend":
			for h in Run.living():
				if not Run.legendary_choices(h).is_empty():
					r.pending.append({"kind": "legendary", "hero": r.heroes.find(h)})
		"mend":
			for h in Run.living():
				h.injuries = []
				h.stress = 0
				while Run.dread_count(h.deck) > 0:
					if Run.lift_dread(h.deck) == "":
						break
				h.hp = Run.max_hp(h)
		"raise":
			var h: Dictionary = r.heroes[int(rw.hero)]
			h.dead = false
			h.stress = mini(100, int(h.stress))
			h.hp = maxi(1, int(Run.max_hp(h) / 2.0))

# ------------------------------------------------------------------ the end of it
## Closes an endless descent as the company comes home, and returns the Ostia it pays. Outcome "victory" means it went home
## from a mark; anything else loses what was found since the last one.
static func close() -> int:
	var r := Run.r
	var e := d()
	var home := String(r.outcome) == "victory"
	var turned := String(r.outcome) == "abandoned"
	var here := 0
	if not home:
		here = earned_here(false)
		if turned:
			here = int(round(here * float(Abbey.A.get("abandon", {}).get("ostia_mult", 0.5))))
		e.rooms = int(e.rooms) + rooms_here()
		if not turned:
			lose_since_mark()
	var worlds := int(e.cleared)
	var base := int(e.ostia) + here
	var up := raise(int(e.rooms), worlds)
	var vows := 1.0 if turned else Run.vow_mult("ostia")   # no vow is honoured on a descent given up
	var total := int(round(base * up * vows))
	e.result = {"base": base, "rooms": int(e.rooms), "worlds": worlds, "raise": up, "vows": vows, "total": total, "home": home, "record": _record()}
	var m: Dictionary = Run.meta.endless
	m.runs = int(m.get("runs", 0)) + 1
	return total

## Keeps the furthest the abbey has gone: worlds first, then rooms. True when this run is the furthest.
static func _record() -> bool:
	var e := d()
	var m: Dictionary = best().duplicate()
	var w := int(e.cleared)
	var n := int(e.rooms)
	var far := w > int(m.worlds) or (w == int(m.worlds) and n > int(m.rooms))
	if far:
		m.worlds = w
		m.rooms = n
		e.new_best = true
	Run.meta["endless"] = m
	return bool(e.get("new_best", false))

## Everything found since the last mark stays below; what was banked there comes home.
static func lose_since_mark() -> void:
	Run._lose_finds()
	_give_bank()

static func _give_bank() -> void:
	var r := Run.r
	var b: Dictionary = d().get("bank", {})
	r.stash = b.get("stash", []).duplicate(true) + r.get("stash", [])
	r.runes = b.get("runes", []).duplicate() + r.get("runes", [])
	for id in b.get("relics", []):
		if not r.relics.has(id):
			r.relics.append(id)
	r.gold = mini(int(r.get("gold", 0)), int(b.get("gold", 0)))

## Turning back mid-world (Run.abandon has already left the finds and put back the gear of the last mark).
static func turned_back() -> void:
	_give_bank()

## Of the finds Run.finds() lists, only those made since the last mark: the rest is banked and comes home anyway.
static func since_mark(found: Array) -> Array:
	var b: Dictionary = d().get("bank", {})
	var gear: Array = b.get("stash", []).map(func(it): return Run._gear_key(it))
	var runes: Array = b.get("runes", []).duplicate()
	var out := []
	for f in found:
		match String(f.kind):
			"gear":
				var k := Run._gear_key(f.item)
				if gear.has(k):
					gear.erase(k)
					continue
			"rune":
				if runes.has(f.id):
					runes.erase(f.id)
					continue
			"relic":
				if b.get("relics", []).has(f.id):
					continue
		out.append(f)
	return out
