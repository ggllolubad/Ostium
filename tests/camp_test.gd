extends SceneTree
# The camp round its fire (Cole, 2026-12-23; scripts/camp_view.gd). Every part of the field camp and of the camp behind the guardian must do exactly what the old sheets do: the same prices, the same effects,
# the same save. Also: what cannot be done says so and costs nothing, honing can go back while nothing is honed, one hero at a time, every world has its two places, who sits where, the lantern circle.
var fails := 0
var m: Node
var ui: RunUI

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_camp"
	root.size = Vector2i(1600, 1000)
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	for k in 4:
		await process_frame
	Tutor.quiet = true
	ui = m.run_ui
	m.hub.visible = false
	UiStyle.settings["camp_view"] = true
	places()
	await same()
	await field()
	await honing()
	await mending()
	await way()
	await forge()
	await striking()
	await words()
	await seats()
	await layout()
	await aim()
	await keys()
	await still()
	await lantern()
	await off()
	SaveIO.remove(Run.meta_path())
	print("all ok" if fails == 0 else "%d failed" % fails)
	quit(1 if fails > 0 else 0)

## A company at a camp. what: "field" or "way".
func at(what := "field", heroes := 3, food := 5, tools := 3, gold := 200, on := true, world := "drowned") -> void:
	UiStyle.settings["camp_view"] = on
	if ui.camp != null:
		ui.camp.leave()
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	ui.visible = true
	ui.hub_world = "drowned"
	seed(11)
	ui._begin_run()
	await process_frame
	Run.r.world = world
	Run.move_to(Run.next_nodes()[0])
	var n: Dictionary = Run.node(Run.r.at)
	n.type = "camp" if what == "field" else "waypoint"
	n.guarded = true
	Run.r.resolving = Run.r.at
	Run.r.relics = []
	Run.r.pending = []
	while Run.r.heroes.size() < heroes:
		Run.r.heroes.append(Run.r.heroes[0].duplicate(true))
	Run.r.heroes.resize(heroes)
	var keys := ["bulwark", "hexweaver", "vessel", "duelist"]
	for i in heroes:
		var h: Dictionary = Run.r.heroes[i]
		h.key = keys[i]
		h.name = ["Gunnhild", "Isaut", "Bede", "Thibault"][i]
		h.subclass = ""
		h.dead = false
		h.talents = []
		h.injuries = ["broken_ribs"] if i == 1 else []
		h.deck = Data.HEROES[keys[i]].deck.duplicate() + (["dread"] if i == 2 else [])
		h.gear = {"weapon": {"id": "w_templar_hammer", "runes": []} if i == 0 else {}, "armor": {}, "trinket1": {}, "trinket2": {}}
		h.hp = int(Run.max_hp(h) / 2)
		h.stress = [20, 70, 104, 0][i]
	Run.r.supplies.food = food
	Run.r.supplies["tools"] = tools
	Run.r.supplies.medicine = 1
	Run.r.gold = gold
	Run.r.runes = ["r_wrath", "r_iron"]
	Run.r.erase("visited_camp")
	if what == "field":
		ui.show_field_camp()
	else:
		ui.show_waypoint()
	await frames(3)

func frames(n: int) -> void:
	for k in n:
		await process_frame

func buttons(t: String) -> Array:
	return ui.screen.find_children("*", "Button", true, false).filter(func(b): return (b as Button).text.begins_with(t) and not b.is_queued_for_deletion())

func click(t: String, nth := 0) -> bool:
	var bs := buttons(t)
	if bs.size() <= nth or bs[nth].disabled:
		return false
	bs[nth].pressed.emit()
	await frames(3)
	return true

func cards() -> Array:
	return ui.screen.get_children().filter(func(c): return c is UiCard and not c.is_queued_for_deletion() and c.reward_cb.is_valid() and not c.has_meta("walk_skip"))

func take(cid: String) -> bool:
	for c in cards():
		if c.card_id == cid:
			c.reward_cb.call()
			await frames(3)
			return true
	return false

## What the save says that a camp can change.
func state() -> String:
	return JSON.stringify([Run.r.heroes.map(func(h): return [h.name, h.hp, h.stress, h.injuries, h.deck, h.gear]), Run.r.supplies, Run.r.gold, Run.r.runes, Run.r.get("visited_camp", false), Run.r.resolving != ""])

