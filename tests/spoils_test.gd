extends SceneTree
# The end of a fight on the floor of its room (Cole, 2026-12-23; scripts/spoils_view.gd). Whatever a fight pays and asks must come out as it did on the old sheets: every card, skip, strike and
# Basic swap, gear given or packed, relics up to the cap, runes, talents, callings, upgrades, the camp after a guardian; a reload in the middle loses and doubles nothing.
var fails := 0
var m: Node
var ui: RunUI

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_floor"
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	for k in 4:
		await process_frame
	Tutor.quiet = true
	ui = m.run_ui
	m.hub.visible = false
	ok(SpoilsView.on("belfry") and not SpoilsView.on("no_such_room"), "a room with its floor uses it, another keeps the sheets")
	await cards()
	await loot()
	await late()
	await no_twins()
	await endless_gear()
	await pages()
	await levels()
	await reload()
	await guardian()
	await ruler()
	await hall()
	await switched_off()
	await same_as_sheets()
	SaveIO.remove(Run.meta_path())
	print("all ok" if fails == 0 else "%d failed" % fails)
	quit(1 if fails > 0 else 0)

## A fresh descent whose first room has just been won. `pend`: what it owes, instead of what luck would give.
func won(tier := "foe", pend: Array = [], gold := 100, floor_on := true) -> void:
	UiStyle.settings["spoils_floor"] = floor_on
	if ui.spoils != null:
		ui.spoils.leave()
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	ui.visible = true
	ui.hub_world = "drowned"
	ui._begin_run()
	await process_frame
	Run.move_to(Run.next_nodes()[0])
	var n: Dictionary = Run.node(Run.r.at)
	n.type = {"foe": "combat", "elite": "elite", "guardian": "waypoint", "boss": "boss"}[tier]
	n.tier = tier
	for i in Data.ENCOUNTERS.size():
		if String(Data.ENCOUNTERS[i].get("room", "")) == ("throne" if tier == "boss" else "belfry"):
			n.room = i
	n.room_name = "The Drowned Belfry"
	Run.r.resolving = Run.r.at
	Run.r.gold = gold
	Run.r.pending = pend.duplicate(true)
	var sum := {"won": true, "gold": 24, "xp": 4, "levels": [], "injuries": [], "deaths": []}
	if tier == "guardian":
		n.guarded = true
		Run.r.pending.append({"kind": "waypoint"})
	if floor_on:
		SpoilsView.open(ui, sum, n)
	else:
		ui.show_map()
	for k in 3:
		await process_frame

func face_cards() -> Array:
	return ui.screen.get_children().filter(func(c): return c is UiCard and not c.is_queued_for_deletion())

func button(t: String) -> Button:
	for b in ui.screen.find_children("*", "Button", true, false):
		if (b as Button).text.begins_with(t) and not b.is_queued_for_deletion():
			return b
	return null

func click(t: String) -> bool:
	var b := button(t)
	if b == null or b.disabled:
		return false
	b.pressed.emit()
	for k in 3:
		await process_frame
	return true

func take(i: int) -> String:
	var c: UiCard = face_cards()[i]
	var id := c.card_id
	c.reward_cb.call()
	for k in 3:
		await process_frame
	return id

func three() -> Array:
	return [{"kind": "card", "hero": 0}, {"kind": "card", "hero": 1}, {"kind": "card", "hero": 2}]

func cards() -> void:
	await won("foe", three())
	var hs: Array = Run.r.heroes
	var n: Array = hs.map(func(h): return h.deck.size())
	ok(ui.spoils != null and face_cards().size() == 3, "three cards for the first hero")
	ok(ui.spoils.packs.size() == 2, "the others' packs wait face down")
	var id: String = await take(1)
	ok(hs[0].deck[-1] == id and hs[0].deck.size() == n[0] + 1, "the card taken is in the deck")
	ok(face_cards().size() == 3 and ui.spoils.packs.size() == 1, "the next hero's cards are turned over")
	ok(await click("Take nothing") and hs[1].deck.size() == n[1], "nothing can be taken")
	ok(await click("Press on") and ui.spoils != null, "Press on asks once while a hero has not chosen")
	ok(await click("Press on") and ui.spoils == null and Run.r.pending.is_empty() and hs[2].deck.size() == n[2], "pressed again it leaves the cards")
	ok(ui.screen_kind == "map", "and the chart is next")
	# a hero who fell in the fight is passed over
	await won("foe", three())
	Run.r.heroes[1].dead = true
	await take(0)
	ok(int(Run.r.pending[0].hero) == 2, "a fallen hero is not asked")

