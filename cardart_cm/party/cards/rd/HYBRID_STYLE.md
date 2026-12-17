# Ostium card art: the hybrid style

The hybrid style is the one Cole chose on 2026-12-08. It takes its camera, poses and effects from the gritty redesign, draws the heroes and objects with the game's own drawings, and shows every enemy as the same faceless silhouette.

Every rule below is enforced or defaulted in `rd/hy.js`. A card file only says what is particular to that card: the hero's pose, which object, which verb, and where the act lands. If a card seems to need to break a rule, change the rule here and in `hy.js` first, never in one card.

## 1. The frame

- The card is 1120 x 612. The game shows only the middle band, y 50 to 562 (the window, 168:86). Nothing that matters goes outside the window.
- **One subject per card.** The subject is the hero doing the act, or the object doing its verb.
- **One act per card,** and it reads left to right. The hero or source sits in the left half (its centre at x 250 to 520). The act travels right. The **landing point** (impact, target, where the pour falls) sits at x 680 to 1000, y 150 to 480.
- **Camera tilt** follows the card type, on top of the pose:
  - attack: +2 to +8 degrees (default +4), leaning into the act;
  - guard (skill): -5 to 0 degrees (default -3), braced;
  - everything else (power): -2 to +2 degrees (default 0).
  - The tilt goes on the hero, never on the background. `hy.hero` clamps a tilt outside its range and logs it.

## 2. Light and colour

- **One light.** The background's glow sits on the landing point. Nothing else glows except the effect itself and the subject's halo.
- **Palette by rule** (`hy.courseOf`, `hy.palOf`), in this order:
  1. an element card takes its element's palette;
  2. a physical card that applies an element takes that element's (Arc Cut is lightning, Rimed Mace is frost);
  3. an attuned card shows water, the Elementalist's default ink, unless its file names another element;
  4. any other physical card takes its type's: attack is oxblood, guard is verdigris, power is tallow-gold.
  A card never picks colours by hand.
- **The gritty grade is always on** (`RD_STYLE=grit`): desaturated sepia, grime, a rough ink line, stains, scratches, and a dark border at about 50%.
- **Value order,** from brightest to darkest: the effect's core, the subject, the background light, the background, the foes. The subject always carries the `fig` halo. Foes never do.

## 3. Heroes

- **Always the game's hero figures** (`hy.hero` / `rigFig`), in a pose made for the card. Never a redrawn hero.
- **Scale:** the figure's visible part fills 70 to 110% of the window's height. Feet and the back leg may leave the frame. The head and the acting hand may not.
- **The pose shows the act at its peak,** not before or after: the blade at full reach, the throw just released, the mace at the moment of the hit, the shield set.
- **Props:** the hand's own prop stays unless the card's object replaces it. A held object is the game's object model, placed in the grip.
- **No face is ever covered** by an effect, a foe or a prop.

## 4. Foes

- **Every enemy is a silhouette from `hy.foe`.** They are never the game's enemy sprites and never a named monster. The foe is an ambiguous stand-in.
- **The silhouette:**
  - a hooded, cloaked figure with a ragged hem, filled with the palette's darkest tone;
  - a thin rim of the light colour on it (3 px at 55%);
  - two small eyes in the light colour;
  - no face, no costume detail, no texture of its own.
- **Poses**, chosen to answer the act: `stand`, `strike` (an arm raised with a cleaver), `chop` (the cleaver driven forward and down), `hack` (the cleaver coming down from above onto a guard held high), `recoil` (struck back, leaning away), `doubled` (bent over a hurt), `pulled` (pitched forward toward the hero), `cower` (hands to the hood), `kneel` (down on one knee).
- **Facing:** foes face the act that lands on them: left, toward the hero, on hero cards; toward the object on object cards (a foe left of the object is mirrored).
- **Arms** show only when the pose needs them: the cleaver arm in `strike`, `chop` and `hack`, hands to the hood in `cower`, the trailing arm in `pulled`. Every other pose is the bare cloak and hood. Arms that wave about read as ears or as comedy.
- **Count and size:**
  - at most three foes;
  - each 330 to 560 px tall (`hy.foeAt` with `fit` sizes it to meet the weapon), never taller than the hero on the same card;
  - a second or third foe is smaller and further back (darker, 85% size, set back up the card).
- **Foes may be cut by the right edge or by the effect, but their head and eyes stay visible.** `hy.foe` logs a head outside x 70 to 1050, y 80 to 540.
- **Colour:** the palette's darkest tone, a little of its field colour in it; a rim of the light colour at 60% (30% for a foe further back); eyes of the light colour.

## 5. Objects

