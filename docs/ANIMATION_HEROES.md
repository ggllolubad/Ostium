# The heroes and the Abbey's people in motion: where it stands
Branch `motion-revamp`, Hub item `work/heroes-abbey-motion-a-minus`. The other figures, the rooms and the effects: `docs/ANIMATION_HANDOFF.md`. The bar is A- (`art/process/GRADING.md` section 0, 0a).

## Start
1. `bash tools/anim/setup.sh` (no time limit), one import. Read `ANIMATION_LESSONS.md` (the loop, rules 129 to 146 and 168 to 179), `MOVEMENT_RULES.md`, `ANIMATION.md`.
2. Reference piece (below). 3. The list "Next".

## How it is made
`tools/anim/hero_a.py` writes every clip of all nine heroes into all 36 sets (`data/motions/hero_<calling>.json`, `hero_<calling>__<path>.json`). One function a calling; poses say where a hand goes (`n_at`, `f_at`), not angles, and each figure's own arms are bent to get there.
**Change a motion there and run it again; never in the json.** `hero_motions.py` and `revamp_more.py` made the first two passes: do not run them any more, they would write the old clips back.
Keys of a pose: `torso head` degrees; `n f` [upper arm, forearm] on the screen; `n_at f_at` a place on the 360 x 492 canvas; `n_way f_way` (bone, degrees) how what he holds points; `pel` hips; `off` the whole man; `lean`; `ln lf` legs; `rel` the place moves with the chest. 0 is toward the foe, 90 down.
| Helper | What it does |
|---|---|
| `fall`, `fall_man` | all 36 falls: a robe bows and topples over its hem (`gives`: how far he sinks in it: 34 px where the hem hides the feet, 8 to 18 where boots show); who shows his legs goes down on the near knee, then the far one. `bed()` finds how he lies on most of himself; `grounded()` measures the drawing 48 times in the clip; a door he holds does not lift him |
| `sash_lies` | sash, scabbard and cape come down with a Duelist |
| `lay_arms` | lets an arm down until the hand is on the floor (`"floor"`), or along his side (`"back"`) |
| `turned` | the same gift to a friend behind: dips, head first, turned round at the lowest point |
| `step_aside`, `loop`, `redo`, `old` | sidestep; waiting; an old clip's times with new poses |
| `lay` | writes the sets, sets `calm`, takes the edge off joints that jump (`soft.py`) |
`tools/anim/cut_pieces.py` cuts a drawing into whole pieces, each on a bone of its own: the Thornguard's stone and chain, the Ironwarden's fur, the Whole's yoke and pans, the chain round the Hookman's sleeve, the Transmuter's plain flask, the bell on the Inquisitor's bow, the Augur's raven, the Fatebinder's word, twelve candle flames, the smoke of the Pyrewarden's match, the sashes of three Duelists; `crumbs()` and `rub_out()` take away what was left floating; `new_forearm()` gives the Prismatic his teacher's sleeve. **No drawing is bent or stretched by it.** It does nothing where that is done already; run it again when the art branch draws one of them anew. Then an import, and every new `.webp` with its `.webp.import` by name into the commit.

