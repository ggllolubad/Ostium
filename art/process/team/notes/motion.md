# Figures redrawn on 2026-12-22/23, seen in the poses their motions really reach (motion)
Tools: tmp/motion/pose2.py <out> <key> [clip:frame ...] draws the rig from the game's own frames (dumped headless by play/tests/motion_dump.gd,
no rendering, seconds per figure). tmp/motion/post.py --write <key> repairs doubled limb art and inks the joints of pictures already in the game.

## Cured for everyone (engine and tools, shipped)
- jaw: positive = open. Dray Horse, Eel-kin, Glacier Wolverine, Plague Wolf and about 27 other beasts bit with the lower jaw through the snout.
- jaw as a floor prop turned up through the head in death: the head now rests on it.
- robes to the floor: Weeping Nun (shin beside her), Old Sexton (leg wraps in front of the robe), Nail-Wife, Abbess, Recording Angel.
- far hand's fingers drawn over the body while the arm is behind it: Hookline Fisher, Guild Warden, Choirboy.
- cope: Abbess of Salt, Unburnt Inquisitor (flew out 48 degrees like a plank).
- uninked cut edge at every bent elbow and knee: tools/art/joint_rims.py (figures_dense --redrawn runs it).
- haunch in two layers (leg_xx_1 and _2), 45 to 80 per cent doubled: Eel-kin, Dray Horse, Glacier Wolverine, Hearth Cat, Magma Hound.
## Single figures
- Drowned King: backhand, long backhand and decree foot first (sceptre). Sets checked: head first now. sweep/heavy/strike of the archetype never play (all his moves are named).
- Weeping Nun: rosary hangs, tears fall plumb, drips off (18_tears, script).
- Grasping Deep: chain fast at both ends swung loose. Steam Wraith, Mould-Sitter: floor and plinth tipped with the lean: rooted set.
- Arc-Smith: apron strap stood off his shoulder in death: bib on torso (script; render queued). Shadow on `rod` was foundryA's repair.
- Bell-Ringer: rope from hand to coil broke at every arm swing: both ends hang free (script; render queued).
- Glacier Wolverine: hole at both front elbows (overlap 24-30 px on a 100 px limb): 50-62 (script; render queued).
## Left (small)
- Bloated, Pearl Diver, Slag Slave: weight or chain dips into the floor in death. Nail-Wife: knee out of her skirt in death.
- Anchor Brute, heavy: the wrist's skin shows about 30 px behind the fist for three frames.
- Hookline Fisher: line and hook are stiff with the rod in the two swings.
- Slag Slave: the chain from hand to collar ends in the air when the arm swings (reads as a loose chain).
Not faulty: keepers (small angles), folk (walk, sweep), Tidewarden, Anvil Titan, Talos, Storm-Catcher, Coke-Heaver, Sparkblind Smith, Siren,
Salamander, Rimeburnt Thrall, Crypt Rats (both), Wreck Crab, Blight Snails, Best Families, Firstbreaker, Simmering Matron, Stilt Hall.
## poseA, 2026-12-23 afternoon
- Single figures' own sets go in tools/anim/pose_fixes_<you>.py; tools/anim/late.py runs all of them after foe_motions, ruler_motions and sky_motions, so a later run of a generator does not undo them.
- Two halves of one tool (shears): the far half is a child of the near half at the bolt, and the far hand holds it with "grips". Then it opens and shuts by one key.
- Deaths of beasts: planted feet keep the last leg bone upright (stumps beside the body). spread_death() in pose_fixes_a.py folds the legs so that knee, hock or hoof keeps to the floor ("free": true, "plant": false).
- A censer or scourge answers a throw late: give it CHAIN (f 9) and key it two frames ahead of the arm (swing()).
- "rest" in an aim holds an arm as drawn: the simplest cure for a carried thing (skep, book). "*bone" in "hide" and "z" (pose_fixes_a.layers) survives a redraw's new layer numbers.
- A held pole or stake that "lets go" near the floor: the floor turns it after the hand took hold. Put it in "floor_free".
- A part cut across a joint must have a round head as wide as the limb (side(..., r)); narrower, a flat corner shows as a loose chip.
- (poseA, second lot) A near sleeve that reads as a shell: `kit_poseA.js setIn` sets it into the coat. Keep `o.neck` within half a shoulder radius of S and `o.nr` near 0.85 of the shoulder radius: further out it draws a second bald bump. What was hidden under the old sleeve shows once the arm lifts: look at strike and heavy after every redraw.
- Ice, drips and steam on a bone that swings turn with it: draw no icicles on arms or weapons; steam gets its own bone with `"dyn": {"steam": "upright"}`.
- Heavy beasts lie down with `lie()` in `tools/anim/pose_fixes_b.py`: last leg bone near its standing direction (100 to 120) keeps a paw flat; 180 turns the claws up. A neck that opens a slit in death: turn it the other way and let the head do the rest.
- Two layers of one dark mass (rat king's mound) must each sit on the bone of what covers them, or the mass stands up behind the heap.
- `hand/dsl.py dump` runs the pose_fixes scripts again for the set it wrote, so later corrections stay on top.
- (poseA, third lot) `tools/anim/pose_fixes_c.py tune()` changes single keys of a clip (own or lent by the base set) and keeps its timing: use it for small faults. A clip that has to let go of planted feet needs `"free": True`; `"plant": False` alone is overruled by the idle. A shift on a crew's pelvis comes out about three times as large. Eels, cords, lamps: dyn `LOOSE` (hangs at once), `plumb` still swings at the blow. In a two-handed set check which arm "w" is; `weapon="n"` turns it round.
- `kit_poseA.js clasp()` draws a hand closed on a bar (back of the hand, or fingertips toward us, called before and after the bar). Fingers that go straight down in front of a shaft read as a rake.
