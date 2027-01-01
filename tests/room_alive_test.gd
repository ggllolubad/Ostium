extends SceneTree
## What moves in the painted rooms (scripts/room_alive.gd): every room with a <room>_move.json is set up and run for some seconds. godot --headless --path . --script res://tests/room_alive_test.gd
## The sea's distances must be kept exactly as they are (a lossy or shrunken copy puts steps in every wave's edge); what hangs must lie on its sheet, hang under its peg and never swing past its limit.
var fails := 0
func ok(c: bool, what: String) -> void:
	if not c:
		fails += 1
		print("FAIL ", what)

func _initialize() -> void:
	var rooms := []
	for f in DirAccess.get_files_at("res://data/rooms"):
		if f.ends_with("_move.json"):
			rooms.append(f.trim_suffix("_move.json"))
	var alive := RoomAlive.new()
	alive.size = Vector2(1480, 470)
	root.add_child(alive)
	var far := TextureRect.new()
	far.size = alive.size
	root.add_child(far)
	await process_frame
	var seas := 0
	var skies := 0
	var hangs := 0
	for r in rooms:
		var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/rooms/%s_move.json" % r))
		far.texture = load("res://assets/art/rooms/%s_far.webp" % r)
		RoomLight.load_room(r, far)
		far.material = RoomLight.material(load("res://shaders/room_fx.gdshader"))
		alive.set_room(r, [[far, 0.0, 480.0]])
		ok(alive.visible, "%s: does not come to life" % r)
		if d.has("sea"):
			seas += 1
			ok(alive._sea != null, "%s: no sea" % r)
			var c := ConfigFile.new()
			ok(c.load("res://assets/art/rooms/%s_seaz.webp.import" % r) == OK and int(c.get_value("params", "compress/mode", 1)) == 0 and not bool(c.get_value("params", "mipmaps/generate", true)), "%s_seaz.webp must be imported lossless, without smaller copies" % r)
		if d.has("hangs"):
			ok(alive._hang != null and alive._hang._p.size() == d.hangs.size(), "%s: what hangs is missing" % r)
			var im: Texture2D = load("res://assets/art/rooms/%s_hang.webp" % r)
			ok((alive._hang.front != null and alive._hang.front.get_parent() == alive.before) == d.hangs.any(func(q): return q.has("fore")), "%s: what hangs before the fighters is not there" % r)
			for q in d.hangs:
				hangs += 1
				ok(Rect2(Vector2.ZERO, im.get_size()).encloses(Rect2(q.cut[0], q.cut[1], q.cut[2], q.cut[3])), "%s %s: lies off its sheet" % [r, q.name])
				ok(float(q.low) > 2.0, "%s %s: its weight is at its peg" % [r, q.name])
		if d.has("sky"):
			skies += 1
			ok(alive._sky == far.material and float(d.sky.wide) > 2.0 and absf(float(d.sky.wind)) > 0.001, "%s: its clouds stand still" % r)
			for k in ["", "k", "m", "r"]:
				ok(ResourceLoader.exists("res://assets/art/rooms/%s_sky%s.webp" % [r, k]), "%s: no _sky%s" % [r, k])
		for k in d.get("cloth", []):
			ok(alive._cloth == far.material, "%s: its cloth does not ripple" % r)
			var cs: Texture2D = load("res://assets/art/rooms/%s_cloth.webp" % r)
			ok(cs != null and absf(cs.get_width() / float(k.sheet[0]) / 3.5 - float(k.at[2])) < 0.5 and int(k.n) <= int(k.sheet[0]) * int(k.sheet[1]), "%s: the cloth's sheet does not fit its box" % r)
		if d.has("wheel"):
			ok(alive._wheel == far.material, "%s: its wheel does not turn" % r)
			var wh: Image = (load("res://assets/art/rooms/%s_wheel.webp" % r) as Texture2D).get_image()
			var least := 1.0
			for i in 4000:
				least = minf(least, wh.get_pixel((i * 7919) % wh.get_width(), (i * 6007) % (wh.get_height() * (int(d.wheel.sheet[1]) - 1) / int(d.wheel.sheet[1]))).a)      # (the last row is not full)
			ok(least > 0.2, "%s: the wheel's sheet has clear places; the import paints over their colour" % r)
		var wheel := Vector2.ZERO
		var stuck := {}      # how long a thing has hung slanted and still
		for i in (150 if not d.has("hangs") else 900):
			if i == 60:
				RoomHang.jolt(0.3)
			alive._process(1.0 / 30.0)
			wheel = Vector2(minf(wheel.x, alive._wheel_at.x), maxf(wheel.y, alive._wheel_at.x))
			if alive._hang != null:
				for q in alive._hang._p:
					if absf((q.n as Node2D).rotation) > float(q.most) + 0.001 or is_nan(float(q.a)):
						ok(false, "%s: something swings past its limit" % r)
						break
				for q in alive._hang._p:
					var a_: float = (q.n as Node2D).rotation
					var s_: Array = stuck.get(q.n, [0, a_])
					stuck[q.n] = [int(s_[0]) + 1 if absf(a_ - float(s_[1])) < 0.0002 and absf(a_) > float(q.most) * 0.5 else 0, a_]
					if int(stuck[q.n][0]) == 30:
						ok(false, "%s: something hangs slanted and still for a second" % r)
		if d.has("wheel"):
			ok(wheel.y - wheel.x > 1.0 and maxf(-wheel.x, wheel.y) < float(d.wheel.still) * float(d.wheel.step), "%s: its wheel goes %s" % [r, wheel])
	alive.set_room("", [])
	print("%s: %d rooms, %d with a sea, %d with clouds, %d things that hang" % ["PASS" if fails == 0 else "FAILS %d" % fails, rooms.size(), seas, skies, hangs])
	quit(1 if fails > 0 else 0)