# ------------------------------------------------------------------
func places() -> void:
	var bad := []
	for w in Data.WORLDS:
		var p: Dictionary = CampView.places().get(w, {})
		for k in ["field", "way"]:
			if not p.has(k) or not CampScene.there(String(p[k].room)):
				bad.append("%s %s" % [w, k])
	ok(bad.is_empty(), "every world has its two camping places %s" % str(bad))
	for f in CampView.FIELD + CampView.WAY:
		if not CampThing.known(f[1], false):
			bad.append(f[1])
	for id in Run.C.gear:
		if int(Run.C.gear[id].sockets) > (CampView.SOCKET_AT.get(id, []) as Array).size():
			bad.append("no place for a rune on " + id)
	for id in ["medicine", "fl_salts", "splint", "purse_open", "anvil", "socket", "nothing"]:
		if not CampThing.known(id, true):
			bad.append("near " + id)
	ok(bad.is_empty(), "everything on the blanket is drawn %s" % str(bad))

## Each act done here and on the old sheets: [camp, the presses here, the presses there]
func same() -> void:
	var first_up := func(i: int) -> String:
		var h: Dictionary = Run.r.heroes[i]
		return String(h.deck.filter(func(c): return ui._upgradable(String(c)))[0])
	var acts := {
		"rest": ["field", [["Rest"]], [["Rest"]]],
		"talk": ["field", [["Talk"]], [["Talk"]]],
		"press on": ["field", [["Press on"]], [["Press on"]]],
		"hone, one card each": ["field", [["Hone"], ["up", 0], ["Hone it"], ["up", 1], ["Hone it"], ["Leave this deck"]], [["Hone"], ["up", 0], ["Upgrade"], ["up", 1], ["Upgrade"], ["Pass"]]],
		"mend the kit": ["field", [["Mend"], ["any", 0], ["Leave this deck"], ["any", 2]], [["Mend"], ["any", 0], ["Pass"], ["any", 2]]],
		"heal the third": ["way", [["Tend"], ["Bede"], ["Clean Linen"], ["Back to the fire"], ["Leave"]], [["20 gold", 2], ["Leave"]]],
		"respite lifts a dread": ["way", [["Tend"], ["Bede"], ["Salts"], ["Back to the fire"]], [["15 gold", 2]]],
		"an injury for gold": ["way", [["Tend"], ["Splint"]], [["35 gold"]]],
		"an injury with medicine": ["way", [["Tend"], ["or 1 medicine"]], [["1 medicine"]]],
		"strike for gold": ["way", [["Strike"], ["Isaut"], ["any", 1]], [["Strike"], ["Isaut"], ["any", 1]]],
		"a rune set": ["way", [["The Forge"], ["Rune of Iron"], ["Templar"]], [["The Forge"], ["rune", 1]]]}
	for a in acts:
		var got := []
		var done := true
		for on in [true, false]:
			await at(acts[a][0], 3, 5, 3, 200, on)
			for s in acts[a][1 if on else 2]:
				match String(s[0]):
					"up":
						done = await take(first_up.call(s[1])) and done
					"any":
						done = await take(String(Run.r.heroes[s[1]].deck[0])) and done
					"rune":
						var bs: Array = ui.screen.find_children("*", "Button", true, false).filter(func(b): return String(b.tooltip_text).begins_with("Set Rune of Iron"))
						done = done and not bs.is_empty()
						if not bs.is_empty():
							bs[0].pressed.emit()
							await frames(3)
					_:
						done = await click(s[0], s[1] if s.size() > 1 else 0) and done
				if not done:
					print("   stuck at ", s, " camp ", on)
					break
			got.append(state())
		ok(done and got[0] == got[1], "%s: the same as on the old page" % a)
		if done and got[0] != got[1]:
			var i := 0
			while i < got[0].length() and got[0][i] == got[1][i]:
				i += 1
			print("   ...", got[0].substr(maxi(0, i - 60), 160), "\n   ...", got[1].substr(maxi(0, i - 60), 160))

