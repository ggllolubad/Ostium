# Ostium art method: measure, place, layer, look

Repo copy of the claude.ai project doc `claude/ostium/art-method.md`; keep the two in step.

Read this before drawing or changing ANY art in Ostium: cards, icons, rooms, enemies, event scenes, covers, heroes. It records
what changed on 2026-12-11, when the Bulwark cards went from "frost drawn as horizontal lines across a barrel" to
frost that follows every hoop. Cole's verdict on the result: "the difference is incredible ... I need to see this
repeated for everything." Nothing here depends on which model is drawing. It is a procedure. Follow it and the
results repeat; skip a step and the old faults come back.

Rule 7 (build it real, then project it) was added on 2026-12-16 at Cole's request as standard procedure for everything.
Hero-specific lessons are in `art/process/HERO_DESIGN_LESSONS.md`.

## 1. What was going wrong
Every rejected picture had the same root cause: **something was placed by a number that was guessed, not measured.**
- Frost on a barrel drawn at y = 238, 432, 816, 986 because those "looked about right". The hoops are curved and
  tilted, so the strokes read as flat lines laid over the picture.
- A dish drawn at a fixed spot and a fist drawn at another, so the blood fell beside the dish.
- A head drawn "near the top" of an iron maiden, so it floated beside it.
- Snow drawn as a wedge with a straight edge, because nothing told it where the bowl's rim was.
A second cause sat behind the first: the picture was declared fixed without being looked at the way Cole looks at it.
A third (2026-12-16): things were drawn where they read best from the camera instead of where they really are on a
three-dimensional subject (an emblem placed mid-chest "for visibility", a rope ending at the armpit, a bevor shrunk to a
mask). Rule 7.

## 2. The seven rules (they apply to all art, not only cards)

### Rule 1. Measure from the picture. Never guess a coordinate.
If something sits on, hangs from, wraps round, fills or touches an existing piece of art, get that piece's real
geometry out of its own pixels first.
- **Bands** (hoops, straps, belts, rails): segment by colour, trace the band's upper and lower edge, carry the lines
  out to the silhouette. Frost, snow, rust, moss, blood and rope then follow those lines.
- **Faces and fills** (water in a bucket, a lid, an ash bed, a table top, a pool on a floor): flood-fill the region
  from a seed point and take its outline. Ice is drawn in the water's own outline; snow is heaped on the lid's own
  outline. If the face is an ellipse, fit an ellipse to the region so notches from things lying on it do not show.
- **Undersides and rims** (where icicles, drips, fringes and tassels hang): take the lower chain of the traced outline.
- **Thin parts** (legs, handles, cords, poles): open them away from the silhouette and keep each as a centre line.
- **Figures**: ask the rig for the joint, the hand's box, the limb's polygon. Never estimate where a fist "should be".
**Always draw the measurement over the source image and look at it before using it** (the debug overlay). A trace that
is wrong and unchecked is just a guess with extra steps.

### Rule 2. Place each thing from the thing it depends on.
Decide which element is the anchor, measure its key point, and compute the other element's position from it.
- The dish goes under the fist (not: fist here, dish there).
- The buckler goes on the fist. The foe's hand goes on the spike it is caught on.
- The foe's forearm goes through the hand that grips it.
- The snow bank goes where the object's feet are, and is drawn after them so they stand IN it.
Never set two related things by eye and hope they meet.

### Rule 3. Build depth in layers, back to front.
Write the layer order down before drawing. Anything that is inside, behind or gripped needs the nearer thing drawn
after it, and the gripping hand drawn again on top.
- A man in a coffin: lid behind, far wall and dark inside, the man from the hips up, the near wall (hides his legs),
  then his forearm and fist again over the rim.
- Snow on a hood: clip it to the hood's own outline so it is exactly as wide as the hood.
- A rope round an arm: each turn runs from one real edge of the limb to the other and tucks just past it.

