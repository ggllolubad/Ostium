
Pursuivant: full card list (draft)
How to read this list
104 cards plus one curse: 7 starters, 4 kits, 25 common, 26 uncommon, 15 rare, 18 path (X), 9 legendary. Every non-legendary card is priced by the game's own budget tool (tools/content/budget.py), the same one that prices the existing 715 cards; the power and interplay audit is on the Design tab.
These tables are the design draft. The cards are wired and their final wording and numbers live in the game’s data/cards.json; the Design tab’s Implementation status lists what changed.
Archetype
Cards
Starters and kits
11
Core (any path)
24, including 2 exhausted-pile cards, Wake and Kindled cards, the Fouled Bolt curse set, 2 Ledger cards and 1 vow card
Arbalester
18 (9 C/U/R, 6 X, 3 L)
Inquisitor
18
Pyrewarden
18
Two of his paths, and other callings
15

Budget is points over the card's budget, as check_data.py --budget prints it: 1.00 is on budget; the library's median is 1.02 and it flags anything outside 0.80 to 1.20. Legendaries and Rites show "sim": the tool does not price them, as for every calling.

Span is priced at 4.2 points, the value of the 1-vigour Windlass kit at the library's kit rate. A Shot spends one, so a 1-cost Shot carries about 4.2 points more than a plain card.

Ranks: "from" is where he plays it; "hits" is the foe ranks it can target.

Path cards (X and L) carry their path's rider: Arbalester Pierce 1; Inquisitor 2 damage to a foe with Ward or Confessed; Pyrewarden 1 of the foe's largest course to the foe behind.

Art follows the hybrid style: the Pursuivant in a gritty action scene, foes as hooded silhouettes, object cards as one object floating on the room backdrop.
Starters and kits (11)
The 10-card starter deck uses 7 different cards; the base kit and three path kits are always in hand once a round.
Card
Rarity, cost
Text
Upgrade
From; hits
Budget
Art
Quarrel (x3)
S, 1
Shot. Deal 8. Pierce 2.
Deal 10. Pierce 3.
2-4; 1-4
0.93
The Pursuivant looses a plain bolt that punches through a hooded foe's shoulder toward the one behind.
Heavy Quarrel
S, 2
Shot. Deal 14. Pierce 4.
Deal 18. Pierce 5.
2-4; 1-4
1.12
Braced on one knee, he fires a thick iron-headed bolt that snaps a foe's guard aside.
Snap Shot (x2)
S, 1
Deal 3. Pierce 2. If your bow is Spanned, deal 2 more.
Deal 5. Pierce 2. If your bow is Spanned, deal 2 more.
1-3; 1-3
1.04
He fires from the hip at point-blank range, the stock still tucked under his arm.
Goat's-Foot Lever
S, 1
Span your bow. If it was already Spanned, your next Shot this round deals 4 more.
...deals 6 more.
1-4
1.18
The goat's-foot lever floats alone, its forked claws hooked over a taut crossbow string.
Pavise
S, 1
Gain 5 Block. If your bow is Spanned, gain 2 more.
Gain 7 Block. If your bow is Spanned, gain 2 more.
1-4
0.95
He crouches behind a battered painted pavise planted in the mud, bow resting on its rim.
Silvered Quarrel
S, 1
Shot. The target loses all its Ward. Deal 4, plus 2 for each Ward lost, up to 12.
Deal 6, plus 2 for each Ward lost, up to 14.
2-4; 1-4
1.02
A silver-tipped bolt shatters a pale ward-sigil in front of a hooded caster.
Aspergill
S, 1
Deal 2. Apply 2 Water. The foe behind the target gains 1 Water.
Deal 3. Apply 3 Water. The foe behind the target gains 1 Water.
2-4; 1-4
0.98
He flicks a tarnished aspergill and holy water arcs over two foes in a line.
Windlass (kit)
K, 1
Span your bow.
Span your bow. Your next Shot this round gains Pierce 2.
1-4
1.00
A windlass hangs floating, its twin cranks and cords wound tight.
Cranequin (Arbalester kit)
K, 1
Span your bow. Your next Shot this round gains Pierce 1.
...gains Pierce 3.
1-4
1.18
He turns the cranequin's handle, its toothed rack drawing the steel prod back.
Name the Witch (Inquisitor kit)
K, 1
The target loses 2 Ward and Confesses to a course you choose for 1 round.
...for 2 rounds.
1-4; 1-4
0.95
He points a gloved finger at a hooded foe, a crumpled writ in his other fist.
Tinder (Pyrewarden kit)
K, 1
Apply 2 Fire to the target and 1 to the foe behind it.
Apply 3 Fire to the target and 1 to the foe behind it.
2-4; 1-4
0.86
A tinderbox floats open, a spark catching on a pitch-soaked rag.

