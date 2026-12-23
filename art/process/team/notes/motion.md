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

# Day shift, 2026-12-23 (foefixA): Drowned, Foundry, Baths, Pits, Mire
Tools: `python3 /home/claude/team/pz.py -s 0.8 <key> ...` every clip at its worst frame from the work tree, no import, about 3 s a foe. `python3 /home/claude/team/take.py <key> ...` puts a
GitHub final together whole (a hand-over holds only CHANGED files: after a local cut the rest in your tree are drafts; mixed rigs look like missing rims).
## Why elbows tore
side(J, d, r) ends a piece in a half round past the joint. r must be HALF THE LIMB'S WIDTH there. limb2 uses 1.5 times that: two square corners at every sharp bend. `kit_foefix.limbR` = limb2
with the right cut, a soft root (o.root) and an inner outline that turns where the two halves meet (a sharply bent arm drew a loop across itself). Used by Smith, Talos, Arc Smith, Nymph, Lapdog, Miner, Burner, Boy, Tender, Wire Drawer.
## New set keys (scripts/motion_player.gd)
floor_free [bones left alone at the floor], kneels (no sinking pelvis), no_lean (something on wheels stands beside it), tips {prop: working end}, tether {chain: {to, end}} (made fast at both ends),
clip key off_floor (a hovering foe lands when it dies). dyn "plumb" for kettles, "upright"-like springs for flames. A pole that would pierce the floor takes the nearest turn that clears it and keeps to that side.
## Cured
Warden's kelp and Tender's kettle hang; Burner's flame burns upright (own bone); Hurrier's tub stays level and chained; Anchor Brute's chain passes behind his chest; Pit Boy keeps his sack;
Dray Horse's forelegs (cut across the bend, a folded limb must be: square to the forearm the hoof fell on both sides and flew off in shards); Bellringer's rope; Flier family lands; Abbess, Wire Drawer, Guild Warden sets.
## Still left (small)
Grasping Deep: the arm's cut end shows under the slabs in strike and hit (starting the arm higher tears its base: tried, taken back). Slag Slave: hand chain dips through the floor in heavy, strike, death.
Powder Ogre: a smaller lump of the far thigh behind the shorts in stride. Anchor Brute: wrist skin behind the fist in heavy. Guild Warden: rod's butt a few px under the floor in death.

# Day shift, 2026-12-23 (motionB): Mire, Baths, Pits, Coast
Tools: `/home/claude/team/poses` pose sheets without the play copy. A test project must hold COPIES: a link into assets/art and `--import` rewrites every .import file there.
## New set keys (all off unless a set names them)
weapon "n"/"f" (which hand strikes), upright [props that never turn over], wrist / dip (most degrees the wrist breaks / the head drops), stiff_legs, planted {staff: [footx, footy]} with lift_in [clips],
dyn "plumb" (hangs down, lags, settles) and "upright" (flames). Base foe_grip_twohand: both hands stay on the haft. A bone in dyn may be called "keys" (the loader took it for a clip: Clock Sentry had no set).
## Drawing help: art/party/worlds/kit_motionB.js
wrapFist (fist round a thick shaft), emptySkin, clothArm (sleeve with an elbow), foldSleeve (hard-folded sleeve).
## Lessons
Only what hangs is plumb: a whistle in the fist is rigid, its chain hangs. What is strapped to a shin belongs to the shin; only the tip stands on the ground. What hangs needs a bone of its own, or no set can help it.
Headless tests return 0 with a SCRIPT ERROR in the log: grep for it.
## Still left (small)
Lantern Cow: rope end a few px under the floor in death, heavy, sweep. Owner: lamp tips and dips in both_hands and death. Canary Priest: thin light seam at the back of the waist, cage before the face in hit_heavy.
Scalded Attendant: far hand leaves the towels in death. Frog Catcher: drips under the floor in death. Sin-Eater: cape stands up a little in death.

# Late shift, 2026-12-23 (motionC): deaths, strikes, held things
Tools: `team/tmp/motionC/reg.py` compares every rig's poses before and after a change to a shared set or the engine (numbers, not pictures): only the foes you meant may differ.
## New set keys (scripts/motion_player.gd, all off unless a set names them)
hauls {hook: load} (the load drags along the floor behind the hook), belly (how far the trunk may sink) with the key `drop` 0..1 (a beast goes down on folding legs), key groups fore, hind, tail_fall,
clip lift [legs the clip moves itself], clip foot_to {thigh: [dx, dy]} (a foot that stands on something higher than the floor), clip free (idle's planted legs let go), grip `at` [x, y],
to_top {layer: [y, height]} (chains, thread or web repeated up past the top of the screen; bone_rig.gd). foe_beast's death is a real collapse now for every four-legged foe.
## Drawing help
kit_motionB.steady(kit): kit_forge2.bronze() rolled other dice in every light pass, so its patina moved and left dark blotches when lit (Owner, Crucible, Talos, Bronze Automaton). Wrap the kit in steady() for any new bronze.
## Lessons
A clip name and a set option share one name space: "drag" as an option broke a foe with a clip called "drag". Measure a belly from the trunk's bones only, never from what hangs on it.
What is held lies in the hand's layer order: a beetle on the wrist must be a child of the hand. Strand_wife and wind_seller take about two hours to render (kit_rime2.relief): queue them alone.
## Still left (small)
Dead Cart: the reaching hands are tiny. Truffle Boar and Antlered Mother: head or hind legs a little low in death. Void Mammoth hardly sinks. Salamander's tail stays curled. Dray Horse's shaft rears with him.
Crucible: pourers' feet touch the floor line in death. Stilt Hall: the ladder grazes the floor for a few frames as it falls. Strand-Wife: strands kink at the old cut. Owner hardly dies: his body only sways.

# Evening, 2026-12-23 (motionC): White Silence, Spire, Plague Road, heavy deaths
## Where a set comes from now
`tools/anim/hand/*.py` are the sources of the sets corrected by hand (foefixD's are fleet_rime.py); hand/dsl.py explains the language. `tools/anim/by_hand.txt` names every set the generators must leave alone:
before it, one run of ruler_motions.py or foe_motions.py undid 53 sets. Mended a set by hand? Add its name there.
## Lessons
A rig of several figures (crew): the player adds a clip's shifts `s` once for the whole and once for each figure, so write them n+1 times smaller (`crewed()` in heavy_deaths.py).
`belly` must be measured where the hair ends, not the body (Void Mammoth). `floor_props` lifts a trunk or a head like a held pole: name such bones in floor_free.
An open mouth in profile is a black slug: `kit_motionC.lips()` gives it lips, teeth, tongue. `kit_motionC.still(f, G)` does for kit_silenceB / kit_spireB objects what steady() does for a kit: check a new figure under all lights with rng.js.
## Still left (small)
Void Mammoth sinks to his knees, not onto his belly (hair would go through the floor). Cold Star's death is only a squash. Salamander sinks little: he lies already. Walrus: a small notch at the nape when the head is down.
Figures drawn on kit_silenceB, kit_silenceA and kit_spireB but not wrapped (Drum-Seer, Voiceless Chief, Ice-Fisher, Patroness and others) may differ between light passes: not checked.
