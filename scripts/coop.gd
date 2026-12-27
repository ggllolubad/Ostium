class_name Coop
extends Node
## Co-op multiplayer (Cole, 2026-12-02). Up to 4 players share one company in the host's abbey.
##
## The session lives in the world, not in a separate lobby (Cole, 2026-12-02): the host opens their abbey's gate,
## companions knock and walk into the host's garth. The abbey is the host's save, shared: every player may look round
## it and use it (Ostia are one pool, first click wins); heroes are given to players at the company cross; the host
## leads the company through the church's doors and chooses the descent.
##
## Two ways to meet (Cole, 2026-12-26): by name tag through Epic's relay (host_online, join_online; scripts/epic_link.gd),
## or by address over Godot's ENet (host, join). From the hello on, both are the same.
## A newcomer stands outside until let in: Godot's own authentication step (SceneMultiplayer.auth_callback) keeps them
## out of every RPC, and their hello, "wait" and a refusal go as plain packets, which two different builds can still read.
## A gate by name is private or open (Cole, 2026-12-26). Private: only who knows the tag finds it, and the host lets each
## one in. Open: it stands in everyone's list and anyone walks in, but not in the middle of a descent, and only the host
## spends the abbey's Ostia. The host can send a player home from either; they are not let in again this session.
##
## Three layers, each synced in the way that suits it, all over Godot's multiplayer:
## - The abbey: the host's meta is sent whole. A player's change is sent with the version it was made on; the host
##   takes it only if nothing changed in between (first click wins), saves it and sends it to everyone.
## - The descent: lockstep at the screen level. The run's rolls are seeded from the run, so every machine builds the
##   same screens; a click is sent as (screen number, button number) to the host, which checks who may make it (the
##   host for the road and events, a hero's player for that hero's spoils and upgrades, anyone at the merchant) and
##   has every machine press the same button. Each machine then reports a checksum of the run.
## - The fight: lockstep with one shared Ordo, as before: the host holds the true Ordo, the round plays when every
##   player is Ready, and only plans cross the wire.
## A player who joins or rejoins during a descent is brought in at the next crossroads (the map), or straight into
## the fight in progress. A dropped player's heroes pass to the host until they return (known by a hidden id, not by name).
##
## This node lives at the same path on every machine (main's child "Coop"), which RPCs need.

signal roster_changed
signal status(text: String)
signal fight_started
signal knocks_changed
signal rules_changed

const PORT := 24565
const MAX_PLAYERS := 4
const ANSWER_WITHIN := 15.0      # seconds until a gate by name must have answered at all
const WELCOME_WITHIN := 20.0     # and from then on until we are in or told to wait
const WAIT_AT_MOST := 180.0      # and how long we stand there while the host makes up their mind
const COLORS := [Color("b8402c"), Color("3f74b0"), Color("4f8a3c"), Color("8a5aa8")]   # player 1..4: pings and rings
## The same four as deep inks, for names and lines on wood and parchment (Cole, 2026-12-02: the lighter red and blue
## did not read on the signboard): madder, woad, verdigris, and a violet in place of the old gold.
const INKS := [Color("7a160e"), Color("173a7a"), Color("1d5526"), Color("561c70")]
const CALLOUTS := ["I'll Block", "Save vigour", "Conjunction here", "Go ahead"]

## What a host decides (Cole, 2026-12-26), each with what it is at first behind a private gate and an open one. The two
## are remembered apart, so a night with strangers does not change how friends are let in.
const RULES := {
	"places": [4, 4],            # how many players, the host included
	"spend": [true, false],      # guests spend the abbey's Ostia
	"part": [true, false],       # guests dismiss heroes, sell gear and change what costs nothing but cannot be undone
	"gold": [true, true],        # guests spend the company's gold at the merchant on the road
	"known_in": [false, true],   # companions walk in without the host being asked
	"late": [true, false],       # newcomers may come in while the company is below
}

static func rules_for(open: bool) -> Dictionary:
	var kept = UiStyle.settings.get("coop_rules_open" if open else "coop_rules_private", {})
	var o := {"open": open}
	for k in RULES:
		var v = kept.get(k, RULES[k][1 if open else 0]) if typeof(kept) == TYPE_DICTIONARY else RULES[k][1 if open else 0]
		o[k] = clampi(int(v), 2, MAX_PLAYERS) if k == "places" else bool(v)
	return o

static func keep_rules(r: Dictionary) -> void:
	var k := r.duplicate()
	k.erase("open")
	UiStyle.settings["coop_rules_open" if r.open else "coop_rules_private"] = k
	UiStyle.settings["coop_open"] = r.open
	UiStyle.save_settings()

## Host: the rules as they are from now on.
func set_rules(r: Dictionary) -> void:
	if not is_host:
		return
	var was_open := open_gate
	rules = r.duplicate()
	if not online:
		rules.open = false
	keep_rules(r)
	_s_rules.rpc(rules)
	_tell_epic()
	if open_gate and not was_open:
		for k in knocks.duplicate():   # whoever stands there walks in
			answer(int(k.peer), true)
	if main != null:
		main.coop_roster_changed()

@rpc("authority", "call_local", "reliable")
func _s_rules(r: Dictionary) -> void:
	rules = r
	rules_changed.emit()
	if main != null and not is_host:
		main.coop_roster_changed()      # a guest's sign says how many there may be

func rule(k: String) -> bool:
	return bool(rules.get(k, true))

var main: Node
var peer: MultiplayerPeer = null
var link: EpicLink               # joining by name
var online := false              # this session runs through Epic
var my_tag := ""                 # the host's name tag while an online gate is open
var _try := 0                    # counts attempts: a step that ends after a newer one began is dropped
var _ids := {}                   # host: slot -> that player's hidden id
var rules := {}                  # the host's rules for this gate (RULES), the same on every machine
var open_gate: bool:             # by name: open to anyone, or private
	get: return bool(rules.get("open", false))
var knocks: Array = []           # host: who stands outside, [{peer, name, tag, who}]
var _let_in := {}                # host: peer -> {name, tag, who}, from the word at the gate until they are inside
var _barred := {}                # host: hidden ids sent home this session
var _refusal := ""               # guest: what we were told at the gate
var _answered := false           # guest: the host's machine has answered the knock
var _told_to_wait := false       # guest: the host has been asked
var is_host := false
var my_slot := 0                 # 1..4 once in the company
var my_name := "Player"
var host_name := ""             # whose abbey this is
var players: Array = []          # [{peer, slot, name}]
var owners := {}                 # hero tag (roster id as text) -> slot; unassigned heroes are the host's
var places := {}                 # slot -> where that player is ("the garth", "the Smithy", "below")
var away := {}                   # player's hidden id -> hero tags taken over by the host while they are gone
# the abbey
var meta_ver := 0
var _taking_meta := false        # true while a meta sent by the host is being put in place
var _meta_due := false
# the descent
var in_run := false
var waiting: Array = []          # host: peers to bring into the descent at the next crossroads
var run_checks := {}             # host: screen number -> {slot: checksum}
var clicks_sent := 0
var strokes: Array = []          # the course drawn on the map: [{slot, at, pts}]
# the fight
var in_fight := false
var applying := false            # true while the host applies an intent through main's own plan functions
var resolve_ok := false          # true while main plays a round the host told everyone to play
var plan_ver := 0
var ready_slots: Array = []
var intents_sent := 0
var _pending_snapshot: Array = []   # peers waiting for a fight snapshot until the current round has played
var last_checks := {}            # host: fight round -> {slot: checksum}

