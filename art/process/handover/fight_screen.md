# Fight screen: vials, signs, the strip under the hands (handover, 2026-12-23, 23:45)
Everything is on `sharp-4k` (last: b73df34614). Never push to `living-ink`. How it is built: docs/DEVELOPMENT.md, "What stands under the fighters" and "What lies under the hands".

## What Cole decided, in his words
- Plates: "The blood vials, but is there a way that we can succinctly yet still clearly show resistances and weaknesses at all times ... It helps a lot with planning a full attack". Layout: one row under each vial.
- Signs: "for strength, I definitely think using like a little shield"; "The symbol on a lock could be a good idea for immunity"; "i like the bullseye ring but the red is strong so i think the red arrows is good for now until we find a better option". Later: "The icons are looking good. I think that they're reading well."
- Numbers: "a little bit big, and they're clipping out of the HP bar ... they kind of read as cartoonish when that large".
- Under the hands: "I like 1 the most for the portrait replacemnt just make sure they get reviewed as they're new art"; "can we remove the blank to draw an . spent they don't add a lot of valuable info".
- Always: "anytime any art is made, it gets reviewed and graded", by someone who did not make it.

## State (all shipped)
- Vials (`scripts/unit_vial.gd`): health inside the glass in figures of one height (`assets/fonts/OstiumFigures.ttf`), three lengths by pool, stress line, Block shield, Armor, row of signs. Stage 7.5 % larger, floors carried on below.
- Signs, set `aim`: red points = weak, small pale shield = resists, padlock = immune. Marks a held card touches swell.
- The strip (`scripts/hand_thing.gd`): nine things, each IS its innate skill; price beside the word; Swap is two soles; hand and hero light each other; hands lie open.
- Also: ailments on bone tokens beside tall heads, notes beside the fighter, warnings on a slip, names in a full Ordo, a lifted card grows in small windows until its rules can be read.

## Switches (for looking and comparing)
- `OSTIUM_PLATES=sheets`, or `"fight_plates": "sheets"` in settings.json: the old plates and the old stage.
- `OSTIUM_SIGNS=` aim (shown), aimring, butt, words, numbers, arrows, bodies, blood, burst. `OSTIUM_HAND=tight`: closed hands.

## The review (fight_review_hud.md beside this file; the mark needed was B+ then; since 2026-12-31 it is A-)
- Passed: Billman A-; Oracle, Elementalist, Pursuivant, Alchemist, Duelist B+.
- Below, and drawn or built again since, **NOT YET GRADED AGAIN**: Bulwark's door, Hexweaver's poppet, Vessel's cup, Swap soles, gold coin, and the strip as a whole (prices paired up "1 1", "used", co-op coins and names, the note, things touching cards).
- Changed after they had passed, so look again: Elementalist (burning stone larger, others dimmed), Duelist (longer rapier), Oracle (rods off the waist), Pursuivant (thicker string and cranks), Alchemist (green glass).
- The earlier review of the whole fight gave B. Not taken up, on purpose: new signs for frost, toxin and physical (Cole said they read well), a cork instead of the vial's neck, rules text hidden on resting cards.

## Still to mend or decide
1. The reviewer looks once more at the three things, soles, coin and strip: pics/fight_hud_things.jpg, pics/fight_hud_built.jpg.
2. For Cole: the quieter bullseye (pics/fight_quieter_bullseyes.jpg). Recommended: 1, the broken ring. If he picks it, seven pictures change (quieter_bullseyes.py says how).
3. For Cole: may the old plates, the old stage and the unused sets of signs go? He has seen the vials in motion and has not been asked this.
4. The Hexweaver's note has seven keywords and is very wide; its top stands 6 px higher than the others'.
5. The gold line marks the hero being planned, the draw deck follows the pointer: they can name two heroes at once.
6. Not checked by me: the Windows and macOS exports of the playtest workflow; the strip in motion was seen only as stills. The last `plates_test` looked at every fourth fight, not all 226.
7. If the plan bar and the vials' slip are to lose their parchment too (Cole: "moving away from this like parchment background thing"): the dark note in `hand_thing.gd` (`_open_note`) is the pattern.

## Commands (from the repository; Godot 4.3, one at a time)
- Tests: `godot --headless --path . --script res://tests/hand_things_test.gd` (also hand_hover, flow, offer_ui, tips, tenacity); `plates_test.gd -- 4` = every fourth fight; coop_test.gd needs two copies, `-- host` and `-- client`.
- Pictures: `SHOT_SIZE=1920x1200 godot --path . --rendering-driver opengl3 --script res://tests/hands_shot.gd -- <out> [three crowd more1 more2]`; `tests/vials_shot.gd` likewise with `[three crowd worst ruler]`. Look at 1280x800 and at Vulkan too.
- Draw: `python3 tools/art/items3d/hands.py [calling ...]` (needs numba, embreex, shapely, scikit-image, opencv), `tools/art/ui/foot.py`, `foe_signs.py`, `figures.py`, `marks.py armour`. Then `godot --headless --path . --import`.

## Traps
- A script that does not parse anywhere under main.gd leaves its `static var`s unset: hands lie closed, pictures miss. Check the log before judging a shot.
- `var x := thing.y` fails where `thing` has no type; so does the whole game then.
- A texture loaded inside a draw call and let go shows as a white square: keep it in a static dictionary.
- The strip is drawn again at every change of the Ordo: light and lift go on from `HandThing._was`, never from zero.
- Three small bubbles are a face, black drops are holes, clean stripes are a breakfast bowl. Compare each thing with the hero's own figure in assets/art/<calling>.png.
- The Fell figures hang below the line; inside anything small use OstiumFigures.
- main.gd is everybody's: diff it against the branch before shipping, and ship only your own lines.

## Cole, 2026-12-24, 00:11
"yes old and unused things can be deleted": the old plates, the old stage and the unused sign sets may go. 00:17, on the quieter bullseyes: "i agree with the broken marker 1, looks great and read clearly". Put it in the game (seven pictures), then delete the unused sets.
