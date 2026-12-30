extends SceneTree
# The wandering merchant's table (Cole, 2026-12-23; scripts/merchant_table.gd). Every kind of thing on it can be bought once, for the price beside it, by the same functions as on the old writ;
# what is bought is gone from the table, what cannot be paid says so and costs nothing; the largest stock lies there without one thing on another, in every world; the camp's market has both ways out.
var fails := 0
var m: Node
var ui: RunUI

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_stall"
	root.size = Vector2i(1600, 1000)
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	for k in 4:
		await process_frame
	Tutor.quiet = true
	UiStyle.settings["merchant_table"] = true
	ui = m.run_ui
	m.hub.visible = false
	ok(MerchantTable.on(), "the table is there")
	await buys()
	await poor()
	await limits()
	await before_him()
	await hover()
	await keys()
	await pages()
	await camp()
	await arrives()
	await layout()
	await off()
	SaveIO.remove(Run.meta_path())
	print("all ok" if fails == 0 else "%d failed" % fails)
	quit(1 if fails > 0 else 0)

func sit(world := "drowned", heroes := 4, gold := 5000, kind := "merchant", sd := 5, down := true) -> void:
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	ui.visible = true
	ui.hub_world = "drowned"
	ui._begin_run()
	await process_frame
	load("res://tests/merchant_table_shot.gd").company(heroes)
	Run.r.world = world
	seed(sd)
	Run.r.seed = randi()
	Run.r.at = Run.next_nodes()[0] if Run.r.at == "" or not Run.r.has("at") else Run.r.at
	var n: Dictionary = Run.node(Run.r.at)
	n.erase("stock")
	n.type = kind
	Run.r.gold = gold
	Run.r.belt = []
	MerchantTable.done()
	ui.show_merchant()
	if down and T() != null and T().man != null:
		T().sit_down(true)
	await process_frame

func T() -> MerchantTable:
	return ui.stall

func press(k: String) -> void:
	var c: Control = T().hits[k]
	if c is Button:
		c.pressed.emit()
	else:
		(c as UiCard).reward_cb.call()

func buys() -> void:
	await sit()
	var st: Dictionary = Run.merchant_stock()
	ok(st.cards.size() == 8 and T().cards.size() == 8, "eight cards for four heroes lie on the table")
	for i in st.cards.size():
		var g: int = Run.r.gold
		var d: int = Run.r.heroes[st.cards[i].hero].deck.size()
		press("card:%d" % i)
		ok(Run.r.gold == g - int(st.cards[i].price) and Run.r.heroes[st.cards[i].hero].deck.size() == d + 1 and st.cards[i].sold and not T().hits.has("card:%d" % i) and not T().cards.has(i), "card %d is bought once, for its price" % i)
	var kinds := {}
	for k in T().hits.keys().filter(func(q): return String(q).begins_with("find")):
		var g: int = Run.r.gold
		var a := [Run.r.stash.size(), Run.r.relics.size(), Run.r.runes.size()]
		press(k)
		var b := [Run.r.stash.size(), Run.r.relics.size(), Run.r.runes.size()]
		var what := -1
		for j in 3:
			if b[j] == a[j] + 1:
				what = j
		kinds[what] = int(kinds.get(what, 0)) + 1
		ok(what >= 0 and Run.r.gold < g and not T().hits.has(k) and not T().pieces.has(k), "%s is bought once (%s, %d gold)" % [k, ["gear", "relic", "rune"][what], g - Run.r.gold])
	ok(kinds.get(0, 0) == 3 and kinds.get(1, 0) == 1 and kinds.get(2, 0) == 1, "three pieces of gear, a relic and a rune")
	for k in ["food", "light", "medicine", "tools"]:
		var g: int = Run.r.gold
		var h: int = Run.r.supplies[k]
		press(k)
		press(k)
		ok(Run.r.supplies[k] == h + 2 and Run.r.gold == g - 2 * int(st.supplies[k]) and T().hits.has(k), "%s can be bought again and again" % k)
	for i in 2:
		var g: int = Run.r.gold
		press("flask%d" % i)
		ok(Run.r.belt.size() == i + 1 and Run.r.gold == g - int(st.flasks[i].price) and not T().hits.has("flask%d" % i), "flask %d goes to the belt" % i)
	ok(MerchantTable.spent == 5000 - Run.r.gold and T().pieces.box.id != "box_0", "what was paid lies in his box (%d gold, %s)" % [MerchantTable.spent, T().pieces.box.id])
	ok((T().hits.gold as Label).text == str(Run.r.gold) or UiFeel._where.has("gold"), "the purse says what is left")

