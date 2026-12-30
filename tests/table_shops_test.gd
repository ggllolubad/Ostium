extends SceneTree
# The keepers' tables after the smithy's (tests/table_view_test.gd): each opens in its room, everything its panel did is reached by pressing a thing,
# the save says what it should, and nothing is left behind.   godot --headless --path . --script res://tests/table_shops_test.gd [-- <shop>]
var fails := 0
var m
var hub: Hub
var d: Dictionary
var P: TableView

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func fr(n := 3) -> void:
	for i in n:
		await process_frame

func press(key: String) -> bool:
	for p in P.pieces:
		if String(p.key).begins_with(key) and p.hit != null and not p.hit.disabled and p.hit.mouse_default_cursor_shape == Control.CURSOR_POINTING_HAND:
			p.hit.button_down.emit()
			p.hit.pressed.emit()
			await fr(2)
			return true
	return false

func press_tip(t: String) -> bool:
	for b in P.body.find_children("*", "BaseButton", true, false):
		if b.visible and not b.disabled and not b.is_queued_for_deletion() and String(b.tooltip_text).contains(t):
			b.button_down.emit()
			b.pressed.emit()
			await fr(2)
			return true
	return false

func count(k: String) -> int:
	return P.pieces.filter(func(p): return String(p.key).begins_with(k)).size()

func words() -> String:
	var o := ""
	for l in P.words.find_children("*", "Label", true, false):
		if not l.is_queued_for_deletion():
			o += l.text + "\n"
	return o

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_shops_%d" % OS.get_process_id()
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.meta_load()
	Run.meta.tutor_off = true
	Run.meta.ostia = 900
	Abbey.save()
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await fr(5)
	if m.get_script() == null or m.get("hub") == null:
		print("FAIL the game itself did not load")
		quit(1)
		return
	hub = m.hub
	Tutor.quiet = true
	hub.enter()
	var a := OS.get_cmdline_user_args()
	for s in TableSet.SHOPS:
		if s != "smithy" and (a.is_empty() or a[0] == s):
			await _shop(s)
	SaveIO.remove(Run.meta_path())
	print("PASS" if fails == 0 else "%d FAILS" % fails)
	quit(1 if fails > 0 else 0)

func _shop(s: String) -> void:
	print("---- ", s)
	ok(TableSet.has(s), "%s has a table" % s)
	hub.show_room(s)
	await fr()
	var kit := TableSet.now
	for pl in kit.J.places:
		var ids: Array = kit.J.places[pl].get("ids", [])
		var map: Dictionary = kit.sheet(pl).map
		ok(not map.is_empty() and ids.all(func(i): return map.has(i)), "%s: all of it is drawn (%d)" % [pl, map.size()])
	d = Run.meta
	if has_method("_before_" + s):
		call("_before_" + s)
	var before := root.find_children("*", "", true, false).size()
	hub.open_panel(s)
	await fr()
	P = hub.panel as TableView
	ok(P != null and P.shop == s, "the table opens")
	var tries := 0
	while P.going != 0 and tries < 200:
		tries += 1
		await fr(1)
	d = Run.meta
	await call("_do_" + s)
	for p in P.pieces:
		if p._d.is_empty():
			ok(false, "%s (%s in %s) has a picture" % [p.key, p.id, p.place])
	hub.close_panel()
	await fr(6)
	tries = 0
	while tries < 90 and root.find_children("*", "TableView", true, false).size() > 0:
		tries += 1
		await fr(1)
	ok(hub.panel == null and hub.hud.visible, "closed again")
	hub.show_garth()
	await fr(6)
	ok(TableSet.now == null, "its pictures are let go at the door")

