extends SceneTree
# The low stone table in the church (scripts/trophies.gd, shrine.gd, shrine_view.gd): what a ruler's death writes into the save, what an older save shows, the counting,
# the candles, the light at the chosen door's place, every step in and back again (by press, by Esc), the doors still pressable, the door's leaf complete.
# godot --headless --path . --script res://tests/shrine_test.gd

var fails := 0
var m
var ui

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func fr(n := 3) -> void:
	for i in n:
		await process_frame

func fresh() -> void:
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.r = {}
	Run.meta_load()
	Run.meta.crypt_offered = true
	Run.meta_save()

func texts(n: Node) -> Array:
	return n.find_children("*", "Label", true, false).filter(func(l): return not l.is_queued_for_deletion() and l.is_visible_in_tree()).map(func(l): return String(l.text)) \
		+ n.find_children("*", "RichTextLabel", true, false).filter(func(l): return not l.is_queued_for_deletion()).map(func(l): return String(l.get_parsed_text()))

func says(n: Node, t: String) -> bool:
	return texts(n).any(func(x): return x.contains(t))

func button(n: Node, nm: String) -> BaseButton:
	for b in n.find_children("*", "BaseButton", true, false):
		if not b.is_queued_for_deletion() and b.is_visible_in_tree() and (String(b.name) == nm or (b is Button and b.text == nm)):
			return b
	return null

func press(n: Node, nm: String) -> bool:
	var b := button(n, nm)
	if b == null or b.disabled:
		return false
	b.pressed.emit()
	await fr(3)
	return true

func key(k: int) -> void:
	var e := InputEventKey.new()
	e.keycode = k
	e.pressed = true
	Input.parse_input_event(e)
	await fr(2)
	var e2 := InputEventKey.new()
	e2.keycode = k
	Input.parse_input_event(e2)
	await fr(2)

func door(wk: String) -> Button:
	var sp: Array = Data._load_json(ui.CHURCH_T + "room.json").spots["door_" + wk].poly
	var box: Rect2 = ui._door_box(sp)
	for b in ui.screen.get_children():
		if b is Button and not b.is_queued_for_deletion() and b.position == box.position and b.size == box.size:
			return b
	return null

## Nothing that takes the pointer lies over the middle of this control.
func reachable(c: Control) -> bool:
	var p := c.get_global_rect().get_center()
	var after := false
	for o in ui.screen.get_children():
		if o == c:
			after = true
		elif after and o is Control and o.visible and o.mouse_filter == Control.MOUSE_FILTER_STOP and o.get_global_rect().has_point(p) and (not o.has_method("_has_point") or o._has_point(p - o.global_position)):
			print("     over it: ", o)
			return false
	return true

