class_name Coop
extends Node
## Co-op multiplayer (Cole, 2026-12-02; prototype). Up to 4 players share one company: each hero belongs to a player,
## everyone plans one Ordo from one vigour pool, and the round plays when every player is Ready.
##
## Host-authoritative lockstep over Godot's ENet multiplayer, direct connect by IP. The host holds the true Ordo:
## players send intents (queue, remove, move), the host checks them (anyone may reorder; only a card's own player may
## queue or remove it), applies them and sends the Ordo to everyone. When all are Ready the host sends "resolve" and
## every machine plays the round itself: combat is deterministic (one state dictionary, its own seeded rolls), so
## only plans cross the wire. Each machine then reports a checksum of the state; a mismatch is a desync and is shown.
## A player who joins mid-fight (or rejoins after a drop) is sent the whole state. A dropped player's heroes pass to
## the host until they return under the same name.
##
## This node lives at the same path on every machine (main's child "Coop"), which RPCs need.

signal roster_changed
signal fight_started
signal status(text: String)

const PORT := 24565
const MAX_PLAYERS := 4
const COLORS := [Color("9c3d2b"), Color("3f6a8a"), Color("62804f"), Color("a9822f")]   # player 1..4 inks

var main: Node
var peer: ENetMultiplayerPeer = null
var is_host := false
var my_slot := 0                 # 1..4 once connected
var my_name := "Player"
var players: Array = []          # [{peer, slot, name}]
var owners := {}                 # hero key -> slot, set in the lobby (heroes are keyed by calling in a company)
var in_fight := false
var applying := false            # true while the host applies an intent through main's own plan functions
var resolve_ok := false          # true while main plays a round the host told everyone to play
var plan_ver := 0
var ready_slots: Array = []
var encounter := 0
var away := {}                   # player name -> hero keys taken over by the host while they are gone
var _pending_snapshot: Array = []   # peers waiting for a state snapshot until the current round has played
var last_checks := {}            # round -> {slot: hash}, host only

# ------------------------------------------------------------------ connection
func host(name: String) -> String:
	leave()
	peer = ENetMultiplayerPeer.new()
	var err := peer.create_server(PORT, MAX_PLAYERS - 1)
	if err != OK:
		peer = null
		return "Could not open port %d (error %d). Another copy may be hosting already." % [PORT, err]
	multiplayer.multiplayer_peer = peer
	is_host = true
	my_name = name if name != "" else "Player 1"
	my_slot = 1
	players = [{"peer": 1, "slot": 1, "name": my_name}]
	_hook()
	roster_changed.emit()
	return ""

func join(ip: String, name: String) -> String:
	leave()
	peer = ENetMultiplayerPeer.new()
	var err := peer.create_client(ip if ip != "" else "127.0.0.1", PORT)
	if err != OK:
		peer = null
		return "Could not reach %s (error %d)." % [ip, err]
	multiplayer.multiplayer_peer = peer
	is_host = false
	my_name = name if name != "" else "Guest"
	_hook()
	status.emit("Knocking at %s..." % ip)
	return ""

func leave() -> void:
	if peer != null:
		peer.close()
	peer = null
	if multiplayer.multiplayer_peer != null and not (multiplayer.multiplayer_peer is OfflineMultiplayerPeer):
		multiplayer.multiplayer_peer = OfflineMultiplayerPeer.new()
	players = []
	in_fight = false
	is_host = false
	my_slot = 0
	ready_slots = []

func connected() -> bool:
	return peer != null and (is_host or my_slot > 0)

func _hook() -> void:
	for pair in [[multiplayer.peer_connected, _on_peer_connected], [multiplayer.peer_disconnected, _on_peer_disconnected],
			[multiplayer.connected_to_server, _on_connected], [multiplayer.server_disconnected, _on_server_gone],
			[multiplayer.connection_failed, _on_failed]]:
		if not (pair[0] as Signal).is_connected(pair[1]):
			(pair[0] as Signal).connect(pair[1])

func _on_connected() -> void:
	_c_hello.rpc_id(1, my_name)

func _on_failed() -> void:
	status.emit("No answer. Check the address, and that the host's port %d is open." % PORT)
	leave()

func _on_server_gone() -> void:
	status.emit("The host has gone. The fellowship is broken.")
	var was := in_fight
	leave()
	if was and main != null:
		main.coop_lost()

func _on_peer_connected(_id: int) -> void:
	pass   # a newcomer says hello first; nothing is sent until then

func _on_peer_disconnected(id: int) -> void:
	if not is_host:
		return
	for p in players.duplicate():
		if int(p.peer) == id:
			players.erase(p)
			# the host takes the dropped player's heroes until they return under the same name
			var keys := []
			for k in owners:
				if int(owners[k]) == int(p.slot):
					keys.append(k)
					owners[k] = 1
			away[String(p.name)] = keys
			ready_slots.erase(int(p.slot))
			_s_roster.rpc(players, owners)
			if in_fight:
				_s_note.rpc("%s has gone; the host takes their heroes." % p.name)
				_s_ready.rpc(ready_slots)
				_check_all_ready()

