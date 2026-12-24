# spoils: the end of a fight on the floor of its room, and the camp (2026-12-23)
**Status:** A ("Where They Fell") is BUILT as a pilot for four rooms: belfry (dark), barrow_mound (bright snow), brine_grotto (wet), throne (the Drowned King). The camp ("The Cloth") is MOCKUPS ONLY. The first mockups and the ranking of other screens are at the foot of this file.
Cole's rulings (2026-12-23): A for fights, B for camps; what is not clicked goes into the pack; one hero at a time; no fallen foe, only a little blood; for rulers one thing of theirs in 3D; the most important thing in the middle and lower middle; no parchment under the heroes; ampoules for health and stress.

## The pilot: how it is made
- `scripts/spoils_view.gd` the scene and its steps · `spoils_fall.gd` the camera going down (0.8 s, no pictures drawn beforehand: the fight's last frame is stood up in metres and one eye moves) · `spoils_thing.gd` a thing with its shadow · `card_lie.gd` a real card lying in any scene (for the tables too).
- RunUI asks it at each step (`show_reward` -> `spoils.step()`); its buttons are RunUI's own, so co-op, save and telemetry are unchanged. Long reading (calling) and whole decks (strike, swap, upgrade) are still sheets, laid over the floor.
- Switch: setting `spoils_floor` false, or `--old-spoils`. A room without `assets/art/spoils/<room>/floor.webp` keeps the old sheets.
- **A new room:** one line in `art/party/scenes/floors/rooms.json` (spot, grain, chips, how far blood spreads), then `render 'cmd <name> python3 tools/art/spoils_floors.py <room>'`. A room that is redrawn must be drawn again here. A ruler's thing: a header like `crown_drowned_king.h` with thing(), thinglay(), thingsurf().
- Loot: `python3 tools/art/spoils_things.py <ids>`, from the shared library items3d. **Draw again when solids has finished his redraw of about 46 things.**
- Coins: `_gather` uses UiFeel.send with `froms` and `each`, so each coin leaves the floor as it is heard to land. Keep it so.

## Checked, and not checked
- tests/spoils_test.gd (45 checks, in the release gate): every reward, skip, strike, swap, giving, the relic cap, levels, callings, upgrades, reload in the middle, guardian to camp, ruler, the switch, and "the floor gives exactly what the sheets give". Co-op: the two-player test passes with every fight ending on a floor.
- Found by it: in co-op the host's Press on could leave the other player's cards behind. It now waits for a player who is there.
- Clicks with three heroes: 4 (three choices and Press on), against 4 to 7 sheets.
- Cost measured without a graphics card's help: the way down 0.9 ms a frame, a moving card 1.6 ms, printing one card's face 23 ms (so faces are printed a few frames apart). Not measured on a real player's machine.
- NOT done: the crypt and the Gauntlet (main.gd has its own copy of these screens); the gamepad was not tried by hand; macOS only through the usual export; no independent grade yet.
- The shared test copy can catch another helper's half-saved file: read a shot's log for ERROR before believing the picture. It happened at 20:58.

## The camp: every part, from the code
| Where | Part | Costs | On the blanket |
|---|---|---|---|
| Field camp | Rest: heal 30% (40% with the Field Kettle), shed 10 stress | 2 food | bedroll |
| | Talk: shed 25 stress | 2 food | kettle |
| | Hone: each hero upgrades one card, or passes | 2 food | whetstone; then the deck laid out |
| | Mend the kit: each hero strikes one card, or passes | 2 food, 1 tools | tool roll; then the deck |
| | Press on | - | button |
| Waypoint | Infirmary: heal in full, per hero | 20 gold | linen |
| | Respite: shed 40 stress, lifts a Dread, per hero | 15 gold | salts |
| | Treat an injury, per hero | 35 gold or 1 medicine | splint |
| | Forge: set runes, all heroes | - | anvil, with gear |
| | The Company: stats, gear, equip from the pack, deck, belt | - | gear on the anvil's blanket; numbers stay a sheet |
| | Strike a card | 50 gold | sickle, then the deck |
| | Market | - | the merchant's own table (`market`) |
| | Leave | - | button |
Prices are before the vows' and relics' changes. Moving between them: press a thing, the view leans in over the blanket (0.6 s), "Back to the fire" leans out (0.5 s). At most two levels deep, as today.
**What it needs before it can be built:** sitting or resting poses for nine heroes and their paths (the drafts show fighting poses, and they are the weakest thing in the pictures); a fire that moves; one set for the chapter house and one fire with blanket laid into each room a field camp can stand in.
**Honestly weaker than today:** the waypoint now shows all heroes with all prices at once; leaned in it is one hero at a time. The ampoules under each hero by the fire make up for part of it.

---
# Earlier: the first mockups and the ranking (2026-12-23, afternoon)
Asked by Cole: "end of combat screens could be physicalized ... immersive within the world instead of just a UI element". Pictures: sheets/spoils_mockups.jpg and sheets/spoils_*.jpg (1600 x 1000, text at true size).
Real: rooms marched from their own room3 files with a second camera, their own lamps, the house pen; cards shot from the game (tests/card_shots.gd); figures cut from running fights with their room light; the game's icons, fonts, tags, portraits.
Rough: the dead are the standing drawings turned on their side; loot is the side-on icon; numbers and names are made up but follow the code's ranges.

## 1. What the end of a fight gives and asks today (run_ui.after_fight, show_reward; run.after_combat, _queue_rewards)
| Thing | When | Asks | Screens today |
|---|---|---|---|
| Won or lost, room name, layer | always | - | the Victory sheet, "Onward" (1 click) |
| Gold: foe 18 to 27, elite 42 to 51, guardian 60 to 69, ruler 100 to 109 (times relics, vows; Bounty Ribbon +30 on elites) | always | - | same sheet |
| Experience: 4, 10, 16, 24, before vow and shape multipliers | always | - | same sheet |
| Each hero: HP, stress, new injury, level gained, or Fallen | always | - | same sheet |
| A card for each living hero: one of 3 (the Purge 4, a vow 2); rarity shown | every fight but the last | take, take nothing, strike one instead (second screen, Back), replace a Basic (second screen if more than one kind) | 1 a hero |
| Legendary, one of 3 of the path | guardian, in place of the card | the same, no strike | 1 a hero |
| Relic | elite in most shapes, ruler; Long Road's end pays more | take it, leave it | 1 |
| Gear (some for one calling only; sockets) | elite always, else 25% (by shape); the Delve's end one a hero | give to a hero, into the pack | 1 each |
| Rune | 20% (by shape) | nothing ("Onward") | 1 |
| Upgrade a card | after an elite in the Purge | pick a card, or pass | 1 a hero |
| Level up: a talent of three; at level 4 a calling | when experience passes the mark | choose | 1 each |
| The camp opens | after the guardian | - | goes on by itself |
| Curses and Dread caught in the fight go into decks; flasks spoil; the pilgrim loses heart | silently (Chronicle) | - | none: worth showing in the new scene |
Flasks and provisions are never fight spoils (caches, events and shops give them). Ruler's hoard relic and Ostia come on the end sheet. Crypt and Gauntlet have their own copy in main.gd (_show_result, _spoils_step).
**Cost in clicks today, three heroes:** plain fight 4; with gear and rune 6; elite with everything 7. Each on its own sheet.

## 2. The three ideas
All three keep: every choice in the table, hover lifts a card square to the eye at today's 1.75 scale (picture A_floor_hover), keyboard, pad and co-op (each player picks for their own heroes, `next_who`).
**Clicks in all three:** one a hero (that is the decision itself), and one to press on. No other click is needed: 4 with three heroes whatever fell, instead of 4 to 7 (talents, callings and Purge upgrades are choices too and come on top, as today). With one hero: 2. The brief's "at most two" can only be met
beyond the card choices: 0 or 1. Press on early asks once ("two heroes have not chosen") so nothing is lost by a slip. Coins need no click: they run into the purse by themselves as the camera settles. The way in takes about 0.8 s and any press skips it.

### A. Where They Fell (recommended)
- **Camera:** the last foe drops, the camera sinks and tips down to the flags where they fell. 0.8 s: the fight picture slides up and darkens, the floor picture comes in from below with the same light. Up again to the map.
- **Cards:** lie face up in a loose row, about 285 wide (today 325), tilt under 5 degrees. Text reads without hovering. The other heroes' cards wait face down at the right with their portrait on the back; as one hero has chosen, the next pack is turned over.
- **Coins:** one coin is one gold up to about 30, stacks of ten above that. They hop into the open purse at the left (coin and sound from ui_feel), the count runs up.
- **All 70 rooms:** every room is a real 3D scene now, so the floor is a second camera on the same file, not a new painting. **Tried in all 70 with one camera, one spot and nothing adjusted (last picture of the sheet): all 70 draw,
  and give a floor with its own ground and light.** To fix by hand: the ground pokes through a card in about five (silence_camp, silence_rift, silence_tundra, mire_drown, foundry_boss) and the light there is very dark in two or three (fleet_boss, silence_shrine, rime_hall): move the spot, a number per room.
  The full drawing takes minutes a room on GitHub; roughly 0.2 to 0.35 MB a picture at 3200 x 2000 (an estimate), 15 to 25 MB in all: must be weighed against the browser demo.
- **One to four heroes:** one to four packs, always one open. **Biggest reward** (elite, four heroes, relic, gear, rune; Purge upgrades): three packs down the right edge, relic, gear and rune along the foot. The ruler picture shows 104 gold, relic, rare gear, rune and a talent (today his hoard's relic is given on the end sheet; drawn here because it belongs to his body).
- **Build:** shared scene `spoils_floor` (cards on a plane, coins, purse, tags, plates), the largest single piece of code but one scene for every room; then the floor renders, each looked at once; the dead: step 1 only dropped gear and blood (nothing to draw), step 2 a fallen pose for rulers and elites,
  or the standing figure turned on its side as in the drafts (works well for men, badly for horses, swarms and boneless things: needs a "not lying" flag). Gear and relic icons are side-on; they pass, but about 40 gear pictures from above would be better later.
- **Weak:** the company is not seen, only its plates. Looking down for the fifteenth time is quick but always one kind of picture; the room and the dead must carry the change.

### B. The Cloth
- **Camera:** stays level, sinks to sitting height and comes in; the company steps up round a blanket spread before you. You are the fifth at it ("seated, then lean in", as he chose for the merchant).
- **Cards:** lean on a bedroll, about 230 wide. Readable, but the smallest of the three. The other packs lie before their heroes, which is the clearest "whose is this" of all.
- **Coins:** spill from the purse on the cloth and run back in. **Heroes:** one to four stand at fixed places with HP, stress and wounds at their feet: the Victory sheet is no longer needed.
- **All rooms:** a second, lower camera on each room, same machine time as A; steep or cluttered rooms (coast_cliffs, pits_shaft) may not hold a two-metre cloth.
- **Build:** the dearest of the three, about the same code as A and far more art: the figures are fight figures, weapons up, seen from the side. It only looks right with a resting pose for nine heroes and their 27 paths (motion sets have a rest that may do; not checked).
- **Weak:** slow to read (people, cloth, cards, loot in one picture), long to set up for an ordinary fight, cards small. Best picture of the company in the game, so it belongs where the company stops anyway: the camp.

### C. The Strongbox
- **Camera:** goes to the company's chest, thrown open; the lid holds the three cards square to you under leather corners, about 275 wide. **Coins** rain into the till, new gear lands in the middle, relics you carry already lie at the right.
- **All rooms:** one object, drawn once; only a strip of ground and boots changes, and that can be cut from the existing room picture. **Heroes** by plates. **Biggest reward** fits.
- **Build:** cheapest and safest, the least code and one chest in 3 or 4 light colours. It could be the roster, the forge and the camp store too.
- **Weak:** the same picture fifteen times. It is a menu made of wood: least of the room you fought in, which is what he asked for. And who carried that chest up a cliff?

### Verdict
A for fights. It is the only one that shows this room and these dead, its cards are the largest, and the renderer already gives us the pictures. Take from C one thing: relics already carried are not shown at a fight's end, and need not be. Keep B's cloth for the field camp and the camp.
Order: A with gear, blood and coins only (first playable, one room), then all rooms, then the fallen for rulers and elites. Share purse, coins, tag and "card lying in a scene" with `market` and `tables`: one component, not three.

## 3. The other parchment screens, ranked by worth against cost
| Rank | Screen | Worth | Cost | What it would be |
|---|---|---|---|---|
| 1 | Field camp | high: the one quiet moment of a run | middle | B's cloth round a fire: Rest is the bedroll, Talk the fire, Hone the whetstone, Mend the needle and kit. Four things to click instead of four slips. Costs of food and tools must stay written beside them |
| 2 | Forge (runes) | high: runes are stones, gear is things | low to middle | one hero's four pieces laid on an anvil block, stones in a row; drop a stone in its hole. Loses the view of all four heroes at once: keep their portraits as tabs |
| 3 | Camp (waypoint) | high | high | the chapter house as a room: cot, forge, market stall, the company at the table. It is a hub with 6 to 14 buttons; the healing prices per hero are a table of numbers and want a slate or a bill on the wall. After camp and forge exist, not before |
| 4 | Victory of a descent, homecoming (show_end, show_unlocks) | middle to high, but once a run | middle | the church door closing behind them, Ostia poured into the dish, new cards under the seal (exists). The list of what was won stays a written page: it is a record |
| 5 | Events | already a picture with a page beside it | very high, 68 of them | leave. The page is the storyteller's voice. At most let the picture fill the screen and the text lie on a slip over its dark side: cheap, large effect, one layout |
| 6 | Threshold (press on) | low | middle | the two ways as two doors is tempting, but it is 15 worlds, 5 commissions, 3 rulers and a paragraph of terms. A contract is paper |
| 7 | Roster | low | high | stay parchment |
**Where a sheet of paper is simply better, and should stay:** the roster (four heroes with numbers, gear, talents, decks compared side by side); the calling at level 4 (three times fifteen lines of rules: the longest reading in the game, met once a hero); striking, upgrading and "which Basic"
(30 cards in a grid; laid on a floor they would be postage stamps); the chart, which is a real piece of paper in this world; the threshold's terms. These work because someone in the world would have written them down. Rule of thumb: things you could pick up go into the world, things you must read or compare stay on
the page, and the page itself can lie on the ground of the same scene instead of over a blurred room.

## 4. For whoever builds or draws this
- Scratch, not in the repo: /home/claude/team/tmp/spoils/r (mk.py: any room with any camera; scene.h: cameras and layout; props.h: card, coin, purse, chain, chest, cloth; comp.py, cA.py..: the real cards laid on their planes with the light a white card gets there).
  `python3 mk.py A belfry .6` draws a floor in about 3 minutes here. march at .6, pen at 1 with INK_SS=2: smooth edges, a third of the time.
- A white card in the render tells how the room lights a real one: multiply, with a floor of 0.5, or text sinks in dark rooms (throne, belfry). Never below that.
- The room's lit air (shafts) lies between eye and floor from above and washes the blood out: `shaftk` 1.6 instead of 4.2.
- Seen on the way (scenelight): with the interface hidden, the fight's floor shader shows bright magenta under the room picture's foot (y above 720 of 1000). Covered in play; it will show if the camera ever moves there.
