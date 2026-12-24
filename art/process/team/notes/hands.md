# Hands: check of every character, 2026-12-23

**Looked at:** 270 figures with hands, about 595 hands, on 42 sheets (`/home/claude/team/sheets/hands_all/`, one group a file, players' order). 94 rigs have no hands (beasts, swarms, wheels) and were left out.
That is 9 heroes, 27 paths, 3 resting heroes, 197 foes, 9 townsfolk, 17 pictures of the keepers now in the game (`ky_*`) and 8 old keeper rigs (`keeper_*`: no script loads them, so they are not judged below). In the crowds a few hands appear on two crops.
**Found:** 24 A hands on 20 figures, B faults on 73 figures (7 of them have an A too): 86 figures with something to mend, 176 clean (and the 8 old keepers).
A hand not in the tables was judged fine. Heroes and paths: one B, nothing else.
**Pictures for Cole:** `/home/claude/team/sheets/hands_A.jpg` (1 to 12) and `hands_A_2.jpg` (13 to 24), faults ringed.
**Run it again:** `python3 art/process/team/hands_sheet.py <outdir> [key ...]`, one hand large: `--single --zoom 1.5 key:hand_n`. Boxes for figures without hand bones: `hands_extra.json` beside it.
Heroes elementalist, elementalist__prismatic and vessel* were cut from /home/claude/push, which is newer than the work tree for them.

How a side was judged: a foe faces left, so near (`_n`) is its left hand, far (`_f`) its right. Turn the picture until the fingers point up: the back of a left hand has its thumb on the right, the back of a right hand on the left; palms the other way round.
Angles in the game: `motion_player.gd` turns arms by "aim" from the rest pose, so a changed rest grip (Thane) carries into his blows by itself; still look at one strip of each re-gripped weapon.

## Shared causes
1. **Hook thumb, no wrist: `fist()` in `art/party/worlds/kit_rime2.js` (line 352).** Reached through kit_hold3, kit_fleet2 / kit_fleet_men (`onBar`), kit_coast2, kit_coastA, kit_spire2 / kit_spireB, kit_silenceB, kit_skyA / kit_skyB. 55 foes call it, 114 fists.
   It draws the back of the hand and the thumb at fixed places behind the haft (thumb root 0.62 of a fist's breadth back, off the end of the row) and never asks where the wrist is. Measured by running every build: in 83 of 114 fists the wrist is nearer to the haft than the thumb's root (0.62), in 38 nearer than 0.4, so root and heel stick out past the arm.
   When the wrist lies almost on the haft the side is chosen by a pixel or two and the fist comes out backwards (Stopped Pilgrim: wrist 2 px from the haft).
   It also has one view only (back of the hand), so far hands get a near hand's picture, and the thumb's side follows the angle the caller passes, nothing checks it.
   *Mend:* in `fist()` itself: thumb root and heel of the hand taken from the wrist; wrist pushed back along the forearm when it is nearer than 0.6; thumb lying over the first finger, ending on the haft; `view: 'palm'` (fingertips and thumb toward us); `side: 'l'|'r'` that sets the thumb and warns when it disagrees.
   Pattern to copy: `grip()` in `kit_foe2.js` (line 123). It has both views and a joined thumb, and its hands are among the best in the game (Coke Heaver, Nail Wife, Guild Warden).
2. **Lines across the fingers, no thumb from the front: `fist()` in `kit_flesh3.js` and its copy in `kit_flesh_dA.js` (both line 82), and `wrapFist()` in `kit_motionB.js` (line 10).** Called straight by 17 foes, by about 15 more through `F3.fist`; the Garden's `grip()` in `kit_gardenB.js` (line 174) shows the same lines on 3.
   `back()` inks the outline of the back of the hand from the wrist's two corners. When the wrist is close to the haft or in line with it those corners land in front of the knuckles and the two lines run over the fingers. In the `'tips'` view the thumb is never drawn at all, and the fingers begin with a square cut.
   *Mend:* the same three things (corners kept behind the knuckles, a thumb in `'tips'`, round finger roots), in both files.
3. **Square thumb root: `hand()` in `kit_flesh3.js` and `kit_flesh_dA.js` (line 44).** The thumb is a closed tube laid over the hand last, so its cut end is inked across the wrist. Callers: 22 direct, about 22 through `F3.hand`; seen worst where the hand is large. `hand()` in `kit_rime2.js` (line 222) shows it on the Steam Wraith too.
   *Mend:* draw the thumb without ink at its root and lay the ball of the thumb over it, as the fingers already are.
4. **Mirrored open hands.** `hand()` (and `openHand()` in kit_foe2.js) puts the thumb on one side unless `fl` / `flip` / `thumb` is given; several callers did not turn it for a far hand or a palm. *Mend:* one word in each caller (about 13 foes: the open hands in rows that say "mirrored", "thumb behind" or "thumb on the wrong side").

## Table

(n = near hand, f = far hand; "cause 1" etc. see above; B (low) = only seen when looked for)

### Heroes and paths ("card chat's file": dirAC*.js and the hero modules)

| key | hand | | what is wrong | what it should be |
|---|---|---|---|---|
| duelist__bloodletter | n | B | card chat's file. Knife points forward out of the little-finger side, thumb at the butt; palm to us on a right arm = a left hand | mirror the fist along the haft: thumb and index toward the blade, back of the hand to us |

### 1 The Drowned Kingdom

| key | hand | | what is wrong | what it should be |
|---|---|---|---|---|
| siren | n, f | B | both hands mirrored: near shows its back with the thumb up, far its palm with the thumb below; square thumb root | swap the thumb side (`fl`) on both |
| choirboy | f | B | four fingers with square ends lie on the page, no hand behind them | let them come round the book's edge from a visible knuckle row, or shift the book over their roots |
| bloated | f | B | second left hand: back shown, thumb in front | palm side of a right hand (`view: 'palm'`) |
| anchor_brute | f | B | fist sits at 90 degrees on a straight arm (fingers stacked along the forearm) | knuckle row across the forearm, ring hanging from the hooked fingers |
| pearl_diver | f | B | mirrored (back shown, thumb on top on a right arm) | thumb below, or palm side |
| hookline | n | B | fingers lie straight across the rod, not round it | tips turned away under the rod |
| mother_of_brine | n, f | B | n: thumb root a hard notch; f: mirrored palm | join the thumb; swap its side on f |

### 2 The Rotmire

| key | hand | | what is wrong | what it should be |
|---|---|---|---|---|
| leech_barber | n | B | near palm-up hand has its thumb behind (a second right hand) | thumb toward us |
| turf_wife, stilt_fowler, frog_catcher | f | B (low) | far fist drawn as the near one, back to us | palm side: fingertips and thumb over the pole |
| stilt_hall | a, b | B (low) | thumb root cut square on the reaching hands | mends with cause 3 |

### 3 The Boiling Baths

| key | hand | | what is wrong | what it should be |
|---|---|---|---|---|
| simmering_matron | f | **A** | two left hands: thumb on the outer side of the right one | mirror the hand: thumb toward the basin's middle |
| best_families | hand on the floor (e) | **A** | thumb a square-ended tile laid on the wrist | thumb grows out of the ball of the hand, no line across its root |
| best_families | c, d, f, g | B | same thumb on the other hands | same fix |
| strigil_master | n | **A** | ink lines cut across the fingers, back of the hand a flat triangle | a fist round the strigil, wrist in line with the cuff |
| strigil_master | f | B | back shown, thumb on top on a right arm | thumb below, or palm side |
| bath_mistress | n | **A** | lines across the fingers, no wrist | same as strigil_master n |
| bath_mistress | f | B | four fingers, no thumb, square roots | thumb over the pole |
| votive_pilgrim | n | **A** | fist at 90 degrees on the arm, crossed lines | hand on the crutch's grip bar: knuckles up, wrist straight above |
| boiled_brute | n | **A** | flat mitten cut off at the back, no wrist, no arm behind it | rounded back of the hand running into the forearm under the cup |
| boiled_brute | f | B | thumb on the wrong side for a right hand | swap |
| steam_nymph | f | B | palm with the thumb below on a right arm | thumb above |
| hypocaust_stoker | n | B | line across the fingers, no wrist | mends with cause 2 |
| lustral_priest | n | B | lines across the fingers, handle nearly in line with the forearm | mends with cause 2; tilt the handle 40 degrees off the arm |
| physic_of_the_waters | f | B | no thumb round the flask's neck | thumb on the near side |
| cauldron_bearer | n, f | B | fingers lie flat on the front of the yoke, nails up, no thumb | fingers go over the top and away, thumb below |
| great_copper | stokers | B (low) | lines across the fingers | mends with cause 2 |
| invalid_countess | bearers, bell hand | B (low) | square thumb root; stray line | mends with causes 2 and 3 |

### 4 The Sulphur Pits

| key | hand | | what is wrong | what it should be |
|---|---|---|---|---|
| gas_miner | n | B | thumb on the wrong side for a left hand | thumb toward the pick's head |
| gas_burner | n, f | B | pole runs on in line with both forearms, no fist can hold it so | pole crosses the palms at 40 degrees or more: drop the wrists or tilt the pole |
| timberman | n | B | back of a right hand on the left arm (thumb in front) | thumb behind, or under the beam out of sight |

### 5 The Storm Foundry

| key | hand | | what is wrong | what it should be |
|---|---|---|---|---|
| bronze_automaton | n | B | thumb below the punching fist: a right hand | thumb on top, or folded across the fingers |
| cyclops_smith | f | B | tongs lie on top of the hand, fingers behind them | fingers and thumb over the tongs |
| crucible | first pourer, left glove | B | flat open palm before the bar | fingers over the bar like the other five |

### 6 The Stormwrack Coast

| key | hand | | what is wrong | what it should be |
|---|---|---|---|---|
| wind_seller | n, f | **A** | thumb a hose from the wrist (n: also on the wrong side); block of the hand stands off the arm | cause 1 |
| cragsman | n | B | fist upside down on the rope, fingers run into the wrist, thumb a loop | hand above the wrist, thumb up the rope |
| cragsman | f | B | hook thumb | cause 1 |
| drowned_drummer | n, f | B | hook thumb, n on the wrong side | cause 1 |
| strand_wife | f | B | hook thumb, loose at the root | cause 1 |
| wrecker | n | B | the lantern hand is a block with a horn at its corner; the wrist does not meet it | knuckles up, bail hung in the hooked fingers |
| last_prize | crew | B (low) | hook thumbs | cause 1 |

### 7 The Icebound Fleet

| key | hand | | what is wrong | what it should be |
|---|---|---|---|---|
| galley_cook | n | **A** | thumb loose and on the wrong side, no wrist | cause 1, and the thumb toward the blade |
| galley_cook | f | B | hook thumb | cause 1 |
| icewed_captain | f | **A** | thumb begins in the air over the sleeve | cause 1 |
| icewed_captain | n | B | thumb loose behind the shell guard | cause 1 |
| frost_selkie | f | **A** | thumb a hook beside the hand, wrong side, not round the pelt | cause 1; the pelt's edge folded into the fist |
| frozen_whaler | n, f | B | n: hook thumb; f: mirrored open hand | causes 1 and 4 |
| deck_hand | n, f | B | n: hook thumb on the wrong side; f: mirrored open hand | causes 1 and 4 |
| fleet_marine | n, f | B | hook thumbs, loose; n not at the lock | cause 1; index finger along the trigger guard |
| sailmaker | n | B | thumb floats over the hand | cause 1 |
| ships_surgeon | n, f | B | n: hook thumb; f: mirrored | causes 1 and 4 |
| capstan_gang, the_shrouds, the_broadside | most | B (low) | hook thumbs, the same stamp up to ten times | cause 1; turn and vary them |

### 8 The Sundered Rime

| key | hand | | what is wrong | what it should be |
|---|---|---|---|---|
| mead_bearer | n | **A** | wrist broken square, its stump lies on the sleeve's end | forearm comes down to the horn, wrist bent 30 degrees at most, sleeve over the join |
| jotun_thane | n | **A** | loose thumb, dark hole under the fist, the club does not pass through it | cause 1; club's grip seen above and below the fist |
| firstbreaker | n | **A** | paper-flat hand, its corner sticks out of the sleeve | round back, wrist inside the cuff |
| firstbreaker | f | **A** | fingers are square planks stuck on, no thumb | fingers grow out of the knuckles; thumb on the inner side |
| obsidian_maiden, rime_thrall | n | B | hook thumb, loose | cause 1 |
| steam_wraith | n | B | near palm-up hand with the thumb behind; square root | thumb toward us |
| berserker, fire_setter | n, f | B (low) | hook thumb | cause 1 |

### 9 The Hollow Barrow

| key | hand | | what is wrong | what it should be |
|---|---|---|---|---|
| barrow_thane | n | **A** | no palm on the belt, thumb a loose hook on the wrong side, wrist does not meet the hand | left hand, back to us: four fingers over the belt and tucked behind it, thumb hooked over the belt in front (toward his buckle), back running into the vambrace |
| barrow_thane | f | **A** | overhand grip, haft level | neutral grip: fist beside the helm at brow height, thumb side up and back, palm side to us (fingertips and thumb over the haft), haft 60 to 80 degrees upright, chains falling behind the hand |
| barrow_king | n | B | hook thumb, and the sword's guard beside it reads as a second thumb | cause 1; darker, thinner guard |
| barrow_draugr | f | B | hook thumb | cause 1 |
| gravedigger | n, f | B | thumbs at the lower side of the fist, tips pointing away from the shaft | thumbs up the shaft, tips over the index finger |
| the_swollen | f | B | fist at 90 degrees on the arm | bat's handle out of the thumb side at 40 degrees or more to the forearm |

### 10 The Venom Spires

| key | hand | | what is wrong | what it should be |
|---|---|---|---|---|
| highwayman | n, f | **A** | four planks with nails, no thumb, nobody at the trigger | f: palm under the fore-stock, thumb on the far side, tips over the near edge; n: left fist round the small of the stock, thumb over it, index at the lever |
| tinker | f | B | line across the fingers | cause 2 |

### 11 The Stilled Spire

| key | hand | | what is wrong | what it should be |
|---|---|---|---|---|
| stopped_pilgrim | n | **A** | fist turned about: fingers at the wrist, thumb pointing away from him | back of the hand toward the wrist, fingers round the far side of the staff |
| horologist | n | **A** | fist floats beside the cuff, no wrist, thumb loose | hand over the cane's bar, wrist into the cuff |
| horologist | f | B | watch chain hangs from the wrist, not the fist; hook thumb | chain out of the little-finger side |
| rime_colossus | n, f | B | hook thumb | cause 1 |
| clock_jack | n, f | B | n: back of the hand broken up into rubble; f: fist beside the belt, hole at its wrist | cause 1; f hooks the belt like the Thane |
| speculum_bearer, ephemeris_clerk | n | B | hook thumb; the pen runs through a closed fist | cause 1; pen between thumb and two fingers |
| great_refractor | f | B (low) | thumb at the wrong end | cause 1 |

### 12 The White Silence

| key | hand | | what is wrong | what it should be |
|---|---|---|---|---|
| drum_seer | f | **A** | hand and thumb hang free of the arm, thumb on the wrong side | cause 1 |
| hearth_grandmother | n | B | hook thumb at the lower end | thumb toward the needle's point |
| sledge_hauler | n | B | hook thumb | cause 1 |
| snow_house_builder | n | B | mitten's thumb on the wrong side | swap |

### 13 The Black Pyre

| key | hand | | what is wrong | what it should be |
|---|---|---|---|---|
| confessor | the great hand | **A** | thumb a square-ended tile laid on the hand | cause 3 |
| unburnt_inquisitor | f | B | four fingers cut square, no thumb | cause 2 |

### 14 The Blighted Garden

| key | hand | | what is wrong | what it should be |
|---|---|---|---|---|
| mole_catcher | f | B | line across the fingers | cause 2 |
| the_gardener | n | B | line across the fingers | cause 2 |
| ladys_fool | f, n | B | f: lines across the fingers; n: square thumb root | causes 2 and 3 |

### 15 The Torn Sky

| key | hand | | what is wrong | what it should be |
|---|---|---|---|---|
| herald_of_heaven | n | **A** | gap between hand and forearm | cause 1; wrist drawn on the forearm bone and overlapped |

### The Abbey

| key | hand | | what is wrong | what it should be |
|---|---|---|---|---|
| folk_crone | n | B | the wrist is a stump that ends beside the sleeve | sleeve over the wrist |
| folk_novice | n | B | same stump under the yoke | same |
| folk_digger | f | B | fist at 90 degrees on a straight arm | shaft crosses the palm at an angle, elbow bent |
| ky_hosteller, ky_hosteller_room | n | B | square thumb root | join it to the wrist |

## Order of work
| step | what | figures drawn again | estimate |
|---|---|---|---|
| 1 | `barrow_thane`: both hands, flail upright (haft, chains and `flail` joint turned with it), one motion strip | 1 | 20 to 30 min |
| 2 | cause 1, `fist()` in kit_rime2.js; try it on wind_seller, icewed_captain, stopped_pilgrim, horologist, drum_seer, jotun_thane, galley_cook, frost_selkie, herald_of_heaven; give `side` / `view` where a caller is wrong | 9 (A) | 40 to 60 min |
| 3 | causes 2 and 3 in kit_flesh3.js and kit_flesh_dA.js; strigil_master, bath_mistress, votive_pilgrim, boiled_brute, highwayman, best_families, confessor, simmering_matron | 8 (A) | 40 to 60 min |
| 4 | firstbreaker, mead_bearer: own drawing, by hand | 2 (A) | 20 to 30 min |
| 5 | the B hands that causes 1 to 3 already mend: render, look, ship | about 40 | 40 min, mostly rendering |
| 6 | cause 4 and the single B hands (one or two numbers in each file) | about 27 | 60 to 90 min |

A list: about 2 to 3 hours for one helper; with the B list 4 to 5 hours. Steps 2 and 3 can run side by side (different files). Rough guess, built on the render times in TEAM.md (about 5 minutes for 3 figures, several lines at once).
**Care:** shared kits are not to be changed in place without the director's word (TEAM.md), and a changed `fist()` alters all 55 foes at their next render, also the good ones (Star Lighter, Putto, Porter, Leper, Halberdier, Rodwarden). Either add `fist2` and move callers over, or change it and re-run `hands_sheet.py` on all 55 drafts first.
kit_flesh3.js is also required by hero_elementalist_X.js (card chat's file; for its sleeve): leave `limb2` and the other functions alone.
