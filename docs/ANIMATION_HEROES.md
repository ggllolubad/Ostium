# The heroes and the Abbey's people in motion: where it stands
Branch `motion-revamp`, Hub item `work/heroes-abbey-motion-a-minus`. The other figures, the rooms and the effects: `docs/ANIMATION_HANDOFF.md`. The bar is A- (`art/process/GRADING.md` section 0, 0a).

## Start
1. `bash tools/anim/setup.sh` (no time limit), one import. Read `ANIMATION_LESSONS.md` (the loop, rules 129 to 146), `MOVEMENT_RULES.md`, `ANIMATION.md`.
2. Reference piece (below). 3. The list "Next".

## How it is made
`tools/anim/hero_a.py` writes every clip of all nine heroes into all 36 sets (`data/motions/hero_<calling>.json`, `hero_<calling>__<path>.json`). One function a calling; poses say where a hand goes (`n_at`, `f_at`), not angles, and each figure's own arms are bent to get there.
**Change a motion there and run it again; never in the json.** `hero_motions.py` and `revamp_more.py` made the first two passes: do not run them any more, they would write the old clips back.
Keys of a pose: `torso head` degrees; `n f` [upper arm, forearm] on the screen; `n_at f_at` a place on the 360 x 492 canvas; `n_way f_way` (bone, degrees) how what he holds points; `pel` hips; `off` the whole man; `lean`; `ln lf` legs; `rel` the place moves with the chest. 0 is toward the foe, 90 down.
| Helper | What it does |
|---|---|
| `fall`, `fall_man` | all 36 falls: a robe bows and topples over its hem; who shows his legs goes down on his knees first. `grounded()` measures the drawing 48 times in the clip, so that nothing sinks or hovers |
| `lay_arms` | lets an arm down until the hand is on the floor (`"floor"`), or along his side (`"back"`) |
| `turned` | the same gift to a friend behind: dips, head first, turned round at the lowest point |
| `step_aside`, `loop`, `redo`, `old` | sidestep; waiting; an old clip's times with new poses |
| `lay` | writes the sets, sets `calm`, takes the edge off joints that jump (`soft.py`) |
`tools/anim/cut_pieces.py` cuts a drawing into two whole pieces, each on a bone of its own (the Thornguard's stone and chain, the Ironwarden's fur, the Whole's yoke and pans, the chain round the Hookman's sleeve). It does nothing if that is done already; run it again when the art branch draws one of them anew. Then an import.

## Toolkit
Model of the chat and of the graders: claude-opus-5-6; graders at high effort, the chat's own effort was not shown to it. From the repository's root.
| Tool | For | Command | What comes out |
|---|---|---|---|
| `hero_a.py` | write the motions | `python3 tools/anim/hero_a.py billman` (nothing: all nine) | the json; it says which hand can not reach, what is under the floor as he lies |
| `bake_holds.gd` | both hands on a haft; after every change of Billman, Pursuivant, Executioner | `godot --headless --path . --script res://tests/bake_holds.gd -- billman billman__breaker billman__hookman billman__shieldmate pursuivant pursuivant__arbalester pursuivant__inquisitor pursuivant__pyrewarden duelist__executioner` | `data/motions/holds.json` |
| `hero_poses.py` | stills of any clip in a second, without the game | `python3 -c "import sys;sys.path.insert(0,'tools/anim');import hero_poses as h;h.sheet('/tmp/a.png','billman',['hew','death'],9,0.5)"` (a last list names the figures) | a sheet: a row a figure and clip |
| `cut_pieces.py`, `reach.py` | see above; how far the Executioner's second hand is from the hilt | `python3 tools/anim/cut_pieces.py` | |
| `film/calling.sh` | a hero and his three paths side by side, every clip | `OUT=<folder> bash tools/anim/film/calling.sh billman` (3 minutes) | `close_billman.mp4`, `.txt` with the frame each clip begins at |
| `film/film.sh heroes` | four heroes in play, every card kind | `OUT=<folder> bash tools/anim/film/film.sh heroes fight_a billman,vessel,oracle,hexweaver vessel,oracle,hexweaver nave 1` (10 minutes) | `fight_a.mp4`, `.log` |
| `film/queue.sh` | films one after another; lines may be added while it runs | `setsid nohup bash tools/anim/film/queue.sh jobs.txt > jobs.log 2>&1 &` ("stop" as a line ends it) | |
| `film/frames.sh`, `film/clips.py` | frames of a close film on one sheet; a row for each clip | `bash tools/anim/film/frames.sh close_billman.mp4 /tmp/a.png 2 1250 946 952 962`; `clips.py`: see its head | a sheet |
| `anim_check.gd` | joints that jump, things that stand still, a hand off its weapon | `godot --headless --path . --script res://tests/anim_check.gd -- billman billman__breaker` | findings |
| graders | `art/process/GRADER_BRIEF.md` with `tools/anim/film/GRADER_PROMPT.md` word for word, and `film/heroes_meant.md` | three agents, three callings each, new ones each round | `docs/grades/heroes_round*.md` |
**Reference piece:** the Executioner (`duelist__executioner`, A- in all three columns in round 2, no fault found). `python3 tools/anim/hero_a.py duelist` must leave `git diff --stat data/motions/hero_duelist__executioner.json` empty, and
`python3 -c "import sys;sys.path.insert(0,'tools/anim');import hero_poses as h;h.sheet('/tmp/ref.png','duelist',['thrust','sweep_cut','hit_heavy','death'],9,0.5,['duelist__executioner'])"` must give `docs/grades/reference_executioner.png` (`cmp`).
Two things to know: a film of this length is rendered by one job at a time, never beside the test gate (memory); a script of bash must not be edited while it runs.

