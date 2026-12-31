extends SceneTree
## Works out how every two-handed figure keeps both hands on what it holds, for each of its clips (MotionPlayer.bake_holds), and writes data/motions/holds.json.
## Run it after a clip, a pivot or a grip of such a figure changes; tests/motion_touch.gd says if it was forgotten.
## godot --headless --path . --script res://tests/bake_holds.gd [-- rig ...]
func _initialize() -> void:
	var path := "res://data/motions/holds.json"
	var only: Array = OS.get_cmdline_user_args()
	var out := {}
	if not only.is_empty() and FileAccess.file_exists(path):
		out = JSON.parse_string(FileAccess.get_file_as_string(path)).rigs
	var heroes := ["duelist", "bulwark", "alchemist", "elementalist", "hexweaver", "oracle", "vessel", "billman", "pursuivant"]
	var keys := []
	for f in DirAccess.get_files_at("res://data/rigs_li"):
		var k := f.get_basename()
		if (only.is_empty() or only.has(k)) and (Data.ENEMIES.has(k.split("__")[0]) or k.split("__")[0] in heroes):
			keys.append(k)
	for k in keys:
		var hero: bool = String(k).split("__")[0] in heroes
		var j: Dictionary = Data._load_json(BoneRig.path_for(k))
		var r := BoneRig.new()
		r.setup(k, Vector2(j.canvas[0], j.canvas[1]) * 0.5843)
		var mp := MotionPlayer.new()
		if mp.setup(Motion.set_name_for(k, "hero" if hero else "foe"), 1.0 if hero else -1.0, 0.0, r):
			var h := mp.bake_holds(r)
			if h.is_empty():
				out.erase(k)
			else:
				out[k] = h
		r.free()
	var f := FileAccess.open(path, FileAccess.WRITE)
	f.store_string(JSON.stringify({"note": "made by tests/bake_holds.gd", "rigs": out}))
	f.close()
	print("holds of %d rigs" % out.size())
	quit()
