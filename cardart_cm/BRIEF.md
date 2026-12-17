# Card art redraw: brief for everyone drawing (Cole, 2026-12-11)

The game's rule-drawn object cards are being redrawn one card at a time. Each card gets its own idea: the card's name and
effect drawn literally, with a spin, the way Slay the Spire does it. These rules come from Cole's reviews of the mock-ups,
round 2, round 3 and the Bulwark batch. Breaking any one of them sends a card back.

## Before drawing: the chain
Write the card as a chain of actions at the top of its file: who or what acts -> with what -> along what path -> what it
hits -> what that does. Every element in the picture is a link in that chain. Nothing else goes in: no fume, fire, foe
or effect that the chain does not need. A foe appears only when the card is about one. The picture must make the card's
mechanic plain. For example, a card that costs HP must read as the hero hurting himself.

## The eight checks (look at every card at full size, then at 117 px)
1. Every element is a link in the chain, in order; nothing missing, nothing extra.
2. Each source faces where its action goes (a bucket's mouth, a blade's point, a bell's mouth, a horn's bell).
3. Each substance is one continuous thing from source to contact, moving as it really would: liquid falls in an arc,
   steam rises, sparks and chips fly from the blow, water lies flat.
4. Each effect is the real thing happening, not a stock effect for its element.
5. Nothing floats. Every object is held in a hand, planted, hanging from something, lying on the ground, or visibly
   thrown with motion lines.
6. Anything worn sits on the body that wears it, turned with it and on the line of its body. Anything held is gripped:
   fingers close round it and hide the part they grip (depth check).
7. The standing rules hold: nothing is cut off by the frame, foe eyes are visible, nearer things hide farther ones, and
   there are no plain geometric shapes.
8. The action reads at a glance at hand size.

## Rules from the Bulwark review
- **Body parts are drawn only by the hero rigs** (hy.heroProbe / P.bulwark): never a capsule arm, a plateArm stub coming
  in from the frame edge, or a code-drawn hand or fist. A hand holding something is the rig's hand, and the forearm,
  wrist and object line up. Hide the rig's own gear when the card needs the hand free: the bulwark can drop his door
  (hide 'door') and mace (hide 'mace').
- **Effects follow the surface they sit on.** Rime, frost, ice, icicles, blood runs and glazes follow the object's
  real outline. Use P.edge / P.rimeOn / P.iciclesUnder, which read the cut-out's own silhouette. Never draw a straight
  stroke across a curved or tilted object. Icicles hang from the object's real underside and touch it.
- **No repeated asset side by side.** The same cut-out twice in one picture reads as copy and paste. Use different
  objects, or draw unique shapes.
- **No flat single-colour shapes, ever.** Blood is P.blood / P.bloodDrop (wet, rimmed, lit, running), never red dots.
  Everything gets an ink line, shading and texture.
- **The object must read as what it is.** If the library cut-out does not read (Iron Rose, Iron Maiden), draw it
  properly or add what it lacks.
- **Frost on a foe sits on the crown and back of its hood** (P.frostFoe), never on its face side.
- **Props from other cards may be reused**, as long as a prop is never the main subject.
- **No repeated hero poses.** Across a calling's batch, no more than 2 cards may share a stance. Vary the stance, the
  camera distance (crop at the waist or closer for hand work), the scale and where the hero stands in the frame.

## Rules from the coordinator's review of the first agent batches
- **No free fist by the face.** A rig's spare hand left as a clenched fist beside the head reads as a boxer's guard.
  The spare hand works (steadies the prop, holds a second thing, braces) or hangs low or is hidden behind the body.
  "Stance" includes the arm silhouette: two cards with the same arms count as the same stance.
- **Ink, sigils and runes are brushwork or carving, never icons.** Ink laid on paper, skin or a foe is a brushed
  stroke: tapered ends, drybrush texture, darker wet edge, a glossy highlight, pooling at the end, small drips.
  Runes on stone or metal are incised: dark groove plus a light lower lip, uneven edges. Glyphs are hand-cut marks,
  never modern symbols (no water drop with waves, no snowflake, no Latin letters, no arrows in circles).
