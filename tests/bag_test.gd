extends SceneTree
# What the company carries (Cole, 2026-12-24; scripts/bag_view.gd). Every function of the old sheet "The Company" stays and does the same; a thing can be taken off and handed on; what is written before a thing is given is what then happens;
# looking changes nothing of the run; presses are no more than they were; mouse, dragging and keys; nothing lies over anything else; all worlds, all heroes; the old sheet when it is off.
var fails := 0
var m: Node
var ui: RunUI

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func frames(n: int) -> void:
	for k in n:
		await process_frame

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_bag"
	root.size = Vector2i(1600, 1000)
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await frames(4)
	Tutor.quiet = true
	ui = m.run_ui
	m.hub.visible = false
	UiStyle.settings["bag_view"] = true
	await shown()
	await wearing()
	await alike()
	await handing()
	await taking_off()
	await foretold()
	await not_theirs()
	await dragging()
	await keys()
	await satchel()
	await deck()
	await looking()
	await kept()
	await layout()
	await everywhere()
	seated()
	await heads()
	await dead()
	await off()
	SaveIO.remove(Run.meta_path())
	print("all ok" if fails == 0 else "%d failed" % fails)
	quit(1 if fails > 0 else 0)

func thing(id: String, runes := []) -> Dictionary:
	return {"id": id, "runes": runes}

const NAMES := ["Gunnhild", "Isaut of the Gate", "Bede", "Thibault"]
func at(party := ["bulwark", "hexweaver", "vessel", "duelist"], stash := [], world := "drowned", camp := false) -> void:
	if ui.camp != null:
		ui.camp.leave()
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	ui.visible = true
	ui.hub_world = "drowned"
	seed(7)
	ui._begin_run()
	await process_frame
	Run.r.world = world
	Run.move_to(Run.next_nodes()[0])
	Run.node(Run.r.at).type = "waypoint" if camp else "foe"
	Run.r.resolving = Run.r.at if camp else ""
	while Run.r.heroes.size() < party.size():
		Run.r.heroes.append(Run.r.heroes[0].duplicate(true))
	Run.r.heroes.resize(party.size())
	for i in party.size():
		var h: Dictionary = Run.r.heroes[i]
		h.key = String(party[i]).get_slice("/", 0)
		h.subclass = String(party[i]).get_slice("/", 1) if "/" in String(party[i]) else ""
		h.name = NAMES[i % 4]
		h.deck = Data.HEROES[h.key].get("deck", []).duplicate()
		h.injuries = []
		h.talents = []
		h.gear = {"weapon": {}, "armor": {}, "trinket1": {}, "trinket2": {}}
		h.hp = Run.max_hp(h)
	Run.r.stash = stash.map(func(q): return thing(q) if q is String else q)
	Run.save()
	ui.show_roster()
	await frames(3)

func bag() -> BagView:
	return ui.camp as BagView

func aim(kind: String, a = null, slot := "") -> Dictionary:
	for q in bag().aims:
		if q.kind == kind and ((kind == "spare" and q.it.id == a) or (kind == "slot" and q.hero == a and q.slot == slot) or (kind == "hero" and q.hero == a) or kind == "bag"):
			return q
	return {}

var presses := 0
func press(kind: String, a = null, slot := "") -> void:
	presses += 1
	await frames(3)
	var q := aim(kind, a, slot)
	if q.is_empty():
		ok(false, "there is no %s %s %s to press" % [kind, a, slot])
		return
	q.btn.pressed.emit()
	await frames(2)

func words() -> Array:
	return ui.screen.find_children("*", "Label", true, false).filter(func(l): return not l.is_queued_for_deletion() and l.is_visible_in_tree()).map(func(l): return String(l.text))

func says(t: String) -> bool:
	return words().any(func(w): return w.contains(t))

