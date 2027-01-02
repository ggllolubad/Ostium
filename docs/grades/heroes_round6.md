# The heroes in motion, round six (2027-01-01). Graders J (Hexweaver, Oracle, Vessel), L (Alchemist, Pursuivant, Billman) and M (Bulwark, Duelist, Elementalist), word for word. Mended after: docs/ANIMATION_HEROES.md

---
# J
# Grades J: Hexweaver, Oracle, Vessel, each with three paths (twelve figures)
Independent grader, 2027-01-01. Seen: close_hexweaver, close_oracle, close_vessel (every clip, blows 1-6 frames apart; not every single frame), fight_a (base heroes only, sheets of every move). `heroes_meant.md` was read only after the close films and the Vessel's and most of the Oracle's fight had been described.
**Not seen:** the nine paths in play (no film of them in a fight), so their grades rest on the close films alone. No sound. I looked at still sheets, not at running film.

## First: the Vessel's close film names two figures wrongly
In close_vessel the **Mouth and the Whole are one clip behind from act_bear (447) to the end**. Under `stance:attack` they still do act_sign, under `stance:guard` their attack stance, under `stance:cast` their guard stance, under `both_palms` open_hand, under `spread` both_palms, under `take_in` spread, and so on; under `shift*220` hit_heavy, and under `death` first two shifts, then the fall (from about 1603).
Cause, in `tests/close_film.gd`: a figure busy with an act of its own (`own`) is passed over when the others take their next clip, and never catches up. Cure: put `own` into `ready`, so that all wait for it. Below, their clips have the true names with the frames where they are seen. Any other calling filmed with TIMES=1 can have the same slip.

## Hexweaver
Seen: a bent poacher listening to a doll and pricking it. Clear at a glance and hers alone.

**Base** - waiting B+ / blows B+ / struck and falling A-
- act_prick (close 243-253; in play the same arm at hit_heavy 2937): the bare elbow stands up out of the crown of her head, "a lump on her hair". MOTION: elbow forward and lower, clear of the head.
- act_shift (close 403-409), scuttle (close 978), shift 1142: the front thigh comes up level with the belt and the torn top of the breeches stands free of the hip, "a green box beside her". Close only; too quick and dark in play. DRAWING (thigh has no upper end). Keep the knee under the rags.
- attack stance (519) and cast stance (660; in play 2660 / 2790) are one picture: what is coming is not told. MOTION: for the cast, doll up, pin down.
- stab_thrice (play 2334-2348): the red thread is out and taut about half a second before the first prick; stab: 3 frames early (2109 / 2112). EFFECT: start it on the prick.
- whisper is act_ear over again. Touch-up. offer: turned round from one frame to the next (863/864, 903/904). Touch-up here.
- Pass: raise_poppet, cower, pay, offer_ahead, guard stance, hit_light, hit_heavy, death (knees, then over, the candles go out: the best fall of the twelve).

**Doomsayer** - waiting B / blows B- / struck and falling C+
- attack and guard stance (453-465, 536-550): the closed fist slides a hand's breadth along a staff that stands still. MOTION: open the hand, or move the staff with it.
- idle 80-112: bell at the mouth, "kissing a bell". Touch-up.
- shift 1122-1142, scuttle 978: the bare shin stands outside the skirt; at 978 the cut end of the thigh stands on the skirt, "a flower pot". DRAWING.
- death 1205-1211: the staff whips down through her, under the floor and is gone in three frames; she ends "sitting, tipped on her back", one foot in the air. MOTION: let the staff go first and lie beside her, then the base's fall.

**Mirrorhex** - waiting B+ / blows B / struck and falling B-
- act_shift 405-409, cower 926-954: knee pokes past the skirt's front edge. DRAWING, small.
- shift 1130: shin outside the skirt; scuttle 978: the flower pot. DRAWING.
- death 1186-1260: skirt ends in a ruled line at the floor, "sunk in the floor"; mirror and shield below the line. MOTION: turn her over before she is let down; hands up on the floor.

**Pactbound** - waiting B+ / blows B / struck and falling B
- act_prick 247-249: elbow as a corner of the kerchief. attack and cast stance the same picture. MOTION, as the base.
- shift 1130, scuttle 978: shin outside the skirt, flower pot. hit_heavy 1086-1091: knee through the skirt. DRAWING.
- death 1206-1250: skirt lies as a board. DRAWING.

## Oracle
Seen: a tall blindfolded woman, unhurried, with an hourglass on a cord. Right in temper; the blows are thin.