func field() -> void:
	await at("field")
	ok(ui.camp != null and ui.camp.kind == "field" and ui.camp.seats.size() == 3, "the company sits round the fire")
	var want := {"rest": CampView.ahead("rest"), "talk": CampView.ahead("talk")}
	for q in ["rest", "talk"]:
		await at("field")
		await click("Rest" if q == "rest" else "Talk")
		ok(Run.living().map(func(h): return [int(h.hp), int(h.stress)]) == want[q], "what is foretold for %s comes true" % q)
	ok(ui.camp == null and ui.screen_kind == "map" and Run.r.resolving == "", "the night is spent at once, and the chart is next")
	await at("field", 3, 1)
	var before := state()
	ok(not await click("Rest") and not await click("Talk") and not await click("Hone") and not await click("Mend") and state() == before, "without food nothing can be pressed")
	ok(await click("Press on") and ui.camp == null, "but one can press on")
	await at("field", 3, 5, 0)
	ok(not await click("Mend") and await click("Rest"), "without tools the kit is not mended")
	await at("field")
	Run.r.relics = ["rl_field_kettle"]
	ui.show_field_camp()
	await frames(2)
	var a := CampView.ahead("rest")
	await click("Rest")
	ok(Run.living().map(func(h): return [int(h.hp), int(h.stress)]) == a, "the Field Kettle counts in what is foretold")

func honing() -> void:
	await at("field")
	var before := state()
	await click("Hone")
	ok(ui.camp != null and cards().size() == Run.r.heroes[0].deck.filter(func(c): return ui._upgradable(String(c))).size() and ui.camp.cards.size() == Run.r.heroes[0].deck.size(), "every copy lies there, those that can be honed can be pressed")
	ok(int(Run.r.supplies.food) == 3, "the food is spent when honing begins")
	ok(await click("Back to the fire") and state() == before and ui.camp != null and ui.camp.u == 0.0, "back to the fire: the food is in the pack again")
	await click("Hone")
	var cid: String = cards()[0].card_id
	await take(cid)
	ok(await click("Another card") and Run.r.heroes[0].deck.has(cid), "another card can be looked at before saying yes")
	await take(cid)
	await click("Hone it")
	ok(Run.r.heroes[0].deck.has(cid + "+") and buttons("Back to the fire").is_empty(), "once a card is honed there is no way back")
	await click("Leave this deck")
	await click("Leave this deck")
	ok(ui.camp == null and Run.r.resolving == "", "after the last hero the company goes on")

func mending() -> void:
	await at("field")
	Run.r.heroes[0].deck.resize(Run.MIN_DECK)
	await click("Mend")
	ok(ui.camp.sel == 1 and int(Run.r.supplies.tools) == 2 and int(Run.r.supplies.food) == 3, "who has no card to spare is passed over; food and tools are spent")

func way() -> void:
	await at("way", 4)
	ok(ui.camp != null and ui.camp.kind == "way" and ui.camp.seats.size() == 4, "the camp behind the guardian")
	await click("Tend")
	ok(ui.camp.u == 1.0 and ui.camp.sel == 1, "the eye leans over the blanket, to whoever is worst off")
	await click("Thibault")
	var g := int(Run.r.gold)
	ok(not await click("Salts") and not await click("Splint") and int(Run.r.gold) == g, "who is calm and whole is not sold salts or splints")
	ok(await click("Clean Linen") and int(Run.r.gold) == g - Run.price(20) and int(Run.r.heroes[3].hp) == Run.max_hp(Run.r.heroes[3]), "healed in full for the price beside it")
	ok(not await click("Clean Linen"), "and not twice")
	ok(ui.camp.sel == 3, "the same hero stays before you")
	Run.r.gold = 5
	ui.camp.tend()
	await click("Gunnhild")
	ok(not await click("Clean Linen") and int(Run.r.gold) == 5, "what cannot be paid cannot be pressed")
	await click("Back to the fire")
	ok(ui.camp.u == 0.0 and buttons("Leave the Camp").size() == 1, "back at the fire")
	Run.r.heroes[0].injuries = ["broken_ribs", "festering"]
	ui.show_waypoint()
	await frames(2)
	ok(ui.screen.find_children("*", "Label", true, false).any(func(l): return l.text == "2 wounds" and l.is_visible_in_tree()) and ui.screen.find_children("*", "Control", true, false).any(func(c): return "Broken Ribs:" in c.tooltip_text and "Festering Wound:" in c.tooltip_text), "two wounds are counted, and named in the note")
	Run.r.heroes[0].injuries = []
	ui.show_waypoint()
	await frames(2)
	await click("The Company")
	ok(ui.camp is BagView and ui.camp.back_word == "Back to the camp", "the company's things are laid out (scripts/bag_view.gd)")
	await click("Back to the camp")
	ok(ui.camp != null and ui.camp.kind == "way" and not ui.camp is BagView, "and from there back to the camp")
	UiStyle.settings["bag_view"] = false
	await click("The Company")
	ok(ui.camp == null, "with that switched off, the old sheet")
	UiStyle.settings.erase("bag_view")
	await click("Back")
	ok(ui.camp != null and ui.camp.kind == "way", "leads back to the camp")
	await click("The Market")
	ok(ui.camp == null, "the market is the merchant's own place")
	ui.show_waypoint()
	await frames(2)
	ok(await click("Leave the Camp") and ui.camp == null and Run.r.resolving == "", "and one can leave")
	await at("way", 1)
	Run.save()
	ok(String(Run.r.resolving) == String(Run.r.at), "a reload finds the camp again")