func _do_cellarium() -> void:
	var o := int(d.ostia)
	var n := count("food:")
	ok(n == TableCellarium.given("food") + int(d.provisions.food), "every loaf that goes along lies there (%d)" % n)
	ok(await press("buy:food") and int(d.provisions.food) == 1 and int(d.ostia) == o - 2 and count("food:") == n + 1, "a loaf is bought and lies on your side")
	ok(await press("buy:food") and await press("buy:food") and int(d.provisions.food) == 3, "two more")
	var second: String = P.pieces.filter(func(p): return String(p.key).begins_with("food:"))[n + 1].key
	ok(await press(second) and int(d.provisions.food) == 2 and int(d.ostia) == o - 4 and count(second) == 0, "the one that is pressed goes back, paid out again")
	for k in ["light", "medicine", "tools"]:
		ok(await press("buy:" + k) and int(d.provisions[k]) == 1, "one of %s" % k)
	while await press("buy:food"):
		pass
	ok(int(d.provisions.food) == 8 and words().contains("+8 bought"), "eight loaves and no more")
	ok(words().contains("For the next descent") and words().contains("Relics carried"), "the slate keeps the count")
	d.unlocked.append_array(["provisioner", "lamplighter", "surgeon"])
	while await press("buy:light"):
		pass
	while await press("buy:medicine"):
		pass
	while await press("buy:tools"):
		pass
	ok(count("food:") == 18 and count("light:") == 14 and count("medicine:") == 6 and count("tools:") == 5, "with every work done all of it still has its place")
	d.ostia = 1
	P.refresh()
	d.provisions.tools = 0
	P.refresh()
	ok(not await press("buy:tools"), "without ostia nothing comes across")

func _before_almonry() -> void:
	d.armoury = []
	for id in ["w_templar_hammer", "a_hauberk", "t_kings_ring", "w_stormglass_blade", "a_thorned_mail", "t_grave_moss", "w_bone_dice", "a_oilskin", "a_shroud", "w_witch_skull"]:
		d.armoury.append({"id": id, "runes": []})
	d.armoury[1].runes = ["r_iron"]
	d.provisions.belt = []
	d.belt_max = 2
	Abbey.save()

func _do_almonry() -> void:
	var n: int = d.stock.gear.size()
	var o := int(d.ostia)
	ok(count("good:") == n and count("price:") == n and n > 1, "%d pieces lie on the baize, each with its price" % n)
	var first: Dictionary = d.stock.gear[0].item
	var cost := int(d.stock.gear[0].price)
	var last_at: Vector2 = P.pieces.filter(func(p): return p.key == "good:%d" % (n - 1))[0].spot
	ok(await press("price:0") and int(d.ostia) == o - cost and d.armoury.any(func(x): return is_same(x, first)), "one is bought by its price (%d) and waits in the armoury" % cost)
	ok(count("good:") == n - 1 and P.pieces.filter(func(p): return p.key == "good:%d" % (n - 1))[0].spot == last_at, "the others keep their places")
	ok(await press("good:%d" % (n - 1)) and d.stock.gear.size() == n - 2, "one is bought by taking hold of it")
	var f: int = d.stock.flasks.size()
	ok(f > 2 and count("flask:") == f, "%d flasks lie in the straw" % f)
	ok(await press("flask:") and await press("flask:") and d.provisions.belt.size() == 2 and count("belt:") == 2, "two go on the belt")
	ok(not await press("flask:"), "a full belt takes no more")
	o = int(d.ostia)
	ok(await press("widen") and int(d.belt_max) == 3 and int(d.ostia) == o - 30, "a wider belt")
	ok(await press("widen") and int(d.belt_max) == 4 and not await press("widen"), "and another, and that is the widest")
	ok(count("arm") == 8, "eight of the armoury to a page")
	ok(await press_tip("The next page") and P.page2 == 1 and count("arm") == d.armoury.size() - 8, "and the rest on the next")
	await press_tip("The page before")
	var it: Dictionary = d.armoury[1]
	var v := Abbey.sell_value(it)
	o = int(d.ostia)
	var runes: int = d.runes.size()
	for p in P.pieces:
		if p.ref != null and is_same(p.ref, it):
			p.hit.button_down.emit()
			p.hit.pressed.emit()
			break
	await fr(2)
	ok(int(d.ostia) == o + v and not d.armoury.any(func(x): return is_same(x, it)) and d.runes.size() == runes + 1, "Fenn takes one for %d and its rune comes back" % v)
	d.armoury.clear()
	d.stock.gear.clear()
	d.stock.flasks.clear()
	P.refresh()
	await fr(3)
	ok(words().contains("shelves are bare") and words().contains("Nothing hangs"), "bare shelves and an empty armoury say so")
	d.ostia = 0
	P.refresh()
	ok(not await press("widen"), "without ostia nothing is sold")

