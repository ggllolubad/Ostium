extends SceneTree
# The weapon a hero was given, in their hands in a fight (scripts/held_weapon.gd): every weapon of data/run.json is drawn for its calling and every path of it
# but the five that keep their own thing; every part has its picture, its light map and its bone; the clips a heavy one plays exist, and hit when their effects
# are told they do; switched off, nothing changes; the fight's state and the run know nothing of it; the one who strikes is drawn last, then the line is as it was.
const KEEP := ["duelist__executioner", "duelist__bloodletter", "elementalist__catalyst", "hexweaver__doomsayer", "hexweaver__mirrorhex"]
var fails := 0
func ok(c: bool, t: String) -> void:
	print(("ok   " if c else "FAIL ") + t)
	if not c:
		fails += 1

func _initialize() -> void:
	SaveIO.dir = "user://test_saves_held"
	root.size = Vector2i(1600, 1000)
	var T: Dictionary = Data._load_json(HeldWeapon.FILE)
	var gear: Dictionary = Data._load_json("res://data/run.json").gear
	var n := 0
	var bad := []
	for id in gear:
		if String(gear[id].slot) != "weapon":
			continue
		n += 1
		var cls := String(gear[id].cls)
		var want := [cls]
		for f in DirAccess.get_files_at("res://data/rigs_li"):
			if f.begins_with(cls + "__") and f.ends_with(".json") and not KEEP.has(f.get_basename()):
				want.append(f.get_basename())
		var have: Array = T.get(id, {}).get("rigs", {}).keys()
		want.sort()
		have.sort()
		if want != have:
			bad.append([id, want, have])
		for key in have:
			bad += _figure(id, String(key))
	ok(n == 18 and bad.is_empty(), "%d weapons, each drawn whole for every figure that shows it %s" % [n, bad])
	ok(KEEP.all(func(k): return gear.keys().all(func(id): return HeldWeapon.entry(id, k).is_empty())), "five paths keep their own thing in hand")
	await _fight()
	print("held_weapon_test: ", "OK" if fails == 0 else "%d failed" % fails)
	quit(1 if fails > 0 else 0)

func _figure(id: String, key: String) -> Array:
	var bad := []
	var e := HeldWeapon.entry(id, key)
	var r := BoneRig.new()
	r.setup(key, Vector2(360, 492))
	var before: Dictionary = Data._load_json(BoneRig.path_for(key)).duplicate(true)
	r.hold(e)
	if Data._load_json(BoneRig.path_for(key)) != before:
		bad.append([id, key, "the shared rig data was changed"])
	for p in e.put + ([e.thrown] if e.has("thrown") else []):
		if not ResourceLoader.exists(String(p.file) + ".webp") or not ResourceLoader.exists(String(p.file) + "_s.webp"):
			bad.append([id, key, "no picture", p.file])
	for l in r.rig.layers:
		if (r.layer_tex.get(l.name, [null]) as Array)[0] == null or not (r.rig.bones.has(l.bone) or String(l.bone) == "root"):
			bad.append([id, key, "layer", l.name])
	for v in r.rig.get("variants", {}):   # the Elementalist's courses must not bring the book back
		r.set_variant(v)
		for p in e.put:
			if (r.layer_tex[p.name][2] as Vector2).distance_to(Vector2(p.size[0], p.size[1])) > 0.01:
				bad.append([id, key, "the course ", v, " put something else at ", p.name])
	var mp := MotionPlayer.new()
	if not mp.setup(Motion.set_name_for(key, "hero"), 1.0, 0.0, r):
		bad.append([id, key, "no motions"])
	mp.stand_in(e.get("swap", {}))
	for c in e.get("swap", {}):
		var a: Dictionary = mp.set_d.get(c, {})
		var b: Dictionary = mp.set_d.get(e.swap[c], {})
		if a.is_empty() or b.is_empty() or (String(a.fx) != String(b.fx) and String(b.fx) != "crush") or float(b.dur) - float(a.dur) > 0.45:
			bad.append([id, key, "clip", c, e.swap[c]])
	for b in e.get("bones", {}):
		if not mp.dyn.has(b):
			bad.append([id, key, "does not hang", b])
	r.free()
	return bad

func _fight() -> void:
	Tutor.quiet = true
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.set_enabled(false)
	m.run_mode = false
	m.gauntlet = true
	m.carry = {}
	m.party = ["bulwark", "duelist", "vessel"]
	var e: Dictionary = Data.ENCOUNTERS[75]
	var seen := []
	for on in [false, true]:
		UiStyle.settings["held_weapons"] = on
		m.s = Combat.new_state(m.party, e.enemies, 4242)
		Run.r = {"heroes": [{"gear": {"weapon": {"id": "w_gatebreaker", "runes": []}}}, {"gear": {"weapon": {}}}, {"gear": {}}]}
		for i in 3:
			m.s.heroes[i]["run_index"] = i
		var was := JSON.stringify(Run.r)
		m._begin_fight(e)
		for k in 5:
			await process_frame
		var v: UiUnit = m.unit_views[m.s.heroes[0].id]
		seen.append(JSON.stringify(m.s))
		var held: bool = v.bone.rig.layers.any(func(l): return l.has("file"))
		ok(held == on, "%s: the Bulwark holds %s" % ["on" if on else "off", "the Gatebreaker" if on else "his own mace"])
		ok(JSON.stringify(Run.r) == was, "the run is as it was")
		ok(not (m.unit_views[m.s.heroes[1].id] as UiUnit).bone.rig.layers.any(func(l): return l.has("file")), "the Duelist, given nothing, holds his own")
		if on:
			ok(CardMotion.clip_for("bw_answer_the_blow", v.mp.set_d) == "overhead_heavy", "with the Gatebreaker an overhand blow is the heavy one")
			var kids: Array = m.field.get_children()
			var res := v.play_clip("overhead_heavy")
			m._strike_in_front(v, 0.05, 0.3)
			await create_timer(0.15).timeout
			ok(m.field.get_child(-1) == v and float(res.impact) > 0.7 and float(res.late) > 0.15 and float(res.late) < 0.3, "the one who strikes is drawn last")
			await create_timer(0.6).timeout
			ok(m.field.get_children() == kids, "then the line stands as it did")
	ok(seen[0] == seen[1], "the fight's state is the same with it and without")
	UiStyle.settings.erase("held_weapons")
	ok(HeldWeapon.on(), "it is on unless the settings file says no")
	m.queue_free()
	await process_frame