- **Always the game's object model** (`rd/objcut.js` cuts it out of the current pipeline with its own effects). Never a hand-drawn object.
- **Scale:** the longest side is 380 to 600 px, and the whole object is inside the window unless its verb throws it off an edge.
- **Every object does one verb** from this list, using the template of the same name in `hy.js`:
  - **thrown:** in flight, turned 30 to 70 degrees, with speed streaks and a faint after-image behind it, landing in the effect at the landing point;
  - **shatter:** breaking apart, with the effect bursting out from its middle, crack lines across it and shards ringing it;
  - **crash:** coming down, with a floor line, cracks running from the point of contact, slabs and grit thrown up;
  - **ring:** swinging, with sound rings off it and a smear along the swing;
  - **pour:** tipped, its contents running in a stream (the element's own stroke) to the landing point;
  - **rise:** lifted up, with motes and light rising round it and a glow beneath;
  - **ward:** standing guard, with a ward ring round it and incoming streaks breaking on the ring in small bursts;
  - **swing:** on its chain or haft round a pivot, with thin speed arcs behind it and an optional wake (smoke, a spark). The chain is drawn to the object's top unless the model has its own (the Thurible).
- **Foes appear on object cards only when the verb lands on someone** (thrown, pour, shatter at their feet, ring). They then follow the foe rules.

## 6. Effects

- **Elements are drawn for the moment, never stamped** (Cole, 2026-12-08). `rd/elem.js` builds each one from the act's own geometry; nothing repeats one picture along a path. Four calls, all through `hy`:
  - `hy.stream(C, el, pts, w)`: the element travelling: one continuous body from the source to the end. Fire is a jet widening from the hand with tongues peeling back off its top, a hot core and smoke behind; water a rope thinning and shedding drops; frost a crystalline lance with forward-raked spikes and mist; lightning a channel torn jagged along the course with forks thrown forward; the void a black seam widest in the middle with lit lips and the air's grit drawn in; toxin a fume swelling as it goes and dripping.
  - `hy.hit(C, p, R, dir, { on: foe })`: where it lands, shaped by the direction it came from: flames driven along the blow, jets of water fanned forward and curving down into beads, crystals growing out of the struck side, forks earthing out of the contact, a rift torn square across the blow, a cloud billowing up off it. A physical blow is the gritty ink-spray burst.
  - Passing `on: foe` makes the element take hold of that foe's silhouette: fire licking its shoulders, rime crusting its front, arcs crawling its outline, water running off it, a fume round it, its edge coming apart into motes for the void. Nothing is drawn on the hood, so the eyes stay readable, and the void never punches holes in a foe (holes read as more eyes).
  - `hy.fall(C, el, box, n)`: the element coming down over an area (hail, falling sparks).
- **One main effect per card,** with radius 100 to 200 at the landing point. At most one secondary effect, at most half its size: the stream that carries it, a wake, a fall.
- **Equal size across elements.** `hy.hit` scales each element so they look the same size at the same radius: lightning 0.7; fire and frost 0.8 and 0.9; water 1.0; toxin 0.9; the void 0.8; the ink burst 0.85. Never pass a bigger radius to make up for it.
- **No effect covers a face or a whole foe head.** Land it on the chest, the shoulder or the weapon's contact point; when the act comes from above (Hailstone, Severance, Cold Star) put the foe beside the line of it, or down on one knee under it.
- **Swings** leave the dry-brush smear. **Speed** is shown with streaks, at most 14 per card and always behind the motion.
- **No comic shapes:** no star bursts, no sunburst rays, no white outlines round effects.
- **The core of the effect is the brightest thing on the card;** its outer form carries the same rough ink line as everything else.

## 7. Logic: every card has to make physical sense

The general principles are in `art/party/LOGIC_PASS.md` (the logic pass): model the motion and choose the frame; bodies move as bodies do; tools behave as what they are; every act runs as a chain of source, path, contact and reaction; attachments ride their bone; prove a shared change before rolling it out. What follows applies them to the hybrid cards. `hy.hero(..., { act, weapon })` runs the measurable ones: extension on a strike, a blunt weapon held upright and cocked, a blade in line on a thrust.

A card that looks good but couldn't happen is wrong (Cole, 2026-12-08, on Hailstone's mace). Check each of these before anything else:

