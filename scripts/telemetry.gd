class_name Telemetry
extends RefCounted
## Play data (Cole, 2026-12-08): what players draft, play and skip, and where their time goes, so card balance and
## the game's weak spots can rest on real games rather than the bot alone. Two kinds of record, kept beside the saves
## (playdata/) as they grow and moved to playdata/outbox/ when finished:
##   descent  one per descent: every card offered and which was taken (rewards and the merchant), upgrades and
##            removals, per fight the cards each calling drew, played, left unplayed, kept by Retain and played by Sly,
##            and the decks and outcome at the end ("abandoned" when a new descent starts over an unfinished one)
##   session  one per launch: when, how long, seconds spent in each place (active, and idle after 2 minutes without
##            input), the path between places, where the player was when the game closed, and lesson exits
## Both carry an anonymous random player id, the build and the OS. No names, no machine details, no save contents.
##
## Sending: finished records are POSTed one at a time to RELAY_URL, a small relay (tools/playdata/relay/) that holds
## the GitHub key on its own server and files each record in the private repo ggllolubad/ostium-playdata. Nothing
## secret ships in the game. Until RELAY_URL is set, or while offline, records wait in the outbox (at most
## MAX_OUTBOX) and go with a later launch. tools/playdata/collect.py pulls the repo and tallies it.
##
## Who records: exported builds (not the editor, tests or the sims), the solo player or the co-op host (a guest's
## machine plays the same lockstep descent, so the host's record already holds every hero; guests still send their
## own sessions), and only while "Share anonymous play data" is on in Settings.

## Off until a server is set up to receive the records (Cole, 2026-12-26): nothing is recorded, the first-visit notice
## and the Settings switch are hidden, and what earlier builds left on disk is deleted at launch. Turning it back on
## also means updating PRIVACY.md and deciding whether to ask players first.
const COLLECT := false
const RELAY_URL := ""   # the deployed relay's address (tools/playdata/relay/README.md); empty: keep records locally
const VERSION := 1
const CURRENT := "playdata/current.json"
const SESSION := "playdata/session.json"
const OUTBOX := "playdata/outbox"
const MAX_OUTBOX := 200   # a player who never gets online does not fill their disk
const IDLE_AFTER := 120   # seconds without input before time counts as idle
const MAX_PATH := 400     # place changes kept per session
const MAX_EVENTS := 200

static var force := false   # tests record without an exported build
static var cur: Dictionary = {}
static var sess: Dictionary = {}
static var place := "start"
static var _sending := false
static var _ticker: Node = null

static func on() -> bool:
	if not force and (not COLLECT or not OS.has_feature("template") or DisplayServer.get_name() == "headless"):
		return false
	return bool(UiStyle.settings.get("share_play_data", true))

static func enabled() -> bool:
	return on() and not Run.guest

static func player_id() -> String:
	var pid := String(UiStyle.settings.get("player_id", ""))
	if pid == "":
		pid = Crypto.new().generate_random_bytes(8).hex_encode()
		UiStyle.settings["player_id"] = pid
		UiStyle.save_settings()
	return pid

static func _now() -> int:
	return int(Time.get_unix_time_from_system())

static func _stamp() -> Dictionary:
	var b := PatchNotes.local_builds()
	return {"v": VERSION, "id": Crypto.new().generate_random_bytes(6).hex_encode(), "player": player_id(),
		"build": String(b[0].get("commit", "")) if not b.is_empty() else "dev", "os": OS.get_name(), "web": Demo.web(),
		"demo": Demo.active(), "source": "web" if Demo.web() else load("res://scripts/update_check.gd").detect_source()}   # by path: autoloads are missing in tests

static func _layer() -> int:
	return Run.current_layer() if not Run.r.is_empty() and Run.r.has("map") else 0

static func _to_outbox(rec: Dictionary) -> void:
	SaveIO.write_json(SaveIO.path(OUTBOX).path_join("%s_%s.json" % [String(rec.get("kind", "x")), String(rec.get("id", "x"))]), rec)
	_trim_outbox()