# ------------------------------------------------------------------
## All that the old sheet told is there: the commission, the world, doom, stores, relics, belt, every hero's state.
func shown() -> void:
	await at(["bulwark", "hexweaver", "vessel"], ["w_ash_staff"])
	Run.r.commission = Data.COMMISSIONS.drowned[0].ruler
	Run.r.relics = ["rl_hourglass", "rl_black_pearl"]
	Run.r.belt = ["fl_heal"]
	Run.r.runes = ["r_iron", "r_iron"]
	Run.r.gold = 77
	Run.r.supplies.light = 0
	Run.r.heroes[1].injuries = ["broken_ribs"]
	Run.r.heroes[1].hp = 11
	ui.show_roster()
	await frames(3)
	var miss := []
	for t in [Data.ENEMIES[Run.r.commission].name, Run.world_name(), "doom", "darkness", "77", "gold", "food", "light", "medicine", "tools", "relics, 2 of %d" % Run.relic_cap(), "Hourglass", "Pearl", Data.CARDS.fl_heal.name, "Iron", "×2",
			"Gunnhild", "Isaut", "Broken Ribs", "11/", "Ash Staff", "for an Elementalist: none is here", "no weapon", "Back to the map"]:
		if not says(t) and not ui.screen.find_children("*", "Button", true, false).any(func(b): return b.text == t):
			miss.append(t)
	ok(miss.is_empty(), "everything the old sheet told is there %s" % str(miss))
	bag()._ptr = aim("hero", 1).rect.get_center()
	await frames(3)
	ok(says("level 1") and says("grit") and says("-6 max HP"), "a hero pointed at: calling, level, experience, grit, bonuses, wounds")
	Run.r.heroes[1].injuries = ["broken_ribs", "festering"]
	ui.show_roster()
	await frames(3)
	var two: Array = ui.screen.find_children("*", "Label", true, false).filter(func(l): return l.text == "2 wounds" and l.is_visible_in_tree())
	ok(two.size() == 1 and two[0].get_theme_font("font").get_string_size("2 wounds", HORIZONTAL_ALIGNMENT_LEFT, -1, 17).x <= two[0].size.x and says("Broken Ribs (") and says("Festering Wound ("), "two wounds are counted beside the ampoules and named when the hero is pointed at")
	bag()._ptr = Vector2(-50, -50)

## Putting a thing on is Run.equip, in no more presses than before, and the trinket's place can be chosen.
func wearing() -> void:
	await at(["bulwark", "hexweaver"], ["w_rusted_mace", "t_rosary", "t_eel_tooth", "t_salt_pouch"])
	presses = 1                              # "The company"
	await press("spare", "w_rusted_mace")
	await press("hero", 0)
	ok(Run.r.heroes[0].gear.weapon.get("id", "") == "w_rusted_mace" and Run.r.stash.size() == 3 and presses == 3, "a weapon is put on in %d presses from the chart (3 before)" % presses)
	await press("spare", "t_rosary")
	await press("hero", 0)
	await press("spare", "t_eel_tooth")
	await press("slot", 0, "trinket2")
	ok(Run.r.heroes[0].gear.trinket1.id == "t_rosary" and Run.r.heroes[0].gear.trinket2.id == "t_eel_tooth", "two trinkets, each in its place")
	await press("spare", "t_salt_pouch")
	await press("slot", 0, "trinket2")
	ok(Run.r.heroes[0].gear.trinket2.id == "t_salt_pouch" and Run.r.stash.size() == 1 and Run.r.stash[0].id == "t_eel_tooth", "the second one is changed for another, the first stays")
	var saved := JSON.stringify(Run.r.heroes[0].gear)
	Run.load_run()
	ok(JSON.stringify(Run.r.heroes[0].gear) == saved, "and it is saved at once")

## Two that are alike are two things (Array.erase took the first and left the other in both places).
func alike() -> void:
	await at(["bulwark"], ["t_eel_tooth", "t_eel_tooth"])
	Run.equip(Run.r.heroes[0], Run.r.stash[1])
	Run.r.heroes[0].gear.trinket1.runes.append("r_iron")
	ok(Run.r.stash.size() == 1 and Run.r.stash[0].runes.is_empty(), "of two things alike each is its own")

