# What the animation work has taught us, and how it keeps teaching us

Cole, 2026-12-31: "I want to create a self-perpetuating learning loop where we make accurate notes about what went wrong and why it went wrong and how to correct it in the
future, and have that be applied every time we work on animations." Modelled on the art team's `art/process/LESSONS_3D.md` (branch `art-3d`).

**Read this before touching any animation or effect.** Then `MOVEMENT_RULES.md` (who moves how) and `ANIMATION.md` (how it is built). This file says what goes wrong and why.

> **Ruling above all others (Cole, 2026-12-31, of the Thrall's beard and hair and the Elementalist's cloak): no warping.** "I definitely do not want just warping of things unnaturally, because
> you can see the textures get stretched. It's one thing to just like shift it, but it's like another thing when it's starting to just completely stretch the textures." A drawing is moved and
> turned whole or not at all. What is painted on a bigger part does not move until the 3D figure has it as a piece of its own. `BoneRig.BENDS` is off and stays off until he says otherwise.

## The loop: every figure, every time

1. **Look at the figure as a whole.** `python3 tools/anim/whole.py out.png <key>` draws it large with a grid. Go over it from the top of the head to the soles and name
   everything that would move if you took it by the shoulders and shook it: hair, cloth, weed, straps, jewellery, charms, padlocks, pouches, scabbards, loose plates, flesh.
   List each in `tools/anim/loose.py`, draw it again and check the boxes. That list now has two uses: what is already a bone of its own is swung whole ("dyn" in its set); the rest is the
   order to the 3D figures for pieces of their own. **A body is not a set of limbs.** Many things are drawn as if in motion; they must be in motion.
2. **Write the brief, five lines at most,** as the comment above its set: who it is and what only it would do; its weight; which rules of section 2 matter here; what is new here;
   the one fault most likely to be named first.
3. **Use the tool, not the memory.** If a rule has become a tool (section 2, "strength") use it. If you go round it, say why.
4. **Check yourself before anyone else does.**
   - `tests/anim_check.gd -- <key>`: every finding is mended or answered with a picture, never with a sentence.
   - `tests/close_film.gd`: every clip and ten seconds of waiting, large. Look at frames 2 apart at every blow, every taking hold and every letting go.
   - `tests/revamp_film.gd`: the same in a fight, at the size players see.
   - Write down the grade you expect and the three faults you expect to be named.
5. **Someone else grades** (figures A-, effects B+), from films, with frames.
6. **Sort every fault, his and Cole's, in section 3:** **seen** (you had named it: why was it handed over?), **missed** (which look, at what size, would have shown it? that look goes into
   step 4), **known** (it was in section 2: the rule failed as a rule, make it stronger), **new** (find the cause before the cure, then the rule, then where the rule does not hold).
7. **A written rule is the weakest form.** First time a sentence, second time a tool or a default for everyone, third time a question in `anim_check.gd`.
8. **One figure's fault is looked for on every figure the same hour.** `anim_check.gd -- everyone` asks them all.
9. When a figure has no findings and has its grade, add it to `data/motions/done.json`. From then on the tests hold it to that. Fill in the scoreboard.

**Weighing feedback.** Cole says what he sees; the cause is ours to find, and his words stand beside the rule. The grader is an eye, not a judge of taste. Where they disagree, Cole's word stands.

## 1. What lies behind most of it

1. **Everything on a figure hangs from something, weighs something and answers to how it moves.** Never move a thing by a sine wave of its own if physics can move it.
2. **Ask what a person would do with that body and that thing in their hands,** then do that. A two-metre halberd is swung with two hands. A foot rolls.
3. **Intent, not drift.** A pose is reached and held. What drifts is hair, water and smoke.
4. **An effect starts somewhere, lights something, touches something and leaves something.** If any of the four is missing it looks pasted on.
5. **Character first.** If the same idle would do for another figure it is not finished.
6. **What is added to the engine reaches everyone;** what is made by hand reaches one. Look for the engine's answer first.

## 2. The rules

Strength: *sentence* (only written), *tool* (built in, or a default), *check* (`anim_check.gd` asks). Named: how many times it has been a fault.

