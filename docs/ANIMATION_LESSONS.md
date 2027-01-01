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
5. **Someone else grades,** from films, with frames. A- for everything: figures, effects, rooms (`art/process/GRADING.md`, section 0: what A- means, what is always a fault). Where only the 3D figure can cure it: "A- for now", section 0a, and on the Hub's list `waits-for-3d`.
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
| 25 | Whoever walks in the game is looked at walking IN THE GAME, large enough to see the feet | grader, the yard: "slides, legs still" | an old pose was laid over the new one after it: `set_process(false)` said before a node is in the tree is forgotten | | sentence: film the place itself, crop to the feet | 1 |
| 26 | Quick, from rest, still has a first frame that is small | grader, Wenna, Godric: 8 px in one frame | "snap" starts at full speed; it was made for blows | blows | tool: eases `flick`, `settle`; the generators use them | 1 |
| 27 | An edge that stops in someone holds him there; he reels when it comes out | grader, Clock Sentry: "looks sprung, not struck" | the recoil was played at once whatever the weapon did | cuts that go through, points, blunt things | tool: `bites`, `play_pinned` | 1 |
| 28 | Wings on both sides rise together | me, King's Hawk, Harpy Matron, Moth Witch | one sign for all wings | wings folded behind | tool: `_wing_side` | 1 |
| 29 | A long flat thing hung from a head does not turn with the head | grader, Sister Ide's veil: "a loose board" | its swing was limited to 4 degrees, so it went where the head went | caps, hoods | sentence: hang it plumb (`g` 0.94) and slow (`i` 0.2) | 1 |
| 30 | A clip never names a layer by its number; it says "@bone" | grader, Alchemist: the flask stays in his fist after the throw | he had been drawn anew, `31_flask` was now `18_flask`, and nothing said so; it was so in the game for weeks | every hero drawn anew, every path | check NAME | 1 |
| 31 | He waits with the point over his friends' heads, not at their backs | grader, Billman | his idle was judged alone on grey; in the game someone stands in front of him | all long weapons in the second rank | sentence: look at an idle in the fight, in rank 2 and 3 | 1 |
| 32 | What is thrown or cast goes over a friend, never through him | grader, Vessel: "a flat yellow bar across the Alchemist" | a straight line from hand to target | sand, bolts, the crossbow's bolt | tool: `light_threads.gd`, a bow that is higher the farther it goes | 1 |
| 33 | The square end of a forearm stays in its sleeve | grader, Vessel, "the worst fault in the set" | the forearm turned farther than its sleeve covers | wide sleeves, cuffs, boots | tool: `_in_the_sleeve`, the elbow comes in instead | 1 |
| 34 | A stance before a blow must show at a glance | grader, five foes of six: "no readiness I could tell" | 0.44 of the swing's top is a small change | who is drawn with the axe already up: let it sink while he waits | tool: `ready_for` now 0.62 | 1 |
| 35 | Whoever is turned round is turned about his feet, with his head exactly over them | grader, yard: the head jumps 15 to 47 px | the picture was mirrored about the middle of what he carries, and a bow throws the head out in front | anything mirrored | sentence: work out head less feet with `pose.py` (`face=-1` for who is drawn looking left) before filming; guessing the sign cost a round | 1 |
| 36 | A ward or gift keeps an arm's length off whoever it is for, and goes round him: what strikes him, climbs him or stands about his feet reads as harm | grader, twice | first thrown at his back, then a blaze round his feet | | tool: `Elements.embrace` (a band, `fx_band.gdshader`; frost six splinters; lightning a hoop) | 2 |
| 37 | What waves, burns or swings in an inked room has a drawn edge: ink along a wave's top, a dark tip on a tongue of fire | grader, sea and fires | simulated things are soft by nature | mist, smoke, spray | tool: `crisp` in `fx_fire`, `over()` in `room_sea` | 3 |
| 38 | A ripple finer than a line of the picture shows as torn rows. Far water is drawn in bands and heaped foam, never by its true waves | grader, coast_cliffs; me, Mere | the shader showed more than a pen could | | tool: `foot_px`, `see_` in `room_sea`, the dashes in `lying()` | 3 |
| 39 | A thing cut off the wall is whole: what crossed it is painted in behind, or its slit swings along | grader, the pot, a cage | the mask had a hole where the tripod stood | | tool: `slit` in `room_hang.py` | 2 |
| 40 | A list of rooms is checked against what the game shows, not against what the tool printed | grader: the cages had never been taken off (one of 38 was out of sight and the tool stopped there) | the tool ended on an error in a long run I did not read | | check: `tests/room_alive_test.gd` | 1 |
| 41 | No hand, arm or prop of its own goes over the one who strikes: the face is seen through the whole blow | grader, five rulers of five, then Hexweaver, Oracle, Billman | arms were set by where the hand ends, and the way there was not looked at | he means to cover it (a shield, a visor shut): say `covers=True` | check: `tools/anim/cover.py` FACE; `back=(from,to,"n")` puts a raised arm behind the head | 8 |
| 42 | What is rooted sends something: a blow of a figure that stays where it is must be seen to cross the room | grader, Bell Below, Mother of Brine, Sleeper | the blow was written for a figure that walks up | what comes down or up at the target itself | check: `cover.py` AIR; `send`, `tether`, `carry` | 3 |
| 43 | A head turns a few degrees on a body that is not moving, no more: beyond that the neck opens | grader, Sleeper, Mother | a turn that suits a man on a bust or a giant lying down | | check: `cover.py` GAP | 2 |
| 44 | What goes off in a figure's own hand may not hide the one whose blow it is | me, Anvil Titan: a burst as big as he is, and smoke after it | size was set by how strong the blow is | | tool: `burst` is capped on its own figure; smoke begins open and thin | 1 |
| 45 | Simulated fire and smoke end before their picture does | me, Anvil Titan: a black box over his helmet; the sheet had been in the game for weeks | the smoke in the sheet runs on past its edge | | tool: `fx_fire.gdshader` thins it at the edge | 1 |
| 46 | What a clip asks for is looked for in the game, not in the drawing tool: an order nobody carries out is silent | me, every beast: the crouch and the spring were written and nothing moved, it has no pelvis | the engine knew `pel` only for figures with a pelvis, and the sheets left it out the same way | | tool: the trunk of a beast goes over planted paws; `pose.py` does the same | 1 |
| 47 | What trails on the floor by a strap or a chain does not hold its owner up | me, Charred Destrier: four hooves a foot off the ground whenever it put its head down | the floor lifted the figure for its reins | robes and skirts, which do | tool: `dyn` with `free`, `hang`, and a `tether`, are left out of the lift | 1 |
| 48 | The first five of a kind are graded before the sixth is written | me: 92 foes written before the first fifteen came back with one pass, the same faults in all | breadth felt like progress | | the loop | 1 |
| 49 | A leg drawn in pieces hardly turns: legs and back stay nearly as drawn, head and neck act, the whole drawing leaps | grader, three rounds: hounds, wolverine, mastiff, eel | smaller angles did not help, because planted feet turn the thighs as soon as the body shifts | what still shows an edge waits for the 3D figure | tool: `as_one` in `revamp_common.py`, short steps by `stride` and `step` | 5 |
| 50 | Nothing of a body goes under the floor | grader, six swift foes | poses were checked on sheets without a floor line | what a hand holds may cut a little on its way past (Cole, 2026-12-30) | check: `tests/blow_check.gd` | 2 |
| 51 | A splash thins before its picture ends | me, the King: water cut off in a straight upright line, in every film of the day | the right edge of the simulated pictures is half full; two graders and I had looked at reduced size | | tool: `fx_water.gdshader` fades the last 7 %; look at one frame of each effect at full size | 1 |
| 52 | A fault in a pose is looked for in every layer that moves the part: waiting, small acts, being struck, blows | grader, Sleeper's head, three times | the turn was taken out of her blows, not out of her waiting | | tool: `locked` in a set | 3 |
| 53 | A knee that reaches the floor ends the crouch; it does not lift the man off both feet | grader: sailmaker, marine, wire-drawer; the check found more | the floor lifted the whole figure for a shin | a leap | tool: `_knee` in `motion_player.gd`; check: `blow_check.gd` FLOAT | 3 |
| 54 | After a blow of a two-handed figure is written, its holds are worked out again | grader: mole-catcher, eel-catcher, gravedigger, gardener: a hand off the haft | the step was known (`bake_holds.gd`) and forgotten | | check: `blow_check.gd` HAFT | 4 |
| 55 | What burns in a shaft, a vat or a hearth is hidden by its near wall | grader, Firstbreaker, three times | effects are drawn over the whole figure | | tool: `"rim": y` on a cue | 3 |
| 56 | What a grader names on three figures is asked of all of them by the game, before the next film | me: 30 foes went out with four faults a machine can see | the drawn sheets know nothing of planted feet, second hands and lifted bodies | | check: `tests/blow_check.gd` | 1 |
| 57 | Look at a room as the fight shows it, before working on any part of it: the fight shows only about x 300 to 1180 of the painting's 1480 | me, lighthouse: two rounds and a C- on a sea nobody can see in a fight | I worked from the whole painting | rooms shown whole elsewhere | sentence: first a film frame, then the list | 1 |
| 58 | A sea seen from a man's height is drawn as an inker draws it, wave behind wave, each crest a line of its own; never as a surface followed ray by ray | grader, three rounds: "combed", "white block", "torn rows" | seen that low, one line of the picture covers metres of water | looked down on from high up | tool: `wave()` in `room_sea.gdshader` | 3 |
| 59 | Water that falls on a shore goes somewhere: it slides up, goes round what stands there, drains, and leaves it wet | grader, slip and beach: "never runs up the beach" | the wave ended where the painted sea ended | | tool: `wash()` and `runup` | 1 |
| 60 | Never multiply the running clock by something that differs from place to place (`now * (1 + w.fall)`): after half a minute it is combed to hair. Add an offset instead | me, the fallen breaker | the longer the room is open the worse it gets, so a film of its first seconds hides it | | sentence: film a room from second 20 on | 1 |
| 61 | What is hung in the game's hands is drawn by itself, with all else taken away, never cut out of the painting | grader, pot and cages, twice: "ragged black scrap", "starts in mid-air" | something always stood before it | | tool: `room_hang.py alone` | 3 |
| 62 | A shape that is set up before its first step is invisible until then | grader: a whole ring at his feet for one frame | a shader's own default is "all of it" | | sentence: start `reach` and `fade` at 0; look at every frame of the start | 1 |
| 63 | Ask what a pattern looks like before how it moves: cells on a cone are a giraffe, patches are a leopard, a stack of bars is a window blind | grader and me, vent, lamps in the water | noise has no meaning of its own | | sentence: take it from what happens there (lava runs down in channels; a lamp in stirred water is a broken trail) | 3 |
| 64 | What is held never whirls right round between two poses | grader, eleven foes; 52 such turns in the sets | the wrist was worked out for each pose alone, a whole circle off from the last | | tool: `short_way.py`, run by every `write()` | 11 |
| 65 | Fire that comes up at his back is drawn behind him, not cut off at a line | grader, Firstbreaker, four times | `rim` cut it straight, and a straight cut in fire is seen | a near wall that is really drawn | tool: `"behind": true` on a cue | 1 |
| 66 | The second hand gives way, not the blow | grader, the Warden: both blows ended behind his own legs; the Gravedigger the same | to keep both hands on the haft the carrying shoulder was turned by up to 117 degrees, after the poses, where no sheet shows it | less than 45 degrees | tool: `GIVE` in `motion_player.gd`: beyond it the second hand lets go | 2 |
| 67 | On four short legs the body hardly sinks in its stride | grader, the Midden Sow, the boar, the oxen: belly on the floor, knees dragging | I mended the poses twice; it was the step that sank them, by as much as the legs stood apart | two long legs | tool: `_hips_down` allows 13 % on four legs | 4 |
| 68 | What is drawn rearing has to be let down on its feet by hand | grader, the Dray Horse, worst of thirty: a foreleg folded over its back | the legs are held where they are drawn, and hers are drawn in the air | | `"free": true`, the hind legs turned back by as much as the loins, the forelegs swung under | 1 |
| 69 | Molten metal, wine, a hand of water: one body, drawn; not a splash in another colour | grader, the Crucible twice: "scrambled egg" | the water pictures are foam and drops | drops and spray | tool: `molten_fx.gd` (`pour`, `molten`, `flood`, `grasp`) | 2 |
| 70 | Look for the cause in what the player adds (steps, second hands, the floor, the run) before the keys are changed a second time | me: sow, warden, horse, each mended twice in the keys for nothing | the drawing tool shows the keys alone | | play it beside the sheet: if they differ, it is the player | 3 |
| 71 | No knee goes under the floor while it runs up | `blow_check`, a third of the thirty | the hips sank by the step, and nobody asked where the knee came | a knee that kneels | tool: after the feet are planted the hips rise, in the same frame, until every knee is clear; `"short"` gives more and shorter steps | 12 |
| 72 | What is drawn behind a figure stands outside the figure's own group | grader, the Matron's steam, the Firstbreaker's fire: "torn paper" | inside the group it was cut by the figure's own edge and blended twice | | tool: `_behind` puts it beside the body | 2 |
| 73 | A cue hung on a part that does not exist is silent | me: sparks of the Storm Catcher, Confessor and Iron Bull had never been seen by anyone | no one was told | | check CUE in `blow_check.gd`; `on: "root"` is allowed | 3 |
| 74 | A check plays it as the fight does, run-up and all | me: clips clean standing, knees in the floor in the room | the check stood the figure at the foe | | `blow_check.gd` runs up 300 px | 1 |
| 75 | A shape people know (a hand, a tongue, a cloth) is drawn as that shape, not out of tubes | grader, the Matron: "an anchor" | I joined round lines and hoped | rope, chain | tool: a shader of its own (`fx_water_hand`) | 2 |
| 76 | A shader is compiled before it is filmed | me: the hand of water failed to compile (`a ? b : c ? d : e` is not allowed in Godot), so nothing was there, and nothing said so in the film | the error stands in a log nobody reads | | check: `tests/shaders_check.gd`, in the gate (SHADER ERROR fails it) | 1 |
| 77 | What is held is a pose, not the waiting moved by a few degrees; and no two moves of a figure share one | grader, the first five stately: 0 of 5 | I keyed hands and left the trunk at 3 to 6 degrees | | check: `tools/anim/apart.py` (IDLE, ALIKE: outlines laid over each other, at the hit and the hold); `B()` and `grand()` in `revamp_stately.py` | 24 |
| 78 | The act that is named happens | grader, ten foes: a jug that never pours, a drum never struck, a flask that never reaches the mouth | I keyed the gesture towards it and stopped | | write down the one frame that proves it, key that first | 10 |
| 79 | Grade the first five of a kind, then write the rest (48 again) | me: all 24 stately were written before the first verdict came, and all 24 were written again | waiting felt like idling | | while the five are graded, work on another kind | 1 |
| 80 | Read a place off the drawing, not off the grid | grader, the Storm Catcher three times: cables off their hooks | the cable goes on above the picture's edge; I had its top 150 px too low | | tool: `tether` `"to": "root"` pins one end for good; `loose` in a clip lets it go | 1 |
| 81 | The tool that films must film every clip | grader: clips called `walk` and `shift_` were read as orders | | | `close_film.gd` asks for the star (`walk*300`) | 4 |
| 82 | In a long skirt nobody strides | grader, Abbess, Bath-Mistress: cut legs beside the hem | the run is for legs that are seen | | `"gait": {"glide": 1}` (ROBED) | 9 |
| 83 | What goes into the ground has the ground in front of it | grader, the Grave Worm: a belly laid over the floor | the whole figure is drawn over the room | | tool: `burrows=[bones]` in a set: nothing of them is drawn below the floor | 4 |
| 84 | What is rooted holds: what grips does not move by a pixel; the move runs up from the root, the tip last and fastest; what strikes is the part nearest the foe | grader, the rooted kind, 1 of 5 (the Grasping Deep does all three) | I moved the middle and let the ends follow | | `on()` for the harpy's claws; look at the root first | 5 |
| 85 | A long thing bends a little at every joint, never much at one; a wing opens from the shoulder and its outer parts turn only a few degrees further | grader, the octopus's arm like a stick, a hawk with six wings | the angles were written for the tip | | `wings()` in `revamp_flying.py` has the limit | 3 |
| 86 | The wings carry the body: down with them and up it goes | grader, the Putto: it was the other way about | | | | 1 |
| 87 | What a hand holds keeps its way in the world unless it is meant to turn | grader, arrows that whirl, a noose that spins round | the arm's turning was added to it | | give `way`, or set the hand back by what the arm turned (the Putto) | 3 |
| 88 | If a mend changes nothing at the same second of the film, it was never the keys | grader, three foes mended twice for nothing | the fault lay in the run-up: the steps sank the hips, a boot drawn on a heap was carried along at its height | | trace the feet frame by frame before the second mend; `short`, `runs=False` | 4 |
| 89 | A planted beast steps by the shift of the whole figure (`off`), never by the hips (`pel`) | trace, the Gin Ox: "Keep Walking" and not one step | `_step_feet` asks where the whole figure is | | key a walk with `off`, lift the hooves with `feet` | 1 |
| 90 | What waits is mixed in at both ends of every move, so its faults show in the move | grader, the Beetle three times: a hind foot 11 px under | half of an insect's taps pushed the foot down instead of up | | `tread()` in `foe_waits.py` measures on the drawing which way is up; `tools/anim/feet_up.py` says it for any one-piece leg | 7 |
| 91 | A thing drawn at a slant cannot be spun: no more than about 15 degrees | grader, the Ice-Wed Captain's wheel lay flat like a table | the turn is in the picture's plane, the wheel is not | | look for wheels and shields before keying; grip the rim, not the post | 2 |
| 92 | The mouth counts as the face | grader, five of twelve held a hand or flame over it | the check asked for the whole face | | `blow_check.gd` counts the mouth by itself | 5 |
| 93 | What is one thing turns as one: teeth with their ring, a hoop with its board, a bell-post that stands, hands on a bar | grader, seven in one round | each was a bone, so I keyed each | | before keying a bone ask what it is fastened to; `hold()` in `revamp_rooted.py` keeps two hands on a bar while the back turns | 7 |
| 94 | In a crew a part named whole was moved once more for every figure of it | trace, a rat 1100 px away | `_resolve_legs_and_crew` takes any two `x_head` for a crew and added the same name again each time | | mended in `motion_player.gd`; the Shrouds, the Broadside and the Confessor had it too | 4 |
| 95 | A clip must not bear the name of a setting (`belly`) or begin like an order of the film tool (`hit`) | trace, grader | the set's clips and settings lie in one drawer | | `crush_`, `drop`; the film tool now asks for the whole word | 2 |
| 96 | A figure in a long coat with boots of their own does not stride | grader, the Sexton, the Tithe Reeve: a boot ahead of its leg | the boot is cut where the coat hid it | | hips 3 px or none; the joint waits for 3D | 2 |
| 97 | What a figure lies on stays where it is | grader, the Salamander's plank flew with it | a layer on no bone was taken for a shadow, which follows | | `"stays": true` in the set; what is painted on a jar (the snails' earth) cannot stay: turn the jar no more than a degree | 3 |
| 98 | One effect, one kind too few: `send("fire", black=True)` was written and quietly did nothing | grader, an orange ball out of a black pyre | the option was never read | | `Elements.fireball` has a black kind; after adding an option, look for it in the code that should read it | 5 |
| 99 | A thrown thing's tail is no longer than the way it has come | grader, smoke over the thrower's face, five figures, each mended by moving the start | the tail was drawn full length from the first picture | | mended once, in `fireball`, for everyone. Named twice on two figures: go to the effect, not to the figure | 5 |
| 100 | Its own smoke and flame stand behind it (`behind=True`); before it only what is thin and short | grader, the Bull and the Saint hidden by their own fire | cues are drawn in front unless told | | looked for on all ungraded rulers the same hour and mended on eight | 10 |
| 101 | A key that leaves a bone out does not put it back | grader, Talos' foot hung 45 px up at the blow and sank for half a second | the thigh was named in the lift and not in the stamp: it drifted towards the last key | | name the same bones in the key that undoes them, with 0 | 1 |
| 102 | What goes under goes all the way: the whole height of the figure, not half | grader, the worm's mouth stood in the snow | the shift was guessed | | shift by more than `ground` less the top of the drawing, and keep the body as it is drawn on the way | 2 |
| 103 | No joint turns more in one picture than an eye can follow | `anim_check.gd`, JUMP: 20 rose to 32 in a day | "snap" over four pictures is a jump if the way is long | | `tools/anim/soft.py` gives such a key the sharpest curve that still holds; runs whenever a foe is written | 29 |
| 104 | What goes under is not a pole dropped on the floor | trace, after four rounds on the Fen Lurker's tail | `floor_props` turned every sunk part up until it lay on the floor: a tail by 133 degrees | | bones in `burrows` are left out of it; 35 figures had it. Lesson 88 again: two mends with no change means look for the engine | 35 |
| 105 | A drawing that stands in the way is worked round, in at least two ways, before it waits for 3D (Cole) | ten figures given up were cured in an hour | "waits for 3D" was said after key changes only | | `GRADING.md` 0a: mend the drawing, keep the spot out of sight, cover it; a thing drawn behind (`z`), a rope left lying (`"to": "floor"`), a creature gone into its jar | 10 |
| 106 | What is thrown or stretched knows who stands in its way | strict grading: chains, bolts and fire straight through the front rank, 18 rulers | each effect saw only its start and its target | | `_between`, `_over`, `_behind_row` in `motion_cues.gd`: thrown things go over, stretched things pass behind, lightning goes from one to the next | 18 |
| 107 | Smoke and breath are thin where they leave and wide where they end | strict grading: a ball before the face, 14 rulers | one puff as wide as the head, or nine on one point | | a plume of five small puffs along its way; `_gust` from 44 to 168 points | 14 |
| 108 | The shared hit counts too | strict grading: no ruler's effects at A-, half of it from the hit everyone uses | the grader had been told to leave it out | | grade what the player sees, whoever's code it is; then find whose it is to mend | 23 |
| 109 | Ask the picture's numbers where a fault comes from before mending the likely cause | me, the dashes on the beach wave: the line of foam the handoff named was not it; two halves of one cover met and left a gap, and the bare ground shone through | I mended what had been written down as the way in | | sentence: draw the inner quantities of the shader as colours first (five minutes) | 1 |
| 110 | A card, or anything of paper, is never half seen through: it turns its edge, flies, burns | the second chat's list; me: first I only took the shadow from under it and it was still grey glass | a half clear sheet takes the colour of what lies behind it | smoke, water, ghosts | tool: `UiCard.show_by` for the one frame it needs; the played card turns away | 2 |
| 111 | A sky moves by what its own noise does to its colour, not by moving the painting | me | pushing the painted sky along would drag its glow, moon and grain with it | skies whose clouds are bodies in the model (sky_ruins) | tool: `room_sky.py`; it prints how much of the painted light and dark its clouds explain: under a fifth, look twice | 1 |
| 112 | What is fitted to a painting has the slow glow taken out of both sides first | me, the lighthouse: blue holes in the sky | the fit gave the clouds the credit for the glow round the horizon | | tool: in `room_sky.py` | 1 |
| 113 | What turns at a slant is drawn anew by the model for each step of the way | me, the treadwheel | a wheel seen from the side is no disc | what faces us | tool: `room_wheel.py` | 1 |
| 114 | Nothing that swings is stopped at its limit: it only gets there more and more slowly, and the wind alone never leans it past six tenths of the way | grader, the throne's cloths and the roof's hook: "stop dead, all hanging askew" | the wind leant harder than the limit allowed, and the limit cut it off | | tool: `_swing` in `room_hang.gd`; check: `room_alive_test.gd` (slanted and still for a second) | 2 |
| 115 | Noise made of cells has straight sides, and a straight side that slides is seen | grader, both coast skies: "a join in the picture" | the painters' noise is good enough to stand still | | tool: `gn` in `room_sky.py`: what drifts is made of a better noise, what was painted is only taken away | 1 |
| 116 | To the water a post is one thing, as far off as its foot | grader, the rib, three rounds: "comes apart in crumbs" | every point of eaten wood had a distance of its own, and a wave went through it point by point | rocks, which slope | tool: `POSTS` in `room_sea.py`, and the water comes over it as a film | 3 |
| 117 | What is turned and laid over a painting covers the old picture whole; a difference from it leaves slivers | grader, the wheel's slats | two drawings of one edge are never the same to a hair | soft things: clouds | tool: `room_wheel.py` | 1 |
| 118 | After a change to a room's model, draw the room once and lay it over the painting, before anything is cut out of it | me and the grader, the roof: "smears like old paint", "a band between the towers", three rounds | a short cut round the hook (how far off it is at least) was wrong by a hand, and a beam that nobody had drawn ran through the room; I skipped round it twice before asking what it was | | sentence: a thing in the model that the painting has not is a mistake until shown otherwise | 3 |
| 119 | Colour under a clear alpha is not safe in a picture the game takes in | me, the treadwheel: smears in the film, clean in the file | Godot's import paints over the colour where alpha is below 20 | a sheet whose alpha means something else keeps it at 64 and up, and the shader takes that off again | 1 |
| 120 | A thing that is used up gets less; it never turns to glass | me and the grader: card, handful, rings of the wards | fading the whole thing's alpha is the easy end | fire burns down, water tears, a stroke gets thin; alpha only for the last quarter | 2 |
| 121 | Nothing of an effect is there before its first step | grader, ice on six effects flashed whole for one picture before it grew | a tween with a wait sets nothing until the wait is over | | a thing that waits is `visible = false`; film every picture round the start | 6 |
| 122 | A hit is shown once. The count that comes up later is not a second hit | maker, grader: every spell went off twice | `Elements.hit` was called by the throw and by the number | | `had` on the figure, 0.75 s | 1 |
| 123 | What shields or climbs somebody grows out from behind his edge, and never across a face | grader, ice, flames, smoke over faces, eight effects | drawn in front because that is the default | | `Elements.behind(u)`; `skin(u, way, n, pos)` gives his outline, its first place is the head: leave it out | 8 |
| 124 | Liquid begins no larger than what was thrown and ends on the floor | grader: a mass from nowhere, and water that faded where it hung | the sheet began with its own jet and gravity was a third of real | | simulate it with real weight until it has fallen out of the picture; start the sheet as the throw arrives | 6 |
| 125 | A torn skin of liquid hangs together; its drops are few and not round | grader: worms, beads, frogspawn | drawn grain by grain at the simulation's own size, with a line round each | | `film` in `water_sim.look`; the line only where there is a body of it | 6 |
| 126 | The same picture twice at one moment is a stamp | grader: four Conjunctions with the same lumps | one sheet, one start, one size | | other start frames, sizes, a second sheet; three on one side and two on the other | 4 |
| 127 | Light and the line in it go the same way | grader: a white line beside its own glow | each of the two was shaken by itself | | one path for both | 3 |
| 128 | Short branches need more points and less throw | grader: bent wire, triangles | the same coarse step for a hand's breadth as for the room | | `path(..., 0.12, 3.5)`; a shake is a twentieth of the length at most | 4 |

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
- 2026-12-31, chapel cages, grader, *missed*: they hung still, D. I had looked at small stills and thought them "timid". Look: subtract two frames far apart; black means nothing moves.
- 2026-12-31, ward for a friend, grader, *known* (his first grade said the same): a wall of fire became a ring of fire about his feet, C-. Three rounds of nearer and lower; the fourth kept off him altogether and passed. **When it reads as harm, move it off the body before changing its looks.**
- 2026-12-31, cistern, grader, D+: I tuned the lip of the fall for an hour and the fall itself was in pieces, one to a ledge, as painted. **Look at the whole thing before mending the part that was named.**
- 2026-12-31, violet fire, grader, twice: purple haze, then "torn membrane". The painter's own flames were in the history of the picture: black bodies with a violet edge. **Look up how it was painted before inventing how it burns.**
- 2026-12-31, camp fire, *mine*: three fires side by side kept their places. A new simulation in which tongues die and spring up along a bed (`gas_sim.py bed`) did in one step what tuning had not.
- 2026-12-31, played card, found: the dark rectangle was the card's shadow, whose shader wrote over the fade (`card_halo.gdshader`). A shader that sets COLOR must multiply by the COLOR it was given.
- 2026-12-31, a wizard's flame lit a cliff thirty metres off and the sky: rooms now know how far off each point is (`deep_on` in `room_fx.gdshader`).

