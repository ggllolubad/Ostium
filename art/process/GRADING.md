# Ostium grading standard, second edition (2026-12-22)

Cole, 2026-12-22: the earlier grades were given before the newest art existed and do not describe quality any more. **Every
grade given before this date is void** (the environment review of 2026-12-10, the heroes' A-, the cards' audits). Nothing
is quoted from them; everything is graded again on this scale.

## 0. The pass mark is A- for everything (Cole, 2026-12-31)
It holds for pictures, rooms, events, menus, screens, cards, icons, animation, effects and room movement, and replaces every older pass mark (B+) in any
handover, note or chat prompt. A piece that passed at B+ has not passed. Three things stand apart: figures of the 3D pass (section 0b), flat figures whose fault only 3D can cure (section 0a), and sound, which has no
letter grade: Cole's picks decide.

### What A- means
**Someone playing normally, and paying attention, finds nothing wrong with it. A strict reviewer who goes looking can name only touch-ups, two at most.**

Cole, 2026-12-31: "A- is ideally meaning that i wouldn't find issue in regular play with anything i see and that's what we need for a proper full release." And since 2026-12-22: a very high bar, only touch-up remarks may be left.

### Fault or touch-up: this decides the grade
- **A touch-up** would make a right thing a little nicer: a hue, how one part of a garment falls, an item that does not quite suit its owner.
- **A fault** is something wrong. **One fault that can be seen in play means B+ at most, however good the rest is.** These are always faults:
  - It clips, floats, is cut off, or is missing a part. A hand is the wrong one, or does not hold what it holds.
  - It reads as something else. The grader's own word for what it looks like ("beads", "a board", "an eye") is the proof.
  - It is stretched, smeared, blurred, flat-coloured, or the same stamp repeated.
  - Its light, colour or finish does not belong to the scene, so it looks pasted in.
  - Its idea is not clear at a glance, or it could belong to any other figure, place or card.
  - It is plainly weaker than the finished pieces it stands beside.
- **Not sure which? It is a fault.** Say what you saw and where.

Real cases. Faults: the physician's bag cutting into his leg, the Oracle's sand reading as coins, the Thrall's beard stretching, a figure with two right hands.
Touch-ups: a sash a shade too bright, one fold that hangs a little stiff.

### And for each kind, also a fault
| Kind | Also a fault |
|---|---|
| Menus, screens | Text that is hard to read, or lies on the paper like a sticker. Not clear what can be pressed, or what is ready, done or locked. Anything crowded or cut at 1600 x 1000, 1280 x 800 or 21:9 |
| Events | A choice that cannot be told from the picture. An outcome that looks like nothing happened. A price shown before the click |
| Animation | A joint that snaps, a foot that slides, a hand that leaves its weapon, a blow that does not touch. No weight. An idle or attack that would do for anyone else |
| Effects | Does not come from its source or land on its target. Does not look like the real element. Hides what the player must read. Pops in or out |
| Room movement | A seam, a visible loop, something frozen beside something that moves, or movement that pulls the eye off the fight |

### How the grader decides: three looks, all must pass
1. **In play.** In the game (or a film of it), at the size and speed players get. Nothing catches the eye as wrong.
2. **Close.** At the largest size the game ever shows it; for movement, frame by frame through every blow and turn. Only touch-ups, two at most.
   What shows only when enlarged beyond that is written down and mended if cheap, but does not lower the grade.
3. **Beside the anchors** (section 1). No axis of section 3 is at -1 or lower.

### Rules that keep grades the same from one reviewer to the next
- **Weakest part, no averages.** A picture is as good as its worst visible part; a set passes when every piece in it passes.
- **Between two grades, give the lower.** No "A-, just" and no "nearly A-".
- **Grade what is there,** not the effort, the improvement, or what the next version will be.
- **Only the finished thing in the game counts,** never a draft, a code change or a sheet. Changed after its grade: ungraded until looked at again.
- **Say what you did not see.** What was not looked at has not passed.
- **The maker never grades his own work.** Cole's word stands over any grade: what he finds in play reopens the piece.

### The menus have a closed list (Cole, 2027-01-01)
For the seventeen menu screens: the faults named in rounds 1 to 4 are the whole list (`grades/menus/FINAL_LIST.md`). The next grader checks those, one by one, and adds only what a player would notice at normal size. No fresh search every round. This is for the menus; other kinds are graded as above until Cole says so there too.

