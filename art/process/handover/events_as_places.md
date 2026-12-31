# Events as places: handover (2026-12-31, 08:40)
The job: all 68 event pictures fill the screen, the choices are things in them, and every picture is raised to about **A-**. 3 are converted (B+), 65 are left. Hub item: `event-screens` (doing). Branch: sharp-4k. Never push to living-ink without asking Cole.

## What Cole has said
- 12-30, 23:42: "i like the new mini healing event where the options are physical in the event art so for example with the event with the dead dude and you can search is hand or is backpack ... clickable objects/ body parts that let you decide for events"
- 12-31, 00:34: "the barrow physician, his bag is clipping into his leg. We might just need to do an art pass to bring these up to a little bit higher quality standard, especially if we're going to be viewing them in higher resolution now."
- 12-31, 08:15: "only learn the price after you commit to clicking it and yes, keep the health and stress bars visible. I want you to convert the other 65 events to be the same way, but also bring these to like a-minus quality. I think we made these lower quality because they were gonna be small and hard to see, but they're much bigger now."
- So he has said yes to the look, to the three on sharp-4k, and to all the rest. No more mockups are needed for each event; show him batches as they are done.

## Where it stands
- **In the game:** `scripts/event_place.gd` shows an event as a place when `assets/art/events/places/<id>/` is there; the others keep the parchment. Converting an event needs no code. Prices are hidden; pressing what cannot be paid says what it needs and does nothing; after paying, "It cost 2 Tools." stands under the result. Done and tested.
- **Close-up detail for every material** (`fine()` in kit2/stuff.h, new this morning): weave, wood pores, pits, scratches, leather grain, mottled skin, paper fibre. It fades out where the eye is too far off. It alone lifts every picture a good step. The three converted ones are queued to be drawn again with it: `place6_*`, fetch them first.
- **Mended for all in the kit:** slivers out of boots, thumbnails on the wrong finger, hats open at the brim.

## How one event is done
1. Read `tools/art/events/scenes/<id>.cpp` (its head tells the story) and look at its wide draft: `tools/art/events/drafts/wide_0..5.jpg`, in order of the alphabet, twelve to a sheet, name on each. In a tile (660 px wide) a point (tx, ty) is at x = -219 + 1.573 tx, y = -54 + 1.573 ty in the scene's own units.
2. Wrap what can be chosen in `part("name", [&] { ... })`; draw what is different afterwards under `GONE("name")`. Name order in the json = which lies on top does not matter, the ray decides.
3. `tools/art/events/places/<id>.json`: view [middle x, middle y, height of the stage] in units (the wide drafts are [300, 270, 648]; 450 to 560 is closer and usually better), things (part: option number), words (where the title and names lie, in stage px 1600x1000), won, won_name, won_big, won_clip, tint. Copy one of the three.
4. Faults: `drafts/pokes.txt` lists what pokes through what; then look close: `bash kit2/crop.sh <id> "" 2.4 "x0 y0 x1 y1" out.png` (30 seconds; 5 for hands), several on one sheet with `kit2/tile.py`.
5. Full size on GitHub: a line `cmd place1_<id> bash -c 'cd tools/art/events && python3 kit2/place.py <id> 2.4'` in `art/process/render/queue.txt` (a new number for a new try), ship it with the scene, then `python3 art/process/render/fetch.py` until "0 to go". About 10 to 15 minutes each, 18 at once: do them in batches of six to ten, never one at a time. Drawing locally takes 8 minutes at half size.
6. See it in the game: `SHOT_SIZE=2560x1600 SIZE=2560x1600 bash art/process/team/try.sh event_place_shot <out dir> <id> <id>::<part> ...`. Check: names clear of busy ground and of each other, winnings and their names clear, nothing pale behind the company (foot of the stage, x 0 to 700, y 895 on) or behind the leaving link (x 1368 on, y 930 on).
7. Someone other than the maker grades it, with the full-size pictures and the outcomes: A- wanted. Then the assets go to sharp-4k with their `.import` files (copy them from /home/claude/play), `Patch-Note:` line, hub and journal.