- **No glyph stand-ins for effects.** No asterisk snowflakes, no strings of identical dots for a spray or an arc, no
  letter-like marks in steam. Frost is rime on a surface; a spray is a few slung ribbons plus 3-5 droplets of varied
  size (turn off P.liquid's splash beads or thin them).
- **The calling's own hero appears in its cards** unless the card is a pure object still life. A second hero may
  share the frame, never replace the owner.
- **Foe limbs are limbs.** If a foe pose gives a thin bent line for an arm, change the pose or occlude it.
- **Liquid is never a tube.** A poured or thrown liquid thins and twists, varies in width, has a ragged leading edge
  and a highlight along one side, and breaks into a few drops. Even-width outlined arcs read as pipes.
- **No faceted or bare primitive objects.** No low-poly leather, no flat triangles for glass bulbs, no plain rings for
  lenses, no bullseye rings for liquid in a bowl, no flat discs or ellipses for patches and puddles.
- **The named thing must cause the effect.** A tincture card shows the tincture working, not only its result.
- **Pin halos:** a cut-out that fills its image gets its glow clipped square; pad the filter region.

## Tools (party/cards/rd)
- r2kit.js: K.obj (library object under scene light), K.lit, K.eyes.
- r2parts.js (pin, inImg and at keep scale to 4 decimals): P.pin / P.pinAlong / P.pinAt / P.inImg (place any library object by its own pixels), P.objPt / P.objFr,
  P.edge / P.rimeOn / P.iciclesUnder (surface-following), P.blood / P.bloodDrop, P.liquid, P.puffs (steam or smoke),
  P.rime, P.frostFoe, P.snow, P.drift, P.ground, P.crack, P.chip, P.arrow, P.brokenArrow, P.cleaver, P.spike, P.icicles,
  P.bulwark (posed hero rig, R.put() draws it lit).
- element_fx.js (the game's own element FX): FX.stroke(r, course, pts, w), FX.impact(r, course, p, R), FX.hoar,
  FX.bolt. Use these for fire, frost, lightning, water, toxin and void rather than inventing your own.
- hy.foe / hy.foeAt (foe poses: stand strike raise chop hack recoil rebound reach doubled pulled cower kneel fallen),
  hy.hit (one blow, used sparingly).
- Object library: /home/claude/ostium/build/emblem2/_objcut/*.png (meta.json, and scratchpad cm/objlist.txt for names).

## The measured-surface method (2026-12-11, after Cole's second Bulwark review). This overrides older habits.
Cole: "the snow layers still do not wrap with the curvature of the barrel. They still read as just horizontal lines."
The cause every time was a guessed coordinate. From now on NOTHING that sits on an object is placed by a guessed number.
- **Trace first.** `trace/trace.py` measures a cut-out's real features from its own pixels: iron bands (`bands`, with
  their top and bottom edge lines carried out to the silhouette), regions by flood fill from a seed (`region_e`: water,
  a lid, an ash bed), a best-fit ellipse for faces that are ellipses (`ellipse_of`), the main body with thin parts
  opened away and those thin parts as centre lines (`body`: a bowl and its legs). Write `trace/t_<name>.py`, run it,
  and LOOK at `trace/<id>_dbg.jpg` before using the result.
- **Draw on the traced lines** with `party/cards/rd/surf.js`: `bandLine`, `region`, `line`, `chainOf(region, 'near'|'far')`
  give card points; `snowLedge` (snow lying on a ledge), `frostBand` (hoar on a band), `snowCap` (a heap on a face),
  `iceFace` (water frozen in its own outline), `frostLine` (a thin part glazed), `iciclesOn` (from a real lower edge),
  `iceDart` (a falling icicle), `bank` (snow on the floor), `snowFoe` (snow on a hood, clipped to the foe), `slab` (a
  stone block: lit top face, shadow front face, never split down the middle), `rope`, `knot`, `wind` (a rope wound
  round a rig's limb, edge to edge), `reach` (solve an arm so the fist lands on a target).
- **Place from the thing that matters.** The dish goes under the fist (Tithe of Blood); the buckler goes on the fist
  (Spiked Buckler); the foe's arm goes through the hand that holds it (Scourged Hand). Compute the dependent thing's
  position from the other's measured point; never set both by eye.
- **Depth is drawn in layers.** A figure inside a box: far wall, figure, near wall, then the hand that grips the rim
  (rigFig `only`). See cards_bw/bw_deathless__hy.js.
- **The Bulwark's far forearm and hand do not exist without his door** (the rig never drew them). Hide `upperarm_f`,
  `forearm_f`, `hand_f` when the door is hidden and do the work with the near arm.
- **Scale strings need 4 decimals.** hy.foe, kit `at` and parts `at` rounded scales to 1 decimal, which drew foes and
  props up to 7% off the points the code used. Fixed; never print a scale with f().
- **Check like Cole.** Open the full-size render, name each element out loud and ask: what is it, what is it resting
  on, does its edge follow that surface, could it be mistaken for something else (a plate, a cannoli, a saw, a face)?
  If any answer is weak, it is not done.
- Reference cards for this method: cards_bw/bw_pine_and_iron, bw_k_bank_the_cold, bw_deep_winter, bw_deathless,
  bw_shed_the_rime, bw_flagellants_cord, bw_tithe_of_blood, bw_barbed_plate.

## The exhaust set (46 new cards, 2026-12-11)
Brief: EXHAUST_BRIEF.md (written by a non-art agent; Cole: "general direction ... you're welcome to change anything").
Ids are known to the scratch generator through party/cards/rd/drafts_exhaust.json. House look: embers orange (about
rgb 178,86,26), never red; char black-brown with a broken ember line; ash grey, lying on a surface; gold only on holy
things. Shared materials in surf.js: ember, ashBank, charOn, smoke (+ EMBER, EMBER_HOT, CHAR, ASH). Reference:
cards_ex/bw_cinder_wall. Batches: ex (Bulwark, Duelist, Alchemist, Oracle), ey (Vessel, Hexweaver, Elementalist).
Note: the brief describes Icicle Fringe's old picture; the redraw shows a lintel's icicle fringe falling on the foes.

## The plan (Cole's standing instructions, 2026-12-11)
1. Redraw every rule-drawn card by the measured method (callings: Bulwark done; Duelist, Elementalist, Alchemist,
   Hexweaver in hand; then Oracle, Vessel, shared, world cards; the 21 round-3 cards re-checked too).
2. Draw the exhaust set (46 new cards; EXHAUST_BRIEF.md is direction only).
3. LAST, when every edit is finished: "look back at every card in the game, even ones that you didn't touch, and make
   sure that they are up to the same quality as the new ones ... all cards feel like they are made with the same level
   of quality and detail passes." That means the hand-made cards (about 89) and the older-method cards (about 129) as
   well: each judged at full size with rule 5, redrawn if it falls short, and the audit shown as review sheets.
4. Nothing ships to living-ink until Cole passes the sheets.

## Self-made curses (22 new cards, 2026-12-11, queued after the exhaust set)
Brief: CURSE_BRIEF.md (from the main team; Cole: "rough idea ... take some liberties"). Five tokens (overreach,
bad_batch, blotted_page, lost_hour, cracked_seal) get their own art like Weld Burn: a close view of the price on the
hero, no foe. Cards that add a curse show the price beginning to land while the strong effect happens; cards that
clear curses show them being cleared away. Same house colours as the exhaust set. Ids are registered in
drafts_exhaust.json and listed in sheets/exhaust_cards.json (set 'curse'); the review sheet is the exhaust sheet.