### Rule 4. Every form has volume, and every material behaves like itself.
No flat single-colour shapes and no bare primitives, ever. A form is: an ink outline, a base tone, a shadow side, a
lit side, and a texture or detail that belongs to the material.
- Snow is a heap: lumpy silhouette, cold shade along its foot, lit crest, thins to nothing at its ends.
- Ice is hard and pale with a darker ring where its thickness shows, cracks from one point, a sheen.
- Icicles hang straight down from a real edge, vary in length, and are see-through with a catch-light.
- Blood is wet: dark rim, lighter middle, a highlight, runs that follow gravity.
- Liquid thins, twists and breaks into a few drops. It is never an even-width tube.
- Stone is a block with a lit top face and a shadow front face. Shade follows the FORM. A rectangle of shade over
  half of something ("bisected in the middle with two different shades") is always wrong.
- Rope has a lay (slanted strand marks), a shaded side and a lit side. Knots are lumps, not circles.
- No icons or glyphs standing in for things: no asterisk snowflakes, no rows of identical dots, no letters.
- Embers are orange (178,86,26), never red. Char is black-brown with a broken ember line. Ash is grey and lies ON a
  surface in a low heap, never as boulders or a hoop. Smoke is soft rolls that thin and break, never an even tube.
  Gold is a gradient, not a ban: holy things are the most gold, wealth and power objects (rulers' things, coins, rich men's tools) may be gold, ordinary working objects lean to brass, bronze and iron. Gold should be earned by the object's story. (Cole, 2026-12-17)
- Eyes: the void worlds are eye-dominant, but an eye may appear anywhere the object really has one (a figurehead, a mask, a bellarmine, a skull, a fish). What stays out is the ACCIDENTAL eye shape: a ring or oval round a darker centre on something not meant to have an eye (a lens, coin, bowl or drum head seen face-on), because it pulls the eye at small sizes and breaks the read. (Cole, 2026-12-17)

### Rule 5. Look like the owner looks, before saying it is done.
Open the full-size render and go element by element, asking out loud:
1. What is this? Would a stranger name it correctly in one second?
2. What is it resting on, hanging from or held by? Is the contact drawn?
3. Does its edge follow the surface it sits on (curve, tilt, perspective)?
4. What could it be mistaken for? (A snow cap read as a plate; cord turns read as cannoli; a spiked buckler read as
   a saw; three hollows read as a face.) If there is a plausible wrong reading, fix it.
5. Is anything cut off, floating, clipping through something, or a different scale from what it belongs to?
6. Does the action (who does what to whom) read at hand size (117 px wide)?
7. Is every piece where it would really be on a real 3D subject, seen from this camera (rule 7)?
Then compare against a card that already passed. If yours is plainer, it is not done.
Never report a fix you have not looked at after rendering. "I changed the code" is not "it is fixed".

### Rule 6. When a fault repeats, fix the tool, then re-render everything that uses it.
- Frost looked like hair on every card: the shared frost function was rebuilt once, and 15 cards improved.
- Foe arms were sticks: the shared foe drawing was fixed, not forty cards.
- Blood and frost kept missing foes: the cause was a scale printed with one decimal, so foes were drawn up to 7% off
  the points the code used. **Check that what a tool returns matches what it draws.** Print scales with 4 decimals.
After a shared fix, re-render and re-review every picture that uses it. A shared change is not finished until then.

### Rule 7. Build it real, then project it. Never draw for the camera.
Decide where everything actually is on a real, three-dimensional subject, and only then work out what the camera sees
from its angle. Never place, size or shape anything "where it reads best from this view".
- **Sides first.** Before drawing a figure, write down its left and right, which side faces the camera, and what is
  near and far. A figure facing screen-right with its chest turned toward us shows its RIGHT side, so its right
  shoulder sits toward its back and its left shoulder at the chest's front edge. Layer order follows from that.
