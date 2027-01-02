extends SceneTree
## Figures close up, one to a cell, each playing its own list: "idle*6" is six seconds of waiting (its small acts too), any other name is a clip, played at a foe who is far
## enough off to be walked to. For looking at hands, feet, faces and hair, where a film of a fight is too small.
## OUT=<folder> xvfb-run godot --path . --rendering-driver opengl3 --fixed-fps 30 --script res://tests/close_film.gd -- <cols> <how far, px> <rig=clip,clip,...> [rig=...]
static var C := Vector2(float(OS.get_environment("CELL")) if OS.get_environment("CELL") != "" else 640.0, 640)      # CELL=900: room to see a blow land
var rows := []
var view := SubViewport.new()
var shot := 0
func _initialize() -> void:
	RenderingServer.set_default_clear_color(Color(0.3, 0.3, 0.3))
	var a := OS.get_cmdline_user_args()
	var cols := int(a[0])
	var far := float(a[1])
	var what := a.slice(2)
	view.size = Vector2i(C.x * cols, C.y * ceili(what.size() / float(cols)))
	view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(view)
	for i in what.size():
		var key := String(what[i]).get_slice("=", 0)
		var box := Control.new()
		box.position = Vector2(C.x * (i % cols), C.y * (i / cols))
		box.size = C
		box.clip_contents = true
		view.add_child(box)
		var bg := ColorRect.new()
		bg.color = Color(0.42, 0.42, 0.40)
		bg.size = C
		box.add_child(bg)
		var gy := C.y - 40.0
		for k in 33:
			var m := ColorRect.new()
			m.position = Vector2(k * 40.0, gy)
			m.size = Vector2(2, 14 if k % 4 == 0 else 7)
			m.color = Color(0.1, 0.1, 0.1)
			box.add_child(m)
		var j: Dictionary = Data._load_json(BoneRig.path_for(key))
		var f := Motion.faces(key)
		var sc := 540.0 / maxf(float(j.ground), 560.0)
		var rig := BoneRig.new()
		rig.setup(key, Vector2(j.canvas[0], j.canvas[1]) * sc)
		var x := C.x * (0.5 if far <= 0.0 else (0.30 if f > 0.0 else 0.70))
		rig.base_offset = Vector2(x - j.canvas[0] * sc * 0.5, gy - float(j.ground) * sc)
		rig.offset = rig.base_offset
		rig.material = null
		rig.size = C
		box.add_child(rig)
		var mp := MotionPlayer.new()
		mp.setup(Motion.set_name_for(key, "hero" if Data.HEROES.has(key.get_slice("__", 0)) else "foe"), f, 0.0, rig)
		if not mp._runs:      # one that stays where it is stands in the middle
			rig.base_offset.x += C.x * 0.55 - x
			rig.offset = rig.base_offset
		rows.append({"key": key, "mp": mp, "rig": rig, "list": Array(String(what[i]).get_slice("=", 1).split(",")), "wait": 0.0, "way": [], "far": far, "done": false})

var n := 0
func _process(_d: float) -> bool:
	n += 1
	var busy := false
	var ready := true      # TIMES=1 (a calling and its paths): nobody begins the next before all have done with the last, so that one list of times serves them all
	if OS.get_environment("TIMES") != "":
		for r in rows:
			ready = ready and (r.done or (r.way.is_empty() and r.mp.act.is_empty() and r.wait <= 1.0 / 30.0 and r.mp.hit.is_empty() and r.mp._shift.is_empty() and (r.mp.life == null or r.mp.life.act.is_empty() or r.list.is_empty() or not String(r.list[0]).begins_with("act_"))))      # (one who was still busy with an act of his own was passed over and ran a clip behind the others to the end: two Vessels graded by the wrong names, 2027-01-01)
	for r in rows:
		var mp: MotionPlayer = r.mp
		r.wait -= 1.0 / 30.0
		if not r.way.is_empty():
			r.way[1] = float(r.way[1]) + 0.62 * mp._leg / 30.0 / float(r.way[0])
			mp.going = {}
			if r.way[1] < 1.0:
				mp.walk_way(r.way[0], r.way[1])
				r.rig.base_offset.x += 0.62 * mp._leg / 30.0 * r.rig.ds * mp.facing
			else:
				r.way = []
		var own: bool = mp.life != null and not mp.life.act.is_empty() and not r.list.is_empty() and String(r.list[0]).begins_with("act_")      # one he has begun by himself is seen out first: cut off it jumped, and three graders hunted that jump (2027-01-01)
		if ready and not own and r.way.is_empty() and mp.act.is_empty() and r.wait <= 0.0 and mp.hit.is_empty() and mp._shift.is_empty():
			if r.list.is_empty():
				r.done = true
			else:
				var c := String(r.list.pop_front())
				if r == rows[0] and OS.get_environment("TIMES") != "":      # TIMES=1: says at which picture the first figure begins each
					print("clip ", c, " ", shot)
				if OS.get_environment("EACH") != "":      # EACH=1: of every figure, for a film in which each has a list of his own (the Abbey's people)
					print("begins ", r.key, " ", c, " ", shot)
				if mp.life != null:
					mp.life.stance = ""
				if c.begins_with("idle"):
					r.wait = float(c.get_slice("*", 1))
				elif c.begins_with("act_") and mp.has_clip(c):
					mp.life.act = {"clip": mp.set_d[c], "name": c, "t": 0.0, "w": 1.0}
					r.wait = float(mp.set_d[c].dur) / mp.rate()
				elif c in ["hit", "hit_light", "hit_heavy"]:
					mp.play_hit(c == "hit_heavy")
				elif c.begins_with("stance"):      # "stance:guest*3"
					var st := c.get_slice(":", 1).get_slice("*", 0)      # "stance:~strike*3": how it stands when it is about to strike
					st = mp.ready_for(st.substr(1)) if st.begins_with("~") else st
					if mp.life != null:
						mp.life.stance = st
					elif mp.has_clip(st):      # (a foe has its stance from the fight; here it stands in it instead of waiting)
						mp.set_d = mp.set_d.duplicate()
						mp.set_d["idle"] = mp.set_d[st]
					r.wait = float(c.get_slice("*", 1))
				elif c.begins_with("walk*"):      # "walk*500": so far (rig px), at a stroll; the Abbey's people
					r.way = [float(c.get_slice("*", 1)), 0.0]
				elif c.begins_with("shift*"):
					mp.shift(float(c.get_slice("*", 1)))
				elif mp.has_clip(c):
					mp.play(c)
					mp.reach_px = r.far if mp.goes() else 0.0
		if r.list.is_empty() and not mp.act.is_empty() and mp.act.clip.get("hold", false):      # a fall stays down: a second of it and that is the end of his list
			r.still = float(r.get("still", 0.0)) + 1.0 / 30.0
			r.done = r.done or r.still > float(mp.act.clip.dur) / mp.rate() + 1.0
		mp.apply(r.rig, 1.0 / 30.0)
		r.rig.queue_redraw()
		busy = busy or not r.done
	if n > 4:
		view.get_texture().get_image().save_jpg("%s/%04d.jpg" % [OS.get_environment("OUT"), shot], 0.93)
		shot += 1
	return not busy or n > 6000