# ================================================================== the session
func session() -> bool:
	return peer != null and (is_host or my_slot > 0)

func connected() -> bool:
	return session()

func _ready() -> void:
	link = EpicLink.new()
	add_child(link)
	link.cut_off.connect(_on_cut_off)

## This copy of the game: {"commit", "built"}. Only copies of one build can play together: every machine works the
## fight and the road out for itself.
static var test_ask := false     # tests: a gate by address asks the host too
static var test_build := {}      # tests: a copy that says it is another build

static func build() -> Dictionary:
	if not test_build.is_empty():
		return test_build
	var b := PatchNotes.local_builds()
	return {"commit": "local", "built": ""} if b.is_empty() else {"commit": String(b[0].get("commit", "")), "built": String(b[0].get("built", ""))}

## "" when a player with this build can join that host, else what to tell the player, so that it is clear who has to update.
static func build_gap(host_build: Dictionary, mine: Dictionary) -> String:
	if String(host_build.get("commit", "")) == String(mine.commit):
		return ""
	var h := String(host_build.get("built", ""))
	var m := String(mine.built)
	if h == "" or m == "" or h == m:
		return "They play another build of Ostium. You both need the same one."
	if h > m:   # ISO dates sort as text
		return "Your Ostium is older than theirs (yours: %s, theirs: %s). Update yours, then knock again." % [PatchNotes.nice_time(m), PatchNotes.nice_time(h)]
	return "Their Ostium is older than yours (theirs: %s, yours: %s). They need to update." % [PatchNotes.nice_time(h), PatchNotes.nice_time(m)]

## A player's name as others will see it: one line, not too long, and none of the signs that text boxes or tags read.
static func clean_name(typed: String) -> String:
	var o := ""
	for c in typed:
		if c.unicode_at(0) >= 32 and not c in "[]#;":
			o += c
	return o.strip_edges().left(18).strip_edges()

## Known to the host only, so that a player who drops out gets their heroes back even if two share a name.
static func hidden_id() -> String:
	var id := String(UiStyle.settings.get("coop_id", ""))
	if id.length() != 32:
		id = Crypto.new().generate_random_bytes(16).hex_encode()
		UiStyle.settings["coop_id"] = id
		UiStyle.save_settings()
	return id

## This computer's own addresses, as a companion on the same network would type them.
static func addresses() -> Array:
	return Array(IP.get_local_addresses()).filter(func(a): return String(a).count(".") == 3 and not String(a).begins_with("127.") and not String(a).begins_with("169.254"))

## Host: open the abbey's gate to anyone who knows the address. Everything else (the garth, the cross, the church)
## works as it does alone.
func host(name: String) -> String:
	leave()
	rules = rules_for(false)
	var p := ENetMultiplayerPeer.new()
	var err := p.create_server(PORT, MAX_PLAYERS)   # one more than there are places: a fifth is told that the abbey is full
	if err != OK:
		return "Could not open port %d (error %d). Another copy may be hosting already." % [PORT, err]
	multiplayer.multiplayer_peer = p
	_gate_open(p, name)
	return ""

## Host: open the gate under this player's name tag.
func host_online(name: String, open := false) -> String:
	leave()
	_try += 1
	var t := _try
	name = clean_name(name)
	if name == "":
		name = "Player"
	var err := await link.sign_in(name)
	if t != _try:
		return "Stopped."
	if err == "":
		_hook()
		err = await link.host(name, build(), int(rules_for(open).places), open)
	if t != _try:
		link.leave()
		return "Stopped."
	if err != "":
		return err
	online = true
	rules = rules_for(open)
	my_tag = link.tag(name)
	_gate_open(multiplayer.multiplayer_peer, name)
	return ""

func _gate_open(p: MultiplayerPeer, name: String) -> void:
	peer = p
	is_host = true
	# companions change this abbey from their own machines (_c_meta), so a dated copy is kept from before they could
	SaveIO.backup("meta.json", "coop", true)
	my_name = clean_name(name)
	if my_name == "":
		my_name = "Player 1"
	my_slot = 1
	players = [{"peer": 1, "slot": 1, "name": my_name}]
	owners = {}
	away = {}
	_ids = {}
	knocks = []
	_let_in = {}
	_barred = {}
	places = {1: "the garth"}
	meta_ver = 1
	_hist = {1: Run.meta.duplicate(true)}
	Run.meta_hook = _meta_saved
	Tutor.quiet = true
	_hook()
	roster_changed.emit()
	if main != null:
		main.coop_roster_changed()   # the board goes up in the garth at once, not after the next room

## A companion: knock at a host's gate by address. On welcome the host's abbey is sent and walked into.
func join(ip: String, name: String) -> String:
	leave()
	_try += 1
	var p := ENetMultiplayerPeer.new()
	var err := p.create_client(ip if ip != "" else "127.0.0.1", PORT)
	if err != OK:
		return "Could not reach %s (error %d)." % [ip, err]
	peer = p
	multiplayer.multiplayer_peer = p
	is_host = false
	my_name = clean_name(name)
	_refusal = ""
	_answered = false
	_told_to_wait = false
	_hook()
	status.emit("Knocking at %s..." % ip)
	return ""

## A companion: knock at the gate that stands open under a name tag. "" once knocked; the welcome comes after.
func join_online(tag: String, name: String) -> String:
	leave()
	if EpicLink.plain_tag(tag) == "":
		return "A name tag is a name and four figures, like Nell#0412."
	_try += 1
	var t := _try
	my_name = clean_name(name)
	status.emit("Looking for %s..." % tag.strip_edges())
	var err := await link.sign_in(my_name)
	if t != _try:
		return "Stopped."
	if err != "":
		return err
	if EpicLink.plain_tag(tag).ends_with("#" + link.figures()) and EpicLink.plain_tag(tag) == EpicLink.plain_tag(link.tag(my_name)):
		return "That is your own name tag. Type your companion's."
	var found := await link.find(tag)
	if t != _try:
		return "Stopped."
	if found.err != "":
		return found.err
	_hook()
	err = ""
	for lobby in found.lobbies.slice(0, 3):
		err = await _knock_at(lobby, t)
		if t != _try:
			return "Stopped."
		if err == "" or _refusal != "":
			break   # in, or a person has answered: an old gate left by a crash answers nobody
	return err