func poor() -> void:
	await sit("pyre", 3, 0)
	var n: int = T().hits.size()
	for k in ["card:0", "find0", "food", "flask0", "cull", "upgrade0"]:
		press(k)
		await process_frame
		ok(Run.r.gold == 0 and (k == "cull" or T() != null and T().hits.has(k)), "%s stays when it cannot be paid" % k)      # (striking a card shows its page first, as on the writ)
		if T() == null:
			ui.show_merchant()
	ok(T().hits.size() == n, "nothing left the table")
	var red := 0
	for l in T().words.find_children("*", "Line2D", true, false):
		red += 1
	ok(red >= 15, "every price that cannot be paid is struck through (%d)" % red)

func limits() -> void:
	await sit()
	while Run.r.belt.size() < Run.belt_max():
		Run.r.belt.append(Data.CARDS.keys()[0])
	ui.show_merchant()
	var g: int = Run.r.gold
	press("flask0")
	ok(Run.r.gold == g and T().hits.has("flask0"), "a full belt costs nothing")
	var rel := ""
	for k in T().hits.keys().filter(func(q): return String(q).begins_with("find")):
		if String(T().hits[k].tooltip_text).contains("A relic"):
			rel = k
	var keep: Array = Run.r.relics.duplicate()
	while Run.r.relics.size() < Run.relic_cap():
		Run.r.relics.append(Run.C.relics.keys()[Run.r.relics.size()])
	press(rel)
	ok(Run.r.gold == g and T().hits.has(rel), "relics up to the cap and no further")
	Run.r.relics = keep

## As with the keepers of the abbey: he is met first, a press on him goes to his table, "Step back" comes up again (Cole, 2026-12-30).
func before_him() -> void:
	await sit("drowned", 4, 500, "merchant", 5, false)
	ok(T().man != null and T().before and T().front.visible and not ui.screen.visible, "you stand before him first")
	var open_: Array = T().hits.keys().filter(func(k): return (T().hits[k] as Control).is_visible_in_tree() and T().hits[k] is BaseButton)
	open_.sort()
	ok(open_ == ["btn:Leave", "him"], "only he and the way on can be pressed there %s" % [open_])
	var b: ShrineView.Place = T().hits.him
	for q in [Vector2(800, 380), Vector2(800, 640), Vector2(400, 860), Vector2(1250, 850)]:
		ok(b._has_point(q - b.position), "he and his table are pressed at %s" % q)
	for q in [Vector2(120, 300), Vector2(1450, 400), Vector2(800, 965)]:
		ok(not b._has_point(q - b.position), "and not at %s" % q)
	var g: int = Run.r.gold
	press("him")
	ok(not T().before and ui.screen.visible and ui.screen.modulate.a == 1.0 and not T().front.visible and Run.r.gold == g, "a press on him goes down to the table")
	press("food")
	ok(not T().before and ui.screen.visible and Run.r.gold < g, "what is bought leaves you at the table")
	var kw: Node = root.get_node_or_null("KeyWalk")
	if kw == null:
		kw = load("res://scripts/key_walk.gd").new()
		root.add_child(kw)
	await process_frame
	ok(KeyWalk_back("step back"), "Esc at the table steps back")
	press("btn:Step back")
	ok(T() != null and T().before and T().front.visible and not ui.screen.visible, "and you stand before him again")
	press("him")
	ok(not T().before and ui.screen.visible, "and may sit down again")

func KeyWalk_back(w: String) -> bool:
	return (load("res://scripts/key_walk.gd").BACK as Array).has(w) and (T().hits["btn:Step back"] as Button).text.to_lower() == w and (T().hits["btn:Step back"] as Button).is_visible_in_tree()