func loot() -> void:
	await won("foe", [{"kind": "card", "hero": 0}, {"kind": "gear"}, {"kind": "rune"}, {"kind": "relic"}])
	var v: SpoilsView = ui.spoils
	ok(v.loot.size() == 3, "gear, rune and relic lie there")
	var g: String = String(Run.r.pending.filter(func(p): return p.kind == "gear")[0].id)
	var rl: String = String(Run.r.pending.filter(func(p): return p.kind == "relic")[0].id)
	var rn: String = String(Run.r.pending.filter(func(p): return p.kind == "rune")[0].id)
	await take(0)
	ok(v.loot.size() == 3 and ui.spoils == v, "they still lie there when the cards are gone")
	ok(await click("Press on"), "pressing on")
	ok(Run.r.stash.size() == 1 and Run.r.stash[0].id == g, "gear nobody took is in the pack")
	ok(Run.r.relics == [rl] and Run.r.runes == [rn], "so are the relic and the rune")
	ok(ui.spoils == null and Run.r.pending.is_empty(), "nothing is owed any more")
	# given to a hero from the floor, in the middle of the cards
	await won("foe", [{"kind": "card", "hero": 0}, {"kind": "gear"}])
	for t in 30:
		var p: Dictionary = Run.r.pending[-1]
		if ui.spoils._fits(p).size() > 0:
			break
		await won("foe", [{"kind": "card", "hero": 0}, {"kind": "gear"}])
	var p: Dictionary = Run.r.pending[-1]
	var h: Dictionary = ui.spoils._fits(p)[0]
	ok(await click(String(h.name).get_slice(" ", 0)), "gear can be given at once")
	ok(Run.SLOTS.any(func(s): return h.gear[s].get("id", "") == p.id) and not Run.r.stash.any(func(i): return i.id == p.id), "and is worn, not packed")
	ok(Run.r.pending.size() == 1 and Run.r.pending[0].kind == "card" and face_cards().size() == 3, "the cards still wait")
	# a relic left behind; the cap
	await won("foe", [{"kind": "relic"}])
	ok(await click("Leave it here") and Run.r.relics.is_empty() and ui.spoils == null, "a relic can be left lying")
	await won("foe", [])
	Run.r.relics = Run.C.relics.keys().slice(0, Run.relic_cap() - 1)
	Run.r.pending = [{"kind": "relic"}, {"kind": "relic"}]
	SpoilsView.open(ui, {"won": true, "gold": 0, "xp": 0}, Run.node(Run.r.at))
	await process_frame
	ok(Run.r.pending.size() == 1, "only as many relics lie there as can be carried")
	await click("Press on")
	ok(Run.r.relics.size() == Run.relic_cap(), "the cap holds")

## What comes to be owed while the floor stands is told what it is and laid down with the rest.
func late() -> void:
	await won("foe", [{"kind": "card", "hero": 0}, {"kind": "rune"}])
	var v: SpoilsView = ui.spoils
	Run.r.pending += [{"kind": "relic"}, {"kind": "gear"}]
	await take(0)
	ok(ui.spoils == v and Run.r.pending.size() == 3 and Run.r.pending.all(func(p): return String(p.get("id", "")) != ""), "a relic and gear owed since the floor was laid out are told what they are")
	ok(v.loot.size() == 3 and v._loot().all(func(p): return v.loot.has(v._key(p))), "and lie there beside what lay there before")
	ok(await click("Press on") and Run.r.relics.size() == 1 and Run.r.stash.size() == 1 and Run.r.runes.size() == 1 and ui.spoils == null, "and all of it is packed")

