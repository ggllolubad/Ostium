class_name Unlocks
## Card unlocks. The locked pool (Cole, 2026-12-09): about two thirds of the cards a calling can be offered start locked,
## each earned by a task in data/card_unlocks.json (edit it directly; tools/content/check_data.py checks it). Tasks come
## in three tiers (early, progress, hard) and four kinds: "tally" (a lifetime count), "fight" (the best count in a single
## fight), "feat" (done once) and "progress" (levels, worlds, vows). Lifetime counts live in Run.meta.stats, merged from
## each fight's tally (Combat.tally); earned cards in Run.meta.cards_unlocked. The debug unlock-all switch opens
## everything.
##
## Co-op shares progress (Cole, 2026-12-09): a guest plays in the host's abbey, so what is offered follows the host's
## unlocks, but every count is also added to the guest's own save (`own`), which earns its own cards. Those are shown on
## the guest's own unlock screen after their next descent at home.

static var _tasks: Dictionary = {}

static func tasks() -> Dictionary:
	if _tasks.is_empty():
		var f := FileAccess.open("res://data/card_unlocks.json", FileAccess.READ)
		if f != null:
			var v = JSON.parse_string(f.get_as_text())
			if typeof(v) == TYPE_DICTIONARY:
				_tasks = v
	return _tasks

## A guest's own save while it plays in the host's abbey (empty otherwise).
static var own: Dictionary = {}

static func _ensure(m: Dictionary) -> Dictionary:
	if not m.has("stats"):
		m.stats = {}
	if not m.has("cards_unlocked"):
		m.cards_unlocked = []
	return m

static func _meta() -> Dictionary:
	return _ensure(Run.meta)

## Every save a count is written to: this machine's meta, and a guest's own save as well.
static func _stores() -> Array:
	var out := [_meta()]
	if Run.guest and not own.is_empty():
		out.append(_ensure(own))
	return out

static var _fight_keys: Dictionary = {}

## The counters some task measures in a single fight; only these keep a best-in-one-fight record.
static func fight_keys() -> Dictionary:
	if _fight_keys.is_empty():
		for id in tasks():
			if String(tasks()[id].kind) == "fight":
				_fight_keys[String(tasks()[id].key)] = true
	return _fight_keys

static func base_id(id: String) -> String:
	return id.trim_suffix("+")

static func is_locked(id: String) -> bool:
	var b := base_id(id)
	if not tasks().has(b) or Run.playtest_all() or Run.meta.is_empty():
		return false
	return not _meta().cards_unlocked.has(b)

static func stat(key: String, m: Dictionary = {}) -> int:
	return int((_meta() if m.is_empty() else _ensure(m)).stats.get(key, 0))

## How far a task has come, on the same scale as its need, in this machine's save or the one given.
static func progress(t: Dictionary, m: Dictionary = {}) -> int:
	if m.is_empty():
		m = _meta()
	var key: String = t.key
	match String(t.kind):
		"tally":
			return stat(key, m)
		"fight":
			return stat("fight_" + key, m)   # the best seen in a single fight
		"feat":
			return stat("feat_" + key, m)
		"progress":
			if key.begins_with("cleared:"):
				return 1 if m.get("cleared", []).has(key.substr(8)) else 0
			if key.begins_with("vows:"):
				return 1 if stat("best_vows_clear", m) >= int(key.substr(5)) else 0
			if key == "cleared_n":
				return m.get("cleared", []).size()
			if key == "ostia_peak":
				return max(stat("ostia_peak", m), int(m.get("ostia", 0)))
			if key.begins_with("level:") or key.begins_with("pathlevel:"):
				var want := key.get_slice(":", 1)
				var best := stat("best_" + key, m)   # heroes who have since died still count
				for h in m.get("roster", []):
					if (key.begins_with("level:") and h.get("key", "") == want) or h.get("subclass", "") == want:
						best = max(best, int(h.get("level", 1)))
				return best
	return 0

static func done(t: Dictionary, m: Dictionary = {}) -> bool:
	return progress(t, m) >= int(t.need)

