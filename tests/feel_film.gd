extends SceneTree
## Films the gestures of UiFeel as a player makes them, with real clicks and a drawn pointer (Godot's movie maker, sound too):
## godot --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie out.avi --script res://tests/feel_film.gd -- <log.txt> [merchant shop reward ...]
## The game fills the screen it is given: xvfb-run -s '-screen 0 1280x800x24' for a small film.
## The log names each act and the film's frame it begins on, for cutting strips out of the film.
var logf: FileAccess
var m: Node
var ptr: Polygon2D
var at := Vector2(800, 700)

func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	logf = FileAccess.open(a[0], FileAccess.WRITE)
	var what: Array = Array(a.slice(1))
	SaveIO.dir = "user://test_saves_feel_" + a[0].get_file().get_basename()   # two films may run at once
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	root.size = Vector2i(1600, 1000)
	seed(5)
	Tutor.quiet = true
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.set_enabled(false)
	if OS.get_environment("NO_MUSIC") != "":     # to hear and measure the acts alone
		Sfx.set_volume("Music", 0.0, false)
		Sfx.set_volume("Ambience", 0.0, false)
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.visible = false
	var lay := CanvasLayer.new()
	lay.layer = 120
	ptr = Polygon2D.new()
	ptr.polygon = PackedVector2Array([Vector2(0, 0), Vector2(0, 26), Vector2(7, 20), Vector2(12, 31), Vector2(16, 29), Vector2(11, 18), Vector2(20, 18)])
	ptr.color = Color("f3e8cf")
	var rim := Line2D.new()
	rim.points = ptr.polygon
	rim.closed = true
	rim.width = 2.0
	rim.default_color = Color("1a100a")
	ptr.add_child(rim)
	lay.add_child(ptr)
	root.add_child(lay)
	for w in what:
		await call("_" + String(w))
	logf.close()
	quit()

func fr(n: int) -> void:
	for i in n:
		await process_frame

func note(s: String) -> void:
	logf.store_line("%d %s" % [Engine.get_process_frames(), s])
	logf.flush()

func _ev(e: InputEventMouse) -> void:
	e.position = root.canvas_transform * at
	e.global_position = e.position
	root.push_input(e, true)
	ptr.position = at

func go(to: Vector2, n := 9) -> void:
	var from := at
	for i in n:
		at = from.lerp(to, smoothstep(0.0, 1.0, (i + 1.0) / n))
		_ev(InputEventMouseMotion.new())
		await process_frame

func click(to: Vector2, name: String, n := 9) -> void:
	await go(to, n)
	await fr(3 if n > 4 else 1)
	note(name)
	for down in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.pressed = down
		_ev(e)
		await fr(2)

func on(c: Control) -> Vector2:
	return c.get_global_rect().get_center()

func find(n: Node, word: String, k := 0) -> Control:
	var hits := n.find_children("*", "BaseButton", true, false).filter(func(c): return c.is_visible_in_tree() and not c.is_queued_for_deletion() and (str(c.get("text")) + "|" + c.tooltip_text).contains(word))
	if hits.size() <= k:
		print("not found: ", word)
		return null
	return hits[k]

func cards(n: Node) -> Array:
	return n.find_children("*", "UiCard", true, false).filter(func(c): return c.is_visible_in_tree() and c.mouse_filter != Control.MOUSE_FILTER_IGNORE)

func ware(icon: String) -> Vector2:
	var tex := UiStyle.icon(icon)
	for t in m.run_ui.screen.find_children("*", "TextureRect", true, false):
		if t.texture == tex and t.is_visible_in_tree() and t.global_position.y > 480.0:
			return t.get_global_rect().get_center() + Vector2(130, 0)
	print("no ware ", icon)
	return Vector2(800, 990)

func _run() -> void:
	m.hub.visible = false
	m.run_ui.visible = true
	m.run_ui.hub_world = "drowned"
	if Run.r.is_empty():
		m.run_ui.hub_commission = Data.COMMISSIONS["drowned"][0].ruler
		m.run_ui.show_prepare()
		await fr(30)
		var d := find(m.run_ui.screen, "Descend")
		if d != null:
			await click(on(d), "descend")
		else:
			note("descend")
			m.run_ui._begin_run()
		await fr(60)

