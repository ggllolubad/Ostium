# Events as places: handover (2026-12-31, afternoon)
The job: all 68 event pictures fill the screen, the choices are things in them, and every picture is raised to about **A-**. **All 68 are converted in source**; what is left is drawing them full size, grading, mending and shipping the pictures. Hub item: `event-screens` (doing). Branch: sharp-4k. Never push to living-ink without asking Cole.

## What Cole has said
- 12-30, 23:42: "i like the new mini healing event where the options are physical in the event art so for example with the event with the dead dude and you can search is hand or is backpack ... clickable objects/ body parts that let you decide for events"
- 12-31, 00:34: "the barrow physician, his bag is clipping into his leg. We might just need to do an art pass to bring these up to a little bit higher quality standard, especially if we're going to be viewing them in higher resolution now."
- 12-31, 08:15: "only learn the price after you commit to clicking it and yes, keep the health and stress bars visible. I want you to convert the other 65 events to be the same way, but also bring these to like a-minus quality. I think we made these lower quality because they were gonna be small and hard to see, but they're much bigger now."
- So he has said yes to the look, to the three on sharp-4k, and to all the rest. No more mockups are needed for each event; show him batches as they are done.

## Where it stands
- **In the game:** `scripts/event_place.gd` shows an event as a place when `assets/art/events/places/<id>/` is there; the others keep the parchment. No code is needed for an event. Tested in the game with several: names, bars, "It cost 1 Light.", winnings and leaving link right, no price before the click.
- **Source:** every event has `tools/art/events/places/<id>.json` and its things as `part("name")` / `GONE("name")` in its scene. The head of each scene says what is pressed and what it leaves.
- **Full size:** see `art/process/render/queue.txt` (place3_*: the first 38; place4_*: the last 27 and everything mended since). A picture belongs on sharp-4k as an asset only with its `.import` files (from a Godot copy that has imported them).
- **Grades so far:** a reviewer who had not made them gave the first 18 mostly B (nearest A-: abandoned_anvil, abbess_ghost, bone_scribe, eel_nest, storm_capacitor). Nearly every fault named has been mended since. All 68 must be graded again from the full-size pictures.

## Tools (tools/art/events/kit2)
- `q.sh <id> ...` queues small previews one after another (needs its paths set for your folder), `pv.py <id>` draws one: before and after every choice with the real words, a ruler in stage px and the company's strip and leaving link marked, in /tmp/pv/<id>.jpg, 1 to 3 minutes each. `sheet.py <ids>`: two previews a row.
- `proj.py <id> "x,y,z"`: where a point of the scene lies on the stage. `wide.py <ids>`: the old wide drafts.
- `place.py <id> 2.4`: the game's files. `full.py <tile px> out.jpg <ids>`: those files put together as the game does, a row for each event: this is what to send Cole and the reviewer. (The after pictures hold rubbish colours where they are see-through; look at them laid over the ground only.)
- `skin("name", obj, c, r, region)`: a region of one thing pressed by itself (a page of a book, a seal on a wax cell, the ground beside a man). `always([&]{...})`: what is only there in one state, outside a part. `dimFar(comb, c, r0, r1, k)` in scenes/hive.h: takes the lit comb down away from the middle, so that words can be read.

## Lessons of these 65
- **Words need dark, calm ground.** Every pale scene (snow, sky, garden) was turned to dusk with our own lantern as the warm light: sun .3 to .6, amb about #2e3c54 (snow), #372e54 (sky), #342c44 (garden), air and bg to match. It made every one of them better, not only readable.
- **After** must be a different story at a glance: the light changes, something is open, empty, on its side, or looking at us.
- Whatever is added in one state only goes inside `part` or `always`, or all the grain after it jumps.
- `candle(h, r, lit)`: the second number is its thickness; `candle(.1, true)` is a candle a metre wide.
- Glowing things: the ink lifts colour by 1 + em. Keep em .58 and the colour under .62, or fire is a white hole.
- An oval pool with ice along its edge is an eye. Look at the small preview for what it could be mistaken for.

## Other things of this work that wait
Endless mode is finished and hidden (`Endless.LIVE` false); it goes out only on Cole's word, see immersive_menus.md. Loot screen errors that block a release belong to another chat (`loot-floor-id`).