- 2026-12-31, Abbey yard, grader, *missed*, the worst of the batch: the folk slid along with their legs together. My film of their walk was of the studio, not of the yard, and in the yard I had looked at the whole view. (The old yard had
  the same fault all along: nobody had ever seen a step there.) Rule 25. Look: a crop of the feet in the place itself, frames 6 apart.
- 2026-12-31, Clock Sentry, grader, *missed*: the target jumped clear of the blade in one frame and swung back onto it. I had looked at the blade and the blood. **Look at both figures in every frame of a blow.** Rule 27.
- 2026-12-31, Clock Sentry, *mine*, found while mending that: in films every blow recoiled twice, because "has just been struck" was asked of the clock on the wall. Now in the game's own time (rule 18, *known*).
- 2026-12-31, Wenna, Godric, grader, *missed*: a jump of 8 px as a small act begins. Rule 26. A measurement finds it, an eye on frames 10 apart does not.
- 2026-12-31, Sister Ide, grader, *missed*: the veil. In her room the table hides it; large on grey it shows. Rule 29.
- 2026-12-31, Brother Fenn, grader, *missed*: his hand turned out of its cuff. A hand on a sleeve may turn a few degrees only.
- 2026-12-31, Hexweaver, *mine*, seen before grading: she held the doll to her ear and her arm hid her face. A near arm goes out in front, never up across the face.
- 2026-12-31, all foes, *mine*: 38 clips with a joint that turned up to 150 degrees in a sixtieth of a second. Mending clip by clip would have taken a day; the limit in the engine took ten minutes and holds for clips not yet made. **Look for the engine's answer first** (section 1, 6).
- 2026-12-31, six heroes, grader, *missed*, my own film hid it: in two fight films most cards fizzled (wrong rank), and I sent them to be graded. **Read `use` in cards.json and look at the film for the word "must be" before sending it.**
- 2026-12-31, Alchemist, grader, *missed*: rule 30. I had seen the flask in his hand on my sheets and told myself the sheet does not hide things.
- 2026-12-31, Oracle, grader, *missed*: the glass trailed behind the fist that was meant to thrust it. What hangs from a hand is told where to be at the moment of the blow, and let go again after.
- 2026-12-31, Alchemist, *mine*: one pose used in five clips was wound round by the first of them, so another clip came home the long way round. `short()` now copies (it also mended the Barnacle Knight).
- 2026-12-31, Barrow Draugr, Tide Crab, grader, *missed*: statues. The dead do not breathe, but their weight goes from foot to foot (`motion_life.gd`); a crab darts to the side and stops.
- 2026-12-31, engine, *mine*, found by the tests: two new words in a set ("spin", "level") were already in use for something else, one of them as the name of a clip. **Search every script and set for a word before giving it a meaning.**
- 2026-12-31, Vessel, *mine*, found by the tests: his new blows would have spilt what he carries. The far hand of the Vessel stays within 11 degrees of level (`_held_level`, `level_hand`).
- 2026-12-31, Oracle's sand, Cole, *seen*: "why is the Oracle throwing coins?" The grader had written "they read as beads" and I handed it over at B+. Cause: when the grains were lost before the bright window I made them bigger, rounder, gold and outlined, which is what a coin is. Now 380 to 520 fine streaks of dun over a soft rope of dust, dark under pale. **What cannot be seen is given more of itself or something behind it, not a new size.** A grader's word for what a thing looks like (beads, beak, board) is a fault, whatever the grade.
- 2026-12-31, folk, *mine*: long steps put the thigh out through a drawn tunic. A skirted figure takes short steps with a low knee (`gait`).
- 2026-12-31, five rulers' own blows, grader, *missed*, B- to C, failed: hands and props over faces, heads off necks, blows that reach nobody, smoke as a black ball. I had looked at sheets of eight poses a clip and judged the poses, not the way between them
  and not what the heroes see. Look: a film of every move, and `cover.py` before it. Rules 41 to 43.
