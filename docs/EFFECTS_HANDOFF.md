# Spell and hit effects: where they stand, and the tools (chats "Spell effects")

Hub item `work/effects-a-minus`, branch `motion-revamp`. The bar is A- (`art/process/GRADING.md`, section 0). **In scope:** the six courses (cast, way, hit, what is left), the fifteen Conjunctions, wards and
gifts, what the heroes' cards show, blood and hits. **Not here:** the rulers' own effects, water, fire and weather in rooms, the gap in the ward's ring and the played card that turns grey (menus).
How effects are built and the five rules for a new one: `docs/ANIMATION.md`, "Course hits and Conjunctions".

## Start
1. `bash tools/anim/setup.sh` (in the background, no time limit; about 25 minutes). Python needs `numpy`, `scipy`, `opencv-python-headless`, `Pillow`.
2. **Reference piece first:** `python3 tools/fx/water_sim.py crown` makes `assets/fx/water_crown.png` again, byte for byte (`git status` stays clean). If not: stop, tell Cole, mend the tools.
3. Read this file, `GRADING.md` section 0, the effects part of `ANIMATION.md`, `ANIMATION_LESSONS.md` part 2.

## Toolkit
Model and effort of this work: Opus 5.6, maker at the chat's own effort; grader: a separate agent of the same model at high effort, kept for all rounds. **The grader's prompt is `art/process/GRADER_BRIEF.md`, word for word**;
what was filled in is under "What the grader gets" below.

