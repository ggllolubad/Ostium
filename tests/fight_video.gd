extends SceneTree
## Plays real fights for a recording of the motions in context (Godot's movie maker):
## godot --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie out.avi --script res://tests/fight_video.gd -- <party csv> <encounter idx> <rounds>
## Each round every hero plays the cards it can (first legal target), then the Ordo plays out.

func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var party: Array = Array(String(a[0] if a.size() > 0 else "bulwark,duelist,alchemist").split(","))
	var idx := int(a[1]) if a.size() > 1 else 0
	var rounds := int(a[2]) if a.size() > 2 else 2
	SaveIO.dir = "user://test_saves"
	root.size = Vector2i(1600, 1000)
	Tutor.quiet = true
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.set_enabled(false)
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.visible = false
	m.gauntlet = true
	m.carry = {}
	m.party = party
	m._start_encounter(idx)
	for k in 45:
		await process_frame
	for r in rounds:
		if m.overlay != null or String(m.s.get("outcome", "")) != "":
			break
		for h in m.s.heroes.duplicate():
			m.set_active(h.id)
			for i in range(h.hand.size() - 1, -1, -1):
				if m.energy_left() <= 0:
					break
				var before: int = m.plan.size()
				m.on_card_clicked(h.id, i)
				if not m.targeting.is_empty():
					m.on_unit_clicked(m.valid_targets[(i + r) % m.valid_targets.size()])
				if m.plan.size() > before and m.preview.reasons.size() > 0 and m.preview.reasons[m.preview.ordered.find(m.plan[-1])] != "":
					m.remove_slot(m.plan.size() - 1)
		for k in 20:
			await process_frame
		m._commit()
		var guard := 0
		while m.resolving and guard < 6000:
			await process_frame
			guard += 1
		for k in 40:
			await process_frame
	quit()
