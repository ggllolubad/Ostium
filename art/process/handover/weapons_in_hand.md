# The weapon a hero was given, in their hands, in every fight (2026-12-24)
Cole: "yes do weapons for all. slow the speed like you suggest." **State: all 18 built, reviewer A- on each (12:13, 15:08), switched on for everyone; release gate and two-player test passed with them on.** The nine for Billman, Pursuivant and Vessel: see their own part below. Armour is not drawn on the body (agreed).
Pictures: `pics/weap_all_18.jpg` (every hero with their three), `weap_six_fights.jpg`, `weap_paths_<hero>.jpg`, `weap_3_blow.mp4` and `.jpg` (the slow Gatebreaker), `weap_4_paths.jpg` (Bulwark's paths), `weap_1_four_in_a_row.jpg`, `weap_2_nine_fights.jpg`, `weap_5_close.jpg` (the trial).

## Who shows them
Bulwark and his 3 paths · Duelist, Bladedancer · Elementalist, Accumulator, Prismatic · Alchemist and 3 paths · Oracle and 3 paths · Hexweaver, Pactbound. 13 paths in all.
Keep their own: Executioner, Bloodletter, Catalyst, Doomsayer, Mirrorhex. Billman, Pursuivant and Vessel: base and all three paths, 12 figures.
- Elementalist: a fist in place of the open hand; the book hangs shut at his belt. Prismatic: his staff is put away, its light sits in the new head.
- Alchemist: held by the neck; what he throws is a mouthful of it ("gob"), the vessel stays in his fist.
- Oracle: dice in an open hand, lens in her fist, astrolabe on its ring; her hourglass goes to the rope belt. Her three paths have that hand full: the thing hangs from it by a cord.
- Hexweaver: poppet and skull in the near hand (the skull in an open one), the nail in the far fist; the other hand keeps its own thing.

## How it works
- Drawing: `art/party/worlds/weapons_<calling>.js`, tools in `kit_held.js` (the Bulwark's three keep their own copy). A part is a name given with `f.bone()`; the module's `held` table says where each part goes in each rig. The head of `tools/art/held_weapons.py` explains every word of it.
- `python3 tools/art/held_weapons.py [weapon ...]` (NODE_PATH set, seconds each) writes `assets/art/held/*.webp` with light maps and `data/held_weapons.json`. If a hero's rig is redrawn (layer names, hands, wrists), run it again and look.
- Game: `scripts/held_weapon.gd` (which weapon: read from the run's gear when the figure is made), `BoneRig.hold`, `UiUnit._setup_bone`, `FightLoad.for_fight` (pictures), `MotionPlayer.stand_in` (other clips) and bones with a "dyn" of their own. Nothing is written to the fight's state, the save or co-op.
- **Off switch:** `"held_weapons": false` in the settings file. Not in the settings sheet.
- Tests: `tests/held_weapon_test.gd` (in the release gate), `tests/held_weapon_shot.gd` (pictures; its head says how).

## The Gatebreaker's weight
`overhead_heavy`, `wide_swing_heavy`, `rally_heavy`, `taunt_heavy` in `data/motions/hero_bulwark.json` (made from the ordinary moves by `heavier()` in `tools/anim/revamp.py`); the weapon's "swap" plays them. The hit comes about 0.2 s later, effects and damage with it. It stops on the foe, falls, is dragged back; the effect is `Vfx.crush` (dust, sparks), not a blade's cut; the sound of the swing waits as long ("late").

## In front of the foe
Heroes are drawn behind foes, so the head of a weapon vanished behind the one it struck. `main.gd _strike_in_front`: from the top of a melee or piercing blow until the arm is back the hero who strikes is drawn last, then the line is as it was.

## Found on the way
- Swings were cut off in a box (all fighters, since the CanvasGroup): mended in `BoneRig._draw`. **Looked through:** the 22 strips in shots/strips show nothing wrong, but strips are drawn without that group, so they cannot show this change alone. The hung foes were looked at in real fights (foundry_boss, hive_spires, hive_comb): chain and threads run up out of the picture, as they should.
- A crash (signal 11) in the Alchemist's throw, on GitHub only, when a test rebuilt the whole game four or five times in one process: 1 of 3 runs with the weapons, 1 of 2 without. 40 throws in ONE fight, twice with the Brass Alembic and twice with his own flask: 0 of 4. So not from the weapons, and not seen in a fight as players have it. Cause not found.

## The nine for Billman, Pursuivant and Vessel
Shapes from helper `items` (tools/art/items3d/callings.py), so table and hand show the same thing. Files: `weapons_billman.js`, `weapons_pursuivant.js`, `weapons_vessel.js`. Reviewer: A- on all nine (18:00) and on the bow's two motions (18:11). Pictures: `pics/weap_new_nine.jpg`, `weap_new_nine_fights.jpg`, `weap_paths_{billman,pursuivant,vessel}.jpg`, `weap_bow.mp4`.
- **Billman:** only the bill's own layer changes; the haft slides through both hands as his own does. Long Bill's cloth ends and Gate Hook's ring hang on a bone of their own.
- **Pursuivant:** prod and string are drawn three times (loose, half, drawn), bolt and spanning strap by themselves. The module's `bow` table says what a clip does: "shot" lets the string go at the impact (and spans it first if it was loose), "span" hooks on the strap, pulls, puts the string on the nut, then a bolt. He spans it with `span_stirrup` ("swap"): forward shoe in the stirrup, which is drawn in two halves (`loop_far` lies behind the shoe), the bow held still while his back straightens; the keys were solved so that the hand stays on one spot (if his rig changes, solve again). His own bow still uses `span`, foot beside the stirrup; the same clip would serve it. Layers with `when` are drawn while `BoneRig.showing` holds that word. While a round is planned the bow stands as the Spanned badge says (`string_rests`, from `UiUnit.refresh`). It only looks: no rule asks it. His OWN bow is one picture and stays spanned always, as before.
- **Vessel:** in the far hand; the near one, with the inks' stacks on it, stays open. `upright`: that hand never leans more than 9 degrees, whatever the arm does, so nothing is spilt. `rest`: an arm turned for good: the Whole reaches out past the chains of the scales, and the monstrance is held lower so that its rays keep off the face.
- Hands of the Vessel's own colours are in weapons_vessel.js (`grab`, `digit`).

## State of the nine and open points (2026-12-24, 18:55)
- All 27 drawn, A-, on the branch and switched on. Seen in nine lights on OpenGL, three on Vulkan. held_weapon_test and motion_test pass; two-player test (weapcoop3): 0 fails on both sides.
- Release gate `weapons2` (branch of 18:11): one failure, not from the weapons: bag_test, "rest_alchemist__plaguewright" does not sit on the floor in coast_cliffs and baths_boss. A later gate (`seatgate2`) was still running: read its log.
- After the reviewer's last grade only the spanning's hand was raised a little, so that the bell no longer goes through the floor (looked at, not graded again).
- Not done, optional: the Pursuivant's own bow could use `span_stirrup` too; it is one picture and always looks spanned.

## Resting figures (camp, round the fire): not touched, what it would take
Of the 19 figures that show a given weapon, 8 rest with their own in hand: Bulwark, Last Bastion, Duelist, Bladedancer, Prismatic, Transmuter, Oracle, Chronomancer. 4 have it lying or leaning by them: Ironwarden, Thornguard, Hexweaver, Pactbound. The other 7 show none.
Each pose holds it at another angle, so: 12 figures x 3 weapons = 36 layers, no new hands except for the Prismatic (two on one staff) and the Oracle's dice. Advice: leave them. In the inventory and at the camp the given weapon lies on their cloth before them.
