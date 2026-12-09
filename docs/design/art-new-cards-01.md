# Art work order: new card art, batch 1 (2026-12-09)

For the art chat. Ten cards need their own art: three already in the game that borrow another card's picture, five new starting-deck cards from the path rework, and two new Bloodletter reward cards (design doc "Ostium: paths that claim the deck").

## How to draw them
- Hybrid style, as every card: `tools/art/cards/rd/HYBRID_STYLE.md` and the logic pass (`art/party/LOGIC_PASS.md`). One composer per card, `tools/art/cards/rd/cards/<id>__hy.js`, exported to `assets/art/cards/<id>.jpg` like the rest.
- Palette by the kit's rule (`hy.courseOf` / `hy.palOf`), never by hand. The course listed below is what the rule should give; if it gives something else, the rule wins and tell Claude.
- Each card must read differently from the cards listed under "Not like". Several of these sit next to cards with similar ideas.
- The five starting-deck cards are not in `data/cards.json` yet (they go in once Cole signs off the path rework). Their ids below are the ones they will get; draw them now.

## Already in the game (borrowing art)

### 1. Weld Burn (`weld_burn`)
- **Who:** shared Affliction. Welded Barbs (Bulwark, Thornguard) shuffles it into the draw pile.
- **Card:** Unplayable. When drawn: lose 2 HP, then draw a replacement. Gone when the fight ends.
- **Course:** physical (affliction).
- **Picture:** a still life of the hurt, like Festering Wound. The Bulwark's forearm, the barbed plate welded onto the gauntlet's cuff. The weld seam still glows orange; the skin just above the cuff is blistered and red; a thin wisp of smoke rises from the seam. No foe.
- **Not like:** Festering Wound (bandaged forearm on the infirmary table, linen stained through). No bandage, no table: this is fresh heat, not an old wound.
- **Logic:** the glow comes only from the seam; the burn sits where hot metal touches skin.

