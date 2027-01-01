# Day shift, 2026-12-23: what is different from the night (read this first; it wins over anything below)
- **Finals are drawn on GitHub, not here.** Draft small on this machine (2 cores shared by ten: `r --quick`). When a figure passes your eye and `pose.py`:
  1. ship its scripts: `/home/claude/team/ship -m "..." art/party/worlds/<new>.js art/party/worlds/world_X.js ...`
  2. `/home/claude/team/render 'figures --px 1.5 bog_troll fen_hag'` (up to 3 keys a line, several lines at once; px 1.5 for man-size and up, 2 for small, 2.5 for tiny ones; never below what
     `px` in data/rigs_li/<key>.json says now). About 5 minutes. Batch 3 or more figures in one call.
  3. `python3 art/process/render/fetch.py --wait bog_troll fen_hag` (parts of names) puts the pictures and rig data in the work tree. Draw the next piece meanwhile.
  4. Look at `assets/art/rigs_li/<key>/full.webp` at 1:1, run `pose.py` on the final, then ship `assets/art/rigs_li/<key> data/rigs_li/<key>.json`.
  Rooms: `render 'room mire_bog'`. Events: `render 'event mire_punt'`. Never `rooms_fast.py` or `figures_dense.py` at full size here.
- Fight rooms' stepped edges are cured in the pen (room3/up.c). `draft.py` still draws them stepped: ignore it in drafts.
- `r --godot`, `look`: the import of the test copy may still be running in your first hour. The director does the in-game pass; use `look` only when you must see it move.
- `census.py` lists which foes are redrawn, waiting or old. A key counts as redrawn when its entry in world_*.js `require`s its own new file.
- Some half-drawn files from the night have no entry pointing at them (clock_jack, ephemeris_clerk, gate_mastiff, gin_ox, lamp_room_girl, patroness_monkey, plague_wolf, rat_king, rodwarden,
  speculum_breaker/bearer, stopped_pilgrim, cinder_hound, thunder_whale): finish them if they are in your area, wire them in, do not start over unless they are poor.
