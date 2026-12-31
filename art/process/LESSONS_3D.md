# What the 3D art pass has taught us, and how it keeps teaching us
Cole, 2026-12-30: "make a list of lessons learned from my feedback and the graders feedback and extrapolate them into best practices ... continuously add to it and create a self improving loop of knowledge so you are constantly actually learning from feedback and not blindly applying it."
Read this before a new character, together with `ART_STANDARD_3D.md` (what is graded) and `SOLID_FIGURES.md` (how to build). This file says **why**.

## The loop (every calling, every group of foes)
1. **Before building: the brief.** Read section 1 and the open rows of section 2. Write at the top of the figure's file, in 5 lines at most: which lessons matter for this character and why; what is new here that no lesson covers (a first woman, a robe to the floor, an animal); which **one** thing will most likely be named first. A lesson that does not fit this figure is left out, and the brief says so.
2. **While building: the kit first.** If a lesson is built into the kit, use that function. If you work round it, say why.
3. **Before handing over: grade yourself.** Run `zones.py` (every joint in every motion), `preflight.py`, `noarm.py` and `ends.py` (straps that end in plain sight), look at every picture large, then write your own letter and the three faults you expect to be named.
4. **After grading (grader, then Cole): compare.** For every fault named, one line in section 3:
   - **seen**: you had named it yourself. Fix it. (Then ask why it was handed over.)
   - **missed**: you had not. What look, at what size, in what pose would have shown it? That look goes into step 3.
   - **known**: it is in section 2 already. The rule failed as a rule: it goes into the kit or becomes a check (see 5).
   - **new**: find the cause before the cure, then the wider rule, then where the rule does *not* hold. A row in section 2.
5. **A written rule is the weakest form.** First time: a sentence. Second time: a kit function or a default. Third time: a machine check. A rule nobody has needed for three callings moves to the bottom; a rule that made something worse is changed or struck, with a word on why.
6. **At the end of a calling:** fill in the scoreboard. First-pass grades should rise and "known" faults should fall. If they do not, the fault is in this loop, not in the maker: change it.

**Weighing feedback.** Cole's note is about what he sees; the cause is ours to find, and his words go beside the rule. The grader is an eye, not a judge of taste: where his cure would harm the design, take the fault and find another cure. When the two disagree, Cole's word stands. A note on one figure is tested on all before it is applied to all: does it hold for a robe, a bare arm, a beast?

## Three rounds, not eight (from 2026-12-31)
Cole, 2026-12-31: "This is a lot of revision passes. We seriously need to find a way to cut down on this moving forward for the rest of them."
**What the two callings cost.** The Duelists' six passes took 75 to 105 minutes each for four men, whether the list held 25 faults or 9: the number of passes is the cost, not the number of faults. After the first grade (25 faults) five more rounds named 63: 16, 11, 15, 12, 9.
**Why they came one round at a time:**
- 26 of the 63 show only when he moves. Motions were first graded in round 2, on sheets where a man is 330 pixels tall.
- The grader spent one to four minutes on four men in sixteen poses. He named the worst, not all; much of what he named in rounds 4 to 6 had been there since the first ("a fault I missed in every earlier round", "I called this better in round two and then dropped it").
- The same joints broke again and again (knee in the boot, far arm, shoulder, cuff, strap ends), because each man's were built anew.
- Mends broke other things (black teeth on the blades, square tips, the open sleeve).

