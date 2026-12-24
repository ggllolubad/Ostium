extends SceneTree
# Co-op over the network (2026-12-02): two copies on one machine, one hosting its abbey, one walking in as a guest.
#   godot --headless --path . --script res://tests/coop_test.gd -- host
#   godot --headless --path . --script res://tests/coop_test.gd -- client
# The abbey: the guest changes the company at the cross and the host sees it, and the other way round; the host gives
# a hero to the guest. The descent: the host sets out, both machines draw the same map, the host walks into a fight,
# both plan one Ordo and press Ready, both take the spoils (each for their own heroes, refused for the other's), the
# guest drops out and is brought back in at the next crossroads, and the host saves and leaves. Every screen's run
# checksum must agree, the guest's own saves must be untouched, and leaving gives the guest its own abbey back.
var fails := 0
var m
var role := "host"
var notes: Array = []

func ok(c: bool, what: String) -> void:
	print("[%s] %s %s" % [role, "ok  " if c else "FAIL", what])
	if not c:
		fails += 1

func _initialize() -> void:
	role = OS.get_cmdline_user_args()[0] if OS.get_cmdline_user_args().size() > 0 else "host"
	SaveIO.dir = "user://test_saves_coop_" + role
	for f in ["meta.json", "run.json", "meta.json.bak", "run.json.bak"]:
		if SaveIO.exists(SaveIO.path(f)):
			SaveIO.remove(SaveIO.path(f))
	for e in Data.ENCOUNTERS:
		e["room"] = "belfry"   # a room whose floor is drawn: the end of the fight is the same screen every time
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
	# by the clock as well as by frames: on a busy machine one copy can run hundreds of frames while the other runs none
	var t := 0.0
	var t0 := Time.get_ticks_msec()
	while not cond.call() and (t < secs or Time.get_ticks_msec() - t0 < secs * 2000.0):
		await process_frame
		t += 1.0 / 60.0
	return cond.call()

func _frames(n: int) -> void:
	var t0 := Time.get_ticks_msec()
	for k in n:
		await process_frame
	while Time.get_ticks_msec() - t0 < n * 50:
		await process_frame

## Queue a playable card of the first hero this player owns: a blow if there is one, else a card for the hero.
func _queue_one() -> bool:
	return await _queue_kind(["enemy"]) or await _queue_kind(["self"])

func _queue_kind(kinds: Array) -> bool:
	for h in m.s.heroes:
		if h.dead or not m.owns_hero(h.id):
			continue
		for i in h.hand.size():
			var c: Dictionary = Data.CARDS[h.hand[i]]
			if c.target in kinds and c.cost >= 0 and c.cost <= m.energy_left():
				var n0: int = m.plan.size()
				m.on_card_clicked(h.id, i)
				if not m.targeting.is_empty() and not m.valid_targets.is_empty():
					m.on_unit_clicked(m.valid_targets[0])
				return await _wait(func(): return m.plan.size() > n0, 10.0)
	return false

## The fight, on both machines alike: every foe is brought to 1 HP without a shield (the same change on both, so the checksums still
## agree), each player queues a card for their own hero, and both press Ready, until the fight is won.
func _fight() -> void:
	var rounds := 0
	while m.s.outcome == "" and rounds < 8:
		await _wait(func(): return not m.resolving, 60.0)   # the round counts up while its last events still play: nothing can be queued or agreed till then
		if m.s.outcome != "":
			break
		for e in m.s.enemies:
			if not e.dead:
				e.hp = 1
				for k in ["armor", "plate", "block", "ward"]:   # some fights bring a foe whose armour drinks a starting hero's whole blow, every round
					e[k] = 0
		var rnd: int = m.s.round
		var mine := await _queue_one()
		if rounds == 0:
			ok(mine, "queues a card for its own hero in the shared Ordo")
		await _wait(func(): return m.plan.size() >= 2 or m.s.outcome != "", 15.0)
		var said := str(m.plan.map(func(q): return "%s:%s>%s" % [q.get("hero", "?"), q.get("card", q.get("kit", "?")), q.get("target", "?")]))
		await _frames(5)
		var t0 := Time.get_ticks_msec()
		# Ready, and again if the other player's card came after it (a changed Ordo has to be agreed again). Never pressed
		# twice in a row: a second press takes it back, and the two players then miss each other round after round.
		while m.s.round == rnd and m.s.outcome == "" and Time.get_ticks_msec() - t0 < 90000:
			if not m.resolving and not m.coop.ready_slots.has(m.coop.my_slot):
				m._commit()
			await _frames(10)
		rounds += 1
		print("[%s] round %d (now %d, %.1f s): queued %s, plan %s, ready %s, resolving %s, outcome '%s', foes %s" % [role, rnd, m.s.round, (Time.get_ticks_msec() - t0) / 1000.0, mine,
			said, m.coop.ready_slots, m.resolving, m.s.outcome, m.s.enemies.map(func(e): return "%s hp %s%s" % [e.id, e.hp, " dead" if e.dead else ""])])
	ok(m.s.outcome == "victory", "the fight is won together")