# ------------------------------------------------------------------ sessions: visits, time and places
## Called once at launch (main._ready). A session file left by the last launch (closed from the taskbar, crashed,
## a browser tab shut) is finished as it was last saved and sent with this one's start.
static func session_start(tree: SceneTree) -> void:
	if not COLLECT and not force:
		forget()
	if not on():
		return
	var left := SaveIO.read_json(SaveIO.path(SESSION))
	if not left.is_empty():
		left.quit = String(left.get("quit", "")) if String(left.get("quit", "")) != "" else "unclean"
		_to_outbox(left)
	var first := String(UiStyle.settings.get("player_id", "")) == ""
	sess = _stamp()
	sess.merge({"kind": "session", "started": _now(), "first_launch": first, "length": 0, "active": 0,
		"places": {}, "path": [], "events": [], "last": "", "quit": "", "in_descent": false})
	sess.launches = int(UiStyle.settings.get("launches", 0)) + 1
	UiStyle.settings["launches"] = sess.launches
	UiStyle.save_settings()
	_ticker = Ticker.new()
	_ticker.name = "PlayDataTicker"
	tree.root.add_child.call_deferred(_ticker)
	_save_session()

## Deletes what earlier builds recorded: the records and the random player id. A player's "off" choice is kept.
static func forget() -> void:
	var root := SaveIO.path("playdata")
	for dir in [root.path_join("outbox"), root]:
		var da := DirAccess.open(dir)
		if da == null:
			continue
		for f in da.get_files():
			DirAccess.remove_absolute(dir.path_join(f))
		DirAccess.remove_absolute(dir)
	var had := false
	for k in ["player_id", "launches", "play_data_told"]:
		had = UiStyle.settings.erase(k) or had
	if had:
		UiStyle.save_settings()

## The player moved somewhere: "title", "abbey: garth", "abbey: smithy", "church", "descent: map", "fight: elite" ...
static func where(p: String) -> void:
	if p == place:
		return
	place = p
	if sess.is_empty():
		return
	if sess.path.size() < MAX_PATH:
		sess.path.append([_now() - int(sess.started), p])
	sess.last = p

## Something worth knowing about how the game is used (lesson exits and the like).
static func event(kind: String, detail := "") -> void:
	if sess.is_empty() or sess.events.size() >= MAX_EVENTS:
		return
	sess.events.append([_now() - int(sess.started), kind, detail, place])

static func _save_session() -> void:
	if sess.is_empty():
		return
	sess.in_descent = not Run.r.is_empty() and String(Run.r.get("outcome", "")) == ""
	SaveIO.write_json(SaveIO.path(SESSION), sess)

## The window is closing (the title's Leave, the window's close button): finish the session cleanly.
static func session_end(how := "quit") -> void:
	if sess.is_empty():
		return
	sess.quit = how
	_save_session()
	_to_outbox(sess)
	SaveIO.remove(SaveIO.path(SESSION))
	sess = {}

## Counts each second to the current place, saves the session every 20 seconds, and watches for input (idle time
## is kept apart from active time).
class Ticker extends Node:
	var last_input := 0
	var t := 0.0
	var saves := 0

	func _ready() -> void:
		process_mode = Node.PROCESS_MODE_ALWAYS
		last_input = Telemetry._now()

	func _input(e: InputEvent) -> void:
		if e is InputEventMouseButton or e is InputEventKey or (e is InputEventMouseMotion and e.relative.length() > 2.0):
			last_input = Telemetry._now()

	func _process(dt: float) -> void:
		t += dt
		if t < 1.0:
			return
		t -= 1.0
		var s: Dictionary = Telemetry.sess
		if s.is_empty():
			return
		var idle: bool = Telemetry._now() - last_input > Telemetry.IDLE_AFTER
		var row: Array = s.places.get(Telemetry.place, [0, 0])
		row[1 if idle else 0] = int(row[1 if idle else 0]) + 1
		s.places[Telemetry.place] = row
		s.length = int(s.length) + 1
		if not idle:
			s.active = int(s.active) + 1
		saves += 1
		if saves >= 20:
			saves = 0
			Telemetry._save_session()

	func _notification(what: int) -> void:
		if what == NOTIFICATION_WM_CLOSE_REQUEST:   # the window's close button, Alt+F4, Cmd+Q: the game quits after this
			Telemetry.session_end("closed")