func handing() -> void:
	await at(["bulwark", "hexweaver", "bulwark"], ["t_rosary"])
	Run.r.heroes[0].gear.trinket1 = thing("t_eel_tooth", ["r_ward"])
	Run.r.heroes[0].gear.weapon = thing("w_rusted_mace")
	Run.r.heroes[2].gear.weapon = thing("w_templar_hammer")
	ui.show_roster()
	presses = 1
	await press("slot", 0, "trinket1")
	await press("hero", 1)
	ok(Run.r.heroes[1].gear.trinket1.get("runes", []) == ["r_ward"] and Run.r.heroes[0].gear.trinket1.is_empty() and Run.r.stash.size() == 1 and presses == 3, "handed straight from one to the other, its rune still in it, in 3 presses")
	await press("slot", 0, "weapon")
	await press("hero", 2)
	ok(Run.r.heroes[0].gear.weapon.id == "w_templar_hammer" and Run.r.heroes[2].gear.weapon.id == "w_rusted_mace", "where the place is taken they exchange")
	await press("slot", 0, "weapon")
	await press("hero", 1)
	ok(Run.r.heroes[0].gear.weapon.get("id", "") == "w_templar_hammer" and not bag().held.is_empty() and says("cannot use"), "who cannot use it does not get it, and is said why")
	await press("slot", 0, "weapon")
	ok(bag().held.is_empty(), "pressed again it is put back")

func taking_off() -> void:
	await at(["bulwark", "hexweaver"], [])
	var h: Dictionary = Run.r.heroes[0]
	h.gear.armor = thing("a_padded_jack")
	h.hp = Run.max_hp(h)
	var full: int = h.hp
	ui.show_roster()
	await press("slot", 0, "armor")
	await press("bag")
	ok(h.gear.armor.is_empty() and Run.r.stash.size() == 1 and int(h.hp) == full - 5, "taken off into the satchel; the health above the new limit is gone, as ever")
	await press("spare", "a_padded_jack")
	await press("bag")
	ok(Run.r.stash.size() == 1 and bag().held.is_empty(), "a spare thing pressed on the satchel stays spare")

## The figures shown before are the figures after, for every piece of gear.
func foretold() -> void:
	var bad := []
	for id in Run.C.gear:
		var g: Dictionary = Run.C.gear[id]
		await at([g.cls if g.cls != null else "hexweaver"], [thing(id, ["r_salt", "r_blood"])])
		var h: Dictionary = Run.r.heroes[0]
		var slot := Run.place_for(h, Run.r.stash[0])
		var a := BagView.figures(h)
		var ch := BagView.change(h, slot, Run.r.stash[0])
		await press("spare", id)
		bag()._ptr = aim("slot", 0, slot).rect.get_center()
		await frames(2)
		var on_screen: Array = words()
		await press("slot", 0, slot)
		var b := BagView.figures(h)
		var n := 0
		for w in BagView.WORDS:
			if int(a.get(w[0], 0)) != int(b.get(w[0], 0)):
				n += 1
				var line := "%s  %d → %d" % [w[1], int(a.get(w[0], 0)), int(b.get(w[0], 0))]
				if w[0] == "stress_res":
					line = "stress  %s → %s%%" % [BagView.signed(-int(a.get(w[0], 0))), BagView.signed(-int(b.get(w[0], 0)))]
				if not on_screen.any(func(t): return t.begins_with(line)):
					bad.append("%s: %s" % [id, line])
		if n != ch.size() or n == 0:
			bad.append("%s: %d told, %d true" % [id, ch.size(), n])
	ok(bad.is_empty(), "what is written beforehand is what happens, for all %d pieces %s" % [Run.C.gear.size(), str(bad.slice(0, 5))])