**Base** - waiting B+ / blows B+ / struck and falling B
- attack stance (555-614): the glass hangs at 45 degrees on its cord for two seconds and never falls plumb. Turned over (idle 78-90, act_turn 395-420, turn_glass 826-831) it stands on end above the fist, then flops back into hood and blindfold. MOTION/physics: hang it plumb at rest; turn it in the hand, away from the face.
- thrust_glass, turn_glass, sweep_glass (play 1130-1142, 1408-1424, 1505-1524): over in about ten frames, glass small and dark against the robe; the sand starts at the foes' end of the stage, not at the glass (1136, 1510); in Abyss the arm is down before the void opens (1524 / 1550). MOTION: hold the far pose until the effect lands. EFFECT: start from the glass.
- death (close 1204-1232; play 2010-2034): she sinks upright through the floor, feet and hem cut off in a ruled line, then tips. Seen in play. MOTION: bend at hip and head, tip over the feet, no lowering below the floor.
- Pass: act_hear, act_nod, guard and cast stance, omen, peer, veil, bless, bless_ahead, both hits, shift.

**Augur** - waiting B- / blows B- / struck and falling B-
- idle and act_turn (184-210, 452-470): the raven goes up with stiff wings, its belly cut flat, its claws left on the crook, "a cut-out on a string", twice in ten seconds. DRAWING.
- waiting, attack and guard stance are one picture (0 / 590 / 665).
- thrust 780, turn 832, sweep 876: always the same tilt of the crook by some 15 degrees; no weight, no aim. MOTION: strike with the crook's foot, lift it clear of the floor, throw the raven's side forward; three different blows.
- small glass flies out level after every move (784-792, 881-886, 910). MOTION/physics: heavier, damped.
- bless 989-1030: mirrored in one frame with the crook before her face, its foot below the floor.
- death: through the floor as the base, crook, hand and glass lie below the line (1290).

**Chronomancer** - waiting B+ / blows B / struck and falling B-
- same stances, same tilt, same flying glass, same turn and same death as the Augur, without the raven. Bare legs step well (1154-1187).

**Fatebinder** - waiting B / blows B / struck and falling B
- idle 10-90: the red word writes itself to the right while the quill stays at the first letter; wiped from the left with no hand near. EFFECT: lead the quill along the word (or write no longer than the hand moves) and wipe with the sleeve.
- thrust 780-786, sweep 873-891: the quill goes hardly farther than when she waits; in the sweep the mantle does the work and the hand stays at the belt. MOTION: one long stroke of the quill at the foe.
- death: through the floor (1204-1232), lies with the apron as a board.

## Vessel
Seen: an open-handed saint, still as a pillar; the slow scales of the two palms are good and his own. The rear arm spoils it.

**Base** - waiting C+ / blows B- / struck and falling B-
- attack stance (close 740-823; play 600-650, where he stands so whenever an attack is next): the rear arm is laid over the breast and folded back on itself, so that the hand comes out of the middle of his chest and points behind him, "an arm growing out of his breast". Also both_palms 1060-1090, give_back 1219-1231, halt 1308-1328, give_back_ahead 1356-1372, open_hand 982-1000. Seen in play at once. MOTION: the rear elbow never crosses the trunk; gather with the palm turned in, flat on the heart.
- both_palms (play 386-415): one palm goes out to the Billman's shoulder, the other points backward; not "both hands at the foe". MOTION.
- each time a hand is high or low (60, 180, 629, 790) the round cut end of the bare forearm lies outside the sleeve at the elbow. Close. DRAWING.
- shift (play 760-775): glides, no step, straight through the Billman. MOTION: two short steps under the hem.
- death (close 1540-1556, play 970-990): tips over as a board, hands still up; the forearm lies beside its sleeve. MOTION: arms fall first, head and hips give, then the fall.
- Pass: idle's scales, act_look, cast stance, spread, take_in, bear_it, hit_light, hit_heavy.

**Hearth** - waiting B+ / blows B+ / struck and falling B-
- act_bear 467-507: mantle swings as one board, one corner up, the other under the floor line. DRAWING. attack stance 740-823: arms straight out, "a scarecrow", ragged edges at the shoulders. MOTION: lower, palms up.
- give_back 1219-1231, halt 1308-1328, give_back_ahead 1356-1372: cuff and hand alone before the belly, no arm behind them. MOTION, as the base.
- death 1540-1556: a board; mantle stiff as a tent.

**Mouth** - waiting B- / blows B- / struck and falling B-
- attack stance (seen 838-895), both_palms (1129-1141), halt (1348-1368), give_back_ahead (1394-1406): arm out of the breast, here behind the scroll as well. MOTION.
- give_back (1259/1260): mirrored in one frame: the scroll case jumps to the other shoulder and its letters stand in mirror writing for a second. MOTION: do not turn the body, reach back over the rear shoulder.
- death (from about 1603): a board; forearm beside the sleeve.

