extends "res://tests/camp_shot.gd"
## Pictures of the inventory (scripts/bag_view.gd), out of a real run:
##   godot --path . --script res://tests/bag_shot.gd -- <out dir> <case> [case ...] --bag
## case: world:state[:party[:room]]   state: fire, way, held, over, hand (the thing on its way), handed, off, spares, many, none, tell, deck, deckcard, dead, poor
var bag: BagView

func pt(p: Vector2) -> void:
	var mv := InputEventMouseMotion.new()
	mv.position = root.get_final_transform() * (root.canvas_transform * p)
	mv.global_position = mv.position
	Input.parse_input_event(mv)
	await process_frame
	await process_frame

func press_at(p: Vector2) -> void:
	await pt(p)
	for d in [true, false]:
		var b := InputEventMouseButton.new()
		b.button_index = MOUSE_BUTTON_LEFT
		b.pressed = d
		b.position = root.get_final_transform() * (root.canvas_transform * p)
		b.global_position = b.position
		Input.parse_input_event(b)
		await process_frame
		await process_frame

func spot(kind: String, a = null, slot := "") -> Vector2:
	for q in bag.aims:
		if q.kind == kind and ((kind == "spare" and q.it.id == a) or (kind == "slot" and q.hero == a and q.slot == slot) or (kind == "hero" and q.hero == a) or kind == "bag"):
			return (q.rect as Rect2).get_center()
	print("no place ", kind, a, slot)
	return Vector2.ZERO

func shoot(c: String) -> void:
	var f := c.split(":")
	var state: String = f[1]
	var ui: RunUI = m.run_ui
	UiStyle.settings["bag_view"] = true
	if ui.camp != null:
		ui.camp.leave()
	await set_up(f[0], f[2] if f.size() > 2 and f[2] != "" else "bulwark,hexweaver,vessel,duelist")
	Run.move_to(Run.next_nodes()[0])
	var n: Dictionary = Run.node(Run.r.at)
	n.type = "waypoint" if state == "fire" or state in ["held", "over", "hand", "handed", "deck", "deckcard"] else "foe"
	if n.type == "waypoint":
		Run.r.resolving = Run.r.at
	else:
		Run.r.resolving = ""
	n.room = 0
	for i in Data.ENCOUNTERS.size():
		if String(Data.ENCOUNTERS[i].get("room", "")) == (f[3] if f.size() > 3 else String(Data.WORLDS[f[0]].rooms[2])):
			n.room = i
			break
	Run.r.commission = String(Data.COMMISSIONS[f[0]][0].ruler)
	var r := Run.r
	r.stash = ["w_witch_skull", "w_stormglass_blade", "a_hauberk", "t_eel_tooth"].map(func(q): return {"id": q, "runes": []})
	r.stash[0].runes = ["r_eye"]
	r.belt = ["fl_heal", "fl_frost"]
	r.relics = ["rl_drowned_lantern", "rl_black_pearl", "rl_hourglass", "rl_whetstone_psalter"]
	r.supplies.light = 4
	r.runes = ["r_iron", "r_haste"]
	r.heroes[0].talents = ["tough", "iron_hide"]
	r.heroes[1].talents = ["sharp"]
	r.heroes[0].level = 5
	r.heroes[0].gear.trinket2 = {}
	var more := ["a_brigandine", "w_rag_poppet", "t_pearl_of_ysolde", "t_hangmans_knot", "w_cracked_retort", "a_saints_plate", "w_philosophers_still", "t_salt_pouch", "t_rosary", "a_padded_jack", "w_ash_staff", "a_shroud", "t_kings_ring"]
	if state in ["spares", "many"]:
		for q in more.slice(0, 5 if state == "spares" else 13):
			r.stash.append({"id": q, "runes": []})
	if state == "many":
		Run.meta.cleared = Data.WORLDS.keys().slice(0, 6)
		r.relics = r.relics + ["rl_almanac_page", "rl_barrow_arm_ring", "rl_field_kettle", "rl_flagellants_scourge", "rl_cartographers_needle", "rl_drum_of_the_charge"]
		r.runes = ["r_iron", "r_haste", "r_blood", "r_wrath", "r_eye", "r_salt", "r_ward", "r_thorn", "r_thorn"]
		r.belt = ["fl_heal", "fl_frost", "fl_fire"]
	if state in ["deck", "deckcard"]:
		var pool: Array = Data.CARDS.keys().filter(func(q): return String(q).begins_with(["bw_", "hx_"][1 if state == "deckcard" else 0]) and not String(q).ends_with("+") and String(Data.CARDS[q].get("rarity", "")) != "")
		r.heroes[1 if state == "deckcard" else 0].deck += pool.slice(4, 13)
	if state in ["none", "poor"]:
		r.stash = []
		r.belt = []
		r.relics = []
		r.runes = []
		r.supplies.light = 0
	if OS.get_environment("HURT") != "":
		r.heroes[0].injuries = ["broken_ribs", "festering"]
	if state == "dead":
		r.heroes[2].dead = true
	ui.show_roster()
	bag = ui.camp as BagView
	await pt(Vector2(800, 200))
	await wait(1.2)
	var tag := f[0] + "_" + state + ("_" + f[3] if f.size() > 3 else "")
	match state:
		"held", "over":
			await press_at(spot("spare", "a_hauberk"))
			await pt(Vector2(930, 760) if state == "held" else spot("slot", 1, "armor") + Vector2(20, 30))
		"hand":
			await press_at(spot("slot", 0, "trinket1"))
			await pt(spot("hero", 1))
			await wait(0.4)
			await snap(tag + "_0")
			await press_at(spot("hero", 1))
			for k in 6:
				await snap(tag + "_%d" % (k + 1))
		"handed":
			await press_at(spot("slot", 0, "trinket1"))
			await press_at(spot("slot", 1, "trinket2"))
		"off":
			await press_at(spot("slot", 3, "trinket1"))
			await pt(spot("bag") + Vector2(0, 30))
		"tell":
			await pt(spot("slot", 1, "weapon"))
		"many":
			await snap(tag)
			await press_at(spot("bag"))
			tag += "_2"
		"deck", "deckcard":
			await press_at(spot("hero", 1 if state == "deckcard" else 0))
			await wait(2.6)
			if state == "deckcard":
				await pt(Vector2(1200, 300))
		"dead":
			await pt(spot("hero", 0))
	await wait(0.7)
	await snap(tag)