# ------------------------------------------------------------------ lobby
@rpc("any_peer", "reliable")
func _c_hello(name: String) -> void:
	if not is_host:
		return
	var id := multiplayer.get_remote_sender_id()
	var used := players.map(func(p): return int(p.slot))
	var slot := 0
	for s in range(1, MAX_PLAYERS + 1):
		if not used.has(s):
			slot = s
			break
	if slot == 0:
		peer.disconnect_peer(id)
		return
	players.append({"peer": id, "slot": slot, "name": name})
	# a returning player gets their heroes back
	for k in away.get(name, []):
		owners[k] = slot
	away.erase(name)
	_s_welcome.rpc_id(id, slot)
	_s_roster.rpc(players, owners)
	if in_fight:
		if main.resolving:
			_pending_snapshot.append(id)   # sent once the round in play has finished
		else:
			_send_snapshot(id)
		_s_note.rpc("%s joins the company." % name)

@rpc("authority", "reliable")
func _s_welcome(slot: int) -> void:
	my_slot = slot
	status.emit("Joined as player %d." % slot)

@rpc("authority", "call_local", "reliable")
func _s_roster(list: Array, own: Dictionary) -> void:
	players = list
	owners = own
	roster_changed.emit()
	if in_fight and main != null:
		main.coop_owners_changed()

## Lobby: the host assigns a hero (by calling key) to a player slot.
func assign(key: String, slot: int) -> void:
	if not is_host:
		return
	owners[key] = slot
	_s_roster.rpc(players, owners)

func slot_name(slot: int) -> String:
	for p in players:
		if int(p.slot) == slot:
			return String(p.name)
	return "Player %d" % slot

func owner_of_hero(h: Dictionary) -> int:
	return int(owners.get(String(h.get("key", "")), 1))

func owns(h: Dictionary) -> bool:
	return owner_of_hero(h) == my_slot

# ------------------------------------------------------------------ the fight
## Host: start a fight from the gauntlet room `idx` with the company `party`. Everyone builds the same state.
func start_fight(idx: int, party: Array, seed: int) -> void:
	if not is_host:
		return
	for k in party:
		if not owners.has(k):
			owners[k] = 1
	var s := Combat.new_state(party, Data.ENCOUNTERS[idx].enemies, seed)
	Combat.start_round(s)
	encounter = idx
	plan_ver = 0
	ready_slots = []
	_s_roster.rpc(players, owners)
	_s_start.rpc({"s": s, "enc": idx, "plan": [], "ver": 0, "ready": []})

func _send_snapshot(id: int) -> void:
	_s_start.rpc_id(id, {"s": main.s.duplicate(true), "enc": encounter, "plan": main.plan.duplicate(true), "ver": plan_ver, "ready": ready_slots})

@rpc("authority", "call_local", "reliable")
func _s_start(snap: Dictionary) -> void:
	in_fight = true
	encounter = int(snap.enc)
	plan_ver = int(snap.ver)
	ready_slots = snap.ready
	main.coop_begin(snap.s, encounter, snap.plan)
	fight_started.emit()

## A player's change to the Ordo. Host: checked and applied. Others: sent to the host.
var intents_sent := 0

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

func _slot_of(peer_id: int) -> int:
	for p in players:
		if int(p.peer) == peer_id:
			return int(p.slot)
	return 0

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
	elif slot == 1:
		pass
	else:
		_s_refused.rpc_id(_peer_of(slot), String(i.op))

func _peer_of(slot: int) -> int:
	for p in players:
		if int(p.slot) == slot:
			return int(p.peer)
	return 1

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

# ------------------------------------------------------------------ Ready, resolution, checksums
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
	if is_host:
		_note_check(1, int(main.s.round), h)
		for id in _pending_snapshot:
			_send_snapshot(id)
		_pending_snapshot = []
	else:
		_c_check.rpc_id(1, int(main.s.round), h)

static func checksum(s: Dictionary) -> int:
	var c := s.duplicate(true)
	c.erase("events")
	c.erase("log")
	return var_to_str(c).hash()

@rpc("any_peer", "reliable")
func _c_check(rnd: int, h: int) -> void:
	if is_host:
		_note_check(_slot_of(multiplayer.get_remote_sender_id()), rnd, h)

func _note_check(slot: int, rnd: int, h: int) -> void:
	if not last_checks.has(rnd):
		last_checks[rnd] = {}
	last_checks[rnd][slot] = h
	var vals: Array = last_checks[rnd].values()
	for v in vals:
		if v != vals[0]:
			_s_note.rpc("Desync in round %d: the machines no longer agree. Please report it." % rnd)
			push_warning("co-op desync in round %d: %s" % [rnd, str(last_checks[rnd])])
			break

@rpc("authority", "call_local", "reliable")
func _s_note(text: String) -> void:
	status.emit(text)
	if main != null and in_fight:
		main.coop_note(text)

# ------------------------------------------------------------------ presence: hovering cards, pings, callouts
## The hand card a player's mouse is on, so the others see it lift in their greyed copy of that hand.
func hover(hero_id: int, idx: int, on: bool) -> void:
	if not connected():
		return
	if is_host:
		_relay_hover(1, hero_id, idx, on)
	else:
		_c_hover.rpc_id(1, hero_id, idx, on)

@rpc("any_peer", "unreliable_ordered")
func _c_hover(hero_id: int, idx: int, on: bool) -> void:
	if is_host:
		_relay_hover(_slot_of(multiplayer.get_remote_sender_id()), hero_id, idx, on)

func _relay_hover(slot: int, hero_id: int, idx: int, on: bool) -> void:
	_s_hover.rpc(slot, hero_id, idx, on)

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

const CALLOUTS := ["I'll Block", "Save vigour", "Conjunction here", "Go ahead"]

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

## The fight is over on every machine (each sees the same outcome); back to the lobby.
func fight_done() -> void:
	in_fight = false
	ready_slots = []
	last_checks = {}