func _knock_at(lobby, t: int) -> String:
	var gap := build_gap(EpicLink.build_of(lobby), build())
	if gap != "":
		return gap
	if EpicLink.full(lobby):
		return "That abbey is full."
	_refusal = ""
	_answered = false
	_told_to_wait = false
	status.emit("Knocking at %s's gate..." % EpicLink.host_of(lobby))
	_give_up(t, lobby)
	var err := await link.join(lobby, my_name)
	if t != _try:
		link.leave()
		return "Stopped."
	if err != "":
		return _refusal if _refusal != "" else err
	online = true
	is_host = false
	peer = multiplayer.multiplayer_peer
	remember(EpicLink.tag_of(lobby), String(lobby.owner_product_user_id))
	return ""

## Stops a knock by name that no machine answers.
func _give_up(t: int, lobby) -> void:
	await get_tree().create_timer(ANSWER_WITHIN, true, false, true).timeout
	if t == _try and not _answered and not session():
		push_warning("co-op: no answer from lobby %s" % lobby.lobby_id)
		link.leave()

## True from the knock until the welcome, the refusal or the end of the attempt.
func knocking() -> bool:
	return peer != null and not is_host and my_slot == 0

## Leave the company (a guest) or close the gate (the host). A guest's own abbey and descent come back from disk.
## Also stops an attempt that is still under way.
func leave() -> void:
	_try += 1
	var was_guest := peer != null and not is_host
	if link != null:
		link.leave()   # closes the connection at once; the lobby at Epic a moment later, by itself
	if peer != null and not online:
		peer.close()
	peer = null
	online = false
	rules = {}
	my_tag = ""
	knocks = []
	_let_in = {}
	knocks_changed.emit()
	if not (multiplayer.multiplayer_peer is OfflineMultiplayerPeer):
		multiplayer.multiplayer_peer = OfflineMultiplayerPeer.new()
	players = []
	places = {}
	in_fight = false
	in_run = false
	is_host = false
	my_slot = 0
	ready_slots = []
	waiting = []
	strokes = []
	church = {}
	suggestions = {}
	Run.meta_hook = Callable()
	Run.playtest_override = -1
	Tutor.quiet = false
	if was_guest or Run.guest:
		Run.guest = false
		Run.r = {}
		Unlocks.own = {}
		Run.meta_load()

func _hook() -> void:
	for pair in [[multiplayer.peer_connected, _on_peer_connected], [multiplayer.peer_disconnected, _on_peer_disconnected],
			[multiplayer.connected_to_server, _on_connected], [multiplayer.server_disconnected, _on_server_gone],
			[multiplayer.connection_failed, _on_failed]]:
		if not (pair[0] as Signal).is_connected(pair[1]):
			# the ends are taken up a moment later: they close the line, which must not happen inside its own poll
			(pair[0] as Signal).connect(pair[1], CONNECT_DEFERRED if pair[1] in [_on_server_gone, _on_failed] else 0)
	var api := multiplayer as SceneMultiplayer
	api.auth_callback = _on_word
	api.auth_timeout = 0.0   # the host may take a while to come to the gate; the times above end a knock
	if not api.peer_authenticating.is_connected(_on_at_the_gate):
		api.peer_authenticating.connect(_on_at_the_gate)
		api.peer_authentication_failed.connect(_on_gone_from_the_gate)

func _on_connected() -> void:
	if peer == null:   # by name: the line stands a moment before join_online has its answer
		online = true
		peer = multiplayer.multiplayer_peer

# ------------------------------------------------------------------ at the gate
func _say(to: int, d: Dictionary) -> void:
	(multiplayer as SceneMultiplayer).send_auth(to, var_to_bytes(d))

## The line stands, but nobody is in yet. The guest says who they are.
func _on_at_the_gate(id: int) -> void:
	if is_host or id != 1:
		return
	_answered = true
	var b := build()
	_say(1, {"hello": my_name, "id": hidden_id(), "commit": b.commit, "built": b.built})
	var t := _try
	await get_tree().create_timer(WELCOME_WITHIN, true, false, true).timeout
	if t == _try and _told_to_wait and not session():
		await get_tree().create_timer(WAIT_AT_MOST - WELCOME_WITHIN, true, false, true).timeout
	if t == _try and not session():
		_turned_away("Nobody came to the gate." if _told_to_wait else "The gate is there, but nobody lets you in. They may be playing another build of Ostium.")

## A word spoken at the gate, by whoever stands on the other side of it.
func _on_word(from: int, bytes: PackedByteArray) -> void:
	var d = bytes_to_var(bytes) if bytes.size() < 2048 else null
	if typeof(d) != TYPE_DICTIONARY:
		return
	if is_host and d.has("hello"):
		_hello(from, clean_name(str(d.hello)), str(d.get("id", "")).left(64), {"commit": str(d.get("commit", "")), "built": str(d.get("built", ""))})
	elif not is_host and from == 1 and d.has("in"):
		(multiplayer as SceneMultiplayer).complete_auth(1)   # only now: once one side is done, neither can speak
	elif not is_host and from == 1 and d.has("wait"):
		_told_to_wait = true
		status.emit("You have knocked. Waiting for %s to let you in..." % clean_name(str(d.wait)))
	elif not is_host and from == 1 and d.has("refused"):
		_turned_away.call_deferred(str(d.refused).left(300))   # not from inside the line's own poll: it is closed there

## Guest: we do not get in.
func _turned_away(why: String) -> void:
	_refusal = why
	if online or peer != null:
		leave()
		status.emit(why)
	else:
		link.leave()   # by name, still in join_online: it hands the words on

func _on_gone_from_the_gate(id: int) -> void:
	_let_in.erase(id)
	if knocks.any(func(k): return int(k.peer) == id):
		knocks = knocks.filter(func(k): return int(k.peer) != id)
		knocks_changed.emit()

## Host: tells a newcomer why they cannot come in, then shuts the gate on them.
func _refuse(id: int, why: String) -> void:
	_say(id, {"refused": why})
	var p := peer
	await get_tree().create_timer(1.0, true, false, true).timeout   # so that the words get there first
	if peer == p and p != null and Array((multiplayer as SceneMultiplayer).get_authenticating_peers()).has(id):
		(multiplayer as SceneMultiplayer).disconnect_peer(id)

## Host: a newcomer has said who they are and which build they play.
func _hello(id: int, name: String, who: String, their_build: Dictionary) -> void:
	if _let_in.has(id) or knocks.any(func(k): return int(k.peer) == id):
		return
	var gap := build_gap(build(), their_build)
	if gap != "":
		_refuse(id, gap)
		return
	if name == "":
		name = "Guest"
	var tag := ""
	if online:   # Epic says which computer this is: their figures, and an id that cannot be made up
		var epic := link.id_of(peer, id)
		if epic != "":
			who = epic
			tag = "%s#%s" % [name, EpicLink.figures_of(epic)]
	var k := {"peer": id, "name": name, "tag": tag, "who": who}
	if who != "" and _barred.has(who):
		_refuse(id, "%s has shut the gate to you." % my_name)
		return
	var back: bool = who != "" and (away.has(who) or _ids.values().has(who))
	if (online or test_ask) and not back:
		if in_run and not rule("late"):
			_refuse(id, "%s's company is below. They take in newcomers between descents." % my_name)
			return
		if not open_gate and not (rule("known_in") and knows(who)):
			knocks.append(k)
			_say(id, {"wait": my_name})
			knocks_changed.emit()
			if main != null:
				main.coop_knock(k)
			return
	_admit(k)

