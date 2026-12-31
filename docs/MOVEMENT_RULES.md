# How characters move: the rules

Cole, 2026-12-30: "create rules for how characters move and behave, and that way I don't have to tell you every single time if an enemy should be heavy and lumbering or swift and agile".
This is that framework. Read it before animating anyone. It is applied by the engine to all 326 fight figures already; a hand-made set must keep to it too.

## Who gets what

`tools/anim/character.py` gives every figure one **temper** and writes `data/motions/character.json`. It decides in this order:

1. **Seen.** I looked at all 290 enemies (2026-12-31) and set by hand the ones the words got wrong (`SEEN`).
2. **The body.** Fixed to a throne, a ship or a plinth: rooted. Wings: flying. No legs: slithering or drifting.
3. **What the game says.** Name, then lore and the names of its moves (`SAID`): "hauler" is heavy, "leper" drags a foot, "sentry with a dial" is clockwork.
4. **Weight**, from its size and what it is made of (`mass.json`): anything very heavy cannot be swift whatever it is called.

A new enemy: run `python3 tools/anim/mass.py` and `python3 tools/anim/character.py --print`, look at the figure beside its temper, and add it to `SEEN` if they disagree. A set can overrule it with `"carries": "<temper>"`.

## The rules for everyone (all from Cole's notes)

1. **Intent.** Poses are reached and held. Flair is in the choice of pose, never in drifting. Nobody is liquid.
2. **Weight.** Everyone weighs something and moves by it: how long they gather, how they start and stop, what the floor does, how far a blow throws them.
3. **Steps fit the legs.** A step is as long as that figure's own legs and temper make it, and the foot stays where it was put. If the blow comes too soon for the steps it needs, it sets off earlier. It never takes more, smaller steps to fit.
4. **What strikes touches what is struck**: the head of the mace, the point of the rapier, the claw. Enemies too.
5. **Hands stay on what they hold.** Letting go is a decision that can be seen.
6. **The blow is told beforehand.** The stance and the gathering say what is coming: a thrust draws back along its line, a crush goes up, a sweep winds the hips, a spell gathers in the hand.
7. **Personality before variety.** One thing this figure alone does (the Knight's vigil, the Thrall's hook) beats three things anyone could do.
8. **Joints.** Knees and elbows bend the way they do; nothing flicks at the floor.

## The tempers

| Temper | How it moves | Who, and what to watch | Step (leg lengths) | Seconds a step | Pace | Waits at |
|---|---|---|---|---|---|---|
| **lumbering** (39) | Weight first. Few, long steps, each one felt in the floor. Gathers a long time, is fastest as the blow lands, stops dead. Barely moves when struck. | The Barnacle Knight: "fewer larger steps" (Cole). Over the feet, hips lead, the weapon falls last. | 1.12 | 0.42 | 0.86 | 0.68 |
| **stately** (29) | Upright, sure, in no hurry. Even steps, the head level, no sway. One gesture, held. | Rulers, clergy, officers, great beasts at peace. Small motion reads as rank. | 0.95 | 0.34 | 0.92 | 0.76 |
| **steady** (33) | A trained or working body. Plain, balanced, ready. | Soldiers, labourers, smiths. The measure the others are read against. | 0.95 | 0.25 | 1.0 | 0.95 |
| **swift** (21) | Light on the feet, off at once, there before you see it; settles quickly. | Long bounds, not many little steps. Hounds, riders, the Duelist, a berserker. | 1.35 | 0.15 | 1.1 | 1.12 |
| **skulking** (14) | Low, knees bent, quiet; looks before it goes. Comes in under the guard. | Hunters, catchers, thieves, the Hexweaver. | 0.9 | 0.2 | 1.04 | 1.0 |
| **skittering** (10) | Many tiny quick steps, stop and start, feelers and heads always busy. | The ONLY temper allowed to skitter: rats, spiders, crabs, imps, centipedes. | 0.55 | 0.07 | 1.12 | 1.25 |
| **shambling** (24) | One step long, one short; a foot drags; the trunk falls into each step and is hauled back. | The drowned, the sick, the dead, the Thrall. | 0.8 | 0.33 | 0.92 | 0.82 |
| **frail** (7) | Short careful steps, leans on what it holds, flung about when hit. | The old, children, beggars, pilgrims. | 0.62 | 0.23 | 0.95 | 0.9 |
| **clockwork** (5) | Even as a clock: same step, same time, no rocking, stops between. | Automata, the sentry with the dial, the windup colossus. | 0.8 | 0.26 | 0.98 | 0.9 |
| **drifting** (11) | Glides; no steps. Cloth, hair and flame trail. | Wraiths, nymphs, the Weeping Nun. | glides |  | 0.94 | 0.8 |
| **flying** (16) | Hangs, dips and swoops in arcs. | Bats, gulls, wasps, moths, winged spirits. | glides |  | 1.06 | 1.1 |
| **slithering** (10) | Comes in along the ground; the body bends in a wave. | Eels, leeches, snakes, the Siren. | glides |  | 1.0 | 0.9 |
| **rooted** (71) | Does not travel. The weight is in the turn, the reach and what it throws. | Thrones, ships, carts, plinths, whatever grows out of the floor. | 0.9 | 0.3 | 0.94 | 0.8 |

