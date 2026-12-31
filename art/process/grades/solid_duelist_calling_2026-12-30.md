# Duelist calling as solids, 2026-12-30
**First round (independent reviewer):** Duelist B+, Bloodletter B+, Executioner B+, Bladedancer B. Same hand as the Bulwark calling, plainer stuffs: boots, breeches and shirt wear blotches where they should wear seams, creases and edges.
Faults of all: wavy blades (mended: `show.steady`), hilts a knot of wire, cheek ticks like stitches, a square block of hair over the ear, one pair of boots for four men.
Cole on hands: the thumb closes the C behind the fingers and is not seen (mended in both kits).
Second pass under way.
**Second round:** Duelist A-, Bladedancer A-, Bloodletter A-, Executioner B+. Left: breeches out of the back of the far boots, boxy shirt, the far shoulder as a ball in the lunge, Executioner's near arm and a scrap in his motions. Third pass under way.

**Third round:** Duelist A, the others A-. **Fourth:** all A- under a harder look (hangers on nothing, belts cut square, sash tails through each other). Cole: hooks on the Bloodletter's case hang on nothing; the buckle he likes as it is; every path its own stance.
**Fifth round (own stances):** Duelist **A+, closed**; Bladedancer A (shoulder strap parts when he leans back); Bloodletter A- (front knee, open saw hand, bib corner); Executioner A- (near arm a ball in a glove). Sixth pass under way.
For the animation side: M2, the stab, needs its own arm angles for the Bloodletter (saw hand on his forehead) and the Bladedancer (second blade behind his thigh): tools/anim/hero_motions.py.
**Sixth round (2026-12-31):** Bladedancer A (a scabbard hanger ends on the face of its band), Bloodletter A (black strokes on the smock, dark band on the bib in leans), Executioner A- (far sleeve ends in a ring with a black hole, near elbow in M15). All points of the fifth round gone. Seventh pass under way.
**Seventh round (2026-12-31):** Bladedancer **A+**, Bloodletter A, Executioner A-. Then Cole: the surgeon's near arm is not right (sleeve beside the shoulder, short forearm), his left hand is a right one, and so it is with the Executioner (both hands swapped). The two are open again; an eighth pass, rough first, shown to Cole before any detail.
**Eighth round (2026-12-31, 03:30), after Cole's notes on arms and hands:** Duelist **A+**, Bladedancer **A+** (both closed), Bloodletter A (sash ends in the middle of the bib), Executioner A (top of the near arm flares to a point). All eight hands confirmed as the hands of their arms, by sum, by the grader and by eye. One short mend on these two closes the calling.
Before a model is turned for cards or camp poses: the Bladedancer's front (open shirt, strap end, a loose piece of collar) and the front end of the Executioner's shoulder rope are not finished; no fight shows them.
**Ninth look (2026-12-31, 04:20):** Bloodletter **A+** and Executioner **A+** at rest and in fights, so all four. But every motion sheet up to here was mirrored (see LESSONS_3D.md, log): the grades hold for rest and fights, not for motions. New sheets in the true poses show joints that part or wear a black arc (Bladedancer, Duelist, Bloodletter, Executioner). A closing pass on these is under way, then all eight are graded in motion.
For the animation side, in the true poses (this replaces the earlier M2 to M6 notes, which were read off mirrored sheets):
- dagger_stab with the new set of `motion-revamp`: the Duelist's far hand lies on his brow at the blow, the Bladedancer's on his cap. The Executioner swaps it for the thrust: right.
- salute: hand and hilt before the face (Bladedancer, Bloodletter).
- death: the Bloodletter's saw hand ends under his chin with the saw before his face; the Duelist's rapier runs 27 to 44 pixels into the floor, the Bladedancer's 9 to 20, the Executioner's sword 10.
- sweep_cut: the Executioner's bare upper arm rises in front of his cape.

## In motion, as the game draws them (grader, 2026-12-31, figures at 789070b45)
All twelve `game_<figure>` sheets of each man seen large, all 16 cells, the turned views, the whole-figure sheets of both motion sets, and a look at fight size. S = seen at fight size, C = only large. All eight hands are the hands of their arms.

| Man | Rest | Motion | Must be mended for A+ |
|---|---|---|---|
| Duelist | A | A- | front ankle; nape in death |
| Bladedancer | A+ | A- | shirt under the sash; white flecks at the beard; front ankle in deep bends |
| Bloodletter | A+ | A- | death: far shoulder, nape, strap end, thigh outside the apron |
| Executioner | A+ | B+ | near arm against the cape |

**Duelist, ours.** S small, at rest too: the front boot's leg ends in a torn zigzag on the shoe (foot_n, all 16); in deep bends a spur and a notch of background at the heel (2, 3, 4, 6, 8, 12, 15, 16). The drawing's boot is whole, so it is the cut between shin and foot. S small: death (neck 3, 4) the nape is a flat slab with a square corner behind the collar. C: dark notch on the front knee (knee_n 4); flap behind the far ankle (foot_f 3, 4, 6, 10). The remade sleeve is cloth in every motion.
**Bladedancer, ours.** S: death (belt 3, 4) a white lump of shirt below the sash. S small: death (neck 3, 4) paper-white flecks between collar and beard. S small: spur and notch at the front heel (foot_n 2, 3, 4, 6, 7, 8, 12, 15, 16). C: square lights and dotted grain on the near sleeve: at fight size they are soft creases, not counted; a paper-white triangle in the collar (neck, most cells).
**Bloodletter, ours.** S: death (shoulder_f 3, 4) the far shoulder is a loose ball behind the back. S small, death: the nape is a lump with lines like knuckles (neck 3, 4); the back strap ends in the air above the sash (elbow_n 3, 4); the front thigh comes out past the apron (knee_n 3, 4; milder 6, 9, 10, 11). C: wrist pinched in dagger_stab (elbow_f 2); soft outline at the far wrist and under the near elbow; corner at the heel (foot_n 2, 8, 12, 16).
**Executioner, ours.** S: sweep_cut (shoulder_n 15) the upper arm starts with a cut edge in front of the cape, under the chin. S: en_garde, flurry, parry, riposte, salute, thrust (shoulder_n 6, 8, 11, 12, 13, 16) the cape's corner hangs over the arm as a claw with a soft smudge, a thin wedge of skin below it, the arm above it: two arms. C: square tab of the cape (shoulder_n 3, 4); heel (foot_n 2, 4, 6, 8, 12, 15, 16). The leather on his chest reads a little like bark: taste.
**Motion:** rapiers and sword through the floor in death; the Duelist's dagger comes out in front of his far thigh in death; salute puts hand and hilt before the face (Bladedancer, Bloodletter); the Bloodletter's saw hand lies on his face in death; the plume crosses the raised hilt; feet off the floor in dodge and en_garde (en_garde stands on it in the new set).
**The new motion set shows more, in our part:** the Executioner's whole bare arm with its round top lies outside the cape in dagger_stab, and again in riposte; the Bladedancer's unfinished chest shows as a patch of skin at the shirt's front edge in riposte, stance_attack and thrust. His folded sleeves there are the old ones: not judged. Make the zone sheets again with that set before calling anyone finished.

## Closing grade, 2026-12-31 (rest / old motions / new motions)
Duelist A+/A+/A, Bladedancer A+/A/A-, Bloodletter A/A/A-, Executioner A+/A-/A-. The whole list with places and cures: solid_first_eight_closing_2026-12-31.md.
