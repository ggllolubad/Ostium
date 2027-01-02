# The menus that were sheets of parchment

Cole, 2026-12-30: everything that reads as a big rectangle of parchment with buttons becomes a place in the world. First pass: setting out, starting deck, press on, endless mode (setting out and the waystone), path choice, level-up, cards from events, strike and upgrade. Events later, as one job. Settings stays text.

State (2026-12-30, night): the first pass is in the game on `sharp-4k`; see "In the game" below. The mockup table that follows is how it began.

| Screen | How it is drawn | Mockup |
|---|---|---|
| Setting out, press on, endless, starting deck | the church (`room_church.py`) with a table before the open door | `art/abbey_mock/ink3/menus_mock.py <scene>` then `tests/menus_mock.gd` for words and cards |
| Waystone, path choice | the camp's own scene, `CampScene.pitch_lantern(room)` | `tests/menus_mock.gd waystone path` |
| Level-up | the floor after a fight, `SpoilsView`, a thing for each talent | `tests/menus_mock.gd levelup` |
| Strike (knife), upgrade (hammer) | over the camp's Strike and Hone pages | `tests/strike_clip.gd knife hammer`, run with `--fixed-fps 30` |

- The heroes at ease come from `tests/ease_still.gd` (set `EASE` to its folder); the waystone, vows, knife, hammer and talents' things from `menus_things.py`.
- The burning card is `burn` and `wound` in `shaders/card_lie.gdshader` and `burn` in `card_lie_shadow.gdshader`; both do nothing at 0.
- Event cards, event level-ups, the merchant's strike and upgrade and the Purge need no new art: send them to the same scenes (`SpoilsView.PAGES` and `SpoilsView.again()` send them to paper now; the merchant goes through `ui._pick_removal` and `ui._pick_upgrade`).
- For the finals: the five commissions are borrowed relics (horn, boot, drum, cage, badge) and need things of their own; four more talents need a thing (Hard to Kill, Iron Hide, Steady Nerves, Quick Hands); the painted rulers' boards are the game's own portraits laid in.
- Endless mode's code is on this branch now: see "Endless mode: one release" at the end.

## Second round (Cole, 2026-12-30)
- Setting out is 1a, before the door. The key on its cushion in the middle of the table is the "begin" (`begin()`); press on and endless use it too. The rulers' boards stand at the back edge.
- Knife: a real point, sunk 2 cm. Hammer as it was. The timing of both is good as filmed.
- Ostia: one wafer for each that was won, in stacks (`wafers()`); in the game a few sizes drawn ahead will do.
- Endless: the big middle door of the church (Cole, 2026-12-30, afternoon; it was `standing()`, a door in no wall, before that) and the road on linen: world, waystone, world (`road()`).
- Words go on things the game already writes on: cloth, paper, wood. Slates were tried and dropped (Cole: "we haven't done that before"). Path: the hero's own cloth (`spread()`); waystone: sealed writs (`writ()`).
- Things on a table are laid with `lean` 0: the camp's models that tip back sank their front edge into the wood (the drum, the tinctures).
- Path choice needs two short lines for each of 27 paths: what it is, and each step in at most six words.

## Where the A- round stands (2027-01-01, end of Menus 4)
Hub item `work/screens-a-minus`. Cole's answer to the open question: **a closed list** ("use a fixed list as you suggested"). `art/process/grades/menus/FINAL_LIST.md` holds every fault round 4 named, 147 of them, each with a number. A screen passes when its list is mended, or Cole lets an item stand, and the grader has found nothing else that a player would notice at normal size. `GRADING.md`, "The menus have a closed list". No fresh search is ever called again.

Menus 4 went over all 17 screens once. The boxes in `FINAL_LIST.md` say what was mended, what was left and why. Grades of round 5: `art/process/grades/menus/round5.md`.