## What lifts a picture from B+ to A- (from four rounds with the reviewer on the first three)
- Hands: a real grip round a real thing, one skin with the wrist (`armD` melted into the hand's `f`, see pilgrim_corpse.cpp), four fingers and a thumb. Gloves: nail colour 0.
- A neck, shoulders and a waist under the cloth. No `hood(..., up = false)`: it makes a lump. `fold_` over .020 tears near a hem.
- Nothing repeats: five saints were five times the same pawn until each carried something of his own.
- Things stand on the floor's own height (take the function, not a number), and what is won lies IN the picture: in the box behind its rim, on the opened cloth, in the light's colour.
- The picture after a choice is as good as the one before: it was the weakest part of all three.
- Still open on the three: pilgrim's opened pack shows no dark mouth, his jaw is a wedge; physician has a dark fringe at the hip; the chapel's hand has no thumb and the relic's ember lights nothing.
- The people in events are part of the scene (kit2/people.h), not the solid 3D models of branch art-3d. Heroes at the foot of the stage come from the game.

## The 65: what is pressed, and what it leaves (option numbers from 0; what is not named here is the leaving link)
Most of these are read off the drafts; the scene file decides.
**Drowned:** eel_nest 0 the eels in the water (parted, a hand's wake to the gold), 1 our lantern or the oil (burning water, eels gone), 2 link. singing_well 0 the faces, 1 the coin on the rim (gone, rings in the water), 2 the loose stones (piled over the mouth). flooded_armory 0 what lies under water (gone, silt), 1 the sword or rack above it. abbess_ghost 0 the abbess, 1 the coins on the sill, 2 the lattice (she turns away). tide_shrine 0 the bowl (empty), 1 the candles and offerings (a bottle more). corpse_cart 0 the crawling one (still), 1 the cart. lantern_keeper 0 her, 1 her hand or a cup (red), 2 the oil can on the table.
**Any world:** starving_survivor 0 his bowl or hands (he eats), 1 him (still, head down). collapsed_stair 0 the rubble (a way through), 1 the gap. bone_scribe 0 the book, 1 the quill, 2 the candle (book alight).
**Rime:** frozen_scout 0 her (free of the ice), 1 her pack (gone). steam_vent 0 the bedding by the vent, 1 the pot. rime_meltwater_font 0 the hot side, 1 the flasks or ice. rime_hanging_climber 0 the rope (hauled up), 1 the marks and our lamp.
**Foundry:** abandoned_anvil 0 the blade, 1 the trough. storm_capacitor 0 the jar (smashed), 1 the copper. foundry_shift_bell 0 the rope, 1 the bell (gone). foundry_cooling_rack 0 the cold blade, 1 the glowing one.
**Baths:** drowned_guest 0 him, 1 the clothes on the bench. towel_cupboard 0 the bandages, 1 the lower linen, 2 the bundle at the back. baths_anointing_room 0 the horn or oil on the slab, 1 the bottle marked Sloth. baths_scalding_font 0 the cup, 1 the water.
**Pits:** canary_cage 0 the cage, 1 its door, 2 the bird. powder_cache 0 the fuse or lamp (tunnel blown), 1 the open keg. pits_lamp_room 0 the lamps, 1 the tally board. pits_yellow_seam 0 the pick, 1 the loose lumps.
**Pyre:** unburnt_relic 0 the rosary, 1 the hand (a small mound). confession_fire 0 the kneeling man's place at the sign, 1 the brazier, 2 the coals doused. pyre_ash_reader 0 his sieve, 1 his open hand. pyre_unfinished_saint 0 the wood at her feet, 1 the ropes (post empty), 2 the ground before her.
**Spire:** stopped_clock 0 and 1 the two hands or the key, turned each way. star_chart 0 the chart, 1 the brass frame, 2 the candle. spire_astronomers_supper 0 a bowl, 1 the silver. spire_late_arrival 0 the prints, 1 the bare steps, 2 our lantern set down.
**Fleet:** ships_galley 0 the ice, 1 the rum. figurehead 0 the tears on the ice, 1 her. fleet_loaded_gun 0 the gun, 1 the match. fleet_paymaster 0 the book, 1 the chest.
**Barrow:** grave_goods 0 the seal and cords (door open), 1 the offerings. barrow_paid_mourner 0 her (coins by her, quiet), 1 the tomb. barrow_quicklime_pit 0 the lime, 1 the sacks, 2 link.
**Silence:** frozen_campfire 0 the ice round the fire, 1 the flame. listening_stone 0 the ear, 1 the horn, 2 link. silence_tongueless_bell 0 the heap at its foot, 1 the bell. silence_warm_place 0 the green hollow, 1 the soil.
**Coast:** wreck_hold 0 the cargo, 1 the brig (door open), 2 link. lightning_rod 0 the rod, 1 the shelter of a rock, 2 link. coast_false_light 0 the flame, 1 the lantern. coast_wreckers_table 0 the dice, 1 the coins.
**Hive:** honey_cell 0 the open cell, 1 a jar. cocooned_knight 0 the silk, 1 the sword. hive_queens_portion 0 the sealed cell broken, 1 the whole cell taken. hive_stung_man 0 the sting, 1 his face or the drawing in the wax.
**Sky:** fallen_feather 0 the feather, 1 the statue. rift_edge 0 the eye, 1 the coin or the rail. sky_scales 0 the feather's pan, 1 the empty pan. sky_unfinished_chord 0 the singing angels, 1 the silent one (broken open).
**Mire:** hag_kettle 0 the brew, 1 what floats or hangs. bog_offering 0 the torc, 1 the bowl. mire_punt 0 the boat, 1 the coin, 2 link. mire_hags_washing 0 the shirts, 1 the skin.
**Garden:** fairy_ring 0 the ring's middle, 1 the mushrooms. gardeners_journal 0 the page, 1 the last page (torn). garden_sleeper 0 the roots, 1 the ground beside him. garden_grafting_bench 0 the knives, 1 the pots.
(empty_sickbed is done already; it was the pattern for all this.)

## Seen in the wide drafts, to be mended with the rest
abandoned_anvil: the gloves stand on air over the tongs. lantern_keeper: her raised hand and the lantern's handle do not meet. drowned_guest: a stiff leg out of the water, no knee. canary_cage: the bird has no face. fleet_loaded_gun: the match hand is loose. frozen_campfire: beards poke through hoods. corpse_cart: the crawling one has no face, only cloth. hive_queens_portion: our arms are two pale stumps. spire_late_arrival, powder_cache, silence_warm_place: a sleeve like a balloon at the picture's edge. spire_astronomers_supper: the front chairs are cut. Worst by the checker: singing_well, starving_survivor, tide_shrine, fleet_paymaster, frozen_campfire, sky_scales, lantern_keeper, grave_goods.

## Other things of this work that wait
Endless mode is finished and hidden (`Endless.LIVE` false); it goes out only on Cole's word, see immersive_menus.md. Loot screen errors that block a release belong to another chat (`loot-floor-id`).