## Toolkit
Model of the chat and of the graders: claude-opus-5-6; graders at high effort, the chat's own effort was not shown to it. From the repository's root.
| Tool | For | Command | What comes out |
|---|---|---|---|
| `hero_a.py` | write the motions | `python3 tools/anim/hero_a.py billman` (nothing: all nine) | the json; it says which hand can not reach, what is under the floor as he lies |
| `bake_holds.gd` | both hands on a haft; after every change of Billman, Pursuivant, Executioner | `godot --headless --path . --script res://tests/bake_holds.gd -- billman billman__breaker billman__hookman billman__shieldmate pursuivant pursuivant__arbalester pursuivant__inquisitor pursuivant__pyrewarden duelist__executioner` | `data/motions/holds.json` |
| `hero_poses.py` | stills of any clip in a second, without the game | `python3 -c "import sys;sys.path.insert(0,'tools/anim');import hero_poses as h;h.sheet('/tmp/a.png','billman',['hew','death'],9,0.5)"` (a last list names the figures) | a sheet: a row a figure and clip |
| `moments.py` | chosen moments of a clip, large: the pictures right at a blow, a turn, a fall | `python3 tools/anim/moments.py /tmp/a.png 0.6 hexweaver__doomsayer:death:.5,.58,.64,.69,1 pursuivant:span:.2,.42,.57` | a sheet: a row an entry |
| `film/rows.py` | chosen pictures of chosen figures out of a close film, a row each: the quickest look at a mend | `python3 tools/anim/film/rows.py film.mp4 /tmp/a.png <columns of the film> 0.4 0:36,42,44 2:50,80,200` | a sheet |
| small close film | three to eight figures with only the clips that were mended, in two minutes | `EACH=1 OUT=<folder> bash tools/anim/film/film.sh close mends 4 300 "duelist=idle*1,dagger_stab,death" "hexweaver=idle*1,offer,death"`; begin with `idle*1`, nothing after `death` | `mends.mp4`, `.log` ("begins ...") |
| `abbey_motions.py`, `pose.py` | the Abbey's people: their motions; stills of them | `python3 tools/anim/abbey_motions.py`; `python3 tools/anim/pose.py /tmp/a.png folk_porter abbey_porter act_hitch,round 8` | the json; a sheet |
| `film/GRADER_PROMPT.md`, `film/heroes_meant.md`, `film/abbey_meant.md` | what graders are sent, word for word; what each motion is meant to be | | |
| `cut_pieces.py`, `reach.py` | see above; how far the Executioner's second hand is from the hilt | `python3 tools/anim/cut_pieces.py` | |
| `film/calling.sh` | a hero and his three paths side by side, every clip | `OUT=<folder> bash tools/anim/film/calling.sh billman` (3 minutes) | `close_billman.mp4`, `.txt` with the frame each clip begins at |
| `film/film.sh heroes` | four heroes in play, every card kind | `OUT=<folder> bash tools/anim/film/film.sh heroes fight_a billman,vessel,oracle,hexweaver vessel,oracle,hexweaver nave 1` (25 to 50 minutes; `SMALL=1` before it: 960 x 600, half the time, and graders could use it) | `fight_a.mp4`, `.log` |
| `film/abbey_close.sh` | the Abbey's people large, each everything he has | `OUT=<folder> bash tools/anim/film/abbey_close.sh abbey_keepers 4 ky_hild_room ky_wenna_room ...` | `<name>.mp4`, `.txt`: who stands in which cell, the frame each clip begins at |
| second copy | to go on working while a film is rendered from the first: nothing may change under a running film | `git worktree add --detach ../mend HEAD; cp -a .godot ../mend/; find . -path ./.git -prune -o -path ./.godot -prune -o -type f \( -name "*.import" -o -name "*.webp" -o -name "*.png" -o -name "*.jpg" -o -name "*.ogg" -o -name "*.wav" -o -name "*.ttf" \) -print0 \| tar cf - --null -T - \| (cd ../mend && tar xpf -)`, then an import there (24 seconds). Without the dates and the `.import` files it imports all of it again, for an hour | |
| `film/queue.sh` | films one after another; lines may be added while it runs; `export OUT=...` before it, not as a line of the file | `setsid nohup bash tools/anim/film/queue.sh jobs.txt > jobs.log 2>&1 &` ("stop" as a line ends it) | |
| `film/frames.sh`, `film/clips.py` | frames of a close film on one sheet; a row for each clip | `bash tools/anim/film/frames.sh close_billman.mp4 /tmp/a.png 2 1250 946 952 962`; `clips.py`: see its head | a sheet |
| `anim_check.gd` | joints that jump, things that stand still, a hand off its weapon | `godot --headless --path . --script res://tests/anim_check.gd -- billman billman__breaker` | findings |
| graders | `art/process/GRADER_BRIEF.md` with `tools/anim/film/GRADER_PROMPT.md` word for word, and `film/heroes_meant.md` | three agents, three callings each, new ones each round | `docs/grades/heroes_round*.md` |
**Reference piece:** the Executioner (`duelist__executioner`; sheet made again 2027-01-01 with his new fall, chops and sash). `python3 tools/anim/hero_a.py duelist` must leave `git diff --stat data/motions/hero_duelist__executioner.json` empty, and
`python3 -c "import sys;sys.path.insert(0,'tools/anim');import hero_poses as h;h.sheet('/tmp/ref.png','duelist',['thrust','sweep_cut','hit_heavy','death'],9,0.5,['duelist__executioner'])"` must give `docs/grades/reference_executioner.png` (`cmp`).
Two things to know: a film of this length is rendered by one job at a time, never beside the test gate (memory); a script of bash must not be edited while it runs.

