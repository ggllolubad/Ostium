extends SceneTree
# Starter decks (Cole, 2026-12-16): each calling's plain starting attack and defence are Basic, and a card from the
# spoils may take a Basic card's place instead of joining the deck. One offered card leans toward the hero's deck,
# path and company; the others stay random.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func _init() -> void:
	SaveIO.dir = "user://test_saves"
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	# every calling's standard deck holds two kinds of Basic, and only starters are Basic
	for cls in Data.CLASS_ORDER:
		var kinds := {}
		for cid in Data.HEROES[cls].deck:
			if Run.is_basic(cid):
				kinds[cid] = true
		ok(kinds.size() == 2, "%s starts with two kinds of Basic card (%s)" % [cls, kinds.keys()])
	var stray := []
	for id in Data.CARDS:
		if Run.is_basic(id) and String(Data.CARDS[id].rarity) != "S":
			stray.append(id)
	ok(stray.is_empty(), "only starters are Basic %s" % [stray])
	ok(Run.is_basic("bw_mace_blow+"), "an upgraded Basic stays Basic")
	ok(Data.KEYWORDS.has("Basic"), "Basic has a hover definition")

	var err := Abbey.start_descent("hunt", "drowned", 6161)
	ok(err == "", "a descent starts " + err)
	var h: Dictionary = Run.r.heroes[0]
	var n0: int = h.deck.size()
	var bs := Run.basics(h)
	ok(bs.size() == 2, "the hero holds two kinds of Basic %s" % [bs])
	var new_cid: String = Run.card_choices(h)[0]
	var at: int = h.deck.find(bs[0])
	var c0: int = h.deck.count(bs[0])
	ok(Run.swap_basic(h, bs[0], new_cid), "a spoils card takes a Basic's place")
	ok(h.deck.size() == n0, "the deck does not grow (%d)" % h.deck.size())
	ok(h.deck[at] == new_cid and h.deck.count(bs[0]) == c0 - 1, "one copy is replaced, where it lay")
	ok(not Run.swap_basic(h, new_cid, bs[0]), "a card that is not Basic cannot be swapped out")
	# swapping every Basic out leaves none to offer
	while not Run.basics(h).is_empty():
		Run.swap_basic(h, Run.basics(h)[0], new_cid)
	ok(Run.basics(h).is_empty() and h.deck.size() == n0, "with every Basic gone the deck is still %d cards" % n0)

	# the nudged slot: path cards weigh most, cards of nothing held weigh 1, nothing passes 8
	var d: Dictionary = Run.r.heroes[1]
	var sub: String = Data.HEROES[d.key].subclasses.keys()[0]
	d.subclass = sub
	var w := Run.offer_fit(d)
	var on_path := 0.0
	var plain := 0.0
	var top := 0.0
	for id in w:
		top = max(top, float(w[id]))
		if String(Data.CARDS[id].get("arch", "")).split("+").has(sub):
			on_path = max(on_path, float(w[id]))
		if float(w[id]) == 1.0:
			plain += 1
	ok(on_path >= 5.0, "a path card weighs at least 5 (%s)" % on_path)
	ok(plain > 0 and top <= 8.0, "some cards weigh 1, none above 8")
	# over many offers, path cards turn up more often than at random, and the nudged card is not always first
	var hits := 0
	var firsts := 0
	var runs := 400
	for i in runs:
		var ch := Run.card_choices(d)
		var path_ix := -1
		for j in ch.size():
			if String(Data.CARDS[ch[j]].get("arch", "")).split("+").has(sub) or String(Data.CARDS[ch[j]].get("sub", "")) == sub:
				hits += 1
				if path_ix < 0:
					path_ix = j
		if path_ix == 0:
			firsts += 1
		var uniq := {}
		for c in ch:
			uniq[c] = true
		if uniq.size() != ch.size():
			ok(false, "an offer repeats a card %s" % [ch])
			break
	ok(float(hits) / runs > 1.2, "offers lean to the path: %.2f path cards per offer" % (float(hits) / runs))
	ok(firsts < runs, "the leaning card is shuffled among the others")
	Run.end_run()
	if fails == 0:
		print("PASS  basic swap and nudged offers")
	quit()
