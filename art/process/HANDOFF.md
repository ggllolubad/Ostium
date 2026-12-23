# The art pass: start a new chat here (2026-12-23, afternoon; kept up to date while the day shift runs)

## Paste this as the first message
> Continue the Ostium art pass on the `sharp-4k` branch of ggllolubad/ostium (never push to living-ink without asking me). Read
> art/process/HANDOFF.md, then art/process/team/TEAM.md, GRADING.md and ROOM_METHOD.md. Finish what the handoff lists as open, in its order. Use up to
> 10 helpers, all Opus at high effort, with an independent reviewer. Pull before you push: other chats work on the card art.

## Where it stands
- **GitHub renders work** (`art/process/render/`): push a queue with `team/render`, bring pictures home with `render/fetch.py`. A room takes 4 minutes, a foe 2 to 5, dozens at once. Each job hands
  over one commit on the branch `art-hand-over` (this workspace cannot reach GitHub's artifact store, and may not delete branches: about 120 leftover `art-renders/*` branches from the first run
  can be deleted by Cole). `look strips <foe>` and `look rooms <room>` shoot the running game there.
- **Rooms:** all 70 drawn, smooth edges, seen in real fights. Round 5: 48 pass, 22 below. `grades/round5_rooms.tsv` has the list; the agent `rooms` was on floors and light first.
- **Foes:** all 290 have a new drawing (14:00). In work: repairs of the ones below A- and of poses (`motionC`, `foefixD`), then the review's list. Known: mole_catcher needs his own motions.
- **Church doors:** the 47 views behind them show the new rooms (`python3 art/grim/door_vistas.py --game assets/art/hub/vistas`: run again when rooms change); picking a door restarts nothing.
- **Events:** all 68 redrawn twice; not graded again since. **Abbey, title, church, charts, album, shrine, cache:** done (B+ to A-).
- **Characters in the room (Cole, 2026-12-23: "they look literally pasted in"; "many rooms have unique tints and colors that should cast off walls and onto the characters"):** each room measures the light
  that reaches the stage (`room3/stage_light.h`, `tools/art/stage_light.py`); scripts and shaders by the agent `scenelight`. Look for the commit "characters are lit by the room they stand in"; until
  then the patch is in its private copy only.