func _merchant() -> void:
	await _run()
	Run.r.gold = 620
	UiFeel.seen("gold", 620)
	m.run_ui.show_merchant()
	if m.run_ui.stall != null:      # from before him to his table
		m.run_ui.stall.sit_down(true)
	await fr(50)
	await click(on(cards(m.run_ui.screen)[1]), "buy a card")
	await fr(36)
	var st: Dictionary = Run.merchant_stock()
	await click(ware(st.gear[0].item.id), "buy gear")
	await fr(36)
	for f in st.flasks:
		if not f.get("sold", false):
			await click(ware(f.card), "buy a flask")
			break
	await fr(36)
	# five things in quick succession
	for k in ["food", "food", "light", "light", "medicine"]:
		await click(ware(k), "quick " + k, 4)
		await fr(4)
	await fr(40)
	Run.r.gold = 9
	UiFeel.seen("gold", 9)
	m.run_ui.show_merchant()
	if m.run_ui.stall != null:      # from before him to his table
		m.run_ui.stall.sit_down(true)
	await fr(20)
	await click(ware("tools"), "cannot pay")
	await fr(24)
	await click(on(cards(m.run_ui.screen)[0]), "cannot pay for a card")
	await fr(30)

func _shop() -> void:
	m.run_ui.visible = false
	Run.r = {}
	SaveIO.remove(Run.run_path())   # nobody is below: every keeper is at work
	Run.meta.ostia = 900
	UiFeel.seen("ostia", 900)
	for id in ["w_templar_hammer", "a_brigandine", "t_rosary"]:
		Run.meta.armoury.append({"id": id, "runes": []})
	Run.meta.roster[0].stress = 80
	Abbey.save()
	m.hub.visible = true
	m.hub.input_on = true
	await _panel("almonry")
	await click(on(find(m.hub.panel.body, "waits in the armoury")), "almonry buy")
	await fr(36)
	await click(on(find(m.hub.panel.body, "Fenn pays")), "almonry sell")
	await fr(36)
	await _panel("cellarium")
	for i in 5:
		await click(on(find(m.hub.panel.body, "Up to", i % 2)), "cellar %d" % (i + 1), 4)
		await fr(4)
	await fr(30)
	await _panel("smithy")
	m.hub.panel.sel = {"kind": "armoury", "item": Run.meta.armoury[0]}
	m.hub.panel.refresh()
	await fr(6)
	await click(on(find(m.hub.panel.body, "Fold the steel")), "smithy temper")
	await fr(36)
	await _panel("infirmarium")
	var e := find(m.hub.panel.body, String(Abbey.A.infirmarium.ease.text))
	if e != null:
		await click(on(e), "infirmary ease")
		await fr(36)
	await _panel("chapter")
	await click(on(find(m.hub.panel.body, "sign it into the charter")), "chapter sign")
	await fr(36)
	Run.meta.ostia = 3
	UiFeel.seen("ostia", 3)
	m.hub.panel.refresh()
	await fr(6)
	await click(on(find(m.hub.panel.body, "sign it into the charter")), "chapter cannot pay")
	await fr(24)
	m.hub.close_panel()
	Run.meta.ostia = 87
	m.hub.show_garth()
	note("ostia home")
	await fr(50)

func _panel(k: String) -> void:
	if m.hub.panel != null:
		m.hub.close_panel()
		await fr(8)
	m.hub.show_room(k)
	m.hub.open_panel(k)
	await fr(34)

func _pend(p: Dictionary) -> void:
	Run.r.pending = [p]
	m.run_ui.show_reward()
	await fr(44)

func _reward() -> void:
	await _run()
	await _pend({"kind": "card", "hero": 0})
	await click(on(cards(m.run_ui.screen)[1]), "take a card")
	await fr(40)
	await _pend({"kind": "relic"})
	await click(on(find(m.run_ui.screen, "Take it")), "take a relic")
	await fr(40)

func _more() -> void:
	await _run()
	Run.r.gold = 300
	await _pend({"kind": "talent", "hero": 0, "level": 2})
	var t: Array = m.run_ui.screen.find_children("*", "Button", true, false).filter(func(b): return b.size.y > 100)
	await click(on(t[1]) if t.size() > 1 else Vector2(800, 560), "talent")
	await fr(40)
	await _pend({"kind": "remove", "hero": 0})
	await click(on(cards(m.run_ui.screen)[2]), "strike a card")
	await fr(40)
	await _pend({"kind": "upgrade", "hero": 0})
	await click(on(cards(m.run_ui.screen)[0]), "pick upgrade")
	await fr(30)
	await click(on(find(m.run_ui.screen, "Upgrade")), "upgrade")
	await fr(40)
	Run.r.heroes[0].hp = int(Run.r.heroes[0].hp) / 2
	Run.r.heroes[1].stress = 60
	m.run_ui.show_waypoint()
	await fr(40)
	await click(on(find(m.run_ui.screen, "Infirmary")), "camp heal")
	await fr(40)