## Grades, round three (strict, close films; `docs/grades/heroes_round3.md` has every fault with its frame)
Waiting / blows and moves / struck and falling. **28 of 108 at A-.** The film in play of the Hexweaver, Oracle and Vessel was seen; of the other six it was not, so those A- still owe the first look of GRADING section 0.
| | base | path | path | path |
|---|---|---|---|---|
| Hexweaver | B+ B+ B+ | Doomsayer B B- B- | Mirrorhex B+ B B+ | Pactbound B+ B B+ |
| Oracle | **A-** B+ B | Augur **A-** B B | Chronomancer B+ B B | Fatebinder **A-** B+ B |
| Vessel | B+ B+ B | Hearth B+ B+ B+ | Mouth B+ B+ B | Whole B+ B+ B+ |
| Alchemist | B+ B+ B+ | Apothecary **A-** B+ B | Plaguewright **A-** B B | Transmuter **A-** B B+ |
| Pursuivant | **A-** B+ **A-** | Arbalester B+ B+ B+ | Inquisitor **A-** B B+ | Pyrewarden **A-** B+ **A-** |
| Billman | **A- A-** B+ | Breaker **A- A-** B+ | Hookman **A- A-** B+ | Shieldmate **A- A-** B+ |
| Bulwark | **A- A-** B+ | Ironwarden B+ B+ B+ | Last Bastion **A- A-** B+ | Thornguard **A- A-** B+ |
| Duelist | B+ B+ B+ | Bladedancer B+ B+ B+ | Bloodletter B+ B+ B+ | Executioner **A-** B+ B+ |
| Elementalist | B+ B+ B | Accumulator **A-** B+ B | Catalyst **A-** B+ B+ | Prismatic B B B |

**Mended after those grades, seen by me only, not by a grader:** knees and insteps on the floor in every fall; the robes lie flat; the Oracle's folded mantle; arms of the fallen Vessel; the Whole's yoke; staffs of Apothecary, Augur, Chronomancer, Doomsayer; the Vessel's elbows outside his body; a stance for a blow and another for a spell
(Hexweaver, Oracle, Vessel, Elementalist); thighs and knee caps gone from under the skirts; five figures step instead of skating; the doll stays in front; the Prismatic's hem tied to his robe; the book shields the Elementalist's flame; the dagger's grip; the Inquisitor's wire and crumbs; the Plaguewright's coat front still;
the Alchemist's elbow, his flask at his lips; the bill's weight.

## Next, in this order
1. Films of all nine (`calling.sh`, 3 minutes each) and the three fights (25 minutes each), three **new** graders. "A- for now" only from them.
2. Known and not mended:
   - **Transmuter** throws an empty fist (throw, heave, lob, pour): a small flask in his hand, shown only then. Needs a layer that is hidden unless a clip asks for it.
   - **Pursuivant, all:** in `span` the hand never touches the string; the Arbalester winds air.
   - **Chronomancer, Augur:** hair one stiff wedge when the head is far down: tip the head half as far (`peer`, `veil`, `bless`).
   - **Oracle:** the sand does not leave the glass in play. **Oracle's act_turn:** the glass is not seen to turn.
   - **Ironwarden:** raised arm leaves an empty pauldron (stance_attack, rally, overhead): try the mace on his shoulder.
   - **Duelists:** a blow that begins during a small act swings the blade through his face or leaves it in the air; `act_roll` turns the hand a full circle on the wrist. **Executioner:** point under the floor in sweep_cut. **Bloodletter:** apron a board when the thigh lifts.
   - **Turns to a friend** are one frame (Elementalists, Doomsayer's tall staff). **Mirrorhex** turns the mirror up again after she has fallen. **Doomsayer** lies with feet and veil tail off the floor. **Inquisitor's** back tail stands out like a cane.
   - **Billman's hew** ends with the blade 30 degrees up: see in play where it lands.
3. **The Abbey's people.** Never graded by the new bar. Film: `OUT=<folder> bash tools/anim/film/film.sh abbey abbey_rooms 9 smithy,infirmarium,almonry,cellarium,sacristy,scriptorium,chapter,guesthouse,yard:20,yard:110,yard:200,yard:290`.
   At B+ or lower by the old bar: Hild, Wenna, Ide, Fenn with the quill, novice, porter, sweeper, walking and turning in the yard, the pilgrim's turn. Never filmed: digger, wounded, abbot.

## For the effects chat (Hub `effects-a-minus`), seen by these graders
The ball of the void covers whoever stands behind it (Oracle peer, bless, veil; Hexweaver cower, pay), and its violet bars look like a cogwheel. The plate with the card's name covers the Hexweaver's face. Heave: a big bottle in the hand flies as a small one, and the burst is there whole in one frame. Lob bursts before it lands.
Accuse and waft: nothing crosses to the foe. What fling pours on a friend reads as an attack. Blood two frames before the mace touches (overhead). Door bash: sparks on the wrong side. Interpose: the ward begins as claws. Parry and dodge: blades like giant scissors. Cast: shards through friends' heads. Offer: the gift bursts on the man between.

## What only the 3D figure can mend
None has passed as "A- for now" yet, so nothing of the heroes stands on the Hub item `waits-for-3d`. Likely ones, with the piece: Vessel, far upper arm and sleeve to the shoulder; Hearth, a cope that parts and bends; Oracle, a mantle from shoulder to hem, loose hair; Alchemist, both thighs and an apron of cloth; Plaguewright and Inquisitor, whole coats with front, back and inside;
Pursuivant, a neck free of hat and collar, a hand that closes on a string; Bulwark, the far forearm and hand; Ironwarden, a pauldron that goes with the arm; Accumulator, the wrist chain; Hexweaver's paths, a skirt that goes over the knee.
