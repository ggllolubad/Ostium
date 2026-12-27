extends SceneTree
# The gate of a co-op abbey (2026-12-26): who is let in, who is turned away and what they are told. Two copies:
#   godot --headless --path . --script res://tests/gate_test.gd -- host <address|name> <folder both can read>
#   godot --headless --path . --script res://tests/gate_test.gd -- client <address|name> <the same folder>
# "address" is ENet on this machine and runs in the release gate. "name" goes through Epic's servers: it needs the
# plugin (tools/eos/install.py), the internet, and another HOME for the client, since a computer signs in as itself.
var fails := 0
var m
var role := "host"
var route := "address"
var dir := "/tmp"
var notes: Array = []

func ok(c: bool, what: String) -> void:
	print("[%s] %s %s" % [role, "ok  " if c else "FAIL", what])
	if not c:
		fails += 1

func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	role = a[0]
	route = a[1] if a.size() > 1 else route
	dir = a[2] if a.size() > 2 else dir
	SaveIO.dir = "user://test_saves_gate_" + role
	for f in ["meta.json", "run.json", "meta.json.bak", "run.json.bak"]:
		if SaveIO.exists(SaveIO.path(f)):
			SaveIO.remove(SaveIO.path(f))
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	m.coop.status.connect(func(t): notes.append(t); print("[%s]   says: %s" % [role, t]))
	for k in ["coop_id", "coop_rules_open", "coop_rules_private", "coop_companions"]:
		UiStyle.settings.erase(k)
	Coop.test_ask = true
	if role == "host":
		_plain()
		await _host()
	else:
		await _client()
	print("[%s] FAILS: %d" % [role, fails])
	quit()

func _wait(cond: Callable, secs: float) -> bool:
	var t0 := Time.get_ticks_msec()
	while not cond.call() and Time.get_ticks_msec() - t0 < secs * 1000.0:
		await process_frame
	return cond.call()

func _said(part: String) -> bool:
	return notes.any(func(t): return String(t).contains(part))

## One side leaves word for the other in a file, so that neither runs ahead.
func _word(w: String, text := "x") -> void:
	var f := FileAccess.open(dir.path_join("gate_" + w), FileAccess.WRITE)
	f.store_string(text)
	f.close()

func _heard(w: String) -> String:
	await _wait(func(): return FileAccess.file_exists(dir.path_join("gate_" + w)) and FileAccess.get_file_as_string(dir.path_join("gate_" + w)) != "", 90.0)
	return FileAccess.get_file_as_string(dir.path_join("gate_" + w))

## What needs no second copy.
func _plain() -> void:
	ok(EpicLink.plain_tag(" Nell  of Wick # 0412 ") == "nell of wick#0412", "a tag is read whatever its spaces and capitals")
	ok(["Nell", "#0412", "Nell#41", "Nell#-412", "Nell#04x2"].all(func(t): return EpicLink.plain_tag(t) == ""), "what is no tag is not taken for one")
	ok(EpicLink.figures_of("0002ab") == EpicLink.figures_of("0002ab") and EpicLink.figures_of("0002ab").length() == 4, "one player always has the same four figures")
	ok(Coop.clean_name("  [b]An\nn#1[/b] and a very long name ") == "bAnn1/b and a very", "a name carries no line breaks, tags or brackets")
	var old := {"commit": "a", "built": "2026-12-20T10:00:00Z"}
	var new := {"commit": "b", "built": "2026-12-26T10:00:00Z"}
	ok(Coop.build_gap(old, old) == "", "one build plays with itself")
	ok(Coop.build_gap(new, old).begins_with("Your Ostium is older"), "an old guest is told to update")
	ok(Coop.build_gap(old, new).begins_with("Their Ostium is older"), "an old host is the one to update")
	ok(Coop.hidden_id().length() == 32 and Coop.hidden_id() == Coop.hidden_id(), "the hidden id is kept")

func _open() -> String:
	return m.coop.host("Ann") if route == "address" else await m.coop.host_online("Ann")

func _host() -> void:
	ok(await _open() == "", "opens the gate by %s" % route)
	_word("open", m.coop.my_tag if route == "name" else "127.0.0.1")
	ok(route == "address" or EpicLink.plain_tag(m.coop.my_tag).begins_with("ann#"), "stands under a name tag: %s" % m.coop.my_tag)
	await _heard("turned_away")
	ok(m.coop.players.size() == 1, "another build is not let in")
	_word("now_same")
	if true:   # a private gate: the host is asked
		ok(await _wait(func(): return m.coop.knocks.size() == 1, 60.0), "somebody knocks")
		ok((route == "address" or EpicLink.plain_tag(m.coop.knocks[0].tag).begins_with("ann#")) and m.coop.players.size() == 1, "and stands outside, under a tag: %s" % m.coop.knocks[0].tag)
		m.coop.answer(int(m.coop.knocks[0].peer), false)
		await _heard("refused")
		ok(await _wait(func(): return m.coop.knocks.size() == 1, 60.0), "knocks again")
		m.coop.answer(int(m.coop.knocks[0].peer), true)
	ok(await _wait(func(): return m.coop.players.size() == 2, 60.0), "is let in")
	ok(String(m.coop.players[-1].name) == "Ann (2)", "two of one name are told apart")
	var tag := Coop.tag_of(Abbey.party_heroes()[1])
	m.coop.assign(tag, 2)
	_word("hero", tag)
	var r: Dictionary = m.coop.rules.duplicate()
	ok(r.spend and int(r.places) == 4, "a private gate shares the purse")
	r.spend = false
	r.part = false
	m.coop.set_rules(r)
	var purse := int(Run.meta.ostia)
	var roster: int = Run.meta.roster.size()
	_word("rules")
	await _heard("tried")
	ok(int(Run.meta.ostia) == purse and Run.meta.roster.size() == roster, "a guest cannot spend or dismiss against the rules")
	ok(int(Run.meta.party[0]) == int(await _heard("order")), "but can order the company")
	ok(await _wait(func(): return m.coop.players.size() == 1, 60.0), "notices the guest leave")
	ok(int(m.coop.owners[tag]) == 1, "and takes the hero")
	ok(await _wait(func(): return m.coop.players.size() == 2, 90.0), "the guest comes back under another name")
	ok(int(m.coop.owners[tag]) == 2, "and gets the hero back")
	ok(String(m.coop.players[-1].name) == "Bo", "with the new name")
	await _heard("back")
	ok(m.coop.knocks.is_empty(), "without the host being asked again")
	if route == "name":
		m.coop.set_rules(Coop.rules_for(true))
		await create_timer(3.0).timeout
	m.coop.send_home(2)
	ok(m.coop.players.size() == 1 and int(m.coop.owners[tag]) == 1, "sends the guest home and keeps the hero")
	await _heard("barred")
	ok(m.coop.players.size() == 1, "and does not let them in again")
	m.coop.leave()
	ok(m.coop.peer == null and not m.coop.session() and m.coop.my_tag == "", "closes the gate")
	await _heard("home")

