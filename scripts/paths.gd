class_name Paths
extends RefCounted
## Paths that claim the deck (design doc "Ostium: paths that claim the deck", Cole 2026-12-09).
##
## A hero chooses a path at level 4. From then on:
##  - the claim: every card of that path in the hero's deck is upgraded at the start of each descent;
##  - the rider: every card of that path carries one more line (data/paths.json), run each time it is played; so does
##    every reward card of the hero's calling that belongs to no path (the card audit, 2026-12-09: Paths.flexible);
##  - matching (the deck brought is that path's, or the standard deck): the passive runs a tier ahead, and at level
##    10 the hero gains the path's mastery, one rule only that path breaks;
##  - crossing (the deck is another of the calling's paths): the deck's own path cards take the rider too, and the
##    hero gains the hybrid passive for that pairing ("deckpath>path").
## Combat units carry "path", "deck_path", "rider_paths", "mastery" and "hybrid" (set in Combat.new_state_run from
## Run.combat_setup). Each part is a switch in Combat.RULES for the simulators: path_riders, path_masteries,
## path_hybrids (and path_claim, read by the run).

static var D: Dictionary = _load()

static func _load() -> Dictionary:
	var f := FileAccess.open("res://data/paths.json", FileAccess.READ)
	if f == null:
		return {"paths": {}, "hybrids": {}}
	var d = JSON.parse_string(f.get_as_text())
	return d if typeof(d) == TYPE_DICTIONARY else {"paths": {}, "hybrids": {}}

static func path(key: String) -> Dictionary:
	return D.paths.get(key, {})

static func hybrid_text(key: String) -> String:
	return String(D.hybrids.get(key, {}).get("text", ""))

## The paths a card belongs to: its path tags (arch, split on "+") and its sub.
static func card_paths(cid: String) -> Array:
	var c: Dictionary = Data.CARDS.get(cid, {})
	var out := []
	for tok in String(c.get("arch", "")).split("+"):
		if D.paths.has(tok) and not out.has(tok):
			out.append(tok)
	var sub := String(c.get("sub", ""))
	if D.paths.has(sub) and not out.has(sub):
		out.append(sub)
	return out

static func belongs(cid: String, p: String) -> bool:
	return card_paths(cid).has(p)

# ------------------------------------------------------------------ the run side (roster heroes)
## The path of the deck a roster hero brings this descent ("" for the standard starter).
static func deck_path(h: Dictionary) -> String:
	var id := String(h.get("start_deck", ""))
	if id == "" or not StarterDecks.owned(id):
		return ""
	var d := StarterDecks.deck(id)
	if d.is_empty() or String(d.get("cls", "")) != String(h.get("key", "")):
		return ""
	return String(d.get("path", ""))

## "match" (the deck is the path's, or the standard deck), "hybrid" (another of the calling's paths), or "" (no path).
static func relation(h: Dictionary) -> String:
	var p := String(h.get("subclass", ""))
	if p == "" or int(h.get("level", 1)) < 4:
		return ""
	var dp := String(h.get("run_deck_path", deck_path(h)))
	return "match" if dp == "" or dp == p else "hybrid"

static func hybrid_key(h: Dictionary) -> String:
	if relation(h) != "hybrid":
		return ""
	return String(h.get("run_deck_path", deck_path(h))) + ">" + String(h.subclass)

## The claim: upgrades every card of the hero's path in its deck. Returns how many were upgraded.
static func claim(h: Dictionary) -> int:
	var p := String(h.get("subclass", ""))
	if p == "" or not Combat.RULES.get("path_claim", true):
		return 0
	var n := 0
	for i in h.deck.size():
		var cid := String(h.deck[i])
		if not cid.ends_with("+") and Data.CARDS.has(cid + "+") and belongs(cid, p):
			h.deck[i] = cid + "+"
			n += 1
	return n

## What a roster hero brings into a fight's setup row.
static func setup_row(h: Dictionary) -> Dictionary:
	var p := String(h.get("subclass", ""))
	var rel := relation(h)
	var row := {"path": p if rel != "" else "", "deck_path": String(h.get("run_deck_path", "")), "mastery": "", "hybrid": "",
		"rider_paths": []}
	if rel == "":
		return row
	row.rider_paths = [p]
	if rel == "match" and int(h.get("level", 1)) >= 10:
		row.mastery = p
	if rel == "hybrid":
		row.hybrid = hybrid_key(h)
		row.rider_paths.append(String(h.run_deck_path))
	return row

## The level the passives read: a matching hero runs a tier ahead (level 4 gets the level 7 tier, 7 the 10 tier).
static func passive_level(h: Dictionary) -> int:
	return int(h.get("level", 1)) + (3 if relation(h) == "match" else 0)

# ------------------------------------------------------------------ combat helpers
static func on(key: String) -> bool:
	return bool(Combat.RULES.get(key, true))

static func has_m(u: Dictionary, key: String) -> bool:
	return not u.is_empty() and u.get("side", "") == "hero" and String(u.get("mastery", "")) == key and on("path_masteries")

static func has_h(u: Dictionary, key: String) -> bool:
	return not u.is_empty() and u.get("side", "") == "hero" and String(u.get("hybrid", "")) == key and on("path_hybrids")