**So, for every figure from the Elementalist on:**
1. **Rough first.** Body, limbs, big garments and weapon, no detail, through `zones.py` (every joint, large, in every motion; under a minute) and as a black shape beside his calling. No detail goes on until every joint holds. A joint costs minutes to change then and a pass later.
2. **Approved parts by default.** Arms, hands, neck, knees in boots, belts, hangers and sashes come from the closed men in the kit. New work goes into what makes him himself. A part built anew says why in the brief.
3. **The maker answers all twelve zone sheets** in writing, "clean" or the fault, before he hands over.
4. **The first grade is the whole list.** One man at a time, all twelve sheets, rest large, four rooms; every zone gets a verdict. Not "the worst points". What he names later though it was on his first sheets goes on the scoreboard as his miss.
5. **Round 2 mends the whole list.** Zone sheets before and after side by side: look at what changed and at what lies next to it.
6. **Round 3 closes.** Only what can be seen at fight size opens a mend again. What shows only in a close crop is mended with the rest and closed from one picture, without a round.
7. **After three it goes to Cole with a picture**, not into a fourth round (it was eight). A closed man never waits for the others.
This is a plan, not a proof: both callings so far began at B+. The Elementalist is the test. If they take more than three, change this list first.

## 1. What lies behind most of it
Ten principles. Nearly every fault of 2026-12-30 comes from breaking one of them.

1. **Ask what the real thing would do, then build that.** The thumb closes the C behind the fingers because a hand can only grip so. The shield faces the enemies because it is a shield. The sling goes over a shoulder because the roll has weight. *A thing arranged for the viewer is noticed at once; a thing arranged for its own use can then be turned a little to be seen.*
2. **One mass first, details after.** Sausage arms, drum bandages, feather fur, boxy shirts: each was made of right parts with no whole. Get the outline right as one curve, squint, then divide it.
3. **Things rest on each other; they do not share space.** An arm sunk in a chest, a band cut into a greave, a belt like a hoop: too deep or too far. Find the real surface (`wrap`, `lie`, `armcheck.py`); never guess a distance.
4. **Everything starts and ends somewhere.** Straps, ropes, seams, folds, thorns, the top of a sleeve. An end in mid-air is the commonest small fault of all.
5. **Build what is hidden.** What an arm covers at rest is seen in every second motion. Finish the back plate, the armhole, the far shoulder, the inside of a cuff.
6. **A part belongs to the bone it is worn on, not to the one it touches.** A cuff is worn on the forearm. A shoulder strap on the trunk.
7. **Chance is not even.** Teeth of ice, dags of mail, drops of blood, planks, stitches: equal size and spacing reads as a pattern (comb, bunting, polka dots). Vary size, spacing and angle together, in groups.
8. **The eye finds eyes, letters and toys.** A round dent with a pale ring is an eye, a grey block a ghost, a pale chip a tooth. Look at every small high-contrast shape and ask what else it could be.
9. **Judge at the size and in the state players see it**, and again very large. Fine pattern dies at fight size; torn edges show only when large and moving. At rest on grey shows neither.
10. **Find the cause before naming the owner.** The swinging cuff was put down to the animation in three rounds. It was ours, and one word to mend. Before writing "not our side", make the fault go away once by hand.

## 2. The rules, where they came from, how strong they are now
Strength: *sentence* (written only), *kit* (built in), *check* (a machine looks for it).