## The spoils after the fight: each machine presses only what is its own; the other waits.
func _spoils() -> void:
	var ui = m.run_ui
	var refused := false
	var picked := false
	var t := 0.0
	while not Run.r.pending.is_empty() and t < 60.0:
		var sr: int = ui.serial
		var pressed := false
		for i in ui.tags.size():
			var tg := String(ui.tags[i])
			if not (tg.begins_with("card:") or tg.begins_with("btn:")):
				continue
			if ui.may_press(i):
				if role == "client" and tg.begins_with("card:"):
					await _frames(80)   # let the host try (and be refused) first
				m.coop.run_click(sr, i, [])
				pressed = true
				if tg.begins_with("card:"):
					picked = true
				break
			elif tg.begins_with("card:") and not refused:
				var n0: int = m.coop.clicks_sent
				m.coop.run_click(sr, i, [])
				refused = m.coop.clicks_sent == n0
		if pressed:
			await _wait(func(): return ui.serial != sr, 10.0)
		else:
			await _frames(6)
			t += 0.1
	await _frames(20)
	ok(Run.r.pending.is_empty(), "every spoil is taken or passed")
	ok(picked, "picks a card for its own hero")
	ok(refused, "cannot pick a card for the other player's hero")

## While the guest still has cards to choose, the host's Press on must leave them lying.
func _try_press_on() -> void:
	var hers: Array = Run.r.pending.filter(func(p): return p.has("hero") and m.coop.owner_of_hero(Run.r.heroes[p.hero]) == 2)
	if hers.is_empty():
		return
	m.run_ui.press("btn:Press on")
	ok(Run.r.pending.has(hers[0]), "the host cannot go on over the guest's cards")

## Screenshots for review when SHOTS names a folder (run under xvfb with a real renderer).
func _shot(name: String) -> void:
	var d := OS.get_environment("SHOTS")
	if d == "":
		return
	await _frames(40)
	root.get_viewport().get_texture().get_image().save_png("%s/%s_%s.png" % [d, role, name])

func _labels(n: Node) -> Array:
	var o := []
	for c in n.get_children():
		if c is Label:
			o.append(String(c.text))
	return o

func _checks_agree() -> bool:
	var any := false
	for sr in m.coop.run_checks:
		var c: Dictionary = m.coop.run_checks[sr]
		if c.size() >= 2:
			any = true
			var v: Array = c.values()
			for x in v:
				if x != v[0]:
					print("  screen %d differs: %s" % [sr, str(c)])
					return false
	return any