## One haul never holds the same gear or the same rune twice (Cole, 2026-12-31): the end of a Delve pays the most of both.
func no_twins() -> void:
	await won("foe", [])
	var twins := 0
	var short := 0
	var bare := 0
	for t in 300:
		Run.r.pending = [{"kind": "gear"}, {"kind": "rune"}, {"kind": "gear", "tier": "boss"}, {"kind": "gear", "tier": "boss"}, {"kind": "gear", "tier": "boss"}, {"kind": "rune"}]
		var v := SpoilsView.new()
		v._order()
		var seen := {}
		for p in Run.r.pending:
			seen[v._key(p)] = true
			if p.kind == "gear" and String(p.it.id) != String(p.id):
				bare += 1
		twins += 0 if seen.size() == Run.r.pending.size() else 1
		short += 0 if Run.r.pending.size() == 6 else 1
		v.free()
	ok(twins == 0 and short == 0 and bare == 0, "300 hauls of four gear and two runes: never the same thing twice, and nothing missing (%d, %d, %d)" % [twins, short, bare])
	Run.r.pending = []

## An endless vow's gear is queued at the waystone: the ruler's floor has gone by then, and a floor of the new world is laid out for it.
func endless_gear() -> void:
	await won("foe", [])
	Endless.rehearse = true
	ok(Abbey.start_descent(Endless.SHAPE, "drowned", 4242) == "", "an endless descent starts")
	while Run.current_layer() < Run.layers() - 1:
		Run.move_to(Run.node(Run.r.at).links[0])
	var n: Dictionary = Run.node(Run.r.at)
	var s := Combat.new_state_run(Run.combat_setup(), Run.lineup(n, Run.room_for(n)), 11)
	s.outcome = "victory"
	var sum: Dictionary = Run.after_combat(s, n)
	Run.r.pending = [{"kind": "gear", "tier": "boss"}]
	SpoilsView.open(ui, sum, n)
	for k in 3:
		await process_frame
	ok(ui.spoils != null and await click("Press on") and ui.spoils == null and Endless.at_mark(), "the ruler's floor is gone at the waystone")
	var had: int = Run.r.stash.size()
	Run.r.endless.offer[0].reward = {"kind": "gear"}
	ok(Endless.go_on(0) == "", "a vow is sworn for gear")
	ui.show_map()
	for k in 3:
		await process_frame
	var many: int = Run.living().size()
	ok(ui.spoils != null and Run.r.pending.size() == many and Run.r.pending.all(func(p): return p.has("id")), "its gear lies on a floor, a piece for each hero")
	ok(await click("Press on") and Run.r.stash.size() == had + many and ui.spoils == null, "and is packed")
	Endless.rehearse = false

func pages() -> void:
	await won("foe", three())
	var h: Dictionary = Run.r.heroes[0]
	var n: int = h.deck.size()
	var v: SpoilsView = ui.spoils
	var picks: Array = Run.r.pending[0].picks.duplicate()
	ok(await click("Strike one instead") and ui.spoils == v and Run.r.pending[0].kind == "remove", "striking opens the deck over the floor")
	ok(await click("Back to the cards") and face_cards().map(func(c): return c.card_id) == picks, "Back shows the same three cards")
	await click("Strike one instead")
	await take(0)
	ok(h.deck.size() == n - 1 and int(Run.r.pending[0].hero) == 1, "a struck card is gone and the next hero chooses")
	h = Run.r.heroes[1]
	n = h.deck.size()
	ok(await click("Replace a Basic"), "a Basic can give way")
	ok(Run.r.pending[0].kind == "swap" and ui.spoils == v, "which one is asked on a page over the floor")
	await take(1)
	ok(h.deck.size() == n and int(Run.r.pending[0].hero) == 2, "the deck does not grow")
	# with one kind of Basic left it is asked as well (Cole, 2026-12-29)
	h = Run.r.heroes[2]
	var bs := Run.basics(h)
	h.deck = h.deck.filter(func(c): return not Run.is_basic(c) or c == bs[0])
	n = h.deck.size()
	ok(Run.basics(h).size() == 1 and await click("Replace a Basic") and Run.r.pending[0].kind == "swap", "with one kind of Basic left it is asked too")
	ok(await click("Back to the cards") and Run.r.pending[0].kind == "card", "and can be taken back")
	await click("Replace a Basic")
	await take(0)                    # the Basics alone lie there now; what comes is held up beside the one pointed at
	ok(h.deck.size() == n and Run.r.pending.is_empty(), "then the new card stands in its place")
	# whatever was won, no part of it lies over a card or the button under it (Cole, 2026-12-29)
	for tier in ["foe", "boss"]:
		for won_ in [[{"kind": "gear"}], [{"kind": "gear"}, {"kind": "relic"}], [{"kind": "gear"}, {"kind": "relic"}, {"kind": "rune"}, {"kind": "gear"}]]:
			await won(tier, three() + won_)
			var all: Array = ui.screen.get_children()
			var over := []
			for b in all.filter(func(c): return c is Button and c.text == "Replace a Basic"):
				for o in all.slice(all.find(b) + 1):
					if o is Control and o.mouse_filter != Control.MOUSE_FILTER_IGNORE and not (o is Label) and o.get_global_rect().intersects(b.get_global_rect()):
						over.append(o)
			ok(over.is_empty(), "%s, %d things won: nothing lies over Replace a Basic %s" % [tier, won_.size(), over.map(func(o): return [o.get_global_rect(), all.filter(func(c): return c is Button and c.text == "Replace a Basic")[0].get_global_rect()])])

