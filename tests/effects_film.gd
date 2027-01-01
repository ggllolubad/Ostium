extends SceneTree
## Films every spell and hit effect as a fight plays it (2026-12-31), one after another against the same Ordo, for a grader and for the maker.
## godot --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie out.avi --script res://tests/effects_film.gd -- <step;step;...> <party csv> [foes csv] [room]
## A step:  auto=<hero>[:clip,clip]           one card for each of his motions that carries an effect (the first simple one the game would play with it)
##          card=<hero>:<card>[:foe index[:course]]     that card
##          conj=all | conj=fire+frost,...    the Conjunctions, through the fight's own event
##          say=heal,stress,block,death       what the fight shows for these by itself
## Prints "move <who> | <what> | <first frame> | <last frame>"; tools/anim/film/moves.py cuts the film by it. EYE=380,230[,2]: a part of the screen, twice as large. HAND=1: the cards below are drawn too.
const CONJ := ["void+water", "fire+frost", "fire+lightning", "fire+water", "fire+toxin", "fire+void", "frost+lightning", "frost+water", "frost+toxin", "frost+void", "lightning+water", "lightning+toxin", "lightning+void", "toxin+water", "toxin+void"]
const CALLED := {"void+water": "Drown", "fire+frost": "Thermal Shock", "fire+lightning": "Plasma", "fire+water": "Scald", "fire+toxin": "Combust", "fire+void": "Hollow Flame", "frost+lightning": "Lockdown", "frost+water": "Freeze", "frost+toxin": "Cryo-rot", "frost+void": "Absolute Zero", "lightning+water": "Electrocute", "lightning+toxin": "Neurotoxin", "lightning+void": "Discharge", "toxin+water": "Toxic Pool", "toxin+void": "Blight"}
var m
var n0 := 0
var at := 0

func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	SaveIO.dir = "user://test_saves_film"
	root.size = Vector2i(1600, 1000)
	seed(5)
	Tutor.quiet = true
	m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	Tutor.set_enabled(false)
	if m.hub.title_ui:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.visible = false
	m.gauntlet = true
	m.carry = {}
	m.party = Array(a[1].split(","))
	var room := a[3] if a.size() > 3 else "nave"
	var idx := 0
	for i in Data.ENCOUNTERS.size():
		if Data.ENCOUNTERS[i].get("room", "") == room:
			idx = i
	Data.ENCOUNTERS[idx]["enemies"] = Array((a[2] if a.size() > 2 and a[2] != "" else "thrall,barnacle_knight,thrall").split(","))
	m._start_encounter(idx)
	if OS.get_environment("HAND") == "":
		m.hand_layer.visible = false
	var eye := OS.get_environment("EYE")      # EYE=x,y[,zoom]: the part of the 1600 x 1000 screen from there on, twice as large (what a 4K screen shows). The film is always 1600 x 1000 and costs the same
	if eye != "":
		var k := float(eye.get_slice(",", 2)) if eye.get_slice_count(",") > 2 else 2.0
		root.canvas_transform = Transform2D(0.0, Vector2(k, k), 0.0, -k * Vector2(float(eye.get_slice(",", 0)), float(eye.get_slice(",", 1))))
	for k in 14:
		await process_frame
	for st in String(a[0]).split(";", false):
		var what := st.get_slice("=", 0)
		var rest := st.get_slice("=", 1)
		match what:
			"conj":
				for c in (CONJ if rest == "all" else Array(rest.split(","))):
					await _conj(c)
			"say":
				for c in rest.split(","):
					await _say(c)
			"card":
				var p := rest.split(":")
				await _card(p[0], p[1], int(p[2]) if p.size() > 2 else 0, p[3] if p.size() > 3 else "", p[1])
			"auto":
				await _auto(rest.get_slice(":", 0), rest.get_slice(":", 1) if rest.contains(":") else "")
	print("filmed ", Engine.get_process_frames() - n0)
	quit()

func _ready_all() -> void:
	StageLight.stains = []      # what the last effect left on the floor is not this one's (a grader took the fire's embers for the lightning's, 2027-01-01)
	for e in m.s.enemies:
		e.max_hp = 400
		e.hp = 400
		e.block = 0
		_clean(e.st)
	for h in m.s.heroes:
		h.max_hp = 100
		h.hp = 62
		h.block = 0
		h.stress = 0
		_clean(h.st)
	m.s.energy = 30
	m.refresh_all()

