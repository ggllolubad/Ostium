extends SceneTree
# Map pacing (playtest 2026-12-01) and descent shapes (Cole, 2026-12-02): for every shape, 200 maps: the right length,
# the right end room, never more rooms without a fight in a row than the shape allows, camps only where they help.
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func _init() -> void:
	SaveIO.dir = "user://test_saves"
	Run.meta_load()
	for k in Data.SHAPES.order:
		var sh: Dictionary = Data.SHAPES.shapes[k]
		var bad_quiet := 0
		var bad_camp := 0
		var bad_end := 0
		var bad_len := 0
		var cnt := {}
		for seed in 200:
			seed(seed)
			Run.r = {"seed": seed, "objective": k, "shape": k, "asc": [], "world": "drowned"}
			Run._gen_map()
			var N: int = int(sh.layers)
			var L: Array = Run.r.map.layers
			if L.size() != N:
				bad_len += 1
			var last: Dictionary = Run.r.map.nodes[L[N - 1][0]]
			if (sh.final == "ruler" and last.type != "boss") or (sh.final != "ruler" and not last.get("final", false)):
				bad_end += 1
			# the longest run of rooms without a fight along any path (the start counts as one)
			var qrun := {}
			for id in L[0]:
				qrun[id] = 1
			for li in range(1, N):
				for id in L[li]:
					var n: Dictionary = Run.r.map.nodes[id]
					cnt[n.type] = int(cnt.get(n.type, 0)) + 1
					var before := 0
					for pid in L[li - 1]:
						if Run.r.map.nodes[pid].links.has(id):
							before = max(before, int(qrun.get(pid, 0)))
					var camp_row: bool = bool(sh.camp_row) and li == N - 2
					if Run.QUIET.has(n.type) and not camp_row:
						qrun[id] = before + 1
						if before + 1 > int(sh.quiet_run):
							bad_quiet += 1
					else:
						qrun[id] = 1 if camp_row else 0
					if n.type == "camp" and not camp_row and (li < 3 or li in [Run.mid_layer() - 1, Run.mid_layer() + 1]):
						bad_camp += 1
		ok(bad_len == 0 and bad_end == 0, "%s: %d layers, ends at %s" % [k, int(sh.layers), "the ruler" if sh.final == "ruler" else sh.final_name])
		ok(bad_quiet == 0, "%s: never more than %d room(s) without a fight in a row (%d breaks)" % [k, int(sh.quiet_run), bad_quiet])
		ok(bad_camp == 0, "%s: camps only where they help (%d breaks)" % [k, bad_camp])
		print("     rooms: ", cnt)
	print("FAILS: %d" % fails)
	quit()