- **Grip and arc.** A weapon leaves the fist the way a hand can hold it, and it lands where the arm's swing would carry it. A mace or blade continues the line of the forearm, or bends off it at the wrist by no more than about 50 degrees. So the head lands level with the fist or the forearm's line, never well below it: a raised fist with the head dropped to the foe's waist is a broken wrist (Cole, 2026-12-08). Move the foe to meet the weapon, not the weapon to meet the foe. A mace or hammer is always held upright and swung with the arm; it never swings inverted, head below the fist.
- **Trails follow the swing.** An elemental trail or smear behind a swung weapon traces the arc its head travelled to reach the hit (`hy.swingArc`), not a straight line or a path the weapon never took. It never points back past the arm, and the fist never wraps the head end.
- **Contact.** What lands, lands on something. The weapon's head, the blade's point, the door's face or the effect's root touches the foe at the hit point. `hy.hit` logs a hit that lands in the air when it is given `on: foe`. Use `hy.foeAt(C, pose, part, point)` to put the foe's head, chest, front, hand or blade exactly where the act needs it, rather than guessing a position.
- **One moment.** The weapon, the smear and the hit agree. A smear ends at the weapon's head or point, never somewhere the weapon isn't. A cut mark lies along the smear. A blade held high doesn't land a hit at the waist.
- **The face stays clear.** The rigs draw the near arm over the head, so any near arm raised to head height hides the face. `hy.hero` logs an arm that crosses the face. The Bulwark's mace arm must go up past the helm (`upperarm_n` -165 to -175, `forearm_n` 50 to 60), not across it.
- **Cause and source.** An effect starts at its source: the hand, the blade's point, the flask's mouth, the raven's beak. A thrown thing doesn't fly with what it rests on (the Raven stays on its perch). A falling thing falls onto something.
- **The picture follows the card** (LOGIC_PASS §4). Damage shows a blow landing, no damage shows none, and a drain runs from the foe into the hand. The composers enforce it from the card's effects, whatever the art route says.
- **Guards show their blow.** Every guard, hero or object, draws a foe bringing a cleaver down (`hack`) onto the guard: the door's edge a hand below the rim, the rapier's forte, or the ward's leading curve at shoulder height and well clear of the face. `foeAt(..., { fit: true })` solves the foe's height so the cleaver meets the contact.
- **Long objects work from their working end.** In `hy_objects.js`, ladles, spoons and sprinklers pour from the bowl or head; bottles and droppers from the neck; lamps, horns, pipes and feathers send from the narrow end, aimed at the foe; shears lead with the blades.
- **The foe answers the act.** Its pose is the one that act would cause: struck back (`recoil`), cut down (`kneel`), dragged (`pulled`), deafened or soaked (`cower`), struck in the gut (`doubled`). An attacking foe (`strike`, `chop`) reaches what it attacks: the cleaver comes down on the door's edge.

## 8. Hero rigs: what the angles do

The six rigs do not share arm conventions; these are the ones tried so far (degrees, `upperarm` / `forearm`):

- **Duelist:** the blade's angle is the torso plus `upperarm_n`: a level blade needs the two to add up to about -31 (the Lunge is torso 35, `upperarm_n` -66; with torso 10 use -42). A rising cut ends with the blade up and right at about -92 with torso 20.
- **Bulwark (Cole, 2026-12-08):** a mace blow at the moment of impact is struck the way a real one-handed blow lands: the body upright, only just leaning into it (`torso` 6, tilt 2, figure scale 1.18 so he stands tall in the card); the arm driven out straight from the shoulder for leverage, at about shoulder height (`upperarm_n` -96, `forearm_n` 100 straightens the elbow; the arm's angle is relative to the torso, so if the lean changes, change `upperarm_n` by the same amount to keep the arm where it is); the wrist cocked so the haft rises forward from the fist and the head sits above the fist and the elbow (`hand_n` 4 to 10, about 35 degrees above the forearm). A mace is never swung inverted. The head lands on top of the foe's hood: `hy.foeAt(C, pose, 'head', [head[0] + 30 to 34, head[1] + 60 to 74], { feet: 612, fit: true })`, with the hit sprayed upward. A trail or smear follows the head's path down from above as the elbow and wrist snap through: `hy.swingArc(R.J('forearm_n'), head, 75 to 80)`. Arms bent with the fist tucked at the chest read as scrunched and weak; never use them for a blow.
- **Elementalist:** the book is held in front of the face at rest, so drop it (`upperarm_f` 60) or hide it. The near hand reaches forward clear of the face at -42 / 46. Any higher and the arm crosses the face.
- **Alchemist:** the flask hand is by the face at rest; pour forward at -100 / -10, `hand_n` 60.
- **Oracle:** hide `hourglass` and `robe_front` when the far arm moves. Palm forward at `upperarm_f` -84; hand raised at -150.
- **Hexweaver:** the near arm forward level at 20 / 0; pin over poppet at `upperarm_n` 0, `upperarm_f` 40 / -30.

`rd/cards/_probe__hy.js` draws any rig in five poses side by side (PROBE_CLS, PROBE_POSES) to try new angles before using them on a card.

## 9. Checks for every card

1. Look at it at full size: the subject, the act and the landing point are all readable, and no face is covered.
2. Look at it at 170 px wide (game size): it still reads as the card's name in one glance.
3. Look at the batch side by side:
   - the same tilt, scale and light rules show across it;
   - no card is brighter or busier than the rest;
   - the foes look like one family.
4. Name test: if the act does not say the card's name, change the act, not the style. If no act can say it, flag the name (see dynamic-art-trial.md).