- 2026-12-31, 84 figures, *mine*, `cover.py`'s first run: 32 clips over their own face, 30 joints open, 9 blows that sent nothing. All five rulers' faults were on a dozen others. After the mends 14, 27 and 5 are left, each looked at: the face shows, or the gap is a few pixels of a shield's edge.
- 2026-12-31, Anvil Titan, *mine*, seen in the film before grading: rules 44 and 45. The box of smoke is on every small fire of the game that stands before something pale.
- 2026-12-31, Cinder Hound, grader, *missed*: all four paws in the air when struck. Found behind it: no beast had ever crouched (rule 46). I had passed fifteen beasts on sheets that showed them crouching by their leg angles alone.
- 2026-12-31, Charred Destrier, *mine*: rule 47, found by asking the engine which part pushed it up, after two guesses were wrong. **Ask the engine, one line a frame, before guessing.**
- 2026-12-31, Hexweaver's Blood Offering, grader, *missed*: nothing struck when the pin seemed to land. She was listening to the doll, with the pin held low by her leg, and it read as a stab. A card that costs her blood has a clip of its own now (`pay`, slot of the same name). **An idle hand with a point in it is read as stabbing.**
- 2026-12-31, Vessel's two palms, grader, *missed*: one hand went forward and the other back. His near sleeve will not let that arm reach across him; it stays at his breast now.
- 2026-12-31, the commit that brought the rulers' blows says 291 clips: *mine*, wrong. It is 45 rulers, 283 moves, 283 clips. **A number in a message is counted by a command, not added up.**
- 2026-12-31, fourteen swift foes, grader, *missed*, C+ to A-, one passed. Rules 48 to 50. Second round three passed, third round with the graders.
- 2026-12-31, Gate Mastiff, grader, *missed*: its block of wood hung in the air when it leaned. The chain and the block are one drawing on the dog's neck: a tether can now be made fast to the "floor".
- 2026-12-31, Sleeper, grader, *known*, third time: her head leaves the neck. I had taken the turn out of her blows but not out of her waiting. A set can now lock a part (`locked`). **A fault in a pose is looked for in every layer that moves the part: waiting, small acts, being struck, blows.**
- 2026-12-31, water on every hero, *mine*, seen while looking at the King's film at full size: a splash cut off in a straight line. It had been in every film of the day, and two graders and I had passed it at reduced size. **Look at one frame of each effect at full size.**
- 2026-12-31, third rooms chat, lighthouse, *mine*, found in the first film of the new sea: nothing of it is in the picture a fight shows. Rule 57. The C- of the round before was for water that could not be seen.
- 2026-12-31, sea, grader, *known* three rounds running: the method was changed (rule 58), as the log had asked for since the drawn water. First grade of the new one C+ to B- (foam like snow with a tree line, a snowbank that sinks straight down, a dead-straight seam in the cove, no wash), second round below.
- 2026-12-31, wards of water and venom, grader, *missed*: a ring at his feet for one frame, and "a hose". I had looked at frames 10 apart. Now a clear sheet with a thick lip and a dripping hem, and a dark sagging rope.
- 2026-12-31, pot, cages, grader, *known* (rule 39): mended by hand twice. Now drawn alone by the model; the wall behind the cages drawn again in one go (patch by patch it kept every edge).
- 2026-12-31, black fire, grader: "a purple fire with dark holes". The violet was where the fire is thin, and a fire forty points high is thin everywhere. Now an edge is so many points of the SCREEN wide, whatever the fire does.
- 2026-12-31, rain before the shed, grader, *missed*: I faded each stroke where something dry lies behind it, so strokes changed along their length. What a drop does is decided for the whole drop.
- 2026-12-31, the aurora on the spire, *mine*, before work began: in the lore it is "the stopped aurora" of the Stilled Spire. It stands still on purpose. **Read what a place is before making it move.**
- 2026-12-31, cove, grader, *missed* twice: "a grey flap over the rock's foot". I looked where he said and did not see it; he gave it in pixels, frame by frame, the third time, and there it was: a pale wave laid at half strength over a dark mirror. **When a fault cannot be found, ask for its place in pixels before calling it nothing.**
- 2026-12-31, near cage and censer, *mine*, seen before grading: they vanished from the game, because a shader took the logarithm of something under nought. The room test now asks for them.
- 2026-12-31, beach, grader, three times: "water over the wreck's planks". It was the sea the painter himself had put in a gap there, but mine came and went in it, so it read as a leak. **What is always there is scenery, what comes and goes is an event.**
- 2026-12-31, fourth rooms chat, the played card, *mine*, seen in the first film of the mend: with no shadow under it the fading card was as grey as before. A paper half seen through over a grey wall is grey. Changed the method, not the number: it turns its edge to us. First as a squeeze (C+: "a flat sideways squeeze"), then as a stiff sheet seen in perspective, darker as it turns (`turn` in `card_fx.gdshader`): A-.
- 2026-12-31, the throne's cloths, *mine*, seen before grading: they swung two degrees and nobody could have told. Look: two frames four seconds apart, laid over each other.
- 2026-12-31, the hook on the roof, *mine*: its box took the crossbeam and the pulley with it, because the hoist is one body in the model. What is to come off the wall is made a thing of its own in the .cpp first.
- 2027-01-01, effects, grader, 21 pieces, three rounds: none at A- yet, five at B+. D, C and B- became B- to B+. What moved them most was not tuning but making the thing again (void, liquids, drowning, blight). Grades and what is open: `docs/EFFECTS_HANDOFF.md`.
- 2027-01-01, effects, *mine*: I began to mend the heroes' cards and the wards before a grader had seen the old ones. Cole had asked for the grades first. The first film decides the order of work, not what one happens to see.