func _clean(st: Dictionary) -> void:
	for k in st:
		if st[k] is int or st[k] is float:
			st[k] = 0

func _hero(key: String) -> Dictionary:
	for h in m.s.heroes:
		if h.key == key:
			return h
	return {}

func _done(who: String, what: String, f0: int, still := 50) -> void:
	for k in still:      # until it has gone
		await process_frame
	print("move ", who, " | ", what, " | ", f0 - n0, " | ", Engine.get_process_frames() - n0)

func _foe(i := -1) -> Dictionary:
	at += 1
	return m.s.enemies[clampi(i if i >= 0 else at % mini(2, m.s.enemies.size()), 0, m.s.enemies.size() - 1)]

func _conj(c: String) -> void:
	_ready_all()
	for k in 6:
		await process_frame
	var f0 := Engine.get_process_frames()
	m.s.events = [{"t": "reaction", "unit": _foe().id, "sfx": "conj." + c, "text": CALLED[c]}]
	await m._play_events()
	await _done("conj", c + " " + CALLED[c], f0, 52)

func _say(c: String) -> void:
	_ready_all()
	for k in 6:
		await process_frame
	var f0 := Engine.get_process_frames()
	var who: Dictionary = m.s.heroes[1 % m.s.heroes.size()]
	if c == "death":
		m.s.enemies[0].hp = 0      # (with life left it was given a new figure at once, which stood where the other fell)
	m.s.events = [{"heal": {"t": "heal", "unit": who.id, "n": 8}, "stress": {"t": "stress", "unit": who.id, "n": 9}, "block": {"t": "block", "unit": who.id, "n": 7},
		"wound": {"t": "dmg", "unit": who.id, "n": 9, "blocked": 0}, "death": {"t": "death", "unit": m.s.enemies[0].id}}[c]]
	await m._play_events()
	await _done("say", c, f0)

## One card for each of his motions with an effect of its own.
func _auto(key: String, only: String) -> void:
	var v = m.unit_views[_hero(key).id]
	var want := []
	for sl in v.mp.set_d.get("slots", {}).values():
		for c in sl:
			if not want.has(c) and v.mp.has_clip(c) and String(v.mp.set_d[c].get("fx", "")) != "" and (only == "" or c in only.split(",")):
				want.append(c)
	for clip in want:
		var best := ""
		var least := 99
		for id in Data.CARDS:
			var c: Dictionary = Data.CARDS[id]
			if c.cls != key or String(id).ends_with("+") or CardMotion.clip_for(id, v.mp.set_d) != clip:
				continue
			var odd: int = (c.fx as Array).size() + (c.get("kw", []) as Array).size() * 2 + int(c.cost) + (5 if c.has("rite") or c.has("keep") or c.has("pay") else 0)
			if odd < least:
				least = odd
				best = id
		if best != "":
			await _card(key, best, -1, "", clip + " (" + best + ")")
		else:
			print("no card plays ", key, " ", clip)

func _card(key: String, id: String, foe: int, course: String, what: String) -> void:
	_ready_all()
	var h := _hero(key)
	var c: Dictionary = Data.CARDS[id]
	c.use = [1, 2, 3, 4]      # (it is the effect that is filmed, not the ranks)
	c.hit = [1, 2, 3, 4]
	if course != "":
		h.attuned = Data.ELEMENTS.find(course)
	if key == "pursuivant":
		h.st.spanned = 1
	h.hand.append(id)
	var tg: int = h.id
	if c.target == "enemy":
		tg = _foe(foe).id
	elif String(c.target) in ["ally", "adjacent_ally", "ally_other"]:
		var i: int = m.s.heroes.find(h)
		tg = m.s.heroes[i - 1 if i > 0 else 1].id
	m.refresh_all()
	for k in 14:
		await process_frame
	var f0 := Engine.get_process_frames()
	m.resolving = true
	m.s.events = []
	var why: String = Combat.resolve_player_action(m.s, {"hero": h.id, "card": id, "source": "hand", "hand_index": h.hand.size() - 1, "target": tg, "x": 0, "cost": 0})
	if why != "":
		print("fizzled ", id, ": ", why)
	await m._play_events()
	m.resolving = false
	await _done(key, what + (" " + course if course != "" else ""), f0)
