class_name CardBook
extends RefCounted
## The card album's record (Cole, 2026-12-17): every card of the game in Brother Lucan's horn-pocket album, its
## sections and order, whether each card is set down (carried home at least once), still to be found, or still to be
## earned, and a lifetime record per card kept in Run.meta.codex.book:
##   d drawn, p played, t taken into a deck (a reward, a legendary, a purchase), c descents it came home from,
##   w descents won with it in a deck, dm damage its own hits dealt, hit its heaviest single blow, k foes it finished,
##   bl Block it raised, first the descent number on which it was first set down.
## The counts are merged at the end of each fight (record_fight, from Abbey.record_fight) and of each descent
## (descent_home, from Abbey.return_home). Simulations keep no record (their fights carry "sim").
## Damage and Block are the card's own: Combat sets s.cur_card while a played card resolves and credits what its
## hits do there; a Burn or Bleed it laid that ticks later is not counted. Upgraded copies count for their card.

const BOOK := "book"
const GROUP_ORDER := ["S", "K", "F", "C", "U", "R", "X", "L", "T", "W", "N", "A", "Curse"]
const GROUP_NAME := {"S": "Starting deck", "K": "Kit", "F": "Flasks", "C": "Common", "U": "Uncommon", "R": "Rare",
	"L": "Legendary", "T": "Tokens", "W": "World cards", "N": "Neutral", "A": "Afflictions", "Curse": "Curses"}
## sections that are not a calling: [key, title, emblem]
const EXTRA := [["worlds", "Cards of the Worlds", "emblem_worlds"], ["neutral", "Common Stock", "emblem_neutral"], ["grim", "Afflictions and Curses", "emblem_grim"]]

static func _book() -> Dictionary:
	if Run.meta.is_empty():
		return {}
	if not Run.meta.has("codex"):
		Run.meta.codex = {"foes": {}, "cards": [], "studied": []}
	if not Run.meta.codex.has(BOOK):
		Run.meta.codex[BOOK] = {}
	return Run.meta.codex[BOOK]

static func base_id(cid: String) -> String:
	return cid.trim_suffix("+")

## A card's lifetime row (empty when it has none yet). Read-only: a copy.
static func row(cid: String) -> Dictionary:
	return _book().get(base_id(cid), {}).duplicate()

static func _add(cid: String, k: String, n: int) -> void:
	if n == 0 or Run.meta.is_empty():
		return
	var b := _book()
	var id := base_id(cid)
	if not Data.CARDS.has(id):
		return
	var r: Dictionary = b.get(id, {})
	r[k] = int(r.get(k, 0)) + n
	b[id] = r

static func _max(cid: String, k: String, n: int) -> void:
	if Run.meta.is_empty():
		return
	var b := _book()
	var id := base_id(cid)
	if not Data.CARDS.has(id):
		return
	var r: Dictionary = b.get(id, {})
	r[k] = max(int(r.get(k, 0)), n)
	b[id] = r

# ------------------------------------------------------------------ recording
## A card was taken into a hero's deck: a card reward, a legendary, or a purchase.
static func taken(cid: String) -> void:
	if cid != "" and not cid.begins_with("!"):
		_add(cid, "t", 1)

## A fight is over (won or lost): its per-card counts (Combat.card_stat: drawn, played, ...) and what the cards dealt.
static func record_fight(s: Dictionary) -> void:
	if s.get("sim", false) or Run.meta.is_empty():
		return
	for k in s.get("cstats", {}):
		var parts := String(k).split(":", true, 1)
		if parts.size() < 2:
			continue
		var r: Array = s.cstats[k]
		_add(parts[1], "d", int(r[0]))
		_add(parts[1], "p", int(r[1]) + (int(r[4]) if r.size() > 4 else 0))   # played by hand or by Sly
	for cid in s.get("cdeal", {}):
		var v: Array = s.cdeal[cid]   # [damage, best blow, foes finished, block]
		_add(cid, "dm", int(v[0]))
		_max(cid, "hit", int(v[1]))
		_add(cid, "k", int(v[2]))
		_add(cid, "bl", int(v[3]))

## The company is home: every card in a deck that came back is set down; those of a won descent count a win.
static func descent_home(r: Dictionary) -> void:
	if Run.meta.is_empty():
		return
	var won := String(r.get("outcome", "")) == "victory"
	var n := int(Run.meta.get("runs", 0))
	var seen := {}
	for h in r.get("heroes", []):
		for c in h.get("deck", []):
			var id := base_id(String(c))
			if seen.has(id):
				continue
			seen[id] = true
			_add(id, "c", 1)
			if won:
				_add(id, "w", 1)
			var b := _book()
			if b.has(id) and not b[id].has("first"):
				b[id]["first"] = max(1, n)

## Combat's hook while a played card resolves (s.cur_card is its id): a blow from a hero to a foe.
static func dealt(s: Dictionary, d: int, killed: bool) -> void:
	var cid: String = s.get("cur_card", "")
	if cid == "" or s.get("sim", false):
		return
	if not s.has("cdeal"):
		s.cdeal = {}
	var v: Array = s.cdeal.get(cid, [0, 0, 0, 0])
	v[0] = int(v[0]) + d
	v[1] = max(int(v[1]), d)
	if killed:
		v[2] = int(v[2]) + 1
	s.cdeal[cid] = v

