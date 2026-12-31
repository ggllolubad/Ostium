extends SceneTree
# A Volatile course stays live until the end of the round it lands in (Cole, 2026-12-30): which of two cards comes first
# does not matter, and after the round it is Stable.   godot --headless --path . --script res://tests/volatile_test.gd
var fails := 0

func ok(c: bool, what: String) -> void:
	print(("ok   " if c else "FAIL ") + what)
	if not c:
		fails += 1

func fresh() -> Dictionary:
	var s := Combat.new_state(["bulwark", "elementalist", "alchemist"], ["t_dummy", "t_dummy", "t_dummy"], 7)
	Combat.start_round(s)
	return s

func lay(s: Dictionary, h: int, t: Dictionary, seq: Array) -> void:
	for q in seq:
		Combat._apply_element(s, s.heroes[h], t, q[0], q[1], q[2])

func sum(t: Dictionary) -> Array:
	return [int(t.hp), t.elements.duplicate(), int(t.st.vulnerable)]

func _init() -> void:
	Data.ENEMIES["t_dummy"] = {"name": "Dummy", "hp": 500, "armor": 0, "tier": "foe", "art": "", "resist": {},
		"intents": {"hit": {"name": "Hit", "kind": "attack", "target": "front", "fx": [{"t": "dmg", "n": 3}], "text": ""}},
		"ai": [{"use": "hit"}]}
	for n in [[2, 5], [4, 3], [1, 8], [3, 6]]:
		var a := fresh()
		lay(a, 1, a.enemies[0], [["water", n[1], "stable"], ["fire", n[0], "volatile"]])
		var b := fresh()
		lay(b, 1, b.enemies[0], [["fire", n[0], "volatile"], ["water", n[1], "stable"]])
		ok(int(a.enemies[0].hp) < 500 and sum(a.enemies[0]) == sum(b.enemies[0]) and int(a.reactions_round) == int(b.reactions_round), "%d Volatile Fire and %d Water: the same either way round (%d damage)" % [n[0], n[1], 500 - int(b.enemies[0].hp)])
	var s := fresh()
	var f: Dictionary = s.enemies[0]
	lay(s, 1, f, [["fire", 3, "volatile"]])
	ok(Combat.live_of(f, "fire") == 3 and int(f.elements.fire) == 3 and int(f.hp) == 500, "alone it lies there, live")
	lay(s, 1, f, [["fire", 2, "stable"]])
	ok(Combat.live_of(f, "fire") == 3 and int(f.elements.fire) == 5, "its own course does not set it off")
	lay(s, 1, f, [["toxin", 1, "stable"]])
	ok(int(f.elements.fire) == 2 and int(f.elements.toxin) == 0 and Combat.live_of(f, "fire") == 0 and int(f.hp) == 500 - 3 * 4, "the live stacks are spent and the Stable ones stay (power 3 + 1)")
	lay(s, 1, f, [["toxin", 1, "stable"]])
	ok(int(f.elements.toxin) == 1 and int(f.hp) == 500 - 3 * 4, "and only once")
	s = fresh()
	f = s.enemies[0]
	lay(s, 1, f, [["fire", 3, "volatile"]])
	Combat.end_round(s)
	Combat.start_round(s)
	ok(int(f.elements.fire) > 0 and Combat.live_of(f, "fire") == 0, "when the round ends it settles")
	var hp := int(f.hp)
	lay(s, 1, f, [["toxin", 2, "stable"]])
	ok(int(f.hp) == hp and int(f.elements.toxin) == 2, "and a Stable course after that sets off nothing")
	s = fresh()
	f = s.enemies[0]
	s.heroes[1].st.cap = 8
	lay(s, 1, f, [["fire", 8, "volatile"]])
	lay(s, 2, f, [["toxin", 12, "stable"]])
	ok(int(f.hp) == 500 - 3 * 20 and int(s.heroes[1].resolve) > 0 and int(s.heroes[2].resolve) == 0, "the Conjunction is its layer's, whoever sets it off (%d damage)" % (500 - int(f.hp)))
	s = fresh()
	var h: Dictionary = s.heroes[0]
	Combat._apply_element(s, s.enemies[0], h, "lightning", 2, "volatile")
	var before := int(h.hp)
	Combat._apply_element(s, s.enemies[1], h, "water", 2, "stable")
	ok(int(h.hp) < before, "foes set each other's off on a hero too")
	h.ward = 9
	Combat._apply_element(s, s.enemies[0], h, "fire", 2, "volatile")
	ok(Combat.live_of(h, "fire") == 0 and int(h.ward) == 7, "what Ward takes is not live")
	var j: Dictionary = JSON.parse_string(JSON.stringify(s.enemies[0]))
	ok(Combat.live_of(j, "fire") == 0, "a saved unit reads back")
	print("PASS" if fails == 0 else "%d FAILS" % fails)
	quit(1 if fails > 0 else 0)
