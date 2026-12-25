class_name Trophies
## The slain rulers' things, brought back and laid on the stone table in the church (Cole, 2026-12-24). From 2026-12-24 a save keeps, for each of the
## 45, which company brought it back and on what day:
##   Run.meta.trophies = {"drowned_king": {"by": ["Gunnhild", "Isaut"], "on": "2026-12-24"}, ...}
## A ruler slain before that is known from the Codex (scripts/abbey.gd: a foe's kills), without names or day; its tag reads "in the first days".
## The first time counts: what lies there was brought back once.
##
## In co-op every machine writes the same into the abbey they share, and a guest's own save keeps the deed too, as it does the card unlocks.
##
## Achievements (Steam, should it come): `feats()` says which deeds a save has done: "world_<key>" for the three rulers of a world, "all" for all 45.
## `on_feat` is called with each at the moment it is first done; whoever listens should also go through `feats()` once at the start.

const FIRST_DAYS := "in the first days"
const MONTHS := ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

static var on_feat := Callable()

## The three rulers of a world, in the order they lie in: the first behind, the other two before it.
static func rulers(world: String) -> Array:
	return Data.COMMISSIONS.get(world, []).map(func(c): return String(c.ruler))

static func world_of(ruler: String) -> String:
	for w in Data.COMMISSIONS:
		if rulers(w).has(ruler):
			return w
	return ""

static func total() -> int:
	var n := 0
	for w in Data.COMMISSIONS:
		n += rulers(w).size()
	return n

static func have(ruler: String, m: Dictionary = Run.meta) -> bool:
	if (m.get("trophies", {}) as Dictionary).has(ruler):
		return true
	var f: Array = m.get("codex", {}).get("foes", {}).get(ruler, [0, 0])
	return f.size() > 1 and int(f[1]) > 0

static func count_of(world: String, m: Dictionary = Run.meta) -> int:
	return rulers(world).filter(func(r): return have(r, m)).size()

static func all_of(world: String, m: Dictionary = Run.meta) -> bool:
	return not rulers(world).is_empty() and count_of(world, m) == rulers(world).size()

static func count(m: Dictionary = Run.meta) -> int:
	var n := 0
	for w in Data.COMMISSIONS:
		n += count_of(w, m)
	return n

static func feats(m: Dictionary = Run.meta) -> Array:
	var out := []
	for w in Data.STORY.order:
		if all_of(w, m):
			out.append("world_" + String(w))
	if out.size() == Data.COMMISSIONS.size():
		out.append("all")
	return out

## What a fight's end brings home. Called before the Codex counts its kills (Abbey.record_fight): a ruler that was already slain keeps what is known of it.
static func record(slain: Array) -> void:
	var fell: Array = slain.filter(func(k): return world_of(String(k)) != "")
	if fell.is_empty() or Run.meta.is_empty():
		return
	var by: Array = Run.r.get("heroes", []).map(func(h): return String(h.get("name", ""))).filter(func(n): return n != "")
	var day := Time.get_date_string_from_system()
	var guest: bool = Run.guest and not Unlocks.own.is_empty()
	var mine: Dictionary = Unlocks.own if guest else Run.meta      # the save on this machine
	var before := feats(mine)
	for m in ([Run.meta, Unlocks.own] if guest else [Run.meta]):
		for k in fell:
			if not have(String(k), m):
				if not m.has("trophies"):
					m.trophies = {}
				m.trophies[String(k)] = {"by": by.duplicate(), "on": day}
	if guest:
		Unlocks.own.version = Run.SAVE_VERSION
		SaveIO.write_json(Run.meta_path(), Unlocks.own)      # at once: the host may leave before the way home
	if on_feat.is_valid():
		for f in feats(mine):
			if not before.has(f):
				on_feat.call(f)

## What stands on its tag: {by: "Gunnhild, Isaut, Bede", on: "on the 14th of December"}; by is "" where nobody wrote it down.
static func tag(ruler: String, m: Dictionary = Run.meta) -> Dictionary:
	var t: Dictionary = (m.get("trophies", {}) as Dictionary).get(ruler, {})
	var by := ", ".join(PackedStringArray(t.get("by", [])))
	return {"by": by, "on": day_text(String(t.get("on", "")))}

static func day_text(iso: String, today := "") -> String:
	var p := iso.split("-")
	if p.size() != 3 or int(p[1]) < 1 or int(p[1]) > 12 or int(p[2]) < 1:
		return FIRST_DAYS
	var d := int(p[2])
	var tail := "th"
	if d < 11 or d > 13:
		tail = {1: "st", 2: "nd", 3: "rd"}.get(d % 10, "th")
	var year := (today if today != "" else Time.get_date_string_from_system()).split("-")[0]
	return "on the %d%s of %s%s" % [d, tail, MONTHS[int(p[1]) - 1], "" if p[0] == year else " " + p[0]]
