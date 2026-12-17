
Ostium new callings: Pursuivant and Billman (design spec)
 · 
Status
This is the design layer for two new callings: rules, stats, ranks, starter decks, all six paths, hybrids and the shape of each card pool. Nothing here is built. The full card lists (about 105 cards a calling, written in the content DSL with budgets) come next, after Cole signs off on this layer.

Final names (Cole, 2026-12-12). Pursuivant (the crossbow calling) and Billman (the English bill calling); paths Arbalester, Inquisitor and Pyrewarden, and Hookman, Shieldmate and Breaker. Card names can still change in review.

Grounded in the current data. Numbers come from cards.json, heroes.json, paths.json, enemies.json, combat.gd and run.gd on living-ink, and from the card budget in GATE3_SPEC.md.

New vocabulary is kept small. Only three new rules words: Span (with Shot), Pierce and Confess. Everything else uses wording the game already has (Pull, Block, Ward, Guard, the hero in front).
Order (Cole, 2026-12-12): the Duelist reach and Ward changes come first and are simmed, so the new callings' cards are measured against the updated catalog.
Implementation status
As of , both callings are fully wired in the game and only their card art is missing. The branch is new-callings-wired (GitHub), now merged into living-ink. The game’s data/cards.json holds the final card wording and numbers; the card tabs here are the design draft and differ in places (listed below).
Area
State
Engine
Span, Shot, Pierce (with overkill and carried courses), Confess, moving foes, the hero in front, Block and Armor breaking: built and tested (tests/callings_test.gd, in the release gate)
Cards
All 209 with real effects; budget medians 1.02 (Pursuivant) and 1.03 (Billman), against 1.02 for the rest of the library
Paths
6 riders, 3-tier passives, 6 masteries and 12 hybrids; every rider and mastery tested
Starting decks
6 path decks (Ostia 80 each, after a task)
Locked cards
58 per calling, with tasks; two Ledger cards each tied to a descent shape
Unlock
Callings are earned, not bought. Pursuivant: slay 15 warded foes. Billman: win a descent with the Bulwark and the Duelist in the company. Alchemist: 10 Conjunctions. Oracle: clear the Drowned Kingdom. Hexweaver: win a fight with a hero on Death’s Door. Vessel stays secret
Chapter House
New Callings tab: every calling’s portrait, stats, ranks, kit, paths with riders, starting deck as cards, and its deed with progress
Ward
99 warded foes, at least 5 in every world but the Crypt; 12 magical elites and rulers start a fight with Ward (5 for elites, 8 for rulers), not scaled by Threat
Duelist reach
Applied: 23 blade and Bleed cards hit ranks 1 and 2; Blood Cup, Fleam and Blade Wheel now reach the foes in ranks 1 and 2
Art still to do
209 card pictures; portraits (ui/portraits/<key>.png, _oval, _full) are now in the game too, with the rigs, motions (first pass) and hub poses; only the card pictures remain
Wording and numbers changed while wiring. Recant and Iron Collar give to the hero in front of you (you, if none). Cleansing Rain and Cleansing Flame help the hero with the most ailments. Shoulder Check swaps you with the hero in front and is played from ranks 2-3. Step Up, Two as One, Lean In, Into Their Reach and Brothers empower the next hit. Bill Hook is renamed Hook the Knee (the Bulwark has a Billhook). Notch the Edge reads “first strips up to 3 of its target’s Block”. Gatebreaker strips Armor first, then deals 18 if there was any. Thrust deals 6 (8 upgraded), after the sims. Retuned: Through the Gap 3, Ash on the Wind 2 Fire, Shepherd’s Shot 10 and 5 Block, Reliquary 8, Their Fight Is Mine 5/11, Feed the Line 5, Lean In 5 and 3 Block, Soak and Hold 3, Steady Them 6, Called Shot 9, Smoke the Witch 4, Shell Breaker 1, Bolt After Bolt 5, Quick Quarrel 4, Notch 3.
Ground rules from the existing cast
Both callings must match the Bulwark's shape, the most complete calling on paper: 102 cards, three paths, a kit, a 10-card starter deck.
Part
What the Bulwark has
Target for each new calling
Starter deck
10 cards, 5 different (rarity S)
Same
Kit
1 base kit (Bar the Door, cost 0) plus 1 path kit per path (rarity K)
Same: 4 kit cards
Paths
3, each with a rider (level 4, runs on every card of the path), a mastery (level 10) and a path kit
Same
Path hybrids
6 (each path crossing into each other path)
Same
Cards by rarity
C 25, U 26, R 15, X 17, L 9, S 6, K 4
About the same, 100 to 110 cards
Cards by archetype
core 24, about 17 to 19 per path, 9 tying two of its paths, a few tying another calling
Same
Layers added since
2 exhausted-pile cards, Wake, Kindled or Offer cards, a self-made curse set (2 cards and a clearing rare), 2 Ledger cards, vow cards, about a third locked behind the Codex
Same, designed in from the start
Budget. One vigour buys about 6 points at common (1 damage = 1, 1 Block = 0.85, 1 Ward = 1.5, 1 Stable stack = 1.2, Move a foe 1 rank = 2). Rarity multipliers: starter 0.95, uncommon 1.15, rare 1.3, path 1.2. Legendaries are checked only in the simulator.
Ranks and company size. Heroes and foes each stand in ranks 1 to 4. Players start with 3 heroes and most play 4 after the first descent, so every rule here is checked at both sizes. Foes already scale with company size (4 heroes: foe HP x1.3, damage x1.15), and vigour is 2 per hero.
Scope tests. Every path must pass all four before its cards are written:

Its mechanic carries about 18 different cards plus a mastery, not one effect at several sizes.