## The living hero holding a mastery (or {}).
static func mastery(s: Dictionary, key: String) -> Dictionary:
	if not on("path_masteries"):
		return {}
	for h in s.heroes:
		if not h.dead and String(h.get("mastery", "")) == key:
			return h
	return {}

## The living hero holding a hybrid passive (or {}).
static func hybrid(s: Dictionary, key: String) -> Dictionary:
	if not on("path_hybrids"):
		return {}
	for h in s.heroes:
		if not h.dead and String(h.get("hybrid", "")) == key:
			return h
	return {}

static func _once(s: Dictionary, key: String) -> bool:
	if s.triggers.get(key, false):
		return false
	s.triggers[key] = true
	return true

static func _front(s: Dictionary) -> Dictionary:
	for e in s.enemies:
		if not e.dead:
			return e
	return {}

static func _neighbours(s: Dictionary, u: Dictionary) -> Array:
	var arr: Array = Combat.side_arr(s, u)
	var i := arr.find(u)
	var out := []
	for j in [i - 1, i + 1]:
		if i >= 0 and j >= 0 and j < arr.size() and not arr[j].dead:
			out.append(arr[j])
	return out

static func _most_wounded(s: Dictionary) -> Dictionary:
	var best: Dictionary = {}
	for h in s.heroes:
		if not h.dead and (best.is_empty() or float(h.hp) / max(1, h.max_hp) < float(best.hp) / max(1, best.max_hp)):
			best = h
	return best

static func whole(v: Dictionary) -> bool:
	for e in Data.ELEMENTS:
		if int(v.get("held", {}).get(e, 0)) <= 0:
			return false
	return true

## The rider a hero's card carries ({} for none).
static func rider_of(h: Dictionary, cid: String) -> Dictionary:
	if not on("path_riders") or String(h.get("path", "")) == "":
		return {}
	var base := cid.trim_suffix("+")
	for p in card_paths(base):
		if h.get("rider_paths", []).has(p):
			return path(String(h.path)).get("rider", {})
	if flexible(base, String(h.get("key", ""))):
		return path(String(h.path)).get("rider", {})
	return {}

## A reward card of the hero's own calling that belongs to no path (Cole, 2026-12-09, the card audit): it takes the
## rider of whatever path the hero walks, so a card that fits any build is never a cost to a path hero. The claim
## still upgrades path cards only.
static func flexible(cid: String, cls: String) -> bool:
	if not on("flex_riders") or cls == "":
		return false
	var c: Dictionary = Data.CARDS.get(cid, {})
	return String(c.get("cls", "")) == cls and String(c.get("rarity", "")) in ["C", "U", "R"] and card_paths(cid).is_empty()

# ------------------------------------------------------------------ hooks (called from Combat)
## After a hero's card resolves (not an Echo, not a flask): the rider, then the post-play hybrids and masteries.
static func after_play(s: Dictionary, h: Dictionary, c: Dictionary, a: Dictionary, ctx: Dictionary, targets: Array, prime0: int) -> void:
	if s.outcome != "" or h.dead:
		return
	var cid := String(a.card)
	var tgt: Dictionary = targets[0] if targets.size() > 0 and typeof(targets[0]) == TYPE_DICTIONARY else {}
	var rd := rider_of(h, cid)
	if not rd.is_empty():
		var aim := String(rd.get("aim", "self"))
		var t: Dictionary = h
		if aim == "foe":
			t = tgt if not tgt.is_empty() and tgt.get("side", "") == "enemy" and not tgt.dead else _front(s)
		elif aim == "hero":
			t = tgt if not tgt.is_empty() and tgt.get("side", "") == "hero" and not tgt.dead else _most_wounded(s)
		if not t.is_empty():
			Combat._exec(s, h, {"name": path(String(h.path)).get("name", ""), "cat": "physical", "fx": rd.get("fx", [])}, [t],
				{"x": 0, "half": false, "prime": 0, "main": t}, false)
	if s.outcome != "" or h.dead:
		return
	line_after_play(s, h, c, targets)
	ward_stripped(s, h, int(ctx.get("ward_lost", 0)))
	if s.outcome != "" or h.dead:
		return
	var foe: Dictionary = tgt if not tgt.is_empty() and tgt.get("side", "") == "enemy" else {}
	# Bladedancer deck into Executioner: spending Momentum on a Finisher Marks the target
	if has_h(h, "bladedancer>executioner") and c.get("kw", []).has("Finisher") and int(ctx.get("consumed", 0)) > 0 and not foe.is_empty() and not foe.dead:
		Combat._add_status(s, h, foe, "mark", 1, false)
	# Executioner deck into Bladedancer: killing a foe gives 2 Momentum
	if has_h(h, "executioner>bladedancer") and ctx.get("killed", false):
		Combat._add_status(s, h, h, "momentum", 2, false)
	# Bloodletter deck into Bladedancer: hitting a foe with 5 or more Bleed gives 1 Momentum, once per action
	if has_h(h, "bloodletter>bladedancer") and int(ctx.get("dealt", 0)) > 0 and not foe.is_empty() and int(foe.st.get("bleed", 0)) >= 5:
		Combat._add_status(s, h, h, "momentum", 1, false)
	# Ironwarden deck into Last Bastion: at Death's Door, your Block cards also apply 1 Frost to every foe
	if has_h(h, "ironwarden>last_bastion") and h.get("deaths_door", false) and _gives_block(c):
		for e in s.enemies.duplicate():
			Combat._apply_element(s, h, e, "frost", 1, "stable")
	# Fatebinder deck into Augur: a Primed action that kills gives 2 Omen
	if has_h(h, "fatebinder>augur") and prime0 > 0 and ctx.get("killed", false):
		h.omen = int(h.get("omen", 0)) + 2
	# Fatebinder deck into Chronomancer: a Prime card played last in the Ordo Delays the front foe, once a round
	if has_h(h, "fatebinder>chronomancer") and _has_fx(c, "prime") and int(s.get("ordo_pos", 0)) >= int(s.get("ordo_len", 0)) \
			and _once(s, "fb_chrono_%d" % h.id):
		var f := _front(s)
		if not f.is_empty():
			Combat._delay(s, f, h)
	after_action(s)

