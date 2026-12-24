class_name Tale
extends RefCounted
## The story as the player meets it (Cole, 2026-12-24: "why they're going where they are going and what they learn ...
## people could play the game and not know the story of what they did at all"). The words are in data/tale.json. They
## come at the moments nobody passes by: the Abbot's first conversation in the church, a page on first entering a world,
## what lies behind the midpoint guardian, a page when the ruler falls, the Abbot's word at the next visit to the church,
## and a keeper's greeting when their old world opens or is cleared. The Codex keeps all of it (The Story).
##
## Each is told once a save. What has been told is in meta.tale; what this descent still has to tell is in Run.r.tale,
## settled when it sets out, so that every machine in a co-op descent turns the same pages. The screens are TaleView's.

static var D: Dictionary = Data._load_json("res://data/tale.json")

static func world(wk: String) -> Dictionary:
	return D.worlds.get(wk, {})

static func told(key: String) -> bool:
	return Run.meta.get("tale", {}).has(key)

static func tell(key: String) -> void:
	if not Run.meta.has("tale"):
		Run.meta["tale"] = {}
	Run.meta.tale[key] = true

## The question this world's act asks.
static func question(wk: String) -> String:
	return String(D.questions[clampi(int(Data.WORLDS[wk].act) - 1, 0, 4)])

## The world whose door opens after this one, "" after the last.
static func next_world(wk: String) -> String:
	var i: int = Data.STORY.order.find(wk)
	return String(Data.STORY.order[i + 1]) if i >= 0 and i + 1 < Data.STORY.order.size() else ""

## The company sets out (or presses on): what this descent has to tell. A cleared world has told its story; only a
## Hunt finds the way on and brings home a Tooth.
static func set_out() -> void:
	var wk := String(Run.r.get("world", "drowned"))
	var owed := {}
	if not Run.meta.get("cleared", []).has(wk) and not world(wk).is_empty():
		var hunt := Run.shape_id() == "hunt"
		if not told("arrive:" + wk):
			owed["arrive"] = true
		if hunt and not told("found:" + wk):
			owed["found"] = true
		if hunt:
			owed["won"] = true
	Run.r["tale"] = owed
	Run.save()

static func owes(kind: String) -> bool:
	return Run.r.get("tale", {}).has(kind)

## A page has been read: it is not shown again.
static func turned(kind: String) -> void:
	var wk := String(Run.r.get("world", "drowned"))
	Run.r.get("tale", {}).erase(kind)
	tell(kind + ":" + wk)
	Run.meta_save()
	Run.save()

## The Abbot's first conversation, for a save that has not begun yet.
static func intro_due() -> bool:
	return not Run.guest and not told("intro") and int(Run.meta.get("runs", 0)) == 0 and Run.meta.get("cleared", []).is_empty()

## The newest world cleared of which the Abbot has not yet spoken, "" if none. A save from before the story was told
## this way owes nothing for the worlds it had cleared already.
static func abbot_owes() -> String:
	if Run.guest:
		return ""
	var out := ""
	for wk in Data.STORY.order:
		if told("won:" + wk) and not told("abbot:" + wk) and Run.meta.get("cleared", []).has(wk):
			out = wk
	return out

## A keeper's greeting: their word on their old world when its door has opened or its Tooth has come home, else one of
## their usual lines. `heard`: the player has gone in to them, so the word is not said again at the next visit.
static func hello(shop: String, heard := false) -> String:
	var kp: Dictionary = Abbey.A.keepers.get(shop, {})
	var k: Dictionary = D.keepers.get(shop, {})
	if not k.is_empty():
		var wk := String(k.world)
		var say := ""
		if told("won:" + wk) and Run.meta.get("cleared", []).has(wk):
			say = "clear"
		elif Run.meta.get("doors", []).has(wk) and not Run.meta.get("cleared", []).has(wk):
			say = "open"
		if say != "" and not told("%s:%s" % [say, shop]):
			if heard:
				tell("%s:%s" % [say, shop])
				Run.meta_save()
			return String(k[say])
	return String(Abbey.pick(kp.hello)) if not kp.is_empty() else ""
