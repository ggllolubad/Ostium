# Faults the director keeps sending back (read before drawing; check every card against it)

About a third of first attempts come back, almost all for one of these. Each costs a full redraw. Check each
card against this list at full size AND at 117 px wide before you report it.

## 1. It reads as the wrong object (the most common fault)
Ask: "what would a stranger call this in one second?" If the answer is not the card's thing, redraw it.
Rejected so far:
- crucible read as a beer mug; furnace read as a beehive or vase; bellows read as an umbrella or kite; sack read as a
  teapot; ladle bowl read as a frying pan; lectern read as a signboard on a post; letter/page read as a framed board
  (paper has folds, curl, thickness, a soft edge); tally stick read as a thermometer; bundle of sticks read as a ladder;
  metal ring of ash read as a hoop; ash heaps read as boulders; gut read as pink pipes or chain links; glass read as a
  grey plate; leeches read as sausages and then as drinking horns (crescents with a flared end); a spoon held
  upright read as a lollipop; a faceted library alembic with a hard light/dark split down the middle; a gnomon read as a big triangle; flying pitch read as a log.
Fix: give the object its real construction (boards + pleated leather + nozzle; burlap weave + tied neck + sag; two
pages + spine + gutter + curl). Draw it big enough to read at 117 px. If it still reads wrong, change the angle.

## 2. A hand or object floats
- A fist on a prop with no visible arm (or the arm hidden behind the prop) = floating. The arm must be seen from
  shoulder to fist, or the grip must be plainly behind something solid that hides it naturally.
- A held bunch, rope, sack or tool must visibly enter the fist (stems, handle, neck in the fingers).
- A prop placed beside a hand "about right" is a guess: solve the arm (reach) to the prop's measured grip point.

