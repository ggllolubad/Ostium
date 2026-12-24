# The company at rest by the fire

Each hero (9) and each path (27) gets one resting pose for the camp: a rig `rest_<id>` of its own, `<id>` being the standing figure's rig key (`rest_bulwark`, `rest_hexweaver__doomsayer`).
Drawn: all paths of Bulwark, Hexweaver, Vessel, Duelist, Elementalist, Alchemist and Oracle (28). Missing: Billman and Pursuivant with their paths (8). State of both halves: `art/process/handover/resting_poses.md`. All poses are listed at the end. Mark to reach: A- by `art/process/GRADING.md`, given by a separate reviewer.

What is asked: true resting. Weary, dignified, not cute. Weight sits, cloth lies, hands do something of their own quietly. The design, colours, face and gear are exactly those of the
standing figure. A face the design hides (helm, sack, mask, hood, blindfold) stays hidden.

## Files
| File | What it is |
|---|---|
| `kit_rest.js` | the shared tools (below) |
| `kit_hands.js` | hands built in space (thumb, side and fingers cannot go wrong); start with `held()` |
| `kit_puppet.js` | the standing legs and gear laid into the new pose; soft shadows of any shape; sashes and straps |
| `alchemist.js`, `oracle.js` | hold helpers worth taking: `gaunt` (a leather gauntlet), `pot`, `leaf`, `fur`, `raven` with folded wings, `foreOver` (a forearm folded back before the upper arm), `wideArm` |
| `<calling>.js` | the drawings: `module.exports = { heroes: [{ key: '<id>', name, w: 600, h: 820, build: rest, standing: own }] }`. A calling's paths go in the same file, one entry each |
| `check.js` | leg lengths against the standing figure |
| `play.py` | a resting hero's own idle or gesture at each key, side by side, without Godot (the finals must be there) |
| `draft.js` | a quick picture; `--runs <id>` lists the standing figure's numbered runs and its joints |
| `kit_draft.js` | the same for one named file, with a grid; `--sheet` draws every numbered run of the standing figure by itself |
| `sheet.py` | each resting beside its standing figure, and companies of four by the fire, on one sheet |
| `kit_soldier.js` | gloves with knuckle plate, steel gauntlets (`gaunt`), cuffs, elbow and knee cops, quilted linen, mail or leather that lies (`sheet`), and `grip()`: works out how a hand must stand so that a bar runs through the fist in a given direction while the wrist stays near the forearm |
| `motions_soldier.py` | the clips of Billman and Pursuivant (a file of its own: several helpers work on `motions.py`) |
| `motions.py` | writes `data/motions/rest_<id>.json`: a slow "idle" loop and one "gesture" |
| `take.py` | puts a finished picture into the work tree |
| `firelight.py` | the figures in a camp picture, lit by the fire through their own `_s` maps |

**Seats and props are only things the hero carries.** The camp is pitched in every world, so nothing comes from the place: no stone, log, stump, box, bench or barrel. Whoever sits high sits on
their pack (`pack()` in the kit: strapped canvas and leather, the bedroll under it, sunk where they sit); the others sit on the ground. In the hands and beside them lies only what the standing
figure wears or holds. Hats, hoods and helms stay on.

Never change the heroes' own modules: `dirAC.js`, `dirAC2.js` (they belong to the card chat), `worlds/hero_*.js`, or the shared kits. Require them and use them.
Who draws whom (base figures; the paths are in the `heroes` lists of the same or the next files): `dirAC.js` bulwark, duelist, elementalist; `dirAC2.js` alchemist, hexweaver, oracle;
`worlds/hero_vessel.js`, `hero_billman.js`, `hero_pursuivant.js` with their paths; `worlds/hero_paths_A.js` paths of bulwark, duelist, elementalist; `hero_paths_B.js` of alchemist,
hexweaver, oracle, vessel. The exact module and key stand in `data/rigs_li/<id>.json` under "source".
Good parts to build with: `worlds/kit_hex2.js` (arm, sleeve, bare leg `shank`, wraps, rags, folds), `kit_vessel2.js` (wool, folds, `open`: a piece of cloth inked only on its free
edges), `kit_robe2.js`, `kit_touch2.js` (greaves, boots, thighs in cloth), `gear.js`, `body.js` (fists, boots).