func _before_sacristy() -> void:
	d.cleared = Data.STORY.order.slice(0, 5)
	d.relics = {}
	var all: Array = Run.C.relics.keys()
	for i in 21:
		d.relics[all[i]] = "veiled" if i in [3, 8, 20] else "known"
	d.carried = [all[0]]
	d.stock.relics = [{"id": all[30], "price": 70}, {"id": all[31], "price": 90}]
	Abbey.save()

func _do_sacristy() -> void:
	var all: Array = Run.C.relics.keys()
	ok(count("tooth:") == 5 and P.words.find_children("*", "BaseButton", true, false).filter(func(b): return String(b.tooltip_text).contains("ruler's keeping")).size() == 10, "five Teeth in the lid, ten niches say whose they wait for")
	ok(count("relic:") == 18, "seventeen in the first tray and one on the cloth (%d)" % count("relic:"))
	ok(Abbey.carry_cap() == 2 and await press("relic:" + all[1]) and d.carried == [all[0], all[1]], "one is laid on the cloth")
	ok(await press("relic:" + all[2]) and d.carried.size() == 2 and P.says_l.text.contains("can carry 2"), "and no more than the company can carry")
	ok(await press("relic:" + all[0]) and d.carried == [all[1]] and words().contains("1 of 2"), "one is taken back to the case")
	var o := int(d.ostia)
	var ip := int(Abbey.A.sacristy.identify)
	ok(P.pieces.any(func(p): return p.key == "relic:" + all[3] and p.id.begins_with("veil_")), "an unknown one lies under its veil")
	ok(await press("relic:" + all[3]) and d.relics[all[3]] == "known" and int(d.ostia) == o - ip and P.pieces.any(func(p): return p.id == all[3]), "Ide names it for %d" % ip)
	ok(count("sale:") == 2 and await press("price:0") and d.relics.get(all[30], "") == "known" and int(d.ostia) == o - ip - 70, "one is bought by its price")
	ok(P.page == 1 and P.pieces.any(func(p): return p.key == "relic:" + all[30]), "and lies in the second tray")
	ok(count("sale:") == 1 and await press("sale:1") and d.relics.get(all[31], "") == "known" and words().contains("Nothing more"), "the other by taking hold of it")
	ok(await press("relic:" + all[20]) and d.relics[all[20]] == "known", "a veiled one in the second tray")
	ok(await press_tip("The page before") and P.page == 0, "back to the first tray")
	d.ostia = 3
	d.relics[all[8]] = "veiled"
	P.refresh()
	ok(not await press("relic:" + all[8]), "without ostia she names nothing")
	d.relics = {}
	d.carried = []
	P.refresh()
	await fr(3)
	ok(words().contains("The case is empty"), "an empty case says so")

# ---------------------------------------------------------------- the Guesthouse (2026-12-24)
func _before_guesthouse() -> void:
	d.roster = d.roster.slice(0, 3)       # the shops before this one have been at work on the save
	for h in d.roster:
		h.gear = {"weapon": {}, "armor": {}, "trinket1": {}, "trinket2": {}}
		h.injuries = []
		h.shattered = 0
		h.deck = h.deck.filter(func(c): return c != "dread")
	d.unlocked.erase("beds")
	d.ostia = 900
	d.roster[0].gear.weapon = {"id": "w_templar_hammer", "runes": []}
	d.roster[0].gear.trinket1 = {"id": "t_grave_moss", "runes": []}
	d.party = [d.roster[0].id, d.roster[1].id]
	d.recruits = []
	for q in [["bulwark", "Debt", 2], ["duelist", "Faith", 1], ["elementalist", "Exile", 1]]:
		d.recruits.append({"hero": Abbey.make_hero(q[0], q[1], q[2]), "price": 24})
	Abbey.save()

