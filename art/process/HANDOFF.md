# The art pass: start a new chat here (state of 2026-12-24, 21:00)

**First: `bash art/process/team/setup_here.sh`** (clone with push access, branch `sharp-4k`). It lays out /home/claude/{ostium,push,play,team,godot} as every tool expects, and Godot, Python parts, the test copy.
New screen of any kind: `art/process/NEW_SCREEN_GUIDE.md`. Then read this page, `art/process/GRADING.md`, and only the handover note of what you work on. Details of older days further down are for looking up.

## Rules that never change (all Cole's)
- **Never push to `living-ink` without asking him.** Work on `sharp-4k`; pull before you push: the card chat works in the same branch (heroes' modules, `dirAC*.js`, cards and shared kits are its files).
- Up to 10 helpers, all Opus at high effort. **Nothing drawn or modelled is done until someone other than its maker has graded it** (figures A-, all else B+). Every hand: complete, thumb joined, right side, real grip.
- New screens: mockups and questions first, he picks. Eyes go to the lower middle: the most important thing there. Things look like real things, no icons, no parchment.
- Works on Windows and Mac, both renderers. Release, new cover, GIF, banner (all nine heroes) and store pictures go up together, only on his word.
- He reads on his phone: plain short answers, pictures attached and in his viewer page https://claude.ai/artifact/699ouT8gpY3JWz2RkMkmQK (slug 29a1126f-53df-4e92-b426-6a55b07882d0, source `handover/viewer/index.html`; its pictures are in the page itself).
- His decisions in his own words: Project memory `areas/art-pass.md` and the handover notes.

## Done
70 rooms, 290 foes, 68 events, church doors, Abbey, title, album; light on figures; interface pass, four window shapes, keyboard; fifteen maps (all pass the third review); vials and signs; satchel; coins by the price; every hero's own thing under the hand.

**State of 2026-12-24, 19:00** (stopped because Cole's usage ran low; every helper has ended, start new ones). Live on sharp-4k and passed by the reviewer: merchant; weak sign; all hands; 36 resting poses; 45 rulers' things; floors after fights; camp; inventory, with everybody on the floor in all 70 rooms;
the eight shop rooms and tables (Cole's four faults mended, he has the before and after); 27 weapons in the heroes' hands; flatter cards; the two-player test. The repository is now called ggllolubad/Ostium.
Unfinished things of the work tree, the team's notes, reviews, small scripts and Cole's pictures: branch `art-wip-2026-12-24`, folder `art/process/team/wip/` (a safety copy, never merge it).

## Next, in this order
| What | Note | State |
|---|---|---|
| 1. Full test gate | `gh run view <id> -R ggllolubad/Ostium --log`, grep GATE | `night` (stone table and Block): GATE PASSED. `xmas` (9b3234a11, 20:23) and the last one of the evening (`xmas2`, after the shadow mends): read their verdicts |
| 2. Stone table of trophies | trophies.md | dust done in all fifteen; seen on OpenGL and Vulkan, 1600x1000, 1280x800, 21:9: the same. Reviewer 20:30: church and in the hand B+, leaned in and near B (no shadows, pink outlines, a name over its sign): mended by `tools/art/items3d/soften.py`; second look 20:56: passes, B+. Left: at spire, garden, pits the dust of the top thing is cut by the arch |
| 3. New items | new_items.md | Long Bill passes. Monstrance and alembic hovered on Fenn's cloth, shadows ended in straight cuts (forge, floor): mended by soften.py on all 68 sheets and 226 floor things; second look: passes, B+ |
| 4. Small art | | Mended and passed at A-: ice block (a bite out of its corner, no hole), pike, fiddler (right hand), the company's things on the Smithy's leather (`lift` in table.json). Reviewer on the standing Billman and star-gazer by the fire: B+, not A-: the Billman's neck too long and thrust forward; the star-gazer's fingers end at the staff, no thumb. "Armour" on the Smithy, "Armor" at the Forge |
| **5. Sounds of the two new callings** | `tools/audio/callings2.py`, page https://claude.ai/artifact/Nrwt7mp6vQpdsFJUS2R74q (slug b1092dac-174c-455b-aad3-036a3ea76266) | Nine sounds, three takes each, Cole picks on the page: read his picks from its database, collection `picks` ({event, pick, note}). **Recordings only, nothing synthesized** (Cole, 20:19). He wants the weapon packages used (20:21): they lie only on his PC, C:\Ostium Audios (Historical Weapons Vol. 2, Melee Weapons, Blades, HD Lock and Mechanism, Boat Pulley): link the PC or let him attach them, then cut the takes from those. To wire in after his picks: card.play.billman, card.play.pursuivant and armor.break are asked for already; act.bill, act.hook (on `pull`), bow.span (on `span`), act.shot, hit.bolt, confess need a line in main.gd. Voices and weapon classes are registered |
| **5b. The Vessel's passives** | new_items.md, end | proposal waiting for Cole's yes |
| **6. The merge into living-ink** | below | ready but for the new callings' sounds (another chat makes them). Cole, 2026-12-24, 22:33: "once audio goes through, we can merge"; 22:51: `lore-pass` is NOT part of it |
| Later, if usage allows (Cole, 16:26) | | screens still on paper, worst first: preparing the expedition; events (68 pictures would need widening); finds and level-ups outside fights; strike or upgrade a card. Mockups first |
| Teeth and altar (another chat) | NEW_SCREEN_GUIDE.md, last part | its mockups to be redone with the 3D tools; after the stone table, both change the church |
| 3D fighters | refs/trial3d | held off by Cole |

## The merge (written 2026-12-25, 00:00)
**State.** sharp-4k holds all of living-ink (0 behind), so it goes in without conflicts. Saves keep version 3. Data: 4 relics and 9 weapons more, no card's rule changed.
**Blind review of all 75 screens** (1600x1000, Vulkan): one fault mended (a notice behind the dropped-down Ordo). Can wait: during the one second the view leans in, Brother Fenn's and Godric's rope belts
are wider than their robes; the forge's slot names are small; the merchant's tooltip covers the price; health previews in the vials are cramped; the callings page's red on tan is pale.
**Exports, tried without publishing** (`cmd <name> bash art/process/render/export_try.sh [web]`): Windows exe 1,904 MB, zip 1,795, Mac 1,819, the limit of a GitHub release file is 2,147. New sounds must stay under about 200 MB.
**Browser demo:** `tools/web_demo_filter.py` keeps it under itch's 200 MB; run it and commit `export_presets.cfg` after adding art.
**Notes:** `tools/release_notes.json` are the notes for this one build (the script reads at most 80 commits, the merge has over 1,600). The sound chat adds its lines there. If living-ink gets another build first, set `after` to that build's commit.
**Steps.** 1. Sounds in, on sharp-4k. 2. `look gate <name>`: GATE PASSED on that very commit. 3. `export_try.sh`: all OK. 4. Cole's word. 5. living-ink moves up to sharp-4k (fast-forward). 6. The playtest build runs about an hour:
GitHub release, itch Windows, Mac and web, Discord. 7. Then itch page and devlog, on his word.

**Cole's answers (2026-12-24, 00:11):** the old fight plates, the old stage, unused sign sets and other old unused things may be deleted (run the gate with and without them). The Hangman's Knot stays. The Mire Mother's silver tooth goes or is replaced: "we want
things to remain thematically consistent with lore" (the world's Tooth is never shown; hold every ruler's thing against the lore). The merchant's wrists "kind of taper into nothing when they should be visibly connected to some kind of arms coming out from his stomach/ inner area".
**Sign for weak:** the broken ring, done.
About 120 leftover `art-renders/*` branches can be deleted by Cole.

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