## Open, in this order (15:20)
1. `scenelight`: the fights are live (43146c609b); now Abbey rooms, yard, other screens with live figures. 2. `motionC`: poses of Silence, Spire, Hive and small leftovers. 3. `eventfix`: the events below B+.
   4. `uiA`, `uiB`, `feel` (below). 5. Reviewer, round 6 part 2: rooms, repaired foes, light; then part 3: the repaired events, the interface, Silence/Spire/Hive poses. Then repair what it lists
   (known: sky_boss's light column plain white, hive_brood dim, mire_drown very dark, sky_ruins cloud a lump). 6. `tools/run_tests.sh` whole on a clean import; both renderers.
   7. Asked of Cole on 2026-12-23, 14:30, waiting for his answer: when the new cover, GIF, banner and social preview go up (/art/cover/hand2, nothing uploaded); whether the Vessel may stand on the banner;
   whether the about 2,000 unused picture files may be deleted (art/process/team/notes/unused_art.md). 8. Merge only when Cole says so. The church's door views follow the rooms: rerun door_vistas.py after room changes.

## Interface (Cole, 2026-12-23, 12:47 and 13:31)
"tack on interface work ... I just want to make sure the whole game feels spotless and polished ... interfaces across the entire game and buttons and any UI element", everything about the cards except their art; and
"a little bit more flair to interactions ... purchasing something ... more feedback and flair, so it feels engaging without being too much". Rules: unchanged things stay still when a screen is drawn again, changed ones
pass over in 0.15 to 0.3 s (model: `show_hub`, `UiFlair._stood_here`); one short physical gesture an act (scripts/ui_feel.gd). `uiA`: shared textures, buttons, cards, fight HUD, title, settings, shops, album, tips
(notes/ui_audit.md). `uiB`: the run's screens, vignettes, portraits, loose pictures, the list of unused old art. `feel`: the feedback.

## Cole, 2026-12-23
The light on the characters: "so much better, this needs to be done for everything" (fights, crypt, Abbey rooms, yard, any screen with a live figure). Mire Mother without her rope and the Cragsman on his own crag: fine.

## What Cole decided (2026-12-22)
- Old grades are void. **Characters A-, backgrounds B+**, on GRADING.md. The redraw test decides: "if I drew this again, what
  would change, and how much?" Nothing is perfect: every piece, the newest heroes included, gets at least one improvement.
- There is a visible gap between Opus 5.5 and Opus 5.6 work. The heroes and all their paths need a touch-up too.
- **Order:** heroes and paths; everything in the Abbey and the hub; the Drowned Kingdom; then each world in the order players
  reach it. Later worlds must not look worse, but the first impression comes first.
- **Content:** avoid only what mirrors American slavery or lynching directly. Harsh labour, chains, gibbets, bodies, cruelty fit.
  Redraw: Bog Body (Slag Slave is done: Slag-Raker). Leave: Crucible, Gibbeted Wrecker,
  Bell Below, Shrouds, Ore Hauler, Tub Hurrier, Pit Boy. Told him, no objection yet: dress and pale the Invalid Countess's
  bearers; leave the Mounted Overseer. Renamed: Pyre-Bearer (id still `faggot_bearer`, saves use it).
- He is fine with several builders at once now (more usage is available), quality unchanged, with an independent reviewer.

## Where it stood before the night of 2026-12-22
- **Heroes: done (Dec 22, night).** All nine and their 27 paths redrawn or touched up. 34 of 36 passed A- in a blind round; the
  Elementalist's Catalyst and Accumulator were fixed after their last B+ and not graded again (`grades/heroes_2026-12-22_redraws.tsv`).
  Shared drawing code: `kit_vessel2.js` (cloth), `kit_robe2.js`, `kit_hex2.js`, `kit_touch2.js` (hands, arms, sleeves, belts, straps).
  After any hero redraw: figures_dense --redrawn, hub_poses, hero_motions, lint, `portraits_from_rig.py --cast`.
  **Her face:** the Hexweaver and her paths wear face A, Cole's pick from the card-art chat (`party/worlds/hex_head.js`, called by
  dirAC2.js and hero_hexweaver_X.js; the cards read the same dirAC2.js). Her plait is a bone, `plait`, that hangs plumb in fights.
  A card that draws named bones over other things must name `plait` too. Not done yet: the cover and banner (art/cover).
  **Left over from the heroes:** grade the Hexweaver's four looks (new face), the Catalyst and the Accumulator blind; check
  one fight on the Vulkan renderer; the Doomsayer's cloak tail dips up to about 9 px further into the floor when she is hit.
  **Next: the Abbey** (shop panels first, the weakest), then the Drowned Kingdom.
- **Grades** (blind, independent): `grades/characters_2026-12-22.tsv`, `grades/rooms_2026-12-22.tsv`, one fault each. They were
  given on the first draft of the standard, before the redraw test: use them for order and faults, and write the redraw
  list yourself. A D marked CONTENT is void under the ruling above: grade the drawing. Not graded yet: Pyre, Garden and Sky,
  the figures that sit on their own ground (cold_star, stilt_hall, simmering_matron, best_families, antlion, court_fool, hive_queen), the abbey (yard, rooms, keepers, shop panels, title), events.
- (Before the redraws) heroes below A-: vessel, vessel__whole, vessel__mouth, hexweaver (and pactbound, doomsayer, mirrorhex), oracle, alchemist,
  duelist__executioner. Common faults: a raised arm that grows out from behind the head with no shoulder; cap sleeves and
  hanging sleeves as flat slabs that no arm fills; robes with no body under them.
- **Done:** Eel-kin Biter (`party/worlds/eel_kin.js`), the first redraw and the model to follow.
- **Abbey notes:** the shop panels in the game are the older smooth style (art/grim/panels.js); an ink set exists, never shipped
  (party/scenes/panels_hub.js, panel_sacristy.js). Judge both and draw better ones.
