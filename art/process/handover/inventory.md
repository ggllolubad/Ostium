# The inventory (new wish of Cole's, 2026-12-23, 23:48; nothing drawn or built)
His words: "something else i wanted to do and include as part of our immersive UI changes is the inventory because its all partchment Ui and even then does not function well so i want to make that more immersive and interactive".
- What it is today: "The Company" sheet of a run (button on the map's upper edge; heroes, gear, runes, relics, supplies, decks), all on parchment. Find it from `scripts/run_ui.gd`; also `scripts/hero_sheet*.gd` and the Abbey's hero sheet, if they share parts.
- **First: ask him what does not work well for him** (finding things, comparing, moving gear between heroes, seeing what a relic does?), and walk the present screen with mouse, keyboard and gamepad yourself, counting presses for the common tasks.
- Then mockups of two or three ideas, he picks. What already exists for it: the satchel that opens (he: "looks great"), 133 things and all gear in 3D (tools/art/items3d), cards that lie like real cards (`scripts/card_lie.gd`), the camp's
  "Arms and runes" mockup (pics/eof_camp_4_arms_runes.jpg), the camera that leans in, every hero's own thing. An obvious first idea: the satchel is opened and laid out on a cloth, one hero at a time, things are picked up and given to a hero.
- It must agree with the camp and the shop tables: the same thing always looks and moves the same.
