extends SceneTree
# Co-op over the network (prototype, 2026-12-02): run two copies on one machine, one as host, one as client.
#   godot --headless --path . --script res://tests/coop_test.gd -- host
#   godot --headless --path . --script res://tests/coop_test.gd -- client
# They share a fight for ROUNDS rounds: each queues a card for its own hero, the client tries to take the host's card
# out of the Ordo (refused), both press Ready, and after every round the host compares state checksums.
const ROUNDS := 3
var fails := 0
var m
var role := "host"
var notes: Array = []

func ok(c: bool, what: String) -> void:
	print("[%s] %s %s" % [role, "ok  " if c else "FAIL", what])
	if not c:
		fails += 1

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_" + (OS.get_cmdline_user_args()[0] if OS.get_cmdline_user_args().size() > 0 else "host")
	role = OS.get_cmdline_user_args()[0] if OS.get_cmdline_user_args().size() > 0 else "host"
	Engine.time_scale = 8.0
	root.size = Vector2i(1600, 1000)
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	m.coop.status.connect(func(t): notes.append(t))
	if role == "host":
		await _host()
	else:
		await _client()
	print("[%s] FAILS: %d" % [role, fails])
	quit()

func _wait(cond: Callable, secs: float) -> bool:
	var t := 0.0
	while not cond.call() and t < secs:
		await process_frame
		t += get_root().get_process_delta_time() if false else 1.0 / 60.0
	return cond.call()

func _frames(n: int) -> void:
	for k in n:
		await process_frame

## Queue the first playable card of the first hero this player owns.
func _queue_one() -> bool:
	for h in m.s.heroes:
		if not m.owns_hero(h.id):
			continue
		for i in h.hand.size():
			var c: Dictionary = Data.CARDS[h.hand[i]]
			if c.target in ["enemy", "self"] and c.cost >= 0 and c.cost <= m.energy_left():
				var n0: int = m.plan.size()
				m.on_card_clicked(h.id, i)
				if not m.targeting.is_empty() and not m.valid_targets.is_empty():
					m.on_unit_clicked(m.valid_targets[0])
				return await _wait(func(): return m.plan.size() > n0, 10.0)
	return false

func _mine_in_plan() -> int:
	return m.plan.filter(func(a): return m.owns_hero(a.hero)).size()

func _host() -> void:
	ok(m.coop.host("Ann") == "", "hosts on port %d" % Coop.PORT)
	ok(await _wait(func(): return m.coop.players.size() == 2, 30.0), "the client joins")
	m.coop.assign("duelist", 2)
	m.coop.start_fight(Data.GAUNTLET[0], ["bulwark", "duelist", "elementalist"], 777)
	ok(await _wait(func(): return m.coop.in_fight, 5.0), "the fight starts")
	for r in ROUNDS:
		if m.s.outcome != "":
			break
		var rnd: int = m.s.round
		for h in m.s.heroes:
			if m.owns_hero(h.id):
				m.coop.hover(h.id, 1, true)   # the client should see this card lift in its greyed copy
				break
		await _frames(30)
		ok(await _queue_one(), "round %d: host queues a card for its own hero" % rnd)
		ok(await _wait(func(): return m.plan.size() >= 2, 15.0), "round %d: the client's card reaches the host's Ordo" % rnd)
		var others: Array = m.plan.filter(func(a): return not m.owns_hero(a.hero))
		ok(others.size() >= 1, "round %d: the Ordo holds both players' cards" % rnd)
		# the host may not take the client's card out
		var n0: int = m.plan.size()
		m.remove_slot(m.plan.find(others[0]))
		await _frames(10)
		ok(m.plan.size() == n0, "round %d: a card can only be removed by its own player" % rnd)
		await _wait(func(): return m.coop.ready_slots.has(2), 15.0)
		m._commit()   # Ready
		ok(await _wait(func(): return m.s.round > rnd or m.s.outcome != "", 60.0), "round %d plays once both are ready" % rnd)
		await _wait(func(): return m.coop.last_checks.get(rnd + 1, {}).size() == 2 or m.s.outcome != "", 15.0)
		var checks: Dictionary = m.coop.last_checks.get(rnd + 1, {})
		ok(checks.size() == 2 and checks.values()[0] == checks.values()[1], "round %d: both machines hold the same state (%s)" % [rnd, str(checks)])
		if r == 0:
			ok(await _wait(func(): return m.coop.players.size() == 1, 30.0), "notices the client drop out")
			ok(int(m.coop.owners.get("duelist", 0)) == 1, "takes the dropped player's hero")
			ok(await _wait(func(): return m.coop.players.size() == 2, 40.0), "the client rejoins")
			ok(int(m.coop.owners.get("duelist", 0)) == 2, "gives the hero back to the returning player")
	ok(not notes.any(func(t): return String(t).begins_with("Desync")), "no desync reported")
	await _frames(30)
	m.coop.leave()

func _client() -> void:
	var err: String = m.coop.join("127.0.0.1", "Bo")
	ok(err == "", "connects")
	ok(await _wait(func(): return m.coop.in_fight, 40.0), "is sent into the host's fight")
	ok(m.coop.my_slot == 2, "is player 2")
	for r in ROUNDS:
		if m.s.outcome != "":
			break
		var rnd: int = m.s.round
		# the host's hero cannot be played from here
		var hostile := -1
		for h in m.s.heroes:
			if not m.owns_hero(h.id):
				hostile = h.id
		var sent: int = m.coop.intents_sent
		if hostile >= 0:
			m.on_card_clicked(hostile, 0)
			await _frames(5)
		ok(m.coop.intents_sent == sent and m.targeting.is_empty(), "round %d: another player's hero's cards cannot be played" % rnd)
		ok(await _queue_one(), "round %d: client queues a card for its own hero" % rnd)
		if r == 0 and OS.get_environment("SHOT") != "":
			m.coop.callout(1)
			await _frames(20)
			root.get_viewport().get_texture().get_image().save_png(OS.get_environment("SHOT"))
		await _wait(func(): return m.plan.size() >= 2, 15.0)
		await _frames(5)
		m._commit()   # Ready
		ok(await _wait(func(): return m.s.round > rnd or m.s.outcome != "", 60.0), "round %d plays" % rnd)
		if r == 0:
			# drop out and come back mid-fight: the state is sent again and the hero comes back
			await _frames(20)
			m.coop.leave()
			await _frames(60)
			m.coop.join("127.0.0.1", "Bo")
			ok(await _wait(func(): return m.coop.in_fight and m.coop.my_slot > 0, 40.0), "rejoins the fight in progress")
			await _frames(20)
			var mine := 0
			for h in m.s.heroes:
				if m.owns_hero(h.id):
					mine += 1
			ok(mine == 1, "has its hero back after rejoining")
	await _wait(func(): return m.coop.peer == null, 30.0)