# ------------------------------------------------------------------ descents: cards
## A new descent: called at the end of Run.new_run_roster. One left unfinished (the player began another instead of
## going back to it) is closed as "abandoned".
static func run_start() -> void:
	if not enabled():
		return
	var old: Dictionary = cur if not cur.is_empty() else SaveIO.read_json(SaveIO.path(CURRENT))
	if not old.is_empty() and int(old.get("seed", -1)) != int(Run.r.get("seed", 0)) and not old.has("end"):
		old.end = {"outcome": "abandoned", "ended": _now(), "decks": []}
		_to_outbox(old)
	var heroes := []
	for h in Run.r.get("heroes", []):
		heroes.append({"key": String(h.key), "sub": String(h.get("subclass", "")), "level": int(h.get("level", 1)),
			"deck": String(h.get("start_deck", "")) if StarterDecks.owned(String(h.get("start_deck", ""))) else ""})
		if h.get("lent", false):
			heroes[-1]["lent"] = true   # one of the Prior's wardens (2026-12-21): how often a company cannot be fielded
	cur = _stamp()
	cur.merge({"kind": "descent", "seed": int(Run.r.get("seed", 0)), "started": _now(), "world": String(Run.r.get("world", "")),
		"shape": String(Run.r.get("shape", "")), "threat": int(Run.r.get("threat", 0)), "vows": Run.r.get("asc", []).duplicate(),
		"cleared": Run.meta.get("cleared", []).size(), "playtest_all": Run.playtest_all(), "coop": _coop_players(),
		"heroes": heroes, "offers": [], "fights": [], "upgrades": [], "removed": []})
	_save()

## A descent picked up again (Continue): keep adding to its record, or start a partial one if the record was lost.
static func run_resume() -> void:
	if not enabled() or Run.r.is_empty():
		return
	if cur.is_empty():
		cur = SaveIO.read_json(SaveIO.path(CURRENT))
	if int(cur.get("seed", -1)) != int(Run.r.get("seed", 0)):
		cur = {}
		run_start()
		cur["partial"] = true
		_save()

static func _coop_players() -> int:
	var ml := Engine.get_main_loop()
	if ml is SceneTree and (ml as SceneTree).root.multiplayer.has_multiplayer_peer():
		var peers := (ml as SceneTree).root.multiplayer.get_peers()
		return peers.size() + 1 if not peers.is_empty() else 1
	return 1

static func _ok() -> bool:
	if not enabled():
		return false
	if cur.is_empty() or int(cur.get("seed", -1)) != int(Run.r.get("seed", 0)):
		run_resume()
	return not cur.is_empty()

static func _save() -> void:
	SaveIO.write_json(SaveIO.path(CURRENT), cur)

## A card unlocked (the locked pool, 2026-12-09): which, its tier, and how many descents this save has begun, so the
## tiers can be tuned against real progress.
static func unlock(cid: String, tier: String) -> void:
	var rec := {"card": cid, "tier": tier, "runs": int(Run.meta.get("runs", 0)), "guest": Run.guest}
	if _ok():
		if not cur.has("unlocks"):
			cur.unlocks = []
		cur.unlocks.append(rec)
		_save()
	else:
		event("unlock", "%s %s" % [cid, tier])

## A choice of cards: kind "card" or "legendary"; picked is "" when the hero took none.
static func offer(h: Dictionary, kind: String, cards: Array, picked: String) -> void:
	if kind != "shop":
		CardBook.taken(picked)   # the album's record keeps this in every build, play data or not
	if not _ok():
		return
	cur.offers.append({"h": String(h.get("key", "")), "kind": kind, "cards": cards.duplicate(), "pick": picked, "layer": _layer()})
	_save()

## The merchant's cards, once per merchant (the stock is made once and kept on the node).
static func shop_stock(stock_cards: Array) -> void:
	if not _ok():
		return
	for c in stock_cards:
		var h: Dictionary = Run.r.heroes[int(c.hero)]
		cur.offers.append({"h": String(h.key), "kind": "shop", "cards": [String(c.card)], "pick": "", "layer": _layer(), "price": int(c.price)})
	_save()

## A card bought at the merchant: marks that hero's open shop offer of it as taken.
static func bought(h: Dictionary, cid: String) -> void:
	CardBook.taken(cid)
	if not _ok():
		return
	for i in range(cur.offers.size() - 1, -1, -1):
		var o: Dictionary = cur.offers[i]
		if o.kind == "shop" and o.h == String(h.key) and o.pick == "" and o.cards.has(cid):
			o.pick = cid
			_save()
			return
	offer(h, "shop", [cid], cid)

