extends SceneTree
# Walking back on the chart (Cole, 2026-12-08): a road that joins the company's room to an unentered room behind it can
# be taken back; a room once entered is never offered again, forward or back.
func _init() -> void:
	SaveIO.dir = "user://test_saves"
	var backs := 0
	for sd in 40:
		SaveIO.remove(Run.meta_path())
		Run.meta_load()
		var err := Abbey.start_descent("boss", "drowned", 900 + sd)
		assert(err == "", err)
		var steps := 0
		while steps < 30:
			steps += 1
			var nx := Run.next_nodes()
			if nx.is_empty():
				break
			for id in nx:
				assert(not bool(Run.node(id).visited), "a visited room is offered: " + String(id))
				var d: int = int(Run.node(id).layer) - Run.current_layer()
				assert(d == 1 or d == -1, "only the next or the previous column")
				if d == -1:
					assert(Run.node(id).links.has(Run.r.at), "a back room needs a road to here")
			var back := Run.back_nodes()
			var pick: String = back[0] if not back.is_empty() and steps % 2 == 0 else nx[0]
			if back.has(pick):
				backs += 1
			Run.node(pick).type = "event"   # no fights: the walk is the test
			Run.move_to(pick)
		Run.end_run()
	assert(backs > 0, "no descent offered a road back")
	print("PASS  map_back: rooms behind reachable along a road, never revisited (%d walks back)" % backs)
	quit()
