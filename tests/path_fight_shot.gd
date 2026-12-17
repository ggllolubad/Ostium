extends SceneTree
## A real fight's first frames with chosen heroes on chosen paths, lit by the room's own lights, saved as a screenshot:
## checks that path looks take the scene's light in place (Cole, 2026-12-16).
## xvfb-run godot --path . --rendering-driver opengl3 --script res://tests/path_fight_shot.gd -- <out.png> <hero:path,hero:path,...> [encounter idx]
## (and --rendering-driver vulkan for Forward+)

func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var out: String = a[0] if a.size() > 0 else "/tmp/path_fight.png"
	var picks: Array = Array(String(a[1] if a.size() > 1 else "duelist:bloodletter,bulwark:thornguard,elementalist:prismatic").split(","))
	var idx := int(a[2]) if a.size() > 2 else 0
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
	var party: Array = []
	var subs := {}
	for p in picks:
		var bits := String(p).split(":")
		party.append(bits[0])
		if bits.size() > 1:
			subs[bits[0]] = bits[1]
	m.party = party
	var e: Dictionary = Data.ENCOUNTERS[idx]
	m.encounter_idx = idx
	m.run_mode = false
	m.s = Combat.new_state(party, e.enemies, 1000 + idx * 17)
	for h in m.s.heroes:
		h["sub"] = subs.get(h.key, "")
	m._begin_fight(e)
	for k in 60:
		await process_frame
	root.get_texture().get_image().save_png(out)
	print("saved ", out)
	quit()