### What a grade looks like
`<piece>: <grade> | seen: <in game / film / size> | faults: <what, where> or none | touch-ups: <two at most> | not seen: <...>`
A grade without these is not a grade. Every grader gets the same words: `GRADER_BRIEF.md`.

## 0a. "A- for now": when only the 3D figure can cure it (Cole, 2026-12-31)
The flat figures are being replaced by 3D ones, after the coming update. Until then a flat figure's **motion** may pass as **A- for now** where its old drawing stands in the way.
It counts as passed for the update. It is a loan: it ends the day that figure's 3D version is in the game. How the old drawing itself looks is not graded; that is the 3D pass's job.

**All five must be true:**
1. **The cause is in the drawing:** a part that was never drawn, a limb that ends in a flat edge, two things drawn as one piece. Timing, weight, a slack pose, a hand off its weapon,
   an effect in the wrong place or a dull idea never count: those can be cured now.
2. **It was worked round first, in at least two different ways.** In this order: a small mend of the old drawing (fill the hole, take the stray mark away); a move that keeps the spot out of sight
   (turn less, lead with the other side, let the whole figure leap); cover it with what is really there (cloak, shield, dust, the effect). Nothing is bent or stretched.
3. **It does not catch the eye in play,** at fight size and full speed. If it does, take a calmer move: a plain move that looks right beats a bold one that shows a hole.
   If even that shows it, it has not passed: it goes to Cole with a picture.
4. **Everything else about it is A-.** Grade it as if that one spot were not there.
5. **Someone other than the maker says so,** and it is on the list: Ostium Hub, item `waits-for-3d`.

Write it so: `<figure>, <move>: A- for now | the drawing: <what is missing> | tried: <two ways> | 3D needs: <the piece>`

This is for flat figures in motion only: never for menus, events, rooms, spell effects or sound.