func _do_guesthouse() -> void:
	var n: int = d.roster.size()
	ok(count("bed:") == Abbey.beds() and words().contains("Beds taken: %d of %d" % [n, Abbey.beds()]), "a hook to every bed, %d of them with a name" % n)
	ok(count("letter:") == 3 and count("price:") == 3 and words().contains(d.recruits[0].hero.name), "three letters, each with its price")
	ok(count("gear:") == 2 and words().contains("no armor") and words().contains("No wounds that show"), "the chosen guest's gear lies on the cloth, the rest is said to be missing")
	var o := int(d.ostia)
	var who: Dictionary = d.recruits[1].hero
	var stay: Vector2 = P.pieces.filter(func(p): return p.key == "letter:2")[0].spot
	ok(await press("price:1") and d.roster.size() == n + 1 and int(d.ostia) == o - 24 and P.sel_hero == int(who.id), "one is signed in by the price; the book turns to them")
	ok(count("letter:") == 2 and P.pieces.filter(func(p): return p.key == "letter:2")[0].spot == stay, "the other letters stay where they lay")
	ok(await press("take") and d.party.has(who.id) and words().contains("The company: 3 of 4"), "taken into the company")
	ok(await press("take") and not d.party.has(who.id), "and left behind again")
	ok(await press("letter:0") and d.roster.size() == n + 2, "one is signed in by the letter itself")
	ok(await press("bed:0") and P.sel_hero == int(d.roster[0].id) and count("gear:") == 2, "a slip on its hook turns to its guest")
	ok(await press_tip(Abbey.reason_rule(d.roster[1])) and P.sel_hero == int(d.roster[1].id), "so does a line in the book")
	# what a guest wears is changed here too (Cole, 2026-12-29)
	P.sel_hero = int(d.roster[0].id)
	P.refresh()
	var g0: Dictionary = d.roster[0]
	d.armoury.append({"id": "a_oilskin", "temper": 0, "runes": []})
	var had: int = d.armoury.size()
	ok(await press_tip("Click to see what the armoury has") and words().contains("From the armoury") and words().contains(Run.C.gear.a_oilskin.name), "an empty place opens the armoury at the page of what fits it")
	ok(await press_tip("Click to put it on") and g0.gear.armor.get("id", "") != "" and d.armoury.size() == had - 1 and P.fit_slot == "", "a press on a line puts it on, and the guest's page is back")
	ok(await press("gear:armor") and await press_tip("goes back to the armoury") and g0.gear.armor.is_empty() and d.armoury.size() == had, "and it is taken off again into the armoury")
	ok(P.fitting(g0, "weapon").all(func(it): return Run.C.gear[it.id].cls in [null, g0.key]), "nothing is offered that another calling alone can use")
	d.armoury.pop_back()
	P.sel_hero = int(d.roster[0].id)
	P.refresh()
	var arm: int = d.armoury.size()
	n = d.roster.size()
	ok(await press("away") and d.roster.size() == n - 1 and d.armoury.size() == arm + 2, "sent away, their gear stays")
	ok(words().contains("Choose a name") and not await press("take"), "nobody is chosen then")
	d.roster[0].shattered = 2
	d.party.clear()
	P.sel_hero = int(d.roster[0].id)
	P.refresh()
	ok(words().contains("Shattered: 2 descents") and not await press("take"), "a Shattered guest stays in bed")
	while d.roster.size() < Abbey.beds():
		d.roster.append(Abbey.make_hero("bulwark", "Debt"))
	P.refresh()
	ok(not await press("letter:") and not await press("price:"), "with every bed taken nobody is signed in")
	d.unlocked.append("beds")
	for i in 3:
		d.roster.append(Abbey.make_hero("duelist", "Debt"))
		d.recruits.append({"hero": Abbey.make_hero("duelist", "Debt"), "price": 0})
	P.refresh()
	ok(count("bed:") == 8 and await press_tip("The next page") and P.page == 1 and count("bed:") == d.roster.size() - 8, "more guests than hooks: a second page")
	P.page = 0
	d.recruits.clear()
	P.refresh()
	ok(words().contains("No one waits at the gate"), "an empty gate says so")
	while d.roster.size() > 2:
		d.roster.pop_back()
	P.sel_hero = int(d.roster[0].id)
	P.refresh()
	ok(not await press("away"), "the abbey cannot spare the last two")

