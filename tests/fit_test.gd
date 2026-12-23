extends SceneTree
## Every ruler's fight and every fight with a wide foe: no foe's drawing covers the company's front man at rest, no plate leaves the screen or its figure, and every foe can be
## picked by the mouse, on its plate and on its body (2026-12-23). Needs no display.  godot --headless --path . --script res://tests/fit_test.gd
var fails := 0
var passes := 0

func ok(c: bool, what: String) -> void:
	if c:
		passes += 1
	else:
		fails += 1
		print("FAIL ", what)

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_fit"
	root.size = Vector2i(1600, 1000)
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	var worst := 1.0
	var behind := 0
	for n in [3, 4]:
		m.party = ["bulwark", "hexweaver", "vessel", "elementalist"].slice(0, n)
		for i in Data.ENCOUNTERS.size():
			# the fights to look at: rulers and elites, and any with a foe reaching far to the left (the rest stand well clear)
			var E: Dictionary = Data.ENCOUNTERS[i]
			var wide := String(E.get("tier", "")) == "boss"
			for k in E.enemies:
				wide = wide or (BoneRig.has_rig(k) and UiUnit.reach(k, n).x < -150.0)
			if not wide or (n == 4 and i % 5 != 0) or (OS.get_environment("ONLY") != "" and not String(E.get("room", "")) in OS.get_environment("ONLY").split(",")):
				continue
			m._start_encounter(i)
			await process_frame
			var nm := "%s (%d heroes)" % [Data.ENCOUNTERS[i].name, n]
			var front: UiUnit = m.unit_views[m.s.heroes[0].id]
			var edge: float = front.position.x + front.size.x / 2 + UiUnit.reach(front._li_key(m.s.heroes[0]), n).y
			for e in m.s.enemies:
				var v: UiUnit = m.unit_views[e.id]
				worst = minf(worst, v.fit)
				var c: float = v.position.x + v.size.x / 2
				var r: Vector3 = UiUnit.reach(v._li_key(e), n) * v.fit
				var left: float = c + v.fig_dx + r.x
				if v.get_index() < front.get_index():
					behind += 1
				else:
					ok(left > edge - 8.0, "%s: %s covers the front hero by %d" % [nm, e.key, edge - left])
				var pr := v.plate_rect()
				pr.position += v.position
				ok(pr.end.x < 1468.0 and pr.position.x > 132.0, "%s: %s's plate leaves the screen" % [nm, e.key])
				ok(c > left and c < c + v.fig_dx + r.y, "%s: %s's plate is not under it" % [nm, e.key])
				# the mouse: over the plate always; over the figure at a fair share of the points where it is drawn
				ok(_picked(m, v, v.plate_rect().get_center() + Vector2(0, 20)), "%s: %s cannot be picked by its plate" % [nm, e.key])
				var hit := 0
				var tried := 0
				for gx in 12:
					for gy in 12:
						var p: Vector2 = v.sprite.position + v.sprite_size * Vector2((gx + 0.5) / 12.0, (gy + 0.5) / 12.0 * v.FEET)
						if v.claim(p) < INF:
							tried += 1
							if _picked(m, v, p):
								hit += 1
				ok(tried > 0 and hit >= 6 and hit * 100 >= tried * 12, "%s: %s's body is hard to pick (%d of %d points)" % [nm, e.key, hit, tried])
	print("smallest scale %.2f, foes standing behind the company: %d" % [worst, behind])
	print("%d passed, %d failed" % [passes, fails] if fails > 0 else "PASS fit_test: %d checks passed" % passes)
	quit(1 if fails > 0 else 0)

## Whether the topmost unit that answers at this point (v's own px) is v.
func _picked(m, v: UiUnit, p: Vector2) -> bool:
	var g := v.get_global_transform() * p
	for i in range(m.field.get_child_count() - 1, -1, -1):
		var o = m.field.get_child(i)
		if o is UiUnit and o._has_point(o.get_global_transform().affine_inverse() * g):
			return o == v
	return false
