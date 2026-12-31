extends "res://tests/table_look.gd"
# Tables with their writing on them, few pictures and quickly: SHOP=chapter ACTS="shut:vows;shut:callings;~Cunning folk" ... --script res://tests/laid_shot.gd -- <outdir> <WxH>
# One picture of the table (0.png) and one after each act; an act is a piece's key or "~" and part of a button's note. MARK=1 prints where a press on each row lands.
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	out = a[0]
	DirAccess.make_dir_recursive_absolute(out)
	SaveIO.dir = "user://test_saves_laid_%d" % OS.get_process_id()
	var sz := a[2 if a[1] == "stills" else 1].split("x")     # film.sh calls it with <outdir> stills <WxH>
	root.size = Vector2i(int(sz[0]), int(sz[1]))
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.meta_load()
	_seed()
	if not Run.meta.has("stats"):
		Run.meta.stats = {}
	var n := 0
	for id in StarterDecks.all():          # some decks earned, some half earned, two in the charter
		var t := StarterDecks.task(id)
		n += 1
		if String(t.get("key", "")) != "":
			Run.meta.stats[t.key] = ceili(int(t.need) * [0.3, 0.8, 1.0][n % 3])
	n = 0
	for id in Unlocks.tasks():
		var t: Dictionary = Unlocks.tasks()[id]
		n += 1
		if String(t.get("key", "")) != "" and not Run.meta.stats.has(t.key):
			Run.meta.stats[t.key] = ceili(int(t.need) * [0.25, 0.6, 0.9][n % 3])
	Run.meta.cards_unlocked = Unlocks.ledger("").slice(0, 3)
	Run.meta.decks_owned = [StarterDecks.all().keys()[0], StarterDecks.all().keys()[4]]
	Abbey.save()
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	var quick: bool = a[1] != "stills"        # not under Vulkan
	RenderingServer.render_loop_enabled = not quick      # a picture is drawn only when one is taken; waits are in frames: run with --fixed-fps 60
	await fr(6)
	Tutor.quiet = true
	hub = m.hub
	if hub.title_ui != null:
		hub.title_ui.queue_free()
		hub.title_ui = null
	hub.enter()
	await fr(10)
	hub.show_room(shop)
	await fr(10)
	UiStyle.settings["ui_effects"] = "subtle"
	hub.open_panel(shop)
	var p = hub.panel
	if p is TableView and p.going != 0:
		p._arrive()
	await fr(70)
	await take("0")
	var i := 1
	for act in OS.get_environment("ACTS").split(";", false):
		_press(act)
		await fr(70)
		await take(str(i))
		i += 1
	quit()

func _press(what: String) -> void:
	var p = hub.panel
	for q in p.pieces:
		if q.key == what and q.hit != null:
			q.hit.pressed.emit()
			return
	for b in p.find_children("*", "BaseButton", true, false):
		if String((b as Control).tooltip_text).contains(what.trim_prefix("~")) and (b as Control).is_visible_in_tree():
			(b as BaseButton).pressed.emit()
			return
	print("NOT FOUND ", what)

func take(name: String) -> void:
	RenderingServer.render_loop_enabled = true
	await fr(5)
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png("%s/%s.png" % [out, name])
	RenderingServer.render_loop_enabled = OS.get_cmdline_user_args()[1] == "stills"
	print(name)