| # | Rule | Said by, about | Cause | Does not hold when | Strength | Named |
|---|---|---|---|---|---|---|
| 1 | From the back a hand shows four fingers and no thumb | Cole, all | thumb laid where it could be seen | palm toward us: thumb across the fingers | kit: `fist`, `grip(thumb='behind')` | 2 |
| 2 | The near arm lies on the body | Cole, Thornguard, then all | joint depths were guessed from the old flat drawing | the shoulder itself; an arm reaching away | check: `armcheck.py` | 1 |
| 3 | Shields and weapons face the enemies | Cole, Last Bastion | turned to us to show its face | a shield slung on a back | kit: `DYAW` for the doors; sentence for the rest | 1 |
| 4 | No light in the drawing; the room lights | Cole, all | old habit | a lamp or flame the figure carries lights itself and others | kit: the whole export | 1 |
| 5 | A bare arm is one limb: long masses, soft joins, elbow showing | grader, Thornguard (5 rounds), Executioner | built from separate balls of muscle; a wire pinched it | | kit: `bare_arm` in thornguard.py, to move to `people.py` | 6 |
| 6 | Bandages slant, cross and hug, down to their lower edge | Cole and grader, Last Bastion (4 rounds) | a band was a flat hoop resting on its highest point | splints, metal bands | kit: `spiral(tilt, cross)` | 5 |
| 7 | Belts lie on the cloth, dip, go round | grader, 5 figures | a circle at a set distance | plate skirts hold a belt off | kit: `people.belt`, `wrap` | 5 |
| 8 | Fur is heavy, tapering, overlapping locks with tone between them | grader, Ironwarden (4 rounds) | each tuft had its own outline | stiff hide, bristle | kit: `rough.fur` | 4 |
| 9 | Ice is thin and clear, thick only to windward, crystals in uneven groups | grader, Ironwarden (3 rounds) | drawn as an object stuck on | a frozen foe *is* ice | kit: `rough.rime` | 3 |
| 10 | Dents have edges | grader, 3 figures | a round hollow with a lit rim | | sentence | 3 |
| 11 | Blood soaks or runs with a ragged edge | grader, 4 figures | one round or square stain | fresh drops on a floor | sentence; use 4 or 5 stains of different size and run | 4 |
| 12 | Blades and shafts run straight | grader, Duelists | the pen's wobble was applied to everything | bent, broken, organic weapons | kit: `steady` by name | 1 |
| 13 | A hilt has few bars, all joined | grader, Duelists | true to the museum piece, not to its size here | a trophy seen large | kit: `rapier` | 1 |
| 14 | Cuffs on the forearm's bone | grader, all eight | worn on one bone, hung on another | | kit: `cuff`, `glove_cuff` | 3 |
| 15 | Nothing torn or stubby when a limb moves | grader, 5 figures | the export left out what lay behind, along a ragged line; hidden ends unfinished | | kit: smooth cull; check: `preflight.py`, `noarm.py` | 5 |
| 16 | No square grey patches on cloth | grader, Last Bastion | the noise for dirt lay on the axes | | kit: `pen.c` | 2 |
| 17 | Marks on a turned surface: fewer, wider apart | grader, all four doors | foreshortening pushed them into a comb | | sentence | 1 |
| 18 | Nothing hides what he is known by | grader, Last Bastion's visor | another part was turned and nobody looked again | | sentence: after turning anything, look at the whole again | 1 |
| 19 | Every path has its own stance, made from who he is, as well as his own dress | grader, all; Cole ruled 2026-12-30: "own stances is a nice differentiation and gives another avenue to character and personality between paths" | copied pose | twins, clones | brief: write each path's stance in one line before building (Bladedancer: upright, showy, knows he is watched; Bloodletter: hunched over his work). Check: black silhouettes without hats and weapons are still different men | 3 |
| 20 | Cloth neighbours differ in tone | grader, Last Bastion | same linen on arm and coat | | sentence | 1 |
| 21 | What hangs goes round something you can see, and its far side is hidden by it; a strap on a plate is riveted | Cole, Bloodletter's case; then the grader, Bulwark, Ironwarden, Last Bastion, Bladedancer, Duelist | hooks were drawn as an idea of a hook; nobody followed them to the end | hooks, loops, hangers, cords, straps on plates | kit: `parts.over` finds the belt and goes round it; `strap` rivets its ends. Check: `ends.py` lists every strap whose end is in sight | 6 |

