extends SceneTree
## The crypt with the balance bots: every fight in order, full health between, no spoils taken (the worst case).
func _init() -> void:
	for lv in ["casual", "look"]:
		for i in Data.CRYPT.fights.size():
			var f: Dictionary = Data.CRYPT.fights[i]
			var won := 0; var rn := 0.0; var lost := 0.0; var dead := 0.0; var acts := 0.0; var mx := 0
			var N := 24
			for sd in N:
				var keys := []
				for o in f.enemies: keys.append(o.key)
				var s = Combat.new_state(["bulwark", "duelist", "elementalist"], keys, 4000 + i * 17 + sd * 131)
				s.no_enrage = true
				s.sim = false
				s.foe_dmg = float(f.get("dmg", 0.6))
				for j in s.enemies.size():
					s.enemies[j].max_hp = int(f.enemies[j].hp); s.enemies[j].hp = int(f.enemies[j].hp)
				var hp0 := 0
				for h in s.heroes: hp0 += h.hp
				var r := 0
				while s.outcome == "" and r < 40:
					Combat.start_round(s); r += 1
					var plan = SimPlanner.plan_round(s, lv)
					acts += plan.size()
					Combat.commit_cards(s, plan)
					for a in Combat.order_plan(s, plan):
						Combat.resolve_player_action(s, a)
						if s.outcome != "": break
					if s.outcome == "": Combat.resolve_echoes(s)
					for id in s.enemy_queue.duplicate():
						if s.outcome != "": break
						Combat.resolve_enemy_action(s, id)
					Combat.end_round(s)
				var hp1 := 0
				for h in s.heroes: hp1 += h.hp
				won += int(s.outcome == "victory"); rn += r; lost += hp0 - hp1; dead += 3 - s.heroes.size(); mx = max(mx, r)
			print("%s fight %d %s: won %d/%d, rounds %.1f (most %d), cards %.0f, hp lost %.0f, deaths %.2f" % [lv, i + 1, f.name, won, N, rn / N, mx, acts / N, lost / N, dead / N])
	quit()
