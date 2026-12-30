class_name Keys
extends RefCounted
## The keyboard shortcuts a player can change (2026-12-10). Each has an id, the name shown on the Controls page and
## the key it starts on; a changed key is saved in the settings under "keys". The game asks Keys.pressed(ev, id)
## instead of comparing key codes.
## Not changeable, and always on beside these: Esc (cancel, close, open the settings), Enter (plays the Ordo as well
## as its own key), Ctrl+Z / Cmd+Z (takes back the last card), Alt+Enter and Cmd+Ctrl+F (fullscreen).
const ACTIONS := [
	["play", "Play the Ordo", KEY_SPACE],
	["take_back", "Take back the last card", KEY_BACKSPACE],
	["hero_1", "Choose the hero in rank I", KEY_1],
	["hero_2", "Choose the hero in rank II", KEY_2],
	["hero_3", "Choose the hero in rank III", KEY_3],
	["hero_4", "Choose the hero in rank IV", KEY_4],
	["log", "Open the fight's record", KEY_L],
	["glossary", "Open the glossary", KEY_G],
	["paths", "Open the Paths sheet", KEY_P],
	["deck", "Open a hero's deck in a fight", KEY_D],
	["fullscreen", "Windowed or fullscreen", KEY_F11],
]
## Keys that cannot be given to a shortcut: they already mean something everywhere.
const RESERVED := [KEY_ESCAPE, KEY_ENTER, KEY_KP_ENTER, KEY_TAB, KEY_SHIFT, KEY_CTRL, KEY_ALT, KEY_META, KEY_CAPSLOCK]

static func default_of(id: String) -> int:
	for a in ACTIONS:
		if a[0] == id:
			return int(a[2])
	return KEY_NONE

static func code(id: String) -> int:
	var m = UiStyle.settings.get("keys", {})
	if typeof(m) == TYPE_DICTIONARY and m.has(id):
		return int(m[id])
	return default_of(id)

## True when this key press is the shortcut's key (with no Ctrl, Alt or Cmd held: those belong to other shortcuts).
static func pressed(ev: InputEvent, id: String) -> bool:
	if not (ev is InputEventKey) or not ev.pressed or ev.echo:
		return false
	var k := ev as InputEventKey
	return k.keycode == code(id) and not k.ctrl_pressed and not k.alt_pressed and not k.meta_pressed

static func name_of(id: String) -> String:
	return key_name(code(id))

static func key_name(k: int) -> String:
	if k == KEY_NONE:
		return "none"
	return OS.get_keycode_string(k)

## Gives the shortcut a new key and saves it. A key another shortcut holds is swapped with this one's old key, so no
## two shortcuts ever share a key. Returns the name of the shortcut it swapped with ("" if none), or "reserved".
static func assign(id: String, k: int) -> String:
	if RESERVED.has(k) or k == KEY_NONE:
		return "reserved"
	var m = UiStyle.settings.get("keys", {})
	if typeof(m) != TYPE_DICTIONARY:
		m = {}
	var old := code(id)
	var swapped := ""
	for a in ACTIONS:
		if a[0] != id and code(a[0]) == k:
			m[a[0]] = old
			swapped = String(a[1])
	m[id] = k
	# keep only what differs from the starting keys
	for a in ACTIONS:
		if m.has(a[0]) and int(m[a[0]]) == int(a[2]):
			m.erase(a[0])
	UiStyle.settings["keys"] = m
	UiStyle.save_settings()
	return swapped

static func reset() -> void:
	UiStyle.settings.erase("keys")
	UiStyle.save_settings()
