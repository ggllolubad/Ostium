extends SceneTree
## How figures wait, many on one picture, from the engine itself (2026-12-31): a row for each, first four places of its idle, then the middle of each of its small acts.
## A minute for a hundred figures; look here before filming anyone.
## READY=1 shows, in place of the small acts, how it stands before a strike, a heavy blow and a guard (MotionPlayer.ready_for).
## xvfb-run godot --path . --rendering-driver opengl3 --script res://tests/waits_sheet.gd -- <out prefix> <rows a picture> <key ...>
const C := Vector2(300, 300)
const N := 7
func _initialize() -> void:
	RenderingServer.set_default_clear_color(Color(0.42, 0.42, 0.40))
	var a := OS.get_cmdline_user_args()
	var rows := int(a[1])
	var keys := a.slice(2)
	var page := 0
	for s in range(0, keys.size(), rows * 2):
		var some := keys.slice(s, s + rows * 2)
		var view := SubViewport.new()
		view.size = Vector2i(C.x * N * 2, C.y * rows)
		view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		root.add_child(view)
		for i in some.size():
			for q in N:
				var box := Control.new()
				box.position = Vector2(C.x * (q + (i % 2) * N), C.y * (i / 2))
				box.size = C
				box.clip_contents = true
				view.add_child(box)
				one(box, String(some[i]), q)
		for k in 3:
			await process_frame
		view.get_texture().get_image().save_png("%s%d.png" % [a[0], page])
		page += 1
		view.queue_free()
	quit()

func one(box: Control, key: String, q: int) -> void:
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	var ink: Array = j.get("ink", [0, 0, j.canvas[0], j.canvas[1]])
	var sc := minf((C.x - 30.0) / (float(ink[2]) - float(ink[0])), (C.y - 50.0) / (float(j.ground) - float(ink[1])))
	var rig := BoneRig.new()
	rig.setup(key, Vector2(j.canvas[0], j.canvas[1]) * sc)
	rig.base_offset = Vector2(C.x * 0.5 - (float(ink[0]) + float(ink[2])) * 0.5 * sc, C.y - 12.0 - float(j.ground) * sc)
	rig.offset = rig.base_offset
	rig.material = null
	rig.size = C
	box.add_child(rig)
	var mp := MotionPlayer.new()
	mp.setup(Motion.set_name_for(key, "hero" if Data.HEROES.has(key.get_slice("__", 0)) else "foe"), Motion.faces(key), 0.0, rig)
	var idle: Dictionary = mp.set_d.get("idle", {})
	var dur := float(idle.get("dur", 6.0))
	var acts: Array = mp.set_d.keys().filter(func(k): return String(k).begins_with("act_"))
	var what := "idle"
	mp.apply(rig, 0.0)
	if mp.life != null:
		mp.life.wait = 1e9
	var secs: float = dur * float([0.12, 0.42, 0.62, 0.86][mini(q, 3)]) / mp.rate()
	if q > 3 and OS.get_environment("READY") != "":
		what = ["strike", "heavy", "guard"][q - 4]
		if not mp.has_clip(what) or mp.life == null:
			return
		mp.life.stance = "attack"
		mp.life.coming = what
		secs = 1.6
	elif q > 3:
		if q - 4 >= acts.size():
			return
		what = acts[q - 4]
		secs = 0.4 * float(mp.set_d[what].dur) / mp.rate()
		for i in 20:
			mp.apply(rig, 1.0 / 30.0)
		mp.life.act = {"clip": mp.set_d[what], "name": what, "t": 0.0, "w": 1.0}
	for i in int(secs * 30.0):
		mp.apply(rig, 1.0 / 30.0)
	rig.queue_redraw()
	var l := Label.new()
	l.text = (key + "  " if q == 0 else "") + what
	l.position = Vector2(4, 0)
	box.add_child(l)