# ---------------------------------------------------------------- the Chapter House (2026-12-24)
func _before_chapter() -> void:
	d.unlocked = d.unlocked.filter(func(x): return not Abbey.A.hub_unlocks.has(x) and not Run.C.unlocks.has(x))
	d.vows = []
	d.ostia = 900
	Abbey.save()

func _do_chapter() -> void:
	ok(count("open:works") == 1 and count("shut:") == 3, "the book of works lies open, three are shut")
	var o := int(d.ostia)
	ok(await press_tip("into the charter for 50") and d.unlocked.has("provisioner") and int(d.ostia) == o - 50 and count("seal:") == 1, "a work is signed: its seal lies on the page")
	ok(words().contains("1 of ") and words().contains("signed"), "the note keeps the count")
	ok(await press("shut:vows") and count("open:vows") == 1 and count("shut:") == 3 and count("seal:") == 0, "the vows are opened, the works go back to their place")
	var first: Dictionary = Run.C.ascension[0]
	var got := await press_tip(first.text)
	ok(got == (Run.asc_max() > 0) and d.vows.has(first.id) == got, "a vow can be sworn when it may be (%d open)" % Run.asc_max())
	if got:
		ok(count("vow:") == 1 and words().contains("1 sworn") and await press_tip(first.text) and d.vows.is_empty(), "and unsworn")
	ok(words().contains("XV ·"), "all fifteen are written")
	ok(await press("shut:callings") and words().contains("have come to the abbey"), "the callings")
	for k in Data.CLASS_ORDER:
		P.sel = {"kind": "calling", "key": k}
		P.refresh()
		ok(words().contains("Paths, chosen") or P._calling_hidden(k), "%s is written there whole" % k)
	ok(P.words.find_children("*", "UiCard", true, false).filter(func(c): return not c.is_queued_for_deletion()).size() >= 5, "its starting deck lies beside the book")
	ok(await press("shut:decks") and P.words.find_children("*", "UiCard", true, false).filter(func(c): return not c.is_queued_for_deletion()).is_empty(), "the decks; the cards are taken up again")
	ok(await press_tip("The next page") and P.page == 1, "a second page of them")
	P.page = 0
	var id: String = StarterDecks.all().keys()[0]
	var t := StarterDecks.task(id)
	P.sel = {"kind": "deck", "id": id}
	P.refresh()
	ok(words().contains(String(StarterDecks.name_of(id))) and words().contains("to go"), "a deck that is not earned says what is left to do")
	if not d.has("stats"):
		d.stats = {}
	d.stats[t.key] = int(t.need)
	P.refresh()
	if StarterDecks.task_done(id):
		o = int(d.ostia)
		ok(await press_tip("into the charter for %d" % int(StarterDecks.deck(id).cost)) and StarterDecks.owned(id) and int(d.ostia) < o and count("deck:") == 1, "an earned deck is sealed")
	else:
		ok(false, "the deck's task can be done in this test")

func _before_scriptorium() -> void:
	d.ostia = 100
	d.doors = ["drowned"]
	d.cleared = []
	var ks: Array = Data.WORLDS.drowned.foes
	d.codex.foes[ks[0]] = [2, 1]
	d.codex.foes[ks[1]] = [4, 3]
	d.codex.foes["burning_lung"] = [9, 9]
	Abbey.save()

## the line of a list that says `t`
func _line(t: String) -> bool:
	for l in P.words.find_children("*", "Label", true, false):
		if l.text != t or l.is_queued_for_deletion():
			continue
		for b in P.words.get_children():
			if b is Button and not b.is_queued_for_deletion() and b.get_meta("ink", "") == "wash" and (b as Button).get_rect().has_point((l as Label).get_rect().get_center()):
				b.pressed.emit()
				await fr(2)
				return true
	return false