## After any hero's action. The Executioner's mastery: a Marked foe at 15% of its max HP or less dies.
static func after_action(s: Dictionary) -> void:
	if mastery(s, "executioner").is_empty() or s.outcome != "":
		return
	for e in s.enemies.duplicate():
		if not e.dead and Combat.marked(s, e) > 0 and float(e.hp) <= 0.15 * float(e.max_hp) and Combat._next_threshold_hp(e) <= 0:
			Combat._ev(s, {"t": "reaction", "unit": e.id, "text": "The Headsman's Due"})
			Combat._log(s, "%s is ended where it stands." % e.name)
			Combat._kill(s, e)
	Combat._check_outcome(s)

static func _has_fx(c: Dictionary, t: String) -> bool:
	for f in c.get("fx", []):
		if String(f.get("t", "")) == t:
			return true
	return false

static func _gives_block(c: Dictionary) -> bool:
	for f in c.get("fx", []):
		if String(f.get("t", "")) in ["block", "self_block", "block_target"]:
			return true
	return false

## A hero acted twice in a row and gained Momentum. Bladedancer deck into Bloodletter: 1 Bleed on the last target.
static func momentum_chain(s: Dictionary, h: Dictionary) -> void:
	if not has_h(h, "bladedancer>bloodletter"):
		return
	var t := Combat.find(s, int(s.get("last_target", -1)))
	if not t.is_empty() and t.get("side", "") == "enemy" and not t.dead:
		Combat._add_status(s, h, t, "bleed", 1, false)

## Round start: Woven Fate keeps the Prime; the hybrids that act as a round opens.
static func round_start(s: Dictionary, prime_kept: int) -> void:
	if not mastery(s, "fatebinder").is_empty():
		s.prime = prime_kept   # Woven Fate: unspent Prime carries into the next round
	for h in s.heroes.duplicate():
		if h.dead:
			continue
		# Last Bastion deck into Ironwarden: 1 Frost on every foe that hit you last round
		if has_h(h, "last_bastion>ironwarden"):
			for eid in h.get("hit_by", {}).keys():
				var e := Combat.find(s, int(eid))
				if not e.is_empty() and not e.dead and e.side == "enemy":
					Combat._apply_element(s, h, e, "frost", 1, "stable")
		# Pactbound deck into Mirrorhex: 1 Thorns per ailment you carry
		if has_h(h, "pactbound>mirrorhex"):
			var n := Combat._debuff_count(h)
			if n > 0:
				Combat._add_status(s, h, h, "thorns", n, false)
		# Whole deck into Hearth: while Whole, each hero beside you gains 1 Ward
		if has_h(h, "whole>hearth") and whole(h):
			for o in _neighbours(s, h):
				o.ward = int(o.ward) + 1
				Combat._ev(s, {"t": "status", "unit": o.id, "text": "+1 Ward"})
		h.hit_by = {}

## Whether a foe's course keeps its stacks at round end (Permafrost, Endemic, Deep Well).
static func keeps_course(s: Dictionary, u: Dictionary, e: String) -> bool:
	if u.get("side", "") != "enemy":
		return false
	if e == "frost":
		var iw := mastery(s, "ironwarden")
		if not iw.is_empty() and int(iw.block) > 0:
			return true
	if e == "toxin" and not mastery(s, "plaguewright").is_empty():
		return true
	var acc := mastery(s, "accumulator")
	if not acc.is_empty() and Data.ELEMENTS[int(acc.get("attuned", 0))] == e:
		return true
	return false

## The Doomsayer's mastery, at round end: every foe gains 1 Doom per 3 Hex on it.
static func ripening(s: Dictionary) -> void:
	var d := mastery(s, "doomsayer")
	if d.is_empty():
		return
	for e in s.enemies.duplicate():
		var n := int(int(e.st.get("hex", 0)) / 3)
		if not e.dead and n > 0:
			Combat._add_status(s, d, e, "doom", n, false)

static func momentum_cap(u: Dictionary) -> int:
	return 20 if has_m(u, "bladedancer") else Combat.MOMENTUM_CAP

static func hold_cap(v: Dictionary) -> int:
	return 9 if has_m(v, "mouth") else Combat.HOLD_CAP

