extends SceneTree
## Three ends of a fight on the floor of their rooms, played as a player would (scripts/spoils_view.gd): a plain fight, an elite in the snow, the Drowned King.
##   tests/spoils_film.gd -- <outdir> film|stills <WxH>      (art/process/render/film.sh runs it on GitHub)
## Prints "cut <case> <from> <to>" in frames, for cutting the film.
var m: Node
var ui: RunUI
var out := ""
var film := true
var tip: Polygon2D

func wait(s: float) -> void:
	await create_timer(s).timeout

func snap(n: String) -> void:
	if film:
		return
	await process_frame
	await process_frame
	root.get_texture().get_image().save_png(out.path_join(n + ".png"))

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_film"
	var a := OS.get_cmdline_user_args()
	out = a[0]
	film = a.size() < 2 or a[1] == "film"
	var wh := (a[2] if a.size() > 2 else "1600x1000").split("x")
	root.size = Vector2i(int(wh[0]), int(wh[1]))
	DirAccess.make_dir_recursive_absolute(out)
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	ui = m.run_ui
	var l := CanvasLayer.new()
	l.layer = 120
	tip = Polygon2D.new()
	tip.polygon = PackedVector2Array([Vector2(0, 0), Vector2(0, 26), Vector2(6, 20), Vector2(11, 30), Vector2(15, 28), Vector2(11, 18), Vector2(19, 18)])
	tip.color = Color("f3e8cb")
	var rim := Line2D.new()
	rim.points = tip.polygon
	rim.closed = true
	rim.width = 1.6
	rim.default_color = Color(0.05, 0.03, 0.03)
	tip.add_child(rim)
	tip.position = Vector2(900, 760)
	tip.visible = film
	l.add_child(tip)
	root.add_child(l)
	for c in [["belfry", "combat", "foe", ["bulwark", "hexweaver", "vessel"], 0], ["barrow_mound", "elite", "elite", ["hexweaver", "duelist", "billman", "vessel"], 0], ["throne", "boss", "boss", ["bulwark", "hexweaver", "vessel"], 4]]:
		await ending(c)
	quit()

func ending(c: Array) -> void:
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	m.hub.visible = false
	ui.visible = true
	ui.hub_world = "barrow" if c[0] == "barrow_mound" else "drowned"
	ui._begin_run()
	for k in 6:
		await process_frame
	Run.r.seed = 4242
	var names := ["Gunnhild", "Isaut", "Bede", "Torvald"]
	while Run.r.heroes.size() < c[3].size():
		Run.r.heroes.append(Run.r.heroes[0].duplicate(true))
	Run.r.heroes.resize(c[3].size())
	for i in c[3].size():
		var h: Dictionary = Run.r.heroes[i]
		h.key = c[3][i]
		h.name = names[i]
		h.deck = Data.HEROES[h.key].get("deck", []).duplicate()
		h.hp = Run.max_hp(h)
	if c[4] > 0:
		var h: Dictionary = Run.r.heroes[0]
		h.level = c[4]
		h.levels_seen = c[4]
		h.subclass = Data.HEROES[h.key].subclasses.keys()[0]
		h.xp = int(Run.C.xp_levels[c[4]]) - 2
	Run.move_to(Run.next_nodes()[0])
	var n: Dictionary = Run.node(Run.r.at)
	n.type = c[1]
	n.tier = c[2]
	for i in Data.ENCOUNTERS.size():
		if String(Data.ENCOUNTERS[i].get("room", "")) == c[0] and String(Data.ENCOUNTERS[i].tier) == c[2]:
			n.room = i
			break
	n.room_name = Data.ENCOUNTERS[n.room].name
	Run.r.gold = 118
	Run.r.pending = []
	var sh: Dictionary = Run.shape()
	sh["gear_chance"] = 1.0
	sh["rune_chance"] = 1.0
	ui._fight(n)
	await wait(4.0)
	var s: Dictionary = m.s
	for e in s.enemies.duplicate():
		if m.unit_views.has(e.id):
			m.unit_views[e.id].play_death()
	var from := Engine.get_frames_drawn()
	await wait(1.6)
	for e in s.enemies.duplicate():
		if m.unit_views.has(e.id):
			m.unit_views[e.id].queue_free()
			m.unit_views.erase(e.id)
	s.enemies = []
	var worn := [[0.82, 20, false], [0.5, 70, true], [0.3, 104, false], [0.9, 5, false]]
	for i in s.heroes.size():
		s.heroes[i].hp = maxi(1, int(s.heroes[i].max_hp * worn[i][0]))
		s.heroes[i].stress = worn[i][1]
		s.heroes[i]["was_dd"] = worn[i][2]
	s.outcome = "victory"
	tip.visible = false          # a real pointer is not in the fight's last picture
	ui.after_fight(s)
	await wait(1.0)
	tip.visible = film
	await wait(2.2)
	await snap(c[0] + "_1")
	var first := true
	while ui.spoils != null and not Run.r.pending.is_empty() and ["card", "talent"].has(String(Run.r.pending[0].kind)):
		var p: Dictionary = Run.r.pending[0]
		if p.kind == "talent":
			await point(Vector2(806, 520), 0.5)
			var bs := ui.screen.get_children().filter(func(x): return x is Button and x.size.x > 300)
			bs[1].mouse_entered.emit()
			await wait(0.8)
			await snap(c[0] + "_talent")
			UiFeel.touch(bs[1])
			bs[1].pressed.emit()
		else:
			var cs := ui.screen.get_children().filter(func(x): return x is UiCard)
			for i in ([0, 2, 1] if first else [1]):
				var cv: UiCard = cs[i]
				await point(cv.position + Vector2(170, 260), 0.35)
				cv.notification(Control.NOTIFICATION_MOUSE_ENTER)
				cv.mouse_entered.emit()
				await wait(0.75)
				if i == 1:
					await snap(c[0] + "_2")
					UiFeel.touch(cv)
					cv.reward_cb.call()
				else:
					cv.notification(Control.NOTIFICATION_MOUSE_EXIT)
					cv.mouse_exited.emit()
					await wait(0.12)
			first = false
		await wait(1.1)
	await wait(0.5)
	await snap(c[0] + "_3")
	if ui.spoils != null:
		var ls := ui.spoils._loot()
		for i in ls.size():
			if ls[i].kind == "gear" and not ui.spoils._fits(ls[i]).is_empty():
				await point(ui.spoils._loot_at(i, ls.size())[0] + Vector2(6, 8), 0.4)
				for b in ui.screen.find_children("*", "Button", true, false):
					if (b as Button).tooltip_text.begins_with(String(Run.C.gear[ls[i].id].name)):
						(b as Button).mouse_entered.emit()
						(b as Button).pressed.emit()
						break
				await wait(0.7)
				await snap(c[0] + "_give")
				for b in ui.screen.find_children("*", "Button", true, false):
					if (b as Button).visible and (b as Button).text == String(ui.spoils._fits(ls[i])[0].name):
						await point((b as Button).position + Vector2(40, 12), 0.3)
						UiFeel.touch(b)
						(b as Button).pressed.emit()
						break
				await wait(1.0)
				break
	if ui.spoils != null:
		await point(Vector2(1400, 950), 0.4)
		for b in ui.screen.find_children("*", "Button", true, false):
			if (b as Button).text == "Press on":
				UiFeel.touch(b)
				(b as Button).pressed.emit()
				break
		await wait(1.6)
	print("cut %s %d %d" % [c[0], from, Engine.get_frames_drawn()])

func point(to: Vector2, d: float) -> void:
	var tw := create_tween()
	tw.tween_property(tip, "position", to, d).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	await tw.finished