func not_theirs() -> void:
	await at(["vessel", "billman"], ["w_ash_staff", "a_brigandine"])
	ok(says("none is here"), "a thing nobody present can use says so")
	await press("spare", "w_ash_staff")
	await press("hero", 0)
	ok(Run.r.stash.size() == 2 and not bag().held.is_empty(), "and nobody gets it")
	await press("spare", "w_ash_staff")
	await press("spare", "a_brigandine")
	await press("slot", 1, "weapon")          # any place of theirs will do: it finds its own
	ok(Run.r.heroes[1].gear.armor.get("id", "") == "a_brigandine", "a thing given to the wrong place of the right hero goes to its own")

# ------------------------------------------------------------------ the hand
func mouse(p: Vector2) -> void:
	var e := InputEventMouseMotion.new()
	e.position = root.get_final_transform() * (root.canvas_transform * p)
	e.global_position = e.position
	Input.parse_input_event(e)
	await frames(2)

func button(p: Vector2, down: bool, which := MOUSE_BUTTON_LEFT) -> void:
	var e := InputEventMouseButton.new()
	e.button_index = which
	e.pressed = down
	e.position = root.get_final_transform() * (root.canvas_transform * p)
	e.global_position = e.position
	Input.parse_input_event(e)
	await frames(2)

func dragging() -> void:
	await at(["bulwark", "hexweaver"], ["a_hauberk", "t_rosary"])
	var from: Vector2 = aim("spare", "a_hauberk").rect.get_center()
	var to: Vector2 = aim("slot", 1, "armor").rect.get_center()
	await mouse(from)
	await button(from, true)
	await mouse(from + Vector2(6, 0))
	ok(bag().held.is_empty(), "a hand that trembles is not a drag")
	await mouse(from + Vector2(40, -40))
	ok(not bag().held.is_empty(), "pressed and moved, the thing is in the hand")
	await mouse(to)
	await button(to, false)
	await frames(3)
	ok(Run.r.heroes[1].gear.armor.get("id", "") == "a_hauberk" and bag().held.is_empty(), "let go over a place, it is put on")
	from = aim("slot", 1, "armor").rect.get_center()
	await mouse(from)
	await button(from, true)
	await mouse(Vector2(800, 300))
	await button(Vector2(800, 120), false)
	ok(Run.r.heroes[1].gear.armor.get("id", "") == "a_hauberk" and bag().held.is_empty(), "let go over nothing, it goes back")
	await mouse(from)
	await button(from, true)
	await mouse(Vector2(800, 850))
	await button(Vector2(800, 850), false)
	ok(Run.r.heroes[1].gear.armor.is_empty() and Run.r.stash.size() == 2, "let go among the spare things, it is taken off")
	from = aim("spare", "t_rosary").rect.get_center()
	await mouse(from)
	await button(from, true)
	await button(from, false)
	ok(not bag().held.is_empty(), "a plain press takes it up")
	await button(from, true, MOUSE_BUTTON_RIGHT)
	ok(bag().held.is_empty(), "the right button puts it back")

func keys() -> void:
	var kw: Node = root.get_node_or_null("KeyWalk")
	if kw == null:
		kw = load("res://scripts/key_walk.gd").new()
		root.add_child(kw)
	await at(["bulwark", "hexweaver", "vessel", "duelist"], ["a_hauberk", "t_rosary", "w_ash_staff", "a_shroud", "t_kings_ring", "a_oilskin", "a_padded_jack"])
	Run.r.relics = ["rl_hourglass", "rl_black_pearl", "rl_field_kettle"]
	Run.r.belt = ["fl_heal", "fl_frost"]
	Run.r.runes = ["r_iron", "r_eye"]
	ui.show_roster()
	await frames(3)
	var got: Array = kw.things().map(func(x): return x.get("node"))
	var missed: Array = ui.screen.find_children("*", "Button", true, false).filter(func(b): return not b.is_queued_for_deletion() and b.is_visible_in_tree() and not got.has(b)).map(func(b): return b.text)
	ok(missed.is_empty(), "the keyboard and the gamepad reach everything %s" % str(missed.slice(0, 8)))
	await press("spare", "a_hauberk")
	var e := InputEventKey.new()
	e.keycode = KEY_ESCAPE
	e.pressed = true
	Input.parse_input_event(e)
	await frames(3)
	ok(bag() != null and bag().held.is_empty(), "Esc puts back what is held")
	ok(kw._back(m) and ui.camp == null, "and then leads back to the chart")
	ui.show_roster()
	await frames(2)
	await press("hero", 0)
	ok(bag().leaf == 0 and kw._back(m) and bag().leaf == -1, "Esc shuts a hero's deck")