| # | Rule | Who said it, of whom | Cause | Does not hold when | Strength | Named |
|---|---|---|---|---|---|---|
| 1 | Everything loose on the figure moves, by physics | Cole, all: "many things are drawn as like in motion, but they don't have motion" | most loose things are painted on a bigger part | **what is painted on a bigger part: it waits for the 3D figure, it is not bent** | tool: `dyn` for whole pieces; `loose.py` as the list for 3D; check LOOSE | 3 |
| 2 | Hair and cloth flow, made of several pieces that each turn whole | Cole, Siren; then Cole: no warping | one picture turned about one point; my cure bent the picture | | sentence; `flow` is switched off. Open for her: locks as separate pieces | 2 |
| 3 | Nobody bobs. The idle is something only this figure does | Cole, all; grader, Thrall, Sentry | one shared loop | rooted things: then what is on them moves | check STILL | 4 |
| 4 | A mouth moves: it opens and it shuts | Cole, Siren; grader | the jaw had only small keys | masks, helms. The Siren's jaw is drawn too long to shut fully (for her 3D version) | check MOUTH | 2 |
| 5 | Feet roll: heel down, flat, heel up, off the toes, toes drawn up. Going back, toes first | Cole, all: "like they're magnetically glued to the floor" | the foot was held level by rule | paws, bare rooted feet, the cat-walk of a skulker | tool: `gait_foot`, all | 2 |
| 6 | Few long steps for the heavy, as long as the leg makes them | Cole, Barnacle Knight | stride was a fixed number | skittering things | tool: tempers | 2 |
| 7 | Long weapons are swung with both hands | Cole, Clock Sentry | the shared set for pole arms uses one arm | a thrown spear, a shield in the other hand | check HAND | 2 |
| 8 | Swing it as you would: across the body and take hold, up over the shoulder, hips first, down, butt at the hip | Cole, Clock Sentry; grader | poses were set for the blade, not for the hands | | sentence; the Sentry's `tock` is the pattern | 2 |
| 9 | A hand that holds is shut on it | grader, Clock Sentry | the hand is drawn hanging open | an open palm on purpose | tool: a grip's `palm`; the closed fist needs its own drawing (`curl` squeezed the fingers and is off) | 2 |
| 10 | The second hand never leaves the haft, or lets go on purpose | Cole, Thrall | no one followed it | | tool: `grips`, `bake_holds.gd` | 3 |
| 11 | A held weapon hangs clear of its own body as he waits | Cole, Barnacle Knight: "tilt back into his arm" | the drawn pose was kept | shouldered arms, on purpose | check ARM | 1 |
| 12 | What strikes touches what is struck; the blade, not the spike beside it | Cole, all; grader, Sentry | the farthest point was taken for the edge | area blows | tool: `meet`; give `strike` | 3 |
| 13 | A spell leaves from the hand, thing or mouth that casts it, and that hand is out in front when it goes | Cole, Elementalist: "come out of his hand with the course in it" | the place was a guess, and a second course was drawn beside the held one | blows out of the ground | tool: `cast_from`; check CAST | 3 |
| 14 | Wards, gifts and marks travel too. No drawn circles | Cole; grader | drawn signs from before | | tool: `SpellFx.gift`, `Elements.wall` | 2 |
| 15 | Elements are the real thing, lit by the room | Cole, all: "actually look like water being splashed" | they were drawn | | tool: simulated sheets | 2 |
| 16 | No joint turns further in one frame than an eye can follow | grader, all; Cole ("flicking") | angles wrapped at half a turn; eases that jump; a hold let in at once | | check JUMP | 6 |
| 17 | What a clip asks for is laid over the waiting still there under it: take that off, or it is done twice | me, Barnacle Knight | a new resting pose far from the drawn one | small acts near rest | tool: `over()` in `revamp_foes.py` | 2 |
| 18 | One clock for a fight | grader (vanishing lights) | real time and film time ran apart | menus | tool: `RoomLight.clock` | 1 |
| 19 | Wet, heavy things swing late and little | me, the Knight's tabard | one number for all cloth | | tool: `max`, `z`, `air` on a loose thing | 1 |
| 21 | What swings has a furthest point: weed 30 degrees, wet cloth 20, a beard 12, a charm 14 to 55, and no part of a drawing may fold or smear | grader, five figures | one number for a kind; looked at the best frame | a float on a line | tool: `max` on a thing in `loose.py` | 1 |
| 20 | An outline is read as whatever it most looks like: check every held shape for a rude or silly one | grader, held water | a lump and two drops | | sentence | 1 |
| 22 | A painted room is mended by its own model, never by hand: what a point is, how far off, what stands behind it can all be asked of `room3/<room>.cpp` | me, rooms | masks painted by eye do not fit | rooms without a model | tool: `room_move.py`, `room_weather.py`, `room_plate.py` | 1 |
| 23 | Something painted frozen beside something that moves is worse than both standing still | me (rain), grader (masonry mirrored in the stream) | one thing was moved and its neighbour forgotten | | sentence: list everything in the picture that would move, before moving the first | 2 |
| 24 | Water that runs holds no picture | grader, Drained Cistern: "brickwork" | the painted mirror stood still under the ripples, joints and all | still pools keep most of theirs | tool: `lying()` in `room_move.gdshaderinc` | 1 |

