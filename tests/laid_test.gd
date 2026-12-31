extends "res://tests/table_look.gd"
# The pointer is led back through the nets of the laid writing (LaidInk): what is pressed is what is seen. Needs a window (xvfb-run), --fixed-fps 60.  Prints ok/FAIL lines, quits with 1 on a failure.
var bad := 0
func ok(yes: bool, what: String) -> void:
	print("ok   " if yes else "FAIL ", what)
	bad += 0 if yes else 1

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_laidt_%d" % OS.get_process_id()
	root.size = Vector2i(1600, 1000)
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.meta_load()
	shop = "chapter"
	_seed()
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await fr(6)
	Tutor.quiet = true
	hub = m.hub
	if hub.title_ui != null:
		hub.title_ui.queue_free()
		hub.title_ui = null
	hub.enter()
	await fr(6)
	hub.show_room("chapter")
	await fr(6)
	hub.open_panel("chapter")
	var p: TableView = hub.panel
	if p.going != 0:
		p._arrive()
	await fr(10)
	# there and back again, all over both leaves
	var worst := 0.0
	for q in p.laid.nets:
		for i in 9:
			for j in 9:
				var f := Vector2(q.flat[0] + q.flat[2] * (i + 0.5) / 9.0, q.flat[1] + q.flat[3] * (j + 0.5) / 9.0)
				worst = maxf(worst, p.laid.flat(p.laid.seen(f)).distance_to(f))
	ok(worst < 1.0, "a point comes back to itself (worst %.2f px)" % worst)
	# the callings: a press where a name is seen chooses that calling
	await press_at(Vector2(1500, 700))      # the first event of a run only tells the window that the pointer is in it
	p._open_book("callings")
	await fr(6)
	await fr(20)
	for k in [4, 0, 8]:
		var row: Button = null
		var n := 0
		for b in p.words.get_children():
			if b is Button and b.size.x > 250 and not b.is_queued_for_deletion():
				if n == k:
					row = b
				n += 1
		var at := p.laid.seen(row.position + Vector2(60, row.size.y / 2.0))
		var moved := at.distance_to(row.position + Vector2(60, row.size.y / 2.0))
		await press_at(p.get_global_transform_with_canvas() * at)
		ok(p.sel.get("key", "") == Data.CLASS_ORDER[k], "row %d is chosen where it is seen, %.0f px from where it was written (%s)" % [k, moved, p.sel.get("key", "")])
	# the keys: a row is marked, and pressed, where it is seen
	var kw: Node = null
	for c in root.find_children("*", "", true, false):
		if c.get_script() != null and String(c.get_script().resource_path).ends_with("key_walk.gd"):
			kw = c
	if kw != null:
		var hit := {}
		for x in kw.things():
			if x.has("node") and p.words.is_ancestor_of(x.node) and (x.node as Control).size.x > 250:
				hit = x
		ok(not hit.is_empty() and (hit.rect as Rect2).get_center().distance_to(p.get_global_transform() * p.laid.seen(hit.node.position + hit.node.size / 2.0)) < 2.0, "the keys mark the last row where it is seen")
	# a work is signed by a press on its ring
	p._open_book("works")
	await fr(6)
	var had: int = Run.meta.unlocked.size()
	await press_at(p.get_global_transform_with_canvas() * p.laid.seen(TableChapter.work_at(p.kit.J, 0) + Vector2(288, 24)))
	ok(Run.meta.unlocked.size() == had + 1, "the first work is signed by a press on its ring")
	# what is off the leaves answers as before
	var c: TablePiece = null
	for q in p.pieces:
		if q.key == "shut:vows":
			c = q
	await press_at(p.get_global_transform_with_canvas() * (c.hit.position + c.hit.size / 2.0))
	ok(p.chapter_tab == "vows", "a shut book opens")
	# the album: taken from where it lies on Lucan's desk by a press, opened on the Codex, and worked where it is seen
	hub.close_panel()
	await fr(150)
	hub.show_room("scriptorium")
	await fr(6)
	hub.open_panel("scriptorium")
	var d: TableScriptorium = hub.panel
	await fr(4)
	while d.going != 0 or d.u < 1.0:
		await fr(2)
	for q in d.pieces:
		if q.key == "album":
			c = q
	await press_at(d.get_global_transform_with_canvas() * (c.hit.position + c.hit.size / 2.0))
	await fr(90)
	var al := d.album
	ok(al != null and al.swing == null and d.covered and al.ink.visible, "a press on the shut album opens it on the desk")
	if al == null:
		quit(1)
		return
	var g := d.get_global_transform_with_canvas()
	var slot: Control = al.leaf_r.get_children().filter(func(x): return x.has_meta("id"))[7]
	await press_at(g * al.ink.seen(slot.position + CardAlbum.L_POCKET / 2.0))
	await fr(20)
	ok(al.lift != null and al.lift_id == slot.get_meta("id"), "a card is taken out where it is seen (%s)" % al.lift_id)
	await press_at(g * al.lift_ink.seen(CardAlbum.SLIP_AT + Vector2(220, 614)))
	ok(al.lift_plus, "the slip's own line shows it upgraded")
	await press_at(g * Vector2(60, 960))
	ok(al.lift == null, "a press beside it puts it back")
	await press_at(g * al.ink.seen(CardAlbum.L_PAGE_R.end - Vector2(40, 40)))
	await fr(80)
	ok(al.spread == 1 and not al.turning, "the lifted corner turns the leaf")
	await press_at(g * (CardAlbum.L_PAGE_R.end + Vector2(60, -640)))
	await fr(80)
	ok(al.sec == CardBook.sections()[1], "a tongue opens its calling (%s)" % al.sec)
	var cp: TablePiece = al.coin_p["R"]
	await press_at(g * (cp.spot + Vector2(cp._d.o[0], cp._d.o[1]) + Vector2(cp._d.w[0], cp._d.w[1]) / 2.0))
	ok(al.only == "R", "a token shows its metal alone")
	await press_at(g * (Vector2(d.kit.J.back[0], d.kit.J.back[1]) + Vector2(120, 25)))
	await fr(90)
	ok(d.album == null and not d.covered and d.pieces.any(func(q): return q.key == "album"), "it is shut, and lies where it lay")
	print("laid_test: ", "PASS" if bad == 0 else "%d FAILED" % bad)
	quit(1 if bad else 0)

func press_at(at: Vector2) -> void:
	for d in [null, true, false]:
		var e: InputEventMouse = InputEventMouseMotion.new() if d == null else InputEventMouseButton.new()
		e.position = at
		e.global_position = at
		if d != null:
			e.button_index = MOUSE_BUTTON_LEFT
			e.pressed = d
			e.button_mask = MOUSE_BUTTON_MASK_LEFT if d else 0
		root.push_input(e)
		await fr(3)
	await fr(4)