## Grades, round six (strict, close films of 2027-01-01; every fault with its frame: `docs/grades/heroes_round5.md`, letters G, H, I)
Waiting / blows and moves / struck and falling. **44 of 108 at A-** (28 in round three, 36 in round four). * : "A- for now". Seen in a real fight: Alchemist, Pursuivant, Billman. All others still owe the first look of GRADING section 0, and no path was ever seen in play.
| | base | path | path | path |
|---|---|---|---|---|
| Hexweaver | **A-** B+ **A-** | Doomsayer B+ B+ B | Mirrorhex B+ B+ B+ | Pactbound B+ B+ B+ |
| Oracle | **A-** B+ **A-** | Augur B B B+ | Chronomancer B+ B B+ | Fatebinder B+ B+ **A-** |
| Vessel | B+ B+ B | Hearth B+ B+ B | Mouth B+ B+ B | Whole B+ B+ B |
| Alchemist | **A- A- A-** | Apothecary **A- A- A-** | Plaguewright **A-** B+ B | Transmuter **A- A- A-** |
| Pursuivant | B+ **A- A-** | Arbalester B+ **A- A-** | Inquisitor B+ B B | Pyrewarden B+ **A- A-** |
| Billman | B+ **A- A-** | Breaker B+ **A- A-** | Hookman B+ **A- A-** | Shieldmate B+ **A- A-** |
| Bulwark | **A- A-*** B+ | Ironwarden **A- A-*** B+ | Last Bastion **A- A-*** B+ | Thornguard **A-** B+ B |
| Duelist | **A-** B+ B+ | Bladedancer **A-** B+ B+ | Bloodletter B+ B+ B+ | Executioner **A-** B+ B+ |
| Elementalist | **A-** B+ B+ | Accumulator **A-** B+ B | Catalyst **A- A- A-** | Prismatic B B B+ |

**Mended after those grades, seen by me in small films, not by a grader:** the Vessel's near hand before his heart (attack stance, open_hand, both_palms), turned upright, sinks less, the Hearth lies on the middle of her cope; the staffs of Augur and Chronomancer drawn to the middle before the turn; the raven hops, and flies off before she falls; an act of their own for both;
the Fatebinder's word hangs in the air, is written by the moving hand and is gone when she does anything else; pin and knife held low while the doll is given; feet of the skirted Hexweavers hardly lifted; a stance of their own before a word for Pursuivants and Billmen (that alone held seven figures' waiting at B+); Plaguewright and Inquisitor lie chest down;
the Prismatic's whole sleeve; swords of the dead on the stones; the Executioner goes down with his chop; the Bloodletter's arm out of his beard; the Elementalist holds the fire before his brow; the scholars sink less; the Bulwark's leg and door.

