# Building a figure as a solid (from 2026-12-30). Read this before you build one.
**New here? `START_3D.md` first**: set-up, reading order, the whole loop, all tools.
Cole: "I want to do the full 3D turned in 2D space ... flawless work for the heroes. I want to be able to look through them and not pick out any issues." He loves the look of the Bulwark and the Last Bastion (`art/party/solid/bulwark.py`, `last_bastion.py`): they are the model for finish.
Read also: **`ART_STANDARD_3D.md` (the list your figure is graded by; go through it before you hand over)**, `GRADING.md` section 0 (the bar: heroes A+), `HERO_DESIGN_LESSONS.md` (designs, faults that come back; what it says about shading by hand is old), `PLAN_3D.md`.

## What stays and what may change
- **The idea, role, silhouette signature, palette and gear of the hero stay**: players know them, Cole loves the designs. The old drawing (`assets/art/rigs_li/<key>/full.webp`, still the drawing of before) is the blueprint. Whatever does not make sense as a real thing is put right: equipment works, hands grip, joints bend where they bend.
- **Bones stay: names, parents, places** (`data/rigs_li/<key>.json`; canvas px there = rig units x .6: x_unit = px/.6 - 270, y_unit = 790 - py/.6). Another chat makes the motions at the same time. Shoulders, elbows, wrists, hips, knees within some 8 units of the old pivots; which hand holds what stays. A path may stand differently from its base (it should: grading point 7) in lean, head, legs' bend and what the free arm does, as far as the base's motions still work.
- Content: avoid only what mirrors American slavery or lynching directly.

## Space and tools (all in `art/party/solid/`)
- Units: 1 unit = 1/325 m (a man is about 600). x screen right (heroes face +x), y up from the floor, z toward us. A figure facing right shows us its RIGHT side: the near arm (`_n`) is the right one. Turn the body some 25 to 35 degrees toward us (`fwd(yaw)`, `rgt(yaw)`), never flat from the side.
- `solid.py`: sweep, loft, distance fields (`mesh_sdf`, `sd_*`, `smin`), `ss` smoothstep, `spline`. `parts.py`: `Fig` (tube, ball, ring, sdf, sheet, stain), `Limb`, `plate`, `strap`, `buckle`, `knee`, `sabaton`, `fist` (gauntlet on a haft), `cuff`, **`wrap`** (where a band tied round something really lies: always use it for bandages, belts, cords; a guessed distance clips, Cole saw it at once). `people.py`: heads, faces, hair, bare and gloved hands (`grip`), whole and bare arms (`whole_arm`, `bare_arm`), belts and sashes, cloth garments, boots. **`over`**: a strap that goes over a belt and hides its end behind it; `strap` rivets its ends. `rough.py`: fur, chain, thorns, ice. Add shared things there, never change what others call: new function or a new option whose default changes nothing.
- Stuffs (material numbers, `show.py` PAL): 0 skin, 1/7/5 leathers and hide, 8 mail, 10 old wood, 14 bone, 15 black, 17 steel, 18 iron, 19 quilt, 20 linen, 21 red cloth, 22 oak, 23 brass, 24 glow, 25 hemp. New stuffs: a new number at the end of PAL (five tones, light first) and, if it needs its own surface, a line in `pen.c` where the others stand (say so in your report; rebuild: `gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC pen.c -o pen.so -lm`).
- Every `add` takes: `name`, `lw` line weight (1.2 big plates .. .4 rivets), `tb` tone up or down, `tint` variety, `uvs` (weave and hatching run along v), `grp` (parts of one group have no line between them).
- `<hero>.py`: a `make(name)` that returns `G.B.pack()` with `M['ST0']`, `M['ST']` (stains), `M['J']` (joints), `M['PIV']` (joints that moved after), and `RIGS={...}` (see `rig_out.py`). End it with `if __name__=='__main__': run(make,sys.argv)`. Copy the frame from `bulwark.py`.

## The order that works
1. Look at the old picture at full size, read the hero's lines in `data/heroes.json`, `data/paths.json`, the lessons. Write 6 to 10 lines: who he is, each piece of gear and the real thing behind it (period, size), what was wrong in the drawing.
2. Body first: joints, trunk, limbs, head, hands in a real grip. `OUT=<dir> python3 <hero>.py <figure> 1.2`, **look at it** (Read the `_g.png`), fix stance and proportion before any gear. Then `make.sh rough`: every joint, large, in every motion (`zones.py`), and the black shapes. **No detail until they hold** (`LESSONS_3D.md`, Three rounds). OUT must stand in the same command each time.
3. Garments over the body with thickness and folds that start where the cloth is held; then armour, straps, gear; then wear: stains, tears, patches, blood where the work is.
4. `python3 zoom.py <out.png> <figure>,x0,x1,y0,y1 ...`: close looks at face, hands, joins, hems, every place two things meet. Fix, look again. Most faults at rest are seen only here; those in motion on the zone sheets.
5. `python3 rig_out.py <figure> .9` writes the game's files (no light in them). Order of layers: `OUT=.. python3 ../../process/solid/order.py <figure>`.
6. `art/process/solid/look.sh fight <dir> <hero:path,...> 3`, `rooms`, `motions <dir> <key>`: in the game, in several rooms, in every motion. **Judge there, at the size players see**, as much as large.