## The kit
Units: the drawing's own (600 x 820, ground at 790). The game's rig is 0.6 of that.
- `from(f, build, seat)` the standing figure, built once and set down piece by piece. `seat = { at: [x, y] of the standing figure, to: [x, y] where that point goes, turn: degrees }`.
  `.put(bone, n, m...)` lays its runs n, m on this figure's bone; `.seat(s)` another place for the next puts (the head usually turns more than the trunk); `.P(p)` where a point has gone:
  take shoulders and neck from it. The figure is built under a light turned back by the seat's angle, so its painted light stays right after the turn.
- `turned(f, seat, draw)` anything the kits can only draw upright, turned afterwards (a foot with its toes up).
- `onGround(f, [[x0, x1], ...], 790, { reach })` first of all, on the root: a tight dark line under each thing that touches (pack, heel, seat, hem), and one long soft shadow away from the fire.
- `lying(f, a, b, tip, colour, { w })` a torn or loose end of cloth lying out along the ground.
- `lid(f, P, headFrame, [corner, top, corner, bottom], k, skin)` lets the upper lid down over an eye that is part of the hero's own head: the eye then looks at the fire or the hands.
- `pack(f, [x0, y0, x1, y1], { seat: [x, halfWidth, depth], roll, col, hide, straps })` the seat every camp has. y1 is the ground (791). `seat` sinks the lid under the sitter, creases the
  canvas and swells the sides; `roll` is the bedroll's thickness (0: none). It gives back the lid's height at any x, to lay cloth on. Change `col`, `hide`, size and `straps` from hero to hero. The Bulwark's: `bulwark.js`.
- `rope(f, points, width)`, `clip(f, shape, draw)`, `spline(points)`.

More tools in `kit_restA.js`: `from()` that brings only the defs it needs, with `.limb()` (a standing shin, foot or arm set down whole on new joints: same length, same gear) and `.lay()` (a door or
board laid down in perspective); `plateHand`, `bareHand` (bare or gloved, back or palm), `wrapGrip`, `chain`, `soft`, `handShade`.

## Rules (each was a fault in the first three)
1. **Measure the legs.** `node art/party/rest/check.js <id>`. Thigh and shin at most 1.05 of the standing ones, shorter when turned toward us. Set the joints `thigh_ shin_ foot_`, `_n` and
   `_f`, also under a robe, and draw the cloth over those legs, not over a guess. Do this BEFORE drawing cloth. Arms too: upper arm plus forearm at most 1.05 of the longer standing arm (`check.js` measures both).
2. **A real lap.** The standing trunk may be set down whole; what hangs below its belt may not. Belly over the belt, then skirt, mail or apron runs forward ON the thigh toward the knee, then
   falls at its side, then lies pressed on the seat. A straight fall from the belt is a standing figure cut short.
3. **Cloth on the ground lies.** Its edge runs along the ground in long flat curves, two or three folds spread outward. No row of points standing on the ground line.
4. **Limbs to their end.** Where a shin goes under, show the bent knee and the first third of the shin. Wrists come out of the dark mouth of a sleeve, lining above and below. Feet have toes.
5. **Sleeves bend with the elbow** and lie on the lap; they do not fall from shoulder to floor.
6. **Eyes to the fire or to the hands.** The fire is low: about knee height of someone seated. Head down 10 to 20 degrees more than in the fight. Never level.
7. **Hands touch what they hold and rest on what they rest on**: a shadow under a palm on cloth, soft, brown-black and in the hand's own shape (`handShade`, `soft` in `kit_restA.js`). Never an
   ellipse, never an edge.