## Next, in this order
1. Films of all nine (`calling.sh`, 4 to 7 minutes each), the three fights with `SMALL=1`, and **one fight with paths** (`film.sh heroes fight_p bulwark__ironwarden,vessel__whole,oracle__augur,hexweaver__doomsayer all nave 1`): none was ever seen in play. Three **new** graders.
2. Known and not mended:
   - **Doomsayer's fall:** her staff tips 45 degrees forward for ten frames (u 0.46 to 0.56) and back. Only in the game, the stills are right. Tried without effect: `lift_in`, `floor_free` for the hand, the staff slid higher. Next: ask the player frame by frame what it adds to the bone `staff`. She also lies on the tail of her veil with a gap under her.
   - **Duelist and Bladedancer, dagger_stab:** strikes 17 to 25 px over the floor. Not the cause: `depth`, `aim`, `hop`, `feet` (each tried alone in a film).
   - **Thornguard:** in `overhead` the stone goes home ahead of his heel for the last half; the end of his chain stands in the air when he lies.
   - **Doomsayer, cower and guard:** the train of her veil hangs 12 to 32 px off the floor. **Mirrorhex, fallen:** the skirt stands on end. **Bloodletter, fallen:** the skirt is a board. **Inquisitor:** a boot-shaped hole in the front of his coat when the leg moves, and in the spans his bow hangs 35 px over the stones; **Arbalester** at rest 20 px.
   - **Plaguewright, heave:** the back leg shows outside the robe. **Accumulator, sidestep:** a patch of trouser behind the skirt.
   - **Bulwark's fall:** the door is cut at the floor while it goes over.
   - **Turns to a friend** are one frame for everybody (no figure is drawn from the front). Hidden by the dip; stays so until the 3D figures.
3. **The Abbey's people:** graded once by the new bar, two graders (`docs/grades/abbey_round1.md`): 9 of 20 figures pass. Then mended, not seen by a grader. Films again (Toolkit), two new graders, then what they name. Not mended: Ide's scrap of far sleeve over the tray; Godric's near boot; the walkers' thigh outside the tunic; the sweeper's far elbow.
   Digger and wounded are not placed in the yard by `yard_life.gd`, and nobody has seen the Abbot in his room: find out where the game shows them and film them there, or ask Cole whether they are still wanted.

| The Abbey's people, 2027-01-01 | waiting | acts, guest | walking, turning |
|---|---|---|---|
| Hild, Hosteller, Wenna (yard), Fenn at his table, Abbot (on grey), kneeler, crone, beggar, digger (on grey) | **A-** | **A-** | |
| Aldric, Ide, Godric | B+ | **A-** | |
| Wenna at the table | B+ | B+ | |
| Lucan | B | B+ | |
| Fenn in the yard, wounded | B+ | B | |
| novice | B+ | **A-** | B |
| porter, sweeper | B+ | B | B |
| pilgrim | B | B | B+ |

## For the effects chat (Hub `effects-a-minus`), seen by these graders
The ball of the void covers whoever stands behind it (Oracle peer, bless, veil; Hexweaver cower, pay), and its violet bars look like a cogwheel. The plate with the card's name covers the Hexweaver's face. Heave: a big bottle in the hand flies as a small one, and the burst is there whole in one frame. Lob bursts before it lands.
Accuse and waft: nothing crosses to the foe. What fling pours on a friend reads as an attack. Blood two frames before the mace touches (overhead). Door bash: sparks on the wrong side. Interpose: the ward begins as claws. Parry and dodge: blades like giant scissors. Cast: shards through friends' heads. Offer: the gift bursts on the man between.

## What only the 3D figure can mend
Passed as "A- for now" by a grader, and on the Hub item `waits-for-3d`: the Bulwark's far arm (Bulwark, Ironwarden, Last Bastion: a whole arm with a hand on the door's strap); the turn to a friend (four Hexweavers, four Elementalists, four Alchemists' pour, novice, pilgrim: a figure that can turn); the string of the crossbow (Pursuivants: a loose string, a stirrup that takes a foot).
Likely next: Vessel, far upper arm and sleeve to the shoulder; Hearth, a cope that parts and bends; Oracle, a mantle from shoulder to hem; Plaguewright and Inquisitor, whole coats with front, back and inside; Ironwarden, a pauldron that goes with the arm; Accumulator, the wrist chain; Hexweaver's paths, a skirt that goes over the knee; Augur, a raven whose wings fold; Godric, the forearm of the pointing hand; Lucan, the far forearm apart from the sheet.
