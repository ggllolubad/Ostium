extends SceneTree
# Pictures of what lies under the hands (scripts/hand_thing.gd) in real fights: at rest, pointed at, and used / too dear / another player's.
# godot --path . --rendering-driver opengl3 --script res://tests/hands_shot.gd -- <outdir> [three crowd rest all nine callings: more1 more2]. SHOT_SIZE=1920x1200
var m
var out := ""
const FIGHTS := {
	"three": ["barrow_hall", ["bulwark", "hexweaver", "elementalist"], ["barrow_thane", "mold_wight", "court_fool"]],
	"crowd": ["rime_crevasse", ["bulwark", "duelist", "hexweaver", "elementalist"], ["magma_hound", "pit_adder", "fire_setter", "glacier_wolverine"]],
	"more1": ["baths_furnace", ["billman", "pursuivant", "vessel", "oracle"], ["hypocaust_stoker", "kettle_crab", "great_copper"]],
	"more2": ["foundry_roof", ["alchemist", "oracle", "vessel"], ["talos_sentinel", "pyre_knight"]],
}
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_hands"
	var a := OS.get_cmdline_user_args()
	out = a[0]
	DirAccess.make_dir_recursive_absolute(out)
	var wh := (OS.get_environment("SHOT_SIZE") if OS.get_environment("SHOT_SIZE") != "" else "1600x1000").split("x")
	root.size = Vector2i(int(wh[0]), int(wh[1]))
	UiStyle.load_fonts()
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Run.meta = {"runs": 5, "crypt_done": true, "fought": true}
	Tutor.quiet = true
	for n in (a.slice(1) if a.size() > 1 else PackedStringArray(FIGHTS.keys())):
		seed(7)
		m.party = FIGHTS[n][1]
		Data.ENCOUNTERS[3]["enemies"] = FIGHTS[n][2]
		Data.ENCOUNTERS[3]["room"] = FIGHTS[n][0]
		m._start_encounter(3)
		m.hub.visible = false
		await _snap(n + "_rest", 3.0)
		var h = m.s.heroes
		for c in m.hand_layer.get_children():
			if c is HandThing and c.hid == h[1].id and c.what == "thing":
				c._point(true)
		await _snap(n + "_hover", 0.5)
		for c in m.hand_layer.get_children():
			if c is HandThing and c.hid == h[1].id and c.what == "thing":
				c._point(false)
		h[0].kit_used[h[0].kit[0]] = true
		h[0].kit_used["swap"] = true
		h[2].st.freeze = 1
		m.s.energy = 0
		m.refresh_all()
		await _snap(n + "_states", 0.6)
	quit()

func _snap(n: String, secs: float) -> void:
	await create_timer(secs).timeout
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png("%s/%s.png" % [out, n])
	print("saved ", n)
