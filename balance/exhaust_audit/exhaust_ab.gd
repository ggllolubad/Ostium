extends SceneTree
## A/B for the exhaust power audit: the same parties and fights with four exhaust-update cards added to each hero's
## starting deck, or four matched ordinary cards. usage: -- variant=exhaust|plain party=P1 step=4 seeds=2 out=/path.jsonl
func arg(name: String, dflt: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with(name + "="):
			return a.substr(name.length() + 1)
	return dflt

func _init() -> void:
	var cfg: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(arg("picks", "res://balance/exhaust_audit/picks.json")))
	var variant := arg("variant", "exhaust")
	var pk := arg("party", "P1")
	var party: Array = cfg.parties[pk]
	var step := int(arg("step", "4"))
	var seeds := int(arg("seeds", "2"))
	var f := FileAccess.open(arg("out", "/tmp/ab.jsonl"), FileAccess.WRITE)
	var t0 := Time.get_ticks_msec()
	var n := 0
	for ei in range(0, Data.ENCOUNTERS.size(), step):
		var enc: Dictionary = Data.ENCOUNTERS[ei]
		for sd in seeds:
			var s := Combat.new_state(party, enc.enemies, 1000 + sd * 7919 + ei)
			s.sim = true
			var added := {}
			for h in s.heroes:
				var extra: Array = cfg.picks["%s:%s" % [pk, h.key]][variant]
				for id in extra:
					added[id] = true
				h.deck = h.deck + extra
				h.draw = h.deck.duplicate()
				Combat._shuffle(s, h.draw)
			var rounds := 0
			var plays := {}
			var burnt := 0
			while s.outcome == "" and rounds < 30:
				Combat.start_round(s)
				rounds += 1
				var plan = SimPlanner.plan_round(s, "look")
				for a in plan:
					if added.has(a.card):
						plays[a.card] = int(plays.get(a.card, 0)) + 1
				Combat.commit_cards(s, plan)
				for a in Combat.order_plan(s, plan):
					Combat.resolve_player_action(s, a)
					if s.outcome != "":
						break
				if s.outcome == "":
					Combat.resolve_echoes(s)
				for id in s.enemy_queue.duplicate():
					if s.outcome != "":
						break
					Combat.resolve_enemy_action(s, id)
				Combat.end_round(s)
			var hp := 0.0
			var mx := 0.0
			var ex := 0
			var curses := 0
			for h in s.heroes:
				hp += max(0, int(h.hp))
				mx += int(h.max_hp)
				ex += h.exhaust.size()
				for pl in ["draw", "discard", "hand", "exhaust"]:
					for cid in h[pl]:
						if Data.CARDS.get(cid, {}).get("kw", []).has("Unplayable"):
							curses += 1
			f.store_line(JSON.stringify({"enc": ei, "tier": enc.tier, "seed": sd, "outcome": s.outcome if s.outcome != "" else "timeout",
				"rounds": rounds, "alive": s.heroes.size(), "hp_left": hp / mx, "exhausted": ex, "curses": curses, "plays": plays}))
			n += 1
	f.close()
	print("done %d fights in %d ms" % [n, Time.get_ticks_msec() - t0])
	quit()