## Host: the answer to a knock.
func answer(id: int, yes: bool) -> void:
	for k in knocks.duplicate():
		if int(k.peer) == id:
			knocks.erase(k)
			knocks_changed.emit()
			if yes:
				_admit(k)
			else:
				_refuse(id, "%s does not open the gate." % my_name)

func _admit(k: Dictionary) -> void:
	for sl in _ids.keys():
		if k.who != "" and String(_ids[sl]) == k.who:   # back before the old line was given up: the old one goes first
			_drop(_peer_of(int(sl)))
	if players.size() + _let_in.size() >= int(rules.get("places", MAX_PLAYERS)):
		_refuse(int(k.peer), "That abbey is full.")
		return
	_let_in[int(k.peer)] = k
	_say(int(k.peer), {"in": true})
	(multiplayer as SceneMultiplayer).complete_auth(int(k.peer))   # _on_peer_connected follows when they have done the same

func _drop(id: int) -> void:
	_on_peer_disconnected(id)
	if Array(multiplayer.get_peers()).has(id):
		(multiplayer as SceneMultiplayer).disconnect_peer(id)

## Host: sends a player home. Their heroes pass to the host, and they are not let in again while this gate stands open.
func send_home(slot: int) -> void:
	if not is_host or slot <= 1 or not present(slot):
		return
	var id := _peer_of(slot)
	var who := String(_ids.get(slot, ""))
	_barred[who] = true
	_s_sent_home.rpc_id(id)
	_on_peer_disconnected(id)
	away.erase(who)
	var p := peer
	await get_tree().create_timer(1.0, true, false, true).timeout
	if peer == p and p != null:
		_drop(id)

@rpc("authority", "reliable")
func _s_sent_home() -> void:
	_go_home.call_deferred()

func _go_home() -> void:
	var host_name := slot_name(1)
	leave()
	if main != null:
		main.coop_lost()
		main.coop_told("%s has sent you home." % host_name)

## What the list of gates says about this one.
func _tell_epic() -> void:
	if is_host and online:
		link.describe(open_gate, in_run and not rule("late"), in_run, int(rules.places))

# ------------------------------------------------------------------ companions: who we have played with, by name tag
const COMPANIONS_KEPT := 24

static func companions() -> Array:
	var v = UiStyle.settings.get("coop_companions", [])
	return v.filter(func(c): return typeof(c) == TYPE_DICTIONARY and EpicLink.plain_tag(String(c.get("tag", ""))) != "") if typeof(v) == TYPE_ARRAY else []

static func knows(id: String) -> bool:
	return id != "" and companions().any(func(c): return String(c.get("id", "")) == id)

## Newest first. `id` is Epic's for that computer: a companion who takes another name is still the same one.
static func remember(tag: String, id := "") -> void:
	if EpicLink.plain_tag(tag) == "":
		return
	var l := companions().filter(func(c): return EpicLink.plain_tag(String(c.tag)) != EpicLink.plain_tag(tag) and (id == "" or String(c.get("id", "")) != id))
	l.push_front({"tag": tag, "id": id})
	UiStyle.settings["coop_companions"] = l.slice(0, COMPANIONS_KEPT)
	UiStyle.save_settings()

static func forget(tag: String) -> void:
	UiStyle.settings["coop_companions"] = companions().filter(func(c): return EpicLink.plain_tag(String(c.tag)) != EpicLink.plain_tag(tag))
	UiStyle.save_settings()

func _on_failed() -> void:
	if peer == null:
		return   # by name: join_online says what went wrong
	leave()
	status.emit("No answer. Check the address, and that the host's port %d is open." % PORT)

func _on_server_gone() -> void:
	var inside := session()
	if peer == null:
		return
	leave()
	status.emit("The host has closed the gate. You are home again." if inside else "The gate was shut before you were let in.")
	if main != null and inside:
		main.coop_lost()
		main.coop_told("The host has closed the gate. You are home again.")

## The line to Epic went down by itself. A guest is home again. A host below plays on alone with every hero; a host in
## the abbey finds the gate closed.
func _on_cut_off(text: String) -> void:
	if not online:
		return
	if not is_host:
		_on_server_gone()
		return
	if not in_run:
		leave()
		if main != null:
			main.coop_gate_fell(text + " The gate is closed; open it again from the title.")
		return
	online = false
	my_tag = ""
	peer = OfflineMultiplayerPeer.new()
	multiplayer.multiplayer_peer = peer
	for p in players.duplicate():
		if int(p.peer) != 1:
			_on_peer_disconnected(int(p.peer))
	_s_note(text + " You go on alone, with every hero.")

## Host: someone who was let in now stands inside.
func _on_peer_connected(id: int) -> void:
	if not is_host or not _let_in.has(id):
		return
	var k: Dictionary = _let_in[id]
	_let_in.erase(id)
	_welcome(id, k)

func _on_peer_disconnected(id: int) -> void:
	if not is_host:
		return
	for p in players.duplicate():
		if int(p.peer) != id:
			continue
		players.erase(p)
		places.erase(int(p.slot))
		waiting.erase(id)
		# the host takes the dropped player's heroes until they return
		var tags := []
		for k in owners:
			if int(owners[k]) == int(p.slot):
				tags.append(k)
				owners[k] = 1
		away[String(_ids.get(int(p.slot), ""))] = tags
		_ids.erase(int(p.slot))
		ready_slots.erase(int(p.slot))
		_s_roster.rpc(players, owners, places)
		_s_note.rpc("%s has gone; %s takes their heroes." % [p.name, my_name])
		if in_fight:
			_s_ready.rpc(ready_slots)
			_check_all_ready()

# ------------------------------------------------------------------ who is who
func _welcome(id: int, k: Dictionary) -> void:
	var used := players.map(func(p): return int(p.slot))
	var slot := range(1, MAX_PLAYERS + 1).filter(func(n): return not used.has(n)).front() as int
	var name := String(k.name)
	if players.any(func(p): return String(p.name) == name):
		name += " (%d)" % slot
	players.append({"peer": id, "slot": slot, "name": name})
	_ids[slot] = String(k.who)
	for h in away.get(k.who, []):   # a returning player gets their heroes back
		owners[h] = slot
	away.erase(k.who)
	if k.tag != "":
		remember(k.tag, String(k.who))
	places[slot] = "the garth" if not in_run else "below"
	_s_welcome.rpc_id(id, slot, _abbey_pkg())
	_s_roster.rpc(players, owners, places)
	_s_note.rpc("%s comes through the gate." % name)
	if in_run:
		if in_fight:
			if main.resolving:
				_pending_snapshot.append(id)   # sent once the round in play has finished
			else:
				_send_fight(id)
		else:
			waiting.append(id)   # brought down at the next crossroads
			_s_note.rpc_id(id, "The company is below. You join it at the next crossroads.")