**Round 5 (four new graders, run menusH): the starting deck passes (A-). Prepare, press on, endless table and event cards B+, the other twelve B.** Of 147 faults 96 are gone, 51 still there, 9 were added and have numbers of their own. The open boxes in `FINAL_LIST.md` say at each what the grader still saw: that is the work list, nothing else.
Next, cheapest first: PRESS 3, CARDS 3, ENDLESS 4, PREPARE 11 (these four carry three or four screens over the mark); then HOME 6, 10, 12, 13; DEFEAT 3, 6, 9, 12; STRIKE 5, UPGRADE 2; WAYSTONE 1, 2, 5, 6, 9, 10, 12; CACHE 3, 7, 9; SHRINE 5, 8; SEALS 1, 4, 6; DOOR 2, 5, 6; UNLOCK 2, 5, 9, 10, 11; PATH 2, 7, 8, 9. Large: the two floors (LEVEL), the blanket (STRIKE 8, UPGRADE 7: `tools/art/camp_set.py deck`).
**Asked of Cole at the end of Menus 4, still open:** may these stand as they are? SEALS 3 (gold wax for path cards, his choice), SHRINE 3 (the saint without a face), DEFEAT 5 (each calling's own thing, as it lies by the hand of cards in every fight), DEFEAT 10 (the moon), CACHE 8 (the bare rug), UNLOCK 6 (the whirl of bent worlds), WAYSTONE 8 (a stone that looks like a grave), WAYSTONE 11 (the bag cut at the edge), PATH 6 (small writ at 1280 x 800). What he lets stand is marked `[~]` with his name and no longer counts.

Cole's rulings (2027-01-01): one small object that misreads is one fault (GRADING.md section 4); graders need not stay on one menu, hand them out as it suits.

What Menus 3 and 4 made, so that it is not made again: the shrine, cache and waystone as solids with covers for snow, ash and moss; a saint with an empty cowl (see the question to Cole); the glove with a gauntlet; seals that crack along lines of their own and break into pieces; one knife and one hammer, which swings; piles that are piles, and one card of them burns; the company behind the table, with its shadow on the floor; each commission's pay in words; candles in the great door's film that bend to the whirl; the door's own field in the slab; clear spectacles; the element books on the bare table's wood.

Learned:
- **Never stop the test copy's first import half way** (Menus 4 lost 50 minutes): without its `filesystem_cache` Godot imports everything again. Start it detached (`setsid nohup`), and before it put an empty `.gdignore` into folders the menus never show: `art/`, `assets/art/rigs_li/<foes>`, `assets/art/hub/tables`, `assets/art/events/places` of the test copy only. Then it takes about 25 minutes instead of 55.
- **All scripts can be checked in two minutes without that import:** copy `scripts shaders data tests project.godot` and the files named in `preload("res://...")` to an empty folder, `--import`, and load each script.
- A `Polygon2D` without a texture gives its shader no UV: give it any picture.
- A shadow that belongs to a sheet lies under everything else on the cloth (a node of its own, put in first), or it is a smudge on the neighbour's words.
- **Two graders do not see the same faults.** Round 2 gave five of six a B+ and named a few last mends; they were all made, and a fresh grader then gave five of six a B for other things. So: go over a piece with all lists (rounds 1 to 3) before sending it, and send several pieces at once.
- A lamp inside a doorway needs `shadow=False`, or the jambs leave the inner boards black.
- A node whose shader writes its own COLOR cannot be faded by `modulate`: `CardFate._over()` fades a picture of the last frame instead.
- A chain or a tube gets the grain of its path as stripes: set `m.T = m.V.copy()`.
- **Two GitHub jobs that write the same `things.json`:** the later fetch wipes the other's entries. Fetch one, merge by hand (or `--ship` the smaller one here), then the other.
- A piece cut out of a table picture (`cut` in `desk.json`) brings its own wood along: two cuts that touch show as a line, and a cut that ends inside a name card melts its edge. `cuts()` keeps the names whole; `calm_decks` brings the wood beside them back to the bare table's.
- A real card held up over lying ones takes `CardLie.HELD`, or it turns white among cards in lamp light. The same number lives in `card_lie.gdshader` (`held`).
- `RenderingServer.force_draw()` also fires `frame_post_draw`: a film that saves on that signal gets a picture nobody sees (`fate_shot.gd` skips it).
- A relic or a find is sized by its longest side, never by one number for all: a ring and a psalter are not drawn to one scale.
- The pointer stands in the middle of the window in the shot scripts and raises whatever lies there: park it (`root.warp_mouse`).

## Toolkit (Cole, 2026-12-31: nothing lives in only one chat)
Everything here runs from the repository's root on a fresh machine after `bash art/process/team/setup_here.sh` (branch `sharp-4k`, a clone with push access). If its second clone (`/home/claude/push`) fails with "unresolved deltas", the first clone was partial: delete `/home/claude/push`, run `git clone --filter=blob:none -b sharp-4k https://github.com/ggllolubad/ostium /home/claude/push`, and run the setup again.
Model and effort: Menus 4 ran on Claude Opus 5.6 as the chat was opened. Menus 3 ran on Claude Opus 5.6 as the chat was opened; its graders were four agents on Opus 5.6 at the usual effort. Menus 2 ran on Claude Opus 5.6, effort as the chat was opened; graders: one agent on Opus 5.6 for rounds 1 and 2, a new one on Opus 5.6 for round 3, both with the words of `art/process/GRADER_BRIEF.md` and `grades/menus/LIST.md`.

| For | Command | What comes out |
|---|---|---|
| **The reference check, before new work** (the reference piece that has passed is the deck opened in a fight: `menus_all/.../anchor/deck`) | `python3 art/abbey_mock/ink3/menus_things.py /home/claude/team/tmp/ref knife_lie book heading name_1`, then `python3 art/process/render/same.py /home/claude/team/tmp/ref assets/art/ui/page /home/claude/team/sheets/ref.jpg knife_lie book heading name_1` | about a minute; each "apart" under 1 (2026-12-31: 0, 0.39, 0, 0). More than 2: stop and tell Cole |
| Every listed screen as the game shows it | `/home/claude/team/render 'cmd menusX_gl1600 bash art/process/render/menus_all.sh opengl3 1600x1000'`; the same with `1280x800`, `2560x1080`, and `vulkan 1600x1000`. A new name each time | `art/process/shots/menus_all/<driver>-<size>/` (git ignores it) |
| What moves, as film and frames | `... menus_all.sh opengl3 1600x1000 films` | knife, hammer, seals, the great door: mp4 and every second frame |
| Bring pictures home | `python3 art/process/render/fetch.py --wait menusX`; `--list` says how far a run is | |
| One screen, here | `/home/claude/team/look tests/<x>_shot.gd <folder> <page> ...` once the test copy has been imported (setup starts that; about half an hour); each script's head lists its pages | |
| The worlds' covers of snow, ash and moss on shrine, font, chest, waystone | `stop_things.py` makes them itself after the things (`wear()`; names `<thing>_snow`, `_ash`, `_moss`); which world wears which: `StopPage.WEAR`. On GitHub the line needs `pip install -q trimesh embreex scipy` before it, inside `bash -c "..."` | `assets/art/ui/stop` |
| The closed list | `python3 art/process/render/final_list.py <PIECE> <numbers> x` (mended), `"~" "why"` (left), `- "why"` (open); briefs for graders with it: `grader_briefs.py --final <folder> "A=..."` | boxes in `FINAL_LIST.md`; one brief a grader, without the boxes |
| The tests, on GitHub | `render 'cmd menusX_tests bash art/process/render/tests.sh menusX 1500 camp_test end_test endless_test merchant_table_test run_test shrine_test paths_test spoils_test ruler_spoils_test map_ways_test settings_test'` | `art/process/shots/tests/menusX/_result.txt` |
| The hammer's swing | `python3 art/abbey_mock/ink3/menus_things.py <folder> hammer_0 hammer_4 ... hammer_84 --fate` (every 4 degrees) | `assets/art/ui/fate` |
| The element books, after `calm_packs` | `cd art/abbey_mock/ink3 && python3 menus_set.py calm_books` | books on the bare table's wood |
| The things of the blow (knife, hammer) | `python3 art/abbey_mock/ink3/menus_things.py <folder> --fate --ship` | `assets/art/ui/fate` |
| A thing with its cover over it, to look at | `python3 art/abbey_mock/ink3/see_cover.py` (head says how) | a picture |
| After a table was drawn | `menus_set.py desk` runs `calm_road` and `calm_decks` itself. After `heap`, `homeheap`, `packs`: `calm_heap`, `calm_heapc`, `calm_packs`, each **once on the fresh files, never twice** | wood that is alike under everything; heaps cut free |
| The seals in parts | four GitHub lines with a range each, then here `python3 art/abbey_mock/ink3/seals.py merge` | the frames in one table |
| One thing, drawn here | `menus_things.py <folder> <names>`; into the game: `--ship` | png, shadow, `things.json` |
| The table, the church, heaps, decks, homecoming, seals' cloth | `menus_set.py <desk, hall <world>, heap, packs, home, homeheap, sealed, church>` on GitHub, e.g. `render 'cmd desk_a bash -c "cd art/abbey_mock/ink3 && python3 menus_set.py desk 1.6 .7"'`, then `calm` as its head says | `assets/art/ui/setting_out` |
| Shrine, hidden cache, purse, red ribbon | `python3 art/abbey_mock/ink3/stop_things.py <folder> [names] [--px 1.6] [--ship]` (names in its head; none: all) | `assets/art/ui/stop`; placed by `scripts/stop_page.gd` |
| Several drawn things on one sheet | `python3 art/abbey_mock/ink3/see_things.py` (its head says how) | a picture to look at |
| Wax seals, 100 frames | `python3 art/abbey_mock/ink3/seals.py x --ship` (about 20 minutes here) | `assets/art/ui/seals` |
| The cloth under a deck that is laid out | `python3 tools/art/camp_set.py deck` | `assets/art/camp/set/cloth_deck.webp`, `set.json` |
| The great door's unlocking, two shots | look: `cd art/abbey_mock/ink3 && python3 great_door.py one <near\|wide> <frame> out.png 1 [x0,y0,x1,y1]` (40 s). Whole, on GitHub: lines `cmd doorN_0 python3 art/abbey_mock/ink3/great_door.py ship near 0 9 1.25 .6` for 0..72 by 9 and `... ship wide 0 12 1.25 .6` for 0..142 by 12 (under half an hour) | `assets/art/ui/setting_out/unlock`: `n_*`, `u_*`, `near`, `first`, `last`, `unlock.json` |
| A film's frames on one sheet | `python3 art/process/render/strip.py <folder> <name> <out.jpg> <from> <to> <step> [--crop x0,y0,x1,y1] [--cols 5] [--w 400]` | |
| Before and after, for Cole | `python3 art/process/render/before_after.py <before folder> <after folder> <out.jpg> <picture> ...` | one row a picture |
| Film one thing here; the other renderer | `FPS=24 /home/claude/team/look tests/fate_shot.gd /home/claude/team/shots/fa strike`; `DRV=vulkan ...`. The folder must be an absolute path | every frame as jpg |
| Co-op at the camp | `camp_coop_test.gd` needs two at once: `-- host` and, a second later, `-- client` | `FAILS: 0` twice |
| A first look at a run | `python3 art/process/render/sheet.py <out.jpg> art/process/shots/menus_all/vulkan-1600x1000 out/prepare out/press ...` | two in a row |
| Publish with its Patch-Note | `python3 art/process/team/msg.py "message" "player's line, or none" <paths>` (calls `ship`) | |
| Publish | `/home/claude/team/ship -m "message" <paths>` : rebases, pushes to sharp-4k, refuses files another chat has changed | |
| Grading | `python3 art/process/render/grader_briefs.py <folder> "A=Prepare for descent,Starting deck" "B=..."` fills `GRADER_BRIEF.md` in from `grades/menus/LIST.md`; its head holds the words each grader was given besides. Lists and answers in `art/process/grades/menus/` | one brief a grader |
| One page in a wide window, here | `SCREEN=2560x1080 SIZE=2560x1080 SHOT_SIZE=2560x1080 /home/claude/team/look tests/<x>_shot.gd <folder> <page>` (without `SCREEN` the window is cut to 1920 and the shapes lie) | |

## In the game (2026-12-30, night)
| Page | Code | Pictures |
|---|---|---|
| Setting out, press on, starting decks, the endless road's table | `scripts/setting_out.gd` (the place), `setting_out_pages.gd` (words and presses) | `assets/art/ui/setting_out`, by `menus_set.py hall / desk / packs / heap` |
| Path choice | `scripts/path_page.gd`, one line for each path in `data/paths.json` (`line`) | `assets/art/ui/page`, by `menus_things.py <dir> <names> --ship` |
| Level-up, event cards | `scripts/spoils_view.gd` (`_talent_things`, `road`) | the same |
| Hone, strike, cull, make room, wherever they are asked for | `scripts/camp_view.gd` (`spread_out` lays the blanket on any floor) | the same, and `assets/art/ui/fate` for the blow (`card_fate.gd`) |
| Waystone | `scripts/waystone_page.gd` | the same (`vow_0..2`: the vow above, what is given for it below) |
| The great door, its unlocking | `scripts/great_door.gd`, `shaders/door_swirl.gdshader` | `church_great*`, `unlock/`, by `menus_set.py church`, then `rim`, and `great_door.py ship` |

- **Words:** `scripts/written_on.gd` lays them on a thing's face (`net`, `leaf`, `lay`). One sheet and one ink for a screen (`WrittenOn.shared`): two inks over one another write every word twice. `tall` stays near 1: above it, letters are pressed flat and small ones cannot be read.
- **Names stand up.** Cole on the paths' names lying on the ground: "very hard to read". So: boards on feet before the three paths, folded cards on the table (`menus_mock.placecard`). Nothing small is written on a thing that lies flat and far off.
- **A laid table is the bare one plus pieces.** `desk.json` `cut` names them. `settle()` brings each piece's ground to the bare table's light; the door's light is drawn on the bare table and laid over everything.
- **Changing `menus_set.py` alone starts no render:** change a line of `queue.txt` too.
- **Look at it:** `tests/setting_out_shot.gd`, `pages_shot.gd`, `endless_shot.gd`, `great_door_shot.gd` (each says how in its head; `SIZE=2560x1080` for a wide window).
- Still to come: things of their own for the five commissions (borrowed relics now), the homecoming, defeat, new-card sheets, then events.

## Endless mode: one release (Cole, 2026-12-30: "when we push, all of endless goes out at once")
The rules are finished and on this branch, folded in from `endless-mode` as one commit. That branch is done with; work here.

- **Hidden until it is whole.** `Endless.LIVE` in `scripts/endless.gd` is false, so players see nothing of it, even if this branch goes live first. The playtest switch in Settings shows it. Tests set `Endless.rehearse`.
- **Unlock (settled by Cole, 16:06):** when the first world is cleared, its ruler beaten. Not the first finished descent. `Endless.open()` answers it. The unlock scene (key, shackles, door, swirl) plays on the first visit to the church after that; keep a flag of its own in `Run.meta`, as `endless_told` does for the homecoming's line.
- **The door:** it replaces the "Endless descent" button in `run_ui.show_hub()` (search `Endless.open()`). What the button does: `hub_endless = true; show_prepare()`. The tip `endless` in `data/tutorial.json` points at whatever `Tutor.provide("endless", ...)` returns there: give it the door's outline. Not shown in co-op.
- **Setting out:** `EndlessUi.prepare()` writes the left column and returns the writ for `show_prepare()`. `_begin_run()` starts it.
- **The waystone:** `EndlessUi.mark(ui)`. Keep its first line, `Endless.reach_mark()`: it banks everything, and is safe to call again. The three vows are `Endless.d().offer`, each `{vow, again, reward}`; words from `Endless.vow()`, `vow_text()`, `reward_name()`, `reward_text()`. Swear with `Endless.go_on(i)`, go home with `ui.show_end`, what home pays is `Endless.worth_now()`.
- **Pictures of all its pages:** `tests/endless_shot.gd` clicks through them.

**All of it is in (2026-12-30, night); only the switch is left.** `LIVE` stays false until Cole has played it and says yes, so that no other release carries it out by accident. Then: set it to true in a commit of its own, with these lines (the commits before it say `Patch-Note: none`):

    Patch-Note: New mode: the Endless Descent. Walk world after world in shuffled order. At every ruler slain you reach a save point: go home with everything, or swear one of three vows, take the reward beside it and go on.
    Patch-Note: Ostia from an Endless Descent grows with every room and every world cleared, and is paid even if the company falls.
    Patch-Note: It opens when you clear your first world, at the great door in the middle of the church.

## Evening of 2026-12-30: Cole's second look
- **Writs are unrolled scrolls.** `menus_things.curl(d, face, near, wrap, lip, far)` bends a flat sheet and everything laid on it (penwork, wax, linen) along one curve; `lines()` gives the face as rows of nine points in metres. `WrittenOn.net` takes either four corners or such rows.
- **What a level gives** is in `talent_things.py` (rope, shield, cuirass, still_light, mark, book, quick). `split(m, f)` returns first where f < 0. On the floor they are sized by their own box, not by a number each.
- **The swirl** is made of the fifteen worlds: `door_worlds.py` lays one view of each into `worlds.webp`, `door_swirl.gdshader` winds them in. No ring round its dark middle: that read as an eye. `ahead` lets a film set its clock.
- **The unlocking** has 88 frames; from PULL (49) the vortex draws in the lock, the chains and splinters of ice (`pulled()`, `way()`, `splinters()`). Open doors everywhere stand without the heap now.
- **Flicker:** a stone's tone comes from its part number (`geo._pid`). Anything built before the walls whose number of parts changes from frame to frame gives every stone a new tone. `scene()` calls `state()` first, then sets the count to 1. Measure a strip of bare wall from frame to frame before calling a film done: steady is under 10 thousandths.
- **Next pages, mockups only:** `menus_home.py home|fallen|cards`. Defeat way B (the world's own floor) was put together in the game from CampScene, `charter` and `sign`. Waiting for Cole's answers. In the game the door behind them should swing shut as they come home.
- Still open from the reviewer: the smallest print on the waystone's vows, card rules on the path's cards.

## The end of a descent and the new cards (night of 2026-12-30)
Cole's words, 21:13: homecoming good but turn the pages toward the viewer, the same on defeat; defeat joins the snuffed candles with what was lost; new cards lovely, rarity as glitter dry-brushed on the wax.
- **Homecoming** (`scripts/home_page.gd` `_table`): the church table again (SettingOut kind `home`). The two scrolls are turned to the middle; pointing at one or pressing it holds it up large (`_hold_up`). Trophy on the pillow, Ostia as stacks (`heapc_<n>`), a name card and a snuffed candle for whoever comes home Shattered.
- **Defeat** (`_fallen`): the floor of the world they fell in. Candles go out one after another. In the middle lies what each one carried (`carry_<calling>`).
- **What is really lost** (`Run.left_below()`): an ordinary fall brings the finds home. Finds stay below only after a fall on a pressed-on second descent, an endless fall since the last waystone, or turning back. Only then do lost finds lie in the pile and the slip counts them. Do not show a loss the rules do not make.
- **New cards** (`scripts/sealed_cards.gd`): eight to a cloth, the game's own card back under a wax seal. Common plain red, uncommon copper, rare silver, path card gold, legendary gold on black. Press breaks the wax, the pieces fly clear, the card turns.
- **Seals** are drawn by `ink3/seals.py` (20 frames for each finish, one `seals.json` for all). Drawn finish by finish on GitHub each writes `seals_<finish>.json`: merge their `rect` into `seals.json` and delete the parts.
- **Ostia stacks**: `menus_set.py homeheap`, fetch, then `menus_set.py calm_heapc` exactly once on the fresh files (it cuts the stacks from the table; run twice it eats them). Look at all ten afterwards.
- Pictures and film: `tests/end_shot.gd` (home, home_loss, turned, fell, fell_second, cards, cards_open, cards_one, film). Rules: `tests/end_test.gd`.
- **Pages that lie to one side keep their shape** (Cole, 23:02: "a little bit stretched"): `menus_things.square(face, cam, quad)` moves the sheet over the table until its corners stand where a turned sheet's would (`PAGE_AT`, `FALL`, mirrored for the right page), and `even()` spreads the rows of writing as the eye sees them. Use both for any sheet far from the middle of a low view.

## Events as places (from 2026-12-30, 23:42)
**The whole of it, with the plan for the 65 that are left, is in `events_as_places.md`. Read that.**
Cole: "i like the new mini healing event where the options are physical in the event art ... clickable objects/ body parts that let you decide for events". And at 00:34, of the physician's bag cutting into his leg: "We might just need to do an art pass to bring these up to a little bit higher quality standard, especially if we're going to be viewing them in higher resolution now."
- **How it works:** `scripts/event_place.gd` shows `assets/art/events/places/<id>/` in place of the parchment when that folder is there; every other event keeps its old page. `--old-events` turns it off. The three made so far are on the branch (Cole's yes: 12-31, 08:15).
- **Making one:** in `tools/art/events/scenes/<id>.cpp` wrap each thing that is a choice in `part("name", ...)` and draw what is different afterwards under `GONE("name")`. Write `places/<id>.json` (view, which part is which option, where the words and winnings lie). `python3 kit2/place.py <id> 1.2` for a draft (about 8 minutes here), 2.4 for the game (queue it).
- `won` may be one place or one for each choice; so may `won_name`. `won_clip` hides what stands inside something below its rim. `tint` is the light the winnings lie in. Winnings can be any piece of gear: draw something that could hold any of them (the pilgrim's bundle), never one fixed thing.
- **The art pass, for every event, before it counts as done:** `python3 kit2/poke.py <id>` (bits of one thing poking through another; 30 of the 68 had some), then look at it at 2 to 3 times the size: hands (a real grip, joined to a wrist: `bareArm` under the cuff), neck and shoulders, faces, things that hover (take the floor's own height, not a number), things that repeat, outcomes. Then an outside grade of A- or better (GRADING.md section 0).
- **Known faults of the kit:** `hood(..., up = false)` makes a lump that eats the neck and reads as knuckles from above: leave it off and let the coat's collar show. A coat with `fold_` over about .020 tears near its hem. (Mended: every boot's sole ran on as a sliver past toe and heel, seen as thin sticks in many pictures; `bootD` in people.h.) The company stands along the foot of the stage from about y 895 on: keep pages and anything pale above that.

- **A wrist that shows** is one piece of skin: melt `armD(p, P, i, -.002f)` into the hand's own `f` (see pilgrim_corpse.cpp). Two pieces side by side read as a doll's joint. Gloves have no nails: nail colour 0.
- An elbow that stands up beside a lying body reads as a raised knee: lay the arm flat along the side.

## Small things settled that night
- **Every reward a waystone can offer has been looked at on its sheet** (`tests/vow_rewards_shot.gd`, 168 of them): the thing is fitted into its own place whatever its size, long texts start higher and drop what stands in brackets (the tooltip has it all). Run it again after any change to that sheet, to a relic's words or to a relic's picture.
- Five commissions have things of their own (`ink3/commission_things.py`). Vows and the path's cards: headings on one line, small print one size, nothing over the seal.
- Turned back with finds left below: drawn in chalk on the cushion, with a slip of its own (`desk_turned`, cut `turned` in `desk_home.json`).

## The last parchment (2026-12-31, evening)
Cole, 15:50: the sheets opened in a fight and the finds of the hidden cache and the shrine are to go the same way; the welcome sheet and the patch notes stay as they are. 17:51: "chronicle as a book of its own. list un walked hybrids as grey". Done on sharp-4k: finds lie on the ground (`run_ui.gd _finds`); Paths are a part of the Tips book; `chronicle_book.gd`; `deck_table.gd`. See docs/DEVELOPMENT.md. Grades by someone else, before the last mends: Chronicle B+, Paths B+, a long deck B (cards too small, tag over words; both mended since, not graded again).