func _host() -> void:
	ok(m.coop.host("Ann") == "", "opens the abbey's gate on port %d" % Coop.PORT)
	m.hub.title_ui.queue_free()
	m.hub.title_ui = null
	m.hub._set_pan(0.0)
	m.hub.enter()
	ok(await _wait(func(): return m.coop.players.size() == 2, 30.0), "a companion comes through the gate")
	var party: Array = Abbey.party_heroes()
	ok(party.size() >= 2, "the company at the cross has heroes")
	m.coop.assign(Coop.tag_of(party[1]), 2)
	ok(m.coop.missing_heroes().is_empty(), "every player has a hero")
	await _shot("garth")
	m.hub.open_panel("company")
	await _shot("cross")
	m.hub.close_panel()
	# the guest moves the rearmost hero to the front at the cross
	var last_id := int(party[party.size() - 1].id)
	ok(await _wait(func(): return int(Run.meta.party[0]) == last_id, 20.0), "the guest's change at the cross reaches the host's abbey")
	ok(int(SaveIO.read_json(Run.meta_path()).party[0]) == last_id, "and the host's save")
	await _frames(30)
	# the host moves the new rearmost hero to the front; the guest must see it
	var p2: Array = Run.meta.party
	Abbey.move_party(int(p2[p2.size() - 1]), 0)
	await _frames(60)
	# the host prepares in the church; the guest, standing there too, suggests a shape
	m.open_church()
	m.run_ui.hub_world = "drowned"
	m.run_ui.show_prepare()
	ok(await _wait(func(): return String(m.coop.suggestions.get(2, "")) == "shape:road", 30.0), "the guest's suggestion reaches the host")
	await _frames(10)
	ok(_labels(m.run_ui.screen).any(func(t): return t == "Suggested by Bo"), "and is marked on the host's writ")
	await _frames(40)
	m.run_ui.hub_obj = "hunt"
	m.run_ui._begin_run()
	ok(await _wait(func(): return m.coop.in_run and not Run.r.is_empty(), 10.0), "the company sets out")
	ok(await _wait(func(): return m.coop.run_checks.get(m.run_ui.serial, {}).size() == 2, 20.0), "the guest reports the map")
	ok(_checks_agree(), "both machines hold the same descent")
	# the page on first entering a world (Tale): the host turns it for both
	ok(Tale.owes("arrive") and m.run_ui.press("btn:Go in"), "the host turns the arrival's page")
	ok(await _wait(func(): return m.run_ui.screen_kind == "map" and m.coop.run_checks.get(m.run_ui.serial, {}).size() == 2, 20.0), "and both come to the map")
	ok(_checks_agree(), "the same map")
	if OS.get_environment("SHOTS") != "":
		var pts := PackedVector2Array()
		var x := 300.0
		for k in 40:
			x += 8.0 + 10.0 * abs(sin(k * 0.7))   # a hand speeds up and slows down
			pts.append(Vector2(x, 520 + sin(k * 0.3) * 70 + randf_range(-2, 2)))
		m.coop.stroke(pts)
		await _shot("map")
	# into the first fight on the road
	var nid := ""
	for id in Run.next_nodes():
		if Run.node(id).type == "combat":
			nid = id
	ok(nid != "", "a fight lies ahead")
	ok(m.run_ui.press("node:" + nid), "the host chooses the room")
	ok(await _wait(func(): return m.coop.in_fight, 10.0), "both walk into the fight")
	await _fight()
	ok(await _wait(func(): return not m.coop.in_fight and m.run_ui.visible, 20.0), "the spoils screen follows")
	ok(m.run_ui.spoils != null, "it is the floor of the room")   # the cards lie there at once, one hero's at a time
	_try_press_on()
	await _spoils()
	ok(await _wait(func(): return m.coop.run_checks.get(m.run_ui.serial, {}).size() == 2, 20.0), "the guest is on the same screen")
	ok(_checks_agree(), "every screen's run checksum agrees")
	# the guest drops out; brought back in at the next crossroads
	ok(await _wait(func(): return m.coop.players.size() == 1, 30.0), "notices the guest leave")
	ok(await _wait(func(): return m.coop.players.size() == 2, 40.0), "the guest knocks again")
	ok(int(m.coop.owners.get(Coop.tag_of(party[1]), 0)) == 2, "gives the hero back to the returning player")
	ok(m.coop.waiting.size() == 1, "the guest waits for the next crossroads")
	m.run_ui.press("btn:The company")
	await _frames(20)
	m.run_ui.press("btn:Back")
	ok(await _wait(func(): return m.coop.waiting.is_empty(), 5.0), "the map brings the guest down")
	await _frames(60)
	ok(await _wait(func(): return m.coop.run_checks.get(m.run_ui.serial, {}).size() == 2, 20.0), "the guest is on the host's screen again")
	ok(_checks_agree(), "and holds the same descent")
	var bad := notes.filter(func(t): return String(t).contains("out of step") or String(t).contains("set right"))
	ok(bad.is_empty(), "no machine fell out of step %s" % str(bad))
	# save and leave: everyone home
	ok(m.run_ui.press("btn:Save and leave"), "the host saves and leaves")
	ok(await _wait(func(): return not m.coop.in_run, 5.0), "the company is home")
	ok(SaveIO.exists(Run.run_path()), "the descent is saved on the host")
	await _wait(func(): return m.coop.players.size() == 1, 30.0)
	m.coop.leave()