**Whole** - waiting B / blows B / struck and falling B-
- same poses; the sleeve goes with the arm, so the crossed arm reads as an arm, but the hand still points behind him (attack stance 838-895, both_palms 1129-1141). The pans swing well.
- give_back 1259/1260: toga and brooch change sides in one frame.
- death: a board; the hand lies below the floor line (1655-1704). The beam is gone at the end.

## "A- for now" (section 0a): none can be given today
Condition 2 (two workarounds tried) is not shown to me, and nowhere is the rest A- yet. Where it would be open once the rest is mended:
| Figure, move | The drawing | Workaround that would let it pass | 3D needs |
|---|---|---|---|
| Hexweaver base, act_shift and scuttle | thigh without an upper end | knee kept below the rags' edge, shorter step | whole leg to the hip |
| Doomsayer, Mirrorhex, Pactbound, shift, scuttle, hit_heavy | skirt painted as one piece over a loose leg | front thigh wholly behind the skirt, step half as long, or a hop | skirt as cloth over a moving leg |
| Augur, raven | bird painted perched, one pair of wings | it does not fly: head and weight only, a hop with the crook | raven with its own feet and wings |
| Vessel base and Mouth, elbow | forearm with a round cut end, sleeve open | elbow kept within about 30 degrees of rest, sleeve's lip drawn over it | sleeve and arm as one body |
| Hearth, mantle; Pactbound, skirt in the fall | one stiff piece | sway from the shoulders only, hem stays on the floor | mantle and skirt as cloth |
Not open to it, because motion cures them: the arm out of the breast, falls through the floor, the staff that vanishes, the sliding fist, blows without weight, effects at the wrong place.

## Grades
| Figure | Waiting | Blows and moves | Struck and falling |
|---|---|---|---|
| Hexweaver | B+ | B+ | **A-** |
| Doomsayer | B | B- | C+ |
| Mirrorhex | B+ | B | B- |
| Pactbound | B+ | B | B |
| Oracle | B+ | B+ | B |
| Augur | B- | B- | B- |
| Chronomancer | B+ | B | B- |
| Fatebinder | B | B | B |
| Vessel | C+ | B- | B- |
| Hearth | B+ | B+ | B- |
| Mouth | B- | B- | B- |
| Whole | B | B | B- |

**Passes:** Hexweaver (base), struck and falling. Nothing else.

## What I would mend, in this order
1. Vessel, all four: rear elbow off the chest (attack stance first, then both_palms, halt, give_back, give_back_ahead). Most seen, worst.
2. Oracle, all four: the fall that sinks through the floor; the same rule for the Mirrorhex.
3. Vessel, all four: the fall as a board. Arms first, then hips.
4. Doomsayer: the staff in the fall, the fist on the staff.
5. Hexweaver's paths: knee behind the skirt in every step.
6. Augur: raven stays on the crook. Augur and Chronomancer: three different blows with weight, calmer glass.
7. Oracle base: glass plumb in the attack stance, not into the face; blows held until the effect lands, sand from the glass.
8. Fatebinder: quill and word together; a real stroke.
9. Hexweaver base and Pactbound: elbow off the head; attack and cast stance apart; thread on the prick.
10. Mouth and Whole: give back without mirroring.
11. close_film.gd: keep the figures in step; then film the nine paths in a fight.

---
# L
# Grades L: Alchemist, Pursuivant, Billman (twelve figures)
Grader L, 2027-01-01. Notes as I go; table at the end. Seen: close films frame by frame, then fight_b. Figures 0..3 = left to right.

## Alchemist (close_alchemist) - notes, written before reading what was meant
- Waiting: reads well on all four. He holds the flask to the light, holds it out, the Transmuter weighs his crucible across (80-170), Plaguewright cranes his beak. Poses held, feet still.
- pour 1010/1011 and 1058/1059, all four: whole figure mirrored in one frame; strap, satchel, sword change sides. "A card turned over."
- waft 1066-1110, three paths: nothing wafts. Near hand is full (staff, cane, crucible), they stand 1.5 s holding the flask as in waiting. Base does it with his free hand and is right.
- drink 964-990, Transmuter: puts the copper head of the still in his mouth, "bites the pot".
- bottle_swing 1222-1250, Apothecary: crutch skates upright along the floor with him, tip below the floor line, about 1 m in 12 frames.
- death, Plaguewright 1428-1503: goes over as a plank on straight legs, robe lifts off the boots, beak sticks through the floor 1452-1503, robe ends in an open hem with no feet, "an empty gown".
- death, Apothecary 1440-1451: crutch tip up to 25 px below the floor.
- death 1418-1424 base, Apothecary, Transmuter: front boot points straight down under the hem, "a spike".