func _abbey_pkg() -> Dictionary:
	return {"meta": Run.meta, "ver": meta_ver, "host": my_name, "rules": rules, "playtest": 1 if Run.playtest_all() else 0}

@rpc("authority", "reliable")
func _s_welcome(slot: int, pkg: Dictionary) -> void:
	my_slot = slot
	rules = pkg.get("rules", {})
	host_name = String(pkg.get("host", "The host"))
	if not Run.guest:
		Unlocks.own = Run.meta.duplicate(true)   # unlock progress is shared: the guest's own save keeps counting (2026-12-09)
	Run.guest = true
	Run.r = {}
	Run.playtest_override = int(pkg.playtest)
	Run.meta = pkg.meta
	meta_ver = int(pkg.ver)
	Run.meta_hook = _meta_saved
	Tutor.quiet = true
	status.emit("Welcome. You stand in %s's abbey." % String(pkg.get("host", "the host")))
	if main != null:
		main.coop_welcomed()

@rpc("authority", "call_local", "reliable")
func _s_roster(list: Array, own: Dictionary, where: Dictionary) -> void:
	players = list
	owners = own
	places = where
	roster_changed.emit()
	if main != null:
		main.coop_roster_changed()

## Host: gives a hero (by roster id) to a player. Done at the company cross.
func assign(tag: String, slot: int) -> void:
	if not is_host:
		return
	owners[tag] = slot
	_s_roster.rpc(players, owners, places)

## Host: the next player in line for this hero (click the player's name at the cross).
func cycle_owner(tag: String) -> void:
	var slots: Array = players.map(func(p): return int(p.slot))
	slots.sort()
	if slots.is_empty():
		return
	var i := slots.find(int(owners.get(tag, 1)))
	assign(tag, slots[(i + 1) % slots.size()])

func slot_name(slot: int) -> String:
	for p in players:
		if int(p.slot) == slot:
			return String(p.name)
	return "Player %d" % slot

func slot_color(slot: int) -> Color:
	return COLORS[(max(1, slot) - 1) % 4]

## A player's deep ink, for their name and their lines on wood or parchment.
func slot_ink(slot: int) -> Color:
	return INKS[(max(1, slot) - 1) % 4]

func present(slot: int) -> bool:
	return players.any(func(p): return int(p.slot) == slot)

## A hero's tag: the roster id. A fight's hero is traced back through its place in the run.
static func tag_of(h: Dictionary) -> String:
	if h.has("side"):
		var ri := int(h.get("run_index", -1))
		if ri >= 0 and ri < Run.r.get("heroes", []).size():
			return str(int(Run.r.heroes[ri].id))
		return String(h.get("key", ""))
	return str(int(h.get("id", -1)))

func owner_of_hero(h: Dictionary) -> int:
	var sl := int(owners.get(tag_of(h), 1))
	return sl if present(sl) else 1   # a player who is away: the host plays their heroes

func owns(h: Dictionary) -> bool:
	return owner_of_hero(h) == my_slot

## Every player has at least one hero in the company at the cross (the host checks before setting out).
func missing_heroes() -> Array:
	var have := {}
	for h in Abbey.party_heroes():
		have[owner_of_hero(h)] = true
	return players.filter(func(p): return not have.has(int(p.slot))).map(func(p): return String(p.name))

## Where this player is, for the others' roll in the garth.
func set_place(where: String) -> void:
	if not session() or places.get(my_slot, "") == where:
		return
	if is_host:
		_place(1, where)
	else:
		_c_place.rpc_id(1, where)

@rpc("any_peer", "reliable")
func _c_place(where: String) -> void:
	if is_host:
		_place(_slot_of(multiplayer.get_remote_sender_id()), where)

func _place(slot: int, where: String) -> void:
	if slot == 0:
		return
	places[slot] = where
	_s_roster.rpc(players, owners, places)

func _slot_of(peer_id: int) -> int:
	for p in players:
		if int(p.peer) == peer_id:
			return int(p.slot)
	return 0

func _peer_of(slot: int) -> int:
	for p in players:
		if int(p.slot) == slot:
			return int(p.peer)
	return 1

@rpc("authority", "call_local", "reliable")
func _s_note(text: String) -> void:
	status.emit(text)
	if main != null:
		main.coop_note(text)

# ================================================================== the abbey: the host's meta, first click wins
## Run.meta_hook: a meta save on this machine. The host sends its abbey on; a guest offers its change to the host.
## One send per frame, however many saves an action makes.
func _meta_saved() -> void:
	if _taking_meta or not session() or in_run or _meta_due:
		return   # during a descent every machine changes the abbey alike; the host's is sent when it ends
	_meta_due = true
	_send_meta.call_deferred()

func _send_meta() -> void:
	_meta_due = false
	if not session() or in_run:
		return
	if is_host:
		_bump()
	else:
		_c_meta.rpc_id(1, Run.meta, meta_ver)

## Host: a new version of the abbey, remembered (the last few) so a guest's change made on an older one can be merged.
var _hist := {}

func _bump() -> void:
	meta_ver += 1
	_hist[meta_ver] = Run.meta.duplicate(true)
	_hist.erase(meta_ver - 12)
	_s_meta.rpc(Run.meta, meta_ver, "")

static func _same(a, b) -> bool:
	return var_to_str(a) == var_to_str(b)

## A guest's abbey after its change, made on version `base`. The parts it changed are laid onto the abbey as it now
## stands, unless someone changed one of those same parts since (then the first click won, and the guest's change is
## dropped): two players buying at once both spend the one purse, so the second is refused; one moving a hero at the
## cross while another opens a door is no clash at all.
@rpc("any_peer", "reliable")
func _c_meta(m: Dictionary, base: int) -> void:
	if not is_host:
		return
	var id := multiplayer.get_remote_sender_id()
	var was: Dictionary = _hist.get(base, {})
	var ok := not in_run and not was.is_empty() and _slot_of(id) != 0
	var changed := []
	if ok:
		var keys := {}
		for k in m:
			keys[k] = true
		for k in was:
			keys[k] = true
		for k in keys:
			if not _same(m.get(k), was.get(k)):
				changed.append(k)
		for k in changed:
			if not _same(Run.meta.get(k), was.get(k)) and not _same(Run.meta.get(k), m.get(k)):
				ok = false   # someone else changed this part first
	if not ok:
		_s_meta.rpc_id(id, Run.meta, meta_ver, "Someone else was quicker. The abbey is as it now stands.")
		return
	if changed.is_empty():
		return
	var no := _against_the_rules(changed, m, was)
	if no != "":
		_s_meta.rpc_id(id, Run.meta, meta_ver, no)
		return
	_taking_meta = true
	for k in changed:
		if m.has(k):
			Run.meta[k] = m[k]
		else:
			Run.meta.erase(k)
	Run.meta_save()   # the host's disk
	_taking_meta = false
	_bump()
	if main != null:
		main.coop_meta_changed("")