- A dark sleeve redrawn without its light rim vanishes on a dark background, so the fist looks like it floats: redraw
  arms with their rim (R.over(..., halo=true) in parts_or/parts_hx; check your own parts file's equivalent).

## 3. Materials that do not behave like themselves
- Ash: a low soft heap ON a surface, fine-grained, grey (#74777c family), no dark holes (holes read as eyes/faces).
- Liquid: thin at the lip, widens, twists, breaks into ropes and drops. Never an even-width tube or log.
- Powder: a dusty, breaking sift, never a liquid stream.
- Smoke: short (150-250 px) unless the smoke IS the story; long paths read as a worm or noodle.
- Frost: a crust with a lit lip hugging edges (r2parts rime, surf frostLine), never haze.
- Embers and fire: orange, never red-tipped (use fireO from parts_al if the stock fire shows red tips).
- Gut: many narrow packed coils with dark creases and wet highlights, not two fat tubes.

## 4. Two figures that merge
Overlapping bodies of the same tone read as one lump. Keep a gap or a clear value change between figures; the action
(who does what to whom) must read at 117 px.

## 5. Scale and staging that hide the idea
- The key thing (the card's name) must be one of the two largest shapes. A tiny foe "far behind" or a small prop at
  the frame edge fails.
- Stock effects (hy.E.burst, E.cling lightning/water) that hide a foe or read as cracks: do not use them.
- Busy cards (three ideas at once) fail. One idea, built as a chain.
- The card's named thing drawn tiny (a rivet as an orange dot, a clock as the rig's 60 px chest dial): crop closer or
  draw it larger as its own prop.
- Foes drawn faint or see-through read as ghosts: foes are solid unless the card is about ghosts.
- hy.hit's stock burst hides foe eyes at card size: use a small impact of your own (parts_ex knock).

## 6. Overused stances
"Arm straight forward at chest/shoulder height" is the most overused silhouette in every calling. Read your calling's
stance file and never exceed two cards per stance. Wide shots, close crops, kneels, two-figure shots and still lifes
are under-used.

## 7. Reporting
Name your weakest point honestly. Cards reported as fine that plainly fail cost a whole extra batch.

## Build it real, then project it (Cole, 2026-12-16; standard for everything)
- Decide where each thing REALLY is on a 3D subject, then draw what this camera sees. Never place or size anything
  "where it reads best". Emblems sit centred on the real breastbone and compress as the chest turns; ropes and straps
  go over shoulders and round the back; rows crowd where a surface turns away; objects keep real size; limbs pointing
  at or away from the camera foreshorten. Write sides (near/far, left/right) before drawing any figure.

## 8. A floor with a hard far edge (Cole, 2026-12-17)
Floors are fine, but where a floor meets the backdrop it must never stop at a hard, ruled line: that reads as
unpolished, a flat floor pasted under a random backdrop. Fade the far edge off over 60-120 px so the floor dissolves
into the backdrop's dark (parts_or flags and parts_ey floor now do this by themselves; a hand-drawn floor must do the
same). A floor that meets a wall is a real corner: give it a soft contact shadow, not a bright ruled line.

## 9. New cards use the heroes' current rest (2026-12-17)
rig.js rebases poses for alchemist*, duelist*, oracle_augur and elementalist_prismatic* onto their OLD rest (so old cards
render as reviewed). A NEW card must put `newRest: true` in each such pose, or the figure comes out in the old idle
(the Alchemist staring up at a raised flask). Hero looks changed Dec 15-17: see CM/party/cards/rd/cards_pr (probe
sheets, render with rb.sh pr pr_<calling>) before planning a card.

## 10. Reads seen in review, 2026-12-17 (session 3)
- Liquid of even width with a dark outline reads as a glass rod or wire: thin at the lip, swelling, twisting, then beads.
- A ring of beads round a rim reads as a wreath or garland; drip lips in a row under a hole read as teeth (and with the
  foe's eyes above, as a mouth). Froth hanging over a bottle's lip reads as draped cloth.
- A thrown flask must be seen breaking (body cracked open, neck and shards flying, its contents spilling out) and its
  contents must do the card's effect on the foe (soak, burn, eat). An intact bottle beside or on a foe is not an impact.
- A foe arm drawn as one straight flat bar reads as a stick: give it a bend, taper and volume, or use hy.foe's own arm.
- Two cards of one calling with the same layout (cover at the left, the foe at the right) read as a repeat even if the
  stance code differs.

> **RULING (Cole, 2026-12-22 07:48). This replaces every content ban written in the night of 12-21/22.**
> - The foes MAY be hurt: shot, cut, bled, burned, frozen, killed, sick. Morbid and gory is fine.
> - The one thing to avoid is a picture that reads as slavery or a hanging (a possible dog whistle, because the foes are black hooded figures): a foe in a noose or on a gallows, led or tied by a
>   rope, cord or chain, shackled or collared, whipped, or branded. Find another picture for those cards. A noose or gallows with nobody in it is acceptable to him.
> - The 35 restaged cards in the game stay as they are. Card names stay unless he says so (Noose is now Snare).
> - Anything else that seems doubtful (gas, executions, witch-hunt themes): draw it as the card asks and mention it to him. Never restage a passed card without asking.
> - Not affected: crude shapes, real hate symbols, and all drawing-quality faults.

## 11. Crude readings (2026-12-22): automatic "do not ship"
Look at every card at 117 px for a staging someone could snigger at. Three got through before this rule. Nobody stands or kneels directly behind a bent, crawling or
hunched figure; no face at another figure's hip or rear; no stream, spout or held object that starts at hip or lap height; no single arc of liquid from a standing man.

## 12. Signs and gestures that can be taken for hate symbols (2026-12-22): "do not ship"
No real runes anywhere (doors, seals, stones, skin): the sig (single or double S-jag), odal (lozenge with feet), life and death staves (raised or fallen arms), tyr arrow, wolf hook,
hooked cross and spoked sun wheel are all in use as hate symbols. Use the marks in parts_el.js RUNES (our own). No figure with one arm stretched straight up and forward, hand flat.
No rope, cord or chain round any figure's neck, and none dragged or hung by one: with these dark hooded figures it reads as a noose (2026-12-22).
No three upright bars crossed by two or three level bars (Iron Guard emblem): a grille has five or more bars and a frame. No armless, round-topped column foes (old template): crude.
No smooth upright column of water with a round foaming head (a fountain): crude. Water rises as a low curling wave or a thin torn crown (2026-12-22).
No foe bound at the wrists, hauled by rope or chain, strung up, or whipped at a post: with these black figures it recalls slavery and lynching (2026-12-22).
No fist round any upright candle, rod or neck with a face near it; no limb entering a round hole (2026-12-22).
The Alchemist's bare elbow standing upright out of its cuff reads as crude: whenever the arm bends sharply draw elbowSleeve over it down to the glove (2026-12-22).

## 13. Foes with weapons (2026-12-22, urgent batch 2)
- `require('./parts_x2').foe(C, spine, k, face, o)` = PV.cloak + M.arm / M.cleaver / M.sword / M.axe, the fist always over the handle. Weapon up or out to the side; never hanging in front of the lap, and its blade never over another foe's face.
- Ten of thirteen first drafts had the hero at the left: turn some with PV.flipCard(C) last (nothing with writing on it).
No sharp three-stroke zigzag in any crack, scratch or highlight (sig rune); no pale pointed hood on a small figure, above all near flames (2026-12-22).
A book, page or writ faces whoever reads or writes it (Cole, 2026-12-22, on the Confessional), not the viewer, unless it is plainly held up to be seen. Build it on the desk plane first.
No angular letter S (in a painted initial or on a seal): it is the sig rune. No cord with a loop near a foe (2026-12-22).
- du log warning 'tilt 0 ... clamped': R.draw() turns 2 degrees, R.top() does not, so fists sit beside grips: set rot: 2
- 2026-12-22: a foe NEVER wears a great helm (flat top, cross face): that is the Bulwark's head. Helmets for foes: sallet with bevor, visored bascinet, kettle hat (parts_fix1.js).
- a foe's raised open hand: PV.sleeve lays it under a sharply bent forearm (palmless paw): use parts_fix3.handUp.
- the hero's halo over a joint or a held thing: parts_fix2.noFists, parts_fix3.figWithout, parts_du9.under.
- big foreground fists bring their own cuff: one cuff only, facing the forearm.
- NEVER a pale cross that reaches the rim of a round shield (ringed cross, a white-power sign). Round shields: chevron, half and half, one band, plain boards.
- (2026-12-22) parts_pv.sleeve now lays the foe's hand over the end of a sharply bent forearm: old cards are cured by a new render.
- an arm redrawn on its own must not bring its own halo: look for a pale ring round the new shoulder.
- (owner, 2026-12-22 20:49) EVERY card has a real drawn place behind it (room, yard, street, wood, shore: floor or ground, far wall or horizon, its own light), like the new work. A blank backdrop, plain haze or bare rays is a fault on any card, new or old. sheets/blank_bg.txt lists the 110 older cards without one. The place fits what happens, differs from the neighbours, keeps the figures readable; the floor's far edge fades, no hard line.
- a foe's pale upright cleaver with one hole reads as a phone at card size: (2026-12-22) steelCleaver in parts_hx.js is now a long dark rectangle, square top corner with a small hole, wooden neck and iron collar, heel dropping below the fist, bright edge (a rounded one read as a hand mirror): a new render cures it. At the very end re-render every finished card that uses it.
- bare trees with straight PAIRED raised branches = life rune (barred): crooked, uneven, alternate branches.
- the foe's raised hand (parts_fix3.handUp): the cuff's lip is faint now, so the wrist comes OUT of the sleeve: a new render cures old cards.
- WARNING for every helper: CM/party and parts of CM/party/cards are SYMLINKS into /home/claude/ostium (the game). Writing through one changes the game. Check with ls -l; copy with cp -L.
- tallies: a flat bar through two or more strokes can read as HH: four plain strokes, one steep slash. Never a comb of thick black notches.
- (m42) A foe hit by something may have open raised hands (Cole: the 'defenceless victim' reading is far-fetched); a weapon is optional. Foes at the hero's depth are his height (head no bigger than his), full length or cut by the frame, never ending at a hem on the open floor. A thing held at mouth height reads as a pipe or horn.
- (m43, m44) A foe's axe or cleaver LEADS with its bright edge: towards the enemy or along the swing, never towards the foe's own hood or robe. Check every armed foe in a card (`side` of steelCleaver, the axe's mirror).
- (Cole, 21:53) SELF-HARM RULE: keep the card's idea and its blood; the hero never makes the wound. The injury is from the fight, from a foe, a thorn, a beast, or its cause is unclear. Ragged and uneven, never straight cuts, never on the inner forearm or wrist, no blade or pin in the hero's hand near himself.
- (m47) Hard pale patches in small gaps (between arm and body, hand and thing) read as paper scraps. Cured in parts_pv4, parts_al4 and r2kit `lit(..., { solid: 1 })`: use `solid: 1` with K.lit round any figure you draw.
## 14. From the blind rounds of 23 Dec (m55 to m58): look for these before you report
- GRIPS: fingers over the front, thumb behind; never a fist BESIDE the thing, never a hand cut off at a wrist band. Every hand traces back through forearm and sleeve to a shoulder. No far hand without its arm.
- FOE'S BLADE: bright edge towards the enemy, clear of his own hood and robe; crossguard and pommel on swords; hafts as thick as a thumb; never grey steel over grey (glass, shield, stone): darken the blade, light its edge.
- BLOOD: round-edged, a wet source, one or two thin runs, drops; never polygons, starfish, ribbons or two legs on a disc.
- BACKGROUND: whatever stands there can be named and stands on something: beams end in walls or on posts, no half hidden coloured scraps behind the action, nothing directly behind a head.
- A hand of your own beside a rig hand: same outline weight, same wraps.
- (23 Dec) shared axe (parts_bw battleAxe): haft twice as thick now: a new render cures old cards. Its bright edge: argument sd (1 or -1) decides the side; it must lead towards the enemy.
- (23 Dec) the shared cleaver (parts_hx steelCleaver) has no halo any more: a new render cures the pale fog round it.
