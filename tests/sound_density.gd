extends SceneTree
# Sound density: plays real rounds through the main scene with a greedy planner and logs every sound request with
# its game time, so a script can measure how many sounds start together and how many overlap.
# Usage: godot --headless --path . --script res://tests/sound_density.gd -- <out.jsonl> [time_scale] [encounters]

const TS_DEFAULT := 2.0

func wait(n := 3) -> void:
	for i in n:
		await process_frame

func _greedy_plan(s: Dictionary, seed: int) -> Array:
	var plan := []
	var energy: int = s.energy
	for h in s.heroes:
		for i in h.hand.size():
			var cid: String = h.hand[i]
			var c: Dictionary = Combat.card(cid)
			var cost: int = c.cost if c.cost >= 0 else energy
			if cost > energy or c.target == "none" or cost == 0 and c.cost < 0:
				continue
			var a := {"hero": h.id, "card": cid, "source": "hand", "hand_index": i, "target": -1, "x": cost}
			match c.target:
				"enemy":
					if s.enemies.is_empty(): continue
					a.target = s.enemies[(i + seed) % s.enemies.size()].id
				"ally", "adjacent_ally":
					a.target = s.heroes[(i + 1) % s.heroes.size()].id
			var sim := Combat.simulate(s, plan + [a], false)
			if sim.reasons[-1] == "":
				plan.append(a)
				energy -= cost
	return plan

func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	var out_path: String = args[0] if args.size() > 0 else "user://sound_density.jsonl"
	var ts: float = float(args[1]) if args.size() > 1 else TS_DEFAULT
	var n_enc: int = int(args[2]) if args.size() > 2 else Data.ENCOUNTERS.size()
	await wait(2)
	var A = root.get_node_or_null("Audio")
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await wait(5)
	var f := FileAccess.open(out_path, FileAccess.WRITE)
	for ei in min(n_enc, Data.ENCOUNTERS.size()):
		m._start_encounter(ei)
		await wait(3)
		var rounds := 0
		while m.s.outcome == "" and rounds < 4:
			rounds += 1
			m.plan = _greedy_plan(m.s, ei * 7 + rounds)
			A.history.clear()
			Engine.time_scale = ts
			var t0 := Time.get_ticks_usec()
			m._commit()
			while m.resolving:
				await process_frame
			Engine.time_scale = 1.0
			for r in A.history:
				if String(r.id).begins_with("mus.") or String(r.id).begins_with("amb."):
					continue
				var t := (float(r.get("tu", r.t * 1000)) - t0) / 1e6 * ts
				f.store_line(JSON.stringify({"enc": ei, "round": rounds, "id": r.id, "resolved": r.resolved,
					"file": r.file, "t": t}))
		print("encounter %d: %d rounds, %s" % [ei, rounds, m.s.outcome])
	f.close()
	quit(0)