func satchel() -> void:
	await at(["bulwark"], range(23).map(func(i): return Run.C.gear.keys()[i % Run.C.gear.size()]))
	var seen := {}
	for p in 3:
		for q in bag().aims:
			if q.kind == "spare":
				seen[q.index] = true
		await press("bag")
	ok(seen.size() == 23 and bag().page == 0, "23 spare things turn over in the satchel, ten at a time")
	var sr: int = ui.serial
	await press("bag")
	ok(ui.serial == sr, "and turning over is nobody else's business (no new step for the others)")

func deck() -> void:
	await at(["bulwark/last_bastion", "hexweaver"], [])
	var h: Dictionary = Run.r.heroes[0]
	h.injuries = ["festering"]
	h.talents = ["tough", "grit"]
	h.level = 7
	ui.show_roster()
	await press("hero", 0)
	await frames(4)
	var n := {}
	for c in Run.full_deck(h):
		n[c] = int(n.get(c, 0)) + 1
	var cs := bag().sheet.get_children().filter(func(x): return x is UiCard and not x.is_queued_for_deletion()).map(func(x): return x.card_id)
	ok(cs.size() == n.size() and n.keys().all(func(k): return cs.has(k)) and bag().cards.size() == n.size(), "the whole deck lies there as cards, the wound's curse among them")
	ok(n.values().filter(func(v): return v > 1).all(func(v): return says("×%d" % v)), "how many of each")
	ok(says("Tough as Old Rope") and says("Hard to Kill") and says("Festering Wound") and says("Last Bastion, level 7") and says("%d cards" % Run.full_deck(h).size()), "level, path, talents and wounds beside it")
	var other: Array = bag().sheet.get_children().filter(func(b): return b is Button and b.text == Run.r.heroes[1].name)
	other[0].pressed.emit()
	await frames(3)
	ok(bag().leaf == 1, "and from there to the next hero's")

## Opening, pointing, taking up, putting back, turning over and reading decks change nothing.
func looking() -> void:
	await at(["bulwark", "hexweaver"], ["a_hauberk", "t_rosary"])
	Run.node(Run.r.at).erase("room")
	seed(5)
	Run.rint(3)
	var before := Coop.run_checksum()
	var file := FileAccess.get_file_as_string(Run.run_path())
	ui.show_roster()
	await press("spare", "a_hauberk")
	await press("spare", "a_hauberk")
	await press("hero", 1)
	bag()._shut_leaf()
	await frames(2)
	ok(Coop.run_checksum() == before and FileAccess.get_file_as_string(Run.run_path()) == file, "only looking changes nothing, draws no lot and writes no save")

## A deed leaves the same run behind as the same calls of Run.
func kept() -> void:
	await at(["bulwark", "hexweaver"], ["a_hauberk", "t_rosary", "a_oilskin"])
	await press("spare", "a_hauberk")
	await press("hero", 0)
	await press("spare", "a_oilskin")
	await press("hero", 0)
	await press("slot", 0, "armor")
	await press("hero", 1)
	var a := JSON.stringify([Run.r.heroes, Run.r.stash], "", true)
	await at(["bulwark", "hexweaver"], ["a_hauberk", "t_rosary", "a_oilskin"])
	Run.equip(Run.r.heroes[0], Run.r.stash[0])
	Run.equip(Run.r.heroes[0], Run.r.stash[1])
	Run.hand_on(Run.r.heroes[0], "armor", Run.r.heroes[1])
	ok(a == JSON.stringify([Run.r.heroes, Run.r.stash], "", true), "what is done is done by Run's own calls")

