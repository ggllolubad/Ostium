extends SceneTree
# Descent shapes (Cole, 2026-12-02): supplies issued per shape, the board, payouts, gifts and Ledger cards.
var fails := 0
func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func _init() -> void:
	SaveIO.dir = "user://test_saves"
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	var road: Dictionary = Run.start_supplies_detail([], "road").total
	var hunt: Dictionary = Run.start_supplies_detail([], "hunt").total
	ok(int(road.food) == int(hunt.food) + 6 and int(road.light) == int(hunt.light) + 3, "the Long Road is issued more bread and candles")
	Abbey.refresh_board()
	ok(Run.meta.board.size() == 3, "the board posts three shapes")
	var shapes := {}
	for b in Run.meta.board:
		shapes[b.shape] = true
	ok(shapes.size() == 3, "no shape is posted twice")
	# a won Escort with the board posting a recruit for it
	Run.meta.board = [{"shape": "escort", "bonus": "ostia"}]
	Abbey.start_descent("escort", "drowned", 5)
	ok(Run.shape_id() == "escort" and int(Run.r.pilgrim) == 30, "an Escort starts with a pilgrim of 30 heart")
	ok(Run.r.map.layers.size() == 10, "an Escort is ten layers")
	var before: int = Run.meta.recruits.size()
	Run.r.outcome = "victory"
	var o := Run.end_run()
	ok(Run.meta.recruits.any(func(c): return int(c.price) == 0 and int(c.hero.level) == 3), "the pilgrim waits at the gate as a free level 3 recruit")
	ok(not Run.meta.cleared.has("drowned"), "a shape without a ruler clears no world")
	ok(Run.meta.board.size() == 3 and Run.r.get("gift_lines", []).any(func(l): return String(l).contains("+50% Ostia")), "the posting is paid and the board redrawn")
	ok(Unlocks.stat("feat_shape_escort") == 1, "winning an Escort is recorded for its Ledger cards")
	var shape_cards := 0
	for id in Unlocks.tasks():
		if String(Unlocks.tasks()[id].key).begins_with("shape_"):
			shape_cards += 1
	ok(shape_cards == 2 * (Data.CLASS_ORDER.size()), "two Ledger cards per calling are tied to shapes (%d)" % shape_cards)
	print("FAILS: %d" % fails)
	quit()
