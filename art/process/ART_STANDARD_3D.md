# What makes a figure A+ (Ostium, 3D art pass)
First written 2026-12-30 from the Bulwark calling and the first Duelists. The maker checks every line before handing over; the grader checks the same lines. How to build: `SOLID_FIGURES.md`. Order of work and rules: `PLAN_3D.md`.

**The bar, in Cole's words (2026-12-30):** "I want to be able to look through them and not pick out any issues." Heroes and paths A+, everything else A.
- **A+**: every line below holds, and an independent grader has nothing left to name.
- **A**: at most one small, optional change is left.
- One line that clearly fails: not an A, however good the rest is.
- Three rounds: build, one complete list mended, close. What is not closed then goes to Cole with a picture (`LESSONS_3D.md`, "Three rounds, not eight").

**What to grade against:** `assets/art/rigs_li/bulwark*` in a real fight, and the four large pictures side by side. Always in a group, never a figure alone.

## 1. The body
- [ ] Each limb is **one mass with one outline**. No string of bulges, no tube. Muscle and armour swell in long, soft curves, a gentle S on each side.
- [ ] **The near arm lies on the body, not in it** (Cole). Only the shoulder joins. The arm's whole inner contour is drawn and it throws its shadow on what it lies on. Check: `armcheck.py`.
- [ ] Shoulder, elbow, wrist, hip, knee and ankle can be pointed at, under clothes too.
- [ ] **Hands make a C** (Cole). From the back or the knuckles: four fingers, no thumb. From the palm: the thumb across the fingers. The grip really closes round the thing held.
- [ ] **Each hand is the hand of its arm** (Cole, 2026-12-31): near arm right, far arm left; thumb on the right side, and an arm that could really turn so.
- [ ] The figure is right **turned round** too (`limbs.py`): arm growing out of the shoulder, bones inside the flesh, forearm about three quarters of the upper arm.
- [ ] Cuff meets glove, sleeve goes into cuff. No skin showing where there should be none. A cuff belongs to the **forearm's** bone: on the hand's it swings loose whenever a wrist turns.
- [ ] **Proportion**: stocky men, but feet, weapons and helms near their real size (Cole, 2026-12-30, shown the Bulwark both ways: "i liked your closer to real sizes example"; and of the hounskull: less forehead and height). Look up or measure the real piece and write its size in the figure's file; go more than about a tenth beyond it only for a reason, and then show Cole a picture of both.
- [ ] He stands: weight on his feet, no stiffness, and a path stands differently from its base.

## 2. What he wears and carries
- [ ] What dangles (sash, pouch, padlock, charm, tassel, scabbard, hem, cape, hair) is its own layer on its own bone, hung from a point that can be seen, and whole behind and at its top, so that it can swing without a gap. Nothing gets bent or stretched.
- [ ] Every piece is the real thing it is based on, and could work: it opens, straps on, hinges, hangs from something you can see. Follow every strap, hook and loop to its end: it goes round a thing that is drawn, and that thing hides its far side.
- [ ] **Shields and weapons face the enemies** (Cole), to the right, turned to us only so far that they still show what they are.
- [ ] Paths of one calling stand differently, each in a way that says who he is (Cole, 2026-12-30). As black shapes without hats, capes and weapons they are still different people.
- [ ] Nothing floats. Straps go over a shoulder and arrive somewhere, belts lie on the cloth and dip, a coil has its loop, thorns grow on a wire.
- [ ] Nothing clips: not at rest, not in any motion.
- [ ] Blades, scabbards and shafts are straight.
- [ ] A hilt, buckle or lock is simple enough to read in a fight. Few bars, all joined.
- [ ] Nothing hides the face, the helm's shape, or the one thing he is known by.

## 3. Stuffs (Cole: each must read as itself, almost to the touch)
| Stuff | It is right when | It is wrong when |
|---|---|---|
| Steel | broad quiet tones, a rolled edge, dents with edges, rust where water sits | flat plastic, a round dent that looks like an eye |
| Mail | rings large enough for a fight, hanging in folds, an uneven hem | noise, bunting |
| Cloth | folds start where it is held, weave only close up, edges have thickness | a stiff bell, a blank tube, even ruled pleats |
| Bandage | narrow turns that slant and cross, each lying on what is under it, down to its lower edge | hoops, a drum, a rim that stands open |
| Leather | wear at creases, toes and edges; seams and stitches | blotches like camouflage |
| Skin | one warm mass, soft shadow, few lines that go round the form | ruled hatching, ticks that look like stitches, sausages |
| Hair and fur | heavy locks that overlap and taper; tone between them, not black | feathers, leaves, a straw broom, a square block |
| Ice and frost | a thin clear crust, thick at the windward edge, crystals of every size in uneven groups | a flat blue strip, a comb, a pill |
| Wood | boards you could count, end grain, splinters where it broke | one brown slab |
| Rope and chain | a twist, links that pass through each other, slack where it hangs | piping |
| Blood | runs down, along an edge, into a seam | round dots, neat bands |

## 4. The drawing
- [ ] No light is drawn into the figure. **The room lights it** (Cole): in a shaft of sun it is bright, in a green hall greenish, in a corner dark.
- [ ] Line weight follows the form. **No bold dark border** (Cole). Every line belongs to an edge, a fold or a mark; no dashes, stubs or scribbles.
- [ ] Middle contrast: heroes a touch down, foes a touch up.
- [ ] No accidental eyes, faces or letters. Nothing looks like something else at fight size.

## 5. Where it is judged
1. Large, on grey: head, hands, every place where two things meet.
2. In a real fight, at the size players see, beside other heroes and a foe.
3. In at least four rooms: green, orange, a pale one, ice blue. Foes also in their own world's rooms.
   The room's colour is on him, and his stuffs are still themselves: steel is steel in a forge, a white shirt is white (Cole, 2026-12-30: "the look of being there without looking weirdly colored"). Strong light makes cloth bright, never white.
4. In every motion, the raised arm and the deepest crouch looked at **large**, not only on the sheet: torn edges, floating cuffs and loose shoulders hide there.
5. In silhouette, beside the rest of its calling.
6. By someone who did not make it, then by Cole, who sees every picture.

## 6. How Cole's notes are used
A note on one figure is a note on all. Mend it in the shared kit (`parts.py`, `people.py`, `rough.py`), add a line here with his words, and build every figure that uses that part again.