## Combat's hook: Block a hero gained while a played card resolved.
static func blocked(s: Dictionary, n: int) -> void:
	var cid: String = s.get("cur_card", "")
	if cid == "" or n <= 0 or s.get("sim", false):
		return
	if not s.has("cdeal"):
		s.cdeal = {}
	var v: Array = s.cdeal.get(cid, [0, 0, 0, 0])
	v[3] = int(v[3]) + n
	s.cdeal[cid] = v

# ------------------------------------------------------------------ the album's contents
## Section keys in the order of the tabs: the callings first (any calling added later follows them), then the rest.
static func sections() -> Array:
	var o: Array = Data.CLASS_ORDER.duplicate()
	for k in Data.HEROES:
		if not o.has(k):
			o.append(k)
	for e in EXTRA:
		o.append(e[0])
	return o

static func is_calling(sec: String) -> bool:
	return Data.HEROES.has(sec)

## A calling the player has not yet found (the Vessel before its ending) keeps its leaves sewn shut.
static func sealed(sec: String) -> bool:
	return sec == "vessel" and not Run.meta.get("unlocked", []).has("vessel")

static func title(sec: String) -> String:
	if is_calling(sec):
		return String(Data.HEROES[sec].name)
	for e in EXTRA:
		if e[0] == sec:
			return e[1]
	return sec

## Which section a card belongs to ("" for none).
static func section_of(cid: String) -> String:
	var c: Dictionary = Data.CARDS.get(cid, {})
	if c.is_empty() or cid.ends_with("+"):
		return ""
	var cls := String(c.get("cls", ""))
	var rar := String(c.get("rarity", ""))
	if Data.HEROES.has(cls):
		return cls
	if rar == "W" or cls.begins_with("world_"):
		return "worlds"
	if rar in ["A", "Curse", "T"]:
		return "grim"
	return "neutral"

## The group a card is filed under inside its section, and that group's name.
static func group_of(cid: String) -> String:
	var c: Dictionary = Data.CARDS[cid]
	var rar := String(c.get("rarity", "C"))
	return rar if GROUP_ORDER.has(rar) else "C"

static func group_name(cid: String) -> String:
	var g := group_of(cid)
	var c: Dictionary = Data.CARDS[cid]
	if g == "X" or (g == "L" and String(c.get("sub", "")) != ""):
		var sub := String(c.get("sub", ""))
		var subs: Dictionary = Data.HEROES.get(String(c.get("cls", "")), {}).get("subclasses", {})
		var pname := String(subs.get(sub, sub.capitalize()))
		return ("Legendary · " + pname) if g == "L" else pname
	if g == "W":
		var w := String(c.get("world", String(c.get("cls", "")).trim_prefix("world_")))
		return String(Data.WORLDS.get(w, {}).get("name", "World cards"))
	return GROUP_NAME.get(g, g)

static var _cache := {}

## Every card of a section, in album order: by group (starting deck to legendary), path cards by path, world cards by
## the road's order, then by cost and name.
static func cards(sec: String) -> Array:
	if _cache.has(sec):
		return _cache[sec]
	var o: Array = []
	for id in Data.CARDS:
		if section_of(id) == sec:
			o.append(id)
	var road: Array = Data.STORY.get("order", [])
	o.sort_custom(func(a, b):
		var ca: Dictionary = Data.CARDS[a]
		var cb: Dictionary = Data.CARDS[b]
		var ga := GROUP_ORDER.find(group_of(a))
		var gb := GROUP_ORDER.find(group_of(b))
		if ga != gb:
			return ga < gb
		var sa := String(ca.get("sub", ""))
		var sb := String(cb.get("sub", ""))
		if sa != sb:
			return sa < sb
		var wa := road.find(String(ca.get("world", String(ca.get("cls", "")).trim_prefix("world_"))))
		var wb := road.find(String(cb.get("world", String(cb.get("cls", "")).trim_prefix("world_"))))
		if wa != wb:
			return wa < wb
		if int(ca.get("cost", 0)) != int(cb.get("cost", 0)):
			return int(ca.get("cost", 0)) < int(cb.get("cost", 0))
		return String(ca.name) < String(cb.name))
	_cache[sec] = o
	return o

## "locked": still to be earned (Lucan's Ledger); "missing": open, but never carried home; "set": in the album.
static func state(cid: String) -> String:
	if Unlocks.is_locked(cid):
		return "locked"
	return "set" if collected(cid) else "missing"

static func collected(cid: String) -> bool:
	if Run.meta.is_empty():
		return false
	var cards: Array = Run.meta.get("codex", {}).get("cards", [])
	if cards.has(cid) or cards.has(cid + "+"):
		return true
	if int(_book().get(cid, {}).get("c", 0)) > 0:
		return true
	for h in Run.meta.get("roster", []):   # a hero's own deck, even before its first descent
		var d: Array = h.get("deck", [])
		if d.has(cid) or d.has(cid + "+"):
			return true
	return false

## [set, total] for a section.
static func tally(sec: String) -> Array:
	var all := cards(sec)
	var n := 0
	for id in all:
		if state(id) == "set":
			n += 1
	return [n, all.size()]
