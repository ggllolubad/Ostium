# Events as places: handover
**Events Art 3 handed over to Events Art 4 on 2027-01-01.** Nothing was left running. Everything is pushed but one thing: the new pictures of hag_kettle (see below).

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
- **Grades:** `python3 tools/art/events/kit2/grades.py` reads every report and prints the newest grade of every picture, weakest first. All 68 events have one (reports F to N; `report_L_screens.md` is the Chronicle, Paths, decks and Tips). Pictures drawn after their last grade: see "Waiting" below.

## The bar, and what is left (2027-01-01, Events Art 3)
**A- for every picture** (Cole, 2026-12-31, 23:26: "Work passed at B+ is not finished. Regrade and mend it before closing."; GRADING.md section 0). The Hub item stays open until all are A-.
Newest grade of all 215 pictures (`kit2/grades.py`): **34 A-, 141 B+, 39 B, 1 B-.** It was 42, 148, 25 and 0. Read this before trusting the numbers:
- **None of the 72 pictures graded in this chat reached A-** (reports P and Q: 22 events, two fresh graders, `GRADER_BRIEF.md` word for word for the first time). Mending only the worst fault or two of a picture, as batches 8 to 10 did, does not lift it: each still has four to ten named faults.
- **The brief is stricter than what graded before.** Two events that had passed and were not touched were put in among the others as a check: powder_cache went from A- / B+ / A- to B+ / B / B+, flooded_armory from A- / B+ / A- to B / B / B. So some of the fall is the scale, not the pictures, and the A- grades of reports F to O (34 pictures) would probably not all hold.
- No picture is an A- by the strict reading yet, so there is no proven example of one. That is the first thing to make.

**Do next, in this order**
1. **Two or three events all the way.** Take the whole list of faults in report P or Q, every one, mend, look at full size, have them graded again with two untouched events among them as a check. Good first ones, all at B+ with short lists: fairy_ring, abbess_ghost, towel_cupboard. Not finished until all their pictures are A-. They are then the anchors for the rest.
2. **hag_kettle, after kettle** (B-, the lowest). The brew that runs over the coals reads as a green leaf and splinters, and the words say the contents are stolen, not spilled: tip the pot nearly empty, one puddle, the hand palm up in it. Its new pictures (place23) were drawn but not shipped, because this state is worse than the old one; the game still has the old ones, the scene is the new one.
3. **The others of reports P and Q,** weakest first, in batches of three to five with every fault mended, not six to ten with one each.
4. **Then the rest at B+.** Those last graded in F to I need a new grade first (`GRADER_BRIEF.md`).