func _all() -> String:
	var o := words()
	for l in P.words.find_children("*", "RichTextLabel", true, false):
		if not l.is_queued_for_deletion():
			o += l.get_parsed_text() + "\n"
	return o

func _whole() -> bool:
	for l in P.words.find_children("*", "RichTextLabel", true, false):
		if not l.is_queued_for_deletion() and l.visible and (l as RichTextLabel).get_content_height() > l.size.y + 3.0:
			return false
	return true

func _do_scriptorium() -> void:
	var ks: Array = Data.WORLDS.drowned.foes
	var o := int(d.ostia)
	ok(count("tab:") == 6 and count("album") == 1 and _all().contains("Bestiary") and _all().contains("entries begun"), "the Codex lies open at the Bestiary, six tongues at its edge, the Album beside it")
	ok(P.sel.get("key", "") == ks[1] and _all().contains("met 4, slain 3"), "it lies open at the foe met last")
	P.sel = {}
	P.refresh()
	ok(count("slip") == 0 and _all().contains("Choose an entry"), "nothing chosen: a word of Lucan's, no slip")
	ok(await _line(Data.ENEMIES[ks[0]].name) and _all().contains("met 2, slain 1") and _all().contains("Moves"), "an entry opens on the right-hand page")
	ok(_all().contains("courses") and count("slip") == 1, "its courses are unknown: a slip offers a study")
	ok(await press("slip") and int(d.ostia) == o - int(Abbey.A.scriptorium.study) and Abbey.codex_depth(ks[0]) == 3 and count("slip") == 0 and _all().contains("Courses:"), "the study is paid (%d) and written out" % int(Abbey.A.scriptorium.study))
	# the keys and the pad walk over the same buttons as the pointer (KeyWalk)
	d.codex.foes[ks[2]] = [1, 0]
	P.sel = {"kind": "foe", "key": ks[2]}
	P.refresh()
	await fr(60)        # the door's ink has gone from the screen
	var walk := root.get_node_or_null("KeyWalk")
	var reach: Array = walk.things().filter(func(x): return x.has("node")).map(func(x): return x.node) if walk != null else []
	var miss: Array = P.pieces.filter(func(p): return p.hit != null and not p.hit.disabled and p.hit.mouse_default_cursor_shape == Control.CURSOR_POINTING_HAND and not reach.has(p.hit)).map(func(p): return p.key)
	var lines: int = P.words.get_children().filter(func(b): return b is Button and b.get_meta("ink", "") == "wash" and not b.is_queued_for_deletion() and not reach.has(b)).size()
	ok(not reach.is_empty() and miss.is_empty() and lines == 0, "keys and the pad reach every tongue, slip, corner, line and the Album (missed: %s, %d lines)" % [", ".join(miss), lines])
	ok(await _line(Data.ENEMIES[ks[1]].name) and count("slip") == 0 and _all().contains("Courses:"), "one slain three times needs none")
	d.ostia = int(Abbey.A.scriptorium.study) - 1
	d.codex.foes[ks[2]] = [1, 0]
	P.refresh()
	ok(await _line(Data.ENEMIES[ks[2]].name) and count("slip") == 1 and not await press("slip") and _all().contains("Moves seen") and _all().contains("Slay one"), "met but never slain: only the names of its moves; without ostia no study")
	d.ostia = 100
	var n0: int = (P as TableScriptorium).pages_n
	ok(n0 > 1 and count("back") == 0 and await press("next") and count("back") == 1 and _all().contains("leaf 2 of %d" % n0), "a lifted corner turns to the rest of the list (%d leaves)" % n0)
	ok(await press("back") and count("back") == 0, "and back")
	# a foe with more to say than a page holds
	P.sel = {"kind": "foe", "key": "burning_lung"}
	P.refresh()
	await fr()
	var a := _all()
	ok(_whole(), "nothing written is cut off")
	ok((P as TableScriptorium).more and await press_tip("The rest of what") and (P as TableScriptorium).over and _all() != a and await press_tip("first part of it") and _all() == a, "a long account has a second part, and back")
	var last: Dictionary = Data.ENEMIES.burning_lung.phases.back()
	await press_tip("The rest of what")
	ok(_all().contains(String(last.text).left(30)) and _whole(), "to the last of its phases")
	var long := []
	for k in Data.ENEMIES:
		d.codex.foes[k] = [9, 9]
		for side in [false, true]:
			P.sel = {"kind": "foe", "key": k}
			(P as TableScriptorium).over = side
			P.refresh()
			if not _whole():
				long.append(k)
	ok(long.is_empty(), "every foe's account has its place on the page (%s)" % ", ".join(long.slice(0, 8)))
	for id in Tutor.data().order:
		P.tab = "lessons"
		for side in [false, true]:
			P.sel = {"kind": "lesson", "id": id}
			(P as TableScriptorium).over = side
			P.refresh()
			if not _whole():
				long.append(id)
	ok(long.is_empty(), "and every tip (%s)" % ", ".join(long.slice(0, 8)))
	P.tab = "worlds"
	d.doors = Data.STORY.order.duplicate()
	d.cleared = Data.STORY.order.duplicate()
	for k in Data.STORY.order:
		for t in ["worlds", "truth"]:
			P.tab = t
			P.sel = {"kind": "world" if t == "worlds" else "page", "key": k}
			P.refresh()
			if not _whole():
				long.append(t + " " + k)
	ok(long.is_empty(), "and every world and page of the Truth (%s)" % ", ".join(long.slice(0, 8)))
	d.doors = ["drowned"]
	d.cleared = []
	P.tab = "bestiary"
	P.sel = {}
	P.refresh()
	await fr()
	for t in [["ledger", "cards earned"], ["worlds", "Fifteen doors"], ["truth", "Every Tooth"], ["chronicle", "Descents begun"], ["lessons", "Every tip"]]:
		ok(await press("tab:" + t[0]) and P.tab == t[0] and _all().contains(t[1]) and P.pieces.any(func(p): return p.key == "tab:%s:on" % t[0]), "the tongue opens %s" % t[0])
	ok(P.pieces.filter(func(p): return String(p.key).ends_with(":l")).size() == 5, "what was turned past lies at the left")
	var id: String = Tutor.data().order[0]
	ok(await _line(Tutor.lesson_of(id).title) and count("slip") == 1, "a tip is read at length")
	ok(await press("slip") and P.says_l.text.contains("play again"), "and will play again")
	ok(await press_tip("no tip plays") and d.tutor_off, "tips are turned off here")
	ok(await press_tip("plays once") and not d.tutor_off, "and on")
	await press("tab:ledger")
	var c: String = Unlocks.ledger("")[0]
	ok(await _line(Data.CARDS[c].name) and P.words.find_children("*", "", true, false).any(func(x): return x is CardLie), "a deed of the Ledger shows its card lying on the page")
	ok(await press_tip(String(Data.HEROES[Data.CLASS_ORDER[0]].name)) and P.ledger_cls == Data.CLASS_ORDER[0] and await press_tip("Every calling") and P.ledger_cls == "", "the Ledger is sorted by calling")
	await press("tab:worlds")
	ok(await _line("I · %s" % Data.WORLDS.drowned.name) and _all().contains("The road:") and _all().contains("Ruler"), "a world is read")
	ok(await _line("II · Sealed") and _all().contains("to open it"), "a sealed one says what opens it")
	await press("tab:truth")
	ok(await _line("Page I") and _all().contains("ruled and blank"), "a page of the Truth not yet written")
	d.cleared = ["drowned"]
	P.refresh()
	ok(_all().contains(String(Abbey.A.pages.drowned).left(20)), "and written, once its Tooth is home")
	await press("tab:chronicle")
	ok(_all().contains(d.roster[0].name), "the Chronicle names the guests")
	ok(await press("album") and P.album != null, "the Album is opened from the desk")
	P.album.queue_free()
	P.album = null
	await fr(3)