func _client() -> void:
	ok(m.coop.join("127.0.0.1", "Bo") == "", "knocks at the gate")
	ok(await _wait(func(): return m.coop.my_slot == 2 and Run.guest, 40.0), "is let in as player 2")
	ok(await _wait(func(): return m.coop.owners.values().has(2), 10.0), "is given a hero")
	var party: Array = Run.meta.party.duplicate()
	var last_id := int(party[party.size() - 1])
	Abbey.move_party(last_id, 0)
	ok(await _wait(func(): return m.coop.meta_ver >= 2 and int(Run.meta.party[0]) == last_id, 10.0), "the host takes the change")
	var new_last := int(Run.meta.party[Run.meta.party.size() - 1])
	ok(await _wait(func(): return int(Run.meta.party[0]) == new_last, 20.0), "sees the host's change at the cross")
	# into the church while the host prepares: the same writ, and a click suggests
	m.open_church()
	ok(await _wait(func(): return String(m.coop.church.get("page", "")) == "prepare", 30.0), "sees the host's preparations in the church")
	await _frames(20)
	var road: Button = null
	for b in m.run_ui.screen.get_children():
		if b is Button and String(b.tooltip_text).begins_with("Suggest this") and String(b.tooltip_text).contains("The Long Road"):
			road = b
	ok(road != null, "the shapes are there to suggest")
	if road != null:
		road.pressed.emit()
	var descend: Button = null
	for b in m.run_ui.screen.get_children():
		if b is Button and b.text == "Descend":
			descend = b
	ok(descend != null and String(descend.tooltip_text).begins_with("Suggest this"), "Descend only suggests setting out")
	await _shot("church")
	ok(await _wait(func(): return m.coop.in_run and not Run.r.is_empty(), 40.0), "goes down with the company")
	ok(await _wait(func(): return m.coop.in_fight, 30.0), "walks into the fight the host chose")
	await _fight()
	ok(await _wait(func(): return not m.coop.in_fight and m.run_ui.visible, 20.0), "sees the spoils screen")
	await _shot("after_fight")
	var n0: int = m.coop.clicks_sent
	m.run_ui.press("btn:Press on")
	ok(m.coop.clicks_sent == n0, "cannot move the company on")
	await _wait(func(): return not Run.r.pending.is_empty() or m.run_ui.tags.any(func(t): return String(t).begins_with("node:")), 20.0)
	await _spoils()
	await _frames(60)
	# drop out and knock again
	m.coop.leave()
	m.coop_lost()   # as the Leave button does: home to the title
	ok(not Run.guest and Run.r.is_empty(), "leaving gives back its own abbey")
	await _frames(60)
	m.coop.join("127.0.0.1", "Bo")
	ok(await _wait(func(): return m.coop.my_slot > 0, 40.0), "is let in again")
	ok(await _wait(func(): return m.coop.in_run and m.run_ui.visible, 40.0), "is brought down at the next crossroads")
	await _wait(func(): return not m.coop.in_run, 60.0)
	ok(not m.coop.in_run, "comes home with the company")
	ok(not SaveIO.exists(Run.run_path()), "the guest's own saves are untouched")
	await _wait(func(): return m.coop.peer == null or m.coop.players.size() == 0, 5.0)
	m.coop.leave()
	ok(not Run.guest, "back in its own abbey")