## Host: why a guest's change is not taken, or "". A purchase is a change that costs Ostia. Ordering the company and
## setting the heroes' courses and gear is always allowed; what else costs nothing (a dismissal, a sale) goes by "part".
func _against_the_rules(changed: Array, m: Dictionary, was: Dictionary) -> String:
	var cost := int(was.get("ostia", 0)) - int(m.get("ostia", 0))
	if cost > 0:
		return "" if rule("spend") else "%s keeps the purse: only they spend the abbey's Ostia." % my_name
	if rule("part"):
		return ""
	var ids := func(l) -> Array: return l.map(func(h): return int(h.id)) if typeof(l) == TYPE_ARRAY else []
	if cost < 0 or ids.call(m.get("roster")) != ids.call(was.get("roster")):
		return "Only %s dismisses heroes and sells gear." % my_name
	return ""

@rpc("authority", "reliable")
func _s_meta(m: Dictionary, ver: int, note: String) -> void:
	_taking_meta = true
	Run.meta = m
	meta_ver = ver
	_taking_meta = false
	if main != null:
		main.coop_meta_changed(note)

## Host: the abbey as it stands after a descent (the spoils brought home, the Ostia paid) goes to everyone.
func send_abbey() -> void:
	if is_host and session():
		_bump()

# ================================================================== the church: everyone sees the host's preparations
## Cole (2026-12-02): guests may stand in the church while the host prepares, see the same doors and the same writ,
## and help decide. The host's screen (the doors or the writ) and its choices (door, shape, ruler) are sent to all;
## a guest's view follows them. A guest's click on a door, a shape, a ruler or Descend is a suggestion: it is marked
## with their name on everyone's sheet until they change it, and the host decides.
var church := {}                 # the host's church as last sent: {page, world, obj, commission}
var suggestions := {}            # slot -> what that player points at ("door:drowned", "shape:road", "ruler:x", "go")

## Host: the church as it is drawn now.
func church_state(st: Dictionary) -> void:
	if not is_host or not session() or in_run:
		return
	church = st
	_s_church.rpc(st)

@rpc("authority", "reliable")
func _s_church(st: Dictionary) -> void:
	church = st
	if main != null:
		main.coop_church_changed()

## A guest asks for the church as it stands (on walking in).
func ask_church() -> void:
	if not is_host:
		_c_ask_church.rpc_id(1)

@rpc("any_peer", "reliable")
func _c_ask_church() -> void:
	if is_host:
		_s_church.rpc_id(multiplayer.get_remote_sender_id(), church)
		_s_suggestions.rpc_id(multiplayer.get_remote_sender_id(), suggestions)

func suggest(key: String, label: String) -> void:
	if is_host:
		_suggest(1, key, label)
	else:
		_c_suggest.rpc_id(1, key, label)

@rpc("any_peer", "reliable")
func _c_suggest(key: String, label: String) -> void:
	if is_host:
		_suggest(_slot_of(multiplayer.get_remote_sender_id()), key, label)

func _suggest(slot: int, key: String, label: String) -> void:
	if slot == 0:
		return
	if String(suggestions.get(slot, "")) == key:
		suggestions.erase(slot)   # pointing at it again takes the suggestion back
		label = ""
	else:
		suggestions[slot] = key
	_s_suggestions.rpc(suggestions)
	if label != "":
		_s_note.rpc("%s suggests %s." % [slot_name(slot), label])

@rpc("authority", "call_local", "reliable")
func _s_suggestions(sg: Dictionary) -> void:
	suggestions = sg
	if main != null:
		main.coop_church_changed()

## The names of the players pointing at `key`.
func suggesters(key: String) -> Array:
	var o := []
	for sl in suggestions:
		if String(suggestions[sl]) == key:
			o.append(slot_name(int(sl)))
	return o

# ================================================================== the descent: lockstep at the screen level
## Host: the company sets out (`resume` carries on the saved descent). Every machine gets the same run and abbey.
func set_out(resume: bool) -> void:
	if not is_host:
		return
	_s_descent.rpc({"meta": Run.meta, "r": Run.r, "owners": owners, "resume": resume, "serial": 0})

@rpc("authority", "call_local", "reliable")
func _s_descent(pkg: Dictionary) -> void:
	_enter_run(pkg)

func _enter_run(pkg: Dictionary) -> void:
	if not is_host:
		_taking_meta = true
		Run.meta = pkg.meta
		_taking_meta = false
		Run.r = pkg.r
		owners = pkg.owners
	in_run = true
	run_checks = {}
	strokes = []
	suggestions = {}
	set_place("below")
	_tell_epic()
	main.coop_enter_run(int(pkg.serial), bool(pkg.get("resume", false)))
	_report_run.call_deferred()

## Host, at the map (before it is drawn or anything is rolled): bring in anyone waiting, as the run now stands.
func at_crossroads() -> void:
	if not is_host or not in_run or waiting.is_empty():
		return
	var pkg := {"meta": Run.meta, "r": Run.r.duplicate(true), "owners": owners, "resume": false, "serial": main.run_ui.serial, "map": true}
	for id in waiting:
		_s_join_run.rpc_id(id, pkg)
	waiting = []

@rpc("authority", "reliable")
func _s_join_run(pkg: Dictionary) -> void:
	_enter_run(pkg)

## The button `idx` on screen `serial` was pressed here. Checked against who may press it, then sent to the host.
func run_click(serial: int, idx: int, args: Array) -> void:
	if not main.run_ui.may_press(idx):
		main.run_ui.not_yours(idx)
		return
	clicks_sent += 1
	UiFeel.sent(serial, idx)
	if is_host:
		_host_click(1, serial, idx, args)
	else:
		_c_click.rpc_id(1, serial, idx, args)

@rpc("any_peer", "reliable")
func _c_click(serial: int, idx: int, args: Array) -> void:
	if is_host:
		_host_click(_slot_of(multiplayer.get_remote_sender_id()), serial, idx, args)

func _host_click(slot: int, serial: int, idx: int, args: Array) -> void:
	var ui: Node = main.run_ui
	if not in_run or in_fight or serial != ui.serial or idx < 0 or idx >= ui.perms.size():
		return   # too late: the screen has moved on (someone else's click came first)
	var who: int = ui.perms[idx]
	if not (who == 0 or who == slot or (slot == 1 and not present(who))):
		if slot != 1:
			_s_note.rpc_id(_peer_of(slot), "That choice is %s's." % slot_name(who))
		return
	_s_press.rpc(serial, idx, args)

@rpc("authority", "call_local", "reliable")
func _s_press(serial: int, idx: int, args: Array) -> void:
	if not in_run:
		return   # not down with the company (yet): brought in at the next crossroads
	var ui: Node = main.run_ui
	if serial != ui.serial or idx >= ui.acts.size():
		if not is_host:
			_c_lost_step.rpc_id(1)   # out of step: rejoin at the next crossroads
		return
	UiFeel.heard(serial, idx)
	(ui.acts[idx] as Callable).callv(args)
	_report_run.call_deferred()

