extends "res://tests/camp_shot.gd"
## The nine weapons and four relics of 2026-12-24 wherever gear is seen, out of the running game:
##   godot --path . --script res://tests/new_gear_shot.gd -- <out dir> <case> [case ...]
## case: merchant:<w>,<w>,<w>:<relic> | bag:<party>:<spare ids>[:held] | forge:<calling>:<weapon> | floor:<room>:<w>,<w>:<relic> | smithy | almonry | guesthouse | sacristy
const THREE := ["billman", "pursuivant", "vessel"]
const ALL := ["w_hedge_bill", "w_long_bill", "w_gate_hook", "w_worm_eaten_arbalest", "w_horn_bow", "w_witch_finders_bow", "w_tin_ewer", "w_chrism_jar", "w_empty_monstrance"]
const REL := ["rl_boarding_grapnel", "rl_eel_spear", "rl_windlass_crank", "rl_splintered_pavise"]
const RARES := {"billman": "w_gate_hook", "pursuivant": "w_witch_finders_bow", "vessel": "w_empty_monstrance"}

func things(l: Array) -> Array:
	return l.map(func(i): return {"id": i, "runes": []})

func arm(own := RARES, runes := true) -> void:
	for h in Run.r.heroes:
		if own.has(h.key):
			h.gear.weapon = {"id": own[h.key], "runes": ["r_wrath"] if runes and int(Run.C.gear[own[h.key]].sockets) > 0 else []}

func shoot(c: String) -> void:
	var f := c.split(":")
	var ui: RunUI = m.run_ui
	if f[0] in ["smithy", "almonry", "guesthouse", "sacristy"]:
		await table(f[0])
		return
	await set_up("drowned", f[1] if f[0] == "bag" else (f[1] + ",bulwark,hexweaver" if f[0] == "forge" else "billman,pursuivant,vessel"))
	arm({} if f[0] == "bag" and f.size() > 3 and f[3] == "held" else RARES)
	Run.r.relics = REL.slice(0, 4) if f[0] == "bag" else []
	Run.move_to(Run.next_nodes()[0])
	var n: Dictionary = Run.node(Run.r.at)
	match f[0]:
		"merchant":
			n.type = "merchant"
			n.erase("stock")
			Run.r.gold = 380
			var st: Dictionary = Run.merchant_stock()
			var w := f[1].split(",")
			for i in 3:
				st.gear[i].item.id = w[i]
				st.gear[i].price = {"C": 50, "U": 85, "R": 140}[Run.C.gear[w[i]].rarity]
			st.relic = {"id": f[2], "price": 120}
			ui.show_merchant()
			await wait(2.6)
			await snap("merchant_" + w[0])
		"bag":
			n.type = "waypoint"
			Run.r.resolving = Run.r.at
			Run.r.stash = things(Array(f[2].split(",")))
			Run.r.belt = ["fl_heal"]
			ui.show_roster()
			await wait(1.6)
			await snap("bag_" + String(Run.r.stash[0].id))
			if f.size() > 3:
				var bag := ui.camp as BagView
				for q in bag.aims.duplicate():
					if q.kind == "spare":
						q.btn.pressed.emit()
						break
				await wait(0.3)
				bag._ptr = bag.aims.filter(func(q): return q.kind == "slot" and q.hero == 0 and q.slot == "weapon")[0].rect.get_center()
				await wait(0.7)
				await snap("bag_held_" + String(Run.r.stash[0].id))
		"forge":
			n.type = "camp"
			Run.r.resolving = Run.r.at
			arm({f[1]: f[2]})
			ui.show_forge()
			await wait(1.6)
			await snap("forge_" + f[2])
		"floor":
			for i in Data.ENCOUNTERS.size():
				if String(Data.ENCOUNTERS[i].get("room", "")) == f[1]:
					n.room = i
					break
			n.type = "combat"
			n.tier = "foe"
			ui._fight(n)
			await wait(3.0)
			var s: Dictionary = m.s
			for e in s.enemies.duplicate():
				if m.unit_views.has(e.id):
					m.unit_views[e.id].queue_free()
					m.unit_views.erase(e.id)
			s.enemies = []
			s.outcome = "victory"
			m.refresh_all()
			Run.shape()["gear_chance"] = 0.0
			Run.shape()["rune_chance"] = 0.0
			var add := things(Array(f[2].split(",")))
			Run.r.pending = add.map(func(it): return {"kind": "gear", "it": it, "id": it.id}) + ([{"kind": "relic", "id": f[3]}] if f.size() > 3 else [])
			ui.after_fight(s)
			await wait(3.4)
			await snap("floor_%s_%s" % [f[1], add[0].id])

func table(shop: String) -> void:
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.meta_load()
	Run.r = {}
	var d: Dictionary = Run.meta
	d.tutor_off = true
	d.crypt_offered = true
	d.panels_seen = [shop]
	d.ostia = 186
	d.unlocked = d.get("unlocked", []) + THREE
	d.roster = []
	for i in 3:
		d.roster.append(Abbey.make_hero(THREE[i], "Faith"))
		d.roster[i].gear.weapon = {"id": RARES[THREE[i]], "runes": ["r_wrath"]}
	d.roster[0].gear.armor = {"id": "a_brigandine", "runes": []}
	d.armoury = things(["w_long_bill", "w_horn_bow", "w_chrism_jar", "w_hedge_bill", "w_worm_eaten_arbalest", "w_tin_ewer", "w_templar_hammer", "a_hauberk"])
	d.stock.gear = things(["w_gate_hook", "w_witch_finders_bow", "w_empty_monstrance", "w_long_bill", "w_brass_alembic"]).map(func(it): return {"item": it, "price": Abbey.gear_price(it)})
	d.stock.relics = [{"id": REL[1], "price": 71}, {"id": REL[3], "price": 88}]
	for q in REL + ["rl_tithe_penny", "rl_alms_dish", "rl_scrying_bowl", "rl_hourglass", "rl_iron_hinge"]:
		d.relics[q] = "known"
	d.carried = [REL[0]]
	Abbey.save()
	m.run_ui.visible = false
	m.hub.visible = true
	if m.hub.title_ui != null:
		m.hub.title_ui.queue_free()
		m.hub.title_ui = null
	m.hub.enter()
	m.hub.show_room(shop)
	await wait(0.6)
	m.hub.open_panel(shop)
	await wait(0.2)
	m.hub.panel._arrive()
	await wait(0.8)
	await snap("table_" + shop)
	if shop == "smithy":
		for q in ["w_long_bill", "w_horn_bow", "w_chrism_jar"]:
			for w in m.hub.panel.goods_now if "goods_now" in m.hub.panel else []:
				pass
		await wait(0.1)
	m.hub.close_panel()
	await wait(1.4)
	m.hub.visible = false
