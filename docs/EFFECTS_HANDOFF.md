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
| **The quick way while working:** checks that all effects scripts load, films, then says what went wrong | `OUT=<folder> EYE=380,230 bash tools/anim/film/effect.sh <name> "<steps as in film.sh effects>" [party]` | `<name>.mp4`, `.log`, and `<name>.done` when it is over. `EYE=440,230` shows both foes, `EYE=300,190,1.35` all heroes and foes |
| Many chosen moments cut out, rows on one picture | `python3 tools/anim/film/cuts.py <film.mp4> <out.png> 480 "x0,y0,x1,y1 frame frame / ..."` | one picture |
| Try a shader on a still and see chosen steps | `bash tools/anim/rig/look.sh tools/anim/rig/plans/<plan>.json <background.png> <out.png> 0,2,4,6,8,11 6` | one picture, in seconds |
| What each film is meant to show, for the grader | `tools/anim/film/effects_meant.md` | he reads it after he has written down what he sees |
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

Added in rounds 1 and 4 (2027-01-01), keep it: "Read, only after you have written down what you see in each film for yourself, the lines for these films in tools/anim/film/effects_meant.md. Do not read docs/EFFECTS_HANDOFF.md, docs/grades, the git history or any other chat's notes: they would
tell you what others thought. Be strict: A- means it could ship beside the best hand-painted games. Write the whole answer into <file>; reply with the table of grades, each piece's worst fault in a line, and the shared faults (under 500 words)." One grader takes one or two films (about 300,000 tokens each time, ten minutes).

There is no anchor for effects yet (Discharge is the first candidate: A- from one grader, a second has to look): make one of the first piece that passes. Say nothing to him about what was mended.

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

**Round 4 (a fresh grader, 2027-01-01; whole text `docs/grades/effects_r4_courses_conj.md`):** Fire, Frost, Lightning, Water B+; Toxin, Void B; Drown B-, Thermal Shock B+, Plasma B, Scald B, Combust B+, Hollow Flame C, Lockdown B, Freeze B+, Cryo-rot B-, Absolute Zero B, Electrocute B+, Neurotoxin B, **Discharge A-**, Toxic Pool B, Blight B+.
All mended since (below), **not graded after**.

**First grades of the rest** (each by a grader who saw it for the first time; the films were of the code before the mends):

| Film | Grades | Whole text | Since then |
|---|---|---|---|
| wards | sigil: fire B, frost B-, lightning B+, water, venom, void B; self ward: fire B+, frost, lightning B, water, venom B-, void B+; his power: fire B, frost, lightning B-, water, venom, void C | `docs/grades/effects_r1_wards.md` | made again; white patches on guarded friends mended after the last film |
| bulwark, blood and hits | overhead, door bash, brace, wound, heal B-; wide swing, taunt, interpose, stress, death C; rally, block D | `docs/grades/effects_r1_bulwark_vessel.md` | made again |
| vessel | open hand, bear it B; both palms, halt, give back B-; spread, take in C | same | made again |
| duelist | thrust B; riposte, dagger stab, flurry B-; sweep, feint, salute C; parry, en garde, dodge D | `docs/grades/effects_r1_duelist_billman.md` | made again (`scripts/steel_fx.gd`) |
| billman | notch the edge B+; thrust, dodge B; hew, hook, brace B- | same | sparks, splinters and the butt's place mended; hook and hew only through what they share |
| hexweaver, oracle, pursuivant, alchemist, big, warm | **never graded, not filmed since the rebuild** | | share the mended blood, sparks and weapon strokes |

### What was made again in Spell effects 2
- **Ice** is lumps, plates and icicles that break into their own pieces, which lie a moment (`fx_ice`, `worn`). **Black water** falls as a mass (`fx_curtain` kind 2), **venom** is thrown as one heavy body (kind 3, `Elements.heave`). **The black flame** is a fire of its own (`fx_fire`, hue 3), taller than whoever burns.
- **What is thrown goes over a friend's head** (`Elements.clears`); lightning keeps leaving the hand where the hand is.
- **Marks on bodies** (`fx_touch`): venom has thickness, the void eats in patches, the mark grows with the figure.
- **Blood** (graded as wax lumps, lipsticks and pink bricks): threads that come out of the wound (`thin` in `fx_water`), dark streaks for drops, no glints, and it stops at the floor.
- **Weapons:** the painted stroke (`BlowFx.mark` kind 0) was graded as tusk, skewer and whip and is out of every blow; a blade's stroke is `SteelFx.arc`, hung on the sword itself. Sparks: most gone at once, few far, cooling. No sparks out of flesh; splinters and shell out of a board.

### Look at first
1. Discharge with a second grader: if he agrees, it is the anchor (still and film into `docs/grades/`).
2. Seen by the maker in the last films and not yet put right: Counter-Time's sweep lies partly behind the card's name; the mark of Pronounce Sentence on the far knight has only been seen cut off by the film's edge; the arc for En Garde comes ten frames after the stance; Freeze and Absolute Zero look alike; the hand's water still reads as spectacles.
3. From the chat Enemy animation (the shared hit keeps rulers' effects under A-): blood in equal clumps, black chips on shins, straight pale needles, four equal blasts in a row over faces, and black fire, steam and breath that land as orange fireballs; ice and water under the floor line; bolts that begin in mid air; the heal as green dots;
   equal smoke puffs. Blood, needles and the heal are made again since; the rest has to be looked at with a foe's blow on four heroes (`effects_faults` marked "shared" in `docs/grades/figures_rulers.json`).
4. Not checked since these changes: the Forward+ renderer (this machine has no Vulkan; `shaders_check` passes), and the warm room.
5. "void can do some bending and warping" (Cole, 2027-01-01): it is the only effect that may.
6. Names and numbers hide some effects: the texts belong to another chat; tell it.

After eight rounds without A- a piece goes to Cole. Courses and Conjunctions have had four, everything else one.

## Next, in this order
1. Reference piece, then films from a frozen copy: `OUT=<folder> bash tools/anim/film/effects_all.sh hexweaver oracle pursuivant alchemist big warm`, and after them `wards bulwark vessel duelist billman courses conj`.
2. First grades for the six that have none; second round for wards, Bulwark, Vessel, Duelist, Billman; fifth for courses and Conjunctions.
3. Mend the weakest first, a film for each batch. 4. The points under "Look at first".