## Every machine, after a press: a checksum of the run to the host, to catch machines falling out of step.
func _report_run() -> void:
	if not in_run or Run.r.is_empty() or in_fight:
		return
	var serial: int = main.run_ui.serial
	var h := run_checksum()
	if is_host:
		_note_run(1, serial, h)
	else:
		_c_run_check.rpc_id(1, serial, h)

static func run_checksum() -> int:
	var c := Run.r.duplicate(true)
	c.erase("fight")   # the saved fight blob is packed per machine
	c.erase("log")
	return JSON.stringify(c, "", true).hash()   # keys sorted: the order keys were added in can differ harmlessly

@rpc("any_peer", "reliable")
func _c_run_check(serial: int, h: int) -> void:
	if is_host:
		_note_run(_slot_of(multiplayer.get_remote_sender_id()), serial, h)

func _note_run(slot: int, serial: int, h: int) -> void:
	if not run_checks.has(serial):
		run_checks[serial] = {}
	run_checks[serial][slot] = h
	if run_checks[serial].has(1) and slot != 1 and run_checks[serial][1] != h:
		push_warning("co-op: %s out of step at screen %d" % [slot_name(slot), serial])
		_bring_back(slot)
	elif slot == 1:
		for s2 in run_checks[serial]:
			if int(s2) != 1 and run_checks[serial][s2] != h:
				_bring_back(int(s2))

@rpc("any_peer", "reliable")
func _c_lost_step() -> void:
	if is_host:
		_bring_back(_slot_of(multiplayer.get_remote_sender_id()))

func _bring_back(slot: int) -> void:
	var id := _peer_of(slot)
	if slot <= 1 or waiting.has(id):
		return
	waiting.append(id)
	_s_note.rpc("%s fell out of step and rejoins at the next crossroads." % slot_name(slot))

## The descent is over (home, or saved and left): every machine is back in the abbey; the host sends its abbey.
func run_over() -> void:
	if not in_run:
		return
	in_run = false
	in_fight = false
	strokes = []
	set_place("the garth")
	if is_host:
		send_abbey()
		_tell_epic()

# ------------------------------------------------------------------ the course drawn on the map
func stroke(pts: PackedVector2Array) -> void:
	if not in_run:
		return
	if is_host:
		_s_stroke.rpc(1, pts)
	else:
		_c_stroke.rpc_id(1, pts)

@rpc("any_peer", "reliable")
func _c_stroke(pts: PackedVector2Array) -> void:
	if is_host:
		_s_stroke.rpc(_slot_of(multiplayer.get_remote_sender_id()), pts)

@rpc("authority", "call_local", "reliable")
func _s_stroke(slot: int, pts: PackedVector2Array) -> void:
	strokes.append({"slot": slot, "at": String(Run.r.get("at", "")), "pts": pts})
	if main != null and main.run_ui != null:
		main.run_ui.map_strokes_changed()

## Wipes this player's own lines off the map.
func wipe_strokes() -> void:
	if is_host:
		_s_wipe.rpc(1)
	else:
		_c_wipe.rpc_id(1)

@rpc("any_peer", "reliable")
func _c_wipe() -> void:
	if is_host:
		_s_wipe.rpc(_slot_of(multiplayer.get_remote_sender_id()))

@rpc("authority", "call_local", "reliable")
func _s_wipe(slot: int) -> void:
	strokes = strokes.filter(func(s): return int(s.slot) != slot)
	if main != null and main.run_ui != null:
		main.run_ui.map_strokes_changed()

# ================================================================== the fight: one Ordo, Ready, lockstep rounds
## Every machine, as a descent's fight begins (they all begin it alike): the shared Ordo starts empty.
func fight_begun() -> void:
	in_fight = true
	plan_ver = 0
	ready_slots = []
	last_checks = {}
	fight_started.emit()

## Host: a player who joins mid-fight gets the fight as it stands, and the run around it.
func _send_fight(id: int) -> void:
	_s_join_fight.rpc_id(id, {"meta": Run.meta, "r": Run.r, "owners": owners, "serial": main.run_ui.serial,
		"s": main.s.duplicate(true), "enc": main.encounter_idx, "plan": main.plan.duplicate(true), "ver": plan_ver, "ready": ready_slots})

@rpc("authority", "reliable")
func _s_join_fight(snap: Dictionary) -> void:
	_taking_meta = true
	Run.meta = snap.meta
	_taking_meta = false
	Run.r = snap.r
	owners = snap.owners
	in_run = true
	in_fight = true
	plan_ver = int(snap.ver)
	ready_slots = snap.ready
	main.coop_join_fight(int(snap.serial), snap.s, int(snap.enc), snap.plan)
	fight_started.emit()

## A player's change to the Ordo. Host: checked and applied. Others: sent to the host.
func intent(i: Dictionary) -> void:
	intents_sent += 1
	if is_host:
		_apply(i, 1)
	else:
		_c_intent.rpc_id(1, i)

@rpc("any_peer", "reliable")
func _c_intent(i: Dictionary) -> void:
	if is_host:
		_apply(i, _slot_of(multiplayer.get_remote_sender_id()))

## Where a card sits in the Ordo now, by what it is (indexes move as others edit).
func _find(key: Dictionary) -> int:
	var plan: Array = main.plan
	for j in plan.size():
		var a: Dictionary = plan[j]
		if int(a.hero) == int(key.hero) and String(a.source) == String(key.source) and String(a.card) == String(key.card) and int(a.get("hand_index", -1)) == int(key.get("hand_index", -1)):
			return j
	return -1

static func key_of(a: Dictionary) -> Dictionary:
	return {"hero": int(a.hero), "source": String(a.source), "card": String(a.card), "hand_index": int(a.get("hand_index", -1))}

func _apply(i: Dictionary, slot: int) -> void:
	if not in_fight or main.resolving or slot == 0:
		return
	var s: Dictionary = main.s
	var ok := false
	applying = true
	match String(i.op):
		"queue":
			var a: Dictionary = i.a
			var h := Combat.find(s, int(a.hero))
			if not h.is_empty() and owner_of_hero(h) == slot and _find(key_of(a)) < 0:
				var n0: int = main.plan.size()
				main._queue(a)
				ok = main.plan.size() > n0
		"remove":
			var j := _find(i.key)
			if j >= 0 and owner_of_hero(Combat.find(s, int(main.plan[j].hero))) == slot:   # only a card's own player removes it
				main.remove_slot(j)
				ok = true
		"move":
			var j := _find(i.key)
			if j >= 0:   # anyone may reorder: the order is the shared puzzle
				main.move_slot(j, int(i.to))
				ok = true
	applying = false
	if ok:
		plan_ver += 1
		ready_slots = []   # a changed Ordo has to be agreed again
		_s_plan.rpc(main.plan, plan_ver, ready_slots)
	elif slot != 1:
		_s_refused.rpc_id(_peer_of(slot), String(i.op))