func levels() -> void:
	await won("foe", [{"kind": "card", "hero": 0}, {"kind": "talent", "hero": 1, "level": 5}, {"kind": "subclass", "hero": 2}, {"kind": "upgrade", "hero": 0}, {"kind": "gear"}])
	ok(button("Press on") != null, "one may go on past the cards")
	await take(0)
	ok(Run.r.pending[0].kind == "talent" and button("Press on") == null, "a level is chosen before the company goes on")
	var t: int = Run.r.heroes[1].talents.size()
	var name: String = Run.C.talents[Run.r.pending[0].picks[2]].name
	ok(await click(name) and Run.r.heroes[1].talents.size() == t + 1, "the talent chosen is kept")
	ok(Run.r.pending[0].kind == "subclass" and ui.spoils != null, "then the calling, on its page over the floor")
	ok(await click("Become") and Run.r.heroes[2].subclass != "", "the calling is taken")
	ok(Run.r.pending[0].kind == "upgrade", "then the upgrade")
	ok(await click("Leave this deck") and Run.r.pending[0].kind == "gear" and ui.spoils.things.visible, "and the floor again, with what is left on it")
	# pressing on past the cards does not skip a level
	await won("foe", [{"kind": "card", "hero": 0}, {"kind": "talent", "hero": 1, "level": 5}])
	await click("Press on")
	await click("Press on")
	ok(ui.spoils != null and Run.r.pending.size() == 1 and Run.r.pending[0].kind == "talent", "Press on leaves cards, never a talent")

func reload() -> void:
	await won("elite", three() + [{"kind": "relic"}, {"kind": "gear"}])
	await take(0)
	var was := JSON.stringify(Run.r.pending)
	var gold: int = Run.r.gold
	ui.spoils.leave()
	Run.load_run()
	ok(JSON.stringify(Run.r.pending) == was, "a reload owes the same")
	ui.show_map()
	for k in 3:
		await process_frame
	ok(ui.spoils != null and ui.spoils.paid and Run.r.gold == gold and face_cards().size() == 3, "it opens on the floor again and pays no gold twice")
	ok(ui.spoils.loot.size() == 2, "with the same things lying there")

func guardian() -> void:
	await won("guardian", [{"kind": "legendary", "hero": 0}, {"kind": "rune"}])
	for h in Run.r.heroes:
		h.subclass = Data.HEROES[h.key].subclasses.keys()[0]
	ok(Run.r.pending[-1].kind == "waypoint", "the camp waits behind the spoils")
	await click("Take nothing")
	await click("Press on")
	ok(ui.spoils == null and button("Leave the Camp") != null and Run.r.runes.size() == 1, "then the camp opens")

func ruler() -> void:
	await won("boss", [{"kind": "relic"}, {"kind": "gear"}])
	Run.r.outcome = "victory"
	ok(ui.spoils != null and Run.r.pending.size() == 2, "a ruler's spoils lie there")
	var at: Dictionary = Run.node(Run.r.at)
	ok(ui.spoils.rx == SpoilsView.thing_of(at) and (ui.spoils.rx == "") == (ui.spoils.rx_t == null), "and their thing, if it is drawn")
	if ui.spoils.rx_t != null:
		ok(ui.spoils.ruler and ui.spoils.rx_t._at == SpoilsView.THING + Vector2(0, SpoilsView.LIFT) and ui.spoils.rx_t.k > ui.spoils.rx_k, "the view has risen to it")
	await click("Press on")
	ok(ui.spoils == null and Run.r.relics.size() == 1, "and the descent ends after them")

