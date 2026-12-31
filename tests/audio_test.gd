extends SceneTree
# The Audio director: the event inventory loads, fallbacks resolve, buses and world spaces apply, rendered sounds
# play, Buttons get their sounds, and a real fight's events reach the director with the ids the pipeline expects.
# Usage: godot --headless --path . --script res://tests/audio_test.gd

var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func wait(n := 3) -> void:
	for i in n:
		await process_frame

func _initialize() -> void:
	await wait(2)
	var A = root.get_node_or_null("Audio")
	ok(A != null, "Audio autoload present")
	if A == null:
		quit(1)
		return
	ok(A.events.size() > 1000, "inventory loaded (%d events)" % A.events.size())
	ok(A.creatures.size() == Data.ENEMIES.size(), "every creature has a voice family")
	for b in ["Music", "Ambience", "UI", "World", "SFX", "Voice"]:
		ok(AudioServer.get_bus_index(b) != -1, "bus " + b)
	ok(AudioServer.get_bus_send(AudioServer.get_bus_index("SFX")) == "World", "SFX sends through World")
	A.set_world("drowned")
	var rv: AudioEffectReverb = AudioServer.get_bus_effect(AudioServer.get_bus_index("World"), 0)
	ok(is_equal_approx(rv.room_size, float(A.worlds.drowned.room)), "world space applied (drowned reverb)")
	# fallbacks
	ok(A.resolve("hit.physical").get("id", "") == "hit.fist", "generic physical hit falls back to the fist")
	for wc in ["fist", "hammer", "staff", "crush", "sword", "axe", "swarm", "dagger", "bite", "claw", "lash", "tentacle", "blocked", "spear", "pincer"]:
		var hit: Dictionary = A.resolve("hit." + wc)
		ok(hit.get("id", "") == "hit." + wc and hit.files.size() >= 2, "hit.%s has its own sounds, and several of them" % wc)
	ok(A.weapons.values().all(func(w): return A.events.has("hit." + w) and A.has_sound("hit." + w)), "every fighter's kind of hit is heard")
	ok(A.weapon_of("bulwark") == "hammer" and A.weapon_of("duelist") == "dagger" and A.weapon_of("billman") == "axe", "heroes strike with what they carry")
	ok(A.weapon_of("duelist__no_such_sub") == "dagger", "a subclass rig falls back to its calling's weapon")
	# the two later callings have the same set of sounds as the first seven, and their weapons' own on top (2026-12-25)
	for c in ["alchemist", "bulwark", "duelist", "elementalist", "hexweaver", "oracle", "vessel", "billman", "pursuivant"]:
		ok(A.hero_voices.has(c) and A.weapons.has(c), "%s has a voice and a weapon" % c)
		ok(A.hero_voice(c + "__any") == c and ["attack", "hurt"].all(func(p): return A.resolve("voice.%s.%s" % [c, p]).get("id", "") == "voice.%s.%s" % [c, p]), "%s strikes and is hurt in a voice of their own" % c)
		ok(["cast", "death"].all(func(p): return A.has_sound("voice.%s.%s" % [c, p])), "%s is heard casting and dying" % c)
	ok(Data.CARDS.keys().all(func(k): return A.resolve("card." + String(k).trim_suffix("+")).get("id", "") == "card.play"), "every card played has the one shared sound, upgraded ones too")
	for id in ["act.bill", "act.hook", "act.bolt", "hit.bill", "hit.bolt", "armor.break", "status.spanned", "confess"]:
		ok(A.resolve(id).get("id", "") == id, "%s has its own sound" % id)
	for c in ["billman", "pursuivant"]:
		var set_d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/motions/hero_%s.json" % c))
		ok(load("res://scripts/main.gd").CLIP_SOUNDS[c].keys().all(func(k): return set_d.has(k)), "%s: every motion with its own sound exists" % c)
	ok(A.weapon_of("crab") == "pincer" and A.weapon_of("magma_hound") == "bite" and A.weapon_of("crypt_rats") == "swarm", "creatures strike with pincers, jaws and swarms")
	ok(Data.ENEMIES.keys().all(func(k): return A.weapons.has(k)), "every creature has a weapon class")
	for el in Data.ELEMENTS:
		for part in ["cast", "travel", "hit"]:
			ok(A.resolve(part + "." + el).get("id", "") == part + "." + el, "%s.%s has its own sound" % [part, el])
	for k in Data.REACTIONS:
		ok(A.resolve("conj." + k).get("id", "") == "conj." + k, "%s has its own sound" % Data.REACTIONS[k].name)
	ok(A.resolve("no.such.event").is_empty(), "unknown id is silent")
	# every shop, stop, elite and ruler has its own music id, and falls back until its piece exists
	var rulers := Data.ENEMIES.keys().filter(func(k): return String(Data.ENEMIES[k].get("tier", "")) == "boss")
	ok(rulers.all(func(k): return A.events.has("mus.ruler." + k)), "every ruler has a music id (%d)" % rulers.size())
	ok(rulers.all(func(k): return not A.resolve("mus.ruler." + k).is_empty()), "every ruler's music resolves")
	for p in ["event", "merchant", "shrine", "camp"]:
		ok(not A.resolve("mus.%s.drowned" % p).is_empty(), "mus.%s.drowned resolves" % p)
	ok(not A.resolve("mus.elite.rime").is_empty() and not A.resolve("mus.abbey.smithy").is_empty(), "elite and shop music resolve")
	# ambience for everything: every fight room and every stop has its own id, falling back to the world's bed
	var rooms: Array = Array(DirAccess.get_files_at("res://data/rooms")).filter(func(f): return f.ends_with(".json") and not f.ends_with("_lights.json") and not f.ends_with("_stage.json"))
	ok(rooms.all(func(f): return A.events.has("amb.room." + f.get_basename())), "every fight room has an ambience id (%d)" % rooms.size())
	ok(rooms.all(func(f): return not A.resolve("amb.room." + f.get_basename()).is_empty()), "every fight room's ambience resolves")
	for st in ["merchant", "shrine", "camp"]:
		ok(not A.resolve("amb.%s.hive" % st).is_empty(), "amb.%s.hive resolves" % st)
	ok(A.play("") == null, "empty id plays nothing")
	var p = A.play("card.queue")
	ok(p != null and p.stream != null, "card.queue plays a rendered file")
	# every rendered file loads
	var bad := 0
	var n := 0
	for id in A.events:
		for f in A.events[id].get("files", []):
			n += 1
			if not ResourceLoader.exists(A.ROOT + f):
				bad += 1
				print("  missing ", f)
	ok(n > 0 and bad == 0, "all %d rendered files import" % n)
	# how music and ambience share a place: the road takes turns, fights layer, shrines let the ambience lead
	ok(A.mix_for("mus.map.drowned") == "turns" and A.mix_for("mus.abbey.smithy") == "turns", "road and abbey take turns")
	ok(A.mix_for("mus.ruler.drowned_king") == "layered" and A.mix_for("mus.combat.rime") == "layered", "fights layer")
	ok(A.mix_for("mus.shrine.baths") == "forward" and A.mix_for("mus.camp.mire") == "forward", "shrines and camps let the ambience lead")
	A.play_ambience("amb.drowned", 0.01)
	A.play_music("mus.shrine.drowned", 0.01)
	ok(A.mix_mode == "forward" and is_equal_approx(A._amb_offset, A.AMB_LIFT_DB), "a shrine lifts the ambience")
	A.play_music("mus.map.drowned", 0.01)
	await wait(2)
	ok(A.mix_mode == "turns" and is_equal_approx(A._amb_offset, 0.0), "the road starts with its music")
	A.tick_turns(200.0)
	ok(A.turn_state == "waiting" and A._turn_drop in A._mus_phrases, "after a while the music waits for a phrase end (%s)" % A._turn_drop)
	A._turn_drop = 0.0   # pretend the phrase end has passed
	A.tick_turns(0.016)
	ok(A.turn_state == "resting" and is_equal_approx(A._amb_offset, A.AMB_LIFT_DB), "then rests and the ambience comes up")
	A.play_music("mus.map.drowned")
	ok(A.turn_state == "resting", "asking for the same piece again leaves the rest alone")
	A.tick_turns(100.0)
	ok(A.turn_state == "playing" and is_equal_approx(A._amb_offset, 0.0), "and comes back where it left off")
	A.play_music("mus.combat.drowned", 0.01)
	ok(A.mix_mode == "layered", "a fight layers its music over the ambience")
	# buttons get sounds automatically
	var b := Button.new()
	root.add_child(b)
	await wait(1)
	var h0: int = A.history.size()
	b.emit_signal("pressed")
	ok(A.history.size() > h0 and A.history[-1].id == "ui.press", "a new Button plays ui.press")
	b.set_meta("sfx_press", "map.node.select")
	b.emit_signal("pressed")
	ok(A.history[-1].id == "map.node.select", "Button metadata overrides its sound")
	# a real fight through the main scene
	var m = load("res://scenes/main.tscn").instantiate()
	root.add_child(m)
	await wait(5)
	Engine.time_scale = 20.0
	A.history.clear()
	m._start_encounter(0)
	await wait(3)
	ok(A.history.any(func(r): return String(r.id).begins_with("amb.")), "a fight starts its world's ambience")
	ok(A.history.any(func(r): return String(r.id).begins_with("mus.")), "a fight starts its music")
	A.history.clear()
	for e in m.s.enemies.duplicate():
		if m.s.outcome != "":
			break
		m.s.events = []
		Combat.resolve_enemy_action(m.s, e.id)
		await m._play_events()
	var ids: Array = A.history.map(func(r): return String(r.id))
	print("  fight events: ", ids)
	ok(ids.any(func(i): return i.begins_with("voice.")), "foes voice their actions")
	ok(ids.any(func(i): return i.begins_with("act.") or i.begins_with("cast")), "actions have wind-up sounds")
	ok(ids.any(func(i): return i.begins_with("hit.") or i.begins_with("block") or i.begins_with("status.") or i.begins_with("stress")), "effects land with sounds")
	ok(not ids.has("hit.physical"), "physical hits name the striker's weapon class")
	# the Billman's bill and the Pursuivant's crossbow are heard in place of a sword and a rapier
	m.party = ["billman", "pursuivant"]
	m._start_encounter(0)
	await wait(3)
	for r in [["billman", "bm_thrust", ["act.bill", "hit.bill"]], ["pursuivant", "pv_quarrel", ["act.bolt", "hit.bolt"]]]:
		var h: Dictionary = m.s.heroes.filter(func(x): return x.key == r[0])[0]
		var foe: Dictionary = m.s.enemies[0]
		h.st.spanned = 1
		foe.merge({"hp": 900, "max_hp": 900, "block": 0, "dodge": 0}, true)
		h.hand.append(r[1])
		var a := {"hero": h.id, "card": r[1], "source": "hand", "hand_index": h.hand.size() - 1, "target": foe.id, "x": 0, "cost": 1}
		m.s.energy = 9
		m.s.events = []
		A.history.clear()
		Combat.commit_cards(m.s, [a])
		Combat.resolve_player_action(m.s, a)
		await m._play_events()
		var got: Array = A.history.map(func(x): return String(x.id))
		ok(got.has("card." + r[1]) and (r[2] as Array).all(func(i): return got.has(i)), "%s plays %s (%s)" % [r[1], r[2], got])
	Engine.time_scale = 1.0
	print("audio_test: %d failure(s)" % fails)
	quit(1 if fails > 0 else 0)
