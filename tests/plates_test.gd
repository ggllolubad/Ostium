extends SceneTree
# Every encounter of the game, set up with a company of four: each fighter's line of Armor, resistances and
# weaknesses stays inside its plate. About 15 minutes: not in the gate. (The Barrow Thane, 2026-12-23: the line wrapped
# and hung below.)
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
	var small := 0
	var worst := 0
	var rows := 0
	var least := 99
	var tight := {}   # the sets of signs, and how many rows each has to draw smaller to keep them in their fighter's room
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
						var mine := UnitVial.signs
						for k2 in UnitVial.SETS:
							UnitVial.signs = k2
							var z: float = v.vial.row_scale()
							var t2: Array = tight.get(k2, [0, 0, 1.0])
							tight[k2] = [t2[0] + int(z < 0.999), t2[1] + int(z < 0.8), minf(t2[2], z)]
						UnitVial.signs = mine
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
					continue
				var k: float = v.info.scale.x
				var w: float = v.size.x * 0.78
				if v.room > 0.0:
					w = minf(w, v.room - 48.0)
				var need: float = v.status_r.get_content_width() * k
				var foot: float = v.info.position.y + (v.status_r.position.y + v.status_r.get_content_height()) * k
				var plate_foot: float = v.feet_y() + UiUnit.PLATE_DROP + 80.0
				small = maxi(small, 14 - v.status_r.get_theme_font_size("normal_font_size"))
				if need > w + 36.0 - 6.0 or foot > plate_foot - 1.0:
					fails += 1
					if fails < 25:
						print("FAIL %s, %s: line %d of %d wide, foot %d of %d" % [Data.ENCOUNTERS[i].name, v.name_l.text, need, w + 36.0, foot, plate_foot])
	SaveIO.remove(Run.meta_path())
	print("%d plates looked at; smallest type %d, most marks under one foe %d" % [seen, 14 - small, worst])
	print("smallest health number: %d" % least)
	for k3 in tight:
		print("signs %s: %d of %d rows drawn smaller, %d below four fifths, the smallest at %.2f" % [k3, tight[k3][0], rows, tight[k3][1], tight[k3][2]])
	print("PASS plates" if fails == 0 else "FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
