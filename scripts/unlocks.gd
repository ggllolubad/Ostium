class_name Unlocks
## Card unlocks (playtest 2026-11-30): about a third of each calling's cards start locked and are earned by tasks
## (data/card_unlocks.json, written by tools/content/card_unlocks.py). Lifetime counts live in Run.meta.stats, merged
## from each fight's tally (Combat.tally); earned cards in Run.meta.cards_unlocked. The debug unlock-all switch opens
## everything.

static var _tasks: Dictionary = {}

static func tasks() -> Dictionary:
	if _tasks.is_empty():
		var f := FileAccess.open("res://data/card_unlocks.json", FileAccess.READ)
		if f != null:
			var v = JSON.parse_string(f.get_as_text())
			if typeof(v) == TYPE_DICTIONARY:
				_tasks = v
	return _tasks

static func _meta() -> Dictionary:
	if not Run.meta.has("stats"):
		Run.meta.stats = {}
	if not Run.meta.has("cards_unlocked"):
		Run.meta.cards_unlocked = []
	return Run.meta

static func base_id(id: String) -> String:
	return id.trim_suffix("+")

static func is_locked(id: String) -> bool:
	var b := base_id(id)
	if not tasks().has(b) or Run.playtest_all() or Run.meta.is_empty():
		return false
	return not _meta().cards_unlocked.has(b)

static func stat(key: String) -> int:
	return int(_meta().stats.get(key, 0))

## How far a task has come, on the same scale as its need.
static func progress(t: Dictionary) -> int:
	var key: String = t.key
	match String(t.kind):
		"tally":
			return stat(key)
		"feat":
			return stat("feat_" + key)
		"progress":
			var m := _meta()
			if key.begins_with("cleared:"):
				return 1 if m.get("cleared", []).has(key.substr(8)) else 0
			if key.begins_with("vows:"):
				return 1 if stat("best_vows_clear") >= int(key.substr(5)) else 0
			if key == "cleared_n":
				return m.get("cleared", []).size()
			if key == "ostia_peak":
				return max(stat("ostia_peak"), int(m.get("ostia", 0)))
			if key.begins_with("level:") or key.begins_with("pathlevel:"):
				var want := key.get_slice(":", 1)
				var best := stat("best_" + key)   # heroes who have since died still count
				for h in m.get("roster", []):
					if (key.begins_with("level:") and h.get("key", "") == want) or h.get("subclass", "") == want:
						best = max(best, int(h.get("level", 1)))
				return best
	return 0

static func done(t: Dictionary) -> bool:
	return progress(t) >= int(t.need)

## Adds a finished fight's tally to the lifetime counts; "hit_" keys keep the best single hit.
static func merge(tally: Dictionary) -> void:
	var st: Dictionary = _meta().stats
	for k in tally:
		if String(k).begins_with("hit_"):
			st[k] = max(int(st.get(k, 0)), int(tally[k]))
		else:
			st[k] = int(st.get(k, 0)) + int(tally[k])

static func add(key: String, n := 1) -> void:
	var st: Dictionary = _meta().stats
	st[key] = int(st.get(key, 0)) + n

static func feat(key: String) -> void:
	_meta().stats["feat_" + key] = 1

## Keeps the record of best levels and Ostia held, then unlocks every card whose task is now met. Returns the new ones.
static func check() -> Array:
	var m := _meta()
	m.stats.ostia_peak = max(stat("ostia_peak"), int(m.get("ostia", 0)))
	for h in m.get("roster", []) + (Run.r.get("heroes", []) if not Run.r.is_empty() else []):
		var lv := int(h.get("level", 1))
		var k1 := "best_level:" + String(h.get("key", ""))
		m.stats[k1] = max(int(m.stats.get(k1, 0)), lv)
		if String(h.get("subclass", "")) != "":
			var k2 := "best_pathlevel:" + String(h.subclass)
			m.stats[k2] = max(int(m.stats.get(k2, 0)), lv)
	var fresh := []
	for id in tasks():
		if not m.cards_unlocked.has(id) and done(tasks()[id]):
			m.cards_unlocked.append(id)
			fresh.append(id)
	return fresh

## Earned cards first, then locked, by calling then name; the Ledger's list.
static func ledger(cls := "") -> Array:
	var ids := []
	for id in tasks():
		if cls == "" or String(tasks()[id].cls) == cls:
			ids.append(id)
	ids.sort_custom(func(a, b):
		var la := is_locked(a)
		var lb := is_locked(b)
		if la != lb:
			return lb   # earned cards first, so what the order has found is up front (playtest 2026-12-01)
		if String(tasks()[a].cls) != String(tasks()[b].cls):
			return Data.CLASS_ORDER.find(tasks()[a].cls) < Data.CLASS_ORDER.find(tasks()[b].cls)
		return String(Data.CARDS[a].name) < String(Data.CARDS[b].name))
	return ids