- "The card chat" works in the same branch on card art and reads hero drawings: never touch heroes, `dirAC*.js`, cards, or shared kits.
- The bar is Cole's: A- means only touch-up remarks may be left. He would rather wait than see a B. But do not polish past it either: two to four passes.
- **The game's own poses, one sheet a foe:** `/home/claude/team/strip <outdir> <key>...` (tests/foe_strip.gd in the test copy; copies your figure's files over and imports them; a minute or two).
  Rest, death x2, guard, heavy, hex, hit, hit_heavy, protect, rouse, step, strike, sweep. Do it once per finished group: hands that let go, a kettle that swings upside down with the arm (hanging things
  must hang plumb: see `floor`, `grips`, `dyn`, plumb bones in data/motions and scripts/motion_player.gd, and how the Hexweaver's `plait` hangs), a weapon through the floor, a leg outside the skirt.
- Lessons of the day: `kit_bathsB.js` has `foldArm` (limb2 tears on sharply folded elbows: two whole forms), `vap` (steam that the pen does not cut square), `sore`, `peel`, `furBand`.
  `figures_dense.py --redrawn --px 1 <key>` runs here in 10 s to 2 min, so pose.py and strip can be used before the GitHub render.
- The commonest reasons for B+ this morning (reviewer): the near sleeve is a shell or bag with no elbow in it; a fist drawn in front of a haft, not round it; necks are posts with an oval foot; a crowd repeats one head;
  round white eyes; everything too clean. Look for these six before you call it A-.
- More kits made today, import freely (never edit another's): kit_mireB.js (`grasp`: a fist that closes on a pole), kit_mire3.js (`soak`, `over`: hidden wrist and ankle seams; moss, reeds), kit_hold3.js (limbs, shoes, ice and char, glass,
  rust, straps), kit_hiveA.js (insects), kit_coastA.js (lanterns, burns), kit_harpy.js (wings, talons), kit_pithorse.js (a horse), kit_pits3.js (tufts, hose). Never let `f.r()` choose bones or layer order. End a build with `kit_foe3.tidy(f)`.
- Motion sets learned today (notes/motion.md, end): options that keep held things upright, make poles strike with the business end, let things hang plumb with a lag, and the base `foe_grip_twohand`. Anything that hangs needs its own bone.
  A test project needs copies, never links into the work tree. `/home/claude/team/pz.py` poses a foe in seconds.
- The new fight light (agent `scenelight`) will light figures by the room's measured light and lay their silhouette on the floor: draw what touches the floor clearly, and keep painted glows on figures small.
- **Nothing drawn or modelled is done until someone other than its maker has graded it blind (Cole, 2026-12-23): maps, things, screens, mockups that go into the game, all of it. A maker's own grade only says it may go to the reviewer.**
- Independent reviewer: agent `reviewer`. The director sends it your shipped work; its faults come back to you once. Fix what it names, nothing else.

# Ostium art night, 2026-12-22/23: rules for every helper
Cole is asleep until about 08:00. He wants every asset in the game raised to the newest standard, with many helpers and no drop in quality.
You own ONE area (in your prompt). Do it completely, then report. Do not wait for anyone, do not ask questions.
A real decision that is Cole's: write it in /home/claude/team/bank/<your name>.md, take the safest course, carry on.

## Read first (in this order)
/home/claude/ostium/art/process/HANDOFF.md, GRADING.md, ART_METHOD.md. For figures also HERO_DESIGN_LESSONS.md, and the two model files
`art/party/worlds/eel_kin.js` (creature) and one redrawn hero that uses `kit_touch2.js` / `kit_robe2.js` / `kit_vessel2.js` (hands, arms, sleeves, cloth).

## What good is
- A- for everything (since 2026-12-31), on GRADING.md section 0, by the redraw test. Below the mark: redraw it. At the mark: make the small changes on its list too.
- Make it real first (3D: sides, near and far, what is behind what, how it is held, where the weight is), then draw what the camera sees.
- Look at every render yourself with Read, at full size, then zoomed on hands, faces, joins, edges. Say what is wrong before you fix it. Two to four passes each.
  Never call something done that you have not looked at after its last render. After 8 attempts bank it and move on.
- Never: an accidental eye (ring or oval round a dark centre), tubes for limbs, slabs for sleeves, cut-off edges, floating parts, flat single-colour fills,
  stamped repeats, ruled floor edges, see-through polygons with hard edges, airbrush blobs, cloud noise as a material, bare rectangles.
- Keep: palette, lore (art/party/bible, data/enemies.json), the ink look (ink outline, cel tones, hatching, grit). Gold is earned. Dark and gritty, never cartoony.
- Content: avoid only what mirrors American slavery or lynching directly. Other grimness fits. Redrawing for quality needs no permission. A redraw made
  mainly for an imagery reason, or a new name: do it only if the handoff already rules on it, else bank it.
- No figure clipped by its canvas. No open mouth with painted backdrop between the jaws. Everything stands on, hangs from or is held by something.

## Cole's ruling, 23:03, after seeing the first new pieces
"Redo everything": the new work is miles above the current game. So nothing in your area is left at its old level because it once passed: every background, panel,
screen and object is rebuilt with real geometry, light and ink (art/party/ink3d/, or the room renderer in notes/rooms1.md), and every figure is redrawn in the new
hand. Keep the idea, layout and identity players know.
The nine heroes and their paths were just redone and are good (Cole, 23:04): do not touch them (one exception, Cole 23:12: the Accumulator's near sleeve and lower hand, given to foundryA). They are the bar. Cards still belong to another chat.

## Working together (one machine: 2 cores, 8 GB; one work tree /home/claude/ostium)
- Edit only the files of your area. New drawings go in NEW files. Do not change a shared kit or engine others import: copy the function into your own file, or
  add a new exported function without touching existing ones, unless your prompt says you own that file.
- Never run git checkout/reset/stash/clean/pull/commit in /home/claude/ostium: others are editing in it.
- Every render, Chromium, Godot or heavy Python run goes through the queue: `/home/claude/team/r <cmd>`; 4K room, panorama and anything over 2 GB:
  `/home/claude/team/r --big <cmd>` (never call r from inside a job that already runs under r). Drafts under ~25 s: `r --quick <cmd>` (own fast lane, stopped at 60 s). Draft small: crop, low scale, one figure. Full-density renders in one batch at the end, not after every change. Draft at scale 1; full density only once the drawing is right. `export NODE_PATH=$(npm root -g)`.
- The first Godot import runs until about 23:20 on Dec 22; until then keep drawing and do not wait for `look`. Do not run the import by hand. To see it in the game: `/home/claude/team/look <tests/x.gd> <outdir> [args]` (syncs, imports, shoots; it queues).
  Batch it: once per finished group, not per try.
- Temporary files: /home/claude/team/tmp/<your name>/. Never leave them in the repo.
- Publish: `/home/claude/team/ship -m "message" path...` (it commits exactly those paths and pushes to sharp-4k). Ship after each finished piece or pair.
  Message: what changed, then a blank line and one or more `Patch-Note: <plain line players would understand>` (or `Patch-Note: none`), then a blank line and
  `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`. Never push to living-ink. If it says STOP (another chat changed the file), merge by hand and note it.
- Picture before your change: /home/claude/before/art/... (same layout as assets/art).
- Before-and-after sheet of your group: `/home/claude/team/ba.py fig|pic <out> <title> <item>...` into /home/claude/team/sheets/. Look at it.
- Do not start other agents.
- An independent reviewer grades your work blind afterwards; you may be sent its faults.

## Your report (under 200 words)
Pieces done, each with your honest grade and its weakest point; the sheet path; what is shipped; what is banked; shared-tool lessons worth passing on.

## Faults the blind reviewer keeps finding in tonight's work (01:25): check each piece for these six before you ship
1. Two hands, or a hand and what it holds, melt into one pale knot: separate them by tone and a dark gap.
2. Sleeves are stiff shells: let the cloth follow a real arm, folds pulling to elbow and wrist.
3. A limb changes thickness or material at a joint without joining.
4. The jaw is one thick black hook of ink: lighter line, a chin with a plane under it.
5. The same head, eye, bottle or book repeated inside one picture.
6. New rooms and panels are lit too evenly and look too clean: one light that matters, real dark, dirt and wear; small things in dark corners still readable.
Anchors for backgrounds from now on: the smithy room and the smithy shop panel (both A-).

## Machine time is now the limit (02:40)
- Finals first: drafts run at low priority. Fewer, smaller, better-aimed drafts: think the drawing through, then look once.
- Fight rooms: `python3 tools/art/rooms_fast.py <room>` through `/home/claude/team/r --room` (own lane, one at a time, half the rays, 1 GB). Not rooms_render.py.
- Do not wait for a final: queue it with its ship command behind it in one background job, and draw the next piece. Never re-render a finished piece for a small change:
  collect changes, render once.
- Ship your drawing scripts as soon as a piece passes your eye, even before its 4K pictures exist, and write the piece's key and render command as one line in
  /home/claude/team/notes/TO_RENDER.md; remove the line when its pictures are shipped. What is left there in the morning is rendered later.
- Before shipping ANY background, crop the final picture at 1:1 in three places and look: a belfry went out with a square grid printed over its timber, a church with
  striped door openings. Small sheets hide such faults.

## More repeating faults (blind review, round 3)
7. One stamp for a whole crowd or growth (faces, skulls, coral, teeth): vary every one, or draw three and turn, crop and age them.
8. Ruled slant hatching that ignores the surface: strokes follow the form.
9. Fur or cracks laid on as a pattern: clumps by body part, cracks that start somewhere for a reason.
10. Clean, bright walls outshine the subject.
Fight-room anchor from now on: foundry_floor (A-). The keepers' floor shadows are right in idea; only soften hard ones.
- `look` passes the output folder first. tests/shot.gd wants `<mode> <file>`: for a fight use a small wrapper script under your tmp, or run after the import:
  `/home/claude/team/r --godot xvfb-run -a -s "-screen 0 1920x1200x24" /home/claude/godot/Godot_v4.3-stable_linux.x86_64 --path /home/claude/play --rendering-driver opengl3 --script res://tests/shot.gd -- combat /home/claude/team/shots/<you>/fight.png`
- Motion check without Godot: `python3 /home/claude/team/pose.py out.jpg <key> 'bone=deg,...'` shows torn joints in seconds (large angles on shoulders, elbows, hips, knees, neck).
  Do it for every figure before its final render: two foes passed as still pictures and tore their sleeves in play. `art/party/worlds/kit_foe2.js` has `join()` for wrists, ankles.
  Cut a bent arm along the elbow's bisector; no shadow or strap painted onto the wrong bone; a hanging chain needs its own bone or must ride on what holds it.
- Do not make your own copy of `look`, and never hold /home/claude/team/slots/godot for more than one import: two private copies kept everybody out of the game for two hours each.
  After `look` has imported, extra shots need no lock (use `r --godot xvfb-run ...` as above).
- 05:00: all waiting `look` calls were restarted with the new script (one import, then shots two at a time); your pictures arrive in the output folder you named, logs in
  /home/claude/team/shots/relook_*.log. Do not start them again.
