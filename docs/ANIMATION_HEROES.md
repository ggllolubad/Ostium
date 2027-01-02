# The heroes and the Abbey's people in motion: where it stands
Branch `motion-revamp`, Hub item `work/heroes-abbey-motion-a-minus`. The other figures, the rooms and the effects: `docs/ANIMATION_HANDOFF.md`. The bar is A- (`art/process/GRADING.md` section 0, 0a).

## Start
1. `bash tools/anim/setup.sh` (no time limit), one import. Read `ANIMATION_LESSONS.md` (the loop, rules 129 to 146, 168 to 179 and 220 to 231), `MOVEMENT_RULES.md`, `ANIMATION.md`.
2. Reference piece (below). 3. The list "Next".

## How it is made
`tools/anim/hero_a.py` writes every clip of all nine heroes into all 36 sets (`data/motions/hero_<calling>.json`, `hero_<calling>__<path>.json`). One function a calling; poses say where a hand goes (`n_at`, `f_at`), not angles, and each figure's own arms are bent to get there.
**Change a motion there and run it again; never in the json.** `hero_motions.py` and `revamp_more.py` made the first two passes: do not run them any more, they would write the old clips back.
Keys of a pose: `torso head` degrees; `n f` [upper arm, forearm] on the screen; `n_at f_at` a place on the 360 x 492 canvas; `n_way f_way` (bone, degrees) how what he holds points; `pel` hips; `off` the whole man; `lean`; `ln lf` legs; `rel` the place moves with the chest. 0 is toward the foe, 90 down.
| Helper | What it does |
|---|---|
| `fall`, `fall_man` | all 36 falls: a robe bows and topples over its hem (`gives`: how far he sinks in it: 34 px where the hem hides the feet, 8 to 18 where boots show); who shows his legs goes down on the near knee, then the far one. `bed()` finds how he lies on most of himself; `grounded()` measures the drawing 48 times in the clip; a door he holds does not lift him |
| `LIES`, `huddle`, `instep` | who lies by a number of his own because his robe is a cone; the Mirrorhex's fall in a heap; how a foot is turned when he kneels on it |
| `P.rests`, `P.sinks` (`hero_poses.py`) | the lowest point of what he holds is set down on the floor; how deep a robe may sink |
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
| `hero_trace.gd` | what the player itself makes of a bone, every n-th frame, when the game does not do what the key says | `REACH=300 AFTER=death godot --headless --path . --script res://tests/hero_trace.gd -- hexweaver__doomsayer death 3 staff hand_n` | angles and heights over the floor |
| keys of a clip, new 2027-01-01 | `topples: {staff: [from, to, degrees]}` a staff let go; `lifts: true` in a stance: the staff is off the stones; `hands: {f: {on, one}}` an arm of one piece that follows a shaft; of a set: `lies: {train: 34}` lies on the floor while she bends; a tether with `slack: true` lies flat in a fall, with `heel` the stone never passes his heel | | |
| `moments.py` (several clips to a row: `billman:death:.36,.45/act_own:.4`) | chosen moments of a clip, large: the pictures right at a blow, a turn, a fall | `python3 tools/anim/moments.py /tmp/a.png 0.6 hexweaver__doomsayer:death:.5,.58,.64,.69,1 pursuivant:span:.2,.42,.57` | a sheet: a row an entry |
| `film/rows.py` | chosen pictures of chosen figures out of a close film, a row each: the quickest look at a mend | `python3 tools/anim/film/rows.py film.mp4 /tmp/a.png <columns of the film> 0.4 0:36,42,44 2:50,80,200` | a sheet |
| two queues | with two processors two films run side by side, each from a worktree nobody writes to (`mend`, `show`) | `queue.sh jobs.txt` and `queue.sh jobs2.txt`, each `setsid nohup` | a fight of 3300 frames in 75 minutes beside another |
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
**Reference piece:** the Executioner (`duelist__executioner`; sheet made again 2027-01-01, second time: his near arm before the hilt, knees and instep down). `python3 tools/anim/hero_a.py duelist` must leave `git diff --stat data/motions/hero_duelist__executioner.json` empty, and
`python3 -c "import sys;sys.path.insert(0,'tools/anim');import hero_poses as h;h.sheet('/tmp/ref.png','duelist',['thrust','sweep_cut','hit_heavy','death'],9,0.5,['duelist__executioner'])"` must give `docs/grades/reference_executioner.png` (`cmp`).
Two things to know: a film of this length is rendered by one job at a time, never beside the test gate (memory); a script of bash must not be edited while it runs.