| 22 | A limb is right from every side: bones inside the flesh, forearm about three quarters of the upper arm, elbow to be seen or clearly felt, arm growing out of the shoulder | Cole, Bloodletter; then Duelist and Bladedancer by the check | lengths came from the old flat drawing's pivots; nobody had turned a man round | an arm hidden behind a two-handed grip | check: `limbs.py` (in `make.sh`) | 1 |
| 23 | A left arm has a left hand. We see each man's right side: the near arm is his right, the far his left. Ask of every hand: which side is the thumb on, and could that arm turn so? | Cole, Bloodletter and Executioner | `grip` was told where the back of the hand should face and made whichever hand fitted | | kit (being built in): the hand takes its side from the arm's bone and refuses a wrist on the wrong side | 1 |
## 3. Log
One line a fault from now on: date, figure, who, *seen / missed / known / new*, what was done. (Before 2026-12-30 evening: `grades/solid_*`.)
- 2026-12-30, Last Bastion, Cole, *missed* (the grader had just given A+): the hounskull a little too tall, too much forehead. Skull above the brow lowered; shown two steps he chose the lower one (three tenths off): when he says "a little", show one step further as well. Look that would have shown it: the helm beside a photograph of a real one, for proportion, not only for construction. An A+ from the grader says nothing about proportion he was not asked about: ask him.
- 2026-12-30, Bulwark calling, grader, *missed*: asked for proportion, he measured feet, mace and the Ironwarden's cone against real pieces and called them about a quarter too large. Drawn both ways and shown to Cole. First answer "touch nothing else", a few minutes later "actually i lied i liked your closer to real sizes example": the smaller sizes are in (feet and shaft .84, mace head .78 across, cone .80). Lesson: on size, start nearer the real thing than the old drawings did, stocky all the same; show Cole a doubt about proportion as a picture of both, and leave it with him a while before building on the answer.
- 2026-12-30, Bladedancer, `preflight.py`, *new*: the second scabbard hung free of the belt in four motions. Three looks at the small sheet had missed it. The check pays.
- 2026-12-30, pale shirts, *seen*: patches like camouflage in even light. Cause: grain finer than a fight shows pushed an even tone to and fro over the edge between two of the pen's five. Cure in `rig_out.py` for all: the tone map is smoothed below that size.
- 2026-12-30, Bloodletter, Cole, *missed* (three grades and every look of mine): the case at the belt hung by two open hooks on nothing, both hook ends in view. We had looked at whether the loops were there, not at what they hold. Look that would have shown it: follow each strap with a finger to its end and say aloud what it goes round. Belt put on over the apron, loops over its front and down behind.
- 2026-12-30, all pale cloth, *mine*: the speckle came back after the first cure, because the cure was put in before the cause was measured. Each map smoothed in turn in a small copy of the pen showed it in two minutes: only the tone map made it, half of it grain and half of it saving with loss (twice: our file and the engine's import), and that map lies in blue, which such pictures keep worst. Now grain below a tone's edge is taken out and the map kept without loss end to end. Lesson: when a cure half works, stop curing and measure which part does it. Price: about 0.2 MB a figure.
- 2026-12-30, whole Bulwark calling, grader, *known* (found an hour after Cole's note on the Bloodletter): the same open hooks on the Bulwark's and the Ironwarden's pouch, the token's cord ending in mid-belt on three. All had been A+. One man's fault is looked for on every man already done, the same hour, before the grader does it. The new check then found what no one had: straps on greaves and vambraces that stop on bare steel. A fault that can be put as a question to the model (where does this end, and is it covered?) is better asked by machine.
- 2026-12-30, Bloodletter's buckle, Cole: I thought it looked stuck on; he reads it as sitting a little off his midline, and keeps it. A thing a little askew is not a fault if a person could wear it so.
- 2026-12-30, whole Bulwark calling, grader looking "as if for the first time", *new* kind: things that are only held while an arm covers them (a pole tied to rope that went nowhere, straps ending on the back plate, a cord that stops past the far shoulder, a scrap of hem alone in a lean). An A+ came apart under a fresh look because each earlier look checked the last list. Every last round now ends with one look that ignores the list, and one with the arm taken away (`noarm.py`) and the figure leaning.
- 2026-12-30, all in armour, grader, *seen* in the fight picture: shading lines on dark plates stood as black bars. The pen (pen.c) draws them on metal at a third of their strength, the game's shader drew them in full: two makers of one picture had drifted apart. Shader matched to the pen; far legs carry less of the door's shade (`free`). Lesson: judge shading lines in a fight picture, and when a figure looks different in the game than on the large picture, compare the two rules before touching the figure.
- 2026-12-30, all, room colour, *mine* and Cole: two of his rules pulled against each other (the room lights them; stuffs read as themselves). Shown side by side in the same rooms he took the milder one at once. Lesson: where two of his rules meet, draw both ends and ask; do not settle it alone. It was only found because the fight was looked at in an orange room, which had been skipped since the first rounds: the four rooms are part of every last look.
- 2026-12-31, Bladedancer, grader, *known* (rule 21, for the seventh time, and it had been A+ in that point twice): the scabbard's hanger ends as a claw on the face of the brass band. `ends.py` had found it; maker and I explained it away in words ("ends at the ring") without looking. A check whose finding may be answered with a sentence is no check: every end it lists is now answered with a picture and what hides it.
- 2026-12-31, Bloodletter, grader, *missed*: black strokes on the white smock in fights. Two causes: folds too narrow and deep, and the game laid ink on white linen as heavily as on dark wool. A pen on white cloth is spare. Shader: half the ink where the cloth itself is pale. Second time (metal was the first) that the ink had to follow the stuff: when a new stuff comes (fur, wet skin, ghost), ask first how a pen would treat it.
- 2026-12-31, Executioner, grader, *new*, made by the mend itself: the far sleeve got its folds and an open end with them, a ring with a black hole. Look at a mended place in every motion before going on to the next one, and ask what the mend has uncovered.
- 2026-12-31, Bloodletter, *mine*: even stripes along the hem of his apron in the front row only. All pictures so far had been judged in whatever row he happened to stand. The light differs by row: see every figure once in front, middle and back.
- 2026-12-31, Bloodletter, Cole, *missed* (seven grades, and everyone's own looks): "Why is the surgeon's arm bent at this angle? Is it just weird looking in 2D? Does it make sense in 3D?" Every one of us had looked at the arm for torn edges, none had asked whether it is an arm. We build solids and had never once turned one round. Measured: forearm 19 cm to an upper arm of 29 (18 to 32 on the Duelist, 18 to 31 on the Bladedancer; the Bulwarks 26 to 37). From the front the sleeve bows out beside the ball of the shoulder, and the roll of the sleeve sits on the elbow, so the bend has no visible cause. The look that would have shown it: the figure from the front, with the bones drawn in, at the rough stage.
- 2026-12-31, Bloodletter and Executioner, Cole, *missed* by the maker, the grader (who had just called every hand sheet clean) and me: "He has 2 right hands." Measured on all eight: the surgeon's saw hand is a right hand on the left arm, both of the Executioner's are swapped, the other six men are right. We had asked of hands whether they close, whether the thumb is hidden, whether they are torn; not whose they are. Two of our own rules hid it: "thumb behind" took away the one thing that shows it, and the grip was turned until it looked well from our side (principle 1). The grader's brief now asks it of every hand.

## 4. Scoreboard
| Calling | First grades | Rounds to A | Now | Faults already known when built |
|---|---|---|---|---|
| Bulwark | B+, B, B+, B+ | 4 to 6, then 4 short ones after a fresh look | A+, A+, A+, A+ (closed) | many, see below |
| Duelist | B+, B, B+, B+ | 5 for the base, 6 or more for the paths | A+, A, A-, A- (sixth pass running) | many, see below |

**What the first two callings say about the loop itself.** `HERO_DESIGN_LESSONS.md` (written 2026-12-16 to 22) already had rules 5, 6, 7, 8, 9, 10, 11 and 19, nearly word for word, and each was broken again and named again, some of them five times. The rules were right and did nothing: 24,000 characters read once, marked "partly old", in no order, with no moment at which anyone had to answer to them. That is why this file is short, why the brief comes before building and the self-grade before handing over, and why a rule named twice has to leave the page and go into the kit.
