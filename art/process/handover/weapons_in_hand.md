# The weapon a hero was given, in the fist, in every fight (trial with the Bulwark, 2026-12-24)
Cole: "every combat he is holding that hammer and it looks just the same level of quality and integration as his native mace? i think that is awesome". Armour is not drawn on the body (agreed). **State: built, switched off, waits for his answer.** Reviewer 12:13: Rusted Mace, Templar's Hammer, Gatebreaker all A-.
Pictures: `pics/weap_1_four_in_a_row.jpg`, `weap_2_nine_fights.jpg` (dark ossuary, bright tundra, warm foundry), `weap_3_blow.jpg`, `weap_3_blow.mp4` (Gatebreaker, overhand), `weap_4_paths.jpg`, `weap_5_close.jpg`.

## How it works
- Drawing: `art/party/worlds/weapons_bulwark.js`, one figure a weapon, one layer on the bone `mace`, on his canvas. u along the haft, v the striking side (goes first when the arm comes down), w to us; `P` tips it so that three sides of a head show. Same engine, inks and hatching as `dirAC.js` (not touched).
- `python3 tools/art/held_weapons.py [weapon]` (NODE_PATH set; about 40 s each here): the two renders every figure gets, colour and light map, into `assets/art/held/<id>.webp`, `<id>_s.webp`, place in `data/held_weapons.json` (rig px, which rigs, which bone, under which layer). There are no joint rims: `joint_rims.py` makes them for limbs only, the native mace has none either.
- Game: `scripts/held_weapon.gd` (which weapon: read from the run's gear by the unit's `run_index`, when the figure is made), `BoneRig.hold()` (the native layer keeps its name and gets another picture, corner and z), one line in `UiUnit._setup_bone`. Nothing is written to the fight's state, the save or co-op.
- **The switch:** `"held_weapons": true` in the settings file (`UiStyle.settings`); absent means off. Not in the settings sheet. To give it to everyone: let `HeldWeapon.on()` return true, and add the pictures to `FightLoad.for_fight` (today they load when the figure is made).
- The haft runs under the forearm and hand layers: it goes through the palm, on the far side of a right hand seen from its back.
- Test: `tests/held_weapon_shot.gd` (poses, film, fight, blow; its head says how). Use `--fixed-fps 60` for films.

## Motions, looked at with each weapon (nine clips, base and three paths)
- Fit as they are: Rusted Mace and Templar's Hammer in all; in the blow the hammer's face and the ram go first, pick and block behind.
- Gatebreaker is too heavy for two of them. `overhead` and `wide_swing` fall in 0.14 s: play them at 0.82 speed (what rulers use, `mp.speed`) and hold the top 0.1 s longer. `taunt` beats twice, 0.1 s a beat: once is enough. `rally` pumps it over his head twice: once. Not changed: his decision first.
- Death: head and spike end up to 25 rig px under the line of his feet, as far as the door's corner does. It is the motion, the native mace does nearly the same.
- `wide_swing`, drawn back: the ram's muzzle passes in front of the helm's edge for a moment. No other weapon touches the head.
- A front foe that leans far in (Pearl Diver, Sledge Hauler) already touches the native mace's place at rest; the hammers reach some 10 px further.

## Found on the way and mended: swings were cut off in a box
In real fights every weapon that left the figure's resting outline by more than 32 px was cropped, his own mace too (a Control reports its own size to the renderer, the body's CanvasGroup draws only inside that). `BoneRig._draw` now lets the renderer measure what is drawn. It touches every fighter. Seen in the game with the Bulwark, in OpenGL and Vulkan (Forward+); no other figure was looked at. Two-player test, motion_test and fight_load_test pass (switch off).
It shows a second thing that the crop had hidden: heroes are drawn behind foes, so at the moment a blow lands the weapon's head is behind the foe it hits (seen in the film; his own mace too). Open: draw the one who strikes in front for the length of the blow (`field.move_child` in main.gd). Not done.
The film plays the motion alone (`mp.play`): no card, no damage, no effects.

## What the other fifteen would take (counted from the figures at rest, not tried)
Fifteen drawings of one layer each, and three hands.
| Hero | Weapons | Fits as it is | Needs a hand | Path that keeps its own |
|---|---|---|---|---|
| Duelist | 3 blades | base, Bladedancer (rapier hand) | | Executioner (two hands on a great sword), Bloodletter (saw and lancet) |
| Elementalist | 3 staffs | Prismatic (his staff's place) | base and Accumulator: a closed far hand in place of the open book (1) | Catalyst (bare hands are what he is) |
| Alchemist | 3 glasses | base, Apothecary, Plaguewright, Transmuter (flask's place) | | |
| Oracle | dice, lens, astrolabe | lens and astrolabe: all four (hourglass's place) | dice: a cupped hand (1) | |
| Hexweaver | poppet, nail, skull | poppet and nail: base, Pactbound | skull: a hand under it (1) | Doomsayer (bell and staff), Mirrorhex (mirror and buckler) |
So of the 18 paths of these six callings 13 can show it and 5 keep their own. Elementalist: the book is lost while a staff is held, and motions that turn pages must be looked at. Vessel, Billman and Pursuivant have no weapons in data/run.json.
