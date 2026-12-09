# The logic pass

The logic pass is Cole's name for checking that a picture could actually happen. It sits apart from the style review: a card or figure can match the style perfectly and still be wrong, for example a mace held at an angle no wrist allows. Every card, figure, pose, prop and animation still passes the logic pass before Cole sees it.

The principles below came from what Cole caught on 2026-12-08:

- Hailstone's mace hit below where the arm could carry it.
- The fixes that followed scrunched the arm and inverted the mace.
- The Bulwark's pauldron sat off his arm's axis, and the first fix guessed at the fault and broke something else.

They apply to all game art, not only to cards. The detailed figure checks in `LOGIC_CHECKLIST.md` (head and neck, grips, weight, contact, facing) are part of the pass. `rd/HYBRID_STYLE.md` §7 applies all of this to the hybrid cards.

## 1. Model the motion, then choose the frame

A still is one frame of a real movement, so work out the whole movement first:

1. **Wind-up:** the weapon is cocked or the body is loaded.
2. **Drive:** the big joints lead, the small ones follow: hips, then shoulder, then elbow, then wrist.
3. **Contact:** where the head, point, hand or effect meets its target.
4. **Follow-through:** what carries on after contact.

Pick the frame that tells the card, usually contact. Then put the target where the motion arrives. Never bend the actor to meet a target that is already in place. If the target is in the wrong place, move the target.

## 2. Bodies move the way bodies move

- **Strikes land with leverage:** the arm is near full extension at contact, the weight is on the front foot, and the torso leans or turns into the blow. A tucked arm and a fist held at the chest read as weak or scrunched. Use them only for guarding, carrying or bracing.
- **Joints stay inside their range:**
  - A wrist bends off the forearm by about 50 degrees at most at contact. A cocked wrist (radial deviation) lifts a weapon's head.
  - Elbows and knees bend one way only.
  - The head sits over the neck, and the neck over the spine.
- **Every part of a figure agrees on the same moment.** A raised arm belongs to a wind-up, and a hit in that same frame is a contradiction.

## 3. Tools behave like the things they are

- **Blunt weapons** (maces, hammers, flails) are held upright: the head sits above the fist and is swung with the arm. They are never swung inverted, with the head below the hand.
- **Blades** continue the line of the forearm for a thrust. For a cut they meet the target edge-on at the end of the arc.
- **Hafts and grips:**
  - A haft passes through the fist, close to square to the forearm.
  - A held point never runs through the holder's own arm.
- **Things that move follow physics:**
  - Thrown things leave along the line of the arm and fly on an arc.
  - Poured things fall under gravity from the spout.
  - Swung things on chains hang from their pivot.
  - Heavy things rest on something and pull on whatever holds them.
- **Object faces:** an object that is worked on (a book, flask, mirror or map) faces its user, not the camera.
- **Long tools work from their working end.** A ladle or spoon pours from its bowl, a bottle or cruet from its neck, a lamp sends its flame from its spout, a sprinkler or brush from its bushy end, and shears, knives and swords lead with the blade. Measured ends can lie: a hollow finger loop measures thinner than a blade. Check which end is which before aiming it.
- **Names are not natures.** A word match is only a guess at what an object does. Bellows are not a bell, an inkhorn is not a horn, and a bulrush does not bind anyone. Check the object itself.
- **Contents are what the card says.** A bleeding card pours blood. A card of an element pours that element.

## 4. Every act is a chain: source, path, contact, reaction

- **Source:** every effect starts where it is made. That might be the hand, the blade's point, the flask's mouth, the bell's lip or the raven's beak.
- **Path:** the trail shows the path actually travelled.
  - A swing leaves an arc around its pivot.
  - A throw leaves a parabola.
  - A thrust or bolt goes in a straight line.
  - A pour falls under gravity.
  - A trail never takes a path the weapon could not take, and never runs straight when the motion curved.
- **Contact:** what lands, lands on something, with no gap, no hit in the air, and no overlap through the target.
- **Both parts meet.** When one thing is placed to meet another, it meets it on both axes. Solving only the position across and leaving the height to chance puts a cleaver above the blade it is meant to strike.
- **Reaction:** the struck answers the force. A blow from the left knocks the target back to the right. A blow from above drives it down. A sound makes it cover its head. A pull makes it stumble forward.

