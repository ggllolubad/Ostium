# Events as places: handover (2026-12-31, evening)
All 68 event pictures fill the screen, the choices are things in them, and all are in the game on **sharp-4k**. Not on living-ink: that waits for Cole's yes. Hub item: `event-screens`. What is left is raising the weaker pictures toward **A-**.

## What Cole has said
- 12-30, 23:42: "i like the new mini healing event where the options are physical in the event art so for example with the event with the dead dude and you can search is hand or is backpack ... clickable objects/ body parts that let you decide for events"
- 12-31, 00:34: "the barrow physician, his bag is clipping into his leg. We might just need to do an art pass to bring these up to a little bit higher quality standard, especially if we're going to be viewing them in higher resolution now."
- 12-31, 08:15: "only learn the price after you commit to clicking it and yes, keep the health and stress bars visible. I want you to convert the other 65 events to be the same way, but also bring these to like a-minus quality. I think we made these lower quality because they were gonna be small and hard to see, but they're much bigger now."
- So he has said yes to the look, to the three on sharp-4k, and to all the rest. No more mockups are needed for each event; show him batches as they are done.

## Where it stands
- **In the game:** `scripts/event_place.gd` shows every event as a place (`assets/art/events/places/<id>/`). `tests/event_words_test.gd` checks that every title and choice of all 68 stands whole in the picture, clear of the company's bars and the way out (in `tools/run_tests.sh`). `event_place_shot.gd` takes pictures of them.
- **Words and winnings** are in `tools/art/events/places/<id>.json` (`words`, `won`). place.py copies them to `place.json` as `said` and `won`, so after changing them without drawing again, change both.
- **Download size:** the pictures are imported lossy at 0.82 with mipmaps: about 226 MB in the pack. The browser demo leaves the other worlds' events out (`tools/web_demo_filter.py`, run it after adding an event).
- **Grades (seven gradings by reviewers who had not made them, the newest for each event counted): 58 events, 183 pictures: 26 at A-, 79 at B+, 68 at B, 10 at B-.** So the goal of about A- is not reached. Not graded since they were mended and drawn full size: drowned_chapel, pilgrim_corpse, flooded_armory, abbess_ghost, tide_shrine, frozen_scout, abandoned_anvil, unburnt_relic, stopped_clock, pits_lamp_room. Best: fairy_ring (all A-), mire_hags_washing, garden_grafting_bench, star_chart, silence_tongueless_bell, grave_goods. Lowest (B-): bog_offering after the torc, corpse_cart looted, drowned_guest after him, lantern_keeper after blood, pyre_unfinished_saint before and after the plank, foundry_cooling_rack after the hot one.

## Faults known and not mended
- foundry_cooling_rack: blades flat with blotches, the branded hand stiff. steam_vent: openings without depth, hard bedding. confession_fire: the kneeling body a tube, the boot round. spire_astronomers_supper: near man without a seat, the laughing one with a shut mouth.
- rime_meltwater_font: the frozen spill is a row of lumps. fleet_paymaster: ball shoulders on the men behind. honey_cell: filled cells flat. frozen_campfire: clean logs in the hole. barrow_quicklime_pit, lime: only a glare. eel_nest, oil: the big burnt ring. hive_queens_portion, seal: reads as an eye.
- silence_warm_place: the sleeper hard to find. wreck_hold: the sailor's elbow through the wall, ropes off the bales. canary_cage: the bird a smooth balloon. star_chart: dividers hover, paper candles. mire_punt: lens shapes where pools of light cross.
- Shared (`kit2/people.h`): shoulders like balls set on the coat; bodies smooth from cape to belt. Mended there: bare feet (toes, the ankle one skin with the leg: pass the leg's `f` to `bareFoot`), wrists bent hard keep no ball.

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

The last four reports, fault by fault with a repair for each: `events_grades/` (I is the newest, then H, G, F).
