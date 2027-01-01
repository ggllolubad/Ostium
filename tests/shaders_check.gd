## Every shader of the game is compiled; one that fails is silent in the fight (the thing is simply not there), so it is asked here. godot --headless --path . --script res://tests/shaders_check.gd [-- part of a name]
## Headless Godot prints "SHADER ERROR" under the name of the shader that has just been printed; the gate looks for that word.
extends SceneTree
func _initialize() -> void:
	var want: PackedStringArray = OS.get_cmdline_user_args()
	var n: int = 0
	for f: String in DirAccess.get_files_at("res://shaders"):
		if not f.ends_with(".gdshader") or (want.size() > 0 and not f.contains(want[0])): continue
		print("shader ", f)
		var s: Shader = load("res://shaders/" + f)
		var m := ShaderMaterial.new(); m.shader = s
		s.get_shader_uniform_list(); n += 1
	print("shaders ", n, " compiled: passed (a shader that fails prints its own error above, and the gate looks for that)"); quit(0)