## Adds a finished fight's tally to the lifetime counts. "hit_" keys keep the best single hit, and every counter a
## "fight" task measures also keeps its best single fight as "fight_<key>".
static func merge(tally: Dictionary) -> void:
	for m in _stores():
		var st: Dictionary = m.stats
		for k in tally:
			if String(k).begins_with("hit_"):
				st[k] = max(int(st.get(k, 0)), int(tally[k]))
			else:
				st[k] = int(st.get(k, 0)) + int(tally[k])
			if fight_keys().has(k):
				st["fight_" + k] = max(int(st.get("fight_" + k, 0)), int(tally[k]))

static func add(key: String, n := 1) -> void:
	for m in _stores():
		m.stats[key] = int(m.stats.get(key, 0)) + n

static func feat(key: String) -> void:
	for m in _stores():
		m.stats["feat_" + key] = 1

## Keeps a save's record of best levels and Ostia held, then unlocks every card whose task is now met there.
static func _check_store(m: Dictionary) -> Array:
	m.stats.ostia_peak = max(stat("ostia_peak", m), int(m.get("ostia", 0)))
	for h in m.get("roster", []) + (Run.r.get("heroes", []) if not Run.r.is_empty() else []):
		var lv := int(h.get("level", 1))
		var k1 := "best_level:" + String(h.get("key", ""))
		m.stats[k1] = max(int(m.stats.get(k1, 0)), lv)
		if String(h.get("subclass", "")) != "":
			var k2 := "best_pathlevel:" + String(h.subclass)
			m.stats[k2] = max(int(m.stats.get(k2, 0)), lv)
	var fresh := []
	for id in tasks():
		if not m.cards_unlocked.has(id) and done(tasks()[id], m):
			m.cards_unlocked.append(id)
			fresh.append(id)
	return fresh

## Unlocks every card whose task is now met. Returns the new ones (this machine's meta). A guest's own save is checked
## too: what it earns waits in its pending_unlocks for the guest's own unlock screen, and is written to its file now.
static func check() -> Array:
	var fresh := _check_store(_meta())
	if not Run.guest:
		for id in fresh:
			Telemetry.unlock(id, String(tasks()[id].get("tier", "")))
	elif not own.is_empty():
		var mine := _check_store(_ensure(own))
		if not mine.is_empty():
			if not own.has("pending_unlocks"):
				own.pending_unlocks = []
			own.pending_unlocks += mine
			for id in mine:
				Telemetry.unlock(id, String(tasks()[id].get("tier", "")))
		own.version = Run.SAVE_VERSION
		SaveIO.write_json(Run.meta_path(), own)
	return fresh

## An older save (Cole, 2026-12-09): checked against the locked pool once, so everything it has already earned opens.
## The cards wait in pending_unlocks and are shown on the unlock screen at the end of the next descent.
static func recheck_save() -> Array:
	var fresh := _check_store(_meta())
	if not fresh.is_empty():
		var m := _meta()
		if not m.has("pending_unlocks"):
			m.pending_unlocks = []
		m.pending_unlocks += fresh
	return fresh

## Cards earned outside a descent's own fights (an older save's recheck, a guest's co-op descent), handed over once.
static func take_pending() -> Array:
	var m := _meta()
	var out: Array = m.get("pending_unlocks", []).duplicate()
	m.erase("pending_unlocks")
	return out

## What the Prior's posting may pay (Cole, 2026-12-09): locked early and steady cards of the company's callings, never a
## legendary or a hard task.
static func posting_pool(heroes: Array) -> Array:
	var out := []
	for id in tasks():
		var t: Dictionary = tasks()[id]
		if not is_locked(id) or not String(t.get("tier", "")) in ["early", "progress"]:
			continue
		if String(Data.CARDS.get(id, {}).get("rarity", "")) == "L":
			continue
		if heroes.any(func(hh): return String(hh.key) == String(t.cls)):
			out.append(id)
	out.sort()
	return out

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
