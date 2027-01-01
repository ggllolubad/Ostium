class_name CardMotion
extends RefCounted
## Which motion a card plays (animation phase, 2026-12-04). A card picks a slot from what it does and whom it
## targets; each calling's set (data/motions/hero_<calling>.json, "slots") plays that slot in its own way, and a slot
## with several clips gives each card one of them for good (the same card always moves the same way).
## data/motions/cards.json can name a clip for a single card ({"card_id": "clip"}) where the rule picks badly.

const DMG := ["dmg", "coup", "dmg_per_element", "execute", "bash_stun"]
const DEF := ["block", "guard", "armor", "ward", "self_block", "steal_block"]
const MOVE := ["swap", "retreat", "advance", "to_front"]
const ALLY := ["ally", "adjacent_ally", "all_allies", "ally_other"]

static var _over := {}
static var _loaded := false

static func slot_for(c: Dictionary) -> String:
	var types := {}
	var big := 0
	for f in c.get("fx", []):
		types[String(f.t)] = true
		if DMG.has(String(f.t)):
			big = max(big, int(f.get("n", 0)) * max(1, int(f.get("times", f.get("hits", 1)))))
	var tg := String(c.get("target", "none"))
	for t in DMG:
		if types.has(t):
			if tg == "all_enemies":
				return "sweep"
			return "heavy" if int(c.get("cost", 1)) >= 2 or big >= 12 else "strike"
	for t in MOVE:
		if types.has(t):
			return "dodge"
	for t in DEF:
		if types.has(t):
			if ALLY.has(tg):
				return "protect"
			if tg in ["enemy", "all_enemies"]:
				return "hex"
			return "guard"
	if types.has("heal"):
		if ALLY.has(tg):
			return "aid"
		return "hex" if tg == "enemy" else "self"
	match tg:
		"enemy":
			return "hex"
		"all_enemies":
			return "sweep"
		"self":
			return "pay" if types.has("self_dmg") else "self"      # what it costs her is what is seen
		"none":
			return "focus"
	if ALLY.has(tg):
		return "aid"
	return "focus"

## The clip a card plays in a set (or "" when the set has none).
static func clip_for(card_id: String, set_d: Dictionary) -> String:
	if not _loaded:
		_loaded = true
		var p := Motion.DIR + "cards.json"
		if FileAccess.file_exists(p):
			var j: Variant = JSON.parse_string(FileAccess.get_file_as_string(p))
			if j is Dictionary:
				_over = j
	# a path can stand one clip in for another its figure cannot play (the Executioner has no dagger)
	var swap: Dictionary = set_d.get("swap", {})
	if _over.has(card_id) and set_d.has(String(_over[card_id])):
		return String(swap.get(String(_over[card_id]), _over[card_id]))
	if not Data.CARDS.has(card_id):
		return ""
	var slot := slot_for(Data.CARDS[card_id])
	if slot == "pay" and not set_d.get("slots", {}).has("pay"):
		slot = "self"
	var opts: Array = set_d.get("slots", {}).get(slot, [])
	if opts.is_empty():
		return ""
	var c := String(opts[abs(hash(card_id)) % opts.size()])
	return String(swap.get(c, c))