func company(names: Array) -> void:
	Run.r = {"heroes": names.map(func(n): return {"name": n, "key": "bulwark", "deck": []})}

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_shrine_%d" % OS.get_process_id()
	fresh()
	await _records()
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await fr(5)
	Tutor.quiet = true
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	if not Shrine.on():      # switched off: the church as it was
		m.open_church()
		await fr(4)
		var scr: Control = m.run_ui.screen
		ok(scr.get_node_or_null("StoneTable") == null and scr.get_node_or_null("StoneTablePress") == null and says(scr, "worlds cleared") and button(scr, "Prepare the expedition") != null, "switched off, the church is the old one")
		m._show_menu()
		await fr(3)
	UiStyle.settings["stone_table"] = true
	if not Shrine.exists():
		ok(false, "the table's pictures are there")
	else:
		await _church()
		await _over()
		await _pointer()
		await _pictures()
	print("PASS shrine" if fails == 0 else "FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)

# ------------------------------------------------------------------ the record
func _records() -> void:
	ok(Trophies.total() == 45 and Data.COMMISSIONS.size() == 15, "forty-five rulers in fifteen worlds")
	ok(Trophies.count() == 0 and Trophies.feats().is_empty(), "a new abbey has brought nothing back")
	var done := []
	Trophies.on_feat = func(f): done.append(f)
	company(["Gunnhild", "Isaut", "Bede"])
	Abbey.record_fight({"met": ["bell_below", "eel_kin"], "slain": ["bell_below", "eel_kin"]})
	ok(Trophies.have("bell_below") and Trophies.count() == 1 and Trophies.count_of("drowned") == 1, "a ruler slain is brought back")
	ok(not Run.meta.trophies.has("eel_kin"), "a common foe is not")
	var t: Dictionary = Run.meta.trophies.bell_below
	ok(t.by == ["Gunnhild", "Isaut", "Bede"] and t.on == Time.get_date_string_from_system(), "who by and when are kept")
	Run.meta_save()
	Run.meta_load()
	ok(Run.meta.trophies.get("bell_below", {}).get("by", []) == ["Gunnhild", "Isaut", "Bede"], "and stand in the save when it is read again")
	company(["Thibault"])
	Abbey.record_fight({"met": ["bell_below"], "slain": ["bell_below"]})
	ok(Trophies.tag("bell_below").by == "Gunnhild, Isaut, Bede", "the first company keeps the name for it")
	ok(done.is_empty(), "one of three is no deed yet")
	Abbey.record_fight({"met": ["drowned_king", "mother_of_brine"], "slain": ["drowned_king", "mother_of_brine"]})
	ok(done == ["world_drowned"] and Trophies.feats() == ["world_drowned"] and Trophies.all_of("drowned"), "all three of a world: a deed, told once")
	Abbey.record_fight({"met": ["drowned_king"], "slain": ["drowned_king"]})
	ok(done.size() == 1, "and not again")
	ok(Trophies.day_text("2026-12-14", "2026-12-24") == "on the 14th of December" and Trophies.day_text("2026-12-21", "2027-01-02") == "on the 21st of December 2026" \
		and Trophies.day_text("2026-11-03", "2026-12-24") == "on the 3rd of November" and Trophies.day_text("2026-11-12", "2026-12-24") == "on the 12th of November", "the day in words")
	# a save from before: only the Codex knows
	fresh()
	Run.meta.erase("trophies")
	Run.meta.codex.foes["riven_jarl"] = [3, 2]
	Run.meta.codex.foes["firstbreaker"] = [2, 0]
	Run.meta.codex.studied.append("firstbreaker")
	Run.meta_save()
	Run.meta_load()
	ok(Trophies.have("riven_jarl") and Trophies.count() == 1, "an older save: its kills are known from the Codex")
	ok(not Trophies.have("firstbreaker"), "met and studied is not slain")
	ok(Trophies.tag("riven_jarl") == {"by": "", "on": "in the first days"}, "their tag: in the first days")
	company(["Bede"])
	Abbey.record_fight({"met": ["riven_jarl", "firstbreaker"], "slain": ["riven_jarl", "firstbreaker"]})
	ok(Trophies.tag("riven_jarl").by == "" and Trophies.tag("firstbreaker").by == "Bede", "what was there keeps its tag, what is new gets names")
	# all 45
	done.clear()
	for w in Data.COMMISSIONS:
		Abbey.record_fight({"met": Trophies.rulers(w), "slain": Trophies.rulers(w)})
	ok(Trophies.count() == 45 and Trophies.feats().size() == 16 and done.size() == 16 and done.back() == "all", "all forty-five: fifteen worlds and one for all")
	# a guest: the shared abbey and the guest's own save both keep it
	fresh()
	var own: Dictionary = Run.meta.duplicate(true)
	done.clear()
	Unlocks.own = own
	Run.guest = true
	Run.meta = {"ostia": 5, "doors": ["drowned"], "cleared": [], "codex": {"foes": {"bell_below": [1, 1]}, "cards": [], "studied": []}, "stats": {}}
	company(["Ann's Isaut", "Bo's Bede"])
	Abbey.record_fight({"met": ["bell_below"], "slain": ["bell_below"]})
	ok(not Run.meta.get("trophies", {}).has("bell_below") and Trophies.have("bell_below", Unlocks.own), "a guest: new in their own save, old in the host's")
	var disk := SaveIO.read_json(Run.meta_path())
	ok(disk.get("trophies", {}).get("bell_below", {}).get("by", []).size() == 2 and int(disk.ostia) == int(own.ostia), "it is on the guest's own disk, and nothing of the host's abbey is")
	Run.guest = false
	Unlocks.own = {}
	Run.meta_load()
	ok(Trophies.have("bell_below") and Trophies.count() == 1, "at home again it lies on their own table")
	Trophies.on_feat = Callable()

# ------------------------------------------------------------------ the church
func half() -> void:
	fresh()
	Run.meta.doors = ["drowned", "rime", "baths", "pits", "mire"]
	Run.meta.cleared = ["drowned", "rime"]
	Run.meta.trophies = {"drowned_king": {"by": ["Gunnhild", "Isaut", "Bede", "Thibault"], "on": "2026-12-14"}, "riven_jarl": {"by": ["Bede"], "on": "2026-12-20"}, "sleeper_under_the_hold": {"by": ["Bede"], "on": "2026-12-20"}}
	Run.meta.codex.foes["firstbreaker"] = [1, 1]
	Run.meta_save()

func _church() -> void:
	half()
	m.open_church()
	ui = m.run_ui
	await fr(4)
	var t: Shrine = ui.screen.get_node("StoneTable")
	var st := Shrine.state()
	ok(st.drowned.have == [true, false, false] and st.rime.all and not st.drowned.all and not st.foundry.open, "each place knows what lies in it")
	ok(t.lights.mesh != null and t.has_bit("c:rime"), "a candle burns where all three are in")
	ok(t.ring_of == "drowned" and t.ring.mesh != null, "the chosen door's place is lit")
	for wk in ["drowned", "mire", "pits", "rime", "foundry"]:
		var b := door(wk)
		ok(b != null and reachable(b), "the door of %s can be pressed" % wk)
	var hit := ui.screen.get_node("StoneTablePress") as Control
	ok(hit != null and reachable(hit), "and so can the table")
	for wk in Data.STORY.order:
		var b := door(wk)
		ok(not b.get_rect().intersects(hit.get_rect()), "the table lies clear of the door of %s" % wk)
	# the leaf
	for wk in Data.STORY.order:
		Run.meta.doors = Data.STORY.order.duplicate()
		Run.meta_save()
		ui.hub_world = wk
		ui.leaf_open = true
		ui.show_hub()
		await fr(3)
		var leaf: Control = ui.screen.get_node("DoorWords")
		var w: Dictionary = Data.WORLDS[wk]
		var all: bool = says(leaf, w.name) and says(leaf, w.act_name) and says(leaf, w.blurb) and says(leaf, w.lead) and says(leaf, w.pair[0].capitalize()) and says(leaf, "kinds of foe within") and says(leaf, "Ostia ") and says(leaf, "doors 15 of 15")
		for b in w.bosses:
			all = all and says(leaf, Data.ENEMIES[b].name)
		var n: int = texts(leaf).count("brought back") + texts(leaf).count("not yet slain")
		var box: Rect2 = (leaf.get_child(0) as Control).get_rect()
		ok(all and n == 3 and texts(leaf).count("brought back") == Trophies.count_of(wk), "the leaf of %s says all it said, and what was brought back" % wk)
		ok(box.position.y > 150.0 and box.end.y < 1000.0 and not door("pyre").get_rect().intersects(box), "it fits (%d px high)" % int(box.size.y))
		ok(ui.screen.get_node("StoneTable").ring_of == wk, "its place on the table is lit")
	# the same door again puts its leaf away, another brings it back
	ui.hub_world = "drowned"
	ui.show_hub()
	await fr(3)
	door("drowned").pressed.emit()
	await fr(3)
	ok(ui.screen.get_node_or_null("DoorWords") == null and ui.screen.get_node("StoneTable").ring_of == "" and button(ui.screen, "Prepare the expedition") != null, "the same door again puts the leaf away")
	door("mire").pressed.emit()
	await fr(3)
	ok(ui.screen.get_node_or_null("DoorWords") != null and ui.hub_world == "mire", "another door brings its own")
	for nm in ["Prepare the expedition", "Settings", "Back to the yard"]:
		var b := button(ui.screen, nm)
		ok(b != null and reachable(b), "%s can be pressed" % nm)
	Run.meta.cleared = Data.STORY.order.duplicate()
	Run.meta_save()
	ui.show_hub()
	await fr(3)
	ok(button(ui.screen, "Cast lots") != null and reachable(button(ui.screen, "Cast lots")), "the lots have their place")
	for x in ui.screen.find_children("*", "Label", true, false) + ui.screen.find_children("*", "Button", true, false):
		if String(x.text).to_lower().contains("altar") or String(x.tooltip_text).to_lower().contains("altar"):
			ok(false, "it is never called an altar: " + x.text)

# ------------------------------------------------------------------ leaning over it
func _over() -> void:
	half()
	ui.leaf_open = true
	ui.hub_world = "drowned"
	ui.show_hub()
	await fr(3)
	ok(await press(ui.screen, "StoneTablePress") and ui.shrine != null and ui.shrine.level == 1, "a press on the table leans in over it")
	var v: ShrineView = ui.shrine
	ok(says(v, "4 of 45 brought back") and says(v, "Drowned Kingdom") and texts(v).count("sealed") == 10, "it says how many, and whose places they are")
	ok(v.over.lights.mesh != null, "its candles burn there too")
	ok(button(v, "Place_foundry") != null and not await _opens(v, "Place_foundry"), "a place whose door is shut cannot be gone near to")
	ok(await _opens(v, "Place_drowned") and v.world == "drowned" and v.near.view == "near_drowned", "a press on a place goes near")
	ok(says(v, "The Drowned Kingdom") and says(v, "Gunnhild, Isaut, Bede, Thibault") and says(v, "on the 14th of December") and says(v, "The Bell Below") and texts(v).count("not yet slain") == 2, "tags on what is there, names at what is not")
	ok(button(v, "Thing_drowned_king") != null and button(v, "Thing_bell_below") == null, "only what is there can be taken up")
	ok(await press(v, "Thing_drowned_king") and v.level == 3 and v.held == "drowned_king" and v.hand.visible and v.near.lifted == "drowned_king", "a thing is taken up")
	var was := (v.hand.texture as AtlasTexture).region
	ok(await press(v, "Turn_right") and (v.hand.texture as AtlasTexture).region != was, "and turned")
	await key(KEY_LEFT)
	ok((v.hand.texture as AtlasTexture).region == was, "by the keys as well")
	ok(await press(v, "Put it back") and v.level == 2 and not v.hand.visible and v.near.lifted == "", "put back")
	ok(await press(v, "Step back") and v.level == 1 and v.near == null, "step back: the whole top")
	ok(await press(v, "Step back"), "step back: the church")
	await fr(4)
	ok(ui.shrine == null and door("mire") != null and ui.screen.get_children().filter(func(c): return c.has_meta("over_church")).all(func(c): return c.modulate.a > 0.0), "the church is as it was")
	# every step by Esc
	await press(ui.screen, "StoneTablePress")
	v = ui.shrine
	await _opens(v, "Place_rime")
	ok(says(v, "in the first days") and says(v, "brought back"), "an old kill's tag reads: in the first days")
	ok(v.near.lights.mesh != null, "all three: its candle burns")
	await press(v, "Thing_firstbreaker")
	ok(says(v, "in the first days"), "in the hand too")
	var steps := [v.level]
	for i in 3:
		await key(KEY_ESCAPE)
		steps.append(v.level if is_instance_valid(v) and not v.is_queued_for_deletion() else 0)
	await fr(3)
	ok(steps == [3, 2, 1, 0] and ui.shrine == null and ui.visible and m.get_children().filter(func(c): return c is SettingsPanel).is_empty(), "Esc goes one step back each time %s" % str(steps))
	# the doors drawn anew under it (co-op), and gone with the church
	await press(ui.screen, "StoneTablePress")
	ui.hub_world = "mire"
	ui.show_hub()
	await fr(3)
	ok(ui.shrine != null and ui.shrine.level == 1 and ui.shrine.get_index() > ui.screen.get_index(), "the doors drawn anew do not close it")
	ui.show_prepare()
	await fr(3)
	ok(ui.shrine == null, "the writ does")
	m._show_menu()
	await fr(3)

func _opens(v: ShrineView, nm: String) -> bool:
	var b := button(v, nm)
	if b == null:
		return false
	b.pressed.emit()
	await fr(3)
	return v.level == 2

# ------------------------------------------------------------------ with the pointer itself, as a mouse or a controller has it
func mouse(p: Vector2, down := -1, by := Vector2.ZERO) -> void:
	var e: InputEventMouse
	if down < 0:
		e = InputEventMouseMotion.new()
		e.relative = root.get_final_transform().basis_xform(by)   # window px
		e.button_mask = MOUSE_BUTTON_MASK_LEFT if by != Vector2.ZERO else 0
	else:
		e = InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.pressed = down == 1
	e.position = root.get_final_transform() * (root.canvas_transform * p)
	e.global_position = e.position
	root.push_input(e)
	await fr(2)

func click(p: Vector2) -> void:
	await mouse(p)
	await mouse(p, 1)
	await mouse(p, 0)
	await fr(3)

func _pointer() -> void:
	half()
	m._ensure_run_ui()
	ui = m.run_ui
	ui.leaf_open = true
	ui.hub_world = "drowned"
	m.open_church()
	await fr(4)
	var hit := ui.screen.get_node("StoneTablePress") as Control
	await mouse(hit.get_global_rect().get_center())
	ok(says(ui.screen, "Brought back: 4 of 45"), "pointed at, the table says how many were brought back")
	await click(door("mire").get_global_rect().get_center())
	ok(ui.hub_world == "mire", "a click opens a door's leaf")
	await click(hit.get_global_rect().get_center() if is_instance_valid(hit) else (ui.screen.get_node("StoneTablePress") as Control).get_global_rect().get_center())
	ok(ui.shrine != null, "a click on the table leans in")
	var v: ShrineView = ui.shrine
	if v == null:
		return
	await click((button(v, "Place_drowned") as Control).get_global_rect().get_center())
	ok(v.level == 2 and v.world == "drowned", "a click on a place goes near")
	await click(v._box(0).get_center())
	ok(v.level == 3 and v.held == "drowned_king", "a click on a thing takes it up")
	var s0 := v.side
	await mouse(ShrineView.AT, 1)
	for i in 6:
		await mouse(ShrineView.AT + Vector2(i * 20.0, 0), -1, Vector2(20, 0))
	await mouse(ShrineView.AT + Vector2(100, 0), 0)
	ok(v.side > s0 + 2.0 and v.side < s0 + 10.0 and v.level == 3, "drawn along with the pointer it turns (%.1f sides)" % (v.side - s0))
	await click(Vector2(120, 500))
	ok(v.level == 2, "a click beside it puts it back")
	ui.shrine.leave()
	await fr(4)
	m._show_menu()
	await fr(3)

# ------------------------------------------------------------------ the pictures
func _pictures() -> void:
	var bad := []
	for v in ["church", "mid", "top"]:
		var s := Shrine.make(v)
		for w in Shrine.numbers().rulers:
			for k in ["c:" + w] + (["r:" + w] if v != "mid" else []):
				if not s.has_bit(k):
					bad.append(v + " " + k)
			for r in Trophies.rulers(w):
				for k in ["t:", "o:"]:
					if not s.has_bit(k + r):
						bad.append(v + " " + k + r)
		s.free()
	for w in Shrine.numbers().rulers:
		ok(Shrine.numbers().rulers[w].map(func(r): return String(r)) == Trophies.rulers(w), "the three of %s lie in the order the game knows them" % w)
		var s := Shrine.make("near_" + w)
		for r in Trophies.rulers(w):
			for k in ["t:", "o:", "g:"]:
				if not s.has_bit(k + r):
					bad.append("near " + k + r)
			if not ResourceLoader.exists(Shrine.DIR + "turn/%s.webp" % r):
				bad.append("turn " + r)
		if not ResourceLoader.exists(Shrine.ground_path("near_" + w)) or not ResourceLoader.exists(Shrine.DIR + "near_%s_lit.png" % w):
			bad.append("near " + w)
		s.free()
	ok(bad.is_empty(), "every thing has its pictures %s" % str(bad.slice(0, 12)))
	# the planes: a place seen by the church's camera is where the drawing put it
	var c := TableSet.Cam.new()
	c.read(Shrine.numbers().room)
	var h := Shrine.top_plane(c)
	var o := TableSet.Cam.new()
	o.read(Shrine.numbers().camera)
	var far := 0.0
	for w in Shrine.numbers().tiles:
		var t: Dictionary = Shrine.tile(w)
		for q in [[Shrine.corners(h, w), t.church], [Shrine.corners(Shrine.top_plane(o), w), t.top], [Shrine.corners(Shrine.over_plane(Shrine.over_cam()), w), t.top]]:
			for i in 4:
				far = maxf(far, (q[0][i] as Vector2).distance_to(Vector2(q[1][i][0], q[1][i][1])))
	ok(far < 0.5, "the planes of the game are those of the drawing (%.2f px)" % far)