func _event() -> void:
	await _run()
	for id in Run.r.map.nodes:
		if Run.r.map.nodes[id].type == "event":
			m.run_ui.show_event(Run.r.map.nodes[id])
			break
	await fr(60)
	var o: Array = m.run_ui.screen.find_children("*", "Button", true, false).filter(func(b): return b.size.x > 500 and not b.disabled)
	if not o.is_empty():
		await click(on(o[0]) + Vector2(-150, 0), "event option")
	await fr(40)

func _unlock() -> void:
	m.hub.visible = false
	m.run_ui.visible = true
	Run.r = {}
	note("unlock first")
	m.run_ui.show_unlocks(["bw_winter_vigil", "bw_shield_rim"], {}, 0)
	await fr(60)
	await click(on(find(m.run_ui.screen, "Next card")), "unlock next")
	await fr(40)

func _end() -> void:
	await _run()
	Run.r.outcome = "victory"
	Run.r.gold = 120
	Run.r.layer = 9
	note("a world cleared")
	m.run_ui.show_end()
	await fr(60)

## The same loaf at six prices, each said large: how the coins, seen and heard, follow the sum.
func _sizes() -> void:
	await _run()
	Sfx.set_volume("Music", 0.05, false)
	Sfx.set_volume("Ambience", 0.05, false)
	var lay := CanvasLayer.new()
	lay.layer = 110
	var hold := Node2D.new()      # (a sheet hung on a layer itself is stretched over the stage: Stage._pin)
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 14, Vector2(26, 6)))
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var l := UiStyle.label("", 46, UiStyle.font_sc, UiStyle.RED_D)
	p.add_child(l)
	p.position = Vector2(640, 868)
	hold.add_child(p)
	lay.add_child(hold)
	root.add_child(lay)
	Run.r.gold = 700
	UiFeel.seen("gold", 700)
	for price in [10, 25, 45, 70, 110, 160]:
		l.text = "%d gold" % price
		m.run_ui.show_merchant()
		if m.run_ui.stall != null:      # from before him to his table
			m.run_ui.stall.sit_down(true)
		Run.merchant_stock().supplies["food"] = price
		m.run_ui.show_merchant()
		if m.run_ui.stall != null:      # from before him to his table
			m.run_ui.stall.sit_down(true)
		p.reset_size()
		await fr(12)
		await click(ware("food"), "%d gold" % price, 5)
		await fr(82)

## The stall bought out: eight things one after another, at a player's pace.
func _buyout() -> void:
	await _run()
	Run.r.gold = 900
	UiFeel.seen("gold", 900)
	m.run_ui.show_merchant()
	if m.run_ui.stall != null:      # from before him to his table
		m.run_ui.stall.sit_down(true)
	await fr(45)
	await click(on(cards(m.run_ui.screen)[1]), "1 card")
	await fr(16)
	var st: Dictionary = Run.merchant_stock()
	await click(ware(st.gear[0].item.id), "2 gear")
	await fr(9)
	await click(ware(st.flasks[0].card), "3 flask")
	await fr(9)
	await click(ware("food"), "4 bread", 7)
	await fr(6)
	await click(ware("light"), "5 candles", 5)
	await fr(6)
	await click(ware("medicine"), "6 tincture", 5)
	await fr(6)
	await click(ware("tools"), "7 tools", 5)
	await fr(6)
	await click(on(cards(m.run_ui.screen)[3]), "8 card")
	await fr(60)
	await click(ware("food"), "after a rest")
	await fr(55)

## One keeper: three things bought from Brother Fenn and one sold back.
func _almonry() -> void:
	m.run_ui.visible = false
	Run.r = {}
	SaveIO.remove(Run.run_path())
	Run.meta.ostia = 900
	UiFeel.seen("ostia", 900)
	for id in ["w_templar_hammer", "a_brigandine"]:
		Run.meta.armoury.append({"id": id, "runes": []})
	Abbey.save()
	m.hub.visible = true
	m.hub.input_on = true
	await _panel("almonry")
	for i in 3:
		await click(on(find(m.hub.panel.body, "waits in the armoury")), "fenn %d" % (i + 1), 6)
		await fr(12)
	await fr(10)
	await click(on(find(m.hub.panel.body, "Fenn pays")), "fenn sell")
	await fr(40)
