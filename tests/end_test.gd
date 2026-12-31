extends SceneTree
## The end of a descent: what is left below by the rules, every page opens with its ways on, and every seal can be broken.
##   godot --headless --path . --script res://tests/end_test.gd
var fails := 0
func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	fails += 0 if c else 1

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_end_t"
	var m: Node = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	var ui: RunUI = m.run_ui
	for how in ["won", "won_loss", "fell", "fell_second", "turned"]:
		SaveIO.remove(Run.meta_path())
		Run.meta_load()
		ui.hub_world = "drowned"
		ui._begin_run()
		await process_frame
		Run.move_to(Run.next_nodes()[0])
		Run.r.relics = ["rl_tidestone", "rl_black_pearl"]
		var hs: Array = Run.r.heroes
		if how in ["won", "won_loss"]:
			Run.r.outcome = "victory"
			Run.r.commission = "drowned_king"
			if how == "won_loss":
				hs[0]["dead"] = true
		elif how == "turned":
			Run.abandon(0)
		else:
			Run.r.outcome = "defeat"
			for h in hs:
				h["dead"] = true
			if how == "fell_second":
				Run.r["descent_no"] = 2
				Run.r["first"] = {"shape": "hunt", "world": "drowned", "ostia": 100, "opened": [], "lines": []}
		var lost: Array = Run.left_below()
		ok(lost.size() == {"won": 0, "won_loss": 0, "fell": 0, "fell_second": 2, "turned": 1}[how], "%s: %d finds stay below" % [how, lost.size()])
		ui.show_end()
		await process_frame
		var bs: Array = ui.screen.find_children("*", "Button", true, false).map(func(b): return b.text)
		ok(HomePage.on() and bs.has("What it opens"), "%s: the page stands (%s)" % [how, ", ".join(bs)])
		ok(bs.has("Return to the abbey"), "%s: there is a way on" % how)
		ok(int(Run.meta.ostia) > 0, "%s: the Ostia are paid" % how)
	ok(Run.meta.relics.has("rl_tidestone") != Run.meta.relics.has("rl_black_pearl"), "turned back with one find: one came home")
	# --- the cards
	var cards := []
	for k in Unlocks.tasks():
		if Data.CARDS.has(k):
			cards.append(k)
		if cards.size() == 11:
			break
	SealedCards._broken = {}
	ui.show_unlocks(cards, {}, 0)
	await process_frame
	var s: SealedCards = null
	for c in ui.screen.get_children():
		if c is SealedCards:
			s = c
	ok(s != null and s.lies.size() == 8 and s.lies.all(func(q): return q[4] != null), "eight of eleven lie sealed")
	s.press(2)
	s.break_all()
	await create_timer(3.6).timeout
	ok(s.lies.all(func(q): return q[4] == null), "every seal is broken")
	ok(cards.all(func(k): return SealedCards.FINISH.has(String(Data.CARDS[k].get("rarity", "C")))), "every card's rarity has a wax")
	SealedCards.open(ui, cards, {}, 1)
	await process_frame
	for c in ui.screen.get_children():
		if c is SealedCards:
			s = c
	ok(s.lies.size() == 3, "the other three lie on the next cloth")
	SealedCards.open(ui, cards, {}, 0)
	await process_frame
	for c in ui.screen.get_children():
		if c is SealedCards:
			s = c
	ok(s.lies.all(func(q): return q[4] == null), "turned back to, they are still open")
	print("end test: %d failed" % fails)
	quit(1 if fails > 0 else 0)