## 3. Log

One line a fault: date, figure, who, *seen / missed / known / new*, what was done and which look would have shown it.

- 2026-12-30, all, Cole, *new*: "liquidy noodles". Poses now reached and held; only cloth and water drift.
- 2026-12-30, Thrall, Cole, *missed*: second hand left the pole. Look: follow the other hand through every clip, large.
- 2026-12-30, Barnacle Knight, Cole, *missed*: many small steps. I had looked at the arrival, not at the way there.
- 2026-12-30, elements, Cole, *new*: blue goo. Replaced by simulations. First tries were tuned drawings; three rounds were lost before the method was changed. **When a cure half works twice, change the method.**
- 2026-12-31, all, grader, *new*: one frame of the wrong pose at the start of every walk. Only frames 1 apart show it.
- 2026-12-31, Clock Sentry, Cole, *known* (rule 10, on another figure): one-handed halberd. I had mended the Thrall and not looked for it on the others. Now step 8 and check HAND: ten more had it.
- 2026-12-31, Barnacle Knight, Cole, *missed*: sword against his arm. I had graded the blow and not the waiting. Waiting is what players see most.
- 2026-12-31, all, Cole, *missed*: flat feet. My films of steps were too small to see a foot. Hence `close_film.gd`.
- 2026-12-31, Elementalist, Cole, *missed*: a frost spell showed a second course beside the fire in his hand; my film of the elements never played the throw at all. **Film what the game does, not a stand-in for it.**
- 2026-12-31, Siren, Cole, *new*: move the hair, the mouth, the whole creature. Her hair was one stiff picture on one joint.
- 2026-12-31, all, Cole, *new*: look at the whole figure, not a set of limbs. The Knight alone had thirteen loose things that had never moved.
- 2026-12-31, Barnacle Knight, *mine*, seen in a film before grading: after his new low guard every blow ended with the sword behind him (rule 17).
- 2026-12-31, Clock Sentry, grader, *missed*: open hand on the haft, hand jumps on, butt across the shoulder, blade short of the target. All four show in frames 2 apart; I had looked at frames 3 to 4 apart and small.
- 2026-12-31, Pursuivant, *mine*, caught by reading the change list: running the generator for all heroes undid hand work in his file. Run it for the ones you mean, and read `git diff --stat` before saving.
- 2026-12-31, `anim_check.gd`, *mine*: after a change it found no jumps on anyone, where it had found 57 the minute before. It was reading radians as degrees. **A check that goes quiet all at once is broken until shown otherwise.**
- 2026-12-31, Thrall and Knight, check JUMP, *missed*: joints turning 75 to 160 degrees in a frame in clips that three grades had passed. The check pays.

- 2026-12-31, all seven, grader, *new*, made by the physics itself: the Thrall's hat weed stood out like a trunk, his beard became a beak, the Elementalist's shoulder cape folded into a spike,
  the Knight's shield weed smeared into a triangle, the Duelist's black scabbard was listed as cloth. Limits lowered, the beard and the cape take hold lower down. Cause: I gave each kind one
  number and looked at the liveliest frame with pleasure instead of the worst one with care. **After adding anything that swings, film the hardest blow and look for the frame where it is furthest out.** Rule 21.