## A Catalyst from level 4 keeps the cards that lay a Volatile stack in hand at round end.
static func retains(h: Dictionary, cid: String) -> bool:
	if String(h.get("path", "")) != "catalyst":
		return false
	for f in Data.CARDS.get(cid, {}).get("fx", []):
		if String(f.get("attr", "")) == "volatile" or String(f.get("t", "")) in ["apply_x", "react"]:
			return true
	return false

## A turned attack (Looking Glass, The Silvered Room): the hybrids that answer it.
static func turned(s: Dictionary, e: Dictionary) -> void:
	var dm := hybrid(s, "doomsayer>mirrorhex")
	if not dm.is_empty():
		Combat._add_status(s, dm, e, "doom", 2, false)
	var mp := hybrid(s, "mirrorhex>pactbound")
	if not mp.is_empty():
		_move_one_ailment(s, mp, e)

static func _move_one_ailment(s: Dictionary, from: Dictionary, to: Dictionary) -> void:
	for el in Data.ELEMENTS:
		if int(from.elements[el]) > 0:
			from.elements[el] -= 1
			Combat._apply_element(s, {"side": "hazard", "st": {"focus": 0}, "id": -1}, to, el, 1, "stable")
			return
	for k in ["bleed", "vulnerable", "mark", "hex", "doom"]:
		if int(from.st.get(k, 0)) > 0:
			from.st[k] -= 1
			Combat._add_status(s, from, to, k, 1, false)
			return

## The Silvered Room: the first attack aimed at the Mirrorhex each round strikes a foe beside its attacker instead.
static func mirror(s: Dictionary, e: Dictionary, t: Dictionary) -> Dictionary:
	if not has_m(t, "mirrorhex") or not _once(s, "mirrors_%d" % t.id):
		return {}
	var nb := _neighbours(s, e)
	if nb.is_empty():
		s.triggers.erase("mirrors_%d" % t.id)   # nothing beside it to strike: the mirror waits for another attack
		return {}
	Combat._ev(s, {"t": "status", "unit": t.id, "text": "The Silvered Room"})
	Combat._log(s, "%s's blow is caught in the mirror and strikes %s." % [e.name, nb[0].name])
	return nb[0]

## A foe at the start of its own action. Six Inks: bearing all six courses, it takes 6.
static func foe_turn(s: Dictionary, e: Dictionary) -> void:
	var p := mastery(s, "prismatic")
	if not p.is_empty() and Combat.elements_on(e) >= 6:
		Combat._ev(s, {"t": "reaction", "unit": e.id, "text": "Six Inks"})
		Combat._hurt(s, p, e, 6, {"magic": true})

## Thorns striking an attacker: how much more they deal, and the Frost they lay.
static func thorns_bonus(s: Dictionary, owner: Dictionary, attacker: Dictionary) -> int:
	var n := 0
	if has_h(owner, "ironwarden>thornguard"):
		n += int(int(attacker.elements.frost) / 2)
	if has_h(owner, "last_bastion>thornguard"):
		n += int(int(owner.get("scars", 0)) / 10)
	return n

static func thorns_hit(s: Dictionary, owner: Dictionary, attacker: Dictionary) -> void:
	if has_h(owner, "thornguard>ironwarden") and not attacker.dead and _once(s, "tg_iw_%d_%d" % [owner.id, attacker.id]):
		Combat._apply_element(s, owner, attacker, "frost", 1, "stable")

## HP a hero paid to its own card.
static func self_paid(s: Dictionary, h: Dictionary, lost: int) -> void:
	if lost <= 0:
		return
	h.self_lost = int(h.get("self_lost", 0)) + lost   # Blood Compact gives it back when the fight ends
	if has_h(h, "thornguard>last_bastion"):
		Combat._add_status(s, h, h, "thorns", lost, false)
	if has_h(h, "pactbound>doomsayer"):
		var room: int = 3 - int(s.triggers.get("pact_doom_%d" % h.id, 0))
		var f := _front(s)
		if room > 0 and not f.is_empty():
			var n: int = min(room, lost)
			s.triggers["pact_doom_%d" % h.id] = int(s.triggers.get("pact_doom_%d" % h.id, 0)) + n
			Combat._add_status(s, h, f, "doom", n, false)

## Whether an ailment ticking on this hero hurts it (Blood Compact: it does not).
static func ailments_hurt(u: Dictionary) -> bool:
	return not has_m(u, "pactbound")

## The Last Bastion's mastery: the first time each fight the hero reaches Death's Door, 2 Grit.
static func at_deaths_door(s: Dictionary, u: Dictionary) -> void:
	if has_m(u, "last_bastion") and not u.get("unbreakable_used", false):
		u.unbreakable_used = true
		u.grit = int(u.grit) + 2
		Combat._ev(s, {"t": "status", "unit": u.id, "text": "Unbreakable: +2 Grit"})

## A Conjunction is about to go off: its power after the hybrids that raise it.
static func reaction_power(s: Dictionary, src: Dictionary, t: Dictionary, p: int) -> int:
	if has_h(src, "prismatic>catalyst") and Combat.elements_on(t) >= 4:
		p += 3
	return p