It ties into at least two other callings' mechanics.

It works at 3 and 4 heroes, and without the other new calling in the company.

It does not take over another calling's main mechanic.
Pursuivant: identity, stats and ranks
The Pursuivant is a mid-rank crossbow hero: few shots, each one heavy, driven through the line, and the company's answer to magical foes.

Blurb draft: The Hunter. Spans the bow between blows, drives each bolt through the line, and strips the warding from anything that hides behind magic.

Role in a company: burst damage on a schedule, damage to the foe behind the target, and opening warded or resistant foes for the course-laying callings.

Elemental play: Confession (any course), and Fire and Water bolts on the Pyrewarden path.
Who he is: a disgraced churchman, once of the Church and cast out, who now hunts by his own practice of the faith. He keeps his old church kit, its gold tarnished and worn, and the abbey's Hexweaver is a standing source of friction in recruit text and keeper lines.
Stat
Pursuivant
Cast range for comparison
HP
32
28 (Oracle) to 48 (Bulwark)
Armor
0
0, Bulwark 2
Grit
2
1 to 3
Where his cards can be played from (target share of the pool):
Rank 1
Rank 2
Rank 3
Rank 4
about 15%
about 100%
about 100%
about 50%
Ranks 2 and 3 are home, like the Vessel. Rank 1 is point-blank: only a few cards work there, so he never crowds the front line. Rank 4 holds about half the pool, so he can stand at the back in a company of 4 without losing his deck. Shots reach every foe rank, but most of his attacks lean on Pierce, which rewards aiming at the front of the foe line.
Pursuivant: core mechanics
Three rules carry the calling: Span and Shot (loading the bow), Pierce (bolts that carry on to the foe behind), and Confess (opening a foe to a course). Ward stripping uses wording the game already has.
Span and Shot

Span: your bow becomes Spanned. A bow holds one Span; spanning it again does nothing unless the card says otherwise.

Shot (keyword): the card needs your bow Spanned when it resolves, and uses the Span. If the bow is not Spanned, the card fizzles, as Kindled cards do.

Timing: Spanned is checked when the Shot resolves in the Ordo. A Span earlier in the same Ordo loads it in time; a Span later in the Ordo loads it for next round.

Duration: Spanned lasts until a Shot uses it or the fight ends. It carries across rounds, so a cheap round can store a shot.

Interactions: an Echo copy of a Shot needs a fresh Span. A Frozen hero plays only kit and flasks, so he can Span but not shoot. Spanned shows as a status chip on his plate.

Pricing: a Span is worth about 3.5 points. A 1-vigour Shot spends it, so it carries about 11 to 13 points (6 for its vigour, 3.5 for the Span, a small premium for banking). Cards that Span carry 2 to 3 points of something else.
Pierce N

After the hit, the foe directly behind the target takes N, plus any damage the target could not take because it died.

Pierce damage is physical unless the card names a course, so Block on the second foe stops it as usual.

Pierce reaches one foe. "Pierce all" (rares only) hits every foe behind the target for N each.

A foe that spans two ranks counts as one foe; the foe behind it is the next one.

Pricing: about 0.75 points per point of Pierce, since a foe stands behind the target in most fights. In the first half of a world (usually 2 foes) it is worth a little less.

Name: the engine already has a pierce flag that means "past Block", but no card text uses the word: the three cards that skip Block say "ignoring Block". Only the internal flag is renamed, and the keyword is Pierce.
Ward stripping (existing wording)

