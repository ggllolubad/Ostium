# Relic faults list (every recurring rejection; check each relic against all of these before it goes to review)

## Kit and pipeline (fixed in the shared tools; do not work around them)
- F1 Beaded or zipper ink: per-segment ink nicked by the next fill. band3d now inks rims as separate depth items. If you draw your own segmented strokes, ink each run as ONE continuous path.
- F2 Stair-stepped cel bands on 3D bands: band3d now uses 26 strips x 320 segments. Do not lower them.
- F3 Engine shading band: never use FA.part (it lays a hard band across the form). Use K.organic for natural forms, solid builders for made things.
- F4 Shadow cut by the canvas: rl_grade.py keeps the object above 86% of the square and the shadow's tail inside. Do not move the object low.
- F5 Cut off before cropping: rl_build pads 300 px; if rl_grade prints WARNING: cut off, the object is too large for its `size`.

## Materials
- F6 Pale metal reads as bone, ivory or porcelain. Metal needs a cool or true hue, a HARD white spec line on the lit edge, a dark reflection band beside it, and mid-grey (not cream) inner surfaces. Brass must not turn gold in the grade (keep its lit below #c8a868; gold only on holy things and coins).
- F7 Flat brown/olive slabs read as leather or wood when they should be metal: a plate needs a lit edge, a spec, and an edge face showing its thickness.
- F8 Char is not a flat dark slab: crazing cracks, flaky edges, a few orange (178,86,26) ember flecks.

## Read and shape
- F9 Rows of identical marks (dashes, dots, ticks) read as a pattern or glyph: brick waves, dotted floors, asterisk frost ticks, rows of identical cusps. Draw continuous, varied marks.
- F10 Interlocking or crossing grooves read as a braid or chain: parallel grooves that never cross.
- F11 Barnacles: seen from above they are eyes; with radiating ribs they read as scallop or clam shells. Draw squat volcano cones with a dark slit top and vertical plate seams, clustered in a crust that creeps onto the surface.
- F12 Thin weed reads as string; a sawtooth ribbon reads as a saw or leaf. Drop small weed at icon scale unless it reads.
- F13 A feather drawn ovate with a midrib and side veins is a LEAF. A feather: asymmetric vanes (narrow leading edge), one or two splits in the vane, fluffy down at the base, bare quill only at the base.
- F14 A door shown open needs its doorway: cut the frame where it hung.
- F15 Frost as a hairline trim along an outline is too thin: a crust with thickness on top faces, short icicles under undersides, following the curved surface (the Ironbound hoops).
- F16 A crack drawn as a line reads as stitching: open it into a gap with an inner face (and, for heat, a continuous glow inside).
- F17 A flat ellipse with a "+" on a cylinder reads as a lid or drum: model the top surface's real relief (cusps, rims).
- F18 Seeing the underside of an overhang from a raised camera is impossible: check what faces show from this camera.
- F19 Separate prongs (roots, legs, tines) read as fingers or claws at 22 px: fuse them near the body and split lower down.
- F20 Back elements as strong as front ones flatten the depth: dim and thin the ink of far parts.

- F21 celOf metal plus the warm grade turns cool greys cream: shade polished metal with K.envCol.
- F22 A dark, thin object vanishes on the dark panel at 22 px: give it a light rim, a lit edge or a pale element, and enough mass.

- F23 An object whose mean value matches the panel (58,53,47) vanishes: check its mean luminance and push its lights and darks apart from the panel's.
- F24 Smooth turned or carved surfaces broken into inked polygons read as low-poly or crumpled paper: shade them smoothly (lathe bands, or organic()).
- F25 Effects or attachments that fall into the air (drips, wax) must follow the surface they run on, ending in a hanging bead.
- F26 Missing granular texture: Ironbound's frost has thickness and grain, its wood has per-stave grain. Give every material its own texture at the size it reads.

- F27 Claimed but not rendered: helpers repeatedly reported fixes the graded master did not show (stale renders, hidden build errors, fixes too faint). Crop each fix out of /tmp/rl/outN/<id>.png at 2x and look before reporting it. rl.sh now fails on build errors.
- F28 The warm grade shifts colour: bronze turns tan or brass-gold, cool greys turn cream. Measure colours in the graded master and pre-compensate in the source.
- F29 Light-outlined patches (paint flakes, mud, chips) read as stuck-on plates or torn metal: a dark lip on the upper-left inner edge (casting into the recess), a light lip only lower right; mud is raised matte clods, never a flat patch with lips.
- F30 A crisp mirror band across old beaten iron reads as a collar or strap: old iron gets soft, broken tone; crisp bands are for polished metal only.
- F31 Symmetric, centred poses read flat: turn objects so their two sides differ in size and angle.
- F32 Splinters, roots, hairs, teeth as evenly spaced parallel strokes read as a broom, comb or fishbone: vary length, angle and width; few and irregular.
- F33 A tall egg or capsule with a cord on top reads as a bottle; a blunt bulb with pins reads as a boot or eel: give each object its defining feature large enough to carry the 22 px read.

- F34 Rust or grime made from stretched value noise shows as blocky pixel cells: draw rust as ink-grain flakes (pitted edges, dark pits, bare iron showing).
- F35 Drips taper DOWN: broadest where they leave the lip, narrowing to the bead. A drip with its point at the top reads as a fang.
- F36 Anything glowing on the background with no source (a halo off a pot) reads as an error: glow only round what makes the light.

## House rules (always)
- Gold is a gradient, not a ban: holy things are the most gold, wealth and power objects (rulers' things, coins, rich men's tools) may be gold, ordinary working objects lean to brass, bronze and iron. Gold should be earned by the object's story. Red only blood, doom, rubric; embers orange.
- Eyes: the void worlds are eye-dominant, but an eye may appear anywhere the object really has one (a figurehead, a mask, a bellarmine, a skull, a fish). What stays out is the ACCIDENTAL eye shape: a ring or oval round a darker centre on something not meant to have an eye (a lens, coin, bowl or drum head seen face-on), because it pulls the eye at small sizes and breaks the read.
- Header matches code (pose numbers, which parts exist).