## A Conjunction went off. Chain Reaction, and the hybrids that answer a Conjunction.
static func reacted(s: Dictionary, src: Dictionary, t: Dictionary, a: String, b: String, p: int) -> void:
	if has_h(src, "transmuter>apothecary"):
		var w := _most_wounded(s)
		if not w.is_empty():
			Combat._heal(s, w, 1)
	if has_h(src, "catalyst>prismatic"):
		Combat._add_status(s, src, src, "focus", 1, true)
	if has_m(src, "catalyst") and not s.get("chaining", false) and _once(s, "chain_%d" % src.id):
		s.chaining = true
		for nb in _neighbours(s, t):
			if not nb.dead:
				Combat._ev(s, {"t": "status", "unit": nb.id, "text": "Chain Reaction"})
				Combat._reaction(s, src, nb, a, b, p)
		s.chaining = false

## The Accumulator deck into Catalyst: a Conjunction grows 1 per 3 stacks of the attuned course it uses up.
static func used_up_bonus(src: Dictionary, used_el: String, used: int) -> int:
	if has_h(src, "accumulator>catalyst") and Data.ELEMENTS[int(src.get("attuned", 0))] == used_el:
		return int(used / 3)
	return 0

## The Catalyst deck into Accumulator: a Volatile stack of the attuned course that meets nothing lands as 2.
static func lone_volatile(src: Dictionary, e: String, n: int) -> int:
	if has_h(src, "catalyst>accumulator") and Data.ELEMENTS[int(src.get("attuned", 0))] == e:
		return n * 2
	return n

## The Prismatic deck into Accumulator: the attuned course applies 1 more per different course on the target, at most 3.
static func attuned_bonus(src: Dictionary, t: Dictionary) -> int:
	return min(3, Combat.elements_on(t)) if has_h(src, "prismatic>accumulator") else 0

## The Accumulator deck into Prismatic: attuning applies 1 of the new course to the front foe.
static func attuned_to(s: Dictionary, h: Dictionary) -> void:
	if has_h(h, "accumulator>prismatic"):
		var f := _front(s)
		if not f.is_empty():
			Combat._apply_element(s, h, f, Data.ELEMENTS[int(h.get("attuned", 0))], 1, "stable")

## A course turned into another on a foe (Philosopher's Stone; Plaguewright deck into Transmuter).
static func converted(s: Dictionary, h: Dictionary, t: Dictionary, e: String) -> void:
	if has_m(h, "transmuter"):
		t.elements[e] += 1
	if has_h(h, "plaguewright>transmuter") and int(t.elements.toxin) > 0:
		for nb in _neighbours(s, t):
			Combat._apply_element(s, h, nb, "toxin", 1, "stable")

## A hero's card heals a hero. Plaguewright deck into Apothecary: 1 Toxin moves off them onto the front foe.
static func healed(s: Dictionary, h: Dictionary, t: Dictionary) -> void:
	if has_h(h, "plaguewright>apothecary") and t.get("side", "") == "hero" and int(t.elements.toxin) > 0:
		t.elements.toxin -= 1
		var f := _front(s)
		if not f.is_empty():
			Combat._apply_element(s, h, f, "toxin", 1, "stable")

## A flask was used. Apothecary deck into Plaguewright: 1 Toxin on every foe.
static func flask_used(s: Dictionary) -> void:
	var a := hybrid(s, "apothecary>plaguewright")
	if a.is_empty():
		return
	for e in s.enemies.duplicate():
		Combat._apply_element(s, a, e, "toxin", 1, "stable")

## A flask brewed. Apothecary deck into Transmuter: the first each round arrives Improved.
static func brewed_id(s: Dictionary, h: Dictionary, f: String) -> String:
	if has_h(h, "apothecary>transmuter") and Data.CARDS.has(f + "+") and _once(s, "brew_imp_%d" % h.id):
		s.improved.append(f)
		return f + "+"
	return f

## Execute checks. Executioner deck into Bloodletter: a foe's Bleed counts as Doom.
static func execute_doom(h: Dictionary, t: Dictionary) -> int:
	return int(t.st.get("bleed", 0)) if has_h(h, "executioner>bloodletter") else 0

## A Delay landed. Augur deck into Chronomancer: on a foe that means to attack, 2 Omen.
static func delayed(s: Dictionary, h: Dictionary, t: Dictionary) -> void:
	if has_h(h, "augur>chronomancer"):
		var it := Combat.intent_of(t)
		if not it.is_empty() and it.kind == "attack":
			h.omen = int(h.get("omen", 0)) + 2

## Block taken from a foe. Mirrorhex deck into Doomsayer: 1 Doom per 3 Block taken.
static func block_taken(s: Dictionary, h: Dictionary, t: Dictionary, n: int) -> void:
	if has_h(h, "mirrorhex>doomsayer") and n >= 3:
		Combat._add_status(s, h, t, "doom", int(n / 3), false)

## Vigour banked. Chronomancer deck into Augur: 1 Omen each.
static func banked(s: Dictionary, h: Dictionary, n: int) -> void:
	if has_h(h, "chronomancer>augur") and n > 0:
		h.omen = int(h.get("omen", 0)) + n