func layout() -> void:
	var bad := []
	var ids: Array = Run.C.gear.keys()
	for n in [0, 1, 4, 5, 9, 10]:
		await at(["bulwark", "hexweaver", "alchemist", "oracle"], ids.slice(17, 17 + n))
		for i in 4:
			for s in Run.SLOTS:
				var fits: Array = ids.filter(func(k): return Run.can_wear(Run.r.heroes[i], thing(k)) and String(s).begins_with(String(Run.C.gear[k].slot)))
				Run.r.heroes[i].gear[s] = thing(fits[(i * 3 + n) % fits.size()])
		Run.r.relics = Run.C.relics.keys().slice(n * 6, n * 6 + [4, 6, 8, 10, 10, 11][[0, 1, 4, 5, 9, 10].find(n)])
		Run.r.runes = Run.C.runes.keys().slice(0, n + 1)
		Run.r.belt = Run.C.consumables.slice(n % 5, n % 5 + 1 + n % 4) if Run.C.consumables is Array else []
		ui.show_roster()
		await frames(3)
		var rs := []
		for l in ui.screen.find_children("*", "Label", true, false):
			if l.is_queued_for_deletion() or not l.is_visible_in_tree() or l.text == "" or l == bag()._line:
				continue
			var f: Font = l.get_theme_font("font")
			var w := 0.0
			for t in l.text.split("\n"):
				w = maxf(w, f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, l.get_theme_font_size("font_size")).x)
			if l.autowrap_mode != TextServer.AUTOWRAP_OFF or l.clip_text:
				w = minf(w, l.size.x)
			var r: Rect2 = l.get_global_rect()
			var x: float = r.position.x if l.horizontal_alignment == HORIZONTAL_ALIGNMENT_LEFT else (r.end.x - w if l.horizontal_alignment == HORIZONTAL_ALIGNMENT_RIGHT else r.get_center().x - w * 0.5)
			var hgt: float = l.get_theme_font_size("font_size") * 0.8 * maxi(1, l.get_line_count())
			rs.append([Rect2(x, r.position.y + 5.0, w, hgt), l.text])
		for i in rs.size():
			if not Rect2(0, 0, 1600, 1000).encloses(rs[i][0]):
				bad.append("%d: out %s %s" % [n, rs[i][1], rs[i][0]])
			for j in i:
				var q: Rect2 = rs[i][0].intersection(rs[j][0])
				if q.size.x > 3.0 and q.size.y > 4.0:
					bad.append("%d: %s over %s %s" % [n, rs[i][1], rs[j][1], q.size])
	ok(bad.is_empty(), "no word lies over another, none outside (%d) %s" % [bad.size(), str(bad.slice(0, 12))])

func everywhere() -> void:
	var bad := []
	var hs := []
	for k in Data.HEROES:
		hs.append(k)
		for s in Data.HEROES[k].subclasses:
			hs.append("%s/%s" % [k, s])
	var i := 0
	for w in Data.WORLDS:
		for camp in [false, true]:
			await at(range(4).map(func(k): return hs[(i * 4 + k) % hs.size()]), ["a_hauberk"], w, camp)
			i += 1
			if bag() == null or bag().lamp == camp or bag().seats.size() != 4 or bag().cloths.size() != 4:
				bad.append("%s %s" % [w, camp])
	ok(bad.is_empty(), "round the fire at the camp, round the lantern between rooms, in all %d worlds %s" % [Data.WORLDS.size(), str(bad)])
	await at(["bulwark"], ["a_hauberk"], "drowned", true)
	bag().back.call()
	ok(ui.camp == null or ui.camp.kind == "way", "from the camp back to the camp")