## Grades, round six (three new graders J, L, M, 2027-01-01; word for word: `docs/grades/heroes_round6.md`)
Waiting / blows and moves / struck and falling. **30 of 108 at A-**, three figures whole. * : "A- for now". All nine base heroes were now seen in a real fight. Round five had been kinder (44 of 108) on the same figures: these graders looked at stances and at the frame of each blow.
**What was filmed:** Oracle, Vessel and the first fight as the branch stood; the other close films and fights after the list "Known and not mended" had been worked off.
| | base | path | path | path |
|---|---|---|---|---|
| Hexweaver | B+ B+ **A-** | Doomsayer B B- C+ | Mirrorhex B+ B B- | Pactbound B+ B B |
| Oracle | B+ B+ B | Augur B- B- B- | Chronomancer B+ B B- | Fatebinder B B B |
| Vessel | C+ B- B- | Hearth B+ B+ B- | Mouth B- B- B- | Whole B B B- |
| Alchemist | **A-** B+ **A-** | Apothecary **A-** B B+ | Plaguewright **A-** B+ B | Transmuter **A-** B **A-** |
| Pursuivant | **A- A-* A-** | Arbalester **A- A-* A-** | Inquisitor B+ B+ B+ | Pyrewarden **A- A-* A-** |
| Billman | **A- A-** B+ | Breaker **A- A-** B+ | Hookman **A- A-** B+ | Shieldmate B+ **A-** B+ |
| Bulwark | B+ B+ B | Ironwarden B+ B+ B | Last Bastion B+ B+ B | Thornguard B+ B+ B |
| Duelist | B+ B+ **A-** | Bladedancer B+ B+ **A-** | Bloodletter B+ B+ B | Executioner B+ B+ B+ |
| Elementalist | **A-** B+ B | Accumulator **A-** B+ B | Catalyst **A-** B+ **A-** | Prismatic **A-** B+ B |

**Mended after those grades, seen by me in small films and stills, by no grader.** All falls of the list: Doomsayer, Mirrorhex, Oracles (staffs topple, nobody sinks), Vessels (arms first, sleeves hang, then lie), Inquisitor, Plaguewright, Elementalists (breast down), Duelists (hand and blade on the stones), Bulwarks (on his knees behind the standing door, then over with it), Billmen (knees down).
Vessel: near hand never before his chest, attack and cast stance and both_palms new, gives to a friend behind without turning. Alchemists: the flask to a friend behind goes over the shoulder; waft seen on all four; the Transmuter drinks from a plain vial; crutch lifted when he goes. Three different stances for Oracles, Bulwarks, Duelists, Hexweavers. Fatebinder: strokes of the pen, the word behind the nib. The mace lies on the shoulder beside the neck.
Blow and blood in one frame (overhead, dagger_stab). Accumulator and Catalyst step; who has no feet to be seen goes in surges. Shieldmate leans out and nods; the Inquisitor shakes his bell. The Executioner's near arm is before the hilt.

## Next, in this order
1. **One fight with paths, graded.** `fight_p` (Ironwarden, Whole, Augur, Doomsayer: the first time paths were seen in play) was filmed from the mended state and looked at by me in 28 pictures: all four lie on the floor, the Ironwarden kneels behind his door and goes over with it, the staffs stand and topple, nothing seen wrong at the size of the game. No grader has seen it. Film it again (`film.sh heroes`) with four other paths and give it to the new graders.
2. Films of all nine again and three **new** graders: Vessel and Oracle first (most was changed there), then Bulwark and Duelist.
3. Known and not mended:
   - Hexweaver, `act_prick`: no thread is seen. Pactbound: the skirt is a board when she lies. Skirted Hexweavers: a shin beside the skirt in shift and scuttle (drawing).
   - Oracle, whisper is the same clip as `act_ear`.
   - Bulwark, shift out of the kneel: drawn back a man's width without a step. Ironwarden: fur like a board at the end.
   - Duelist, Bladedancer, Bloodletter, `act_toss`: a closed fist while the blade is in the air (no open hand is drawn; two ways round it to try: the hand sinks behind the head; the blade rolls round the fist). Bloodletter: parry (the saw arm jumps from behind the back), heavy hit (elbow folded flat), gown like a box as he lies.
   - Accumulator: the wire on his wrist is stiff with the arm (painted on the forearm: a piece for `cut_pieces.py`).
   - Pursuivant: sights at his friend's helmet when one stands before him (aim a hand higher).
   - Elementalist, Hexweaver: the turn to a friend behind is still one frame. Try what Vessel and Alchemist do now (rule 224).