## 4. Scoreboard

| Batch | First grade | Rounds | Now | Known faults when handed over |
|---|---|---|---|---|
| Spells: six courses, fifteen Conjunctions (2027-01-01) | D to B | 3, then mended and not graded after | B- to B+ | 3 shared, in EFFECTS_HANDOFF |
| Six test fighters, motion | C+ to B | 3 | A- (elements round: steps B+) | not counted |
| Elements and Conjunctions | C to A- (held toxin C) | 4 | B+ to A- | 3 |
| Clock Sentry and Cole's five notes | B- (swing, casts), B+ (idles), A- (feet, sword) | 2 | swing B+, sword A-, idles B+, feet B+, casts B | 1 |
| Loose things by bending the drawing, seven figures | B- | 1 | struck by Cole: switched off | 3 |
| Rooms: water, weather, fires, camp fire | C+ to B | 2 (still water tuned again after, not graded) | stream and fall B+, rain and snow B, fires B, camp fire B, still water C+ before the last tuning | 1 (the sea) |
| Clock Sentry's Tock | swing B+ | 1 | blade bites, B+ | 0 |
| Gift to a friend | C+ | 1 | no head in the way; lands like an attack, open | 0 |
| Clock Sentry's Tock, second time | B+ | 3 | **A-** | 1 (some blood drifts along the blade) |
| The Abbey's people, in rooms and close | C+ to A- | 4 | nine A-, the others B+ | 5 |
| The Abbey's people in the yard, walking and turning | D | 5 | walking B+, turning B+, pilgrim's turn B | 2 |
| Six heroes, waiting | C+ to B+ | 2 | B to B+ | 5 |
| Six heroes, blows | C to A- | 2 | Billman A-, Hexweaver B+, Oracle, Pursuivant, Alchemist B, Vessel B- | 9 |
| Light, sand, crossbow bolt | bar of light "worst on screen" | 2 | B+ each | 3 |
| Foes waiting (five looked at of 284) | D+ to B+ | 2 | B- to B | 3 |
| Foes ready to strike | not to be told, B- | 3 | Abbess, Draugr A-, crab B, wolf B-, harpy C+ | 2 |
| Rooms, third chat: the sea, rebuilt | C+ to B- | 4 (beach 6) | slip: open sea B+, breaker B+; cove B+; beach B+, just; lighthouse: no sea is seen in a fight | 1 |
| Rooms, third chat: late fixes | pot, black fire, vent cone B-, cages, wards of water and venom C+ | 2 to 4 | all B+, chandelier, masks, fish, vent flame too | 0 |
| Rooms, third chat: still water, lamps in it, roof rain, cistern fall | B, C+, B, B- | 2 to 4 | all B+ | 2 (one pale shard on the roof; the lamps now and then a neat stack) |
| Sea, four coast rooms | C+, C, C, C- | 3 | coast_boss B-, cliffs B-, cove C+, lighthouse C- | 1 |
| Hanging things, 97 in 20 rooms | C+ overall | 3 | B+ (chains, lanterns, bells, washing, chandelier); masks B; cages B- and pot D before their last mending, not graded after | 0 |
| Fires in rooms | B- to C | 3 | hearths and furnace B+; vent flame B-, violet B- before the last change, not graded after; glowing cone C+ | 0 |
| Camp fire | B | 3 | B+ | 0 |
| Still water, rain | B- | 3 | grotto B+, Mere and roof B-; foundry shaft B+, coast B, foundry roof B- | 1 |
| Fall in the cistern | D+ | 2 | B | 1 |
| Gift to a friend | C- to B (six courses) | 3 | fire, frost, lightning B+; void B; water, venom B- before the last change, not graded after | 0 |
| Room animation 4, by the old bar: clouds in 19 skies | C+ to B- | 4 | B+ | 0 |
| The same, by the new bar (A-), 23 pieces | | 1 | 6 at A- (five skies, a lantern), 7 at B+, 10 lower | 17 below |

**Everyone, asked by `anim_check.gd` on 2026-12-31** (299 figures): not yet looked at as a whole 292, mostly still while waiting 113, a jaw that does not move 46, a joint that
snaps in some clip 42, a long weapon in one hand 10, a weapon against its own arm 6. These should fall with every batch.
**After the batches of the same day:** not looked at as a whole 286, still 102, jaw 3, snapping joint 20, one hand 10, against its own arm 6, a clip that names a layer the drawing lacks (new question NAME) 0. STILL fell little: what is left there is mostly small hanging things and beasts drawn as one piece.
