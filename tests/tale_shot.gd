extends SceneTree
# Pictures of the story's screens (2026-12-24): the Abbot's welcome and his word after a Tooth, the three pages of a
# world, the church panel, the homecoming and the Codex's Story.
#   xvfb-run godot --path . --rendering-driver opengl3 --script res://tests/tale_shot.gd -- <outdir> [world ...]
var out := ""

func _save(n: String) -> void:
	await create_timer(1.9).timeout
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png(out.path_join(n + ".png"))
	print("saved ", n)

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_tale_shot"
	var args := OS.get_cmdline_user_args()
	out = args[0]
	var worlds: Array = Array(args.slice(1)) if args.size() > 1 else ["drowned", "garden", "sky"]
	root.size = Vector2i(1600, 1000)
	UiStyle.load_fonts()
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.meta_load()
	Abbey.ensure()
	Tutor.quiet = true
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	Run.meta["welcomed"] = true
	m.open_church()
	await _save("1_abbot_1")
	var leaf = m.run_ui.screen.get_node("AbbotSays")
	leaf.get_child(1).pressed.emit()
	await _save("1_abbot_2")
	for i in 3:
		leaf.get_child(1).pressed.emit()
	await _save("1_abbot_5")
	Tale.tell("intro")
	Run.meta["crypt_offered"] = true
	var order: Array = Data.STORY.order
	for wk in worlds:
		var i: int = order.find(wk)
		Run.meta["doors"] = order.slice(0, i + 1)
		Run.meta["cleared"] = order.slice(0, i)
		for w in order.slice(0, i):
			for k in ["arrive:", "found:", "won:", "abbot:"]:
				Tale.tell(k + w)
		Run.meta_save()
		var ui = m.run_ui
		ui.hub_world = wk
		m.open_church()
		await _save("2_%s_door" % wk)
		ui.hub_obj = "hunt"
		ui.hub_commission = Data.COMMISSIONS[wk][0].ruler
		ui._begin_run()
		await _save("3_%s_arrive" % wk)
		TaleView.found(ui, ui.show_map)
		await _save("4_%s_found" % wk)
		Tale.turned("arrive")
		Tale.turned("found")
		Run.r.outcome = "victory"
		Run.r.pending = []
		TaleView.won(ui, ui.show_map)
		await _save("5_%s_won" % wk)
		Tale.turned("won")
		ui.show_end()
		await _save("6_%s_end" % wk)
		Run.r = {}
		m.open_church()
		await _save("7_%s_abbot" % wk)
		Tale.tell("abbot:" + wk)
		ui.visible = false
		var p := ShopPanel.new()
		p.shop = "scriptorium"
		p.tab = "story"
		root.add_child(p)
		await _save("8_%s_codex" % wk)
		p.queue_free()
		await process_frame
		ui.visible = true
	quit()