func hover() -> void:
	await sit()
	for k in 4:
		await process_frame
	var cv: UiCard = T().hits["card:3"]
	ok(cv.modulate.a == 0.0 and cv.get_global_rect().size.x < 200.0, "the readable card waits unseen over the lying one")
	cv.mouse_entered.emit()
	for k in 40:
		await process_frame
	var up := Rect2(cv.position, Vector2(UiCard.W, UiCard.H) * cv.scale)
	ok(is_equal_approx(cv.scale.x, MerchantTable.READ) and up.position.x >= 0 and up.end.x <= 1600 and up.position.y >= 0 and up.end.y < 800, "taken up it is %d px wide, inside the screen, above its price %s" % [int(up.size.x), up])
	cv.mouse_exited.emit()
	await process_frame
	ok(cv.modulate.a == 0.0 and cv.scale.x < 1.0, "and it lies down again")
	for k in T().hits:
		var c: Control = T().hits[k]
		if c is Button and k != "him" and not String(k).begins_with("btn:"):
			ok(c.tooltip_text.length() > 12, "%s says in full what it is" % k)

func keys() -> void:
	await sit()
	var kw: Node = root.get_node_or_null("KeyWalk")
	if kw == null:
		kw = load("res://scripts/key_walk.gd").new()
		root.add_child(kw)
	await process_frame
	var got: Array = kw.things().map(func(x): return x.get("node"))
	var missed: Array = T().hits.keys().filter(func(k): return not (T().hits[k] is Label) and not T().front.is_ancestor_of(T().hits[k]) and not got.has(T().hits[k]))
	ok(missed.is_empty(), "the keyboard reaches everything on the table (missed: %s)" % [missed])
	press("btn:Step back")
	await process_frame
	got = kw.things().map(func(x): return x.get("node"))
	ok(got.has(T().hits.him) and got.has(T().hits["btn:Leave"]) and not got.has(T().hits.food), "and, before him, him and the way on")

func pages() -> void:
	await sit()
	press("cull")
	await process_frame
	ok(T() == null and UiFeel.till.x < 0, "striking a card has its page; the table waits")
	ui.show_merchant()
	await process_frame
	ok(T() != null and T()._sit == null and not T().before and ui.screen.visible, "back at the table itself")
	press("upgrade2")
	await process_frame
	ok(T() == null, "upgrading has its page too")
	ui.show_merchant()
	press("btn:Leave")
	await process_frame
	ok(T() == null and MerchantTable.kit == null and Run.r.resolving == "", "leaving lets the pictures go and the map come")

func camp() -> void:
	await sit("rime", 4, 300, "waypoint", 5, false)
	ok(T().hits.has("btn:Back to the camp") and T().hits.has("btn:Leave the camp"), "the camp's market leads back to the camp and out of it")
	ok(not Rect2(T().hits["btn:Back to the camp"].position, T().hits["btn:Back to the camp"].size).intersects(Rect2(T().hits["btn:Leave the camp"].position, T().hits["btn:Leave the camp"].size)), "side by side")
	press("btn:Back to the camp")
	await process_frame
	ok(T() == null and Run.r.resolving != "", "back in the camp")

func arrives() -> void:
	MerchantTable.done()
	UiStyle.settings.erase("reduced_motion")
	UiStyle.settings.erase("ui_effects")
	await sit("coast")
	T()._eye(0.3)
	T()._sit = T().create_tween()
	T()._sit.tween_interval(1.0)
	var e := InputEventMouseButton.new()
	e.button_index = MOUSE_BUTTON_LEFT
	e.pressed = true
	T()._input(e)
	ok(T().root.scale == Vector2.ONE and T().modulate == Color.WHITE and ui.screen.modulate.a == 1.0, "any press ends that")
	UiStyle.settings["ui_effects"] = "subtle"
	MerchantTable.done()
	await sit("hive")
	ok(T()._sit == null, "none of it when interface effects are subtle")
	UiStyle.settings.erase("ui_effects")

