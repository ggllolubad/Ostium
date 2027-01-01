# The cast: what Cole has ruled on each hero and path
For the maker's brief. The designs were settled in December 2026 and stay; the 3D pass gives them body, stuffs and a stance of their own. How each plays: `data/heroes.json`, `data/paths.json`. Longer: `HERO_DESIGN_LESSONS.md`. Blueprint picture of each: `assets/art/rigs_li/<key>/full.webp` (keys as in the table, `hero__path`).
Add every new ruling here, with the date, the hour it is given.

## For all heroes
- **Loose things are pieces of their own (Cole, 2026-12-31: "I want their kit to seem real and on them"; nothing drawn is bent or stretched).** Whatever dangles is its own layer on its own bone, set where it hangs from, with what lies behind it drawn. Existing bones keep names and parents. Long hair, sashes, tails, weed: a chain of two to four pieces. A wide hem or cape: three to five panels side by side. The animation swings them whole. Lists by figure: `tools/anim/loose.py` on `motion-revamp`, and the Project doc loose-things-for-3d. Still to do on the closed ones: Bulwark (mail skirt, pouch, padlock, rag on the door), Duelist (sash, scabbard, padlock) and the same things on their paths.
- Ready for a dangerous delve: every one could hold his own (2026-12-16). Never frail, never someone who should not be down there.
- A path's look follows how it plays, and paths read as different people at a glance (2026-12-16). Each has its own stance (2026-12-30: "own stances is a nice differentiation and gives another avenue to character and personality between paths").
- The base is a touch plainer than its paths.
- Heavy, robust veterans, stocky, with a neck; never lanky, never puppets. Feet, weapons and helms near their real sizes (2026-12-30).
- Hoods and cowls are allowed on a path, never the default; not one rounded arc, but a rim with thickness, folds, construction (2026-12-16).
- Things worn over a shoulder cover the top of the arm. Things face the one who uses them, or the enemy, not the viewer.
- Hands: a C round what they hold, the thumb behind the fingers unseen from the back; the near arm lies on the body (2026-12-30).
- What hangs goes round something you can see, its far side hidden (2026-12-30).
- Avoid only imagery that directly mirrors American slavery or lynching. Grit, blood and grimness are fine.
- Nothing he has ruled is "married to": anything that does not look good or read well may be changed (2026-12-30), shown to him as a picture.

## Done (A+ unless said; state in `PLAN_3D.md`)
Bulwark (`bulwark`), Last Bastion (hounskull with a blunt muzzle, the lower of two versions), Ironwarden, Thornguard; Duelist, Bladedancer (upright, showy, knows he is watched), Bloodletter (hunched over his work; buckle a little off the midline is right, leave it), Executioner. Doors face the enemies.
Cole, 2026-12-31: the surgeon's sleeves are rolled above the elbow, his saw hand is a true left hand seen from its back; the Executioner holds the great sword low, arms reaching down, right hand by the guard and left by the pommel (shown both, "yes"); forearms of 23 cm on the Duelist and the Bladedancer (shown both, "yes").

## To come, in this order
| Hero | Key | What Cole wants |
|---|---|---|
| **Elementalist** | `elementalist` | more magical, not a scholar or priest, yet grounded and gritty. The only one of the four with a hood. Plainer than his paths. Holds the book; the course he is attuned to lives in his hand (truly animated, by the motion chat). **Lightning is white with a blue-violet edge everywhere, never yellow or ochre** (Cole, 2026-12-31; on cloth or skin about `#5546c0`, lit `#b3acff`, heart near white): his lightning finger, the Catalyst's band and runes, beads, and later the Vessel. Loose pieces of their own: shoulder cape, red tassel, charm, bottle, amulet, hem of the robe. **The short cape is one whole cape at rest** (Cole, 2026-12-31, shown two versions; the same on the Prismatic): no piece over the arm with its own outline The shoulder cape is one whole piece at rest, no seam where the arm is; the shoulder is bare, all six signs are on the hem (Cole, 2026-12-31: "cape A i agree"; the same on the Prismatic) |
| Accumulator | `elementalist__accumulator` | the charge-porter: big metal vessel on his back, and the metal idea carried through the **whole** figure, not only the pack. Built: see `accumulator.py` |
| Catalyst | `elementalist__catalyst` | the living ward, the most magic-filled: creative runes on the body; the rest plainer, not boring. No book, casts with his hands alone. Built: six lines of ink, a course each, from the fingertips up both arms to the ward on his breast |
| Prismatic | `elementalist__prismatic` | the star-gazer: mantle of star charts, armillary sphere, casts through his staff. A grounded pointed hat; no crown, no round cowl. Not hunched forward |
| **Hexweaver** | `hexweaver` | |
| Pactbound | `hexweaver__pactbound` | the cut-wife |
| Doomsayer | `hexweaver__doomsayer` | the keener in a black huke; the head must not be one big circle; no candles where the huke covers her back |
| Mirrorhex | `hexweaver__mirrorhex` | the mirror-polished buckler that invites, turns and cuts blows. No glass strapped on her ("profoundly weird") |
| **Oracle** | `oracle` | paths' identities pushed strongly |
| Chronomancer | `oracle__chronomancer` | clock keeper, keeps the pendulum staff |
| Augur | `oracle__augur` | crow-wife |
| Fatebinder | `oracle__fatebinder` | the notary, made to look fit for a fight; it must be clear how she is powerful |
| **Alchemist** | `alchemist` | at rest he does not stare at a raised bottle |
| Apothecary | `alchemist__apothecary` | fen herbalist: creel, salve crock, dropper, digging staff; fit, not frail |
| Plaguewright | `alchemist__plaguewright` | the coat is the whole garment, no still. The most unusual one |
| Transmuter | `alchemist__transmuter` | the Gold-Maker: soft bonnet, fur-collared gown, long sword |
| **Vessel** | `vessel` | holy; gold belongs to him. Courses held in his body |
| Hearth | `vessel__hearth` | Mantle of Mercy (cope), rich enough to read apart from the base |
| Mouth | `vessel__mouth` | the Exsultet deacon, detailed |
| Whole | `vessel__whole` | the Weigher; the beam-balance yoke is loved; robes unlike the base's |
| **Pursuivant** | `pursuivant` | brimmed hat; about 1470 |
| Arbalester | `pursuivant__arbalester` | Genoese crossbowman, great pavise; a crossbow with real heft (Met 29.158.647) |
| Inquisitor | `pursuivant__inquisitor` | a confessor, galero, ankle-length robe, a trinket on his bow |
| Pyrewarden | `pursuivant__pyrewarden` | see `HERO_DESIGN_LESSONS.md`, Path looks |
| **Billman** | `billman` | layered soldier in a brigandine, kettle hat with a small brim; a touch shorter than the Duelist, thick-set, wide guard with the bill at 45 degrees; shoulders and underskirt unlike the Bulwark's |
| Breaker | `billman__breaker` | war hammer |
| Hookman, Shieldmate | `billman__hookman`, `billman__shieldmate` | these paths are the model for how far apart paths should read |

## Folk and foes
Read `HANDOFF.md` and `handover/` for the rulings given on them (Merchant, smith Hild, Barrow Thane, Mire Mother, Cragsman, renamed foes) and `GRADING.md`. Known wishes: the Thorn Knight's stiff stance and whole look (2026-12-30); hands and grips on all (the Barrow Thane's flail held upright in a neutral grip); foes as full and deep as the heroes; no open mouth with a painted backdrop between the jaws; no figure cut off by its picture's edge.