- 2026-12-31, Elementalist, grader, *known* (rule 13): a water ward for a friend in front of him still passes through his own head, because the hand is behind him as it lets go. **Open.** Look: the gift, 2 frames apart.
- 2026-12-31, Clock Sentry, grader, *known* (rule 12): the spike crosses the target's waist and the blade only grazes his leg. **Open.**
- 2026-12-31, Bulwark, grader, *new*: his front foot pokes out past his door in a step. **Open.** Feet of one who stands behind something stay behind it.
- 2026-12-31, all, *mine*: figures were graded at first on the thing that had been asked for only. Ask the grader every time for the whole figure as well.

- 2026-12-31, Thrall, Elementalist, Cole, *known* and handed over all the same: stretched drawings. The grader had said "beak", "spike", "smears into a flat triangle" the hour before; I lowered the
  numbers instead of asking whether bending a flat drawing can look right at all. **When three figures fail in the same way, the method is wrong, not the number.** (The same lesson as the drawn water: change the method.)

- 2026-12-31, rooms, *mine*, known only from the merge: my first water moved the painted reflection about, and the painted sea with it. Cole's ruling against bending drawings reached the branch while I worked; rebuilt so the picture
  stands still and only worked-out light, foam and rings go over it. It looks better than the first. **Fetch the branch before a long piece of work and before every push.**
- 2026-12-31, Drained Cistern, grader and I, *missed*: dry mud beside the stream looked like a second, frozen stream. Cause: the shadow a held fire throws took the fire's orange out of the floor and left teal, in every room, since the
  effects were rebuilt. Found by switching layers off one at a time, after two wrong guesses. **When a colour is wrong, switch layers off before theorising.**
- 2026-12-31, rain, *mine*, seen before grading: nothing fell at all, the engine culled a mesh whose shader places it elsewhere. Give such a node its own rect (`canvas_item_set_custom_rect`).
- 2026-12-31, Clock Sentry, rule 12, mended: at the moment of the blow the haft stands at 45 degrees, not level, so the edge leads and the spike goes by. A blade set at a right angle to its shaft bites only at a slant.
- 2026-12-31, Elementalist, rule 13, mended: a gift to a friend in front has its own clip ("<clip>_ahead"), and any gift whose way leads through the giver's head goes over it.
- 2026-12-31, Bulwark, mended: a shorter step ("gait") and the door held farther out while he walks ("ahead"). The first try (a long step) still showed the foot; the film 2 frames apart showed it, 4 apart did not.
- 2026-12-31, ward of fire to a friend, grader, *new*, **open**: it strikes his back, slides down him and bursts at his foot, so it reads as an attack. A gift must arrive softly and close round him.

## 4. Scoreboard

| Batch | First grade | Rounds | Now | Known faults when handed over |
|---|---|---|---|---|
| Six test fighters, motion | C+ to B | 3 | A- (elements round: steps B+) | not counted |
| Elements and Conjunctions | C to A- (held toxin C) | 4 | B+ to A- | 3 |
| Clock Sentry and Cole's five notes | B- (swing, casts), B+ (idles), A- (feet, sword) | 2 | swing B+, sword A-, idles B+, feet B+, casts B | 1 |
| Loose things by bending the drawing, seven figures | B- | 1 | struck by Cole: switched off | 3 |
| Rooms: water, weather, fires, camp fire | C+ to B | 2 (still water tuned again after, not graded) | stream and fall B+, rain and snow B, fires B, camp fire B, still water C+ before the last tuning | 1 (the sea) |
| Clock Sentry's Tock | swing B+ | 1 | blade bites, B+ | 0 |
| Gift to a friend | C+ | 1 | no head in the way; lands like an attack, open | 0 |

**Everyone, asked by `anim_check.gd` on 2026-12-31** (299 figures): not yet looked at as a whole 292, mostly still while waiting 113, a jaw that does not move 46, a joint that
snaps in some clip 42, a long weapon in one hand 10, a weapon against its own arm 6. These should fall with every batch.