- **Things on a body sit on the body.**
  - A chest emblem (a cross, the abbey door, a badge) is centred on the real breastbone and laid across the chest.
    Seen at an angle, it shifts toward the turning edge and its far half compresses.
  - Rivet rows, quilting, straps, bandoliers and ropes run round the real trunk. Rows crowd together where the body
    turns away, and anything that passes behind the body disappears.
  - A rope or bandolier goes over the shoulder and round the back; it does not end at the armpit.
  - Hero tools: `onBody(prof, theta, v)`, `onChest(prof, lateral, v)` and `seen(theta)` in
    `art/party/worlds/hero_billman.js`. The trunk is an elliptical cross-section turned 35 degrees, fitted to the drawn
    outline.
- **Objects keep their real size and shape.** A 6 ft bill, a 30 cm buckler, a bevor that runs from the eyes to the
  collarbones. Scale things to the body and the period, not to what is convenient for the frame.
- **Limbs that point toward or away from the camera foreshorten.** A far forearm reaching across the body to a haft
  shows shorter than its true length. Do not hide a grip problem by loosening the check.
- **The same rule outside figures:**
  - On cards, frost follows the real hoops, and a dish sits under the real fist.
  - In rooms, props stand on the traced floor plane and recede with it.
  - On icons, a mark on a curved surface wraps it.
  - In scenes, each figure faces what it looks at in 3D, not the camera.
- **Check:** for each piece, ask where it really is on the subject, how it is held there, and what the camera can see
  of it from here. If the honest answer differs from the drawing, the drawing is wrong, however good it looks.

