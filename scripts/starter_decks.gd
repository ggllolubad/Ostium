class_name StarterDecks
extends RefCounted
## Alternate starting decks (Cole, 2026-12-08): one per path for every calling, beside the standard starter.
## data/starter_decks.json (edited by hand, checked by tools/content/check_data.py) holds each deck's ten cards, its Ostia price
## and its own task (the card-unlock kinds in scripts/unlocks.gd: tally, feat, progress). A deck whose task is done
## can be bought at the Chapter House (Run.meta.decks_owned); a hero then brings it on the Prepare screen
## (roster hero "start_deck", kept for the next descent like the Elementalist's course). The playtest unlock-all
## opens every deck without buying.

static var _data: Dictionary = {}

static func all() -> Dictionary:
	if _data.is_empty():
		var f := FileAccess.open("res://data/starter_decks.json", FileAccess.READ)
		if f != null:
			var v = JSON.parse_string(f.get_as_text())
			if typeof(v) == TYPE_DICTIONARY:
				_data = v.get("decks", {})
	return _data

static func deck(id: String) -> Dictionary:
	return all().get(id, {})

## A calling's decks in the order of its paths.
static func for_calling(cls: String) -> Array:
	var out := []
	var subs = Data.HEROES.get(cls, {}).get("subclasses", {})
	for p in (subs.keys() if typeof(subs) == TYPE_DICTIONARY else subs):
		var id := "%s:%s" % [cls, p]
		if all().has(id):
			out.append(id)
	return out

## The deck's display name: its path's ("Bladedancer").
static func name_of(id: String) -> String:
	if id == "":
		return "Standard"
	var d := deck(id)
	var subs = Data.HEROES.get(String(d.get("cls", "")), {}).get("subclasses", {})
	if typeof(subs) == TYPE_DICTIONARY and subs.has(d.get("path", "")):
		return String(subs[d.path])
	return String(d.get("path", id)).capitalize()

static func task(id: String) -> Dictionary:
	return deck(id).get("task", {})

static func task_done(id: String) -> bool:
	var t := task(id)
	return not t.is_empty() and Unlocks.done(t)

static func owned(id: String) -> bool:
	return Run.playtest_all() or Run.meta.get("decks_owned", []).has(id)

## Buys a deck at the Chapter House. Returns "" or why not.
static func buy(id: String) -> String:
	var d := deck(id)
	if d.is_empty() or owned(id):
		return ""
	if not task_done(id):
		return "Not yet earned: " + String(task(id).get("text", ""))
	if int(Run.meta.get("ostia", 0)) < int(d.cost):
		return "Not enough Ostia."
	Run.meta.ostia = int(Run.meta.ostia) - int(d.cost)
	if not Run.meta.has("decks_owned"):
		Run.meta.decks_owned = []
	Run.meta.decks_owned.append(id)
	Run.meta_save()
	return ""

## The decks a hero may bring: "" (the standard starter) and every owned deck of its calling.
static func choices(h: Dictionary) -> Array:
	var out := [""]
	for id in for_calling(String(h.get("key", ""))):
		if owned(id):
			out.append(id)
	return out

## The ten cards a hero starts a descent with: its chosen deck if it may still bring it, else the standard starter.
static func cards_for(h: Dictionary) -> Array:
	var id := String(h.get("start_deck", ""))
	var d := deck(id)
	if id != "" and not d.is_empty() and String(d.cls) == String(h.get("key", "")) and owned(id):
		return d.cards.duplicate()
	return Data.HEROES[h.key].deck.duplicate()