- No fight room has been drawn at the newest standard. Draw one pilot (Brine Grotto is the Drowned Kingdom's one failing room),
  show Cole, and make it the anchor in GRADING.md.

## How to redraw a figure (what worked on the Eel-kin)
1. Read its bible entry and look at it large. Write the redraw list. Keep every bone name and parent (motions depend on
   them); pivots may move. A tail or cloak with no bone rides on the nearest one.
2. Put the new drawing in its own file, `party/worlds/<name>.js`, and point the old module's entry at it (`build: require(...)`).
3. Draw the body as **one outline** and share it out to the bones with `split()`; never butt separate tubes together. Limbs over
   two bones the same way (`limb3`). Taper wrists and ankles; give the forearm and calf one bulge each.
4. Cloth where it meets the body has no cap: draw it with no ink, then ink only its free edges.
5. Tell who it was in small things (his coins on a cord, a fish hook in the lip, a rag in the teeth). Eyes half shut, never round.
6. `cd art/party && mkdir -p out/worlds && node render.js worlds/<file>`; look at 700 px high; two or three passes.
7. `python3 tools/art/figures_dense.py --redrawn <key>` puts it in the game at 4K density with new rig data.
8. Import, then look at it moving: tests/motion_preview.gd (how to run it is in its header), and tests/shot.gd for a fight.
9. An independent reviewer grades it blind beside the anchors (grades/blind_sheets.py).

## Tools and traps
- `export NODE_PATH=$(npm root -g)`. Memory is 8 GB: never run the Godot import, a room render and figure renders together
  (the import dies with exit 137). For the import add `[editor]` / `import/use_multiple_threads=false` to project.godot for
  the run, then take it out again. A full import takes over an hour in a new container: start it first, in the background.
- `tools/art/rooms_render.py [room]`: a room from its script into the game at 3.5x. One at a time.
- `party/worlds/unmade.js`: the holes the void leaves. Never draw a pale ring round a dark hole: it reads as an eye.
- `tools/art/import_living_ink.py` DISSOLVE: water and pits that must thin away instead of ending in a slab. Never a solid thing: the
  fights' ink outline turns the fade into a ragged upright cut. Look at such a figure in a fight, not on its own.
- `tests/art_density.gd`: lists every picture that is too coarse for a 4K screen, screen by screen.
- Figures: layers are drawn at the size the rig data gives, so a picture may be any density (`px` in data/rigs_li).
- Shared faults the reviewer found, worth fixing once in shared code: grey cloud noise standing in for fur, cloth and skin
  (`mottle` too strong); a visible square texture tile on hide and ice; smooth airbrush with no ink on the big beasts;
  in rooms, see-through fog and light polygons with hard edges, airbrushed blob clouds, ruled far floor edges.
- Commits: `Patch-Note:` lines for what players will see (CLAUDE.md). The branch builds nothing until it is merged.

## Portraits (added 2026-12-22)
After redrawing a base hero run `python3 tools/art/portraits_from_rig.py <key>`: it draws both portraits from the hero's
script at 4K density (faces are centred per hero by ADJUST in that file). Look at the oval and at the round crop
(28, 4, 150, 150 of the 200 x 240) the Chapter House uses.

## The Abbey's own figures (added 2026-12-22)
The keepers in their rooms are shown larger than a fight's figures, so they are rendered at twice the size first:
`python3 tools/art/figures_dense.py --px 2 --ss 2 [--redrawn] ky_hild_room` (all eight `ky_*_room`, and `ky_fenn_counter`).
The townsfolk: `--px 1.5 folk_novice`. The yard's keepers (`ky_hild` and so on) are small on screen and stay as they are.
tools/art/import_keepers.py stores them at the old, coarser size: do not use it on these any more.

## Bosses on a slab (seen in their rooms 2026-12-23, for the redraw)
- **Cold Star:** the snow under it is a plain pale block floating on the room's ice. **Stilt Hall:** its water is a black block; the
  room has water of its own. **Simmering Matron, Best Families, Antlion:** the tub, couch and crater end square on the floor.
- **Steam and other see-through layers** (Simmering Matron, Steam Nymph) get hard grey patches from the ink outline in fights.
- `SHOTS=<folder>` with tests/art_density.gd also saves a picture of every screen it opens; `SHOT_SIZE=3840x2160` sets the window (give
  xvfb-run a screen that large: `-s "-screen 0 3840x2160x24"`).

## The 4K work is finished (2026-12-23)
- Commit `fa6770ac5` is the last one before the Abbey's rooms and keepers began to change: everything at 4K, the redrawn heroes, the
  first Drowned Kingdom foes and the smithy panel, tests passed. It is the one to release if the Abbey is not ready.
- Seen in the game at 95b27de37, to finish before the Abbey is released: Brother Fenn floats above his new counter in the almonry (and
  his hover ring is still at the old place); Brother Lucan's and Hild's hover rings are still the old figures' outlines.
