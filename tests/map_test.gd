extends SceneTree
# Map pacing (playtest 2026-12-01): no two rooms without a fight in a row, and camps only where they help.
func _init() -> void:
	SaveIO.dir = "user://test_saves"
	Run.meta_load()
	var bad := 0
	var cnt := {}
	for seed in 300:
		seed(seed)
		Run.r = {"seed": seed, "objective": "boss", "asc": [], "world": "drowned"}
		Run._gen_map()
		var N: Dictionary = Run.r.map.nodes
		for id in N:
			var n: Dictionary = N[id]
			cnt[n.type] = int(cnt.get(n.type, 0)) + 1
			for l in n.links:
				var c: Dictionary = N[l]
				if Run.QUIET.has(n.type) and Run.QUIET.has(c.type) and c.layer != Run.LAYERS - 2:
					bad += 1
			if n.type == "camp" and (n.layer < 3 or n.layer in [5, 7, 10]):
				bad += 1
	print("violations ", bad, " counts ", cnt)
	print("FAILS: %d" % (1 if bad > 0 else 0))
	quit()