## The crypt and the Gauntlet: a card for each hero, on the floor, and what is chosen goes to main.gd.
func hall() -> void:
	if ui.spoils != null:
		ui.spoils.leave()
	ui.visible = false
	m.crypt = true
	m.crypt_pos = 0
	m.party = ["bulwark", "hexweaver", "vessel"]
	m._build_crypt_fight()
	for k in 5:
		await process_frame
	var ends := []
	m.spoils = {}
	var v := SpoilsHall.open_hall(m, "belfry", "The crypt", m._spoils_picks, func(): ends.append(m.spoils.duplicate()))
	for k in 5:
		await process_frame
	ok(m.overlay == v and v.turn == 0 and hall_cards(v).size() == 3, "the first hero's three cards lie on the crypt's floor")
	var c: UiCard = hall_cards(v)[1]
	var id := String(m._spoils_picks(0)[1])
	c.reward_cb.call()
	for k in 3:
		await process_frame
	ok(v.turn == 1 and m.spoils.get("bulwark", "") == id, "the card pressed is the card taken, and the next hero's turn comes")
	var nb: Button = v.page.get_children().filter(func(x): return x is Button and x.text == "Take nothing")[0]
	nb.pressed.emit()
	for k in 3:
		await process_frame
	ok(v.turn == 2 and m.spoils.size() == 1 and ends.is_empty(), "nothing may be taken")
	hall_cards(v)[0].reward_cb.call()
	ok(ends.size() == 1 and ends[0].size() == 2, "after the last hero the way goes on, once")
	m._clear_overlay()
	m.s.outcome = "victory"                    # won: the cards lie there at once, with no sheet to press first (Cole, 2026-12-27)
	m._show_result()
	for k in 5:
		await process_frame
	ok(m.overlay is SpoilsHall and hall_cards(m.overlay).size() == 3, "a won crypt fight goes straight to the cards on the floor")
	m._clear_overlay()
	m.crypt_pos = Data.CRYPT.fights.size() - 1
	m._show_result()
	await process_frame
	ok(not m.overlay is SpoilsHall and m.overlay.get_children().any(func(x): return x is Button and x.text == "Up to the church"), "the last one ends with the Abbot's thanks")
	m._clear_overlay()
	m.crypt_pos = 0
	m.s.outcome = "defeat"
	m._show_result()
	await process_frame
	ok(m.overlay.get_children().any(func(x): return x is Button and x.text == "Try again"), "a lost one may be tried again")
	m._clear_overlay()
	m.crypt = false
	m.encounter_idx = Data.GAUNTLET[0]         # the Gauntlet asks at the same place
	var on_ := []
	m._spoils_steps(func(): on_.append(1))
	for k in 5:
		await process_frame
	ok(m.overlay is SpoilsHall and m.overlay.title.begins_with("The Gauntlet") and m.overlay.room == String(Data.ENCOUNTERS[Data.GAUNTLET[0]].room), "the Gauntlet's cards lie on the floor of its room")
	for k in 3:
		m.overlay._take("")
	ok(on_.size() == 1 and m.spoils.is_empty(), "and it goes on")
	m._clear_overlay()
	ui.visible = true

func hall_cards(v: SpoilsHall) -> Array:
	return v.page.get_children().filter(func(x): return x is UiCard)

func switched_off() -> void:
	await won("foe", three(), 100, false)
	ok(ui.spoils == null and face_cards().size() == 3 and button("Take nothing") != null, "the setting brings the old sheets back")
	UiStyle.settings.erase("spoils_floor")

## The same fight on the floor and on the sheets, every choice alike, leaves the same company.
func same_as_sheets() -> void:
	var ends := []
	for floor_on in [true, false]:
		await won("elite", three() + [{"kind": "gear"}, {"kind": "rune"}], 100, floor_on)
		var n: Array = Run.r.heroes.map(func(h): return h.deck.size())
		for k in 3:
			await take(0)
		if floor_on:
			await click("Press on")
		else:
			await click("Into the pack")
			await click("Onward")
		ends.append([range(3).map(func(i): return Run.r.heroes[i].deck.size() - n[i]), Run.r.stash.size(), Run.r.runes.size(), Run.r.pending.size(), ui.screen_kind])
	ok(ends[0] == ends[1], "floor and sheets give the same: %s" % [ends])
	UiStyle.settings.erase("spoils_floor")
