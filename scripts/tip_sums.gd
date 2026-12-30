class_name TipSums
extends RefCounted
## The sums shown in the Tips book (scripts/tips_book.gd). Every number there is worked by the fight's own rules
## (Combat) on a foe made up for the page, so a rule that changes changes its page too and the two never disagree.

const FOE := "tips_foe"
const PARTY := ["elementalist", "alchemist", "bulwark"]

## opts: hp, armor, block, ward, resist {course: "weak"|"resist"|"immune"}, on {course: stacks already lying there},
## party [hero keys], attuned (the Elementalist's course), foes (how many stand there), prep Callable(s) for the rest.
## steps, in order: {"lay": [course, n, "stable"|"volatile"]}, {"hit": n, "magic": bool}, {"card": id, "hero": key},
## {"round": true} (the foes' turn opens, the round ends and the next begins).
## Returns {"steps": [{hp, lost, plate, block, on, live, words, stopped}], "s": the state left, "foe": the foe,
## "power": [[Conjunction, power], ...]}.
static func run(opts: Dictionary, steps: Array) -> Dictionary:
	Data.ENEMIES[FOE] = {"name": "The foe", "hp": int(opts.get("hp", 100)), "armor": int(opts.get("armor", 0)), "tier": "foe", "art": "",
		"resist": opts.get("resist", {}), "intents": {"hit": {"name": "Hit", "kind": "attack", "target": "front", "fx": [{"t": "dmg", "n": 3}], "text": ""}},
		"ai": [{"use": "hit"}]}
	var names := []
	for i in int(opts.get("foes", 1)):
		names.append(FOE)
	var s := Combat.new_state(opts.get("party", PARTY), names, 7)
	s.sim = true          # no tallies, no Codex, nothing of the player's is touched
	s.keep_log = true
	s.no_enrage = true
	Combat.start_round(s)
	var f: Dictionary = s.enemies[0]
	f.block = int(opts.get("block", 0))
	f.ward = int(opts.get("ward", 0))
	for e in opts.get("on", {}):
		f.elements[e] = int(opts.on[e])
	for h in s.heroes:
		if h.key == "elementalist" and opts.has("attuned"):
			h.attuned = Data.ELEMENTS.find(opts.attuned)
	if opts.has("prep"):
		opts.prep.call(s)
	var out := []
	for st in steps:
		var hp0 := int(f.hp)
		var fired := _fired(s, st, f) if st.has("card") else {}
		var ev0: int = s.events.size()
		if st.has("lay"):
			Combat._apply_element(s, s.heroes[0], f, st.lay[0], int(st.lay[1]), st.lay[2])
		elif st.has("hit"):
			Combat._attack(s, s.heroes[s.heroes.size() - 1], f, int(st.hit), not st.get("magic", false), {})
		elif st.has("card"):
			for h in s.heroes:
				if h.key == st.hero:
					Combat.resolve_player_action(s, {"hero": h.id, "card": st.card, "target": f.id, "source": "hand"})
		elif st.has("round"):
			Combat._foes_turn_start(s)
			if not f.dead:
				Combat.end_round(s)
			if not f.dead and s.outcome == "":
				Combat.start_round(s)
		var words := []
		var stopped := 0
		for i in range(ev0, s.events.size()):
			var ev: Dictionary = s.events[i]
			if ev.get("t", "") == "reaction" and int(ev.get("unit", -1)) == int(f.id):
				words.append(String(ev.text))
			elif ev.get("t", "") == "dmg" and int(ev.get("unit", -1)) == int(f.id):
				stopped += int(ev.get("blocked", 0))
		var live := {}
		for e in Data.ELEMENTS:
			if Combat.live_of(f, e) > 0:
				live[e] = Combat.live_of(f, e)
		out.append({"hp": int(f.hp), "lost": hp0 - int(f.hp), "plate": int(f.get("plate", 0)), "block": int(f.block), "on": f.elements.duplicate(),
			"live": live, "words": words, "stopped": stopped, "fired": fired})
	Data.ENEMIES.erase(FOE)
	var powers := []   # each Conjunction and the power it came to, read from the fight's own Chronicle
	for line in s.log:
		if String(line).contains(", power "):
			powers.append([String(line).get_slice("!", 0), int(String(line).get_slice(", power ", 1))])
	return {"steps": out, "s": s, "foe": f, "power": powers}

## Which of a card's effects have their conditions met as it is about to play, and how much each is worth: {index: n}.
static func _fired(s: Dictionary, st: Dictionary, f: Dictionary) -> Dictionary:
	var out := {}
	for h in s.heroes:
		if h.key != st.hero:
			continue
		var before := int(s.get("prev_actor", -1))
		var ctx := {"handoff": before != -1 and before != int(h.id), "follow": int(s.get("last_target", -1)) == int(f.id), "main": f}
		var fxs: Array = Data.CARDS[st.card].fx
		for i in fxs.size():
			var fx: Dictionary = fxs[i]
			if fx.has("if") and not Combat.cond(s, h, f, String(fx["if"]), ctx):
				continue
			var n := int(fx.get("n", 0))
			if String(fx.get("per", "")) == "handoff":
				n = int(fx.get("max", n)) if ctx.handoff else n
			out[i] = n
	return out

## What `n` stacks of a course do on their own over the next `rounds` rounds, laid once in the first of them.
## fire: HP lost to Burn as the foes' turn opens. lightning: HP lost each time it acts. The rest: stacks left.
static func alone(e: String, n: int, rounds: int) -> Array:
	var got := []
	var steps := [{"lay": [e, n, "stable"]}]
	for i in rounds:
		steps.append({"round": true})
	var r := run({"hp": 200}, steps)
	for i in rounds:
		got.append(int(r.steps[i + 1].lost) if e == "fire" else int(r.steps[i].on[e]))
	return got

## The power of a Conjunction: v Volatile stacks meeting `other` stacks. `how`: "", "weak" or "resist".
static func power(v: int, other: int, how := "") -> int:
	var land := v
	if how == "resist":
		land = v / 2
	elif how == "weak":
		land = int(ceil(v * 1.5))
	if land <= 0:
		return 0
	var p: int = mini(Combat.MAX_REACTION_POWER, land + mini(land * 2, other))
	if how == "resist":
		p = maxi(1, p / 2)
	elif how == "weak":
		p = int(ceil(p * 1.5))
	return p
