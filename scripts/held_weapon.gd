class_name HeldWeapon
extends RefCounted
## The weapon a hero was given, seen in their hands in a fight (Cole, 2026-12-24; tools/art/held_weapons.py draws them and writes the table).
## It only looks: which weapon it is is read from the run's own gear when the figure is made. Nothing of it is written into the fight's state, the save or
## what co-op players send each other, and no rule knows of it. Five paths keep their own thing in hand.
## "held_weapons": false in the settings file shows every hero with what they were drawn with.

const FILE := "res://data/held_weapons.json"
const ART := "res://assets/art/held/"

static func on() -> bool:
	return bool(UiStyle.settings.get("held_weapons", true))

## The weapon this hero of the run wears, "" for none.
static func worn(run_index: int) -> String:
	var heroes: Array = Run.r.get("heroes", [])
	if run_index < 0 or run_index >= heroes.size():
		return ""
	return String(heroes[run_index].get("gear", {}).get("weapon", {}).get("id", ""))

## What to lay over the figure (BoneRig.hold), or {}: switched off, nothing worn, or a figure that keeps what it was drawn with.
static func of(run_index: int, rig_key: String) -> Dictionary:
	return entry(worn(run_index), rig_key) if on() else {}

static func entry(id: String, rig_key: String) -> Dictionary:
	if id == "" or not FileAccess.file_exists(FILE):
		return {}
	var w: Dictionary = (Data._load_json(FILE) as Dictionary).get(id, {})
	if not w.get("rigs", {}).has(rig_key):
		return {}
	var e: Dictionary = (w.rigs[rig_key] as Dictionary).duplicate(true)
	for p in e.put + ([e.thrown] if e.has("thrown") else []):
		p.file = ART + String(p.file)
	e.swap = w.get("swap", {})
	e.bow = w.get("bow", {})
	e.upright = w.get("upright", {})
	return e

## Its pictures, for the fight's loading (FightLoad).
static func pictures(run_index: int, rig_key: String) -> Array:
	var out := []
	var e := of(run_index, rig_key)
	for p in e.get("put", []) + ([e.thrown] if e.has("thrown") else []):
		for end in [".webp", "_s.webp"]:
			if ResourceLoader.exists(String(p.file) + end):
				out.append(String(p.file) + end)
	return out
