extends "res://tests/camp_coop_test.gd"
# Two players and what the company carries (scripts/bag_view.gd): each takes up and gives only their own heroes' things, at the same time if they like; a thing is handed from one player's hero to the other's; nobody's thing is pushed
# out by the other. Run as coop_test is:   ... --script res://tests/bag_coop_test.gd -- host     and     ... -- client

func _setup() -> void:
	UiStyle.settings["bag_view"] = true
	Tutor.quiet = true

func _road() -> void:
	for h in Run.r.heroes:
		h.gear = {"weapon": {}, "armor": {}, "trinket1": {}, "trinket2": {}}
	var g := _hers(2)
	g.gear.trinket1 = {"id": "t_rosary", "runes": []}
	g.gear.armor = {"id": "a_padded_jack", "runes": ["r_iron"]}
	_hers(1).gear.armor = {"id": "a_oilskin", "runes": []}
	Run.r.stash = [{"id": "t_eel_tooth", "runes": []}, {"id": "t_salt_pouch", "runes": []}]

func _bag() -> BagView:
	return m.run_ui.camp as BagView

func _place(kind: String, h := {}, slot := "", id := "") -> Dictionary:
	for q in _bag().aims:
		if q.kind == kind and (h.is_empty() or is_same(Run.r.heroes[q.hero], h)) and (slot == "" or q.slot == slot) and (id == "" or q.it.get("id", "") == id):
			return q
	return {}

func _press(q: Dictionary) -> void:
	await _frames(4)
	q.btn.pressed.emit()
	await _frames(4)

func _host() -> void:
	_setup()
	ok(m.coop.host("Ann") == "", "opens the gate")
	m.hub.title_ui.queue_free()
	m.hub.title_ui = null
	m.hub._set_pan(0.0)
	m.hub.enter()
	ok(await _wait(func(): return m.coop.players.size() == 2, 60.0), "a companion comes through the gate")
	m.coop.assign(Coop.tag_of(Abbey.party_heroes()[1]), 2)
	await _frames(40)
	m.open_church()
	m.run_ui.hub_world = "drowned"
	m.run_ui.show_prepare()
	await _frames(40)
	m.run_ui._begin_run()
	ok(await _wait(func(): return m.coop.in_run and m.coop.run_checks.get(m.run_ui.serial, {}).size() == 2, 30.0), "the company sets out")
	_road()
	await _frames(120)
	ok(await _go("btn:The company") and _bag() != null, "the host opens the satchel")
	# the other player's things are theirs
	await _press(_place("slot", _hers(2), "armor"))
	ok(_bag().held.is_empty(), "cannot take up what the guest's hero wears")
	# the guest hands over the rosary
	ok(await _wait(func(): return String(_hers(1).gear.trinket1.get("id", "")) == "t_rosary", 60.0), "is handed a thing by the guest")
	await _press(_place("spare", {}, "", "t_eel_tooth"))
	await _press(_place("hero", _hers(2)))
	ok(not _bag().held.is_empty() and Run.r.stash.size() == 2, "cannot dress the guest's hero")
	await _press(_place("hero", _hers(1)))
	ok(await _wait(func(): return String(_hers(1).gear.trinket2.get("id", "")) == "t_eel_tooth", 20.0), "dresses their own")
	ok(await _wait(func(): return String(_hers(2).gear.trinket1.get("id", "")) == "t_salt_pouch", 60.0), "sees the guest dress theirs")
	await _press(_place("slot", _hers(1), "armor"))
	await _press(_place("hero", _hers(2)))
	ok(not _bag().held.is_empty() and String(_hers(2).gear.armor.id) == "a_padded_jack", "cannot push out what the guest's hero wears")
	await _press(_place("bag"))
	ok(await _wait(func(): return _hers(1).gear.armor.is_empty(), 20.0), "but may take off their own")
	await _wait(func(): return m.coop.run_checks.get(m.run_ui.serial, {}).size() == 2, 20.0)
	await _frames(60)
	ok(await _go("btn:Back to the map") and m.run_ui.camp == null, "and leads on")
	await _wait(func(): return m.coop.run_checks.get(m.run_ui.serial, {}).size() == 2, 20.0)
	ok(_checks_agree(), "both machines hold the same descent at every screen")
	var bad := notes.filter(func(t): return String(t).contains("out of step") or String(t).contains("set right"))
	ok(bad.is_empty(), "no machine fell out of step %s" % str(bad))
	await _frames(60)
	m.coop.leave()

func _client() -> void:
	_setup()
	ok(m.coop.join("127.0.0.1", "Bo") == "", "knocks at the gate")
	ok(await _wait(func(): return m.coop.my_slot == 2 and Run.guest, 60.0), "is let in")
	ok(await _wait(func(): return m.coop.in_run and not Run.r.is_empty() and _tag("node:"), 60.0), "goes down with the company")
	await _frames(30)
	_road()
	ok(await _wait(func(): return _bag() != null, 90.0), "sees the company's things laid out")
	await _frames(60)
	await _press(_place("hero", _hers(1)))
	ok(_bag().leaf >= 0, "reads the host's hero's deck, for themself")
	_bag()._shut_leaf()
	await _press(_place("slot", _hers(1), "armor"))
	ok(_bag().held.is_empty(), "cannot take up what the host's hero wears")
	await _press(_place("slot", _hers(2), "trinket1"))
	ok(not _bag().held.is_empty(), "takes up their own hero's thing")
	await _press(_place("hero", _hers(1)))
	ok(await _wait(func(): return _hers(2).gear.trinket1.is_empty() and String(_hers(1).gear.trinket1.get("id", "")) == "t_rosary", 30.0), "and hands it to the host's hero")
	ok(await _wait(func(): return Run.r.stash.size() == 1, 60.0), "sees the host take one from the satchel")
	await _press(_place("spare", {}, "", "t_salt_pouch"))
	await _press(_place("hero", _hers(2)))
	ok(await _wait(func(): return String(_hers(2).gear.trinket1.get("id", "")) == "t_salt_pouch", 30.0), "dresses their own hero")
	ok(await _wait(func(): return m.run_ui.camp == null, 90.0), "goes on with the host")
	await _wait(func(): return not m.coop.in_run, 60.0)
	m.coop.leave()
