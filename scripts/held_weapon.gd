class_name HeldWeapon
extends RefCounted
## The weapon a hero was given, seen in their fist in a fight (trial for Cole, 2026-12-24; tools/art/held_weapons.py draws them).
## Off unless the settings file says "held_weapons": true. It only looks: which weapon it is is read from the run's own gear when the figure is
## made, nothing of it is written into the fight's state, the save or what co-op players send each other.

const FILE := "res://data/held_weapons.json"

static func on() -> bool:
	return bool(UiStyle.settings.get("held_weapons", false))

## The weapon's layer for this figure, or {} (switched off, nothing equipped, not drawn yet, or a rig whose hand holds something else).
static func of(run_index: int, rig_key: String) -> Dictionary:
	if not on() or run_index < 0:
		return {}
	var heroes: Array = Run.r.get("heroes", [])
	if run_index >= heroes.size():
		return {}
	var it: Dictionary = heroes[run_index].get("gear", {}).get("weapon", {})
	return entry(String(it.get("id", "")), rig_key)

static func entry(id: String, rig_key: String) -> Dictionary:
	if id == "" or not FileAccess.file_exists(FILE):
		return {}
	var e: Dictionary = (Data._load_json(FILE) as Dictionary).get(id, {})
	if e.is_empty() or not (e.rigs as Array).has(rig_key):
		return {}
	e = e.duplicate()
	e.file = "res://assets/art/held/" + id
	return e