@rpc("authority", "reliable")
func _s_refused(op: String) -> void:
	main._hint({"remove": "Only that card's player can take it out of the Ordo.", "queue": "That card is not yours to play."}.get(op, "The host refused that change."))

@rpc("authority", "call_local", "reliable")
func _s_plan(p: Array, ver: int, rdy: Array) -> void:
	plan_ver = ver
	ready_slots = rdy
	if not is_host:
		main.plan = p
	main.coop_plan_changed()

func toggle_ready() -> void:
	var on := not ready_slots.has(my_slot)
	if is_host:
		_set_ready(1, on)
	else:
		_c_ready.rpc_id(1, on, plan_ver)

@rpc("any_peer", "reliable")
func _c_ready(on: bool, ver: int) -> void:
	if is_host and ver == plan_ver:   # a Ready for an Ordo that has since changed does not count
		_set_ready(_slot_of(multiplayer.get_remote_sender_id()), on)

func _set_ready(slot: int, on: bool) -> void:
	if on and not ready_slots.has(slot):
		ready_slots.append(slot)
	elif not on:
		ready_slots.erase(slot)
	_s_ready.rpc(ready_slots)
	_check_all_ready()

func _check_all_ready() -> void:
	if not is_host or not in_fight or main.resolving:
		return
	for p in players:
		if not ready_slots.has(int(p.slot)):
			return
	ready_slots = []
	_s_resolve.rpc(main.plan, plan_ver)

@rpc("authority", "call_local", "reliable")
func _s_ready(rdy: Array) -> void:
	ready_slots = rdy
	main.coop_refresh_ready()

@rpc("authority", "call_local", "reliable")
func _s_resolve(p: Array, ver: int) -> void:
	plan_ver = ver
	ready_slots = []
	main.plan = p
	resolve_ok = true
	main._commit()
	resolve_ok = false

## Every machine, after a round has played: report the state's checksum to the host.
func round_done() -> void:
	var h := checksum(main.s)
	# keyed by round, and apart for the fight's end: the last round reports twice under one round number otherwise
	var key := int(main.s.round) * 2 + (1 if String(main.s.get("outcome", "")) != "" else 0)
	if is_host:
		_note_check(1, key, h)
		for id in _pending_snapshot:
			_send_fight(id)
		_pending_snapshot = []
	else:
		_c_check.rpc_id(1, key, h)

static func checksum(s: Dictionary) -> int:
	var c := s.duplicate(true)
	c.erase("events")
	c.erase("log")
	c.erase("cstats")   # play-data counts, not game state
	return JSON.stringify(c, "", true).hash()   # keys sorted: the order keys were added in can differ harmlessly

@rpc("any_peer", "reliable")
func _c_check(rnd: int, h: int) -> void:
	if is_host:
		_note_check(_slot_of(multiplayer.get_remote_sender_id()), rnd, h)

func _note_check(slot: int, rnd: int, h: int) -> void:
	if not last_checks.has(rnd):
		last_checks[rnd] = {}
	last_checks[rnd][slot] = h
	# a machine whose fight no longer matches the host's is sent the host's fight as it stands, and plays on from it
	var mine = last_checks[rnd].get(1)
	if mine == null:
		return
	for sl in last_checks[rnd]:
		if int(sl) != 1 and last_checks[rnd][sl] != mine:
			push_warning("co-op: %s's fight differs from the host's in round %d; sending the host's" % [slot_name(int(sl)), rnd / 2])
			_s_note.rpc("%s's fight was set right from %s's." % [slot_name(int(sl)), slot_name(1)])
			last_checks[rnd][sl] = mine
			if main.resolving:
				_pending_snapshot.append(_peer_of(int(sl)))
			else:
				_send_fight(_peer_of(int(sl)))

## The fight is over on every machine (each sees the same outcome).
func fight_done() -> void:
	in_fight = false
	ready_slots = []
	last_checks = {}

# ------------------------------------------------------------------ presence on the descent's screens
## A card or button on a descent screen hovered here (Cole, 2026-12-08): everyone else sees it on their copy of the
## screen, so a player choosing a reward or an upgrade is watched choosing it.
func run_hover(sr: int, idx: int, on: bool) -> void:
	if not in_run or in_fight:
		return
	if is_host:
		_s_run_hover.rpc(1, sr, idx, on)
	else:
		_c_run_hover.rpc_id(1, sr, idx, on)

@rpc("any_peer", "unreliable_ordered")
func _c_run_hover(sr: int, idx: int, on: bool) -> void:
	if is_host:
		_s_run_hover.rpc(_slot_of(multiplayer.get_remote_sender_id()), sr, idx, on)

@rpc("authority", "call_local", "unreliable_ordered")
func _s_run_hover(slot: int, sr: int, idx: int, on: bool) -> void:
	if slot == my_slot or main == null or main.run_ui == null or not in_run:
		return
	main.run_ui.remote_hover(slot, sr, idx, on)

# ------------------------------------------------------------------ presence in a fight: hovering cards, pings, callouts
## The hand card a player's mouse is on, so the others see it lift in their greyed copy of that hand.
func hover(hero_id: int, idx: int, on: bool) -> void:
	if not session():
		return
	if is_host:
		_s_hover.rpc(1, hero_id, idx, on)
	else:
		_c_hover.rpc_id(1, hero_id, idx, on)

@rpc("any_peer", "unreliable_ordered")
func _c_hover(hero_id: int, idx: int, on: bool) -> void:
	if is_host:
		_s_hover.rpc(_slot_of(multiplayer.get_remote_sender_id()), hero_id, idx, on)

@rpc("authority", "call_local", "unreliable_ordered")
func _s_hover(slot: int, hero_id: int, idx: int, on: bool) -> void:
	if slot != my_slot and main != null and in_fight:
		main.coop_remote_hover(slot, hero_id, idx, on)

## A ping: kind "unit" (id), "slot" (Ordo index) or "card" (hero id * 100 + hand index).
func ping(kind: String, id: int) -> void:
	if is_host:
		_s_ping.rpc(1, kind, id)
	else:
		_c_ping.rpc_id(1, kind, id)

@rpc("any_peer", "reliable")
func _c_ping(kind: String, id: int) -> void:
	if is_host:
		_s_ping.rpc(_slot_of(multiplayer.get_remote_sender_id()), kind, id)

@rpc("authority", "call_local", "reliable")
func _s_ping(slot: int, kind: String, id: int) -> void:
	if main != null and in_fight:
		main.coop_show_ping(slot, kind, id)

func callout(i: int) -> void:
	if is_host:
		_s_call.rpc(1, i)
	else:
		_c_call.rpc_id(1, i)

@rpc("any_peer", "reliable")
func _c_call(i: int) -> void:
	if is_host:
		_s_call.rpc(_slot_of(multiplayer.get_remote_sender_id()), i)

@rpc("authority", "call_local", "reliable")
func _s_call(slot: int, i: int) -> void:
	if main != null and in_fight and i >= 0 and i < CALLOUTS.size():
		main.coop_show_callout(slot, CALLOUTS[i])
