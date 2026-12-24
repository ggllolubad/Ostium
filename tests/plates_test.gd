extends SceneTree
# Every encounter of the game, set up with a company of four: each fighter's vial, its Armor and its row of
# signs stay in the fighter's own room. About 15 minutes: not in the gate.
var fails := 0
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_plates"
	root.size = Vector2i(1600, 1000)
	UiStyle.load_fonts()
	Tutor.quiet = true
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	var seen := 0
	var a := OS.get_cmdline_user_args()
	var every := int(a[0]) if a.size() > 0 else 1   # -- 10 looks at every tenth fight only
	var worst := 0
	var rows := 0
	var least := 99
	var tight := [0, 0, 1.0]   # how many rows of signs have to be drawn smaller to keep them in their fighter's room, and how small
	for company in [["bulwark", "duelist", "hexweaver", "elementalist"]]:   # four heroes leave the plates the least room
		m.party = company
		for i in Data.ENCOUNTERS.size():
			if every > 1 and i % every != 0:
				continue
			m._start_encounter(i)
			if i % 25 == 0:
				print("encounter %d of %d" % [i, Data.ENCOUNTERS.size()])
			await process_frame
			await process_frame
			for u in m.s.heroes + m.s.enemies:   # with everything on: Block as well
				u.block = 88
			m.refresh_all()
			await create_timer(0.25).timeout
			for id in m.unit_views:
				var v = m.unit_views[id]
				seen += 1
				if v.vial != null:
					# the vial, its shield and Armor, and its row of marks stay in the fighter's own room, clear of its neighbours
					var b: Rect2 = v.vial.box()
					var gap: float = v.vial._gap()
					var foot2: float = (v.vial.get_global_transform() * Vector2(0, b.end.y)).y
					worst = maxi(worst, v.vial.marks.size())
					if not v.vial.marks.is_empty():
						rows += 1
						var z: float = v.vial.row_scale()
						tight = [tight[0] + int(z < 0.999), tight[1] + int(z < 0.8), minf(tight[2], z)]
					# the health stands wholly inside the glass, the longest forecast too
					var vr: Rect2 = v.vial.vial_rect()
					for t3 in [v.vial.words()[0], "%d→%d" % [v.max_hp, maxi(1, v.max_hp - 1)]]:
						var fs3: int = v.vial.number_size(t3)
						least = mini(least, fs3)
						if not v.dd and (UnitVial._wide(t3, fs3, UnitVial._figs) > vr.size.x - v.vial._neck(vr) - 6.0 or fs3 * 0.66 > vr.size.y - 8.0):
							fails += 1
							print("FAIL %s, %s: %s does not fit the glass" % [Data.ENCOUNTERS[i].name, v.vial.u.name, t3])
					if b.size.x > gap + 0.5 or foot2 > 752.0 or v.vial.vial_rect().size.x < 56.0:
						fails += 1
						if fails < 25:
							print("FAIL %s, %s: %d of %d wide, foot %d" % [Data.ENCOUNTERS[i].name, v.vial.u.name, b.size.x, gap, foot2])
	SaveIO.remove(Run.meta_path())
	print("%d vials looked at; most marks under one foe %d" % [seen, worst])
	print("smallest health number: %d" % least)
	print("signs: %d of %d rows drawn smaller, %d below four fifths, the smallest at %.2f" % [tight[0], rows, tight[1], tight[2]])
	print("PASS plates" if fails == 0 else "FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
