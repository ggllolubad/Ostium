extends SceneTree
# Any keeper's table in the running game, for the eye (SHOP=<shop> in the environment): "<outdir> stills|film <WxH>", as art/process/render/film.sh calls it.
# What is pressed for each shop stands in ACTS: piece keys in order; "~" before a word presses the button whose tooltip has it.
const ACTS := {"guesthouse": ["price:1", "take", "bed:2", "bed:0"], "chapter": ["~charter for 50", "shut:vows", "~Foes have 10", "shut:callings", "~Cunning folk", "#2", "shut:decks", "~Wants to be hit", "#1", "~into the charter for 80"],
	"cellarium": ["buy:food", "buy:light", "buy:medicine", "buy:tools", "food:101"],
	"almonry": ["price:1", "flask:2", "widen", "arm"],
	"infirmarium": ["patient:902", "patient:903", "treat:broken_arm", "remedy:ease", "remedy:dread", "remedy:mend"],
	"sacristy": ["relic:rl_hourglass", "relic:rl_salt_crown", "price:0"],
	"scriptorium": ["@300,264", "slip", "@300,384", "tab:ledger", "@300,316", "next", "tab:worlds", "@300,264", "tab:truth", "@300,264", "tab:chronicle", "tab:lessons", "@300,300", "tab:bestiary", "!foe:burning_lung", "~The rest of what", "album"]}
var out := ""
var m
var hub: Hub
var shop := OS.get_environment("SHOP")
var hand := Vector2(800, 880):
	set(v):
		hand = v
		if arrow != null:
			arrow.position = v
var arrow: Polygon2D = null

func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	out = a[0]
	DirAccess.make_dir_recursive_absolute(out)
	SaveIO.dir = "user://test_saves_look_%d" % OS.get_process_id()
	var sz := a[2].split("x")
	root.size = Vector2i(int(sz[0]), int(sz[1]))
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.meta_load()
	_seed()
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await fr(5)
	Tutor.quiet = true
	hub = m.hub
	if hub.title_ui != null:
		hub.title_ui.queue_free()
		hub.title_ui = null
	hub.enter()
	hub.show_room(shop)
	await fr(20)
	if a[1] == "film":
		await _film()
	else:
		await _stills()
	SaveIO.remove(Run.meta_path())
	print("PASS look")
	quit()

func _seed() -> void:
	var d: Dictionary = Run.meta
	d.tutor_off = true
	d.crypt_offered = true
	d.panels_seen = [shop]
	d.ostia = 186
	d.provisions.food = 3
	d.provisions.light = 2
	d.armoury = []
	for id in ["w_templar_hammer", "a_hauberk", "t_kings_ring", "w_stormglass_blade", "a_thorned_mail", "t_grave_moss", "w_bone_dice", "a_oilskin"]:
		d.armoury.append({"id": id, "runes": []})
	d.armoury[4].temper = 1
	if shop == "sacristy":
		d.cleared = Data.STORY.order.slice(0, 8)
		for id in ["rl_saints_finger", "rl_drowned_lantern", "rl_salt_crown", "rl_thurible", "rl_kraken_beak", "rl_reliquary", "rl_hourglass", "rl_mourning_veil", "rl_scrying_bowl", "rl_barbed_rosary", "rl_tithe_box", "rl_canary_cage", "rl_weathervane", "rl_rearguard_horn"]:
			d.relics[id] = "veiled" if id in ["rl_salt_crown", "rl_scrying_bowl", "rl_tithe_box"] else "known"
		d.carried = ["rl_drowned_lantern"]
		d.stock.relics = [{"id": "rl_wreckers_lantern", "price": 71}, {"id": "rl_last_rites_oil", "price": 88}]
	while d.roster.size() < 5:
		var c: Dictionary = d.roster[0].duplicate(true)
		c.id = 900 + d.roster.size()
		c.key = ["bulwark", "duelist", "elementalist", "alchemist", "vessel"][d.roster.size()]
		d.roster.append(c)
	if shop == "infirmarium":
		for q in [[0, 60, ["torn_tendon"], 1, 0], [1, 34, [], 0, 0], [2, 88, ["broken_ribs"], 0, 0], [3, 146, ["broken_arm", "festering", "shaken"], 2, 2], [4, 12, [], 0, 0]]:
			var h: Dictionary = d.roster[q[0]]
			h.stress = q[1]
			h.injuries = q[2]
			h.shattered = q[4]
			for i in q[3]:
				h.deck.append("dread")
		var nm := {900 + 3: "Aldith Coyle", 904: "Brother Osric"}
		for h in d.roster:
			h.name = nm.get(int(h.id), h.name)
	if shop == "guesthouse":
		for i in d.roster.size():
			d.roster[i].name = ["Osric Half-Hand", "Lisette", "Hesper of Saltmarsh", "Fulke the Burnt", "Leoba"][i]
		var g: Dictionary = d.roster[0]
		g.gear = {"weapon": {"id": "w_templar_hammer", "runes": []}, "armor": {"id": "a_thorned_mail", "runes": []}, "trinket1": {"id": "t_kings_ring", "runes": []}, "trinket2": {}}
		g.stress = 62
		g.descents = 4
		g.level = 3
		g.injuries = [Run.C.injuries.keys()[0]]
		d.roster[3].shattered = 1
	if shop == "chapter":
		d.unlocked = ["lamplighter", "beds"]
		d.wins = 4
		d.vows = [Run.C.ascension[1].id]
		if not d.has("stats"):
			d.stats = {}
		d.stats[StarterDecks.task("bulwark:thornguard").key] = 250
	if shop == "scriptorium":
		_codex(d)
	Abbey.save()