## Nobody sits over the sea (Cole, 2026-12-24, of the lighthouse): in rooms whose floor ends (data/lantern_rooms.json) even the widest of the company is inside it, on each of the four places; and no place of the circle was moved without the table.
func seated() -> void:
	var T: Dictionary = Lighting._json("res://data/lantern_rooms.json")
	var bad := []
	var n := 0
	for r in T:
		if String(r).begins_with("_"):
			continue
		if not ResourceLoader.exists("res://assets/art/rooms/%s_far.webp" % r):
			bad.append("no room " + r)
		var lie := CampScene.lantern_lie(r)
		if lie.floor.is_empty():
			continue
		var from: float = 800.0 + lie.x + (float(lie.floor[0]) - 740.0) * lie.z
		var to: float = 800.0 + lie.x + (float(lie.floor[1]) - 740.0) * lie.z
		for k in Data.HEROES:
			for s in [""] + Data.HEROES[k].subclasses.keys():
				var id := CampSeat.rig_of({"key": k, "subclass": s})
				var j: Dictionary = Data._load_json(BoneRig.path_for(id))
				var ink: Array = j.get("ink", [0, 0, j.canvas[0], j.canvas[1]])
				var behind: float = (float(j.canvas[0]) * 0.5 - float(ink[0])) * CampSeat.K
				var before: float = (float(ink[2]) - float(j.canvas[0]) * 0.5) * CampSeat.K
				for q in 4:
					var x: float = CampScene.SEATS[q].x
					n += 1
					if x - (behind if q < 2 else before) < from - 6.0 or x + (before if q < 2 else behind) > to + 6.0:
						bad.append("%s in %s, place %d" % [id, r, q])
	for i in Data.ENCOUNTERS.size():          # a ruler's fight ends the descent, so no ruler's room is ever sat down in
		if String(Data.ENCOUNTERS[i].tier) == "boss" and String(Data.ENCOUNTERS[i].get("world", "drowned")) == String(Run.r.world):
			Run.node(Run.r.at).room = i
			if not Data.WORLDS[Run.r.world].rooms.has(BagView.here()):
				bad.append("sits in " + BagView.here())
	Run.node(Run.r.at).erase("room")
	ok(bad.is_empty() and n > 500, "everybody sits on the floor, in the rooms where it ends too (%d) %s" % [n, str(bad.slice(0, 6))])

## Nobody's head is cut off by the picture's upper edge: who stands is drawn smaller (a pole may reach out of it).
func heads() -> void:
	var bad := []
	for q in [["billman", 398.0], ["elementalist/prismatic", 446.0]]:         # from the foot to the top of helmet and hat, stage px at full size
		await at(["bulwark", q[0], "vessel", "duelist"], [])
		var s: CampSeat = bag().seats[1]
		var top: float = s.position.y - float(q[1]) * absf(s.pic.scale.y) * s._dpi * s.scale.y
		if top < 0.0:
			bad.append("%s %.0f" % [q[0], top])
	ok(bad.is_empty(), "every head is inside the picture %s" % str(bad))

func dead() -> void:
	await at(["bulwark", "hexweaver", "vessel"], ["a_hauberk"])
	Run.r.heroes[1].dead = true
	Run.r.heroes[1].gear.trinket1 = thing("t_rosary")
	ui.show_roster()
	await frames(3)
	ok(words().filter(func(w): return w == "Their gear stays with them.").size() == 1 and Run.take_off(Run.r.heroes[1], "trinket1") == "" and Run.r.stash.size() == 1, "what the fallen wore stays with them, said once")
	ok(says("dead") and bag().seats.size() == 2 and aim("hero", 1).is_empty(), "the fallen are named and do not sit there")
	await press("spare", "a_hauberk")
	await press("hero", 2)
	ok(Run.r.heroes[2].gear.armor.get("id", "") == "a_hauberk", "and the things go to the living")

func off() -> void:
	UiStyle.settings["bag_view"] = false
	await at(["bulwark"], ["t_rosary"])
	ok(ui.camp == null and ui.screen.find_children("*", "MenuButton", true, false).size() == 1, "switched off, the old sheet is there")
	UiStyle.settings["bag_view"] = true
