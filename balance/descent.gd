extends SceneTree
## Balance sim, layer 3: whole descents through the game's own Run code. A reference company for the chosen door (Rules
## v2, "Reference companies") walks the map, fights with SimPlanner, takes rewards, rests or upgrades at camps, fights the
## midpoint guardian and the ruler. One JSON line per descent.
## Usage: godot --headless --path . --script res://balance/descent.gd -- door=1 runs=20 party=bulwark,duelist,elementalist
##        out=/path.jsonl planner=look rules='{"vigour_per":2}'

const TALENTS = ["tough", "grit", "sharp", "steady", "iron_hide", "studied", "quick"]
# door -> [level, gear rarities, runes per hero, relics carried]
const REF = {1: [1, ["C"], 0, 0], 2: [2, ["C"], 0, 0], 3: [3, ["C"], 0, 1], 4: [4, ["C", "U"], 1, 1], 5: [4, ["C", "U"], 1, 1],
	6: [5, ["C", "U"], 1, 1], 7: [6, ["U"], 2, 1], 8: [6, ["U"], 2, 2], 9: [7, ["U"], 2, 2], 10: [8, ["U", "R"], 3, 2],
	11: [8, ["U", "R"], 3, 2], 12: [9, ["U", "R"], 3, 2], 13: [9, ["R"], 3, 2], 14: [10, ["R"], 4, 3], 15: [10, ["R"], 4, 3]}

## Build plans (Cole, 2026-11-25): a hero with a plan drafts toward it. weight 3 = core, 2 = support, 1 = filler.
## Each plan names its calling and the path it takes at level 4.
var BUILDS = {
	"thorn_wall": {"cls": "bulwark", "sub": "thornguard", "cards": {"briar_mail": 3, "barbed_plates": 3, "iron_maiden": 3, "crown_of_thorns": 2, "rose_of_iron": 3, "hedge_of_spikes": 2, "bramble_bash": 3, "blood_thorns": 2, "harvest_of_barbs": 2, "punishing_wall": 3, "rampart": 2, "iron_skin": 1, "spiked_boss": 1, "spiteful_guard": 2, "jeer": 1}},
	"iron_juggernaut": {"cls": "bulwark", "sub": "ironwarden", "cards": {"tower_of_iron": 3, "glacier_wall": 3, "body_slam": 3, "juggernaut": 3, "punish": 2, "bastions_oath": 2, "oathkeeper": 2, "rivet_strike": 2, "gatekeeper": 2, "shatterguard": 3, "stand_fast": 1, "dig_in": 1, "unbreakable": 2}},
	"tempo_blade": {"cls": "duelist", "sub": "bladedancer", "cards": {"tempo": 3, "graceful": 3, "pirouette": 3, "momentum_shift": 2, "storm_of_steel": 3, "crescendo": 3, "last_dance": 3, "dance_of_knives": 2, "tempest_feint": 2, "probe": 1, "flick": 1, "crossguard": 1, "adrenaline": 2, "killing_tempo": 1}},
	"bloodletter": {"cls": "duelist", "sub": "bloodletter", "cards": {"open_vein": 3, "bloodmist": 3, "crimson_tide": 3, "haemorrhage": 3, "death_by_cuts": 3, "exsanguinate": 3, "crimson_flourish": 2, "sanguine_frenzy": 2, "low_slice": 1, "lacerate": 2, "blood_price": 2, "leech_cut": 1, "open_arteries": 2}},
	"storm_soaker": {"cls": "alchemist", "sub": "transmuter", "cards": {"brine_tide": 3, "wet_the_wick": 3, "splash_zone": 2, "white_work": 2, "double_brew": 1, "distill": 1, "boiling_flood": 2}},
	"storm_caller": {"cls": "elementalist", "sub": "catalyst", "cards": {"storm_caller": 3, "arc_conduit": 3, "chain_lightning": 3, "feedback": 3, "reactive_shield": 2, "spark": 1, "forked_bolt": 2, "chain_reaction": 2, "catalyst_spark": 1, "downpour": 1}},
	"death_ledger": {"cls": "oracle", "sub": "augur", "cards": {"crack_of_doom": 2, "certain_doom": 3, "mass_omen": 3, "cassandra": 3, "fated_end": 3, "closed_eye": 3, "bad_tidings": 2, "doomsday_clock": 2, "stay_the_hand": 1, "apocalypse": 2}},
	"grand_curse": {"cls": "hexweaver", "sub": "doomsayer", "cards": {"plague_of_hexes": 3, "double_hex": 3, "witching_hour": 3, "death_curse": 3, "lich_mark": 2, "bitter_tongue": 2, "whispered_name": 2, "hex_bolt": 1, "unleash_all": 2, "grand_malediction": 3, "misfortune": 1, "harbinger": 2, "final_hour": 2}},
}

