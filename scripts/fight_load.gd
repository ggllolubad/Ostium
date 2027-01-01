class_name FightLoad
extends RefCounted
## Loading a fight's pictures off the main thread (2026-12-10). A fight needs its room's three paintings and every
## figure's layers (20 to 40 pictures a figure, each with a shading map). Loaded one by one as the fight was built,
## they froze the screen for one to two seconds. Now the list is known before the fight is built: the pictures are
## asked for on loader threads, the screen keeps drawing, and the fight is built once they are in, at which point
## every load() it makes is answered from memory.
##   FightLoad.want(paths)       ask for these (again is harmless)
##   FightLoad.ready(paths)      are they all in? (call each frame while waiting: it also collects what has arrived)
##   FightLoad.keep(paths)       what a fight holds on to; everything else asked for earlier is let go
## Nothing here changes what a fight loads or how it looks; a path that fails to load in the background is simply
## loaded by the fight itself, as before.

## Off without a window (the headless tests): a fight is then built at once, as it always was.
static var background := DisplayServer.get_name() != "headless"
static var _held := {}      # path -> the loaded resource, kept so it stays in memory until the fight has it
static var _asked := {}     # path -> true while a background load is under way

## Every picture the fight will load: the room's paintings, and each figure's layers and shading maps.
## `units` are rig keys as the fight will show them (a hero's "calling__path" key where it has one).
static func paths(room: String, units: Array, cards: Array = []) -> Array:
	var out := []
	var had := {}
	for cid in cards:   # the art of every card in the heroes' decks (UiCard._art keeps what it loads)
		var c: Dictionary = Data.CARDS.get(String(cid), {})
		var art := String(c.get("art", ""))
		if art == "" or had.has(art):
			continue
		had[art] = true
		var cp := "res://assets/art/cards/%s.jpg" % art
		if ResourceLoader.exists(cp):
			out.append(cp)
		if String(c.get("cat", "")) == "attuned":
			for el in Data.ELEMENTS:
				var ep := "res://assets/art/cards/%s_%s.jpg" % [art, String(el)]
				if ResourceLoader.exists(ep):
					out.append(ep)
	var ext := "webp" if ResourceLoader.exists("res://assets/art/rooms/%s_far.webp" % room) else "png"
	for part in ["far", "mid", "fore", "low", "move", "hang", "sea", "seaz", "sky", "skyk", "skym", "skyr", "wheel", "cloth"]:
		var p := "res://assets/art/rooms/%s_%s.%s" % [room, part, ext]
		if ResourceLoader.exists(p):
			out.append(p)
	var seen := {}
	for key in units:
		var k := String(key)
		if seen.has(k):
			continue
		seen[k] = true
		if BoneRig.has_rig(k):
			var rig: Dictionary = Data._load_json(BoneRig.path_for(k))
			var relit := bool(rig.get("relit", false))
			for l in rig.get("layers", []):
				var p := "res://assets/art/rigs_li/%s/%s.webp" % [k, String(l.name)]
				if ResourceLoader.exists(p):
					out.append(p)
				var sp := "res://assets/art/rigs_li/%s/%s_s.webp" % [k, String(l.name)]
				if relit and ResourceLoader.exists(sp):
					out.append(sp)
		else:
			var rp := "res://data/rigs/%s.json" % k
			if FileAccess.file_exists(rp):
				var full := "res://assets/art/rigs/%s/full.png" % k
				if ResourceLoader.exists(full):
					out.append(full)
				for l in (Data._load_json(rp) as Dictionary).get("layers", []):
					var p := "res://assets/art/rigs/%s/%s.png" % [k, String(l.name)]
					if not l.get("empty", false) and ResourceLoader.exists(p):
						out.append(p)
	return out

## The pictures of the fight about to be built from a run's setup (Run.combat_setup) and its line of foes.
static func for_fight(room: String, foes: Array, hero_rows: Array) -> Array:
	var units := []
	var cards := []
	var held := []
	for h in hero_rows:
		units.append(unit_key(String(h.key), String(h.get("sub", ""))))
		held += HeldWeapon.pictures(int(h.get("index", -1)), units[-1])
		cards += h.get("deck", [])
		cards += Data.HEROES.get(String(h.key), {}).get("kit", [])
	var count := {}
	for k in foes:
		units.append(String(k))
		count[k] = int(count.get(k, 0)) + 1
		if int(count[k]) == 2 and BoneRig.has_rig(String(k) + "__alt"):
			units.append(String(k) + "__alt")   # every other one of a foe that comes in twos has its own arrangement
	return paths(room, units, cards) + held

## The rig key a unit's figure uses (as UiUnit picks it): a hero's path variant where it has one.
static func unit_key(key: String, sub := "") -> String:
	if sub != "" and BoneRig.has_rig("%s__%s" % [key, sub]):
		return "%s__%s" % [key, sub]
	return key

static func want(list: Array) -> void:
	for p in list:
		if _held.has(p) or _asked.has(p):
			continue
		if ResourceLoader.has_cached(p):
			_held[p] = load(p)   # already in memory: hold it there
			continue
		if ResourceLoader.load_threaded_request(p, "", true) == OK:
			_asked[p] = true

## Collects what the loader threads have finished; true when none of `list` is still loading.
static func ready(list: Array) -> bool:
	var all := true
	for p in list:
		if not _asked.has(p):
			continue
		match ResourceLoader.load_threaded_get_status(p):
			ResourceLoader.THREAD_LOAD_IN_PROGRESS:
				all = false
			ResourceLoader.THREAD_LOAD_LOADED:
				_held[p] = ResourceLoader.load_threaded_get(p)
				_asked.erase(p)
			_:
				_asked.erase(p)   # failed or unknown: the fight loads it itself
	return all

## How many of `list` are in, for a progress mark.
static func done_count(list: Array) -> int:
	var n := 0
	for p in list:
		if _held.has(p):
			n += 1
	return n

## The fight is built and holds its own pictures: let go of everything that was held for it, except `still` (what the
## map is warming for the next rooms).
static func keep(still: Array = []) -> void:
	var want_set := {}
	for p in still:
		want_set[p] = true
	for p in _held.keys():
		if not want_set.has(p):
			_held.erase(p)

static func held() -> int:
	return _held.size()

static func asked() -> int:
	return _asked.size()
