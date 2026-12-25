extends SceneTree
# The stone table in the church as the player sees it. godot --path . --script res://tests/shrine_shot.gd -- <outdir> stills|film <WxH>   (art/process/render/film.sh)
# SHOTS="church top near:drowned hand:drowned_king way" chooses; else all.
var m
var ui
var out := ""
var n := 0
var film := false

func wait(s: float) -> void:
	await create_timer(s).timeout

func snap(nm: String) -> void:
	if film:
		await wait(0.6)
		return
	await RenderingServer.frame_post_draw
	n += 1
	root.get_texture().get_image().save_png("%s/%02d_%s.png" % [out, n, nm])
	print("saved ", nm)

func point(p: Vector2) -> void:
	var q := root.canvas_transform * p
	root.warp_mouse(q)
	var mv := InputEventMouseMotion.new()
	mv.position = root.get_final_transform() * q
	mv.global_position = mv.position
	Input.parse_input_event(mv)
	for i in 6:
		await process_frame

const HALF := {"drowned": 2, "rime": 3, "baths": 3, "pits": 1, "mire": 3, "barrow": 2, "pyre": 1, "hive": 1}
func state(s: String) -> void:
	SaveIO.remove(Run.meta_path())
	Run.meta_load()
	Run.meta.crypt_offered = true
	Run.meta.ostia = 40
	Run.meta.trophies = {}
	var by := [["Gunnhild", "Isaut", "Bede", "Thibault"], ["Gunnhild", "Isaut", "Bede"], ["Thibault", "Isaut", "Bede"]]
	var day := ["2026-12-14", "2026-12-09", "2026-12-21"]
	if s != "start":
		Run.meta.doors = ["drowned", "rime", "baths", "pits", "mire", "barrow", "foundry", "pyre", "hive", "coast"] if s == "half" else Data.STORY.order.duplicate()
		Run.meta.cleared = ["drowned", "rime", "baths", "mire"] if s == "half" else Data.STORY.order.duplicate()
		for w in Data.STORY.order:
			var rs := Trophies.rulers(w)
			for i in (int(HALF.get(w, 0)) if s == "half" else 3):
				Run.meta.trophies[rs[i]] = {"by": by[i], "on": day[i]}
	Run.meta_save()

func church(s: String, door: String) -> void:
	if ui != null and ui.shrine != null and is_instance_valid(ui.shrine):
		ui.shrine._end()
		await wait(0.1)
	state(s)
	m._ensure_run_ui()
	ui = m.run_ui
	ui.leaf_open = door != ""
	ui.hub_world = door if door != "" else "drowned"
	m.open_church()
	await wait(1.6)
	for b in ui.screen.get_children():      # a development build has one button more
		if b is Button and b.text == "Practice a room":
			b.visible = false
		elif b is Button and b.text in ["Cast lots", "Abandon the descent"]:
			b.size.x = 372.0

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_shrine_shot"
	var a := OS.get_cmdline_user_args()
	out = a[0]
	film = a.size() > 1 and a[1] == "film"
	DirAccess.make_dir_recursive_absolute(out)
	if a.size() > 2:
		var z := a[2].split("x")
		root.size = Vector2i(int(z[0]), int(z[1]))
	UiStyle.load_fonts()
	Tutor.quiet = true
	UiStyle.settings["reduced_motion"] = false
	m = load("res://scenes/main.tscn").instantiate()
	UiStyle.settings["stone_table"] = true
	root.add_child(m)
	await process_frame
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	var want := OS.get_environment("SHOTS").split(" ", false)
	if want.is_empty():
		want = PackedStringArray(["church", "door:drowned", "door:mire", "door:foundry", "top", "near:drowned", "near:mire", "near:foundry", "near:rime", "hand:drowned_king", "way", "start", "full"])
	for w in want:
		var p := w.split(":")
		match p[0]:
			"church":
				await church("half", "")
				await snap("church")
				await point(Vector2(800, 850))
				await snap("church_pointed")
				await point(Vector2(5, 5))
			"door":
				await church("half", p[1])
				await point(Vector2(5, 5))
				await snap("door_" + p[1])
			"start", "full":
				await church(p[0], "drowned")
				await point(Vector2(5, 5))
				await snap(p[0])
				await lean()
				await snap(p[0] + "_top")
				if p.size() > 1:
					for wk in (Data.STORY.order if p[1] == "all" else p[1].split(",")):
						ui.shrine.open_place(wk)
						await arrived(2)
						await snap("%s_near_%s" % [p[0], wk])
						ui.shrine.back()
						await arrived(1)
			"top":
				await church("half", "")
				await lean()
				await snap("top")
				await point(Vector2(985, 580))
				await snap("top_pointed")
			"near":
				await church("half", "")
				await lean()
				ui.shrine.open_place(p[1])
				await arrived(2)
				await snap("near_" + p[1])
			"hand":
				await church("full", "")
				await lean()
				ui.shrine.open_place(Trophies.world_of(p[1]))
				await arrived(2)
				ui.shrine.take(p[1])
				await arrived(3)
				await snap("hand_" + p[1])
				for k in 3:
					ui.shrine.turn(5.0)
				await wait(0.2)
				await snap("hand_%s_turned" % p[1])
			"way":
				await church("half", "drowned")
				ui.open_shrine()
				while ui.shrine.going == 0:
					await process_frame
				var v: ShrineView = ui.shrine
				v.going = 0
				for u in [0.0, 0.02, 0.06, 0.15, 0.25, 0.35, 0.5, 0.65, 0.8, 0.9, 0.96, 1.0]:
					v._at(u)
					await process_frame
					await snap("way_%03d" % int(u * 100))
				v._arrive()
				await wait(0.3)
				v.open_place("drowned")
				for z in [0.25, 0.5, 0.75]:      # and the glide from the whole to one place, held still
					if v._tw != null and v._tw.is_valid():
						v._tw.pause()
						v._tw.custom_step(v.NEAR_S * 0.25)
						await process_frame
						await snap("glide_%02d" % int(z * 100))
				if v._tw != null and v._tw.is_valid():
					v._tw.custom_step(1.0)
	quit()

func lean() -> void:
	ui.open_shrine()
	await arrived(1)

func arrived(lv: int) -> void:      # however slowly this machine draws
	while ui.shrine == null or ui.shrine.going != 0 or ui.shrine.level != lv or ui.shrine.u < 1.0 or (ui.shrine._tw != null and ui.shrine._tw.is_valid() and ui.shrine._tw.is_running()):
		await process_frame
	await wait(0.6)