## Omen spent by a card that spends it all: Certain Sight keeps half; Augur deck into Fatebinder Primes the next action.
static func omen_spent(s: Dictionary, h: Dictionary, amt: int) -> int:
	var keep := 0
	if has_m(h, "augur"):
		keep = int(amt / 2)   # spends only half, rounded up
	if has_h(h, "augur>fatebinder") and amt - keep > 0:
		s.prime += amt - keep
	return keep

## Momentum spent by a Finisher: Unbroken Measure takes away only half, rounded down.
static func momentum_kept(h: Dictionary, amt: int) -> int:
	return amt - int(amt / 2) if has_m(h, "bladedancer") else 0

## Stacks taken off a hero or foe onto the Vessel (Ever Open; Hearth deck into Mouth and into Whole).
static func took(s: Dictionary, v: Dictionary, from: Dictionary, el: String, amt: int, held_before: int) -> void:
	if from.get("side", "") != "hero" or amt <= 0:
		return
	if has_m(v, "hearth"):
		Combat._heal(s, from, amt)
	if has_h(v, "hearth>whole") and held_before <= 0:
		Combat._hold(s, v, el, 1)
	if has_h(v, "hearth>mouth"):
		var tr: Dictionary = v.get("took_round", {})
		tr[el] = int(tr.get(el, 0)) + amt
		v.took_round = tr

## How a held stack is given: Volatile for the Hearth deck into Mouth (stacks taken off heroes this round) and the
## Whole deck into Mouth (while Whole).
static func give_attr(v: Dictionary, el: String, attr: String) -> String:
	if has_h(v, "whole>mouth") and whole(v):
		return "volatile"
	if has_h(v, "hearth>mouth") and int(v.get("took_round", {}).get(el, 0)) > 0:
		return "volatile"
	return attr

## The Mouth deck into Whole: giving away the last stack of a course leaves 1 held.
static func give_amount(v: Dictionary, el: String, amt: int) -> int:
	if has_h(v, "mouth>whole") and amt >= int(v.held[el]):
		return max(0, amt - 1)
	return amt

static func gave(s: Dictionary, v: Dictionary, t: Dictionary, el: String, n: int, total: int) -> void:
	if el != "" and has_h(v, "hearth>mouth"):
		var tr: Dictionary = v.get("took_round", {})
		tr[el] = max(0, int(tr.get(el, 0)) - n)
	if has_h(v, "mouth>hearth") and total >= 3 and t.get("side", "") == "enemy":
		var w := _most_wounded(s)
		if not w.is_empty():
			Combat._gain_block(s, w, 2)

## Held stacks fade at round end unless Always Whole holds them.
static func hold_keeps(v: Dictionary) -> bool:
	return has_m(v, "whole") and whole(v)

## A foe died of Doom. Doomsayer deck into Pactbound: heal 3 and gain 1 Might for the fight.
static func doom_death(s: Dictionary) -> void:
	var h := hybrid(s, "doomsayer>pactbound")
	if not h.is_empty():
		Combat._heal(s, h, 3)
		h.st.might += 1

## Thorns halve at round end, except on a Thornguard who has mastered them.
static func thorns_keep(u: Dictionary) -> bool:
	return has_m(u, "thornguard")

## Bleed falls by 1 when it ticks, except on foes while the Bloodletter's mastery holds.
static func bleed_holds(s: Dictionary, u: Dictionary) -> bool:
	return u.get("side", "") == "enemy" and not mastery(s, "bloodletter").is_empty()

## Fire on a foe with Toxin burns 1 more (Transmuter deck into Plaguewright).
static func burn_bonus(s: Dictionary, u: Dictionary) -> int:
	return 1 if u.get("side", "") == "enemy" and int(u.elements.toxin) > 0 and not hybrid(s, "transmuter>plaguewright").is_empty() else 0

## Stopped Clock (the Chronomancer's mastery; Cole, 2026-12-10): a foe it Delays deals less with the action it owes
## (Combat.STOPPED_CLOCK). It used to let Delay hold the same foe two rounds in a row, which Tenacity now forbids
## for everyone.
static func delay_weakens(h: Dictionary) -> bool:
	return has_m(h, "chronomancer")

## An Echo keeps the Prime of the action it echoes (Chronomancer deck into Fatebinder).
static func echo_keeps_prime(h: Dictionary) -> bool:
	return has_h(h, "chronomancer>fatebinder")

## A Bleed applier Marking a bleeding foe (Bloodletter deck into Executioner): its Bleed doubles, once a round.
static func marked(s: Dictionary, h: Dictionary, t: Dictionary) -> void:
	if has_h(h, "bloodletter>executioner") and t.get("side", "") == "enemy" and int(t.st.get("bleed", 0)) > 0 \
			and _once(s, "bl_ex_%d" % h.id):
		t.st.bleed = int(t.st.bleed) * 2
		Combat._ev(s, {"t": "status", "unit": t.id, "text": "Bleed doubled"})