## Pursuivant (close_pursuivant) - notes, written before reading what was meant
- Waiting is strong on all four: the base plucks at the string, sights and lowers; the Arbalester stands the bow on its foot and leans on it (90-140, 525-570); the Pyrewarden takes the match up to his mouth and blows (90-140, 525-570). Hands stay on, feet still.
- Inquisitor act_own 512-570: lowers the bow by a hand's breadth and looks along it. "Nothing happens"; he is the only one whose own act cannot be named.
- Inquisitor span 924-1000, span_stirrup 983-1020: trunk folds over the belt at 50 degrees, skirt stays upright as a barrel with a flat top, a black collar edge stands free behind: "broken in the middle". The others hide it behind the pack.
- All four: the bow is the same drawing before, in and after the shot (846-863, 880-893) and before and after spanning.
- heavy_shot 889/890: from level to 20 degrees up and a step back in one frame: reads as the kick of the bow, right.
- Inquisitor death 1342-1410: does not go to his knees; tips from standing; lies as a robe with no feet, hat brim through the floor.

## Billman (close_billman) - notes, written before reading what was meant
- The best of the three callings. Feet stay, both hands run along the shaft as on a real pole, skirt and tassets fall right, each path waits differently: base lowers the point, Breaker lays the bill over his shoulder, Hookman holds it low as with a boat-hook, Shieldmate upright and close.
- thrust 712-741, hew 758-783, hook 806-840: gathers, steps, arrives with the foot, holds, comes back stepping. Hew stops with the blade 30 degrees above level: to be held against the foe in play.
- hew, coming back, 796-800, all four: far elbow flies up level with the shoulder and down again within 4 frames. Only close.
- cast stance 650-712: bill held upright at arm's length in front of him. Clear and his own.
- death 1030-1119: lets go with the far hand, both knees, then forward on that hand. 1032-1050 knees and front boot hang about 15 px above the floor, only the toes touch. Lying: under-side cut in a ruled line (all four), chest and cheek sunk in.
- shift 990-1015: steps are long and low, no slide seen.

## After reading what each was meant to be (close)
- Alchemist waft "fumes at a foe": only the base fans; three paths do nothing. Shake, heave, lob, throw, act_still: as meant.
- Pursuivant act_own, Inquisitor "shakes the bell at them": bow rocks about 10 degrees three times (505-535) but the bell hangs plumb throughout; not seen as ringing. Arbalester and Pyrewarden: as meant and the best waiting acts of the calling.
- Billman act_own, Shieldmate "leans out to see that the next man is there": leans about 15 px, face stays straight ahead, only the far elbow goes up (425-445). Breaker, Hookman as meant.
- Apothecary shift 1355-1400, sidestep 1192-1212: crutch stays upright on the floor and glides along with him, never lifted, never planted.

## In play (fight_b.avi, 1600 x 1000, read while it is rendered) - notes
- Waiting 90-345: all three read well beside each other; Alchemist with the flask behind his shoulder (100-120), lifted to the light (184-208), Billman upright, Pursuivant from one to the next. While he sights (108-176) his bow lies behind the Billman's helmet, "aims at his friend's head": touch-up, aim a hand higher when a friend stands before him.
- throw 40-118, lob 221-307: gather, whip, flight and burst fit; empty hand after. To a friend in front (128-211) he does not turn: clean.
- Alchemist in play, all moves seen 40-1271. bottle_swing 766-837: runs through the line, swings, bursts on the Knight, back: clean. waft 540-575: cloud from his hand to the Knight, clear. heave, drink, hunch, hits, death clean. Swap of ranks 1016-1030: crosses 200 px in 11 frames with the arm still held straight out from the cast stance: a hurry, touch-up.
- Pursuivant in play, all moves seen 1281-2343. shoot: bolt leaves the bow at 1303 and sticks in the Knight at 1307; heavy_shot: crouched, bolt 1384-1387, kick after it. Both touch and come from the bow. fling 1583-1640: drops fly from the hand; accuse 1677-1725: writ off the fist at 1699, pinned on the Knight. span, crouch, hits, death clean. Yield Ground 1778-1784: 150 px back in 5 frames out of the crouch, one step: quick, but a leap. The unchanged bow after the shot is not seen at this size.
- The dead Alchemist is trodden through by the next man (1290-2343): placing of the film, not graded.
- Billman in play, all moves seen 2354-3283. thrust: point at the rim of the Knight's shield 2383-2386, sits back after it. hew 2454-2476: up past the ear, blade falls on the shield 2461-2463 and stays: the blow stops where the foe is, so the 30 degrees of the close film are right. hook 2604-2656: runs past the Knight (drawn clean in front of him), hook behind the Thrall's shins 2617, hauls, the Thrall comes: the best blow of the three callings. ground, dodge, hits clean. Death 3204-3283: his knees are hidden by the dead Pursuivant, NOT seen in play.
- Measured, close film: standing soles at y 600. Billman's knees in the fall at y 582-585 from 1036 to 1060 (0.8 s), i.e. 18 px in the air on a figure of 340; the Pursuivant's at 602, right.
- Elbow in hew 796-799: the jump back at 800 is the cut to the next clip, and it does not show in play: touch-up, not fault.

