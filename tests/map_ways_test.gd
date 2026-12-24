extends SceneTree
# What a road on a map says must be true (the maps' review, 2026-12-23): it touches no room it does not lead to, stops short of the ruler's
# name, still starts and ends at its own two rooms, and is drawn the same every time. For every shape, 60 maps.
const NEAR := 38.0     # stage units from a room's middle: the edge of its blot (smaller where the columns are close)
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func _init() -> void:
	SaveIO.dir = "user://test_saves"
	Run.meta_load()
	UiStyle.load_fonts()
	var ui = load("res://scripts/run_ui.gd").new()
	for k in Data.SHAPES.order:
		var through := 0
		var named := 0
		var ends := 0
		var unlike := 0
		var sharp := 0
		var met := 0
		var seats := 0
		var count := 0
		var worst := 999.0
		for seed in 60:
			seed(seed)
			Run.r = {"seed": seed, "objective": k, "shape": k, "asc": [], "world": "drowned"}
			if k == "hunt":
				Run.r.commission = Data.COMMISSIONS.drowned[seed % Data.COMMISSIONS.drowned.size()].ruler
			Run._gen_map()
			var nodes: Dictionary = Run.r.map.nodes
			for id in nodes:
				nodes[id].revealed = true
			var ways := WorldMap.ways(ui, nodes)
			var twin := WorldMap.ways(ui, nodes)
			var last: String = Run.r.map.layers[int(Run.layers()) - 1][0]
			var into := []
			for id in nodes:
				if (nodes[id].links as Array).has(last):
					into.append(ways[String(id) + last])
			for i in into.size():
				for j in i:
					seats += 1
					var close := 0
					for q in into[i]:
						for u in into[j].size() - 1:
							close += int(Geometry2D.get_closest_point_to_segment(q, into[j][u], into[j][u + 1]).distance_to(q) < 14.0)
					met += int(close > 2)      # one may join the other, but not run along it
			for id in nodes:
				for l in nodes[id].links:
					count += 1
					var a := WorldMap.place(nodes[id])
					var b := WorldMap.place(nodes[l])
					var p: PackedVector2Array = ways[String(id) + String(l)]
					if p != twin[String(id) + String(l)]:
						unlike += 1
					if p.size() < 2 or p[0].distance_to(a) > 62.0 or (p[p.size() - 1].distance_to(b) > (130.0 if l == last else 62.0)):
						ends += 1
					for i in range(1, p.size() - 1):
						if absf((p[i] - p[i - 1]).angle_to(p[i + 1] - p[i])) > 0.9 and p[i].distance_to(p[i - 1]) > 6.0 and p[i + 1].distance_to(p[i]) > 6.0:
							sharp += 1
							break
					var hit := false
					for i in p.size() - 1:
						for o in nodes:
							if o != id and o != l:
								var d := Geometry2D.get_closest_point_to_segment(WorldMap.place(nodes[o]), p[i], p[i + 1]).distance_to(WorldMap.place(nodes[o]))
								worst = minf(worst, d)
								hit = hit or d < NEAR * WorldMap.crowd()
						for e in [id, l]:
							if (nodes[e].type == "boss" or nodes[e].get("final", false)) and WorldMap.name_box(e, nodes).grow(-7.0).has_point(p[i]):
								named += 1
					if hit:
						through += 1
						if through < 4:
							print("     BAD ", k, " ", seed, " ", a, " ", b, " ", nodes[l].type)
		ok(through * 500 <= count and worst > 16.0, "%s: %d of %d roads run through a room they do not join (nearest %.0f)" % [k, through, count, worst])
		ok(named <= 4, "%s: roads stop short of the name (%d points on it)" % [k, named])
		ok(ends == 0 and unlike == 0, "%s: roads end at their rooms (%d do not) and are the same each time (%d not)" % [k, ends, unlike])
		ok(met * 200 <= seats, "%s: roads come to the last room apart, or as one (%d of %d pairs run into each other)" % [k, met, seats])
		ok(sharp == 0, "%s: no road turns a corner (%d do)" % [k, sharp])
	ui.free()
	print("FAILS ", fails)
	quit(1 if fails else 0)