4. **The Abbey's people:** graded a second time by two new graders (`docs/grades/abbey_round2.md`), 10 of 20 pass whole. Mended after, not graded: last paragraph there. Left: Fenn in the yard (quill, back panel), Fenn's coin, the porter's wipe, Hild's far upper arm, Godric's boots (hidden in his room).
   **Nobody in the game places the digger, the wounded man or the live Abbot** (searched 2027-01-01: only `folk_figure.gd`'s table, the rigs, the motions and the sounds name the first two; the Abbot is painted into the church picture and speaks in the tutorial). They can not be filmed in the game. Cole is asked on the Hub (`cards/q-abbey-unplaced`) whether they are to be placed, and where. Wenna's trestle figure is only seen at yard size. Do nothing on these four before he answers.

| The Abbey's people, round two | waiting | acts, guest | walking, turning |
|---|---|---|---|
| Godric, Lucan, Aldric, Ide, Hosteller, kneeler, crone, beggar, wounded | **A-** | **A-** | |
| Wenna at the table | **A-** | B+ | |
| Wenna at the trestle | **A-** at yard size, B+ large | the same | |
| Fenn at his table | **A-** | B+ | |
| Hild, Abbot, digger | B+ | B+ | |
| novice | B+ | **A-** | **A-** |
| porter | B+ | B+ | **A-** |
| pilgrim | B+ | **A-** | B+ |
| sweeper | B+ | B+ | B+ (he does not walk in the yard) |
| Fenn in the yard | B | B | |

## For the effects chat (Hub `effects-a-minus`), seen by these graders
The ball of the void covers whoever stands behind it (Oracle peer, bless, veil; Hexweaver cower, pay), and its violet bars look like a cogwheel. The plate with the card's name covers the Hexweaver's face. Heave: a big bottle in the hand flies as a small one, and the burst is there whole in one frame. Lob bursts before it lands.
Accuse and waft: nothing crosses to the foe. What fling pours on a friend reads as an attack. Blood two frames before the mace touches (overhead). Door bash: sparks on the wrong side. Interpose: the ward begins as claws. Parry and dodge: blades like giant scissors. Cast: shards through friends' heads. Offer: the gift bursts on the man between. New in round six: the blood of `sweep_cut` hangs where the Duelist now stands and reads as his own wound; sand starts from the foe, not from the Oracle's glass; ice leaves the Elementalist's head when his hand is already down; the flame lies on the book's cover in sweep_arc; sparks of `overhead` start behind the mace; blows of the Oracle end before the effect lands.

## What only the 3D figure can mend
Passed as "A- for now" by a grader, and on the Hub item `waits-for-3d`: the Bulwark's far arm (Bulwark, Ironwarden, Last Bastion: a whole arm with a hand on the door's strap); the turn to a friend (four Hexweavers, four Elementalists, four Alchemists' pour, novice, pilgrim: a figure that can turn); the string of the crossbow (Pursuivants: a loose string, a stirrup that takes a foot).
Likely next: Vessel, far upper arm and sleeve to the shoulder; Hearth, a cope that parts and bends; Oracle, a mantle from shoulder to hem; Plaguewright and Inquisitor, whole coats with front, back and inside; Ironwarden, a pauldron that goes with the arm; Accumulator, the wrist chain; Hexweaver's paths, a skirt that goes over the knee; Augur, a raven whose wings fold; Godric, the forearm of the pointing hand; Lucan, the far forearm apart from the sheet.