## Some of what is in the Codex after a few descents.
func _codex(d: Dictionary) -> void:
	d.doors = ["drowned", Data.STORY.order[1]]
	d.cleared = [Data.STORY.order[0]]
	var ks: Array = Data.WORLDS.drowned.foes + Data.WORLDS.drowned.elites + Data.WORLDS.drowned.bosses
	for i in ks.size():
		if i % 5 != 4:
			d.codex.foes[ks[i]] = [5 - i % 4, (3 if i == 1 else i % 3)]
	d.codex.foes[ks[0]] = [3, 1]
	d.codex.foes["burning_lung"] = [6, 4]
	for id in Data.CARDS.keys().slice(0, 60):
		d.codex.cards.append(id)

func fr(n := 3) -> void:
	for i in n:
		await process_frame

func snap(name: String, n := 40) -> void:
	await fr(n)
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png("%s/%s.png" % [out, name])
	print("saved ", name)

func hold(p: Vector2, n := 10) -> void:
	var a := hand
	for i in n:
		hand = a.lerp(p, ease((i + 1.0) / n, -1.8))
		var e := InputEventMouseMotion.new()
		e.position = root.canvas_transform * hand * (root.size.y / root.get_visible_rect().size.y)
		e.global_position = e.position
		Input.parse_input_event(e)
		await process_frame

func click() -> void:
	for d in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.pressed = d
		e.position = root.canvas_transform * hand * (root.size.y / root.get_visible_rect().size.y)
		e.global_position = e.position
		Input.parse_input_event(e)
		await fr(2)

func at(k: String) -> Vector2:
	if k.begins_with("!"):       # an entry of the Codex, opened for it
		hub.panel.choose({"kind": k.substr(1).get_slice(":", 0), "key": k.get_slice(":", 1)})
		return Vector2(800, 700)
	if k.begins_with("@"):       # a place on the stage
		return Vector2(float(k.substr(1).get_slice(",", 0)), float(k.get_slice(",", 1)))
	if k.begins_with("~"):
		for b in hub.panel.body.find_children("*", "BaseButton", true, false):
			if b.visible and String(b.tooltip_text).contains(k.substr(1)):
				return (b as Control).get_global_rect().get_center()
	if k.begins_with("#"):      # the n-th card that lies there
		return (hub.panel.words.find_children("*", "UiCard", true, false).filter(func(c): return not c.is_queued_for_deletion())[int(k.substr(1))] as Control).get_global_rect().get_center()
	for p in hub.panel.pieces:
		if String(p.key).begins_with(k) and p.hit != null:
			return (p.hit as Control).get_global_rect().get_center()
	print("FAIL nothing called ", k)
	return hand

func _stills() -> void:
	await snap("01_room")
	hub.open_panel(shop)
	await fr(4)
	for u in [0.3, 0.6, 0.66, 0.72, 0.9]:
		hub.panel.going = 0
		hub.panel._at(u)
		await snap("02_way_%02d" % int(u * 100), 4)
	hub.panel._arrive()
	await snap("03_table")
	var i := 4
	for k in ACTS.get(shop, []):
		await hold(at(k))
		await snap("%02d_over_%s" % [i, k.validate_filename().replace(":", "_").replace("~", "").replace(" ", "_")], 14)
		await click()
		await snap("%02d_then" % i, 12)
		i += 1
	await hold(Vector2(800, 890))
	await snap("%02d_after" % i, 70)
	hub.close_panel()
	await fr(70)
	await snap("%02d_room_after" % (i + 1), 30)

func _film() -> void:
	var l := CanvasLayer.new()
	l.layer = 120
	root.add_child(l)
	arrow = Polygon2D.new()
	arrow.polygon = PackedVector2Array([Vector2(0, 0), Vector2(0, 25), Vector2(6, 19.5), Vector2(10.5, 29), Vector2(14.5, 27), Vector2(10, 18), Vector2(18, 17.5)])
	arrow.color = Color("f2ead6")
	var rim := Line2D.new()
	rim.points = arrow.polygon
	rim.closed = true
	rim.width = 2.0
	rim.default_color = Color("14100c")
	arrow.add_child(rim)
	arrow.position = hand
	l.add_child(arrow)
	await fr(30)
	var c := Vector2.ZERO
	var poly: PackedVector2Array = hub.spots[0].poly
	for v in poly:
		c += v / poly.size()
	await hold(c, 26)
	await fr(14)
	await click()
	await fr(100)
	if hub.panel == null:
		print("FAIL the click did not reach the keeper")
		return
	for k in ACTS.get(shop, []):
		await hold(at(k), 26)
		await fr(16)
		await click()
		await fr(60)
	await hold(Vector2(800, 962), 24)
	await fr(16)
	await click()
	await fr(80)