# ---------------------------------------------------------------- the Infirmarium (2026-12-24)
var ward := {}              # the guests as they were: the shops after this one count them

func _before_infirmarium() -> void:
	ward = {"roster": d.roster.duplicate(true), "ostia": d.ostia}
	while d.roster.size() < 9:
		d.roster.append(Abbey.make_hero(Data.CLASS_ORDER[d.roster.size() % Data.CLASS_ORDER.size()], "Faith", 1))
	var h: Dictionary = d.roster[0]
	h.stress = 120
	h.injuries = ["broken_arm", "festering", "shaken"]
	h.deck.append("dread")
	h.shattered = 2
	d.roster[1].stress = 40
	Abbey.save()

func _do_infirmarium() -> void:
	var h: Dictionary = d.roster[0]
	var A: Dictionary = Abbey.A.infirmarium
	var id := int(h.id)
	ok(count("patient:") == 7 and count("own:") >= 7 and P.pieces.filter(func(p): return p.place == "theirs").size() == 1, "seven patients to a page, each with their own thing, the chosen one's on the sheet")
	ok(String(P.pieces.filter(func(p): return String(p.key).begins_with("patient:"))[0].key) == "patient:%d" % id and P.sel_hero == id, "the worst off lies first, their sheet laid out")
	ok(await press("patient:%d" % int(d.roster[1].id)) and P.sel_hero == int(d.roster[1].id) and words().contains("Stress  40 / 200") and words().contains("No injuries"), "a press on a slip lays that patient's sheet out")
	ok(P.pieces.any(func(p): return p.key == "own:%d" % int(d.roster[1].id) and p.place == "theirs") and P.pieces.any(func(p): return p.key == "own:%d" % id and p.place == "own"), "and their thing on it; the other goes back to its slip")
	ok(not await press("remedy:dread") and not await press("remedy:mend"), "what they do not need cannot be bought")
	ok(await press("patient:%d" % id) and words().contains("Shattered. 2 descents") and words().contains("Dread and afflictions in the deck: 1") and count("treat:") == 3, "the worst off: three hurts written by the body, Dread, Shattered")
	var o := int(d.ostia)
	ok(await press("treat:broken_arm") and not Abbey.hero(id).injuries.has("broken_arm") and int(d.ostia) == o - int(A.treat.price), "a hurt is set by its slip (%d)" % int(A.treat.price))
	ok(await press_tip("Shaken") and Abbey.hero(id).injuries == ["festering"], "and by the part of the body itself")
	o = int(d.ostia)
	ok(await press("remedy:ease") and int(Abbey.hero(id).stress) == 120 - int(A.ease.n) and int(d.ostia) == o - int(A.ease.price), "vinegar and smoke ease %d stress" % int(A.ease.n))
	ok(await press("remedy:dread") and Run.dread_count(Abbey.hero(id).deck) == 0, "the Dread is lifted")
	ok(await press("remedy:mend") and Abbey.can_descend(Abbey.hero(id)) and words().contains("Fit to descend"), "the Shattered is mended")
	ok(await press_tip("The next page") and count("patient:") == d.roster.size() - 7, "the other patients on the next page")
	ok(await press_tip("The page before") and count("patient:") == 7, "and back")
	# a save read anew between the drawing and the press: the living hero is the one that is treated
	Run.meta.roster = Run.meta.roster.map(func(x): return x.duplicate(true))
	d = Run.meta
	var s0 := int(Abbey.hero(id).stress)
	ok(await press("remedy:ease") and int(Abbey.hero(id).stress) < s0, "the hero is looked up when it is pressed")
	d.ostia = 5
	P.refresh()
	ok(not await press("remedy:ease") and not await press("treat:festering"), "without ostia nothing is done")
	d.ostia = 900
	d.roster = []
	P.refresh()
	await fr(3)
	ok(words().contains("Nobody lies here") and count("patient:") == 0 and not await press("remedy:ease"), "an empty ward says so")
	d.roster = ward.roster
	d.ostia = ward.ostia
	Abbey.save()
	P.refresh()
