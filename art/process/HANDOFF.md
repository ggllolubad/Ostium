# The art pass: start a new chat here (written 2026-12-23, 23:50, at a change of chat)

**First: `bash art/process/team/setup_here.sh`** (clone with push access, branch `sharp-4k`). It lays out /home/claude/{ostium,push,play,team,godot} as every tool expects, and Godot, Python parts, the test copy.
Then read this page, `art/process/GRADING.md`, and only the handover note of what you work on. Details of older days further down are for looking up.

## Rules that never change (all Cole's)
- **Never push to `living-ink` without asking him.** Work on `sharp-4k`; pull before you push: the card chat works in the same branch (heroes' modules, `dirAC*.js`, cards and shared kits are its files).
- Up to 10 helpers, all Opus at high effort. **Nothing drawn or modelled is done until someone other than its maker has graded it** (figures A-, all else B+). Every hand: complete, thumb joined, right side, real grip.
- New screens: mockups and questions first, he picks. Eyes go to the lower middle: the most important thing there. Things look like real things, no icons, no parchment.
- Works on Windows and Mac, both renderers. Release, new cover, GIF, banner (all nine heroes) and store pictures go up together, only on his word.
- He reads on his phone: plain short answers, pictures attached and in his viewer page https://claude.ai/artifact/699ouT8gpY3JWz2RkMkmQK (slug 29a1126f-53df-4e92-b426-6a55b07882d0, source `handover/viewer/index.html`; its pictures are in the page itself).
- His decisions in his own words: Project memory `areas/art-pass.md` and the handover notes.

## Done
70 rooms, 290 foes, 68 events, church doors, Abbey, title, album; light on figures; interface pass, four window shapes, keyboard; fifteen maps (all pass the third review); vials and signs; satchel; coins by the price; every hero's own thing under the hand.

**State of 2026-12-24, 10:50.** The two-player test passes and is in the release gate (tools/run_tests.sh); single tests on GitHub: `cmd <name> bash art/process/render/tests.sh <name> <seconds> <test>...`. All 36 resting poses A-. Hands of causes 2 to 4 done.
Rulers' things: the 18 of the last six worlds done. Weak = broken ring; old plates, old stage and unused signs deleted. Cole, today: Cellarium and Almonry "no notes, they look amazing"; inventory = idea B, everyone round the fire, gear on coloured cloths, things can be taken off and
handed over, runes only at the forge; weapons seen in the hero's hands: likes it, asked about armour, not decided. In work: merchant (first view's arms), hands of cause 1, rulers' first half, floors, trophies' mockups, shops (three helpers), camp. Grades: grades/2026-12-24.tsv.

## Open: `art/process/handover/` (pictures in `pics/`)
| What | Note | State |
|---|---|---|
| Merchant | merchant.md | decided and built, switched OFF. Draw him once more, show Cole (he has not seen the built one), review, then on |
| Shop tables | shop_tables.md | Smithy, Cellarium, Almonry in the game (the last two not yet shown to Cole, second review due); five to build |
| End of a fight | end_of_fight_and_camp.md | live in 17 rooms; all 70 floors drawn, 31 to be looked at with cards on, 23 to mend; the rulers' things to be laid there |
| Camp by the fire | same note | mockups approved; to build |
| Resting poses | resting_poses.md, resting_poses_second_half.md, art/party/rest/README.md | 20 of 36 drawn (Bulwark, Hexweaver, Vessel, Duelist, Elementalist, each with paths); only the first three graded; missing: Billman, Pursuivant, Alchemist, Oracle, each with paths. Never seen moving |
| Things in 3D, rulers' things | things_3d*.md | 131 of 133 and all gear pass, but the game still shows pictures of older models: shoot loot and tables again; rulers 12 of 44 built (7 pass, 5 redone and not graded), plus the crown |
| Hands of all characters | hands.md, hands_cause1.md, hands_cause2to4.md | Barrow Thane and five Baths foes mended, not graded; 16 A figures wait, then the B list |
| Strip under the hands | fight_screen.md | in the game; look again by the reviewer; two questions for Cole |
| **Trophies of slain rulers in the church** | trophies.md | new wish, he likes the idea: mockups and questions first |
| **Inventory (the Company sheet), immersive** | inventory.md | new wish: a spreadsheet of words on parchment; his complaints are in the note; mockups first |
| Small art faults | | capstan_gang, skald, galvanic_beetle, pump_mule, rat_king (gap), powder_ogre, ship_breaker (shoulder), ships_galley (ice) |
| 3D fighters | refs/trial3d, trial3d | held off by Cole for now ("would love to move toward this in the future") |
| Before release | | blind review of all new screens, whole gate (`team/render 'look gate <name>'`), both renderers, then store pictures. Never checked here: a real graphics card, real Windows and Mac |

**Cole's answers (2026-12-24, 00:11):** the old fight plates, the old stage, unused sign sets and other old unused things may be deleted (run the gate with and without them). The Hangman's Knot stays. The Mire Mother's silver tooth goes or is replaced: "we want
things to remain thematically consistent with lore" (the world's Tooth is never shown; hold every ruler's thing against the lore). The merchant's wrists "kind of taper into nothing when they should be visibly connected to some kind of arms coming out from his stomach/ inner area".
**Sign for weak, decided (00:17):** quieter bullseye 1, the broken ring: "looks great and read clearly". To do: exchange the seven pictures (handover/quieter_bullseyes.py says how), then the unused sets go. Nothing else is waiting for his answer.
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
