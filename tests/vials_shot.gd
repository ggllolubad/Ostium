extends SceneTree
# Real fights with wounds, Block, stress and Death's Door set by hand, for looking at what stands under the fighters (scripts/unit_vial.gd).
# godot --path . --rendering-driver opengl3 --script res://tests/vials_shot.gd -- <outdir> [three crowd worst ruler]
# Each fight: as it opens (names up), at rest, a foe under the pointer, a card aimed. SHOT_SIZE=1920x1200; OSTIUM_PLATES=sheets for the old plates.
var m
var out := ""
const FIGHTS := {
	"three": ["barrow_hall", ["bulwark", "hexweaver", "elementalist"], ["barrow_thane", "mold_wight", "court_fool"]],
	"crowd": ["rime_crevasse", ["bulwark", "duelist", "hexweaver", "elementalist"], ["magma_hound", "pit_adder", "fire_setter", "glacier_wolverine"]],
	"worst": ["foundry_roof", ["bulwark", "duelist", "hexweaver", "elementalist"], ["talos_sentinel", "barnacle_knight", "candle_wraith", "pyre_knight"]],
	"ruler": ["baths_furnace", ["bulwark", "hexweaver", "elementalist"], ["hypocaust_stoker", "kettle_crab", "great_copper"]],
}
func _initialize() -> void:
	SaveIO.dir = "user://test_saves_vials"
	var a := OS.get_cmdline_user_args()
	out = a[0]
	DirAccess.make_dir_recursive_absolute(out)
	root.size = Vector2i(1600, 1000)
	if OS.get_environment("SHOT_SIZE") != "":
		var wh := OS.get_environment("SHOT_SIZE").split("x")
		root.size = Vector2i(int(wh[0]), int(wh[1]))
	UiStyle.load_fonts()
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Run.meta = {"runs": 5, "crypt_done": true, "fought": true}
	Tutor.quiet = true
	for name in (a.slice(1) if a.size() > 1 else PackedStringArray(FIGHTS.keys())):
		await _fight(name, FIGHTS[name])
	quit()

func _fight(name: String, f: Array) -> void:
	seed(7)
	m.party = f[1]
	Data.ENCOUNTERS[3]["enemies"] = f[2]
	Data.ENCOUNTERS[3]["room"] = f[0]
	m._start_encounter(3)
	m.hub.visible = false
	await _snap(name + "_open", 1.5)
	var h = m.s.heroes
	var e = m.s.enemies
	h[0].block = 9
	h[0].stress = 20
	h[1].hp = int(h[1].hp * 0.5)
	h[1].stress = 62
	h[-1].hp = 0
	h[-1].deaths_door = true
	h[-1].grit = 2
	h[-1].stress = 88
	e[0].block = 12
	e[0].st.vulnerable = 2
	e[1].hp = int(e[1].hp * 0.45)
	e[-1].elements.frost = 2
	m.set_active(h[0].id)
	for ci in h[0].hand.size():
		m.on_card_clicked(h[0].id, ci)
		if not m.targeting.is_empty():
			m.on_unit_clicked(m.valid_targets[0])
		if m.plan.size() > 0:
			break
	m.refresh_all()
	await _snap(name + "_rest", 2.4)
	m.unit_views[e[0].id]._notification(Control.NOTIFICATION_MOUSE_ENTER)
	await _snap(name + "_hover", 0.8)
	m.unit_views[e[0].id]._notification(Control.NOTIFICATION_MOUSE_EXIT)
	h[-1].hand[0] = "el_spark"
	h[-1].hp = 5
	h[-1].deaths_door = false
	m.set_active(h[-1].id)
	m.on_card_clicked(h[-1].id, 0)
	await _snap(name + "_aim", 0.8)
	m.cancel_targeting()

func _snap(n: String, secs: float) -> void:
	await create_timer(secs).timeout
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png("%s/%s.png" % [out, n])
	print("saved ", n)