# GRADES (after all films)
Faults, in the grader's form. "All four" = the whole calling.

## Alchemist
- **Alchemist (base)**: waiting A- / blows B+ / falling A- | seen: fight_b 0-1271, close all
  - pour, to a friend BEHIND, 1010/1011 and 1058/1059 (all four): whole man mirrored in one frame, strap, still and knife change sides, "a card turned over". Close only; the fight film has the friend in front. DRAWING (no back or three-quarter view). Not "A- for now" as it stands: it is bare, nothing covers it. Would pass so: do not turn him; he looks on and reaches the flask back past his shoulder, a pose that exists (throw 797-801). 3D needs: the body seen from behind and in three-quarter.
  - Touch-ups: front boot points straight down under the hem in the fall (1418-1424; also Apothecary, Transmuter); swap of ranks with the arm still held out straight (fight_b 1016-1026).
- **Apothecary**: waiting A- / blows B / falling B+ | seen: close only
  - bottle_swing 1222-1250, sidestep 1192-1212, shift 1355-1400: crutch bolt upright, tip at the floor, glides along with him; never lifted, never planted. MOTION: lift it a hand's breadth and tilt it while he runs, plant it when he stops.
  - waft 1066-1110 (also Plaguewright, Transmuter): meant as fumes at a foe; he only holds the flask out, as in waiting. MOTION: tip and swing the flask itself from side to side, lean in; the near hand may stay full.
  - pour to a friend behind: as base.
  - death 1440-1450: crutch goes up to 20 px through the floor (1440, 1446, 1448). MOTION: let the hand sink with the knees, or lay the staff flat earlier.
- **Plaguewright**: waiting A- / blows B+ / falling B | seen: close only
  - death 1428-1503: a plank on straight legs, no knees; then the beak 20 px through the floor to the end (1452-1503); gown ends in an open hem with no feet, "an empty gown". Beak and plank MOTION: sink first, robe settling, and lay the head turned up or propped on the arm so that the beak lies along the floor. The missing legs DRAWING: once the beak and plank are mended the hem alone could pass as "A- for now" (covered by dust or the cane). 3D needs: legs and boots under the gown.
  - waft, pour: as above.
- **Transmuter**: waiting A- / blows B / falling A- | seen: close only
  - drink 964-990: copper head of the still in his mouth, "bites the pot". MOTION: tip the glass end to the mouth, or drink a phial from his strap.
  - waft, pour: as above.

## Pursuivant
- **Pursuivant (base)**: waiting A- / blows A- for now / falling A- | seen: fight_b 1281-2343, close all
  - All four: the bow is one drawing, string and bolt the same before and after shot and span (846-863, 880-893, 952-1020). DRAWING. Not seen in play. Kept out of sight by the kick in the shot and by bending over the nose of the bow in the span; that is two ways, and the maker must confirm they were meant so (condition 2). 3D needs: bow with its own string, nut and bolt.
  - Touch-ups: sights at a friend's head when one stands before him (fight_b 108-176); hat brim a few px through the floor when lying.
- **Arbalester**: A- / A- for now / A- | seen: close only | same note on the bow
- **Inquisitor**: B+ / B+ / B+ | seen: close only
  - act_own 505-570: meant to shake the bell at them; the bow rocks by 10 degrees, the bell hangs plumb, nobody will see it. MOTION: three hard short jerks, bow thrust out level, the bell swinging wide after each.
  - span 924-1000, span_stirrup 983-1020: trunk folded 45 degrees over an upright skirt, corner of the cape stands out behind, "broken at the belt". DRAWING (trunk and skirt two pieces, no pack to hide it). A calmer move would let it pass as "A- for now": bow half as far, knees deeper. 3D needs: coat in one piece from shoulder to hem.
  - death 1342-1410: no knees, tips over from standing; brim of the hat 15 px through the floor to the end. MOTION: sink first, and turn or lose the hat as he lands.
- **Pyrewarden**: A- / A- for now / A- | seen: close only | same note on the bow

