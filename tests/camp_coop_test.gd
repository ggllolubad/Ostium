extends "res://tests/coop_test.gd"
# Two players at the camp (scripts/camp_view.gd): a field camp with a card honed by each, then the camp behind the guardian, where each heals their own and the host sets a rune. Run as coop_test is:
#   ... --script res://tests/camp_coop_test.gd -- host     and     ... -- client
# Both machines must stand at the same screen with the same run after every press.

func _setup() -> void:
	UiStyle.settings["camp_view"] = true
	Tutor.quiet = true

## The same change on both machines: the road leads to a camp, and from there to the midpoint's camp; everybody is hurt, the guest's hero most.
func _road() -> void:
	var first: Array = Run.next_nodes()
	for id in Run.r.map.nodes:
		if not first.has(id) and Run.r.map.nodes[id].type != "start":
			Run.r.map.nodes[id].type = "waypoint"
			Run.r.map.nodes[id].guarded = true
	for id in first:
		Run.node(id).type = "camp"
	Run.r.supplies.food = 9
	Run.r.gold = 300
	Run.r.runes = ["r_iron"]
	for h in Run.r.heroes:
		h.hp = 6 if m.coop.owner_of_hero(h) == 2 else 14
		h.stress = 90
		h.gear.weapon = {"id": "w_templar_hammer", "runes": []}

func _hers(slot: int) -> Dictionary:
	return Run.r.heroes.filter(func(h): return m.coop.owner_of_hero(h) == slot)[0]

func _tag(t: String) -> bool:
	return m.run_ui.tags.any(func(x): return String(x).begins_with(t))

## Presses it and waits for the next screen.
func _go(t: String, secs := 20.0) -> bool:
	var sr: int = m.run_ui.serial
	if not m.run_ui.press(t):
		print("   no ", t, " in ", m.run_ui.tags)
		return false
	return await _wait(func(): return m.run_ui.serial != sr, secs)

## Both hone: whoever's hero it is presses the first card that can be, and says yes.
func _hone() -> void:
	var mine := 0
	var t0 := Time.get_ticks_msec()
	while m.run_ui.camp != null and Time.get_ticks_msec() - t0 < 60000:
		var ui = m.run_ui
		var sr: int = ui.serial
		var did := false
		for i in ui.tags.size():
			var tg := String(ui.tags[i])
			if (tg.begins_with("card:") or tg == "btn:Hone it") and ui.may_press(i):
				await _frames(6)
				if ui.serial != sr:
					break
				m.coop.run_click(sr, i, [])
				did = true
				mine += 1 if tg == "btn:Hone it" else 0
				break
		if did:
			await _wait(func(): return ui.serial != sr, 10.0)
		else:
			await _frames(4)
	ok(mine >= 1, "each player hones a card of their own hero")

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
	ok(await _go("node:" + String(Run.next_nodes()[0])) and m.run_ui.camp != null and m.run_ui.camp.kind == "field", "the host leads the way to a camp")
	ok(await _go("btn:Hone"), "and has the company hone")
	await _hone()
	ok(m.run_ui.camp == null and Run.r.heroes.all(func(h): return h.deck.any(func(c): return String(c).ends_with("+"))), "every hero has a card made better")
	await _frames(60)
	ok(await _go("node:" + String(Run.next_nodes()[0])) and m.run_ui.camp != null and m.run_ui.camp.kind == "way", "on to the camp at the midpoint")
	ok(await _wait(func(): return int(_hers(2).hp) == Run.max_hp(_hers(2)), 60.0), "the guest has healed their hero")
	var me := _hers(1)
	await _frames(30)
	ok(await _go("btn:" + String(me.name)), "the host turns to their own")
	ok(await _go("btn:Clean Linen") and int(me.hp) == Run.max_hp(me), "and heals them")
	ok(await _go("btn:Back to the fire") and await _go("btn:The Forge") and await _go("btn:Rune of Iron") and await _go("btn:Templar"), "a rune is hammered in")
	ok(Run.r.runes.is_empty(), "and gone from the pack")
	ok(await _go("btn:Back to the fire") and await _go("btn:Leave the Camp") and m.run_ui.camp == null, "the company goes on")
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
	await _frames(30)              # the map is reported to the host as it was dealt, before this test changes it on both sides
	_road()
	ok(await _wait(func(): return m.run_ui.camp != null, 60.0), "sits at the fire")
	var sr: int = m.run_ui.serial
	var n0: int = m.coop.clicks_sent
	m.run_ui.press("btn:Rest")
	ok(m.coop.clicks_sent == n0, "cannot spend the night for the host")
	await _wait(func(): return m.run_ui.serial != sr, 60.0)
	await _hone()
	ok(await _wait(func(): return m.run_ui.camp != null and m.run_ui.camp.kind == "way", 60.0), "comes to the midpoint's camp")
	ok(await _go("btn:Tend the Wounded"), "may turn to the wounded")
	var h := _hers(2)
	ok(m.run_ui.camp.u == 1.0 and await _go("btn:Clean Linen") and int(h.hp) == Run.max_hp(h), "and heals their own hero")
	ok(await _wait(func(): return m.run_ui.camp == null, 90.0), "goes on with the host")
	await _wait(func(): return not m.coop.in_run, 60.0)
	m.coop.leave()