## 0b. Figures of the 3D pass: A, heroes and their paths A+ (Cole, 2026-12-30; branch `art-3d`)
Their own, higher bar. The list to grade by is `ART_STANDARD_3D.md`. Everything in section 0 holds for them too, and on top of it:
- **A:** drawn again from the same description with no time limit it would not be clearly better; at most one small optional change is left. It needs all of these:
  1. **Material depth (Cole's first point).** As deep and detailed as the best foes: several tones a stuff, real cast shadow, steel, mail, cloth, wood each behaving like themselves. A hero is always graded beside the best foes.
  2. **Equipment makes sense (Cole).** It is the real thing it is based on (a houndskull is a houndskull) and sits where it works: knee plates on the knee, looking where it bends.
  3. **Reads at once** at fight size and in silhouette.
  4. **The body is right.** Every limb can be followed under the clothes; hands are whole and really grip.
  5. **Built.** Thickness, a far side, something to hang from; nothing floats or clips.
  6. **One light**, over the whole figure and with its room.
  7. **Its own.** A path differs from its base in stance as well as dress.
  8. **Holds up close, in motion, and beside the best piece in the game.**
- **A+:** all of that, and nothing left to name. One clear failure on any point is not an A.
- No part of a hero's design is sacred: what does not look good or read well may be changed (Cole, 2026-12-30). Hero grades from before that day are void.

## 1. A grade is a comparison, never an opinion
A picture is graded beside its **anchors**: finished pieces of the newest standard, pinned below. The question is not "is
this good?" but "put beside the anchor, which axis falls short, and by how much?". When better work is made, the anchor
is replaced and the date changes; older grades are then void again.

| Kind | Anchors |
|---|---|
| Characters | **changed 2026-12-22, night:** the Vessel (base), the Bulwark (Last Bastion), the Hexweaver (Mirrorhex): `assets/art/rigs_li/<key>/full.webp`. The first anchors (Billman, Inquisitor, Ironwarden as they were) were beaten by their own redrawn versions: independent graders put them between B and A- beside the new set |
| Cards | Ironbound; the Billman's Long Reach, Hauled to Judgement, Overswing, Hook the Knee |
| Backgrounds | The Smithy room and the Smithy's shop panel (A-, 2026-12-23). Fight rooms: `foundry_floor` had A- that day, but its near layer was drawn again on 2026-12-30: grade it again before using it |
| Events | `garden_grafting_bench`, `mire_hags_washing` (A- in every picture, report F). Newest grades: `python3 tools/art/events/kit2/grades.py` on `sharp-4k` |
| Screens | A short deck opened in a fight (A-, reports K and L) |
| Animation | The Clock Sentry's great blow (Tock) and the Billman's blows (A-, `docs/ANIMATION_HANDOFF.md` on `motion-revamp`) |
| Effects, room movement | none at A- yet: hold them against the real thing (real water, real fire) and the three looks of section 0. The first to pass is the anchor |

## 2. The redraw test decides the grade (Cole, 2026-12-22)
Ask: **if I drew this again today from the same description, how would it look different?** Write the list of changes
first, honestly, as if the drawing did not exist yet: stance, silhouette, anatomy, clothes, gear, idea, finish. Then
grade by how much of the picture the list would change. The list is also the work order.

| Grade | What a redraw would change |
|---|---|
| **A** | One small thing, and the drawing is ahead of the anchors. Rare. |
| **A-** | **The pass mark.** One or two touch-ups and no fault (section 0). Stance, build, clothes and idea would all be kept. |
| **B+** | One part is wrong: an arm, a face, a material. The rest would be kept as it is. **Does not pass.** |
| **B** | Several parts, but the same stance and idea. |
| **B-** | The stance or the build of the body as well: most of it is redrawn over the same idea. |
| **C** | Nearly everything. Only the description survives. |
| **D** | It is broken: it reads as another thing, or an unfinished end shows. |

**Nothing is perfect (Cole, 2026-12-22).** Not one character or place in the game is finished beyond improving, the anchors
included. An empty list is not an answer: every grade names at least one change. The pass mark says how a piece is
improved, not whether it is:
- **At or above it:** the small changes on its list are made, and the rest is kept.
- **Below it:** it is redrawn, or the failing parts are, until it passes.

## 3. The six axes: where to look when writing the list
They check the redraw test and name the fault; they do not replace it. Each is marked **+1** (past the anchor), **0** (level), **-1** (a step behind) or **-2** (another generation).

| Axis | Characters | Backgrounds |
|---|---|---|
| **Form** | Limbs, body and gear have real volume; joints and taper are anatomical; no tubes, eggs or slabs | Things have thickness and a far side; no flat cut-outs, bare rectangles or ellipses |
| **Material** | Mail, cloth, skin, wood and iron each behave and wear like themselves | Stone, ice, wood, soil and water each behave like themselves; no stamped or tiled repeats |
| **Construction** | Everything is held, worn, strapped or standing where it really would be | Everything stands on the ground, is held up, and is hidden by what is nearer |
| **Detail** | Second and third looks find something: repairs, tools, wear, small stories | The same: the place is lived in, used or ruined by something, and no large area is empty |
| **Character** | Silhouette, stance and idea belong to this one creature | This is one particular place with one light and a way for the eye to travel, not a backdrop |
| **Finish** | Edges, ink weight, value range and lighting match the anchor | The same, and the fighters stand clear of it |

If the marks and the redraw test disagree by more than one step, look again: usually the list was not honest.

## 4. Caps: one of these limits the grade whatever the marks say
- **D:** reads as something else at the size it is played; an unfinished end or cut-off edge shows; a part floats, clips
  or is missing; it carries a hate symbol; it mirrors **American slavery or lynching directly** (see below).
  The first of these is about the piece itself or its main thing. **One small object in it that misreads is one fault** (Cole, 2027-01-01): it keeps
  the piece below A-, and no lower than its other faults do.
- **C:** a flat single-colour shape or bare primitive over about a tenth of the picture; a cartoon face or eye.
- **B:** the same drawing repeated side by side; a ring or oval that reads as an eye by accident; a hard ruled floor edge.

**What the content cap means (Cole, 2026-12-22).** The world is gritty and savage. Overworked people, chains, whips,
gibbets, hanging bodies, cruelty and some crudeness fit it and are **not** faults. Avoid only what a modern viewer
would tie straight to the enslavement or lynching of African Americans: a dark-skinned figure with a rope round the
neck, collared or caged and called a slave, or carrying a white master.

## 5. How a grade is given
1. **Same size, same ground.** Characters on one mid grey at one height, rooms at one width. Look at full size, then at
   the size it is played.
2. **Blind.** Pieces are shuffled and numbered with the anchors mixed in unmarked. The grader is not the one who drew them
   and is not told which are new.
3. **The anchors check the grader.** Each anchor must come back A-, A or, once, B+. If one does not, the whole sheet is thrown
   out and graded again.
4. **Written down:** the redraw list, the six marks, any cap, and the one fault to fix first, saying where it is.
5. **A fix is graded again blind.** "I changed the code" is not a grade. Past eight attempts it goes to Cole.