## Billman
- All four, death 1036-1060: on his knees 18 px above the floor for 0.8 s, only the toes touch; front foot up too at 1030-1036. MOTION: hips 18 px lower in those poses. Hidden in the fight film, so not seen in play; still "it floats", hence a fault.
- All four, lying 1070-1119: under-side cut in a ruled line. Touch-up (floor shadow covers it in play).
- **Billman (base)**: A- / A- / B+ | seen: fight_b 2354-3283, close all | touch-up: elbow in hew 796-799
- **Breaker**: A- / A- / B+ | seen: close only
- **Hookman**: A- / A- / B+ | seen: close only
- **Shieldmate**: B+ / A- / B+ | seen: close only
  - act_own 385-460: meant to lean out and see that the next man is there; leans 15 px, looks straight ahead, far elbow goes up. Idea not to be seen. MOTION: lean three times as far, chin down and forward, hold, a nod, back.

## Table
| Figure | Waiting | Blows and moves | Struck and falling |
|---|---|---|---|
| Alchemist | A- | B+ | A- |
| Apothecary | A- | B | B+ |
| Plaguewright | A- | B+ | B |
| Transmuter | A- | B | A- |
| Pursuivant | A- | A- for now | A- |
| Arbalester | A- | A- for now | A- |
| Inquisitor | B+ | B+ | B+ |
| Pyrewarden | A- | A- for now | A- |
| Billman | A- | A- | B+ |
| Breaker | A- | A- | B+ |
| Hookman | A- | A- | B+ |
| Shieldmate | B+ | A- | B+ |

Passes whole: Pursuivant, Arbalester, Pyrewarden (on the loan for the bow, if condition 2 is confirmed and it is on the list `waits-for-3d`).

## In the order I would mend
1. Billman, all four: knees on the floor in the fall. One number, four figures; three of them then pass whole.
2. Alchemist, all four: pour to a friend behind without the one-frame mirror. The base then passes whole.
3. waft for the three paths.
4. Plaguewright's death (beak, plank).
5. Apothecary's crutch: carried when he moves, out of the floor when he falls.
6. Transmuter's drink.
7. Inquisitor: death, span, bell.
8. Shieldmate's look at the next man.

## Not seen
- The nine paths in play: fight_b shows only the three base heroes.
- pour to a friend behind, act_own, bottle_swing of the paths in play; the Billman's knees in play.
- Sheets of fight_b were read from the .avi, before the .mp4 was made.

---
# M
# Grader M: Bulwark, Duelist, Elementalist, each with his three paths (2027-01-01)
Seen: close_bulwark / close_duelist / close_elementalist (every clip; blows, takes and lets-go 1 to 3 frames apart), fight_c (the three base heroes, all frames to 3254), the Bulwark waiting in the running fight_b.
**The nine paths are in no film of play.** What is said of them "in play" is inferred from the same clip on the base hero and is marked so.
Numbers: "close" = frame of the close film; "fight" = frame of fight_c. Working notes: M/notes.md.

## Bulwark
`Bulwark: waiting B+ / blows B+ / struck and falling B`
`Ironwarden: waiting B+ / blows B+ / struck and falling B`
`Last Bastion: waiting B+ / blows B+ / struck and falling B`
`Thornguard: waiting B+ / blows B+ / struck and falling B`
Seen first, before reading: a man behind a church door who breathes, knocks on it, walks it, lays the mace up, hews over it, rams with it. It matches what was meant.

