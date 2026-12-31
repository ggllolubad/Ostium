class_name Demo
extends RefCounted
## The browser demo (Cole, 2026-12-06): itch.io visitors can play Ostium in the page before downloading. It is a slice
## of the game, not the whole of it, and says so: the church (the abbey yard stays turned to it; the other buildings
## are in the full game), the crypt tutorial beneath it, and one Hunt in the first world, after the Drowned King.
## Every other door stays shut with a note that it is in the full game, co-op is left out (browsers cannot open the
## ENet port it uses), and beating the King the first time shows the end-of-demo sheet pointing to the free download.
##
## On in the "Web demo" export preset (custom feature "demo"); `-- --demo` turns it on in the editor or a desktop build
## for testing. Saves in the browser stay in user://, which Godot keeps in the browser's own storage.

const WORLD := "drowned"
const RULER := "drowned_king"   # the one Hunt the demo offers (Cole, 2026-12-06: the church, the crypt and one ruler)
const BUILDING := "church"      # the only building of the abbey yard the demo opens; the view stays turned to it
const LAYERS := 8               # its Hunt is shorter than the full game's 13 (Cole, 2026-12-30)
const FULL_GAME := "https://greylanternproductions.itch.io/ostium"
const DISCORD := "https://discord.gg/xHvkPQNhpN"

static var _on := -1

static func active() -> bool:
	if _on < 0:
		_on = 1 if OS.has_feature("demo") or OS.get_cmdline_user_args().has("--demo") else 0
	return _on == 1

## Running in a browser (the demo, or any web export).
static func web() -> bool:
	return OS.has_feature("web")

## Whether a world's door can ever open in this build.
static func world_in_demo(w: String) -> bool:
	return not active() or w == WORLD

const LOCKED_NOTE := "In the full game. This demo covers the first world, the Drowned Kingdom; the other fourteen worlds are in the free download."
const ABBEY_NOTE := "The abbey's buildings are in the full game, a free download. This demo is the church, the crypt beneath it and one Hunt in the first world."
const RULER_NOTE := "The demo sends you after one ruler. The full game has two more here, and three in every other world."

## The demo's first Hunt is gentler (2026-12-30). Most people who open it have never played, have no
## Guesthouse to sign a fourth hero at, and leave for good when it goes badly: the balance
## bots' beginner lost every one of 24. Foe health and damage are both multiplied by EASE_FROM in the first room,
## rising step by step to EASE_TO at the King. Off once the King has fallen: the demo then plays as the full game does.
const EASE_FROM := 0.55
const EASE_TO := 0.8
## Kept out of the first rooms: two armoured foes that shrug off steel, 18 rounds for a beginner where the others take 5.
const NOT_FIRST := ["The Barnacle Gate"]

static func easing() -> bool:
	return active() and not Run.guest and not bool(Run.meta.get("demo_done", false))

static func ease_at(layer: int, last: int) -> float:
	return lerpf(EASE_FROM, EASE_TO, clampf(float(layer - 1) / maxi(1, last - 1), 0.0, 1.0)) if easing() else 1.0

## Opens the full game's page (a new tab in the browser).
static func open_full_game() -> void:
	OS.shell_open(FULL_GAME)