| For | Command (from the repository's root) | Comes out |
|---|---|---|
| A frozen copy to film from while the code is worked on | `bash tools/anim/film/frozen.sh <folder>`, then run films from inside it | a copy in seconds; run again to refresh |
| All effects in scope, thirteen films, about 90 minutes | `OUT=<folder> bash tools/anim/film/effects_all.sh [courses conj wards big bulwark duelist billman hexweaver oracle pursuivant alchemist vessel warm]` | `<name>.mp4` at 30 a second and `<name>.log` with the frames of each effect |
| One effect, or a few | `EYE=380,230 bash tools/anim/film/film.sh effects <name> "card=<hero>:<card>:<foe>:<course>;conj=fire+water;say=wound" bulwark,elementalist,duelist "" [room]` | the same |
| First look: eight effects on a picture | `python3 tools/anim/film/overview.py <folder>/<name> at=8,12,16,20,26,32,40,52 box=0,150,1600,1000` | `<name>_1.png` ... |
| One sheet an effect, every second or third frame | `python3 tools/anim/film/strips.py <folder>/<name> step=3 only=<part of the title>` | `<folder>/<name>/<nn>_<title>.png` |
| Chosen moments, close | `python3 tools/anim/film/spots.py <folder>/<name> <out.png> "title@frame@x,y,w,h" ...` | three in a row |
| A shader over a still of a fight, seconds instead of minutes | `bash tools/anim/rig/rig.sh fx <plan.json> <background.png> <frames>`; a line of the plan: `[shader, x, y, w, h, {settings}, {settings that run: [from, to]}]` | `/tmp/ostium_rig/fx/000.jpg` ... |
| Does a script still load | `bash tools/anim/film/film.sh check <script.gd>` | nothing, or the error |
| Frames of a sheet side by side, to look at while tuning | `python3 tools/fx/frames.py <out.png> water_rise:6:5:0,4,8,12,18,24 ...` (sheet:columns:rows:frames) | one picture |
| Gas (fire, comet, burst, smoke, cold) | `python3 tools/fx/gas_sim.py <job>`; `FX_OUT=<folder>` for a trial | sheets in `assets/fx/` |
| Liquids (jobs: spurt spurt_b venom splash splash_b gout venom_gout crown drown rise), 1 to 110 s each | `FX_OUT=<folder> python3 tools/fx/water_sim.py <job>`, look at it with frames.py, then without `FX_OUT` | sheets in `assets/fx/`; then `godot --headless --import` |
| Both renderers' shaders compile | `tests/shaders_check.gd` | a list of errors, or none |
| The gate | `GODOT=godot bash tools/run_tests.sh`, never beside a film | passes or names the test |

Films are always 1600 x 1000 and cost 0.55 s a frame on two cores: **one at a time**. `EYE=x,y[,zoom]` shows a part of the screen twice as large at the same price. Pause one with `pkill -STOP -f "write-movie <folder>"`, go on with `-CONT`.
The code: `scripts/elements.gd` (the courses, Conjunctions, liquids, strokes), `spell_fx.gd` (what crosses the room), `hand_course.gd` (what is held), `blow_fx.gd` (which hero's card shows what: `STYLE`, `guard`, `boon`, `bane`, `sends`),
`power_fx.gd` (what those are made of: sand, yarn, pins, writs, glass, fumes, light), `vfx.gd` (wounds, healing, what the fight itself shows), `ui_unit.gd` `touched` and `shaders/fx_touch.gdshaderinc` (marks on bodies).

### What the grader gets, word for word (fill in `< >`)
A new agent, high effort. First the brief of `art/process/GRADER_BRIEF.md`, then this (in later rounds: "Next round, same brief, same words as before. Grade every piece whole again, as if for the first time; name every fault now."):

> Pieces:
> - the six courses (el_ink_bolt fire, frost, lightning, water, toxin, void): `<films>/courses.mp4`, frames of each in courses.log beside it
> - the fifteen Conjunctions: `<films>/conj.mp4`, frames in conj.log
> (or: wards and gifts `wards`; each hero's cards `bulwark` ... `vessel`; the big ones `big`; a warm room `warm`)
>
> Reached in the game: playing that card in a fight; a Conjunction goes off when a second course meets the first on a foe. The films show the screen's middle at twice the game's size, 30 frames a second, so "in play" is half this size.
> Tools, from the repository: `python3 tools/anim/film/strips.py <folder>/<name> step=2 only=<part of title>` and `python3 tools/anim/film/spots.py <folder>/<name> <out.png> "title@frame@x,y,w,h" ...`. Write your pictures into <folder> (link the mp4 and log there first). Change nothing in the repository or the films' folder. Another film is being made on this machine: one job at a time.
>
> Scope limits: not the figures' own movement, not the gap in the ward's ring, not a played card turning grey, not water and weather of the room, and not the size or place of the names and numbers the game writes over a figure (another chat has the texts); say where they hide something, but do not mark an effect down for them.
> Stage by stage for each course: in the hand, on its way, the hit, what it leaves. Anchors: section 1 of GRADING.md. Look at each piece also at half size and in order at speed (every frame around the blow), since that is how it is played.
>
> Answer in the brief's form: one line a piece with its grade, then faults (place and frame) and touch-ups, and the one to mend first. At the end the faults that several pieces share.

There is no anchor for effects yet: make one of the first piece that passes. Say nothing to him about what was mended.

## Grades (independent grader, `GRADING.md` section 0; the bar is A-)

| Piece | Round 1, before this work | Round 2 | Round 3 | Since round 3 (not graded after) |
|---|---|---|---|---|
| Fire | B | B | B | it opens from a fifth of its size, thicker; flames sit on his outline, half of them behind it |
| Frost | B- | B- | B | lances stop at his edge, each its own slant; broken flat pieces, not sticks; crystals chipped |
| Lightning | B | B+ | **B+** | short branches are fine, fewer sparks, a burnt branching mark stays |
| Water | B- | B | B | nothing blurred behind it, no line round empty places, glints uneven |
| Toxin | D | B- | B- | smooth stream, lower bow, the splash starts a third of its size |
| Void | C | B | **B+** | it goes on growing where it arrives |
| Drown | C | B- | B | new fall (streaks, no sack), the floor opens as it comes down |
| Thermal Shock | B- | B- | B | wide glowing cracks, no fireball |
| Plasma | B- | B | B | strokes right through him as well |
| Scald | B | B | B | he glows first; stain less brown; no repeated splash |
| Combust | B- | B | B | five thick clouds, no flame at the knee |
| Hollow Flame | B- | B- | B- | no loose scraps, thinner toward the tips |
| Lockdown | B | B | **B+** | a last stroke breaks the ice |
| Freeze | B | B | B | what flies off him stops in the air and is ice |
| Cryo-rot | C | B- | B | none at the head, stain in patches |
| Absolute Zero | B- | B- | B | no white bars |
| Electrocute | B | B | B | nothing at the neck |
| Neurotoxin | C | B | B- | no yellow bolts, no white dots, the stain holds |
| Discharge | B- | B+ | **B+** | the mark stays longer |
| Toxic Pool | D | B- | B | two different splashes, rounder pool |
| Blight | B- | B- | **B+** | cracks in patches |

**Not graded yet by anyone else:** wards and gifts (`wards`), the heroes' cards (nine films), blood and hits (`bulwark`), the big ones (`big`), a warm room (`warm`). They were rebuilt before a grader saw the old ones, which was against the order of work
(Cole asked for everything graded first); only the maker has looked at them. The films are made again in a day's small part: nothing is lost by grading them first thing.
Three rounds are used. After eight without A- a piece goes to Cole.
The same grader sat three rounds and says himself he is no fresh eye: a piece is called passed only after a second one has looked too.

### What the grader still names everywhere (begin here)
1. Ice is clean quartz: straight prisms with one point. Its outline is chipped now; if that is not enough, build real broken ice (lumps, plates, icicles hanging from an arm) as solids.
2. Liquids: no stamp twice in a picture, nothing ends in mid-air, nothing is there before it was thrown.
3. Names and numbers hide some effects ("+2 Toxin" cannot be read on venom): the texts belong to another chat; tell it.

## Next, in this order
1. Reference piece, then films: `OUT=<folder> bash tools/anim/film/effects_all.sh` from a frozen copy.
2. A grader for `wards`, the nine hero films, `big`, `warm` (first grades), and a fresh one for `conj`, `courses` (fourth round).
3. Mend the weakest first. 4. Both renderers and a warm room before it is called done.