static func upgrade(h: Dictionary, cid: String) -> void:
	if not _ok():
		return
	cur.upgrades.append({"h": String(h.get("key", "")), "card": cid, "layer": _layer()})
	_save()

static func removed(h: Dictionary, cid: String, how: String) -> void:
	if not _ok():
		return
	cur.removed.append({"h": String(h.get("key", "")), "card": cid, "how": how, "layer": _layer()})
	_save()

## A fight's end: the per-card counts the fight kept (Combat.card_stat), and how it went.
static func fight(s: Dictionary, node: Dictionary) -> void:
	if not _ok():
		return
	var hp_lost := 0
	var fell := []
	for h in s.get("heroes", []):
		hp_lost += int(h.get("scars", 0))
		if h.get("dead", false):
			fell.append(String(h.get("key", "")))
	var foes := []
	for e in s.get("enemies", []):
		foes.append(String(e.get("key", "")))
	cur.fights.append({"layer": _layer(), "type": String(node.get("type", "")), "won": String(s.get("outcome", "")) == "victory",
		"rounds": int(s.get("round", 0)), "hp_lost": hp_lost, "fell": fell, "foes": foes, "cards": s.get("cstats", {}).duplicate()})
	_save()

## The descent is over (Run.end_run): the decks and outcome close the record, which moves to the outbox and is sent.
static func run_end() -> void:
	if not _ok():
		return
	var decks := []
	for h in Run.r.get("heroes", []):
		decks.append({"key": String(h.key), "sub": String(h.get("subclass", "")), "level": int(h.get("level", 1)),
			"dead": bool(h.get("dead", false)), "deck": h.get("deck", []).duplicate()})
	cur.end = {"outcome": String(Run.r.get("outcome", "")), "layer": _layer(), "layers": Run.layers(),
		"fights_won": int(Run.r.get("fights_won", 0)), "decks": decks, "ended": _now()}
	_to_outbox(cur)
	SaveIO.remove(SaveIO.path(CURRENT))
	cur = {}
	flush()

# ------------------------------------------------------------------ sending
static func _outbox_files() -> Array:
	var dir := SaveIO.path(OUTBOX)
	var da := DirAccess.open(dir)
	if da == null:
		return []
	var out := []
	for f in da.get_files():
		if f.ends_with(".json"):
			out.append(dir.path_join(f))
	out.sort()
	return out

static func _trim_outbox() -> void:
	var files := _outbox_files()
	while files.size() > MAX_OUTBOX:
		SaveIO.remove(files.pop_front())

## Sends every finished record in the outbox, one at a time; each is deleted once the relay has it. Safe to call at
## any time: it does nothing while sending, with no relay set, with sharing off, or offline (the files wait).
static func flush() -> void:
	if _sending or not on() or RELAY_URL == "":
		return
	var files := _outbox_files()
	var ml := Engine.get_main_loop()
	if files.is_empty() or not ml is SceneTree:
		return
	_sending = true
	_send_next(ml as SceneTree, files)

static func _send_next(tree: SceneTree, files: Array) -> void:
	if files.is_empty():
		_sending = false
		return
	var f: String = files.pop_front()
	var rec := SaveIO.read_json(f)
	if rec.is_empty():
		SaveIO.remove(f)
		_send_next(tree, files)
		return
	var http := HTTPRequest.new()
	http.timeout = 20.0
	tree.root.add_child(http)
	http.request_completed.connect(func(result: int, code: int, _h: PackedStringArray, _b: PackedByteArray):
		http.queue_free()
		if result == HTTPRequest.RESULT_SUCCESS and (code == 200 or code == 201 or code == 409 or code == 400):
			SaveIO.remove(f)   # 409: already filed; 400: the relay will never take it, so do not send it again
			_send_next(tree, files)
		else:
			_sending = false)   # offline or the relay is down: keep the rest for next time
	# text/plain keeps the browser demo's request "simple" (no CORS preflight); the relay parses the body as JSON
	if http.request(RELAY_URL, ["Content-Type: text/plain", "User-Agent: Ostium-game"], HTTPClient.METHOD_POST, JSON.stringify(rec)) != OK:
		http.queue_free()
		_sending = false