The other numbers (lift of the foot, sink onto each step, rocking of the trunk, limp, crouch, how a run builds, how early it may set off) are in `TEMPER` in `character.py`, each explained there.

## How it is played

`MotionPlayer._weigh` reads the temper. `_pace_out` works out the steps for the distance and when to set off (`lead`; the fight waits as long, `main.gd` `_run_at`). `_stride_out` carries the body in
surges, one to a step, and lowers the hips as far as the legs stand apart. `gait_foot` says where each foot is; the heel comes up as a foot is left behind. A leap (`"hop"` of 14 or more) and the gliding
tempers do not step. See it: `tests/walk_film.gd` (several figures over a marked floor). Count it: `tests/motion_touch.gd`.

## Every enemy by temper

- **lumbering**: Anchor Brute, Barnacle Knight, Barrow Mason, Barrow Thane, Bog Troll, Boiled Brute, Brimstone Toad, Cauldron Bearer, Coke-Heaver, Galvanic Beetle, Hollow Tidewarden, Jötun Thane, Lantern Cow, Mire Toad, Musk Ox, Ore-Hauler, Pest-House Watchman, Powder Ogre, Pump Mule, Pyre Knight, Pyre-Bearer, Ship-Breaker, Skywreck Knight, Sledge Hauler, Speculum Bearer, The Anvil Titan, The College Tortoise, The Dray Horse, The Gin Ox, The Green Lion, The Midden Sow, The Shrine-Bearer, The Sparkblind Smith, The Strigil-Master, The Swollen, The Truffle Boar, The Unspoken Bear, The White Bear, Wreck Crab.
- **stately**: Abbess of Salt, Barrow Chaplain, Canary Priest, Censer Deacon, Coven Mother, Fallen Angel, Frozen Halberdier, Guild Warden, Herald of Heaven, Lustral Priest, Physic of the Waters, Porter of Heaven, Silence Stag, Star-Lighter, Stilt-Fowler, The Antlered Mother, The Bath-Mistress, The Horologist, The Old Heron, The Patroness, The Questioner, The Recording Angel, The Skald, The Tithe Reeve, The Unburnt Inquisitor, The Voiceless Chief, Thorn Knight, Thunder Seraph, Twinflame Seeress.
- **steady**: Arc-Smith, Automaton Tender, Beekeeper, Ephemeris Clerk, Fire-Setter, Fleet Marine, Frozen Whaler, Gas-Lung Miner, Gravedigger, Hookline Fisher, Ice-Fisher, Lamp-Room Girl, Mead-Bearer, Nail-Wife, Obsidian Shieldmaiden, Orchard Picker, Road-Warden, Snow-House Builder, The Bellows Sister, The Drum-Seer, The Galley Cook, The Gardener, The Lighthouse Keeper, The Mounted Overseer, The Rodwarden, The Sailmaker, The Scold, The Ship's Surgeon, The Tinker, The Wire-Drawer, Timberman, Turf-Wife, Weighman.
- **swift**: Berserker, Charred Destrier, Cinder Hound, Eel-kin Biter, Flower-Strewer, Gate Mastiff, Glacier Wolverine, Hearth Cat, Lapdog, Lead Dog, Magma Hound, Mantis Duelist, Plague Wolf, Pond Swan, Powder Monkey, Rift Hound, Snow Hare, Storm Shade, The Courier, The Lady's Fool, The Patroness's Monkey.
- **skulking**: Eel-Catcher, Frog-Catcher, Frost Selkie, Gas-Burner, Highwayman, Hypocaust Stoker, Leech-Barber, Mole-Catcher, Pearl Diver, Rat-Catcher, The Dowser, The Familiar, The Pale Hunter, Wrecker.
- **skittering**: Brood Mother, Crypt Rats, Fuse Imp, Kettle Crab, Pit Crawler, Rift Crawler, Road Centipede, Salamander, Tide Crab, Venom Spider.
- **shambling**: Ash Penitent, Barrow Draugr, Bloated Corpse, Bog Body, Drowned Bell-Ringer, Drowned Bosun, Drowned Deckhand, Drowned Drummer, Drowned Merchant, Drowned Thrall, Frostbitten Leper, Fungal Husk, Hollow Wanderer, Mould Wight, Puppet Host, Rimeburnt Thrall, Rot Witch, Scalded Attendant, Sin-Eater, Slag-Raker, Spore Deer, Stopped Pilgrim, Struck Shepherd, The Strand-Wife.
- **frail**: Ash Pardoner, Drowned Choirboy, Fen Hag, Old Sexton, Pit Boy, Recanter, Votive Pilgrim.
- **clockwork**: Bronze Automaton, Clock Sentry, Gear Spider, Rime Colossus, Talos Sentinel.
- **drifting**: Candle Wraith, Choir of Eyes, Miasma Matriarch, Rime Shade, Spark Swarm, Starless Eye, Steam Nymph, Steam Wraith, The Weigher of Souls, Votive Skull, Weeping Nun.
- **flying**: Aurora Moth, Belfry Bats, Bellows Imp, Harpy Matron, Hive Drone, Lantern Gnats, Moth Witch, Putto, Pyre Seraph, Rime Gulls, Scorched Doves, Spire Wasps, Storm Harpy, Storm Petrels, The King's Hawk, Undercroft Bats.
- **slithering**: Bath Leech, Blight Snails, Brine Siren, Fissure Worm, Ice-Edge Orca, Leech Swarm, Pit Adder, Rift Leviathan, Sea Lice, Walrus Brute.
- **rooted**: Antlion, Blight Dryad, Capstan Gang, Clock Jack, Court Fool, Cragsman, Fen Lurker, Frozen Saint, Gallery Rats, Grave Worm, Hush-Child, Hypocaust Roaches, Ice Eel, Lamprey Swarm, Lemming Drift, Mother of Brine, Mould-Sitter, Ossuary Grub, Rock Octopus, Root Horror, Scarecrow, Sexton Beetles, Shock Eel, Spire Termites, The Barrow King, The Bell Below, The Best Families, The Broadside, The Burning Lung, The Cicada Under the Road, The Cold Star, The Confessor, The Crucible, The Dead-Cart, The Drowned King, The Firstbreaker, The Fourfold Beast, The Gibbeted Wrecker, The Grasping Deep, The Great Copper, The Great Refractor, The Hearth Grandmother, The Hive Queen, The Ice-Wed Captain, The Invalid Countess, The Iron Bull, The Lady of the Bower, The Last Hour, The Last Prize, The Leviathan in the Ice, The Mire Mother, The Owner, The Powder Mill, The Procession, The Rat King, The Riven Jarl, The Saint Unending, The Shattered God, The Shrouds, The Silent Singers, The Simmering Matron, The Sleeper Under the Hold, The Stilled College, The Stilt Hall, The Storm-Catcher, The Thunder Whale, The Wheel of Thrones, The Wind-Seller, Throne Lion, Tub Hurrier, Void Mammoth.