8. **Two arms, two knees, told apart.** Leave ground or a dark step between elbow and knee, and between the two knees.
9. **Contact line tight, shadow long and away from the fire.** A leaning thing shows where it touches, with a shadow there.
10. **Facing right** (a place left of the fire). On the right the whole rig is mirrored: add no lettering. Two carry writing already (`vessel__mouth`'s scroll, `oracle__fatebinder`'s hem and page): lay it so it is seen aslant or folded, and say so in your report.
11. **Width:** without the shadow at most about 430 units (260 stage px between two places). Nothing that matters in the lowest 16 units: names stand there.
12. **Heights differ on purpose**, 45 to 95 % of standing; a company of four should be a hill, not a fence.
13. **Few bones:** torso, head, the arms, one loose end (plait, tail, feather), and the feet nailed down. Bones that do not move need no name beyond the legs' joints.
14. **Whole hands, logical grips** (Cole, 2026-12-23: he looks at hands, and players will). Palm or back, four fingers, a thumb that grows out of the palm on the right side for that hand and that
    view. What is held runs through the fist along its axis, in at the thumb and out by the little finger, never out between the fingers. The wrist is in line with the forearm. Look at every hand
    at five times its size. Which side: a hero faces right, so the NEAR arm is the right one. Right hand forward, palm up: thumb toward us. Palm down: thumb away from us. The far hand the other way.
15. **Nothing stands by itself, nothing sticks in the ground**: some camps have flagstones. A staff, bill, banner, board or door is held, or leans on the sitter or their pack (the contact shows), or
    is strapped to the back, or lies down.

## Making one, step by step
    export NODE_PATH=$(npm root -g)
    node art/party/rest/draft.js --runs <id>          # needs the entry with `standing` in <calling>.js first; look at the standing figure beside it
    node art/party/rest/check.js <id>                 # joints first, then cloth
    node art/party/rest/draft.js <id> /tmp/a.jpg 1.5  # whole, then at 2.5 with a crop: lap, feet, hands, eyes. Three to six rounds
    python3 art/party/rest/motions.py <id>            # after adding its two clips there
On a shared machine run drafts through the team's queue (`/home/claude/team/r --quick ...`).

**Finals are drawn on GitHub**, never here at full size: ship the scripts, then
    /home/claude/team/render 'figures --px 1.5 rest_a rest_b rest_c'      # up to three a line, several lines at once
    python3 art/process/render/fetch.py --wait rest_a                     # it may say "0 to go" when the run is not listed yet: wait half a minute and call it again
    python3 art/party/rest/take.py rest_a rest_b rest_c                   # the "@number" it prints must be higher than last time's
    python3 art/party/rest/firelight.py /tmp/c.png <camp background, 1600 x 1000> rest_a:530:528 rest_b:262:548 rest_c:1080:540:m
Look at the finals at full size and in the firelight before calling them done.

**Into the game:** `assets/art/rigs_li/rest_<id>/`, `data/rigs_li/rest_<id>.json`, `data/motions/rest_<id>.json`. They ship together with the camp (built by `spoils`, which loads `rest_<id>`
and falls back to the standing figure while one is missing); until then drawings and tools only, with `Patch-Note: none`. The camp plays "idle" always and "gesture" every 8 to 20 seconds,
never two heroes at once. Places on the stage: left 530,528 and 262,548; right, mirrored, 1080,540 and 1335,548; a standing Bulwark is 430 px tall there (1.064 stage px a rig px).

## Traps
- The team's `take.py` starts from the branch's files and EMPTIES the folder of a figure the branch does not have yet. Use the one here.
- `fetch.py` returning at once is not a finished render (see above): compare the run number.
- `full.webp` carries the painted light from the upper left. Judging a camp picture made from it by tinting shows the fire side dark. Use `firelight.py`, or the game.
- Run numbers of `from()` change when a hero's module is redrawn. After such a change run `draft.js --runs` and look at every resting figure of that calling again.
- `f.stroke` swells and dies: as a wide shadow it becomes a black spike. Use `f.flat` for shadows with a shape.
- A light plane laid over cloth runs past the outline unless it is inside `clip`.
- Breath: when the trunk turns by a, give both upper arms -a, or the hands slide off what they hold.
- Seeds: give each figure its own (`seed:` in Fig); patterns and filters are named by it.

