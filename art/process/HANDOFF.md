# The art pass: start a new chat here (2026-12-23, morning)

## Paste this as the first message
> Continue the Ostium art pass on the `sharp-4k` branch of ggllolubad/ostium (never push to living-ink without asking me). Read
> art/process/HANDOFF.md, then art/process/team/TEAM.md, GRADING.md and ROOM_METHOD.md. First finish the loose ends in the handoff's list, starting
> with the GitHub render workflow, then carry on with the remaining worlds. Use up to 10 helpers, all Opus at high effort, with an independent
> reviewer. Pull before you push: other chats work on the card art.

## Where it stands (2026-12-23, 08:30)
Cole, on the first new pieces: "redo everything". Every world, room, foe, event and screen is rebuilt; the nine heroes are done and stay as they are.
In the branch: abbey yard, 9 rooms, 8 panels, keepers, most townsfolk; 39 of 70 fight rooms; 74 of 290 foes (Drowned, crypt, Foundry complete);
35 of 68 events; the icons, field camp, crypt offer. `NIGHT_LOG_2026-12-23.md` has the detail and Cole's answers.

## Loose ends, in this order
1. **GitHub renders (Cole said yes, 08:18).** A new workflow file, apart from playtest-build.yml: it must never build, release or push to itch, and must not
   share that workflow's concurrency group. Start it from a push to sharp-4k that changes a queue file (a manual start only works once the file is on the
   default branch). One job per piece in a matrix, each uploading its pictures; look at them before they are committed. The repo app may lack the right to push
   workflow files: if so tell Cole. The queue: team/notes/TO_RENDER.md (partly done: compare with the branch first).
2. **Stair-stepped ink edges** in the rooms made by tools/art/rooms_fast.py, seen at 1:1. Fix the pen step (supersample or smooth the outline), then render all
   70 rooms again on GitHub.
3. **fleet_ice**: a cut step in the ice fountain's trunk, torn lines in the far rigging. Not shipped.
4. **Church** (every run starts here): the shipped one has striped door openings; the newer one on the wip branch is still under a flat brown haze and its
   doors are flat grey. Check how the game lays the living views over the openings.
5. **Title screen**: finished and approved by the director, on the wip branch (hub.gd, abbey_ring.gd, yard_life.gd, abbey_ring.gdshader). Upstream changed the
   ring script and shader as well: merge by hand. Seen on OpenGL only; look on Vulkan, then ship.
6. **In-game look** at everything shipped tonight: a fight in each new room, each foe's attack, hit and death (team/pose.py finds torn joints;
   notes/motion.md has the list so far). The Drowned King's sceptre motion fix is on the wip branch, not looked at.
7. **Blind review round 4** never finished: yard, panels, rooms after 03:45, events, Foundry cast, later foes.
8. Map table, stage ground, album desk, shrine, treasure cache: drawn (tools/art/inksdf), not rendered or wired in. Cover, banner and social preview: begun
   (art/cover/paint/c_the_hand.js; brief in the project doc art-cover-brief.md).
9. Then the rest: pictures for the drawn rooms, events and foes; redraws for the worlds not begun (Pyre, Silence, Coast, Hive, Mire, Sky, and what
   is left of Rime, Baths, Pits, Spire, Barrow, Garden).

The branch `art-night-wip` holds everything that was unfinished in the workspace, at its real paths. Take files from it one by one; do not merge it.

## How the team ran
- 11 helpers drew well; 17 were too many for one machine of 2 cores: finished pictures waited one to two hours, and a few long jobs blocked everyone.
  With renders on GitHub 8 to 10 is right; without, 5 or 6.
- `team/` has the working rules (TEAM.md), the render queue (`r`), the safe push (`ship`), the in-game look (`look`), sheets (`ba.py`) and the joint check
  (`pose.py`). They use fixed paths under /home/claude/team and /home/claude/push: set those up first (ship compares with a `base` commit).
- One fresh helper per area. Look at finals at 1:1 in three places before shipping: small sheets hid a grid and striped doors.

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