Fouled Bolt (Curse): Unplayable. When drawn, your bow loses its Span. Art: a bent, rust-crusted bolt with a split fletching, floating alone.
Core commons (11)
Plain Shots, loading with a side benefit, Kept cards that reward Ordo order, and small Ward and Water work.
Card
Rarity, cost
Text
Upgrade
From; hits
Budget
Art
Steady Hands
C, 1
Span your bow. Shed 6 stress. Exhaust unless this is first in the Ordo.
...Shed 8 stress. ...
1-4
0.96
He spans the bow with eyes shut a moment, breath fogging over the string.
Bodkin
C, 1
Shot. The target loses up to 4 Block. Deal 7. Pierce 1. If the target is Marked, Pierce 3 instead.
...Deal 9. ...
2-4; 1-4
1.09
A needle-pointed bodkin bolt bursts through a foe's raised buckler.
Broadhead
C, 1
Shot. Deal 8. Apply 4 Bleed. Exhaust.
Deal 10. Apply 5 Bleed. Exhaust.
2-4; 1-4
1.13
A barbed broadhead buries in a foe's thigh, blood running down the shaft.
Yield Ground
C, 1
Retreat 1. Thrift. Shed 2 stress.
Retreat 1. Thrift. Shed 4 stress.
1-3
1.17
He steps backward through the company, waving the next hero forward past him.
Point Blank
C, 1
Shot. Deal 14 to a foe in rank 1. Exhaust.
Deal 18 ...
1-2; 1
1.09
He jams the crossbow's nose against a foe's chest and pulls the tiller.
Hold Steady
C, 1
Span your bow. Handoff: gain 3 Block.
Span your bow. Gain 2 Block. Handoff: gain 3 more.
1-4
1.08
Half-hidden behind his pavise, he hooks the lever over the string.
Nailing Shot
C, 1
Shot. Deal 8. The target is Anchored for 1 round. Pierce 2.
Deal 10. ...
2-4; 1-4
1.05
A bolt pins a foe's foot to the floorboards mid-step.
Asperges
C, 1
The target loses up to 2 Ward. Apply 2 Water. Deal 1. Last in the Ordo: apply 1 more Water.
...Apply 3 Water. ...
2-4; 1-4
1.08
Holy water from his aspergill hisses where it strikes a foe's faint ward-glow.
Quick Quarrel
C, 0
Shot. Deal 5. Pierce 1. First in the Ordo: Pierce 3 instead.
Deal 7. ...
2-4; 1-4
1.16
A short quarrel leaves the bow almost before he has it raised.
Brace and Loose
C, 2
Shot. Deal 11. Pierce 4. Last in the Ordo: deal 3 more.
Deal 14. Pierce 5. ...
2-4; 1-4
1.04
Stock braced on the pavise rim, he fires a bolt that carries clean through two foes.
Set the Pavise
C, 1
Gain 5 Block. The hero in front of you gains 4 Block. Exhaust unless it is played on a Handoff.
Gain 6 Block. The hero in front of you gains 5 Block. ...
1-4
1.02
He drives the pavise's spike into the ground in front of himself and a companion.
Core uncommons and rares (13)
The layers every calling now carries: the exhausted pile, Wake and Kindled, the Fouled Bolt curse set, two Ledger cards and a vow card.
Card
Rarity, cost
Text
Upgrade
From; hits
Budget
Art
Spent Quarrels (exhausted pile)
U, 1
Shot. Deal 6, plus 1 for each of your exhausted cards, up to 12. Pierce 2.
Deal 8, plus 1 for each, up to 14. Pierce 2.
2-4; 1-4
0.91
He shoots from a quiver of mismatched, re-fletched bolts gathered off the floor.
Hasty Reload (Wake)
U, 1
Wake. Span your bow. Lose 1 HP.
Wake. Span your bow.
1-4
1.07
He jams the lever over the string one-handed, fumbling a bolt into the groove.
From the Ashes (Kindled)
U, 1
Kindled. Shot. Deal 12. Pierce 3.
Deal 15. Pierce 4.
2-4; 1-4
1.02
He fires through the smoke of a burnt-out card, the bolt trailing ash.
Overdraw (makes a curse)
U, 1
Shot. Deal 12. Pierce 3. Shuffle a Fouled Bolt into your draw pile.
Deal 15. Pierce 4. Shuffle a Fouled Bolt into your draw pile.
2-4; 1-4
1.09
The prod bends far past safe as he fires, a splinter flying off the tiller.
Double Charge (makes a curse)
U, 1
Span your bow. Your next Shot this round deals 6 more. Shuffle a Fouled Bolt into your draw pile.
...deals 8 more.
1-4
1.03
He forces two bolts into one groove, iron grinding on iron.
Break the Circle
U, 1
The target loses all its Ward. Deal 1, plus 2 for each Ward lost, up to 9.
Deal 3, plus 2 for each Ward lost, up to 11.
2-4; 1-4
1.01
He kicks through a chalk ward-circle, its glowing lines scattering into dust.
Watchful
U, 1
Span your bow. Draw 1 more card next round.
Span your bow. Draw 1 more card next round. Shed 2 stress.
1-4
1.19
He keeps the loaded bow trained on the dark, the bolt's tip catching candlelight.
Long Shot
U, 1
Shot. Deal 7 to a foe in rank 3 or 4. It is Vulnerable this round.
Deal 10 ...
3-4; 3-4
0.99
From the very back he sights over the whole company at a hooded figure far behind the foe line.
Empty Quiver (exhausted pile)
R, 1
Shot. Deal 4, plus 2 for each of your exhausted cards, up to 16. Pierce 3.
Deal 6, plus 2 for each, up to 18. Pierce 3.
2-4; 1-4
1.03
An empty, tattered quiver floats beside its last bolt.
Clean the Lock (clears curses)
R, 1
Take every Fouled Bolt out of your draw and discard piles, at most 4. Span your bow. Your next Shot this fight deals 2 more for each taken.
...3 more for each taken.
1-4
1.00
He picks a rusted bolt out of the crossbow's lock with a bodkin point.
Lantern Quarrel (Ledger: Delve)
R, 1
Shot. Deal 6. The target loses all its Block. Pierce 2.
Deal 8. ... Pierce 3.
2-4; 1-4
0.92
A bolt with a burning rag tied behind its head lights the dark as it flies.
Shepherd's Shot (Ledger: Escort)
R, 1
Shot. Deal 8 to a foe that means to attack. The hero it means to strike gains 4 Block.
Deal 10. The hero gains 6 Block.
2-4; 1-4
0.92
He fires over a cowering pilgrim's head into the foe lunging at him.
Vow of Silver (vow card)
R, 1
Shot. The target loses all its Ward and Confesses to a course you choose. Deal 5.
Deal 8.
2-4; 1-4
0.87
A silver bolt engraved with a vow lies across an open breviary, floating.
Arbalester (18)
The heaviest Shots, the deepest Pierce and faster loading, with cost cuts for a bow loaded in an earlier round.
Card
Rarity, cost
Text
Upgrade
From; hits
Budget
Art
Patient Aim
C, 1
Shot. Deal 6, plus 4 if your bow was Spanned when the round began or the target is Marked. Pierce 2.
Deal 8, ...
2-4; 1-4
1.02
He holds the aim, cheek on the stock, while the foe line shuffles closer.
Windlass Turn
C, 1
Span your bow. Bank 1.
Span your bow. Bank 2.
1-4
1.20
He winds the windlass slowly, counting the clicks of the ratchet.
Wind and Hold
C, 1
Span your bow. Your next Shot this round gains Pierce 3.
...gains Pierce 5.
1-4
1.07
He sets a long war-bolt into the groove and thumbs the nut closed over the string.
Volley
C, X
Shot. Deal 6 for each X. Pierce 2 for each X.
Deal 7 for each X. ...
2-4; 1-4
0.90
He looses bolt after bolt from a rack of loaded crossbows set up behind the pavise.
Arbalest Bolt
U, 2
Shot. Deal 12. Pierce 4. Costs 1 less if your bow was Spanned when the round began.
Deal 15. Pierce 5. ...
2-4; 1-4
1.09
A great steel-prodded arbalest kicks in his arms as the bolt leaves.
Kill Zone
U, 1
Shot. Deal 5. Pierce 4. If the Pierce kills, Span your bow and Prime 2.
Deal 7. Pierce 5. ...
2-4; 1-4
1.16
The second foe in line crumples while he is already reaching for the lever.
Cranked Tight
U, 1
Span your bow. If it was already Spanned, Thrift.
Span your bow. Thrift.
1-4
1.12
The cranequin floats alone, its rack drawn to the last tooth.
Through and Through
R, 1
Shot. Deal 8. Pierce all 4.
Deal 10. Pierce all 5.
2-4; 1-4
1.06
One bolt skewers a whole file of hooded foes in a narrow passage.
Steady the Stock
R, 1
Rite. Your Shots gain Pierce 2. Exhaust.
Rite. Your Shots gain Pierce 3. Exhaust.
1-4
sim
He fits a padded cheek-rest and a new sight to the stock, unhurried.
Siege Quarrel
X, 2
Costs 1 less if your bow was Spanned when the round began. Shot. Deal 13. Pierce 4.
Deal 17. Pierce 5. ...
2-4; 1-4
1.16
A bolt as thick as a thumb splits a foe's shield board in two.
Bolt After Bolt
X, 1
Shot. Deal 7. Pierce 2. If you play another Shot later this round, it costs 1 less.
Deal 9. ...
2-4; 1-4
1.19
He fires and is already slotting the next bolt as the first strikes home.
Cranequin Drill
X, 1
Span your bow. If it can hold another Span, Span it again.
Costs 0.
1-4
1.10
He cranks with practised speed, two loaded bolts laid ready on the pavise.
Deep Draw
X, 1
Shot. Deal 6, plus 2 for each card you have played this round, up to 12. Pierce 2.
Deal 8, plus 2 for each, up to 14. Pierce 2.
2-4; 1-4
1.12
He draws the prod to its limit after a round of steady work, the bow creaking.
Patient Hunter
X, 1
Retain. Span your bow. Your next Shot this round gains Pierce 2.
...gains Pierce 3. Shed 2 stress.
1-4
0.94
A loaded crossbow rests across his knees as he waits in the dark.
Line Them Up
X, 1
Shot. Deal 8. Pierce 3. If the target was moved this round, Pierce all 3 instead.
Deal 10. ...
2-4; 1-4
1.05
A companion's hook drags a foe into line as his bolt flies down it.
Kill Shot
L, 2
Shot. Deal 24. Pierce all, carrying every point the target could not take. Exhaust.
Deal 30.
2-4; 1-4
sim
The bolt bursts out of one foe's back and keeps going down the line.
The Arbalest
L, 1
Rite. Your bow holds one more Span, and the Windlass costs 0. Exhaust.
Costs 0.
1-4
sim
He hauls out a second, heavier crossbow wrapped in oilcloth from his pack.
Siege Engine
L, 2
Rite. At the end of each round, if your bow is Spanned, it fires: deal 8 to the front foe, Pierce 4, and the Span is used. Exhaust.
Deal 11, Pierce 5.
1-4
sim
He lashes the crossbow to the pavise as a standing engine aimed at the foe line.
Inquisitor (18)
Strips Ward, makes foes Confess, punishes foes that do not attack, and hands Ward and Focus to the company. Under Oath and Pursuivant's Writ are the only cards that Confess physical, as ruled.
Card
Rarity, cost
Text
Upgrade
From; hits
Budget
Art
Show Your Hand
C, 1
Deal 3. If the target does not mean to attack this round, deal 3 more and Mark it.
Deal 5. ...
1-4; 1-4
1.08
He kicks over a foe's ritual table, candles and charms scattering.
Searching Gaze
C, 1
The target loses up to 3 Ward. Every hero sheds 2 stress. Prime 1.
...Every hero sheds 3 stress. Prime 2.
1-4; 1-4
0.98
He stares down a hooded caster through the brim's shadow, the company steadying behind him.
Ordeal by Water
C, 1
The target Confesses to Water. Apply 2 Water.
The target Confesses to Water. Apply 3 Water.
2-4; 1-4
1.07
A bound, hooded foe is dunked in a black font, water pouring off its sleeves.
Accusing Shot
C, 1
Shot. The target loses all its Ward and Confesses to a course you choose. Deal 8. Exhaust.
Deal 11. ...
2-4; 1-4
1.09
He fires with the writ still clenched against the stock, the bolt breaking a ward-glow.
Recant
U, 1
The target loses all its Ward. A hero gains that much Ward, plus 1.
...plus 3.
1-4; 1-4
0.94
Pale ward-light peels off a hooded foe and settles over a companion's shoulders.
Ordeal by Fire
U, 1
The target Confesses to Fire. Apply 2 Fire, plus 1 if it has Hex.
...Apply 3 Fire, ...
2-4; 1-4
1.05
A heated iron brand floats over a bed of coals.
Writ of Accusation
U, 2
Every foe Confesses to a course you choose for 3 rounds.
Costs 1.
1-4
1.09
A long writ with a dozen dangling seals unrolls in the air.
The Pricking
R, 1
The target loses all its Ward and Confesses to a course you choose. Every hero gains 1 Focus.
...Every hero gains 2 Focus.
1-4; 1-4
1.15
A long witch-pricker's needle floats point-down over a scrap of skin-coloured vellum.
Under Oath
R, 1
The target Confesses to physical or to a course you choose. Deal 3.
...Deal 6.
1-4; 1-4
0.90
A foe's gauntleted hand is pressed flat on an iron-bound Bible.
Iron Collar
X, 1
The target Confesses to a course you choose. Apply 1 Stable of it. A hero gains 1 Focus.
...Apply 2 Stable of it. ...
1-4; 1-4
1.06
A heavy iron confession collar floats open on its hinge.
Pricker's Needle
X, 1
Deal 1. The target loses all its Ward. If it lost any, it Confesses to a course you choose.
Deal 4. ...
1-4; 1-4
1.00
He drives a long needle into a struggling foe's forearm, ward-light bleeding out of the wound.
No Sanctuary
X, 1
Every foe loses 2 Ward. Shed 2 stress for each foe that lost any.
Every foe loses 3 Ward. ...
1-4
1.12
He tears down a shrine's warding charms while the foes behind it flinch.
Stripped Bare
X, 1
The target loses all its Ward and up to 4 Block. Deal 2.
...Deal 4.
1-4; 1-4
1.02
He rips the charms and the rusted mail off a kneeling foe in one pull.
Silence the Caster
X, 1
The target loses all its Ward. If it does not mean to attack this round, its next action keeps only its first effect. Deal 3.
...Deal 5.
1-4; 1-4
1.03
He clamps a scold's bridle over a hooded caster's mouth.
Witness Against It
X, 1
The target Confesses to every course it already carries.
...Deal 3.
1-4; 1-4
1.03
Three hooded witnesses point at a foe from the shadows behind him.
Auto-da-fe
L, 1
Rite. Each time a course lands on a Confessed foe, it gains 1 more stack. Exhaust.
Costs 0.
1-4
sim
A pyre stands ready in a town square, the crowd only silhouettes.
Pursuivant's Writ
L, 2
Every foe loses all its Ward and Confesses to physical and every course for 2 rounds. Exhaust.
Costs 1.
1-4
sim
He holds up a writ heavy with seals, and every foe's ward-light gutters out at once.
Book of Names
L, 1
Rite. The first time each round a foe gains Ward, it loses that Ward and you gain it. Exhaust.
Costs 0.
1-4
sim
A thick ledger of names floats open, the newest entry still wet.
Pyrewarden (18)
Fire and holy-water bolts whose courses travel down the foe line: Scald (Fire and Water) and Electrocute (Lightning and Water) set off across several foes, and burning foes pass their Fire on when they die.
Card
Rarity, cost
Text
Upgrade
From; hits
Budget
Art
Incendiary Quarrel
C, 1
Shot. Deal 4. Apply 2 Fire. Pierce 2, carrying 1 Fire.
Deal 6. Apply 3 Fire. Pierce 2, carrying 1 Fire.
2-4; 1-4
0.82
A bolt wrapped in burning tow streaks through one foe and sets the next alight.
Wet the Kindling
C, 1
Apply 2 Water to the target and to the foe behind it. If either carries Fire, Conjoin it. Exhaust unless this is first in the Ordo.
Apply 3 Water ...
2-4; 1-4
1.07
He sloshes a bucket of holy water down a line of hooded foes standing in smouldering straw.
Pitch-Soaked Bolt
C, 1
Shot. Deal 8. Apply 5 Fire. Pierce 1. Exhaust.
Deal 10. Apply 6 Fire. ...
2-4; 1-4
1.17
A black, dripping bolt bursts into flame on impact.
Sprinkle the Line
C, 1
Apply 2 Water and deal 1 to every foe. Exhaust unless this is last in the Ordo.
Apply 3 Water ...
2-4
1.09
He swings the aspergill in a wide arc, holy water spattering the whole foe line.
Brand
U, 1
Apply 2 Fire. If the target has Water, Conjoin. Handoff: Bank 1.
Apply 3 Fire. ...
1-3; 1-3
0.99
He presses a glowing brand to a foe's shoulder, steam rising where it was wet.
Kindling Line
U, 2
Costs 1 less if a foe already carries Fire. Shot. Deal 7. Pierce 3. Apply 2 Fire to the target and every foe behind it.
Deal 9. ...
2-4; 1-4
1.02
A burning bolt leaves a line of fire across the floor through every foe in its path.
Cleansing Rain
U, 1
A hero loses 2 ailment stacks. The target foe gains 2 Water. Deal 2. Handoff: the hero sheds 4 stress.
...loses 3 ailment stacks. ...
1-4; 1-4
1.19
He empties a holy-water flask over a companion's burns, the runoff hissing toward a foe.
Scald the Line
R, 1
Shot. Deal 6. Apply 1 Volatile Water to the target and every foe behind it.
Deal 8. Apply 2 Volatile Water to the target, 1 to every foe behind it.
2-4; 1-4
1.00
A bolt trailing scalding steam bursts through a line of foes already smouldering.
Heretic's Stake
R, 1
Apply 3 Fire, plus 2 if the target has Doom. If the target dies this round, the foe behind it gains 2 Volatile Fire.
Apply 4 Fire, ...
1-4; 1-4
1.04
A charred stake rises from a heap of kindling, chains hanging slack.
Burning Quarrel
X, 1
Shot. Deal 6. Apply 3 Fire. Pierce 2, carrying the course.
Deal 8. Apply 3 Fire. ...
2-4; 1-4
1.12
A bolt trailing a ribbon of fire passes through a foe and lights the one behind.
Ash on the Wind
X, 1
Every foe carrying Fire gains 1 more Fire and 1 Water.
...2 more Fire and 1 Water.
1-4
1.00
Ash and embers drift over a dark field toward a row of hooded figures.
Smoke the Witch
X, 1
Apply 3 Fire and 1 Volatile Water.
Apply 4 Fire and 1 Volatile Water.
1-4; 1-4
0.94
A smouldering bundle of green wood belches smoke over a coughing caster.
Torch the Rafters
X, 2
Apply 2 Fire to every foe. Deal 2 to every foe. Conjoin one Fire on the front foe.
Apply 3 Fire to every foe. ...
2-4
1.10
He fires a burning bolt into the rafters and flaming thatch falls on the foes below.
Blessed Font
X, 1
Apply 3 Water to the target. Every hero sheds 2 stress.
Apply 4 Water. Every hero sheds 3 stress.
1-4; 1-4
1.08
A stone font floats, brimming with water that holds a cold blue light.
Pyre Watch
X, 0
Retain. Apply 1 Fire to the target and 1 to the foe behind it.
Retain. Apply 2 Fire to the target and 1 to the foe behind it.
1-4; 1-4
1.01
He sits by a low fire at night, a bolt's head resting in the coals.
Pyre of the Damned
L, 2
Shot. Deal 10. Apply 3 Volatile Fire to the target and every foe behind it. Exhaust.
Deal 14.
2-4; 1-4
sim
A whole line of foes goes up in one roaring column of flame.
Trial by Water
L, 1
Rite. Each time a foe dies carrying Water, every other foe gains 2 Water. Exhaust.
Costs 0.
1-4
sim
A ducking stool hangs over black water, its chair empty and dripping.
Ashfall
L, 2
Rite. At the end of each round, each foe carrying Fire Conjoins one stack. Exhaust.
Costs 1.
1-4
sim
Ash falls like snow on a burning town, every ember flaring as it lands.
Two of his paths, and other callings (15)
Nine cards reward mixing his paths; six pay off another calling's mechanic: Prime (Oracle), Mark (Duelist), pulls (Billman and Hexweaver), Volatile Lightning (Elementalist), held courses (Vessel) and flasks (Alchemist).
Card
Rarity, cost
Text
Upgrade
From; hits
Ties
Budget
Art
Silvered Bodkin
U, 1
Shot. The target loses all its Ward and up to 3 Block. Deal 7. Pierce 2.
Deal 9. ...
2-4; 1-4
arbalester + inquisitor
1.12
A silver-washed bodkin point punches through mail and ward-light together.
Fire-Lance Bolt
U, 2
Shot. Deal 12. Apply 2 Fire. Pierce 4, carrying 2 Fire.
Deal 15. ...
2-4; 1-4
arbalester + pyrewarden
1.13
A long bolt with a burning sleeve drives through two foes and leaves both alight.
Witch's Bridle
R, 1
Rite. A foe carrying Fire cannot gain Ward. Exhaust.
Costs 0.
1-4
inquisitor + pyrewarden
sim
An iron scold's bridle floats, its gag-plate glowing red from the coals.
Standing Accusation
R, 1
Rite. Each time a Confessed foe dies, Span your bow. Exhaust.
Costs 0.
1-4
arbalester + inquisitor
sim
A nailed-up writ of accusation flutters on a church door, half its names struck through.
Hissing Quarrel
C, 1
Shot. Deal 7. Apply 2 Water. Pierce 2, carrying 1 Water. Exhaust unless this is last in the Ordo.
Deal 9. ...
2-4; 1-4
arbalester + pyrewarden
1.05
A bolt sheathed in a dripping waxed sleeve bursts in a spray of holy water.
Burn the Book
U, 1
The target loses all its Ward. Apply 1 Fire for each Ward lost, up to 5. Deal 2.
...up to 7. Deal 3.
1-4; 1-4
inquisitor + pyrewarden
0.93
A grimoire floats open, its pages curling in green-edged flame.
Hunter's Patience
U, 1
Span your bow. If the target does not mean to attack or was Delayed this round, your next Shot this round deals 5 more.
...deals 7 more.
1-4; 1-4
arbalester + inquisitor
1.07
He waits in a ruined doorway while a hooded caster chants, bow already loaded.
Cleansing Flame
U, 1
The target Confesses to Fire. Apply 3 Fire. A hero loses 1 ailment stack. Exhaust unless it is played on a Handoff.
...Apply 4 Fire. ...
1-4; 1-4
inquisitor + pyrewarden
1.00
He passes a companion's wound through a candle flame while staring down a foe.
The Long Hunt
R, 2
Shot. The target loses all its Ward and Confesses to a course you choose. Deal 9. Apply 2 of that course. Pierce 3, carrying 1.
Deal 12. ...
2-4; 1-4
all three
1.07
A long trail of ash and broken charms leads to him standing over a fallen witch.
Called Shot
U, 1
Shot. Deal 7, plus double any Prime spent on it. Pierce 2.
Deal 9. ...
2-4; 1-4
oracle
1.06
An hourglass's falling sand lines up with his sights as he fires.
Execution Bolt
U, 1
Shot. Deal 9. If the target is Marked, Execute 8.
Deal 11. ... Execute 10.
2-4; 1-4
duelist
1.02
He fires at a foe a duellist has already cut and singled out.
Lined Up
C, 1
Shot. Deal 6. Pierce 2, or Pierce 5 if the target was moved this round.
Deal 8. ...
2-4; 1-4
billman and hexweaver
0.81
A foe dragged forward by a bill-hook stumbles straight into his line of fire.
Spark Rod
U, 1
Shot. Deal 7. Apply 1 Volatile Lightning. If the target has Water, Pierce 4.
Deal 9. ...
2-4; 1-4
elementalist
1.00
A copper-tipped bolt crackles as it strikes a soaked foe and arcs to the next.
Reliquary Bolt
U, 1
Shot. Deal 6. If the Vessel holds 3 or more courses, the target Confesses to its largest held course.
Deal 8. ...
2-4; 1-4
vessel
0.81
A bolt with a tiny relic-case for a head glows with many colours as it flies.
Dipped Quarrel
R, 1
Shot. Deal 8. Dosed: apply 3 of a course you choose and Pierce 3.
Deal 10. ...
2-4; 1-4
alchemist
1.01
He dips a bolt's head into an alchemist's open flask before loading.