extends SceneTree
## Pictures of the wandering merchant's table (scripts/merchant_table.gd):
##   godot --path . --script res://tests/merchant_table_shot.gd -- <out dir> <case> [case ...]      case: world[:state[:heroes]]   state: first (as you come upon him), point (pointed at), leave (the mouse on Leave), way (the camera's way), full, hover, sold, poor, camp, ware, arrive
## SHOT_SIZE=3840x2160 sets the window (give xvfb-run a screen that large).
var m: Node
var out := ""
func snap(n: String) -> void:
	await process_frame
	await process_frame
	root.get_texture().get_image().save_jpg(out.path_join(n + ".jpg"), 0.94)
	print("saved ", n)
func wait(s: float) -> void:
	await create_timer(s).timeout
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_merchant"
	var a := OS.get_cmdline_user_args()
	out = a[0]
	root.size = Vector2i(1600, 1000)
	if OS.get_environment("SHOT_SIZE") != "":
		var wh := OS.get_environment("SHOT_SIZE").split("x")
		root.size = Vector2i(int(wh[0]), int(wh[1]))
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	UiStyle.settings["merchant_table"] = true
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	m.hub.visible = false
	var ui: RunUI = m.run_ui
	ui.visible = true
	ui.hub_world = "drowned"
	ui._begin_run()
	await wait(0.5)
	for c in a.slice(1):
		await shoot(ui, c)
	quit()
static func company(n: int) -> void:
	var names := ["Gunnhild", "Isaut of the Gate", "Bede", "Torvald of No House"]
	var keys := ["bulwark", "duelist", "elementalist", "billman"]
	while Run.r.heroes.size() < n:
		Run.r.heroes.append(Run.r.heroes[0].duplicate(true))
	Run.r.heroes.resize(n)
	for i in n:
		Run.r.heroes[i].key = keys[i]
		Run.r.heroes[i].name = names[i]
func shoot(ui: RunUI, c: String) -> void:
	var f := c.split(":")
	var state: String = f[1] if f.size() > 1 else "full"
	company(int(f[2]) if f.size() > 2 else 4)
	Run.r.world = f[0]
	seed(11)
	Run.r.seed = randi()
	var n: Dictionary = Run.node(Run.r.at)
	n.erase("stock")
	n.type = "waypoint" if state == "camp" else "merchant"
	Run.r.gold = 40 if state == "poor" else 380
	Run.r.belt = []
	MerchantTable.done()
	if ui.stall != null:
		ui.stall.leave()
	_point(null)
	for k in 40:
		n.erase("stock")
		var ids := {}
		for q in Run.merchant_stock().cards:
			ids[q.card] = true
		if ids.size() == Run.merchant_stock().cards.size():
			break
	var st: Dictionary = Run.merchant_stock()      # three finds and two flasks of different kinds: a picture shows no doubles
	var show := [["w_notched_rapier", 50], ["a_hauberk", 85], ["t_kings_ring", 140]]
	for i in 3:
		st.gear[i].item.id = show[i][0]
		st.gear[i].price = show[i][1]
	st.relic = {"id": "rl_drowned_lantern", "price": 160}
	st.rune.id = "r_ward"
	if st.flasks[0].card == st.flasks[1].card:
		st.flasks[1].card = Run.C.consumables[(Run.C.consumables.find(st.flasks[0].card) + 3) % Run.C.consumables.size()]
	ui.show_merchant()
	if state in ["first", "point", "leave", "camp"] and ui.stall.man != null:
		Run.meta.panels_seen = ["merchant"]
		ui.stall.man.clock = 7.0
		await wait(0.5)
		if state in ["point", "camp"]:
			_point(ui.stall.hits.him)
		elif state == "leave":
			_point(ui.stall.hits["btn:Leave"])
		await wait(0.5)
		await snap("%s_%s" % [f[0], state])
		if state != "camp":
			_point(null)
			return
	if ui.stall != null and ui.stall.man != null and state != "way":
		ui.stall.sit_down()
	if state in ["way"]:        # as you come upon him; or the whole way down in steps
		var q := ui.stall
		if q._sit != null:
			q._sit.kill()
		q.modulate = Color.WHITE
		if q.man != null:
			q.man.clock = 7.0
		for k in [0.0, 0.2, 0.4, 0.6, 0.8, 1.0]:
			q._eye(k)
			await wait(0.35)
			await snap("%s_%s%s" % [f[0], state, str(int(k * 100))])
		return
	if state == "arrive":
		for k in 4:
			await wait(0.09)
			await snap("%s_arrive%d" % [f[0], k])
		return
	await wait(1.4)
	var t := ui.stall
	if t == null:
		print("no table")
		return
	match state:
		"hover":
			_point(t.hits["card:2"])
			await wait(0.6)
		"ware":
			_point(t.hits["find1"])
			await wait(0.9)
		"sold":
			for k in ["card:1", "find0", "flask1", "food"]:
				ui.stall.hits[k].pressed.emit() if ui.stall.hits[k] is Button else ui.stall.hits[k].reward_cb.call()
				await wait(0.3)
			await wait(2.5)
	await snap("%s_%s_%d" % [f[0], state, Run.r.heroes.size()])
	_point(null)
	await wait(0.3)
func _point(c: Control) -> void:
	var e := InputEventMouseMotion.new()
	e.position = root.get_final_transform() * (c.get_global_rect().get_center() + Vector2(Stage.off)) if c != null else Vector2(3, 3)
	e.global_position = e.position
	Input.parse_input_event(e)