func _knock(to: String, name: String) -> String:
	return m.coop.join(to, name) if route == "address" else await m.coop.join_online(to, name)

func _client() -> void:
	var to := await _heard("open")
	if route == "name":
		ok((await m.coop.join_online("Ann", "Bo")).contains("four figures"), "a name alone is not enough")
		var none: String = await m.coop.join_online("Nobody#0000", "Bo")
		ok(none.contains("No gate stands open"), "no gate, no way in: %s" % none)
	Coop.test_build = {"commit": "old", "built": "2026-12-01T00:00:00Z"}
	var err := await _knock(to, "Ann")
	# two dated builds (a release) say who is behind; without a date (a checkout) only that they differ
	var differ := func(): return (err + str(notes)).contains("another build of Ostium") or (err + str(notes)).contains("Your Ostium is older than theirs")
	await _wait(func(): return err != "" or differ.call(), 40.0)
	ok(differ.call(), "is told that the builds differ: %s" % err)
	ok(await _wait(func(): return m.coop.peer == null, 10.0) and not Run.guest, "and stays at home")
	Coop.test_build = {}
	_word("turned_away")
	await _heard("now_same")
	if true:
		var no: String = await _knock(to, "Ann")
		await _wait(func(): return no != "" or _said("does not open"), 40.0)
		ok(_said("Waiting for Ann") and (no + str(notes)).contains("does not open"), "is asked to wait, then turned away: %s" % no)
		_word("refused")
	ok(await _knock(to, "Ann") == "", "knocks again as the same build")
	ok(await _wait(func(): return m.coop.my_slot == 2 and Run.guest, 60.0), "is let in")
	ok(m.coop.online == (route == "name"), "by the road it asked for")
	ok(_said("Welcome. You stand in Ann's abbey."), "is welcomed")
	var tag := await _heard("hero")
	ok(await _wait(func(): return int(m.coop.owners.get(tag, 0)) == 2, 20.0), "is given a hero")
	await _heard("rules")
	ok(await _wait(func(): return not m.coop.rule("spend"), 10.0), "is told the house rules")
	var purse := int(Run.meta.ostia)
	Run.meta.ostia = purse - 5
	Run.meta_save()
	ok(await _wait(func(): return int(Run.meta.ostia) == purse, 10.0), "its purchase is not taken")
	var roster: Array = Run.meta.roster
	var kept := roster.size()
	Run.meta.roster = roster.slice(0, kept - 1)
	Run.meta_save()
	ok(await _wait(func(): return Run.meta.roster.size() == kept, 10.0), "nor is a dismissal")
	var last := int(Run.meta.party[-1])
	Abbey.move_party(last, 0)
	await create_timer(2.0).timeout
	_word("order", str(last))
	_word("tried")
	await create_timer(2.0).timeout
	m.coop.leave()
	m.coop_lost()
	ok(not Run.guest, "leaves, and has its own abbey back")
	await create_timer(3.0).timeout
	ok(await _knock(to, "Bo") == "", "knocks under another name")
	ok(await _wait(func(): return m.coop.my_slot == 2 and int(m.coop.owners.get(tag, 0)) == 2, 60.0), "is known, and has its hero again")
	_word("back")
	ok(await _wait(func(): return not m.coop.session() and not Run.guest, 90.0), "is sent home")
	if route == "name":
		ok(Coop.companions().any(func(c): return EpicLink.plain_tag(c.tag) == EpicLink.plain_tag(to)), "the host is among its companions now")
		var f: Dictionary = await m.coop.link.browse(Coop.companions().map(func(c): return c.tag) + ["nobody#0001"])
		ok(f.err == "" and f.mates.size() == 1 and EpicLink.is_open(f.mates.values()[0]), "whose gate is seen standing open")
		f = await m.coop.link.browse([])
		ok(f.open.any(func(l): return EpicLink.plain_tag(EpicLink.tag_of(l)) == EpicLink.plain_tag(to)), "and is in everyone's list")
		ok(EpicLink.players_in(f.open[0]) == 1, "with one player in it")
	notes.clear()
	err = await _knock(to, "Bo")
	await _wait(func(): return err != "" or _said("shut"), 40.0)
	ok((err + str(notes)).contains("has shut the gate to you"), "and is not let in again")
	_word("barred")
	_word("home")
