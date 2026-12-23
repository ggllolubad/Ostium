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
	var small := 0
	for company in [["bulwark", "duelist", "hexweaver", "elementalist"]]:   # four heroes leave the plates the least room
		m.party = company
		for i in Data.ENCOUNTERS.size():
			m._start_encounter(i)
			if i % 25 == 0:
				print("encounter %d of %d" % [i, Data.ENCOUNTERS.size()])
			await process_frame
			await process_frame
			for id in m.unit_views:
				var v = m.unit_views[id]
				seen += 1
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
	print("%d plates looked at; smallest type %d" % [seen, 14 - small])
	print("PASS plates" if fails == 0 else "FAILS: %d" % fails)
	quit(1 if fails > 0 else 0)