## Nothing lies on anything else, everything is on the stage, every name fits its slip: in every world, for one hero to four, with the longest names there are.
## What hangs over the edge of the cloth (its outline: C0 in art/abbey_mock/ink3/table_merchant.py). His box stands against its far edge and is left out.
func _off_cloth() -> Array:
	var P := PackedVector2Array()
	for q in [[-0.735, 3.01], [-0.36, 2.992], [0.02, 3.004], [0.40, 2.990], [0.745, 3.012], [0.758, 3.30], [0.742, 3.55], [0.752, 3.805], [0.35, 3.825], [-0.5, 3.83], [-0.748, 3.808], [-0.738, 3.53], [-0.752, 3.28]]:
		P.append(T().own.table.see(Vector3(q[0], T().own.top + 0.006, q[1])))
	var R := []
	for k in T().pieces:
		if k != "box":
			var p: TablePiece = T().pieces[k]
			R.append([k, Rect2(p.spot + Vector2(p._d.o[0], p._d.o[1]), Vector2(p._d.w[0], p._d.w[1])).grow(-2)])
	for n in T().words.get_children():
		if n is Node2D and n.get_child_count() > 1 and n.get_child(1) is Sprite2D:
			var s: Sprite2D = n.get_child(1)
			R.append(["slip at %s" % n.position.round(), Rect2(n.position + s.position, s.region_rect.size * s.scale).grow(-2)])
	var out := []
	for r in R:
		# (the middle of each side, and the corners a little in: no thing fills the corners of its picture)
		for c in [Vector2(0, 0.5), Vector2(1, 0.5), Vector2(0.5, 0), Vector2(0.5, 1), Vector2(0.12, 0.12), Vector2(0.88, 0.12), Vector2(0.12, 0.88), Vector2(0.88, 0.88)]:
			if not Geometry2D.is_point_in_polygon(r[1].position + r[1].size * c, P):
				out.append(r[0])
				break
	return out

func layout() -> void:
	var worst := ""
	var over := 0
	var which := {}
	var out := 0
	var tight := 0
	var lost := 0
	var off_cloth := {}
	for wk in Data.WORLDS:
		for n in [1, 2, 3, 4]:
			await sit(wk, n, 9999, "merchant", hash(wk) + n)
			ok(T() != null and T().cards.size() == 2 * n, "%s, %d heroes: %d cards" % [wk, n, 2 * n])
			var R := []
			for k in T().hits:
				var c: Control = T().hits[k]
				if c is Label or T().front.is_ancestor_of(c):      # (what stands before him is never there with the table's things)
					continue
				R.append([k, Rect2(c.position, c.size * c.scale).grow(-16 if String(k).begins_with("card") else -9)])
			for i in R.size():
				if not Rect2(0, 0, 1600, 1000).encloses(R[i][1]):
					out += 1
					worst = "%s %s" % [R[i][0], R[i][1]]
				for j in i:
					if R[i][1].intersects(R[j][1]):
						over += 1
						which[[R[i][0], R[j][0]]] = int(which.get([R[i][0], R[j][0]], 0)) + 1
						worst = "%s %s on %s %s" % [R[i][0], R[i][1], R[j][0], R[j][1]]
			for q in _off_cloth():
				off_cloth[q] = true
			for l in T().words.find_children("*", "Label", true, false):
				if l.get_theme_font("font").get_string_size(l.text, HORIZONTAL_ALIGNMENT_LEFT, -1, l.get_theme_font_size("font_size")).x > l.size.x + 2.0:
					tight += 1
					worst = l.text
	ok(off_cloth.is_empty(), "everything he sells and every slip lies wholly on his cloth (%s)" % [off_cloth])
	ok(over == 0, "nothing lies on another thing (%d; %s; %s)" % [over, worst, which])
	ok(out == 0, "everything is on the stage (%d; %s)" % [out, worst])
	ok(tight == 0, "every word fits its slip (%d; %s)" % [tight, worst])
	# every ware there can be has its picture, and its name fits
	var small := 99
	var longest := ""
	for a in [["find", Run.C.gear], ["find", Run.C.runes], ["find", Run.C.relics]]:
		for id in a[1]:
			if not (T().own.sheet(a[0]).map as Dictionary).has(id):
				lost += 1
				worst = id
			var h := MerchantTable._fit(a[1][id].name, 158.0, 18)
			if h < 15:
				var two := MerchantTable._two(a[1][id].name)
				h = mini(MerchantTable._fit(two[0], 158.0, 17), MerchantTable._fit(two[1], 158.0, 17))
			if h < small:
				small = h
				longest = a[1][id].name
	for id in Run.C.consumables:
		if not (T().own.sheet("flask").map as Dictionary).has(id):
			lost += 1
			worst = id
		small = mini(small, MerchantTable._fit(Data.CARDS[id].name, 134.0, 18))
	ok(lost == 0, "everything he can sell has its own picture (%d without; %s)" % [lost, worst])
	ok(small >= 15, "the longest name is written %d high (%s)" % [small, longest])

func off() -> void:
	UiStyle.settings["merchant_table"] = false
	await sit()
	ok(T() == null and ui.screen != null and UiFeel.till.x < 0, "the old writ is one setting away")
	UiStyle.settings["merchant_table"] = true
	ui.show_merchant()
	await process_frame
	ok(T() != null, "and the table comes back")