## 3. The procedure for one picture
1. **Read** the card: name, text, cost, target. Look at its library cut-out and its current art.
2. **Write the chain**: who or what acts -> with what -> on what -> what happens. One idea. The card's NAME drawn
   literally, with a spin (Slay the Spire's way). Every element in the picture is a link in the chain; nothing else.
3. **Lay it out in 3D** (rule 7): where each thing really is, which side faces the camera, what is near and far.
4. **Choose the anchor and the layer order** (rules 2 and 3). Write both in the file's header.
5. **Trace** whatever anything will sit on (rule 1). Check the overlay.
6. **Draw** from the traced lines and measured points, with the shared surface tools (section 5).
7. **Render and look** at full size with the seven questions (rule 5). Fix. Render again. Repeat until every answer holds.
8. **Look at hand size**, and beside the cards already passed.
9. Only then put it on a review sheet, with one plain sentence saying what the picture shows.

## 4. Standing art rules (from Cole's reviews; all still apply)
- Body parts come only from the hero rigs. Know the rig's limits: the Bulwark's far forearm and hand do not exist
  without his door, so hide that arm and work with the near one. Solve arm poses (reach) instead of guessing angles.
- Anything held is gripped (fingers hide the part they hold); anything worn sits on the body and turns with it.
- Nothing floats; nothing is cut off by the frame except a deliberate close crop; nearer things hide farther ones.
- Foe eyes stay visible. Foe limbs read as limbs.
- No repeated asset side by side. No more than 2 cards per stance in a calling (the arm silhouette counts).
- A card that costs HP reads as self-harm. The named thing causes the effect shown.
- The owner of the card appears in it unless it is a pure still life.
- Light comes from one place. A lit object and the figure beside it share it.
- A floor never ends in a hard ruled line against the backdrop (Cole, 2026-12-17): its far edge fades off over 60-120 px so floor and backdrop read as one scene. Tools: surf `floorFade`, `fadeMask`; parts_or `flags` and parts_ey `floor` fade by themselves. A floor against a wall is a real corner: a soft contact shadow, no bright line.

## 5. The tools
Scratch copies (backed up in /home/claude/.cardart/backup/cm_src.tgz; to be ported into tools/art/ when the redraw
ships):
- `trace/trace.py`: `bands` + `extend` (iron bands and their edges), `region_e` (a flood-filled region's outline),
  `ellipse_of`, `body` (main body and thin parts), `dbg` (the overlay). One small `t_<name>.py` per object;
  results in `trace/<id>.json`, overlay in `trace/<id>_dbg.jpg`.
- `party/cards/rd/surf.js`: `bandLine`, `region`, `line`, `chainOf` (traced geometry as card points); `snowLedge`,
  `frostBand`, `snowCap`, `iceFace`, `frostLine`, `iciclesOn`, `iceDart`, `bank`, `snowFoe`, `slab`, `rope`, `knot`,
  `wind` (rope round a limb), `reach` (arm solver); exhaust materials `ember`, `ashBank`, `charOn`, `smoke`.
- The figure filter's region is padded (-150%/400%); an unpadded region boxes the glow round small props.
- Library cut-outs with holes in them are patched before use; a hole shows the background through the object.
- `party/cards/rd/r2parts.js`, `r2kit.js`, `hy.js`: placement by image pixels (`pin`, `objPt`), blood, spikes, foes,
  the lit filter.
- Hero design (repo `art/party/worlds/hero_billman.js`): measured canon with two-bone IK, the 3D body projection
  (`onBody`, `onChest`, `seen`), `jointArmour` (cop, fan, points and strap), `sleeve` (shaped quilted limb).
- Reference pictures that passed: Bulwark sheet cards Ironbound, Ice Over, Deep Winter, Deathless, Icicle Fringe,
  Flagellant's Cord, Tithe of Blood, Spiked Buckler, The Scourged Hand, Iron Maiden.

## 6. Using the method on other art
The rules do not change; only what gets traced does.
- **Rooms and environments**: trace the floor line, ledges, sills and arch edges from the room art. Props stand on the
  traced floor with a contact shadow; moss, snow, drips and cobwebs follow traced edges; light pools sit under the
  traced light source; depth is layered far wall, mid props, near props.
- **Enemies and figures**: decide sides and the 3D layout first (rule 7); gear and wounds are placed from rig joints
  and limb polygons; cloth and chains hang from measured points and follow gravity; a weapon's grip is inside the fist
  that holds it.
- **Icons (relics, trinkets, weapons, armour)**: one form with volume, lit from the same side as the set; any mark on
  it (rust, gilding, blood, runes) follows its traced surface; check the read at the size it ships.
- **Event scenes and covers**: write the layer order first; place every figure from the thing they look at or touch;
  check faces, hands and contact points at full size before anything else.
- **Effects** (fire, frost, water, smoke): the effect starts on a measured point of the thing that makes it and ends on
  a measured point of the thing it hits.

## 7. Directing helper agents
Helpers may draw, but the director reviews every picture at full size before Cole sees it.
- Give helpers this document, the brief (`claude/ostium/card-art-redraw-brief.md`), the reference cards and the tools.
- Batches of 8. A helper stops after each batch for review and does not continue until its notes are cleared.
- Review with rule 5. Send back anything with a guessed placement, a flat shape, a doubtful read or a repeated stance.
- Shared files are changed only by the director (rule 6), and every batch is re-rendered after a shared change.
- Nothing ships to `living-ink` until Cole has passed the sheet.
- Each helper works in its own batch code: card files `cards_<B>/`, helpers `parts_<B>.js`, traces
  `trace/<B>__<id>.json`. Two helpers writing the same trace name overwrote each other once.
- A helper writes, per card, the seven rule-5 answers, its weakest point and any departure from the brief. Its own
  "weakest point" is where the director looks first.
- Helpers report tool faults instead of patching shared files; the director fixes the shared tool (rule 6).
- Usage: at most 3 helpers at once. Each helper reads only the method, a faults list (the director's recurring
  rejections), a one-page cheat sheet for its calling (rig limits, used-up stances, passed references) and a generated
  one-line-per-function tool index, never whole tool files. Every recurring rejection is added to the faults list
  before the next batch, so the same fault is not paid for twice.
- Hero and path designs get an independent review agent (one that did not make the work) before Cole sees them;
  Cole picks which of its findings to apply.
- Check new ids against `data/cards.json` before drawing: a new card can share an art file id with an existing card
  and would overwrite its art.