# ------------------------------------------------------------------ the Pursuivant (2026-12-17)
## A Shot begins. Arbalester deck into Inquisitor: a Shot at a foe with Ward strips all of it before the hit.
static func shot_begins(s: Dictionary, h: Dictionary, t: Dictionary, ctx: Dictionary) -> void:
	if t.is_empty() or t.get("side", "") != "enemy" or t.dead:
		return
	if has_h(h, "arbalester>inquisitor") and int(t.ward) > 0:
		var w: int = int(t.ward)
		t.ward = 0
		ctx.ward_lost = int(ctx.get("ward_lost", 0)) + w
		ctx.ward_foes = int(ctx.get("ward_foes", 0)) + 1
		Combat.tally(s, "ward_stripped", w)
		Combat._ev(s, {"t": "status", "unit": t.id, "text": "-%d Ward" % w, "sfx": "ward.negate"})
	# Pyrewarden deck into Arbalester: a Shot at a foe carrying Fire gains Pierce 2
	if has_h(h, "pyrewarden>arbalester") and int(t.elements.fire) > 0:
		ctx.pierce_bonus = int(ctx.get("pierce_bonus", 0)) + 2

## More Pierce a hero's bolts carry beyond the card's own (none yet outside the Shot bonuses).
static func pierce_bonus(_s: Dictionary, _h: Dictionary, _t: Dictionary, _ctx: Dictionary) -> int:
	return 0

## A Pierce reached foe e. Arbalester deck into Pyrewarden: it also lays 1 Fire.
static func pierced(s: Dictionary, h: Dictionary, e: Dictionary) -> void:
	if has_h(h, "arbalester>pyrewarden") and not e.dead:
		Combat._apply_element(s, h, e, "fire", 1, "stable")

## A foe Confesses. Inquisitor deck into Pyrewarden: to Fire or Water, it gains 1 of it. Pyrewarden deck into
## Inquisitor: to a course it carries, one stack of it Conjoins.
static func confessed(s: Dictionary, h: Dictionary, t: Dictionary, e: String) -> void:
	if t.dead or not e in Data.ELEMENTS:
		return
	if has_h(h, "inquisitor>pyrewarden") and e in ["fire", "water"]:
		Combat._apply_element(s, h, t, e, 1, "stable")
	if has_h(h, "pyrewarden>inquisitor") and int(t.elements[e]) > 0:
		t.elements[e] -= 1
		Combat._apply_element(s, h, t, e, 1, "volatile")

## Auto-da-fe (each one in play): a course landing on a Confessed foe gains 1 more stack.
static func auto_da_fe(s: Dictionary) -> int:
	var n := 0
	for h in s.heroes:
		if not h.dead:
			n += int(h.st.get("auto_da_fe", 0))
	return n

## Ward a foe is about to gain. Witch's Bridle: none while it carries Fire. Book of Names: the first Ward each round
## goes to its holder instead. Returns what the foe keeps.
static func foe_ward(s: Dictionary, t: Dictionary, w: int) -> int:
	if w <= 0:
		return w
	for h in s.heroes:
		if h.dead:
			continue
		if int(h.st.get("bridle", 0)) > 0 and int(t.elements.fire) > 0:
			Combat._ev(s, {"t": "status", "unit": t.id, "text": "Bridled: no Ward"})
			return 0
	for h in s.heroes:
		if not h.dead and int(h.st.get("book_of_names", 0)) > 0 and _once(s, "book_of_names_%d" % h.id):
			h.ward = int(h.ward) + w
			Combat._ev(s, {"t": "status", "unit": h.id, "text": "Book of Names: +%d Ward" % w})
			return 0
	return w

## A foe is about to die: what it passes to the foe behind. The Stake (the Pyrewarden's mastery): all its Fire.
## Heretic's Stake on it this round: 2 Volatile Fire.
static func foe_dying(s: Dictionary, u: Dictionary, line: Array) -> void:
	var nxt: Dictionary = {}
	for e in line:
		if not e.dead:
			nxt = e
			break
	if nxt.is_empty():
		return
	var st := mastery(s, "pyrewarden")
	if not st.is_empty() and int(u.elements.fire) > 0:
		Combat._ev(s, {"t": "status", "unit": nxt.id, "text": "The Stake"})
		Combat._apply_element(s, st, nxt, "fire", int(u.elements.fire), "stable")
	if int(u.st.get("stake", 0)) > 0:
		var who := Combat.find(s, int(u.get("stake_by", -1)))
		Combat._apply_element(s, who if not who.is_empty() else {"side": "hero", "st": {"focus": 0}, "id": -1}, nxt, "fire", int(u.st.stake), "volatile")

# ------------------------------------------------------------------ the Billman (2026-12-17)
## The hero in front of `h`, or {}.
static func front_of(s: Dictionary, h: Dictionary) -> Dictionary:
	return Combat.in_front_of(s, h)

## A hero's card moved foe t from rank r0. Undertow (the Hookman's mastery): one Stable stack on it turns Volatile,
## once per foe a round. Hookman deck into Shieldmate: a pulled foe that means to strike the hero in front of you gives
## them 3 Block. Hookman deck into Breaker: a foe you move loses 2 Block.
static func foe_moved(s: Dictionary, h: Dictionary, t: Dictionary, r0: int) -> void:
	if t.dead:
		return
	var um := mastery(s, "hookman")
	if not um.is_empty() and _once(s, "undertow_%d" % int(t.id)) and Combat.elements_on(t) > 0:
		Combat._ev(s, {"t": "status", "unit": t.id, "text": "Undertow"})
		Combat._exec(s, um, {"name": "Undertow", "cat": "physical", "fx": [{"t": "react", "n": 1}]}, [t], {"x": 0, "half": false, "prime": 0}, false)
	if t.dead:
		return
	if has_h(h, "hookman>shieldmate") and Combat.rank_of(s, t) < r0:
		var f := front_of(s, h)
		if not f.is_empty() and Combat.strikes(s, t, f):
			Combat._gain_block(s, f, 3)
	if has_h(h, "hookman>breaker") and int(t.block) > 0:
		t.block = max(0, int(t.block) - 2)
		Combat._ev(s, {"t": "status", "unit": t.id, "text": "-2 Block"})
		if int(t.block) == 0:
			block_broken(s, h, t)