func forge() -> void:
	await at("way")
	await click("The Forge")
	ok(ui.camp.u == 1.0 and ui.camp.cloths.has("cloth_near"), "their gear lies on their own cloth")
	ok(buttons("Templar").is_empty(), "nothing can be hammered before a rune is taken up")
	await click("Rune of Wrath")
	ok(ui.camp.rune == "r_wrath" and buttons("Templar").size() == 1, "a rune in hand")
	await click("Rune of Wrath")
	ok(ui.camp.rune == "", "is put down again")
	await click("Rune of Wrath")
	await click("Templar")
	ok(Run.r.heroes[0].gear.weapon.runes == ["r_wrath"] and Run.r.runes == ["r_iron"], "hammered in, and gone from the pack")
	ok(not await click("Rune of Iron"), "no socket is open any more: the other cannot be taken up")
	Run.r.runes = []
	ui.show_forge()
	await frames(2)
	ok(await click("Bede") and await click("Back to the fire"), "without runes or gear the forge still opens and closes")

func striking() -> void:
	await at("way", 3, 5, 3, 20)
	await click("Strike")
	var h: Dictionary = Run.r.heroes[0]
	var n: int = h.deck.size()
	ok(cards().size() < n, "one of each card, with its number")
	await take(String(h.deck[0]))
	ok(h.deck.size() == n and int(Run.r.gold) == 20, "without the gold no card is struck")

func words() -> void:
	await at("field")
	var b: Button = buttons("Rest")[0]
	var was: String = ui.camp.vials[0][0].text
	b.mouse_entered.emit()
	ok("→" in ui.camp.vials[0][0].text, "pointed at, the bedroll shows on the ampoules what it would do")
	b.mouse_exited.emit()
	ok(ui.camp.vials[0][0].text == was, "and no longer when one looks away")

func seats() -> void:
	var h := func(k: String, s := "") -> Dictionary: return {"key": k, "subclass": s}
	var bad := []
	var all := []
	for k in Data.HEROES:
		all.append(h.call(k))
		for s in Data.HEROES[k].get("subclasses", {}):
			all.append(h.call(k, s))
	for q in all:
		if not CampSeat.rig_of(q).begins_with("rest_"):
			bad.append(CampSeat.rig_of(q))
	ok(all.size() == 36 and bad.is_empty(), "all thirty-six have their resting figure %s" % str(bad))
	seed(3)
	for k in 300:
		all.shuffle()
		var hs: Array = all.slice(0, 1 + k % 4)
		var p := CampScene.places_for(hs)
		var seen := {}
		for i in hs.size():
			seen[p[i]] = 1
			if CampScene.WRITTEN.has(CampSeat.rig_of(hs[i]).trim_prefix("rest_")) and p[i] >= 2 and hs.filter(func(x): return CampScene.WRITTEN.has(CampSeat.rig_of(x).trim_prefix("rest_"))).size() == 1 and hs.size() > 1:
				bad.append(CampSeat.rig_of(hs[i]))
		if seen.size() != hs.size():
			bad.append("two on one place")
	ok(bad.is_empty(), "everyone has a place of their own, writing is never mirrored %s" % str(bad))

