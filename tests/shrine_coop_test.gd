extends "res://tests/camp_coop_test.gd"
# Two players and the stone table in the church (scripts/trophies.gd, shrine_view.gd): the guest looks at the host's table while the host goes on choosing; a ruler that falls
# on their descent is kept in the abbey they share and in the guest's own save. Run as coop_test is:  ... --script res://tests/shrine_coop_test.gd -- host   and   ... -- client

func _fell() -> void:
	Abbey.record_fight({"met": ["mother_of_brine"], "slain": ["mother_of_brine"]})

func _host() -> void:
	Tutor.quiet = true
	UiStyle.settings["stone_table"] = true
	Run.meta.crypt_offered = true
	Run.meta.trophies = {"bell_below": {"by": ["Gunnhild"], "on": "2026-12-09"}}
	Run.meta_save()
	ok(m.coop.host("Ann") == "", "opens the gate")
	m.hub.title_ui.queue_free()
	m.hub.title_ui = null
	m.hub._set_pan(0.0)
	m.hub.enter()
	ok(await _wait(func(): return m.coop.players.size() == 2, 60.0), "a companion comes through the gate")
	m.coop.assign(Coop.tag_of(Abbey.party_heroes()[1]), 2)
	await _frames(40)
	m.open_church()
	await _frames(20)
	m.run_ui.open_shrine()
	await _frames(5)
	ok(m.run_ui.shrine != null and m.run_ui.shrine.level == 1, "the host leans over the table")
	ok(await _wait(func(): return String(m.coop.suggestions.get(2, "")) == "door:drowned", 60.0), "the guest, looking too, still suggests a door")
	await _frames(20)
	ok(m.run_ui.shrine != null and m.run_ui.shrine.get_index() > m.run_ui.screen.get_index(), "which does not close the host's look")
	m.run_ui.shrine.leave()
	await _frames(10)
	m.run_ui.hub_world = "drowned"
	m.run_ui.show_prepare()
	await _frames(60)
	m.run_ui._begin_run()
	ok(await _wait(func(): return m.coop.in_run and m.coop.run_checks.get(m.run_ui.serial, {}).size() == 2, 30.0), "the company sets out")
	_fell()
	ok(Run.meta.trophies.mother_of_brine.by == Run.r.heroes.map(func(h): return String(h.name)), "the ruler that fell is in the host's abbey, with the whole company's names")
	ok(Trophies.count() == 2, "two on the table")
	await _frames(200)
	Run.meta_save()
	m.coop.leave()

func _client() -> void:
	Tutor.quiet = true
	UiStyle.settings["stone_table"] = true
	ok(m.coop.join("127.0.0.1", "Bo") == "", "knocks at the gate")
	ok(await _wait(func(): return m.coop.my_slot == 2 and Run.guest, 60.0), "is let in")
	ok(await _wait(func(): return m.run_ui != null and m.run_ui.visible and m.run_ui.church_page == "doors", 60.0), "is brought into the church")
	await _frames(10)
	(m.run_ui.screen.get_node("StoneTablePress") as Button).pressed.emit()
	await _frames(5)
	var v: ShrineView = m.run_ui.shrine
	ok(v != null and Trophies.count() == 1 and Trophies.tag("bell_below").by == "Gunnhild", "a guest may lean over the host's table, and sees what lies there")
	v.open_place("drowned")
	await _frames(5)
	ok(v.level == 2, "and go near")
	m.coop.suggest("door:drowned", "The Drowned Kingdom")
	ok(await _wait(func(): return m.run_ui.church_page == "prepare" or m.coop.in_run, 60.0), "the host goes on to the writ")
	await _frames(5)
	ok(m.run_ui.shrine == null, "which takes the guest along")
	ok(await _wait(func(): return m.coop.in_run and not Run.r.is_empty(), 60.0), "goes down with the company")
	await _frames(20)
	_fell()
	ok(Trophies.count() == 2 and Trophies.count(Unlocks.own) == 1, "the ruler that fell lies in the shared abbey and in the guest's own")
	var mine := SaveIO.read_json(Run.meta_path())
	ok(mine.get("trophies", {}).has("mother_of_brine") and not mine.trophies.has("bell_below"), "the guest's own disk has it, and not the host's older one")
	await _wait(func(): return not m.coop.in_run, 60.0)
	m.coop.leave()
	await _frames(10)
	ok(not Run.guest and Trophies.count() == 1 and Trophies.have("mother_of_brine"), "at home it lies on their own table")