What was done here: `poke.py` was run on all 68 events (nothing real is left: what it still names is hair in hair, straw, ropes, boots in the dark of fleet_paymaster, and the sack in the ash reader's lap, looked at and right). All 17 events with a picture at B were mended and drawn again, and eight more had clothes that poked through. ships_galley is graded again (B+ in all three).

## Faults known and not mended
- confession_fire: his far arm cannot be seen from here. steam_vent after bed: the turned end of the second blanket reads as a block. Report M, L and N name the rest.
- Shared (`kit2/people.h`): bodies smooth from cape to belt. Every picture with people in it that was drawn before batch 3 would gain from being drawn again: hair, ears and sleeves were mended there.

## Toolkit
Everything Events Art 2 and 3 used more than once. Run from `tools/art/events` unless it says otherwise; each file says at its top what it does. **Set up:** `bash art/process/team/setup_here.sh` on branch sharp-4k (about 10 minutes: Python packages, Godot 4.3, the test copy). g++ with OpenMP must be there.
**Model and effort:** chat and graders on Claude Opus 5.6, effort high; the graders as fresh general-purpose agents, one for 9 to 13 events (5 to 7 minutes each). No maker agents: the chat drew everything itself.

**The reference piece, before new work:** `python3 kit2/reference.py` draws two passed windows again (fairy_ring and powder_cache) and compares them with `reference/*.png`. It must say "same" twice (15 seconds). If not, mend that first. `reference.py make` keeps new ones: only when shared code was changed on purpose and both were looked at.

| Step | Command | What comes out |
|---|---|---|
| What is weakest | `python3 kit2/grades.py` | the newest grade of all 68 events, weakest first, and the count |
| Edit a scene | `kit2/edit.py`: `ed(file, [(old, new), ...])`, `cut(file, from, to, new)` | exact replacements; stops if a text is not there exactly once |
| Look while mending | `bash kit2/states.sh <id> 1.2 "x0 y0 x1 y1" out.png - <part> ...` | a window (stage px) in several states side by side, 20 to 90 seconds |
| One window, close | `bash kit2/crop_stage.sh <id> "<gone>" 2.4 "x0 y0 x1 y1" out.png` | as large as the game shows it (`crop.sh`: the same in the scene's units) |
| Which thing is that | `EV_GONE=a,b python3 kit2/what.py <id> "X,Y" ...` | the object under a stage point (Y below 995), its size and middle |
| Scene to stage and back | `kit2/proj.py <id> "x,y,z"`, `kit2/unproj.py <id> "X,Y,h"` | where a thing lies |
| What pokes through | `python3 kit2/poke.py <id> 1.6 -- marks.jpg` | every place where one thing shows through another. Without the marks picture it is much faster |
| The same on many | `bash kit2/poke_all.sh <out dir> [ids]` | a text file an event, about 50 seconds each; can be stopped and started again |
| With words and bars | `python3 kit2/pv.py <id> 700 all out.jpg`; several: `kit2/q.sh "<id> ..."`, `sheet.py` | the stage as in play, with a ruler |
| Ship and render a batch | `bash kit2/batch.sh place22 "<message>" <ids>` | the scripts pushed, and `place.py <id> 2.4` run on GitHub for each. A new tag every batch; the last used is place24. 12 to 40 minutes |
| Only queue renders | `bash kit2/queue.sh <tag> <ids>` | takes the branch's newest `render/queue.txt` and changes only its job lines. batch.sh calls it: `ship` refuses that file when another chat has used it since |
| Bring them home | (repo root) `python3 art/process/render/fetch.py` | files in `assets/art/events/places/<id>/` once GitHub is done |
| See them whole | `python3 kit2/full.py 800 out.jpg <ids>` | before and afters, a row an event: look at this, then send it to Cole, six to ten events |
| Ship the pictures | (repo root) `/home/claude/team/ship -m "..." assets/art/events/places/<id> ...` | on sharp-4k. Name only your own files: other chats write in the handover folder too |
| For the grader | `python3 kit2/tiles.py <dir> <ids>`, `python3 kit2/texts.py <dir>` | a file a state, and the words. Brief: `art/process/GRADER_BRIEF.md`, filled in as `events_grades/GRADER_PROMPTS.md` says |
| Fight screens | `WHAT=deck bash kit2/screens.sh <dir> LONG=30 LEAF=1` | Paths, decks, Chronicle and Tips as in play |
| The Chronicle's book | (in `art/abbey_mock/ink3`) `python3 table_chronicle.py still` | `assets/art/ui/chronicle/book.webp`, 20 seconds |
| Tests | `<godot> --headless --path /home/claude/play --script res://tests/<name>.gd`: event_words_test, fight_sheets_test, starter_decks_test, tips_book_test | PASS. First `cp -ru assets/art/events/. /home/claude/play/assets/art/events/` (and scripts), then `<godot> --headless --path /home/claude/play --import`. `<godot>` is `/home/claude/godot/Godot_v4.3-stable_linux.x86_64` |
| Sheets | `beside.py`, `tile.py`, `wide.py` | pictures put together |

**Shared code:** `kit2/kit.h` (solids, lights, air), `people.h`, `more.h` (lantern, candle, bones), `stuff.h`, `build.h`, `ink.py` (the pen), and a header for each world in `scenes/`. The words, winnings and view of each event are in `places/<id>.json`; place.py copies them to the game's `place.json`.
- `part("name", ...)`: what a choice takes. `always(...)`: what is only there in one state, outside a part. `skin("name", obj, c, r, region)`: a region of one thing pressed by itself. `own(w)` and `W(p)`: from the world into a thing's own place and back. `dimFar(comb, c, r0, r1, k)` in scenes/hive.h takes the lit comb down away from the middle.

- New in people.h: `starvedTrunk`, `bonyElbow`, `gown`, `shawl`, `wetSheet`, `wholeArm`, `HEELCUT`, `keepOut(a, b, gap)` (a cloth held off another thing). more.h: `minted` (a struck coin). stuff.h: `dustOn`. scenes/pyre.h: `charWood`, `branch`. scenes/garden.h: `grass` (flat blades from one root; use it in place of `tuft`, which reads as wire).

## Lessons of batches 8 to 10
- **Mend the whole list of an event, not its worst fault.** And read each after-picture against its words: "stolen" drawn as "spilled", "wakes screaming" with the same face, a glass as full as before she drank are each a fault.
- Graders' words come back: thing and shadow apart (a contact shadow under every foot), liquid as a flat leaf (give it thickness and a bright edge, lying on what it runs over), rings that read as eyes, hands that do not close round what they hold.
- Steam lit by a warm lamp looks like fire: lower `AIRCOL` and make it bluer. `AIRQ = 1` for sharper steam.
- Cloths of one garment share `.id`, or ink runs between them. What is worn under is tighter than what is over it. A thing is cut off at its ball: widen `r`.
- Burnt paper: leaf over leaf, each eaten back a little less, curled at the lip; too even, and it is a flower or marbled paper.
- Delete the output picture before a new look, or a failed build shows the old one.

## Lessons of batches 1 to 7
- Two see-through things never lie one behind the other: the front one hides what is under the second. Water ends where the ice on it begins.
- Steam and smoke are `air()`, never glass sheets. A hard step in a glow or a shadow: look for the lamp's own base casting it, or soften the lamp (last number of `lamp`, 2 is soft).
- Ruled patterns (voro nets on earth, squares on char) read as paving and scales. Break them with noise, lower the ink, and lay real leaves, flakes and splinters over them.
- What was taken or given must be seen: a casket where the purse stood, the stores on the floor, brew over the coals. "Only gone" was graded B every time.
- A heightfield cannot make a cliff or a hole in a wall (it hangs like curtains): use a solid with a hole cut out of it.
- Ropes, drips and pegs: carry them into the thing that holds them, and give them a neck or a knot there.
- `hair()` must come before anything that uses `OB.back()`. A sleeve of the coat's own colour shares its id (`Person.cid`). `handArm` with a `HandG` bent by hand for broken or slack fingers.

## Lessons of these 65
- **Words need dark, calm ground.** Every pale scene (snow, sky, garden) was turned to dusk with our own lantern as the warm light: sun .3 to .6, amb about #2e3c54 (snow), #372e54 (sky), #342c44 (garden), air and bg to match. It made every one of them better, not only readable.
- **After** must be a different story at a glance: the light changes, something is open, empty, on its side, or looking at us.
- Whatever is added in one state only goes inside `part` or `always`, or all the grain after it jumps.
- `candle(h, r, lit)`: the second number is its thickness; `candle(.1, true)` is a candle a metre wide.
- Glowing things: the ink lifts colour by 1 + em. Keep em .58 and the colour under .62, or fire is a white hole.
- An oval pool with ice along its edge is an eye. Look at the small preview for what it could be mistaken for.

## Other things of this work that wait
Endless mode is finished and hidden (`Endless.LIVE` false); it goes out only on Cole's word, see immersive_menus.md. Loot screen errors that block a release belong to another chat (`loot-floor-id`).

The reports, fault by fault with a repair for each: `events_grades/` (P and Q are the newest).