**Waiting**
- act_shoulder, all four, close 474-547, only close. FAULT. The haft is not laid on the shoulder: it runs from the breast behind the near upper arm and pauldron and comes out at the back, through the shoulder joint, for two seconds. On the way down the haft is behind the door while the fist is in front of it (543-546); 547 swaps it. MOTION (order): the haft in front of pauldron and door for the whole act.
- stance:cast, all four, close 710-784, fight 734-794. FAULT, seen in play. It is stance:guard again, picture for picture: the sets hold no `stance_cast`, so he falls back on guard. MOTION: a stance of his own (the mace head set on the door's rim, the free weight back).
- Passes: idle, act_knock, act_reseat, stance:attack, stance:guard. In play the waiting shows nothing wrong but the cast stance.

**Blows and moves**
- overhead (and overhead_heavy), all four, close 817-819, fight 411-418. FAULT, seen in play on the base. The mace stops in the air a hand short of the helmet; the knight recoils and bleeds untouched (414-415); only then does the mace fall, through his breast (416-418). The sparks start behind and above the mace head (412). `impact` 0.455 is frame 817, haft still 30 degrees up; it is down at 818-819. MOTION (time): impact one to two frames later, or the keys earlier; EFFECT: the spark at the mace head.
- shift, base, fight 797-809. FAULT, seen in play, half hidden by the Duelist. Drawn back a man's width and a half in a third of a second, on his knee until 805, without a step. MOTION: he rises first, then steps with the door.
- Ironwarden overhead, close 812-814, only close. FAULT. The mace is behind helmet and pauldron to 812 and in front of them at 814. MOTION (order): in front from the first lift.
- Thornguard after a blow, close 826-853, only close. FAULT. The stone travels home ahead of him with the chain slack; nothing moves it. MOTION: it stays where it lies until he has passed it and the chain is taut, then it is dragged.
- Passes: wide_swing (the head reaches the shield, fight 574-580), door_bash (the door lands on the shield, 484-490), brace, interpose, rally, taunt.

**Struck and falling**
- death, all four, close 1589-1612, fight 972-984. FAULT, seen in play. His front leg comes out in front of the door while the hip stays behind it: the leg goes through the wood. MOTION (order).
- death, all four, close 1637-1690, fight 1016-1048. FAULT, seen in play. A door as tall as he is goes into the floor under him and is gone; what is left is cut off in a straight line. DRAWING: the door has a face and no edge, so it cannot lie flat.
- death, all four, close 1589-1597, only close. FAULT. The far arm shows as a rounded stump. DRAWING.
- Passes: hit_light, hit_heavy (the door takes it, he gives and comes back). Touch-up: the Ironwarden's cloak lies like a board at the end.
- **0a: no.** It is seen in play, and order and sinking are not the drawing's fault. A workaround that needs no loan: he does not go over. He goes to his knees BEHIND the standing door, it leans, his head comes down on its rim, and he stays so. Leg and stump stay behind the wood and nothing sinks. 3D needs: the door as a solid with an edge; the far forearm and hand.

## Duelist
`Duelist: waiting B+ / blows B+ / struck and falling A-`
`Bladedancer: waiting B+ / blows B+ / struck and falling A-`
`Bloodletter: waiting B+ / blows B+ / struck and falling B`
`Executioner: waiting B+ / blows B+ / struck and falling B+`
Seen first: a vain swordsman, there in a bound and home again; a second with two rapiers; a surgeon with saw and hook; a heavy hooded man with a headsman's sword who is clearly another man. It matches what was meant.

**Waiting**
- stance:cast, all four, close 572-646, fight 1938-1998. FAULT, seen in play. The guard stance again; no `stance_cast` in the sets. MOTION: a stance of his own.
- act_toss, base, Bladedancer, Bloodletter, close 379-399, only close. FAULT. The hand stays a closed fist while the blade is in the air. In play (fight about 368-380) dark glove on dark leather, not noticed. DRAWING: no open hand.
  **0a:** it does not catch the eye in play and the rest of the act is A-. It would pass as "A- for now" once two ways round it are on record; I found none. The ways I see: the hand sinks behind the head while the blade turns; or the blade is rolled round the fist and never leaves it (a plain move, needs no loan). 3D needs: an open off hand.
- Executioner, act_roll and act_toss, close 201-225 and 373-417, only close. FAULT. The far glove and the pommel lie in front of the near bare forearm and upper arm; at 381-401 a bit of the far elbow shows behind his back. MOTION (order, and the hilt a little further out).
- Passes: idle, act_stamp, act_roll (but the Executioner's), stance:attack, stance:guard.

**Blows and moves**
- dagger_stab, base, close 750-751, fight 1627-1631. FAULT, seen in play. He stands still with the dagger at his brow while sparks fly off the shield a hand from its point; it comes down only as the man bleeds. `impact` is frame 750, the dagger is down at 751. Bladedancer: the same clip and times, expected the same. MOTION (time): impact one frame later. The Bloodletter's saw and the Executioner's hew are down in time.
- sweep_cut, base, fight 1399-1412. FAULT, seen in play. The blood of the man he cut hangs where he himself now stands, over his breast and legs: it reads as his own wound. All four run through the line by the same clip, expected the same. EFFECT: the blood goes with the one struck and is drawn behind the man who passes.
- Bloodletter parry, close 900-906, only close. FAULT. The saw arm jumps from behind the back to before the breast, and for four frames a bare forearm hangs from his chin. MOTION: bring it round outside the shoulder.
- Executioner, close 742, only close: the glove over the forearm again. MOTION (order).
- Passes: thrust, riposte, flurry (points on the shield), feint, dodge, salute, en_garde, shift.

**Struck and falling**
- Base: struck, knees, a beat, over; in play he lies well. Touch-ups: the sword hand rests in the air; flat along the floor line when enlarged. Bladedancer: the same.
- Bloodletter death, close 1215-1267, seen only close. FAULT. The gown stands up like a box behind his belt, the face lies under the floor line, the hook hand is in the air. MOTION: the skirt falls with the legs, the head comes up to the floor.
- Bloodletter hit_heavy, close 1127-1139, only close. FAULT. The forearm is folded flat on the upper arm; its pale end reads as a stump and the hand grows out of the shoulder. MOTION: open the elbow. (On the two in dark sleeves a touch-up.)
- Executioner hit_heavy, close 1119, only close. FAULT: glove and pommel over the forearm. MOTION (order). His fall passes.

## Elementalist
`Elementalist: waiting A- / blows B+ / struck and falling B`
`Accumulator: waiting A- / blows B+ / struck and falling B`
`Catalyst: waiting A- / blows B+ / struck and falling A-`
`Prismatic: waiting A- / blows B+ / struck and falling B`
Seen first: a stooped scholar whose head follows what burns in his hand; one under a barrel; a bare-armed one with fire in both hands; an old man whose staff does it all. It matches what was meant.

**Waiting**: passes, all four; three stances that differ. Touch-ups: in act and sweep the flame stands over the book's cover; the Accumulator's wrist wire hangs aslant (close 10, 590), dark on dark.

**Blows and moves**
- shift, base, fight 3000-3020. FAULT, seen in play. He slides the whole way upright like a chess piece, shoes still. `gait.glide` is 1 and the three paths inherit it. On the Accumulator (boots and shins bare) and the Catalyst (both legs bare, close 1180-1221 they only stand) it must show more; neither is filmed in play. MOTION: glide off for those two, real steps; for the robed two the shoes come out from under the hem in turn.
- Accumulator, the wire on his wrist, close 738-813 and 1121, only close. FAULT. It is stiff with the arm: level backwards at 783-795, forward with its hook in the air at 801-807. MOTION: hang it as a loose thing.
- Passes: cast, point, sweep_arc, ward_book, invoke, attune, offer_sign_ahead, sidestep. Hands hold what they hold; the staff's grip is right throughout. Touch-ups: in cast the ice leaves at head height when the hand is already down (fight 2432); the turn in offer_sign is one frame (close 922, 961). offer_sign itself was not seen in play: the film drew the one to the front.

**Struck and falling**
- death, base, Accumulator, Prismatic, close 1260-1315, fight 3217-3253. FAULT, seen in play on the base. He goes over stiff as a board and then lies propped on his hem, breast, head and book a hand above the floor; on the Accumulator the face and the wire go under it. MOTION: the trunk goes on turning until breast and hands are down, the hem gives way first (he sinks a little in the robe before he tips). Nothing need be bent.
- Catalyst: kneels, then falls, and lies. Passes. hit_light, hit_heavy pass, all four.
- **0a: no,** it is the pose and not the drawing.

## The grades
| Figure | Waiting | Blows and moves | Struck and falling |
|---|---|---|---|
| Bulwark | B+ | B+ | B |
| Ironwarden | B+ | B+ | B |
| Last Bastion | B+ | B+ | B |
| Thornguard | B+ | B+ | B |
| Duelist | B+ | B+ | **A-** |
| Bladedancer | B+ | B+ | **A-** |
| Bloodletter | B+ | B+ | B |
| Executioner | B+ | B+ | B+ |
| Elementalist | **A-** | B+ | B |
| Accumulator | **A-** | B+ | B |
| Catalyst | **A-** | B+ | **A-** |
| Prismatic | **A-** | B+ | B |

**Passes:** 7 of 36. Waiting of all four Elementalists; struck and falling of Duelist, Bladedancer, Catalyst. Nothing passes as "A- for now".

## What does not pass, in the order I would mend it
1. The moment of the blow: Bulwark overhead (four figures, and the heavy one), dagger_stab of Duelist and Bladedancer. One or two frames, seen in play. Then look at every `impact` in every set against the frame in which the weapon is down.
2. The Bulwark's fall (four): on his knees behind the door, and stay there.
3. The robed falls (Elementalist, Accumulator, Prismatic): down to the floor.
4. The Elementalists' shift (four): steps; glide off for Accumulator and Catalyst. The Bulwark's shift from the knee.
5. The blood in sweep_cut (four).
6. A cast stance for Bulwark and Duelist (eight).
7. act_shoulder, the order of haft, pauldron and door (four); the Ironwarden's mace; the Thornguard's stone.
8. Bloodletter: gown and head in the fall, the folded elbow, the parry. Executioner: glove and pommel behind the forearm.
9. The Accumulator's wire. 10. The toss (three).

After 1, 4 and 5 the blows of Last Bastion, Duelist, Bladedancer, Elementalist, Catalyst and Prismatic have no fault left that I know of.

## Not seen
The nine paths in play; offer_sign (to one behind) in play; the heavy clips of the Bulwark in play; how blows sit on small foes (only the Barnacle Knight was struck alone).