var level_name = "look"
var plan_of = {}   # hero key index -> build name
var attune_of = {}   # hero index -> element index it starts attuned to
var deck_of = {}     # hero index -> starting deck id ("duelist@bladedancer" in party=; 2026-12-08)
var path_of = {}     # hero index -> the path it walks ("duelist@bladedancer>executioner", "duelist@std>executioner"; 2026-12-09)
var foe_mult = 1.0
var foe_might = 0
var foe_dmg = 1.0
var random_world = false
var threat_off = false
var swap_basics = true   # swap=off: a drafted card always joins the deck (before the Basic swap, 2026-12-16)
var stats = {}
# ruler replay (2026-12-03): replay=K variants=base,res://a.json,... replays every ruler fight K times from the same
# arrival state under each enemy patch (paired: the same company, HP, deck and fight seeds for every variant), then ends
# the descent; results go to stats.replay[label]. ruler=<key> forces the Hunt's ruler instead of rotating it.
var replay_k = 0
var variants = []   # [label, patch]
var orig_enemies = {}
var orig_enc = {}     # encounter index -> its enemies list (a variant's "_enc": {"<encounter name>": [keys]})
var orig_rules = {}   # rule -> value (a variant's "_rules": {"court_breaks": true})

func arg(name: String, dflt: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with(name + "="):
			return a.substr(name.length() + 1)
	return dflt

func _init() -> void:
	# Gate 3: archetype plans come from the content build (data/archetypes.json) when it exists
	if FileAccess.file_exists("res://data/archetypes.json"):
		BUILDS = JSON.parse_string(FileAccess.get_file_as_string("res://data/archetypes.json"))
	var party: Array = arg("party", "bulwark,duelist,elementalist").split(",")
	# "elementalist:frost" sets the course a hero starts the descent attuned to (the world sweep, 2026-12-02)
	for i in party.size():
		if String(party[i]).contains("@"):   # a path starting deck: duelist@bladedancer (data/starter_decks.json)
			var p2 := String(party[i]).get_slice("@", 1)
			party[i] = String(party[i]).get_slice("@", 0)
			if p2.contains(">"):
				path_of[i] = p2.get_slice(">", 1)   # crossing: the deck's path, then the path walked
				p2 = p2.get_slice(">", 0)
			if p2 != "std":
				deck_of[i] = "%s:%s" % [String(party[i]).get_slice(":", 0), p2]
		if String(party[i]).contains(":"):
			attune_of[i] = Data.ELEMENTS.find(String(party[i]).get_slice(":", 1))
			party[i] = String(party[i]).get_slice(":", 0)
	var bl = arg("builds", "")
	if bl != "":
		party = []
		for bn in bl.split(","):
			plan_of[party.size()] = bn
			party.append(BUILDS[bn].cls)
	var door = int(arg("door", "1"))
	var runs = int(arg("runs", "10"))
	var seed0 = int(arg("seed", "100"))
	level_name = arg("planner", "look")
	foe_mult = float(arg("foe", "1.0"))
	foe_might = int(arg("might", "0"))
	foe_dmg = float(arg("dmg", "1.0"))
	random_world = arg("world", "") == "random"
	threat_off = arg("threat", "on") == "off"   # off: the old sweeps (no Threat scaling)
	swap_basics = arg("swap", "on") != "off"
	# enemies=res://balance/local/patches/x.json / cards=...: test data changes without editing data/*.json; each file maps
	# ids to the fields to replace (whole fields: an "intents" or "phases" entry replaces that field entirely)
	for which in ["enemies", "cards"]:
		if arg(which, "") != "":
			var patch = JSON.parse_string(FileAccess.get_file_as_string(arg(which, "")))
			if typeof(patch) != TYPE_DICTIONARY:
				push_error("%s patch did not parse: %s" % [which, arg(which, "")])
				continue
			var table: Dictionary = Data.ENEMIES if which == "enemies" else Data.CARDS
			for id in patch:
				for k in patch[id]:
					table[id][k] = patch[id][k]
				if which == "cards" and Data.CARDS.has(id + "+"):
					var up: Dictionary = table[id].duplicate(true)
					for k in table[id].get("up", {}):
						up[k] = table[id].up[k]
					up.name = table[id].name + "+"
					up.erase("up")
					up.base = id
					Data.CARDS[id + "+"] = up
	if arg("odds", "") != "":      # how often an event with odds of its own comes (The Empty Sickbed), next to another's 1
		for e in Run.C.events:
			if e.has("odds"):
				e.odds = {"descent": float(arg("odds", "1")), "endless": float(arg("odds", "1"))}
	var rules = JSON.parse_string(arg("rules", "{}"))
	if typeof(rules) == TYPE_DICTIONARY:
		for k in rules:
			Combat.RULES[k] = rules[k]
	replay_k = int(arg("replay", "0"))
	for p in arg("variants", "").split(",", false):
		var patch = {}
		if p != "base":
			patch = JSON.parse_string(FileAccess.get_file_as_string(p))
			if typeof(patch) != TYPE_DICTIONARY:
				push_error("variant did not parse: %s" % p)
				continue
		variants.append([p.get_file().get_basename() if p != "base" else "base", patch])
		for id in patch:
			if id == "_enc":
				for i in Data.ENCOUNTERS.size():
					if patch._enc.has(Data.ENCOUNTERS[i].name) and not orig_enc.has(i):
						orig_enc[i] = Data.ENCOUNTERS[i].enemies.duplicate()
			elif id == "_rules":
				for k in patch._rules:
					if not orig_rules.has(k):
						orig_rules[k] = Combat.RULES.get(k, null)
			elif not orig_enemies.has(id):
				orig_enemies[id] = Data.ENEMIES[id].duplicate(true)
	var outp = arg("out", "/tmp/descents.jsonl")
	SaveIO.dir = "user://sim_%d" % OS.get_process_id()
	var f = FileAccess.open(outp, FileAccess.WRITE)
	var t0 = Time.get_ticks_msec()
	for i in runs:
		var res = descent(party, door, seed0 + i * 7919)
		f.store_line(JSON.stringify(res))
		f.flush()
	f.close()
	print("done %d descents in %d ms" % [runs, Time.get_ticks_msec() - t0])
	quit()

# ------------------------------------------------------------------ the reference company
func make_company(party: Array, door: int, seed: int) -> void:
	SaveIO.remove(Run.meta_path())
	SaveIO.remove(Run.run_path())
	Run.meta_load()
	seed(seed)
	var ref: Array = REF[door]
	var ro = JSON.parse_string(arg("ref", "")) if arg("ref", "") != "" else null
	if typeof(ro) == TYPE_ARRAY:
		ref = ro   # ablation: [level, gear rarities, runes per hero, relics]
	var m: Dictionary = Run.meta
	m.roster = []
	m.party = []
	for key in party:
		var h = Abbey.make_hero(key, "", int(ref[0]))
		h.levels_seen = h.level
		var subs: Array = Data.HEROES[key].subclasses.keys()
		if h.level >= 4:
			h.subclass = subs[seed % subs.size()]
		if deck_of.has(m.roster.size()):
			h.start_deck = deck_of[m.roster.size()]
			if not m.has("decks_owned"):
				m.decks_owned = []
			m.decks_owned.append(h.start_deck)
			if h.level >= 4:
				h.subclass = String(h.start_deck).get_slice(":", 1)   # a hero who brought a path's deck walks that path
		if plan_of.has(m.roster.size()):
			h.build = plan_of[m.roster.size()]
			if h.level >= 4:
				h.subclass = BUILDS[h.build].sub
		if path_of.has(m.roster.size()):
			h.walk = path_of[m.roster.size()]
			if h.level >= 4:
				h.subclass = h.walk
		for lv in range(2, h.level + 1):
			if lv != 4:
				h.talents.append(TALENTS[(lv + seed) % TALENTS.size()])
		# gear of the door's tier, runes in its sockets
		for slot in ["weapon", "armor", "trinket1", "trinket2"]:
			var want_slot: String = "trinket" if slot.begins_with("trinket") else slot
			var cand = []
			for gid in Run.C.gear:
				var g: Dictionary = Run.C.gear[gid]
				if g.slot == want_slot and ref[1].has(g.rarity) and (g.cls == null or g.cls == key):
					cand.append(gid)
			if cand.is_empty():
				continue
			var it = {"id": cand[(seed + slot.length()) % cand.size()], "runes": []}
			var socks = int(Run.C.gear[it.id].get("sockets", 0))
			for k in min(socks, int(ref[2])):
				it.runes.append(Run.C.runes.keys()[(seed + k * 3 + slot.length()) % Run.C.runes.size()])
			h.gear[slot] = it
		if attune_of.has(m.roster.size()) and int(attune_of[m.roster.size()]) >= 0:
			h.attuned = int(attune_of[m.roster.size()])
		m.roster.append(h)
		m.party.append(h.id)
	m.wins = door - 1
	m.cleared = Data.STORY.order.slice(0, door - 1)   # progress tier: Threat follows the worlds cleared (Run.threat)
	m.carried = []
	var rl: Array = Run.C.relics.keys()
	for k in int(ref[3]):
		m.carried.append(rl[(seed + k * 5) % rl.size()])

# ------------------------------------------------------------------ one descent
func descent(party: Array, door: int, seed: int) -> Dictionary:
	make_company(party, door, seed)
	var world: String = Data.STORY.order[door - 1]
	if random_world:
		world = Data.STORY.order[(seed / 7) % 15]
	elif Data.WORLDS.has(arg("world", "")):
		world = arg("world", "")   # one world at this door's company and Threat, to compare worlds
	# the Hunt's ruler, rotated by seed so every ruler of the world is met (the game otherwise defaults the Drowned
	# Kingdom to its King); adapt=1 starts the Elementalist on that ruler's weakness, as a player who read the writ would
	var rulers: Array = Data.WORLDS[world].bosses
	var ruler: String = rulers[seed % rulers.size()]   # seeds step by 7919, so this cycles through all three
	if rulers.has(arg("ruler", "")):
		ruler = arg("ruler", "")
	if arg("adapt", "0") == "1":
		var weak := ""
		for el in Data.ENEMIES[ruler].get("resist", {}):
			if Data.ENEMIES[ruler].resist[el] == "weak":
				weak = el
		if Data.ELEMENTS.has(weak):
			for h in Run.meta.roster:
				if h.key == "elementalist":
					h.attuned = Data.ELEMENTS.find(weak)
	var err = Abbey.start_descent(arg("shape", "hunt"), world, seed)
	stats = {"door": door, "world": world, "party": party, "seed": seed, "fights": [], "camps": [], "upgrades": 0, "picked": [],
		"conj": {}, "virtues": [], "afflictions": 0, "err": err, "ruler": ruler}
	if err != "":
		return stats
	if arg("shape", "hunt") == "hunt":
		Run.r.commission = ruler
	if Endless.on():
		return endless(seed)
	walk()
	# press=on (2026-12-16): a won first descent presses on into a second, a Hunt through the door it opened (or the same
	# world's again), as a player would at the threshold; stats.first holds the first descent's result
	if arg("press", "off") == "on" and Run.can_press_on():
		stats.first = {"outcome": Run.r.outcome, "layer": Run.current_layer(), "alive": Run.living().size()}
		var ws: Array = Run.press_on_worlds()
		var w2: String = ws[-1] if not Run.door_open(ws[-1]) else world
		var rs: Array = Data.WORLDS[w2].bosses
		var perr := Run.press_on(arg("press_shape", "hunt"), w2, rs[seed % rs.size()])
		stats.second_world = w2
		if perr == "":
			walk()
	stats.outcome = Run.r.outcome if Run.r.outcome != "" else "stalled"
	stats.layer = Run.current_layer()
	stats.alive = Run.living().size()
	stats.heroes = []
	for h in Run.r.heroes:
		stats.heroes.append({"key": h.key, "level": h.level, "hp": h.hp, "max": Run.max_hp(h), "stress": h.stress, "dead": h.dead,
			"deck": h.deck.size(), "build": h.get("build", ""), "plan_cards": _plan_count(h, 1), "core_cards": _plan_count(h, 3), "aff": h.deck.filter(func(c): return String(c).begins_with("aff_") or c == "dread").size()})
	return stats

## shape=endless (2026-12-30): world after world until the company falls, or worlds=N of them are cleared. At each mark
## vow=0|1|2 swears the light, hard or grievous one, vow=mix goes round them, vow=none goes on without one (to measure the
## worlds alone). first=/next= override the worlds' lengths. stats.marks: one row a world, with how its ruler was met.
func endless(seed: int) -> Dictionary:
	stats.marks = []
	var most := int(arg("worlds", "5"))
	var len1 := int(arg("first", "0"))
	var len2 := int(arg("next", "0"))
	if len1 > 0:
		Run.r.endless.layers = len1
		Run._gen_map()
	while true:
		var f0: int = stats.fights.size()
		stats.ruler = Run.r.commission
		walk()
		var fs: Array = stats.fights.slice(f0)
		var bf: Array = fs.filter(func(x): return x.tier == "boss")
		var row := {"world": Run.r.world, "ruler": Run.r.commission, "threat": Run.r.threat, "layers": Run.layers(), "won": Run.r.outcome == "victory", "layer": Run.current_layer(),
			"met_ruler": not bf.is_empty(), "ruler_rounds": bf[0].rounds if not bf.is_empty() else 0, "ruler_hp_lost": bf[0].hp_lost if not bf.is_empty() else 0,
			"alive": Run.living().size(), "deck": 0, "up": 0, "relics": Run.r.relics.size(), "levels": Run.r.heroes.map(func(h): return h.level), "vows": Run.r.asc.duplicate()}
		for h in Run.r.heroes:
			row.deck += h.deck.size()
			row.up += h.deck.filter(func(c): return String(c).ends_with("+")).size()
		stats.marks.append(row)
		if Run.r.outcome != "victory" or stats.marks.size() >= most:
			break
		Run.r.pending = []
		Endless.reach_mark()
		var v := arg("vow", "mix")
		var i: int = (stats.marks.size() - 1 + seed) % 3 if v == "mix" or v == "none" else int(v)
		var gave: String = Endless.d().offer[i].vow
		if v == "none":
			Endless.d().offer[i].reward = {"kind": "purse"}
		if Endless.go_on(i) != "":
			break
		if v == "none":
			Run.r.asc.erase(gave)
		if len2 > 0:
			Run.r.endless.layers = len2
			Run._gen_map()
	stats.outcome = Run.r.outcome if Run.r.outcome != "" else "stalled"
	stats.worlds = stats.marks.filter(func(m): return m.won).size()
	Run.end_run()
	stats.result = Run.r.endless.result
	return stats

## One descent's map walked to its end (a second one, after pressing on, too).
func walk() -> void:
	var steps = 0
	while Run.r.outcome == "" and steps < 60:
		steps += 1
		take_rewards()
		var nx = Run.next_nodes()
		if nx.is_empty():
			break
		var n = Run.move_to(choose_node(nx))
		match n.type:
			"combat", "elite", "boss":
				if n.type == "boss" and replay_k > 0 and not variants.is_empty():
					replay_boss(n, Run.room_for(n))
					break
				fight(n, Run.room_for(n), n.type)
			"waypoint":
				guardian(n)
				if Run.r.outcome == "":
					for h in Run.living():
						h.hp = Run.max_hp(h)
			"event":
				var e = Run.event_for(n)
				for k in int(e.get("take", 0)):      # a place with things lying in it: the first ones are taken
					Run.take_thing(n, String(e.options[k].id))
				if e.has("take"):
					stats["places"] = int(stats.get("places", 0)) + 1
				for o in (e.options if not e.has("take") else []):
					if Run.option_ok(o) and not _bad_option(o):
						var res = Run.apply_option(o)
						if res.get("fight", false):
							fight(n, Run.room_for(n), "combat")
						break
			"camp":
				camp()
			"shrine":
				Run.shrine("prayer")
			"merchant":
				merchant()
			"hidden":
				Run.hidden_cache()
	take_rewards()

func _bad_option(o: Dictionary) -> bool:
	for x in o.outcome:
		if x.t == "fight":
			return true
	return false

## Route policy: rest when hurt, take elites only when healthy, otherwise prefer fights (for cards and gold).
func choose_node(nx: Array) -> String:
	var hpf = 0.0
	for h in Run.living():
		hpf += float(h.hp) / Run.max_hp(h)
	hpf /= max(1, Run.living().size())
	var best = ""
	var best_v = -999.0
	var back: Array = Run.back_nodes()
	for id in nx:
		var t: String = Run.node(id).type
		var v: float = {"combat": 3.0, "elite": 4.0 if hpf > 0.75 else -3.0, "camp": 6.0 if hpf < 0.6 else 1.0, "event": 2.0,
			"merchant": 2.0, "shrine": 1.5, "hidden": 2.5, "waypoint": 5.0, "boss": 9.0}.get(t, 0.0)
		v += float(hash(id + str(Run.r.seed)) % 100) / 1000.0
		if back.has(id):
			v -= 20.0   # walking back (2026-12-08 map change) only when nothing lies ahead; the bot pressed on before
		if v > best_v:
			best_v = v
			best = id
	return best

# ------------------------------------------------------------------ fights
func fight(n: Dictionary, idx: int, kind: String, hp_mult = 1.0) -> void:
	var enc: Dictionary = Data.ENCOUNTERS[idx]
	n.tier = "guardian" if kind == "guardian" else enc.tier
	var setup = Run.combat_setup()
	setup.enrage_from = Combat.enrage_from_for(String(n.tier))   # as in the game (run_ui._fight)
	setup.foe_hp = float(setup.foe_hp) * hp_mult * foe_mult
	setup.foe_might = int(setup.foe_might) + foe_might
	setup.foe_dmg = (1.0 if threat_off else float(setup.get("foe_dmg", 1.0))) * foe_dmg
	if threat_off:
		setup.foe_hp = float(setup.foe_hp) / Run.THREAT_HP[clamp(int(Run.r.get("threat", 0)), 0, 14)]
	if n.get("final", false):
		setup.foe_hp = float(setup.foe_hp) * 1.15   # a shape's end room, as in the game
	var s = Combat.new_state_run(setup, Run.lineup(n, idx), int(Run.r.seed) + int(Run.r.step) * 31)   # the game's own line-up
	s.sim = false
	var rounds = 0
	var actions = 0
	var hp0 = 0
	var n0: int = s.heroes.size()
	for h in s.heroes:
		hp0 += h.hp
	while s.outcome == "" and rounds < 40:
		Combat.start_round(s)
		rounds += 1
		var plan = SimPlanner.plan_round(s, level_name)
		actions += plan.size()
		for a in plan:
			if a.source == "hand":
				stats.picked.append(a.card)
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
		for ev in s.events:
			if ev.t == "reaction" and ev.text not in ["Phase 2", "Phase 3", "Phase 4", "Broken", "Executed", "Doom", "Shatter"]:
				stats.conj[ev.text] = int(stats.conj.get(ev.text, 0)) + 1
			elif ev.t == "status" and String(ev.get("text", "")).begins_with("VIRTUE"):
				stats.virtues.append(ev.text)
		if arg("logfight", "") != "" and enc.name == arg("logfight", ""):
			print("-- round %d" % rounds)
			for line in s.log:
				print("   ", line)
			for hh in s.heroes:
				print("    %s hp %d stress %d" % [hh.name, hh.hp, hh.stress])
		s.events = []
		s.log = []
	if s.outcome == "":
		s.outcome = "defeat"
	var hp1 = 0
	var dd = 0
	for h in s.heroes:
		hp1 += h.hp
		if h.get("was_dd", false):
			dd += 1
	stats.fights.append({"tier": n.tier, "name": enc.name, "rounds": rounds, "actions": actions, "won": s.outcome == "victory",
		"hp_lost": hp0 - hp1, "dd": dd, "deaths": n0 - s.heroes.size()})
	Run.after_combat(s, n)

## Ruler replay: the same arrival state, every variant, replay_k fight seeds each. Leaves Data.ENEMIES as it found it.
func replay_boss(n: Dictionary, idx: int) -> void:
	var snap_r: Dictionary = Run.r.duplicate(true)
	var snap_m: Dictionary = Run.meta.duplicate(true)
	var picked0: int = stats.picked.size()
	stats.replay = {}
	stats.arrive = []
	for h in Run.r.heroes:
		if not h.dead:
			stats.arrive.append([h.key, h.hp, Run.max_hp(h)])
	for v in variants:
		_apply_variant(v[1])
		var rows = []
		for k in replay_k:
			Run.r = snap_r.duplicate(true)
			Run.meta = snap_m.duplicate(true)
			Run.r.step = int(snap_r.get("step", 0)) + 1000 * (k + 1)   # a different fight seed per replay, the same for every variant
			n.erase("lineup")
			fight(n, idx, "boss")
			rows.append(stats.fights.pop_back())
			stats.picked.resize(picked0)
		stats.replay[v[0]] = rows
	_apply_variant({})
	Run.r = snap_r
	Run.meta = snap_m
	Run.r.outcome = "replayed"

func _apply_variant(patch: Dictionary) -> void:
	for id in orig_enemies:
		var cur: Dictionary = Data.ENEMIES[id]
		for k in cur.keys():
			if not orig_enemies[id].has(k):
				cur.erase(k)
		for k in orig_enemies[id]:
			var o = orig_enemies[id][k]
			cur[k] = o.duplicate(true) if (typeof(o) == TYPE_DICTIONARY or typeof(o) == TYPE_ARRAY) else o
	for i in orig_enc:
		Data.ENCOUNTERS[i].enemies = orig_enc[i].duplicate()
	for k in orig_rules:
		if orig_rules[k] == null:
			Combat.RULES.erase(k)
		else:
			Combat.RULES[k] = orig_rules[k]
	for id in patch:
		if id == "_enc":
			for i in orig_enc:
				if patch._enc.has(Data.ENCOUNTERS[i].name):
					Data.ENCOUNTERS[i].enemies = patch._enc[Data.ENCOUNTERS[i].name].duplicate()
			continue
		if id == "_rules":
			for k in patch._rules:
				Combat.RULES[k] = patch._rules[k]
			continue
		for k in patch[id]:
			var o = patch[id][k]
			Data.ENEMIES[id][k] = o.duplicate(true) if (typeof(o) == TYPE_DICTIONARY or typeof(o) == TYPE_ARRAY) else o

## The midpoint guardian (Rules v2, rule 20): an elite fight of this world at 1.25x HP. Legendaries do not exist yet,
## so the reward is the elite's own.
func guardian(n: Dictionary) -> void:
	var cand = []
	for i in Data.ENCOUNTERS.size():
		var e: Dictionary = Data.ENCOUNTERS[i]
		if e.tier == "elite" and e.get("world", "") == Run.r.world:
			cand.append(i)
	if cand.is_empty():
		return
	fight(n, cand[int(Run.r.seed) % cand.size()], "guardian", 1.1)   # 1.1x HP and an ally (Cole, 2026-12-02)

# ------------------------------------------------------------------ between fights
func take_rewards() -> void:
	while not Run.r.pending.is_empty():
		var p: Dictionary = Run.r.pending.pop_front()
		var h: Dictionary = Run.r.heroes[p.get("hero", 0)]
		match p.kind:
			"card":
				var ch = Run.card_choices(h)
				var pick = draft(h, ch)
				if pick != "":
					# the Basic swap (Cole, 2026-12-16): a drafted card takes a Basic card's place while one is left
					# like for like, as a player would: an attack replaces a Basic attack, a guard a Basic guard; a card
					# that does neither joins the deck (always swapping the first Basic halved the bot's clears)
					var old := _basic_to_swap(h, pick) if swap_basics else ""
					if old != "":
						Run.swap_basic(h, old, pick)
					else:
						h.deck.append(pick)
			"legendary":
				var ch = Run.legendary_choices(h)
				var plan: Dictionary = BUILDS.get(h.get("build", ""), {}).get("cards", {})
				var pick := ""
				for id in ch:
					if plan.has(id):
						pick = id
				if pick == "" and not ch.is_empty():
					pick = ch[0]
				if pick != "":
					h.deck.append(pick)
					stats["legendaries"] = stats.get("legendaries", 0) + 1
			"subclass":
				h.subclass = String(h.start_deck).get_slice(":", 1) if String(h.get("start_deck", "")) != "" else Data.HEROES[h.key].subclasses.keys()[int(Run.r.seed) % 3]
				if h.get("build", "") != "":
					h.subclass = BUILDS[h.build].sub
				if h.get("walk", "") != "":
					h.subclass = h.walk
				Run.path_taken(h)
			"talent":
				h.talents.append(TALENTS[(int(p.get("level", 2)) + int(Run.r.seed)) % TALENTS.size()])
			"relic":
				var rl = Run.relic_drop()
				if rl != "":
					Run.r.relics.append(rl)
			"upgrade":
				for i in h.deck.size():   # the Purge's hone: the first card that has an upgrade
					if Data.CARDS.has(String(h.deck[i]) + "+") and not String(h.deck[i]).ends_with("+"):
						h.deck[i] = String(h.deck[i]) + "+"
						break
			"gear":
				var it = Run.gear_drop(String(p.get("tier", "foe")))
				Run.r.stash.append(it)
				var g: Dictionary = Run.C.gear[it.id]
				for x in Run.living():
					var slot: String = "trinket1" if g.slot == "trinket" else g.slot
					if (g.cls == null or g.cls == x.key) and (x.gear[slot].is_empty() or _rank(Run.C.gear[x.gear[slot].id].rarity) < _rank(g.rarity)):
						Run.equip(x, it)
						break

func _rank(r: String) -> int:
	return {"C": 0, "U": 1, "R": 2}.get(r, 0)

## A simple drafter: the rarest offer, preferring cheap cards, and skipping commons once the deck is past 16 cards.
func draft(h: Dictionary, offers: Array) -> String:
	var best = ""
	var best_v = 0.0
	var plan: Dictionary = BUILDS.get(h.get("build", ""), {}).get("cards", {})
	for id in offers:
		var c: Dictionary = Data.CARDS[id]
		var v: float = {"C": 1.0, "U": 2.0, "R": 3.0, "X": 2.6}.get(c.rarity, 1.0) - 0.3 * max(0, int(c.cost) - 1)
		if c.rarity == "C" and h.deck.size() > 16:
			v -= 2.0
		if not plan.is_empty():
			# a hero with a plan takes plan cards first; off-plan cards only while the deck is thin
			v = 2.0 * float(plan[id]) if plan.has(id) else (v * 0.5 if h.deck.size() < 13 else -1.0)
		if v > best_v:
			best_v = v
			best = id
	return best

func _role(cid: String) -> String:
	var fx: Array = Data.CARDS[cid].get("fx", [])
	for f in fx:
		if String(f.get("t", "")) == "dmg":
			return "attack"
	for f in fx:
		if String(f.get("t", "")) in ["block", "ward", "self_block"]:
			return "guard"
	return ""

func _basic_to_swap(h: Dictionary, pick: String) -> String:
	var role := _role(pick)
	if role == "":
		return ""
	for b in Run.basics(h):
		if _role(b) == role:
			return b
	return ""

## Camp (Rules v2, rule 19): rest if the company is hurt, otherwise every hero upgrades its best card.
func camp() -> void:
	var hpf = 0.0
	for h in Run.living():
		hpf += float(h.hp) / Run.max_hp(h)
	hpf /= max(1, Run.living().size())
	if hpf < 0.7:
		Run.field_camp("rest")
		stats.camps.append("rest")
	else:
		for h in Run.living():
			upgrade_one(h)
		stats.camps.append("upgrade")

func upgrade_one(h: Dictionary) -> bool:
	var best = -1
	var best_v = -1.0
	for i in h.deck.size():
		var id: String = h.deck[i]
		if id.ends_with("+") or not Data.CARDS.has(id + "+"):
			continue
		var v: float = {"C": 1.0, "U": 2.0, "R": 3.0, "X": 2.5, "S": 0.5}.get(Data.CARDS[id].rarity, 0.5)
		if v > best_v:
			best_v = v
			best = i
	if best < 0:
		return false
	h.deck[best] = h.deck[best] + "+"
	stats.upgrades += 1
	return true

## Merchant: buy upgrades at 60 gold while the purse allows (one per hero).
func merchant() -> void:
	for h in Run.living():
		if Run.r.gold >= 60 and upgrade_one(h):
			Run.r.gold -= 60

## Cards from the hero's plan in its deck at the end: weight >= w (3 = core only).
func _plan_count(h: Dictionary, w: int) -> int:
	var plan: Dictionary = BUILDS.get(h.get("build", ""), {}).get("cards", {})
	var n := 0
	for c in h.deck:
		if int(plan.get(String(c).trim_suffix("+"), 0)) >= w:
			n += 1
	return n