## The fight is where it is seen (a man is some 250 px tall there)
- Big shapes and few of them; fine pattern turns to noise. Hatching and mail are already coarse for this (`GH`, `GM` in pen.c). Weave, stitches, rivets are for the close look only.
- No light is drawn: never paint a highlight or a shadow. Tone (`tb`) only for a thing's own colour, dirt, the far side (+.15 to +.3, or far limbs go black).
- Rooms are green, orange, violet, white: the figure must read in all.

## Faults already met (check your work against each)
- **A hand on a haft (Cole, 2026-12-30):** the hand makes a C. The thumb closes it from the other side and lies over the fingertips, so a hand seen from its back or knuckles shows four fingers and **no thumb**. `parts.fist` does this; with `people.grip` pass `thumb='behind'`. Only a hand seen from its palm shows the thumb, across the fingers (`thumb='over'`). No thumb laid along the haft, no finger over a guard.
- **A joint of one stuff (sleeve, stocking, bare arm) is one limb, not two pieces.** Each half ends in a round about the joint's own point, on the outside of the bend as wide as the other half's; the piece on top thins out over the one below, whose line then shows where the bend brings it to the outside. So there is no line when it is straight, one curve when it is folded, and no corner between. How: a loose sleeve `sleeve(..., elbow=E)` (`people.round_end`), a bare arm `whole_arm`; in RIGS `soft=dict(upperarm_n=0., forearm_n=<about the round's radius>)`, both bones, 0 for the piece below; after `pack()`, `shadeless(G,M)`: the two ends lie inside each other and would else be black when the joint opens (for a bare arm set `G.sj=[(E, reach, group)]` first). Both pieces in one group (9700 and up).
- **A neck goes down behind the collar and ends in a round about the head's joint**: `people.neck_apart`. Cut off at the collar on the head's own layer, its end stands up like a horn when he bows. A hood needs cloth standing up into it from the cape for the same reason.
- **An arm lies on the body, never in it (Cole, 2026-12-30: "sit more on top of his body instead of being clipped into it").** Only the shoulder joins; from a hand's breadth below it the arm's axis is about .9 of its own radius outside whatever it lies on, coat and mail included, so it touches, casts its shadow, and its inner contour is drawn whole. x and y of the joints belong to the rig; z is free. Measure with `python3 armcheck.py` (share of the arm behind the body's front: upper arm under 35%, forearm under 25%). The same for anything that rests on something.
- Blades and fullers run dead straight: name them 'blade' or 'fuller' and the pen's wobble leaves them alone (`show.steady`).
- Shared kits: `parts.py` armour and belts, `people.py` heads, hair, hands, bodies, cloth, boots, `rough.py` fur, chain, thorns, ice. Mend a fault there, not in the figure, then build every figure that uses it again.
- Clipping: cloth through plate, band through greave, fingers through hafts, inner lining through a dented helm. A garment over plate needs a floor under its distance (see `at()` in last_bastion.py).
- See-through holes: look into every slit and gap, line them with black set just inside.
- Fingers as one ribbed slab, or tips hanging below the haft: a plate or a finger each, narrower than their spacing, closed round it, thumb over the fingers.
- A wound or crack built as a raised tube reads as a cord. Cut it in: black, thinner than its lit lip.
- Bandages as separate hoops: turns must cross and overlap, ends tucked or tied. `parts.spiral(tilt=, cross=, xtilt=)` winds real cloth: each line across it lies on what is under that line.
- A limb built from short balls of muscle reads as sausages, wire or straps make it worse: long masses, soft joins (`smin` 8 to 10), one outline.
- Belts that end like a plank past the body; hems like paper bunting; ropes like tubing (give them a twist); badges like piping (flat, worn paint or applique).
- Objects that read as something else at fight size (a mace head as a crumpled bag). Turn or shape them until they read.
- An accidental eye: any oval with a dark middle and a pale ring.
- Things floating, or hung from nothing.
- What a layer hides at rest shows when a limb moves: garments need to exist under the arm; skirts belong to the pelvis, not the torso (split them under the belt).

## When it is done
`make.sh full` and `make.sh fights` make every picture that is judged. An independent reviewer grades with the brief in `solid/BRIEFS.md` and names everything at once; one round mends it, one closes it. What is still open then goes to Cole with a picture.
Do not commit; the director does. Never push to living-ink.