## The other 33: how each sits
Every calling has its own way of resting, so that any company of different callings is mixed: Bulwark high on the pack, Hexweaver on the ground, Vessel kneeling, Duelist reclined with one knee
up, Elementalist crouched close to the warmth, Alchemist at work, Oracle folded in the robe, Billman on their feet, Pursuivant against the pack-board. Within a calling the paths differ in height,
outline and hands. Percent: height against standing.

| Id | How they sit | What the hands do |
|---|---|---|
| `duelist` | drawn. On the ground, leaning back on one arm, near knee up, far leg out, cape spread behind (55 %) | the free hand hangs over the knee and rolls the pommel of the rapier, its point on the ground |
| `duelist__bladedancer` | drawn. Sat back on the heels, upright, one boot under the haunch with the sole up, the long sash end lying out behind (62 %) | draws the end of the sash down the blade held over the knees |
| `duelist__bloodletter` | drawn. Low on a small pack, legs apart, elbows on the knees, apron hanging in the gap (70 %) | strops the curved knife on the belt's end; the bone saw lies at the foot |
| `duelist__executioner` | drawn. On one knee, bowed over the great sword stood on its point (65 %) | both hands on the cross-guard, brow almost on them; quite still |
| `elementalist` | drawn. Squatting on the heels, robe pooled round, satchel set down (55 %) | book shut on the thighs, inked fingers held out to the fire; no flame in the hand |
| `elementalist__accumulator` | drawn. On the ground, back against the brass tank in its frame, which stands higher than the head (55 %, the tank 75 %) | left hand on the tap of the hose, the right palm flat on the warm metal |
| `elementalist__catalyst` | drawn. On the ground, knees up, forearms on the knees, bent forward (50 %) | lets one spark walk from finger to finger |
| `elementalist__prismatic` | drawn. On their feet, bent, one foot resting on the other, the star cloak hanging to the ground (90 %) | both hands high on the staff, all the weight there; the ringed light burns low |
| `alchemist` | drawn. On the ground, knees up under the apron, the copper still before him on its three folding legs (59 %) | one glove steadies the pipe, the other turns the tap; the flask stands under it and fills |
| `alchemist__apothecary` | drawn. On the ground, legs straight out, the creel against the back, the staff laid down behind (62 %) | strips leaves from a stalk of meadowsweet into the little cooking pot |
| `alchemist__plaguewright` | drawn. Bolt upright on a pack the black coat hides, coat to the ground on both sides (80 %) | cane upright between the feet, both gloves on it |
| `alchemist__transmuter` | drawn. On one hip, the elbow on the low pack, near knee up, far leg out, the crucible on the ground before the gown (54 %) | swirls the alembic and holds it against the light |
| `oracle` | drawn. Cross-legged, robe one closed bell on the ground, the charted lining over the lap, hood forward (56 %) | hourglass on the open palm, the other hand on the knee |
| `oracle__augur` | drawn. On one knee, the birdcage set down open, the crook back over the shoulder (66 %, the crook higher) | the raven has come down to the wrist; a finger smooths its breast |
| `oracle__chronomancer` | drawn. On the ground against the clock frame, one wrapped leg out, pendulum staff laid down behind (54 %) | holds the dial to the ear; the hourglass hangs from the other hand over the knee |
| `oracle__fatebinder` | drawn. Sat on the heels, the chained ledger open on the knees as a desk, scroll quiver on the back (60 %) | writes with the quill; the other hand keeps the page flat |
| `billman` | drawn. standing, weight on the near leg, the other foot crossed behind on its toe, the hat sunk against the haft of the grounded bill (92 %, the bill higher) | both hands folded round the haft, one above the other |
| `billman__breaker` | drawn. on the ground, back against the pack, knees up, visor raised as in the fight; the bill stands buckled to the pack (60 %, the bill higher) | the hammer across the knee, its head in the open left hand: the thumb feels along the broken teeth |
| `billman__hookman` | drawn. squatting on the heels, the bill in the crook of the near arm, its foot by the heel, the rope off the shoulder in a coil before the feet (60 %, the bill higher) | the rope goes from the raised left hand into finger and thumb of the right; the grapnel hangs plumb at its end |
| `billman__shieldmate` | drawn. on the right knee, one hand on the grounded bill toward the neighbour (72 %, the bill higher) | the buckler on the raised knee, the hand goes round and round on it |
| `pursuivant` | drawn. on the ground, back against the pack-board, still strapped on, its foot on the ground behind the seat; hat down over the eyes, ankles crossed (64 %) | arms folded over the crossbow in the lap; one hand taps |
| `pursuivant__arbalester` | drawn. on the pack-board laid flat, knees high, crossbow over them, the crank laid behind (60 %) | finger and thumb go along the string; the left hand holds the fore-end from below |
| `pursuivant__inquisitor` | drawn. upright on a black pack, knees together, the long robe closed over them to the shoes, the crossbow stood behind against the pack (74 %) | the small book from the belt open in the left hand, its leather tail still knotted there; the right turns a leaf |
| `pursuivant__pyrewarden` | drawn. on the right knee right at the fire, the scorched board still on the back, the crossbow laid down on the far side (74 %) | blows on the lit match held in cupped gloves; the fire pot stands before them |
| `bulwark__ironwarden` | on the pack under the fur, which falls round it to the ground; the icy door flat under pack and feet, the mace against the lap (72 %) | palms to the fire, the rime on the knuckles wet |
| `bulwark__last_bastion` | on the ground, back against the pack, the roped door on its long side behind them as a wall, arrows still in the back, the banner on the back as in the fight (55 %, the banner higher) | one hand lies open on the ground, the other in the lap on the mace |
| `bulwark__thornguard` | bent far forward on the pack, the spiked door leaning on it behind, the stone beside the foot, the mace put down before the pack, chain slack in a curve (62 %) | holds one link of the chain and turns it |
| `hexweaver__doomsayer` | on the ground, small under the long black veil: a cone, with only face, hands and toes out (48 %, the staff higher, in the crook of the arm) | polishes the hand bell with a corner of the veil and never lets it ring |
| `hexweaver__mirrorhex` | on the ground, both legs to one side, green skirt spread in a fan, the shard buckler leaning on the knee (55 %) | tilts the hand mirror until it throws the fire on their own face |
| `hexweaver__pactbound` | on the ground, cross-legged, back bent, the forked branch with its dolls on the back (55 %, the branch higher) | draws the bandage tight again round the cut forearm; the knife lies in the lap, the poppet behind |
| `vessel__hearth` | sat back on one hip, the wide mantle opened out on the ground to one side, room for somebody under it (60 %) | one hand holds the mantle's edge up; the other palm down, still |
| `vessel__mouth` | cross-legged, the lettered scroll run out over the knees and on along the ground (58 %) | a finger follows the line, the lips just parted |
| `vessel__whole` | knelt upright, not on the heels, the beam on the ground with one pan beside it (74 %) | one hand holds the other pan up by its chains, the open palm under it feels the weight |

Look-alikes to watch: `duelist` and `pursuivant` (both low and leaning back: keep the Duelist's knee up and the Pursuivant's board upright); `oracle` and `hexweaver__doomsayer` (two dark bells: the
Oracle shows the pale lining across the lap, the Doomsayer has the staff). Before drawing, look at the standing figure: `assets/art/rigs_li/<id>/full.webp`. If a row asks for something it does
not have, the figure is right and the row is wrong.
