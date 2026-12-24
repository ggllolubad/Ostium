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
	ok(A.resolve("hit.physical").get("id", "") == "hit.blunt", "generic physical hit falls back to the blunt hit")
	for wc in ["blunt", "blade", "pierce", "claw", "bite", "lash"]:
		ok(A.resolve("hit." + wc).get("id", "") == "hit." + wc, "hit.%s has its own sound" % wc)
	ok(A.weapon_of("bulwark") == "blunt" and A.weapon_of("duelist") == "pierce", "heroes strike with their weapon class")
	ok(A.weapon_of("duelist__no_such_sub") == "pierce", "a subclass rig falls back to its calling's weapon")
	ok(A.weapon_of("crab") == "claw" and A.weapon_of("magma_hound") == "bite", "creatures strike with claws and jaws")
	ok(Data.ENEMIES.keys().all(func(k): return A.weapons.has(k)), "every creature has a weapon class")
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
	Engine.time_scale = 1.0
	print("audio_test: %d failure(s)" % fails)
	quit(1 if fails > 0 else 0)
