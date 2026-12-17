extends SceneTree
# Usage: godot --path . --script res://tests/shot.gd -- <mode> <out.png>
func _initialize() -> void:
	SaveIO.dir = "user://test_saves"
	var args := OS.get_cmdline_user_args()
	var mode: String = args[0] if args.size() > 0 else "combat"
	var out: String = args[1] if args.size() > 1 else "/tmp/shot.png"
	root.size = Vector2i(1600, 1000)
	if OS.get_environment("SHOT_SIZE") != "":   # e.g. 1920x1080: a screen of another shape (scripts/stage.gd)
		var wh := OS.get_environment("SHOT_SIZE").split("x")
		root.size = Vector2i(int(wh[0]), int(wh[1]))
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await process_frame
	if OS.get_environment("NOLESSONS") != "":
		Tutor.quiet = true   # store-page shots: no lesson boxes
	if mode == "garth" or mode == "guest":
		# the Abbey with the company's current figures; GUEST leaves the third hero in the guesthouse
		SaveIO.remove(Run.meta_path())
		Run.meta_load()
		if mode == "guest" and Run.meta.party.size() > 2:
			Run.meta.party = Run.meta.party.slice(0, 2)
			Run.meta_save()
		m.hub.visible = true
		if m.hub.title_ui:
			m.hub.title_ui.queue_free()
			m.hub.title_ui = null
		m.hub._set_pan(0.0)
		m.hub.hud.visible = true
		if mode == "garth":
			m.hub.show_garth()
		else:
			m.hub.show_room("guesthouse")
		for k in 30:
			await process_frame
		root.get_texture().get_image().save_png(out)
		print("saved ", out)
		quit()
		return
	if mode.begins_with("crypt"):
		# the crypt beneath the church: crypt1..crypt4 a fight (crypt2sunk: the grub holding Block), cryptoffer the Abbot's offer
		SaveIO.remove(Run.meta_path())
		Run.meta_load()
		if m.hub.title_ui:
			m.hub.title_ui.queue_free()
			m.hub.title_ui = null
		if mode == "cryptoffer":
			m.hub.visible = false
			m.open_church()
			for k in 4:
				await process_frame
			if not m.run_ui.crypt_offer_open:
				m.run_ui._crypt_offer()
		else:
			if OS.get_environment("LESSONS") == "":
				Tutor.set_enabled(false)   # the room and its foes, without the lesson's box over them
			m.hub.visible = false
			m.start_crypt()
			var n := int(mode.substr(5, 1)) - 1
			while m.crypt_pos < n:
				m.crypt_pos += 1
				m._start_crypt_fight()
			if mode.ends_with("sunk"):
				for en in m.s.enemies:
					if en.key == "ossuary_grub":
						en.block = 6
				m.refresh_all()
		for k in 40:
			await process_frame
		root.get_texture().get_image().save_png(out)
		print("saved ", out)
		quit()
		return
	if mode == "title":
		# the title screen as a player first sees it, after the fade-in
		for k in 150:
			await process_frame
		if OS.get_environment("PAN") != "":   # the view part way down from the sky (0 is the yard)
			m.hub._set_pan(float(OS.get_environment("PAN")))
			if m.hub.title_ui:
				m.hub.title_ui.visible = false
			for k in 4:
				await process_frame
		root.get_texture().get_image().save_png(out)
		print("saved ", out)
		quit()
		return
	if mode == "hub":
		# ROAD=n: the first n worlds on the road are cleared (in the test save folder, removed afterwards)
		var n := int(OS.get_environment("ROAD")) if OS.get_environment("ROAD") != "" else 4
		var order: Array = Data.STORY.order
		Run.meta = {"ostia": 412, "unlocked": [], "wins": n, "runs": n, "best_depth": 7, "doors": order.slice(0, min(n + 1, 15)), "cleared": order.slice(0, n), "crypt_offered": true}
		Run.meta_save()
		m.run_ui.hub_world = order[min(n, 14)]
		m.hub.visible = false
		m.run_ui.visible = true
		m.run_ui.show_hub()
		await process_frame
		await process_frame
		SaveIO.remove(Run.meta_path())
	elif mode == "map" or mode == "map2" or mode == "camp" or mode == "sub" or mode == "prepare" or mode == "victory" or mode == "spoils" or mode == "legend" or mode == "makeroom" or mode == "threshold" or mode == "scr":
		m.hub.visible = false
		m.run_ui.visible = true
		m.run_ui.hub_world = OS.get_environment("WORLD") if OS.get_environment("WORLD") != "" else "drowned"
		SaveIO.remove(Run.meta_path())   # a fresh abbey: the starting company
		Run.meta_load()
		if mode == "prepare":
			m.run_ui.show_prepare()
		else:
			var coms: Array = Data.COMMISSIONS.get(m.run_ui.hub_world, [])
			if not coms.is_empty():
				m.run_ui.hub_commission = coms[0].ruler
			m.run_ui._begin_run()
		for k in 6:
			await process_frame
		if mode == "map2":
			# a company four rooms in, with light spent on scouting: walked roads, rings, the ruler at the end
			for step in 4:
				var nx: Array = Run.next_nodes().filter(func(id): return not Run.back_nodes().has(id))   # forward only
				Run.move_to(nx[step % nx.size()])
			Run.r.resolving = ""
			Run.r.pending = []
			Run.r.supplies.light += 1
			Run.scout()
			Run.scout()
			if OS.get_environment("REVEAL") != "":
				for nid in Run.r.map.nodes:
					Run.r.map.nodes[nid].revealed = true
			m.run_ui.show_map()
			for k in 4:
				await process_frame
		if mode == "scr":
			# any run screen by name, with a little of everything to show
			var ui = m.run_ui
			Run.r.gold = 240
			Run.r.runes = Run.C.runes.keys().slice(0, 2)
			Run.r.heroes[1].injuries = [Run.C.injuries.keys()[0]]
			Run.r.heroes[0].hp = int(Run.max_hp(Run.r.heroes[0]) * 0.6)
			Run.r.heroes[2].stress = 45
			var n: Dictionary = Run.node(Run.next_nodes()[0])
			if OS.get_environment("EVENT") != "":   # a named event, e.g. to check its picture
				n.event = OS.get_environment("EVENT")
			match OS.get_environment("SCR"):
				"event": ui.show_event(n)
				"resolve":
					var e := Run.event_for(n)
					ui._resolve_option(n, e.options[0])
				"merchant": ui.show_merchant()
				"removal":
					if OS.get_environment("BIGDECK") != "":   # a long descent's decks: n different cards each
						for h in Run.r.heroes:
							var pool: Array = Data.pool(h.key)
							h.deck = pool.slice(0, int(OS.get_environment("BIGDECK")))
					ui._pick_removal(50, ui.show_map)
					if OS.get_environment("HOVER") != "":   # the magnifier on the nth card
						var k := 0
						for c in ui.screen.get_children():
							if c is UiCard:
								if k == int(OS.get_environment("HOVER")):
									c.mouse_entered.emit()
									break
								k += 1
				"shrine": ui.show_shrine()
				"shrineact":   # SHRINE=blood|fear|prayer[:seconds]: the shrine with that act played that long in (2026-12-16)
					Run.r.gold = max(int(Run.r.gold), 60)
					ui.show_shrine()
					await process_frame
					var sa := OS.get_environment("SHRINE")
					ui._shrine_acts[sa.get_slice(":", 0)].call()
					await create_timer(float(sa.get_slice(":", 1)) if sa.contains(":") else 4.0).timeout
				"cache":   # a hidden cache, before and after prying it open (CACHE=open) (2026-12-16)
					Run.r.supplies.tools = 2
					n.type = "hidden"
					if OS.get_environment("CACHE") == "open":
						n.cache_spoils = {"text": Run.hidden_cache(), "gains": Run.gains.duplicate(true)}
					ui.show_cache(n)
					if OS.get_environment("CACHE").begins_with("pry"):   # CACHE=pry:0.9 shoots the pry that long in
						await process_frame
						ui._cache_pry_cb.call()
						await create_timer(float(OS.get_environment("CACHE").get_slice(":", 1))).timeout
				"resolvegift":   # an event choice that gives a relic, gear and gold, laid out as objects (2026-12-16)
					ui._resolve_option(n, {"label": "Take it", "after": "You take what the dead no longer need.",
						"outcome": [{"t": "relic"}, {"t": "gear"}, {"t": "gold", "n": 30}, {"t": "stress", "n": 5, "who": "all"}]})
				"waypoint": ui.show_waypoint()
				"fieldcamp": ui.show_field_camp()
				"upgrade": ui._pick_upgrade(Run.r.heroes[0], ui.show_map)
				"forge": ui.show_forge()
				"relic", "gear", "rune", "talent", "remove":
					var p := {"kind": OS.get_environment("SCR"), "hero": 0, "level": 5}
					Run.r.pending.append(p)
					ui.show_reward()
				"demoend":   # the browser demo's last screen (run with -- scr out.png --demo)
					Run.r.outcome = "victory"
					Run.r.opened = ["rime"]
					ui.show_end()
				"rulerspoils":   # a ruler slain with spoils queued: the map shows them before the end screen
					Run.r.outcome = "victory"
					Run.r.pending = [{"kind": "relic"}]
					ui.show_map()
				"endwin":   # a ruler slain: the spoils are paid first, then the end screen with the hoard's relic
					Run.r.outcome = "victory"
					ui.show_end()
				"end":
					Run.r.outcome = "defeat"
					Run.r.heroes[2].dead = true
					ui.show_end()
				"roster": ui.show_roster()
				"map": ui.show_map()
		if mode == "camp":
			m.run_ui.show_waypoint()
		if mode == "sub":
			Run.r.pending.append({"kind": "subclass", "hero": 0})
			m.run_ui.show_reward()
		if mode == "victory":
			var hs := []
			for i in Run.r.heroes.size():
				if i == 2:
					continue   # one falls, to show the dead column
				var h: Dictionary = Run.r.heroes[i]
				hs.append({"run_index": i, "hp": Run.max_hp(h) - 7 * (i + 1), "stress": 20 + 15 * i, "resolve": 0, "discard": [], "draw": [], "hand": [], "exhaust": [], "deaths_door": i == 1, "id": "h%d" % i})
			Run.move_to(Run.next_nodes()[0])
			m.run_ui.after_fight({"outcome": "victory", "heroes": hs, "enemies": [], "belt": [], "round": 4, "log": []})
		if mode == "spoils" or mode == "legend":
			Run.r.pending.append({"kind": "legendary" if mode == "legend" else "card", "hero": 0})
			m.run_ui.show_reward()
		if mode == "threshold":   # a won Hunt: home, or press on (2026-12-16)
			Run.r.outcome = "victory"
			Run.r.pending = []
			Run.r.heroes[1].hp = int(Run.r.heroes[1].hp) - 14
			Run.r.heroes[2].stress = 62
			m.run_ui.show_map()
		if mode == "makeroom":   # the Basic swap (2026-12-16): which Basic gives way to the card taken
			var ch := Run.card_choices(Run.r.heroes[0])
			Run.r.pending.append({"kind": "swap", "hero": 0, "card": ch[0], "picks": ch, "from": "card"})
			m.run_ui.show_reward()
	elif mode != "menu":
		if OS.get_environment("PARTY") != "":
			m.party = Array(OS.get_environment("PARTY").split(","))
		var enc_i := int(OS.get_environment("ENC")) if OS.get_environment("ENC") != "" else 3
		if OS.get_environment("ROOM") != "":   # any room by name, behind the encounter's foes (e.g. the crypt rooms)
			Data.ENCOUNTERS[enc_i]["room"] = OS.get_environment("ROOM")
		m._start_encounter(enc_i)
		m.hub.visible = false
		for k in 20:
			await process_frame
		if mode == "effects":
			# a spread of active effects on heroes and foes, to check the chips above the heads
			var h = m.s.heroes
			var e = m.s.enemies
			h[0].block = 9; h[0].st.bleed = 3; h[0].st.mark = 1; h[0].ward = 2
			h[1].st.stun = 1; h[1].elements.frost = 2; h[1].st.might = 2
			h[-1].st.regen = 3
			h[2].cryo = 4
			m.s.hazards.hero[2] = 3
			for en in e:
				en.elements.fire = 3; en.st.vulnerable = 2; en.st.hex = 4
			e[0].st.thorns = 2; e[0].st.might = 1; e[0].block = 12; e[0].st.taunt = 1; e[0].elements.toxin = 5
			m.refresh_all()
			for k in 6:
				await process_frame
		if mode == "scars":
			# a hero carrying Scars with two cards that read them in hand: each says how many (2026-12-09)
			var hs = m.s.heroes
			hs[0].scars = 14
			hs[0].hand = ["bw_scar_tissue", "bw_toll_of_the_tower", "bw_brace"] + hs[0].hand.slice(0, 1)
			m.set_active(hs[0].id)
			m.refresh_all()
			for k in 6:
				await process_frame
		if mode == "rider" or mode == "paths":
			# a Pactbound with its path's longest rider on the cards of its path (2026-12-09), or the paths glossary
			var hs = m.s.heroes
			var hx = null
			for u in hs:
				if u.key == "hexweaver":
					hx = u
			if hx == null:
				hx = hs[0]
			hx.path = "pactbound"
			hx.level = 4
			hx.rider_paths = ["pactbound"]
			hx.hand = ["martyrs_pin", "spite", "blood_price", "knotted_cord", "take_the_rot"]
			m.set_active(hx.id)
			m.refresh_all()
			if mode == "paths":
				m._toggle_paths()
			for k in 6:
				await process_frame
		if mode == "settings":
			m._open_settings()   # the settings sheet over a fight (its Settings button, or Esc)
		if mode == "combat" or mode == "target" or mode == "detail" or mode == "ordo" or mode == "ordolong":
			var h = m.s.heroes
			var e = m.s.enemies
			m.set_active(h[2].id)
			m.on_card_clicked(h[2].id, 0)
			if not m.targeting.is_empty():
				m.on_unit_clicked(m.valid_targets[0])
			m.set_active(h[0].id)
			m.on_card_clicked(h[0].id, 0)
			if not m.targeting.is_empty():
				m.on_unit_clicked(m.valid_targets[0])
			m.set_active(h[1].id)
			if mode == "ordolong":
				# a long chain: the strip must fit it without running into the foes
				while m.plan.size() < 11:
					m.plan.append(m.plan[m.plan.size() % 2].duplicate())
				m.refresh_all()
				for k in 5:
					await process_frame
			if mode == "ordo" or mode == "ordolong":
				m.ordo_strip = null   # the test has no mouse resting on the strip; keep the view open for the shot
				m._show_ordo_full()
				for k in 10:
					await process_frame
			if mode == "detail":
				m.highlight_slot(0, true)
				for c in m.hand_layer.get_children():
					if c is UiCard:
						c._notification(Control.NOTIFICATION_MOUSE_ENTER)
						break
				for k in 15:
					await process_frame
			if mode == "target":
				m.on_card_clicked(h[1].id, 0)
			if OS.get_environment("FXLIGHT") != "":
				# an element bursting on the first foe, caught as its light is up (the effects' lights, 2026-12-07)
				var v = m.unit_views.get(e[0].id)
				if v != null:
					Vfx.element(m.fx_layer, v.position + v.body_point(), OS.get_environment("FXLIGHT"), true)
					var t0 := Time.get_ticks_msec()
					while Time.get_ticks_msec() - t0 < 120:
						await process_frame
					root.get_texture().get_image().save_png(out)
					print("saved ", out)
					quit()
					return
		if mode == "leave":
			m._leave()
			m.open_church()
			for k in 4:
				await process_frame
		if mode == "resolve":
			m.on_card_clicked(m.s.heroes[0].id, 0)
			if not m.targeting.is_empty():
				m.on_unit_clicked(m.valid_targets[0])
			m._commit()
			for i in 600:
				await process_frame
				if not m.resolving: break
	if mode == "anim":
		m._start_encounter(3)
		for i in 5:
			await process_frame
		var h = m.s.heroes
		for hi in [0, 2]:
			m.set_active(h[hi].id)
			for ci in h[hi].hand.size():
				var before: int = m.plan.size()
				m.on_card_clicked(h[hi].id, ci)
				if not m.targeting.is_empty():
					m.on_unit_clicked(m.valid_targets[0])
				if m.plan.size() > before:
					break
		m._commit()
		var shots := []
		var t0 := Time.get_ticks_msec()
		for k in 9:
			while Time.get_ticks_msec() - t0 < 200 + k * 160:
				await process_frame
			shots.append(root.get_texture().get_image())
		var strip := Image.create(800 * 3, 500 * 3, false, Image.FORMAT_RGBA8)
		for k in 9:
			var im: Image = shots[k]
			im.resize(800, 500)
			strip.blit_rect(im, Rect2i(0, 0, 800, 500), Vector2i((k % 3) * 800, int(k / 3) * 500))
		strip.save_png(out)
		print("saved ", out)
		quit()
		return
	for i in (int(OS.get_environment("SHOT_FRAMES")) if OS.get_environment("SHOT_FRAMES") != "" else 30):
		await process_frame
	var img := root.get_texture().get_image()
	img.save_png(out)
	print("saved ", out)
	quit()