## A hero's card broke a foe's Block to 0. Breaker deck into Hookman: it is pulled forward 1. Breaker deck into
## Shieldmate: the hero in front of you gains 3 Block.
static func block_broken(s: Dictionary, h: Dictionary, t: Dictionary) -> void:
	if t.dead:
		return
	if has_h(h, "breaker>hookman") and _once(s, "br_hook_%d_%d" % [h.id, t.id]):
		var r0 := Combat.rank_of(s, t)
		Combat._move(s, t, -1)
		Combat._moved_by(s, h, t, r0)
	if has_h(h, "breaker>shieldmate"):
		var f := front_of(s, h)
		if not f.is_empty():
			Combat._gain_block(s, f, 3)

## The hero swapped forward with the hero in front. Shieldmate deck into Hookman: pull the nearest foe beyond rank 1
## forward 1.
static func swapped_forward(s: Dictionary, h: Dictionary, _other: Dictionary) -> void:
	if not has_h(h, "shieldmate>hookman"):
		return
	for e in s.enemies:
		if not e.dead and Combat.rank_of(s, e) > 1:
			var r0 := Combat.rank_of(s, e)
			Combat._move(s, e, -1)
			Combat._moved_by(s, h, e, r0)
			return

## Net and Bill: while it holds, foes cannot step back, step up or swap on their own.
static func netted(s: Dictionary) -> bool:
	for h in s.heroes:
		if not h.dead and int(h.st.get("net", 0)) > 0:
			return true
	return false

## The Schiltron: while a hero stands in front of its holder, they take 2 less from each hit, and the holder deals 2 more.
static func line_mod(s: Dictionary, src: Dictionary, t: Dictionary, d: int) -> int:
	if src.get("side", "") == "hero" and int(src.get("st", {}).get("schiltron", 0)) > 0 and not front_of(s, src).is_empty():
		d += 2
	if t.get("side", "") == "hero" and not t.dead:
		var i: int = s.heroes.find(t)
		if i >= 0 and i + 1 < s.heroes.size():
			var b: Dictionary = s.heroes[i + 1]
			if not b.dead and int(b.st.get("schiltron", 0)) > 0:
				d = max(0, d - 2)
	return d

## After a hero's card: the Billman's mastery and the Shieldmate hybrid that read the card just played.
## Shoulder to Shoulder (the Shieldmate's mastery): when the hero in front of you plays an attack, your next hit deals 3
## more (up to 9 a round). Splitter (the Breaker's mastery): a foe your card leaves with no Block and no Armor is
## Vulnerable for 1 round, once per foe a round. Shieldmate deck into Breaker: your sweeps give the hero in front 2 Block.
static func line_after_play(s: Dictionary, h: Dictionary, c: Dictionary, targets: Array) -> void:
	var attack: bool = c.get("target", "") in ["enemy", "all_enemies"] and Combat._deals_damage(c)
	if attack:
		var i: int = s.heroes.find(h)
		if i >= 0 and i + 1 < s.heroes.size():
			var b: Dictionary = s.heroes[i + 1]
			if not b.dead and has_m(b, "shieldmate") and int(b.st.get("shoulder", 0)) < 9:
				b.st.shoulder = int(b.st.get("shoulder", 0)) + 3
				b.st.empower = int(b.st.get("empower", 0)) + 3
				Combat._ev(s, {"t": "status", "unit": b.id, "text": "Shoulder to Shoulder"})
	if has_m(h, "breaker"):
		var hit_list: Array = targets.duplicate()
		for f in c.get("fx", []):
			if String(f.get("to", "")) in ["ranks", "all_enemies", "behind_all"]:
				hit_list = s.enemies.duplicate()
		for e in hit_list:
			if typeof(e) == TYPE_DICTIONARY and e.get("side", "") == "enemy" and not e.dead and int(e.block) == 0 and int(e.armor) == 0 \
					and _once(s, "splitter_%d" % int(e.id)):
				Combat._add_status(s, h, e, "vulnerable", 1, false)
	if has_h(h, "shieldmate>breaker") and _sweep(c):
		var f := front_of(s, h)
		if not f.is_empty():
			Combat._gain_block(s, f, 2)

static func _sweep(c: Dictionary) -> bool:
	for f in c.get("fx", []):
		if String(f.get("t", "")) == "dmg" and String(f.get("to", "")) == "ranks":
			return true
	return false

## Inquisitor deck into Arbalester: stripping 3 or more Ward with one card Spans the bow.
static func ward_stripped(s: Dictionary, h: Dictionary, n: int) -> void:
	if has_h(h, "inquisitor>arbalester") and n >= 3:
		Combat._span(s, h, 1)
