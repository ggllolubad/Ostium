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