"The target loses N Ward" or "The target loses all its Ward" (the engine's CONS(s="ward")).

Ward stops course stacks, not damage, so stripping it helps every hero who lays courses.

64 of the 290 foes have a move that gives Ward (to themselves or their allies). Each Ward stripped is priced at about 1 point, since it only counts when present.
Confess

Confess: the target's resistance to a course you choose steps down one level for 2 rounds: immune to resists, resists to normal, normal to weak.

The player picks the course, as with every course-changing card.

Confessing the same course again refreshes the rounds; it does not step down twice (the Inquisitor's mastery changes that).

A ruler phase that changes resistances does not end Confession; the step applies to the new resistance.

Why it matters: 289 of the 290 foes have a resistance or weakness. The data holds 373 course resistances and 36 course immunities.

Pricing: about 4 points, like Vulnerable for one course.
Engine needs

A Spanned status, the Shot gate and its fizzle.

Pierce: damage to the foe behind, plus overkill carry; the old internal `pierce` flag renamed.

Confess: a per-course status with rounds that steps resistances in the course damage code (combat.gd around line 2494).
Pursuivant: kit and starter deck
Loading the bow costs vigour (Cole, 2026-12-12), so every Span is a choice against playing another card. The kit makes loading always possible, so a Shot is never dead in hand. Four of the ten starter cards are Shots, one a 2-cost heavy bolt; only one card gives Block. Numbers below are after the audit; the Pursuivant cards tab carries upgrades, budgets and art briefs.
Kit: Windlass (cost 1, once a round, ranks 1 to 4). Span your bow.
Card
Copies
Cost
Text
Quarrel
3
1
Shot. Deal 8. Pierce 2.
Heavy Quarrel
1
2
Shot. Deal 14. Pierce 4.
Snap Shot
2
1
Deal 3. Pierce 2. If your bow is Spanned, deal 2 more.
Goat's-Foot Lever
1
1
Span your bow. If it was already Spanned, your next Shot this round deals 4 more.
Pavise
1
1
Gain 5 Block. If your bow is Spanned, gain 2 more.
Silvered Quarrel
1
1
Shot. The target loses all its Ward. Deal 4, plus 2 for each Ward lost, up to 12.
Aspergill
1
1
Deal 2. Apply 2 Water. The foe behind the target gains 1 Water.

A Span is worth 4.2 points, the Windlass kit's value at the library's kit rate, and a Shot spends one. A Windlass and a Quarrel cost 2 vigour together and deal 8, plus 2 to the foe behind.

Why only one Block card: of the 625 foe attack intents, 41% aim at the front rank, 17% at the rearmost hero, 12% at ranks 1 and 2, 11% at every hero, 7% at random, and 1% at rank 3 alone. In a company of 4, rank 3 is aimed at by about 15% of foe attacks, mostly the every-hero kind; in a company of 3 he is the rearmost hero, so the Pavise still earns its place.

Snap Shot is the point-blank card: it works from rank 1 and does not need the bow. Aspergill lays Stable Water for any other course to set off.
Pursuivant: paths
Each path pulls the calling a different way: the Arbalester makes the biggest shots, the Inquisitor opens foes for the company, and the Pyrewarden carries courses down the foe line.

Arbalester
Inquisitor
Pyrewarden
Idea
Heaviest Shots, deepest Pierce, faster loading
Strip Ward, Confess, punish casters, feed the company's courses
Fire and Water bolts whose courses travel down the line
Rider (level 4, on every path card)
Pierce 1.
If its foe has Ward or has Confessed, it takes 2.
The foe behind its foe gains 1 stack of the largest course on its foe.
Mastery (level 10)
Brace of Bows: your bow holds two Spans, so two Shots can go in one Ordo with no Span between them, once both are loaded.
Put to the Question: Confess steps a resistance down two levels (immune to normal, resists to weak).
The Stake: a foe that dies carrying Fire passes all of it to the foe behind it.
Path kit
Cranequin (1): Span your bow. Your next Shot this fight deals 3 more.
Name the Witch (1): The target loses 2 Ward and Confesses to a course you choose.
Tinder (1): Apply 1 Fire to the target and 1 to the foe behind it.
Elemental play
Light: through teammates (Prime, Mark, Volatile on the shot's target)
Confess any course; Focus and Ward handed to heroes
Fire and Water, Scald and Electrocute down the line
Arbalester: card themes (about 18 cards)

Heavy 2-cost Shots, the largest single hits in the calling.

Cards that pay more while the bow is Spanned without using the Span.

Cheap loading: Spans that draw, cost 0 after another hero's card (Thrift and Handoff), or Bank.

Patience: Shots that grow if the bow was already Spanned at the start of the round.

Overkill: a Pierce that kills re-Spans the bow.

"Pierce all" rares for long foe lines and summoners.

Ordo position: Kept-last Shots, Wake Shots after exhausted cards.

Pavise defence variants that scale with Spanned.
Sample cards:

Arbalest Bolt (U, 2): Shot. Deal 14. Pierce 5.

Through and Through (R, 1): Shot. Deal 8. Pierce all 4.

Patient Aim (C, 1): Shot. Deal 8, plus 4 if your bow was Spanned when the round began. Pierce 2.

Legendary, Kill Shot (L, 2): Shot. Deal 30. Pierce all, carrying every point the target could not take. Exhaust.
Inquisitor: card themes (about 18 cards)

Ward stripping that deals damage per Ward lost.

Confess variants: every foe Confesses one course; Confess for 3 rounds; Confess to the course the target carries most.

Witch trials: more damage against a foe that does not mean to attack this round (casters, healers, summoners).

Ward taken from a foe handed to a hero.

Focus for the company per Ward stripped, so the next course lands larger.

Stress shed when a foe loses Ward (the company's nerve steadies).

Cards that count Confessed foes or the steps a foe has lost.
Sample cards:

Ordeal by Water (U, 1): The target Confesses to Water. Apply 2 Water. If it had Ward, it loses all of it and takes 3 for each lost, up to 12.

Recant (R, 1): The target loses all its Ward. A hero gains that much Ward, and every hero gains 1 Focus.

Show Your Hand (C, 1): Deal 5. If the target does not mean to attack this round, deal 5 more.

Legendary, Auto-da-fe (L, 1): Rite. Each time a course lands on a Confessed foe, it gains 1 more stack. Exhaust.
Pyrewarden: card themes (about 18 cards)

Fire and Water Shots that lay their course on the target and carry it on with Pierce.

Wetting the line, then Scald or Electrocute down it (Electrocute already chains to every Soaked unit).

Conjoin at the back: set off what sits on the foe behind the target.

Kill payoffs: a foe that dies carrying Fire spreads it.

Holy water for heroes: cleanse an ailment from the hero in front and turn it into Water on a foe.

Volatile bolts at uncommon and rare, priced as the budget's Volatile rate.
Sample cards:

Incendiary Quarrel (C, 1): Shot. Deal 7. Apply 2 Fire. Pierce 2, carrying 1 Fire.

Wet the Kindling (U, 1): Apply 2 Water to the target and to the foe behind it. If either carries Fire, Conjoin it.

Legendary, Pyre of the Damned (L, 2): Shot. Deal 10. Apply 3 Volatile Fire to the target and to every foe behind it. Exhaust.
All card text here is first draft. Every card is priced and rewritten in the card-list pass.
Pursuivant: path hybrids and ties to other callings
The six hybrids follow the existing format: the first path is the deck's main path, the second the one it crosses into.
Hybrid
Rule
Arbalester into Inquisitor
A Shot at a foe with Ward strips all of it before the hit.
Arbalester into Pyrewarden
Your Pierce also lays 1 Fire on the foe behind.
Inquisitor into Arbalester
Stripping 3 or more Ward with one card Spans your bow.
Inquisitor into Pyrewarden
A foe that Confesses to Fire or Water gains 1 of it.
Pyrewarden into Arbalester
A Shot at a foe carrying Fire gains Pierce 2.
Pyrewarden into Inquisitor
Confessing a foe to a course it carries Conjoins one stack of it.
Ties to other callings (scope test 2):
Path
Ties
Arbalester
Oracle (Fatebinder's Prime lands on one action, so a Prime on a Shot is the biggest single hit in the game); Duelist (Mark, Executioner's execute line after a Pierce); Hexweaver and the Billman (pulls that line foes up for Pierce)
Inquisitor
Every course layer: Elementalist, Alchemist, Hexweaver and Vessel all lose stacks to Ward, and all gain from Confess; Oracle (Delay a caster while it is stripped); Elementalist and Alchemist Focus
Pyrewarden
Elementalist Catalyst (Conjunctions); Alchemist (Fire and Water flasks); Vessel Mouth (giving held courses); Billman Breaker (Water plus any Frost makes Freeze, which a physical hit Shatters)
Lore tie: a Pursuivant in the same abbey as a Hexweaver (cunning folk) is deliberate friction, worth a few lines in recruit text and keeper dialogue. It is a story choice for Cole, not a mechanic.
Billman: identity, stats and ranks
The Billman is a flexible front-liner, half defence and half offence: he holds rank 1 or fights from rank 2 behind another front-liner, and his reach makes foe rank 3 a normal target. Today 14% of the Bulwark's attacks reach rank 3 and 52% of the Duelist's do; nearly all of the Billman's will.

Blurb draft: The Long Arm. Reaches past the front of the line, drags foes where the company wants them, and keeps the hero beside him standing.

Role in a company: a third real rank-1 hero (with the Bulwark and Duelist), a rank-2 partner for either of them, foe movement, and breaking Block and Armor.

Elemental play: moving a foe can set off its courses (Hookman), and his heavy physical blows Shatter Frozen foes (Breaker).
Stat
Billman
Cast range for comparison
HP
40
28 (Oracle) to 48 (Bulwark)
Armor
1
0, Bulwark 2
Grit
2
1 to 3
Where his cards can be played from (target share of the pool):
Rank 1
Rank 2
Rank 3
Rank 4
about 100%
about 100%
about 35%
about 5%
Reach. Most of his attacks hit foe ranks 1 to 3 (the card's hit field), from rank 1 or rank 2. That is already how the data marks reach, so it needs no keyword. A few Shieldmate cards work from rank 3, over two heroes' shoulders.
He sits between the Bulwark (48 HP, Armor 2, pure defence) and the Duelist (34 HP, no Armor, dodging). With 40 HP and 1 Armor he can take rank 1 for a fight, but he is happiest with a tank in front of him.
Billman: core mechanics
The Billman needs no new keyword. His four rules all use wording the game already has; two need small engine additions.
Reach (no keyword)

His attacks list foe ranks 1 to 3 in their hit field. Card text stays plain ("Deal 6."); the targeting shows the reach.

Sweeps hit two neighbouring foe ranks: "Deal 6 to the foes in ranks 1 and 2" or "in ranks 2 and 3".
Pulling foes (existing wording)

"Pull the target forward 1" (the engine's PULL), priced at 2 points per rank as the budget sets.

Cards already read "if the target was moved this round" (the moved quantity) and Stun a moved foe (BASHSTUN), so pulls pay off with the Duelist, Alchemist and Bulwark cards that exist.

Pulling the right foe into rank 1 also decides who the foes' rank-1 attacks hit, under the ruling that a strike aimed at a rank hits whoever stands there.
The hero in front (existing target, one new condition)

The hero in front is the hero in the rank directly ahead of him (the engine's in_front).

Conditions use the game's intent wording: "If a foe means to strike the hero in front of you". Heroes resolve their Ordo before foes act, so "was struck this round" would almost never be true; intent is what the player can plan around.

In rank 1 there is no hero in front. Every such card still does its base effect there, so the Billman is never dead in rank 1 (scope test 3).
Breaking Block and Armor (existing wording, one engine change)

"The target loses N Block" or "loses all its Block" (the engine's CONS(s="block")). 143 of the 290 foes have a move that gives Block.

"The target loses N Armor for the fight": the engine's LOSE_ARMOR exists but is marked enemy use, so hero cards need it opened. Since the playtest rework, Armor is plating that refills each round, so each point removed lowers every later round's soak.

Armor in the data: every ruler (2 to 4), 59 of 60 elites (2 to 4), 58 of 185 ordinary foes (1 to 3). Breaking Armor is mostly an elite and ruler tool, which is where a front-liner's damage matters most.

Pricing: Block removed about 0.8 points a point, since stripped Block is damage the company no longer wastes, and strips are capped on cheap cards. Foe Block moves give a median of 8 (foes), 10 (elites) and 16 (rulers) at base, up to 22; Armor removed about 5 points a point against elites and rulers, less on cards usable against any foe.
Engine needs

A condition that reads the hero in front ("a foe means to strike the hero in front of you", their Block).

LOSE_ARMOR opened to hero cards.

A hero rite trigger for "a foe is moved" (foes already have a moved trait trigger), for the Hookman's mastery.
Billman: kit and starter deck
The kit is a free pull every round, the Billman's signature act. The starter deck shows each of his three paths: reach and sweeps, a pull, a Block break, and one card for the hero in front. Numbers below are after the audit; the Billman cards tab carries upgrades, budgets and art briefs.
Kit: Hook (cost 0, once a round, ranks 1 and 2). Pull a foe in ranks 2 to 4 forward 1.
Card
Copies
Cost
Text
Thrust
3
1
Deal 5. (hits foes 1 to 3)
Hewing Stroke
2
2
Deal 6 to the foes in ranks 1 and 2.
Hold the Haft
2
1
Gain 5 Block. The hero in front of you gains 2 Block.
Bill Hook
1
1
Pull the target forward 1. Deal 2. If it now stands in rank 1, deal 3 more.
Beak Spike
1
1
Deal 4. The target loses up to 3 Block.
Over the Shoulder
1
1
Deal 4. If a foe means to strike the hero in front of you, deal 4 more.

Thrust stays at 5 (the Bulwark's Mace Blow deals 6) because it reaches the third foe rank.

In rank 1 he loses only Over the Shoulder and the Block share of Hold the Haft; nine of ten cards still work.

The free pull prices at 0.80 of a kit in the budget tool. If the sim shows it is too strong, Cole's fallback is that Hook always pulls the target to rank 1 and costs 1 vigour per rank moved; a variant keeps the first rank free. Either needs a cost that reads the target, which the engine does not have yet.
Billman: paths
The Hookman moves foes, the Shieldmate fights for and through the hero in front, and the Breaker sweeps and breaks defences.

Hookman
Shieldmate
Breaker
Idea
Pull, push and swap foes; moved foes pay
Fight from behind a front-liner; Block and damage flow between him and the hero in front
Two-rank sweeps; break Block and Armor; Shatter
Rider (level 4, on every path card)
If its foe was moved this round, it takes 2.
The hero in front of you gains 2 Block (you, if no hero is in front).
Its foe loses 2 Block.
Mastery (level 10)
Undertow: each time any hero moves a foe, one Stable stack on it becomes Volatile (once per foe each round).
Shoulder to Shoulder: each time the hero in front of you plays an attack, your next attack this round deals 3 more (up to 9).
Splitter: a foe your card leaves with no Block and no Armor is Vulnerable for 1 round (once per foe each round).
Path kit
Drag Under (1): Pull the target forward 1. Conjoin one stack on it.
Close Up (1): Swap with the hero in front of you. They gain 4 Block.
Overhead (1): Deal 4. The target loses 1 Armor for the fight.
Elemental play
Moving a foe Conjoins its courses
Light: pays off the hero in front's courses and Thorns
Shatters Frozen foes; Frost and Water from teammates set it up
Hookman: card themes (about 18 cards)

Pulls to rank 1, priced per rank moved.

Pushes that send a foe back into a Pierce line or away from a wounded hero.

Swapping two foes.

Payoffs on moved foes: damage, Bleed from the hook, Stun through the existing "if moved" rule.

Holding a foe in place: Anchor stops summoners and foes that step back.

A few "hold the rank" cards: a foe that enters rank 1 this round takes damage (folded in from the dropped Hold the Rank path).

Cards that count how many times foes were moved this round, by any hero.
Sample cards:

Drag Down (C, 1): Pull the target forward 2. Deal 2.

Into the Press (R, 1): Pull the target into rank 1. It is Vulnerable this round.

Legendary, The Long Gaff (L, 1): Rite. The first time each round a foe is moved, it takes 6 and Conjoins one stack. Exhaust.
Shieldmate: card themes (about 18 cards)

Attacks that pay more if a foe means to strike the hero in front.

Block, Ward or Fortify given to the hero in front.

Swaps with the hero in front: step up to take a hit, or step back after they act.

Handoff cards that follow the hero in front's card in the Ordo.

Borrowing from the hero in front: their Thorns, Momentum or courses add to his hit.

Taking stress off the hero in front.

A few cards from rank 3, over two shoulders.
Sample cards:

Shield and Spear (C, 1): Deal 4. The hero in front of you gains 3 Block.

Step Up (U, 1): Swap with the hero in front of you. Gain 6 Block. Your next attack this round deals 4 more.

Two as One (R, 2): Deal 8. The next attack this round by the hero in front of you deals 8 more.

Legendary, The Schiltron (L, 2): Rite. While a hero stands in front of you, they take 2 less from each hit and you deal 2 more. Exhaust.
Breaker: card themes (about 18 cards)

Sweeps across foe ranks 1 and 2, or 2 and 3.

Block removal that deals damage per Block lost.

Armor breaking for the fight, aimed at elites and rulers.

Shatter payoffs: more against Frozen foes; cards that ask a teammate for Frost or Water.

Heavy 2-cost blows, Kept-last in the Ordo.

Reckless swings that cost his own Block for damage.
Sample cards:

Crack the Shell (C, 1): The target loses up to 5 Block. Deal 2. A full strip ("loses all its Block") is a 2-cost rare.

Sundering Blow (U, 2): Deal 10. The target loses 1 Armor for the fight.

Wide Swing (C, 2): Deal 6 to the foes in ranks 2 and 3. Each loses 3 Block.

Legendary, Breaking Wheel (L, 2): Deal 8 to the foes in ranks 1 to 3. Each loses all its Block and 1 Armor for the fight. Exhaust.
All card text here is first draft. Every card is priced and rewritten in the card-list pass.
Billman: path hybrids and ties to other callings
The six hybrids follow the existing format: the first path is the deck's main path, the second the one it crosses into.
Hybrid
Rule
Hookman into Shieldmate
Pulling a foe that means to strike the hero in front of you gives them 3 Block.
Hookman into Breaker
A foe you move loses 2 Block.
Shieldmate into Hookman
Swapping with the hero in front of you lets you pull a foe forward 1.
Shieldmate into Breaker
Your sweeps also give the hero in front of you 2 Block.
Breaker into Hookman
Breaking a foe's Block to 0 pulls it forward 1.
Breaker into Shieldmate
Breaking a foe's Block to 0 gives the hero in front of you 3 Block.
Ties to other callings (scope test 2):
Path
Ties
Hookman
11 existing cards pay off moved foes (Bulwark 3, Alchemist 2, Duelist, Elementalist, Oracle, Vessel, shared and a world card 1 each); Elementalist Catalyst and Alchemist (Undertow sets off their stacks); the Pursuivant (lining foes up for Pierce)
Shieldmate
Bulwark (Taunt makes "a foe means to strike the hero in front" reliable; Thornguard's Thorns to borrow); Duelist (Momentum to borrow, swaps through Lunge and Quickstep); Vessel (stands in rank 1 on about half its pool)
Breaker
Elementalist, Alchemist and the Pursuivant's Pyrewarden (Frost and Water make Freeze, which his physical hits Shatter); Duelist Executioner (Vulnerable and broken foes reach execute range sooner); Oracle (Delay a foe while its Block is broken)
The front pairs this opens. With the Billman, a company of 4 has three real two-front-liner pairs instead of one: Bulwark and Billman, Duelist and Billman, and the existing Bulwark and Duelist.
Changes to the existing cast that make room (approved and applied 2026-12-17)
Two changes to existing content give the new callings real niches: the Duelist's blade loses its reach past foe rank 2, and Ward spreads to more magical foes. Cole approved both on 2026-12-12; they are applied and simmed before the new callings' card lists.
Duelist reach
42 of the Duelist's 80 targeted cards can hit foe rank 3 or 4, including all three targeted starters. Proposal: blade work stops at foe rank 2; acts that are not a blade stroke keep their reach.
Group
Cards
Proposal
Single-target blade attacks and Bleed cuts
25: First Touch, Sighting Cut, Close the Measure, Flourish, Sweep, Lancet, Open the Vein, Long Blade, Thunderbolt, Behead, Pallor, Drain the Bowl, Haemorrhage, Foul Blood, Barber-Surgeon, Charged Point, Lightning Step, Final Judgment, Killing Thrust, Nick, Lacerate, Razor Shield, Full Letting, Opened Seam, Found Wanting
Hit foes 1 and 2 only
Marks, reads and pulls
12: Find the Gap, Verdict, Noose, Master's Eye, Telltale, Headsman, The Long Sentence, Staunch, Cupping Glass, Headsman's Block, Haul Forward, Shackle
Keep their reach: spotting a foe or hauling it in is not a sword stroke
Every-foe cards
5: Blood Cup, Fleam, Closing Whirl, Blade Wheel, Hanging Day
Blood Cup, Fleam, Closing Whirl and Blade Wheel drop to foes 1 and 2; Hanging Day keeps its reach (an execute, not a swing)

The Executioner keeps its pulls, so it still reaches the back by dragging foes forward.

The Bloodletter loses the most (most of its Bleed cuts reach rank 3 today) and needs a sim check.

Ranged Marks keep the Duelist's ties to the Pursuivant and the Billman.
More Ward on foes
Ward today: 64 of 290 foes have a move that gives Ward (53 to themselves, 12 to an ally), and only 2 hero cards in the game strip a foe's Ward (the Alchemist's Aqua Fortis and the Vessel's Hyssop). Foe Ward never fades, and Threat raises foe damage but not Ward.
Ward foes per world (15 door worlds)
Worlds
1 to 2
Coast 1; Barrow, Fleet, Foundry, Hive, Pits 2
3 to 4
Baths 3; Mire, Rime 4
5 to 9
Garden, Spire 5; Drowned, Silence 7; Pyre, Sky 9
Proposal, keeping the 2026-11-30 rule (Ward only on magical foes; support casters may ward allies; never on martial foes like knights):

About 100 Ward foes, up from 64, taken from magical afflicters, supports and summoners that lack it.

At least 5 per world, so no world is free of Ward. The Foundry, Pits and Fleet may have few magical foes; they get Ward on their rulers and elites first.

Some magical elites and rulers begin the fight with Ward (a trait), so stripping it matters from round 1.

Not in the first sim (Cole, 2026-12-12): foe Ward stays fixed and does not scale with Threat.
Balance effect: every course-laying calling (Elementalist, Alchemist, Hexweaver, Vessel, the Pyrewarden path) loses damage to Ward, and physical callings lose none. Clear rates must be re-measured with the new Ward before the Pursuivant exists, since until then only two cards answer it.
Card pool plan
Each calling gets about 103 cards, shaped like the Bulwark's, with the later layers designed in from the start rather than added on.
By rarity (each calling):
S
K
C
U
R
X (path)
L
Total
6 different (10 in the deck)
4
25
26
15
18 (6 per path)
9 (3 per path)
103
By archetype (each calling):
Core
Each path
Two of its paths
Another calling
Total
24
about 18 (54 for three)
9
6
about 93, plus starters and kits
Layers inside those counts:
Layer
Pursuivant
Billman
Exhausted-pile cards
2
2
Exhaust mechanics (Wake, Kindled, Offer)
Wake (a hasty reload after spent cards) and Kindled
Offer (give up cards for one big swing)
Self-made curse set (2 strong cards, 1 clearing rare)
Curse: a fouled bolt that jams the next Span
Curse: a cracked haft that weakens the next sweep
Ledger cards (won only on a non-Hunt shape)
2
2
Vow cards
1 rare
1 rare
Locked behind the Codex
about a third, as for every calling
about a third
Rank and reach checks for the card-list pass:

Pursuivant: rank 1 on about 15% of cards, rank 4 on about 50%, Shots about 30% of the pool.

Billman: rank 3 on about 35% of cards (mostly Shieldmate), attacks hitting foe rank 3 on about 90%.
Power and interplay audit (2026-12-12)
Both new pools sit inside the existing library's power band, and both now touch every mechanic the cast uses, at about the cast's rates. The full card lists are on the Pursuivant cards and Billman cards tabs; card text in the path sections above is first-pass, and the card tabs hold the current, audited text.
Method. Every new card was written as game effects and priced with the game's own budget tool (tools/content/budget.py, the one check_data.py --budget uses), against the same 658 budgeted hero cards. New effects were priced on the same table: a Span at 4.2 (the 1-vigour Windlass kit at the library's kit rate), a Shot spends one, Pierce 0.75 a point, Confess 4, stripped Ward about 1 a point, stripped Block 0.8 a point when present, broken Armor 3 a point. Legendaries and Rites are not priced, as for every calling.
Pool
Cards priced
Median
Middle half
Over 1.20
Under 0.80
Existing library (7 callings)
658
1.02
0.94 to 1.12
29
14
Pursuivant
94
1.04
1.00 to 1.09
0
0
Billman
93
1.04
0.98 to 1.10
0
0
Peaks. No new card out-values the library's strongest. Highest points at cost 1: library 16.1, new 9.0; at cost 2: library 29.6, new 17.1. The biggest new hit is the legendary Kill Shot (24, a full 3 vigour with its Span), against the Duelist's Drain the Bowl (up to 36) and Found Wanting (up to 25).
What the audit changed.

Shots were running 25 to 40% hot. The first draft priced a Span at 3.5; at the library's kit rate it is 4.2. Every Shot came down: the starter Quarrel is now Deal 8, Pierce 2 (was 10 and 3), the Silvered Quarrel 4 plus 2 a Ward (was 8).

About 45 cards were retuned into the 0.8 to 1.2 band, including Tinder, Name the Witch (Confess for 1 round), Overdraw, Lantern Quarrel, Patient Hunter (now cost 1) and Double Charge (now cost 1).

About 45 cards were reworked for interplay, because the first pass barely touched Ordo order (0 and 1% against the cast's 9 to 21%), the vigour economy, Kept cards and other callings' keywords, and the Billman had almost no course play (3%).

A mechanics fix pass followed (Cole's review). 20 cards changed so both callings sit inside the cast's range on every layer. Billman: four course cards (Frost-Rimed Edge, Soak and Hold, Tarred Edge, and Bill Hook's upgrade now Conjoins), Fortify on Steady Them, Cover and Guard Stance, Death's Door reads on Second Wind for Two and Borrowed Thorns, two Rites (Riverman's Habit, Grindstone), an X card (Sweep the Line), and Sweep the Front and Drag Down moved from Kept to plain Exhaust. Pursuivant: Broadhead, Accusing Shot, Pitch-Soaked Bolt and Point Blank became plain Exhaust at higher numbers, Standing Accusation and Witch's Bridle replaced Judgement Bolt and Ordeal by Fire and Water as Rites, and Volley (X) replaced Line of Fire. Every changed card is between 0.90 and 1.17; both pools still have 0 cards outside the band.
Interplay after the audit. Share of each pool whose text touches each mechanic, measured before the fix pass (its card counts are in the next table):
Mechanic (% of pool)
Bulwark
Duelist
Alchemist
Elementalist
Hexweaver
Oracle
Vessel
Pursuivant
Billman
Ordo order and Handoff
10
9
9
19
12
21
14
15
15
Vigour economy (Thrift, Bank, cost changes, Wake, Offer)
17
16
10
22
12
18
15
10
11
Exhaust layer (Exhaust, Kept, pile, Kindled, Retain)
29
24
38
29
29
29
26
25
22
Courses
22
8
60
67
13
16
82
40
8
Conjunctions, Volatile, Freeze
2
1
13
45
2
4
26
10
9
Ward
4
0
3
9
8
14
4
17
0
Block, Armor, Fortify
56
4
10
18
8
11
37
8
49
Movement and ranks
9
14
12
5
4
2
4
6
53
Foe intent reads
14
2
1
2
4
11
0
4
4
Other callings' keywords
42
74
22
28
75
53
20
16
18
Stress
10
2
9
1
6
8
3
6
4
Draw and hand
4
2
3
7
7
7
9
3
3
Self-cost (HP, own curses)
20
3
2
2
17
3
2
3
3
Execute
0
9
0
0
2
3
1
1
0
Card counts after the fix pass. Number of cards in each pool (Pursuivant 104, Billman 103) using each layer, against the range across the seven existing callings:
Layer
Cast range
Pursuivant
Billman
Plain Exhaust
5 to 25
7
6
Kept (Exhaust unless...)
3
6
7
Exhausted pile, Retain, own curses
5 to 9
7
5
Rites
8 to 12
9
8
X-cost
0 to 1
1
1
First or last in the Ordo
4 to 9
7
7
Handoff
4 to 7
5
5
Thrift, Bank, cost cuts, Offer
5 to 11
8
11
Courses
8 to 86
43
15
Volatile or Conjoin
1 to 34
9
7
Fortify
0 to 11
0
3
Death's Door
0 to 8
0
2
Both callings carry more Kept cards than anyone in the cast (3 each). That is deliberate: Kept rewards Ordo order, which is the shared layer both new callings lean on. If the sim shows Kept play is fiddly, three to four of each can move to plain Exhaust without a budget change.
Limits. The budget tool counts a condition at 70% and does not see Ordo rhythm, two-turn setups or the Span economy over a fight. The simulator is the real test: both callings go through the usage study and company sweeps at 3 and 4 heroes, after the Ward and Duelist-reach sim.
Scope tests and risks
Three paths pass every test on paper. Three are at risk on one test each, and the card-list pass has to answer them: the Inquisitor in a company with no course layers, the Pyrewarden's overlap with the Alchemist, and the Shieldmate when the Billman stands in rank 1.
Path
1. Carries 18 cards
2. Ties to 2+ callings
3. Works at 3 and 4, without the partner
4. Takes no one's mechanic
Risk to answer
Arbalester
Pass (8 themes)
Pass
Pass
Pass
Prime on a Shot may spike too high; ruler phase caps limit the worst of it
Inquisitor
Pass (7 themes)
Pass
At risk
Pass
In a company with no course layers, Confess does little. Answered: a few rares Confess physical too (61 foes resist physical)
Pyrewarden
Pass (6 themes)
Pass
Pass
At risk
The Alchemist also throws Stable Fire and Water. The Pyrewarden must stay about courses travelling down the line and spreading on kills
Hookman
Pass (7 themes)
Pass
Pass
Pass
Payoffs for moved foes are thin today (11 cards), so the path supplies most of its own. A free pull every round needs a sim check
Shieldmate
Pass (7 themes)
Pass
At risk
Pass
In rank 1, or in a company with no other front-liner, only the fallback halves work. Gives Block, never redirects, so it stays clear of the Bulwark's Guard
Breaker
Pass (6 themes)
Pass
Pass
Pass
Sweeps hit two ranks only, so they stay apart from the every-foe cards of the Alchemist and Hexweaver
Risks across both callings:

Pierce in early fights. The first half of a world usually fields 2 foes, so Pierce often has one foe to reach, or none once the front foe dies.

Fizzled Shots. A Shot with no Span is dead; the kit makes loading always possible, but the sim must show how often a Shot fizzles.

New words. Span (with Shot), Pierce and Confess each need a tutorial line and a glossary entry.

Engine work. Six additions in all: the Spanned status and Shot gate, Pierce, Confess, a condition that reads the hero in front, LOSE_ARMOR for heroes, and a hero trigger for moved foes.

Balance load. With 9 callings there are 210 companies of 3 or 4 heroes, so sweeps need a planned sample.

Art load. About 206 new cards, two hero rigs, motion sets, hub poses and portraits, all at the Ironbound standard.
Look: first direction
Cole's references (2026-12-12) set the starting point: a cloaked, lightly armoured, grimly religious crossbowman, and a medium-armoured English-style polearm man between the Bulwark's plate and the Duelist's doublet. Both get the cast's heavy veteran bodies in Living Ink.
Head shapes in the current cast: a great helm (Bulwark), bare heads (Duelist, Hexweaver), a small round cap (Alchemist), hoods (Elementalist, Oracle), a bald head with a halo (Vessel). No one wears a wide brim.

Pursuivant
Billman
Head
Wide-brimmed capotain over a hood or a scarf across the face: the only broad brim in the cast
Sallet or open helm, not a kettle hat, so he does not share a brim with the Pursuivant or echo the Alchemist's cap
Body
Long coat and short shoulder cape over a breastplate or brigandine, gorget, leather bracers
Brigandine (riveted plates under cloth), mail sleeves and skirt, padded jack, plate only at the knees and elbows
Weapon
A real heavy crossbow with a steel prod and a stirrup; the spanning tool (goat's-foot lever or cranequin) hangs on the belt, since Span is shown on cards and in animation
An English bill (chosen 2026-12-12): blade, top spike and a hook, which matches the Hook kit
Kit
Pavise slung on the back, aspergill and holy-water flasks, silvered bolts, a sealed writ of accusation, beads on the stock
Butt spike, falchion or long knife, a livery badge
Colour (free in the cast)
Black leather and soot grey, with tarnished, worn gold on his old church kit (never the Vessel's clean gilt)
Ochre or faded livery cloth on the brigandine (blue is taken by the Bulwark's tabard and the Oracle)

Avoid a lift: the capotain, long coat and crossbow together are a stock look (Warhammer's witch hunters, Van Helsing). The details above (pavise, spanning tools, the abbey's own iconography) keep it Ostium's.

Name: if the weapon is the English bill, "Billman" is the period name, and its hook fits the calling.
Decisions (Cole, 2026-12-12)
Every open question on this draft is answered; the card-list pass builds on these.
Question
Decision
Rules word for bolts that carry to the foe behind
Pierce. No card text uses the word today; only the engine's internal flag is renamed. Hover text says plainly that it reaches the foe behind
Loading the bow
Costs vigour: the Windlass kit costs 1, so every Span is a choice
A Shot with no Span
Fizzles, like Kindled cards
Confess on physical resistance
Yes, on a few Inquisitor rares only
Billman kit
Free pull once a round, checked in the sim; Cole's per-rank cost is the fallback
Shieldmate in rank 1
Base effect only: the bonus for the hero in front is lost, and the rider gives him the Block instead
Polearm
English bill: blade, spike and a hook (period name Billman; the calling's name is still open)
Is the Pursuivant holy
A disgraced churchman who hunts by his own practice of the faith. Gold is allowed, but only tarnished and worn, never the Vessel's clean gilt
Pursuivant and Hexweaver
Lean in: recruit text, keeper lines and barbs between them, no mechanic
Stats
Keep: Pursuivant 32 HP, Armor 0, Grit 2; Billman 40 HP, Armor 1, Grit 2
How callings are unlocked
Every calling moves to progress unlocks, like Risk of Rain. New saves start with the Bulwark, Duelist and Elementalist; the other callings, both new ones included, are earned. The unlock challenges get their own design pass
Duelist reach
Blade attacks and Bleed cuts hit foes 1 and 2. Blood Cup, Fleam, Closing Whirl and Blade Wheel also drop to foes 1 and 2. Marks, reads, pulls and Hanging Day keep their reach
Ward, first sim
About 100 Ward foes, at least 5 in every world, and some magical elites and rulers warded from the start. Ward does not scale with Threat. The magical-only rule stays
Order of work
Duelist reach and Ward first, simmed; then the new callings' card lists, measured against the updated catalog