### 2. Hold the Hour (`or_hold_the_hour`)
- **Who:** Oracle, Chronomancer. Starting-deck card.
- **Card:** Delay the target. Upgraded: also gain 3 Block.
- **Course:** void.
- **Picture:** the Oracle's hand pins the minute hand of a great clock face, fingers flat on the iron hand, stopping it. Beyond the clock, on the right, a foe is caught mid-stride, frozen in `strike` with the cleaver up. Falling dust or sand hangs still in the air between them.
- **Not like:** Stall (the Oracle raises one palm and a foe's swing hangs in the air). Here the subject is the hand on the clock, not the raised palm.
- **Logic:** the hand presses the clock hand against its travel; the frozen foe shows no motion blur.

### 3. Black Crape (`black_crape`)
- **Who:** Hexweaver, Doomsayer. Starting-deck card.
- **Card:** Apply 2 Doom and 1 Hex. Upgraded: 3 Doom.
- **Course:** void.
- **Picture:** the Doomsayer casts a long length of black mourning crape. It flies out from the hand in a falling arc and settles over a foe's hood like a widow's veil. The foe is in `cower`, hands rising to the hood.
- **Not like:** Bell-Cote (the bell on the staff tolls) and Handbell (the handbell swung high). No bell anywhere on this card.
- **Logic:** cloth thrown from the hand travels in an arc and drapes under gravity; the far end of the crape is still in the hand or just released.

## New starting-deck cards (path rework)

### 4. Misericorde (`du_misericorde`)
- **Who:** Duelist, Executioner. Starting-deck card. (Its working name was Mercy Stroke, but a Duelist and Hexweaver hybrid card already has that name and art, so it is renamed.)
- **Card:** Cost 1. Deal 3. If the target is Marked, Execute 5. Upgraded: Execute 7.
- **Course:** physical attack (oxblood).
- **Picture:** the hooded Executioner drives a thin misericorde dagger down through the gap at a kneeling foe's collar. The foe is in `kneel`, already beaten. One quick, small blow, not a great swing.
- **Not like:** Behead (the heading sword rising over a kneeling, Marked foe) and Mercy Stroke (a Marked foe sagging to its knees as the hooded figure ends it). Show the short blade and the downward thrust; no sword.
- **Logic:** the blade continues the line of the forearm for a thrust; weight on the front foot; contact at the collar with no gap.

### 5. Nick (`du_nick`)
- **Who:** Duelist, Bloodletter. Starting-deck card.
- **Card:** Cost 0. Apply 1 Bleed. Follow-up: apply 2 more. Upgraded: apply 2 Bleed, then 2 more.
- **Course:** physical attack (oxblood).
- **Picture:** a backhand flick of the rapier's edge across a foe's raised cleaver forearm as the Duelist slips past. The foe is in `strike`. A short fan of blood drops flies off to the right, the way the edge travelled.
- **Not like:** Thorn (a lancet's tip touches a foe's wrist; a bead of red) and First Touch (the rapier's point against a foe's guard; a white-gold spark). This is the edge, at speed, on the forearm, with flying drops.
- **Logic:** a cut meets the target edge-on at the end of its arc; the drops leave along the arc's path.

### 6. Bloodied Oath (`bw_bloodied_oath`)
- **Who:** Bulwark, Last Bastion. Starting-deck card.
- **Card:** Cost 0. Retain. Lose 2 HP. Gain 1 Thrift (the next card costs 1 less vigour). Upgraded: gain 2 Thrift.
- **Course:** by the kit's type rule (a skill with no Block and no damage).
- **Picture:** the Bulwark, rising from one knee, closes his bare hand on the iron rim of his shield so hard the edge cuts his palm; blood runs down the shield's face. He is already coming up into the next action: weight shifting forward, the shield lifting. No foe.
- **Not like:** Tempering (the Bulwark draws his palm across the breastplate's lead patch, a red smear). The blood here is on the shield and comes from the gripping hand, and the pose is of a man getting up to act, not of a vow made standing still.
- **Logic:** the cut is on the hand that grips the rim; the blood runs from the palm down the shield under gravity; no burst, since nothing is struck.

### 7. Corked Bottle (`al_corked_bottle`)
- **Who:** Alchemist, Apothecary. Starting-deck card.
- **Card:** Cost 1. Deal 5. Dosed: apply 2 Fire. Upgraded: deal 7.
- **Course:** fire (a physical card that applies Fire).
- **Picture:** the Apothecary swings a heavy corked stoneware bottle by its neck like a club. It cracks against a foe's hood; the cork shoots out and the spirit inside flares alight. The foe is in `recoil`, knocked back to the right.
- **Not like:** Chaser (the Alchemist hurls the empty bottle) and Hurled Pitch (a burning pot thrown overarm). This bottle is swung and never leaves the hand.
- **Logic:** a blunt weapon: the heavy body sits beyond the fist and is swung with the arm, never inverted; the flame starts at the crack.

### 8. Spill the Well (`el_spill_the_well`)
- **Who:** Elementalist, Accumulator. Starting-deck card.
- **Card:** Cost 1. Deal 2 per stack of your attuned course on the target, at most 12. Remove half of it. Upgraded: at most 16.
- **Course:** attuned. Water by default, plus the course variants every attuned card has (`<id>_fire`, `_frost`, `_lightning`, `_toxin`, `_void`, `_water`).
- **Picture:** the course the Accumulator has piled on a foe hangs over it as a heavy, swollen well of ink. The Accumulator's raised fist closes, and the well bursts and comes down over the foe in one crushing spill. The foe is in `doubled`, bent under the weight.
- **Not like:** Sigil Flick (a spark of ink cracks against a foe) and Stopper the Jar (a wax stopper pressed into the brass vessel on the Accumulator's back). Here the build-up is already on the foe and comes down all at once.
- **Logic:** the spill falls under gravity from where the well hung; the fist's closing is the cause, so the hero faces the foe and the effect starts at the well, not the hand.

## New Bloodletter reward cards

### 9. Opened Seam (`du_opened_seam`)
- **Who:** Duelist, Bloodletter. Common reward card.
- **Card:** Cost 1. Apply 2 Bleed. If the target is Marked, apply 3 more. Upgraded: apply 3 Bleed, then 3 more if Marked.
- **Course:** physical (no damage, so by the kit's type rule; tell Claude if the rule gives something odd).
- **Picture:** the Bloodletter's lancet opens a cut along a seam of chalk already drawn on a foe's cloak at the shoulder (the Mark), and blood wells along the chalk line. The foe is in `doubled`, a hand going to the shoulder.
- **Not like:** Lancet, Open the Vein and Thorn (a lancet's tip touches a foe's wrist; a bead of red). The chalk line is what tells this card: the cut follows a mark that was there first.
- **Logic:** the blade's edge travels along the chalk line; blood starts at the cut and runs down under gravity.

### 10. Telltale (`du_telltale`)
- **Who:** Duelist, Bloodletter. Uncommon reward card.
- **Card:** Cost 1. Mark the target. This round, every hit on it applies 1 Bleed. Upgraded: the Mark lasts 2 rounds.
- **Course:** physical (no damage; type rule as above).
- **Picture:** the Bloodletter flicks a red ribbon or a smear of blood onto a foe's hood with two fingers, a sign for the company to aim at. Thin red threads hang from the mark, as if waiting to be pulled. The foe is in `stand`, unaware.
- **Not like:** Sighting Cut and Find the Gap (the Duelist's Mark cards, a blade settling on a foe). No blade here and no blow: this card marks, and the bleeding comes later from other hits.
- **Logic:** no impact, so no burst; the mark is placed, not struck.

## After the art arrives (code side, Claude)
- Point `weld_burn`, `or_hold_the_hour` and `black_crape` at their own art keys and replace their "Shares the ... art" notes with the picture lines above.
- Add the five new starting-deck cards and the two reward cards with these ids and art keys when the path rework is built.