## Nothing that is pressed lies over another, nor outside the stage; the largest deck too.
func layout() -> void:
	var bad := []
	for c in [["field", []], ["way", []], ["way", ["Tend"]], ["way", ["The Forge"]], ["field", ["Hone"]], ["way", ["Strike"]]]:
		await at(c[0], 4)
		for h in Run.r.heroes:
			while c[1].size() > 0 and h.deck.size() < 30:
				h.deck.append(Data.CARDS.keys().filter(func(k): return Data.CARDS.has(String(k) + "+"))[h.deck.size() * 7])
		Run.r.runes = Run.C.runes.keys()
		for t in c[1]:
			await click(t)
		var rs := []
		for b in ui.screen.find_children("*", "Button", true, false) + cards():
			if not b.is_queued_for_deletion() and b.visible:
				rs.append([b.get_global_rect(), b.text if b is Button else b.card_id])
		for i in rs.size():
			if not Rect2(-1, -1, 1602, 1002).encloses(rs[i][0]):
				bad.append("%s out: %s %s" % [c[1], rs[i][1], rs[i][0]])
			for j in i:
				var q: Rect2 = rs[i][0].intersection(rs[j][0])
				if q.size.x > 12.0 and q.size.y > 12.0:
					bad.append("%s %s: %s over %s %s" % [c[0], c[1], rs[i][1], rs[j][1], q.size])
	ok(bad.is_empty(), "nothing lies over another, nothing outside %s" % str(bad.slice(0, 6)))

## Keyboard and controller reach all that can be pressed; Esc goes back to the fire.
func keys() -> void:
	var kw: Node = root.get_node_or_null("KeyWalk")
	if kw == null:
		kw = load("res://scripts/key_walk.gd").new()
		root.add_child(kw)
	var missed := []
	for c in [["field", []], ["field", ["Hone"]], ["way", []], ["way", ["Tend"]], ["way", ["The Forge"]], ["way", ["The Forge", "Rune of Iron"]], ["way", ["Strike"]]]:
		await at(c[0], 4)
		for t in c[1]:
			await click(t)
		await frames(2)
		var got: Array = kw.things().map(func(x): return x.get("node"))
		for b in ui.screen.find_children("*", "Button", true, false) + cards():
			if not b.is_queued_for_deletion() and not (b is Button and b.disabled) and not got.has(b):
				missed.append("%s %s" % [c[1], b.text if b is Button else b.card_id])
		if not c[1].is_empty():
			if not kw._back(m):
				missed.append("%s: no way back" % str(c[1]))
	ok(missed.is_empty(), "the keyboard reaches everything %s" % str(missed.slice(0, 8)))

## Interface effects: Subtle. The fire hardly moves, nobody stirs, the eye is there at once.
func still() -> void:
	UiStyle.settings["ui_effects"] = "subtle"
	await at("field")
	var p: float = ui.camp.fire.power
	await frames(20)
	ok(ui.camp.fire.still and is_equal_approx(p, ui.camp.fire.power) and ui.camp.seats.all(func(x): return x.move == null or x.move.act.is_empty()), "with less movement asked for, the light is steady")
	UiStyle.settings["ui_effects"] = "full"

func lantern() -> void:
	await at("way", 4)
	var c := CampScene.new()
	c.lift = 85.0
	root.add_child(c)
	c.pitch_lantern("belfry")
	c.sit(Run.living())
	c.spread(0)
	var t := c.put("w_coffin_nail", Vector2(300, 520))
	await frames(3)
	ok(c.fire.lamp and c.seats.size() == 4 and t.position.distance_to(Vector2(300, 520)) < 2.0 and absf(c.place_of(0).y - c.seats[0].position.y) < 1.0, "the same circle round a lantern, for the inventory")
	c.queue_free()

## On the first opening everything is measured where it will lie, not where the eye still is.
func aim() -> void:
	var bad := []
	await at("way")
	var c: CampView = ui.camp
	c.see(0.0)
	c._step(1)
	c.take_all(true)
	var t := c.put("medicine", Vector2(470, 446), true, 1.15)
	var r := t.rect()
	var q := t.spot(Vector2(0.5, 0.5))
	c.see(1.0)
	var now := Rect2(t.position + t.box.position * t.scale.x, t.box.size * t.scale.x)
	if now.position.distance_to(r.position) > 1.0 or now.size.distance_to(r.size) > 1.0 or q.distance_to(t.transform * t.box.get_center()) > 1.0:
		bad.append("over %s %s" % [r, now])
	var f := c.put("bedroll", Vector2(402, 704))
	r = f.rect()
	c.see(0.0)
	now = Rect2(f.position + f.box.position * f.scale.x, f.box.size * f.scale.x)
	if now.position.distance_to(r.position) > 1.0:
		bad.append("far %s %s" % [r, now])
	ok(bad.is_empty(), "what is pressed lies where it is seen, from the first moment %s" % str(bad))

func off() -> void:
	await at("field", 3, 5, 3, 200, false)
	ok(ui.camp == null and buttons("Rest").size() == 1, "switched off, the old pages are there")
	UiStyle.settings["camp_view"] = true
