extends SceneTree
## A solid figure moved through a room's light, one picture a place (Cole, 2026-12-30: a shaft of sun must light whoever stands in it, and only them):
## godot --path . --script res://tests/solid_shot.gd -- <outdir> <room> <unit number, heroes first> <x on the stage> [x ...]      PARTY=a,b,c
func _initialize() -> void:
	SaveIO.dir = "user://test_saves"
	var a := OS.get_cmdline_user_args()
	var wh := (OS.get_environment("SHOT_SIZE") if OS.get_environment("SHOT_SIZE") != "" else "1600x900").split("x")
	root.size = Vector2i(int(wh[0]), int(wh[1]))
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.quiet = true
	m.party = Array((OS.get_environment("PARTY") if OS.get_environment("PARTY") != "" else "bulwark,hexweaver,vessel").split(","))
	var enc := 3
	for i in Data.ENCOUNTERS.size():
		if Data.ENCOUNTERS[i].get("room", "") == a[1]:
			enc = i
	Data.ENCOUNTERS[enc]["room"] = a[1]
	m._start_encounter(enc)
	m.hub.visible = false
	for k in 40:
		await process_frame
	var v = m.unit_views.values()[int(a[2])]
	var body = v.bone
	if OS.get_environment("ALONE") != "":
		for o in m.unit_views.values():
			o.visible = o == v
	for x in a.slice(3):
		for n in 3:   # his hips come to stand at x
			var hip: Vector2 = Vector2(body.rig.bones.pelvis.pivot[0], body.rig.bones.pelvis.pivot[1]) * body.ds + body.base_offset
			v.position.x += float(x) - (body.get_global_transform() * hip).x
		for k in 4:
			await process_frame
		root.get_texture().get_image().save_png(a[0].path_join("%s_%s.png" % [a[1], x]))
		print("saved ", a[1], " ", x)
	quit()
