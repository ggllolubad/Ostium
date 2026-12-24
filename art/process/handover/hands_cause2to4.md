# Hands, causes 2, 3, 4 and the single ones, and the small faults of eight foes (2026-12-24)
Grades are the reviewer's (`/home/claude/team/review/hands2.md`, mark A-). In every figure only the hands changed (checked layer by layer on the drawing), unless said otherwise.

## Done and passed (A-)
- Baths' first six: bath_mistress, strigil_master, votive_pilgrim, boiled_brute, hypocaust_stoker. A list: highwayman, best_families (all seven hands), simmering_matron, confessor (both hands).
- Cause 2: lustral_priest, physic_of_the_waters, cauldron_bearer, great_copper, invalid_countess, tinker, unburnt_inquisitor, mole_catcher (both), the_gardener (both), ladys_fool, hookline.
- Cause 3 and 4: stilt_hall (also: the child's third arm taken away), mother_of_brine, ky_hosteller, ky_hosteller_room, siren, bloated, steam_nymph, leech_barber, pearl_diver.
- Single: choirboy, anchor_brute, gas_miner, gas_burner, timberman, bronze_automaton, cyclops_smith (sparkblind_smith.js), folk_novice, turf_wife, stilt_fowler, frog_catcher.
- Small faults: ship_breaker (shoulder pressed under the timber, hand shut on it), skald, powder_ogre, galvanic_beetle (eye), pump_mule (edge of the bare flank).

- Second round, passed too: crucible (five gauntlets), folk_crone (hand and the crook's handle), folk_digger, rat_king (the boils that read as eyes). The event ships_galley (ice): B+, passed.
- Seen in the game's own poses (16 figures, `art/process/shots/strips/`): no hand comes loose.

## Open
- hookline, heavy blow: the near wrist folds back and the cuff lies over the knuckles: turn hand and rod less in `data/motions`, or the forearm more.
- unburnt_inquisitor, death: falls stiff and lies a few px above the ground (older).
- pump_mule: the broken pole stands up in the air in guard and death, it should drag (motion; from the older grades). galvanic_beetle: front feet sink a little. skald, powder_ogre: blows only lean.
- ships_galley: the hacked hole reads as glass on the ice: one dark opening with five or six flat faces, line only at its outer rim (`bite`, `facet` in the scene); cracks thick at the hole, dying outward; two pale round fields at the far left away.

## Left with hands1
cragsman, clock_jack, frozen_whaler, deck_hand, ships_surgeon, wrecker, gravedigger, the_swollen, snow_house_builder, steam_wraith, mead_bearer, firstbreaker; capstan_gang too: its backs are ready in `art/party/worlds/kit_backs.js`, four lines to add (`belt: BK.braces(f, ...)` for g1, `BK.seam` g3, `BK.sailPatch` g2, `BK.sling` g4).
duelist__bloodletter n: the card chat.

## Touch-ups named, not made (do them when a figure is next drawn)
simmering_matron: outline stubs at the bracelets. highwayman: near thumb a fifth shorter. cauldron_bearer: the two fists are one drawing mirrored. ladys_fool: shadow under the near hand. lustral_priest: thumb nail. physic: fingers faintly through the glass. hookline: far thumb further over the rod. mother_of_brine: loose outline at the far wrist. pearl_diver: rope once round the palm. gas_burner: the two sparks alike. timberman: knuckles softer. bloated: little finger closer. skald: four tips alike. crucible: the crease on all five gloves is one line. folk_crone: wrist a little wider. folk_novice: sleeve's hem at the right. strigil_master: pink hairlines by the cuff. bath_mistress: pale hairline across the blouse.

## The functions: art/party/worlds/kit_hand5.js
- **`H5.re(f, () => oldCall, () => newCall)`**: new piece in the old one's place; the old call still runs unseen, so all chance numbers after it stay the same. `() => 0` as the old one for something added. Nothing else in the figure moves.
- **`H5.close(f, C, ax, W, s, p, o)`**: a hand shut on a bar. `side: 'n'|'f'` (near = right hand of a figure drawn facing right), `view: 'back'|'palm'`, `E` elbow (give it always), `part: 'behind'` before the bar and `'over'` after it for palm views.
  `v: [x, y]` the way the fingers point, when it guesses wrong (bar nearly along the arm: `v: [1, 0]` for a far hand, thumb up). `tilt` / `free`: how far the fist turns with the arm. `root` / `fade` / `reach` / `wrist`: how it runs into the forearm; under a cuff `root: 0, fade: 0.1, reach: 0.74`. `thumb: false`, `nail: false` (gloves), `len`, `inBack: P => ...` for marks on the back.
- **`H5.around(f, C, ax, W, s, p, { E, bar })`**: far hand, palm to us, on a bar that is already drawn (the palm is cut away where the bar is).
- **`H5.hand(...)`**: kit_flesh3's open hand with a grown-on thumb. `tuck: true`: the fingers' ends go away from us (no nails). `base`: another hand() to build on. Right `fl` (drawn facing right): near back 1, near palm -1, far back -1, far palm 1; when `fl` turns, turn `cdir` too.
- Which way a bar is gripped: elbow low and hand under the bar = back view, fingers over the top; forward hand on an upright = palm view for the far hand, back for the near one.

## Tools and traps
- `art/process/team/hands_look.js`: any crop of any figure from its script, before and after side by side; `hands_changed.js`: which layers differ from an older state (both need a copy of the old scripts: `git archive <commit> art/party`; paths at their top).
- Finals: `figures` line for foes, `keepers --px 2` for ky_* and folk_* (never 3: it multiplies). The renderer hands over only files that differ from the branch: after a run at a wrong density put the untouched layers back from git.
- Check after fetching: every layer's picture = its size in data x px.