### The picture follows what the card does

- **A card that deals damage shows the blow landing.** A card that deals none shows no blow: a guard, a held course, an object rising. A card whose art is a defensive move (a slip, a step) but that deals damage still shows the hit.
- **A guard shows the blow it stops.** Show the attacker, its weapon meeting the guard, and the contact on the guard itself: a door's edge, a parrying blade or a ward's curve. A ward with bursts and no attacker is an effect without a source. A parry is taken on the forte, the strong half of the blade near the hilt.
- **Taking from a foe runs backwards.** A card that drains or draws something out of a foe shows it leaving the foe where it is torn out and running into the open hand.
- **A held course is a glow, not a burst.** A burst means something was struck. A power gathered and held, with nothing struck, glows.

## 5. Armour and attachments ride their bone

- A plate, pauldron, strap, scabbard or held prop is bound to the bone it is attached to in life. It sits on that bone's own axis, centred on its midline.
- Check the attachment at rest and at both extremes of every pose and animation clip. A fault that hides at rest shows at full stretch.
- When something looks slightly off, find out what is actually wrong before changing anything. An attachment can be:
  - on the wrong bone,
  - at the wrong angle,
  - at the wrong offset.

  Measure it against its bone: the angle and the midline.

## 6. Readability serves the logic

- The face (the eyes or visor) and the contact point stay visible. An effect never hides the cause it comes from.
- When an effect crowds the face, move the contact point, not the effect's size. Effects keep their minimum size.
- One act per picture, read in the order source, path, contact, reaction. Left to right is the default.
- If a pose fights the drawing (an arm that must cross the face, a prop that will not sit right), treat the drawing as a bug to fix. Never treat it as a constraint to design around.

## 7. Changing art safely

- **Change only what was asked.** When moving one joint moves others, compensate so the rest stays put. For example, if the torso tilts, take the same angle off the upper arm, so the arm stays at the angle it was.
- **Prove a shared change before rolling it out.** Show one before-and-after example, at rest and at the extremes, in the game and on a card. Roll a change to a rig, a kit or a template out everywhere only after that example is approved.
- **Every lesson becomes a check.** Where a principle can be measured, it becomes an automatic check that logs its failures, so the same mistake cannot pass twice. The checks that exist now are listed below. A principle that cannot be measured stays on the checklist for the visual pass.

## The checks that run now

**`rd/hy.js` (hybrid cards)**

| Check | Logs when |
|---|---|
| Head in window | The head is not wholly inside the window. |
| Arm across the face | A near arm crosses the eyes' band. |
| Hit lands on its foe | A hit given `on: foe` lands in the air. |
| Foe head visible | The foe's head is outside the window. |
| Effect size | An effect is outside the size range. |
| Tilt | The tilt is outside the card type's range. |
| Wrist bend | The wrist bend on a held weapon is beyond 60 degrees. |
| Blunt weapon upright | A blunt weapon's head is below the fist (inverted). |
| Strike extension | A strike's elbow is bent more than 45 degrees at contact. |
| Trail start | A trail starts away from its source. |
| Joint ranges | An elbow, knee, shoulder, hip, neck, waist or ankle is outside its range, measured against the rig's own rest pose. |
| Foe size | A foe placed to meet a contact point would be outside its height range, which means the contact is too high or too low for a body to reach. |

**`rd/hy_heroes.js` and `rd/hy_objects.js` (the composers):** the picture follows the card. A card that deals damage to a foe is never drawn with a guard or a taunt; a card that deals none is never drawn landing a blow; a card that takes from a foe draws it back into the hand.

**`cards/checks.js` (the shipped card pipeline):** pose, frame and cue checks, L1 to L75 in `tools/art/cards/LESSONS.md`.

**`art/party/LOGIC_CHECKLIST.md`:** the figure audit, filled in per figure.

## The pass, in order

1. **Motion:** name the movement and the frame. Is this the contact frame of a real motion?
2. **Body:** extension, joint ranges, weight, and head over neck.
3. **Tool:** grip, orientation, and the tool's physics.
4. **Chain:** source, path, contact, reaction.
5. **Attachments:** each one on its bone and axis, at rest and at the extremes.
6. **Read:** the face, the contact point and one act are visible, at full size and at game size (170 px).
7. **Scope:** only what was asked changed, and the change was shown before it was rolled out.
