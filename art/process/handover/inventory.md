# The inventory (new wish of Cole's, 2026-12-23, 23:48; nothing drawn or built)
His words: "something else i wanted to do and include as part of our immersive UI changes is the inventory because its all partchment Ui and even then does not function well so i want to make that more immersive and interactive".
- What it is today: "The Company" sheet of a run (button on the map's upper edge; heroes, gear, runes, relics, supplies, decks), all on parchment. Find it from `scripts/run_ui.gd`; also `scripts/hero_sheet*.gd` and the Abbey's hero sheet, if they share parts.
- **What bothers him (his words, 23:59):** "it feels like a spreadsheet in that it's all rows and columns of text. the items are just words at the bottom. equipping stuff doesn't really feel like equipping it. the lack of any icons or images makes it hard to
  know what everything is and what it does at a glance. and generally the parchment layout just does not feel like an actual inventory of these adventurers".
  So: things seen as things, told apart and understood at a glance; putting something on a hero must feel like putting it on (you take it up, it goes to them, you hear and see it on them); it is these adventurers' own belongings, not a list.
- **First** walk the present screen with mouse, keyboard and gamepad yourself, counting presses for the common tasks.
- Then mockups of two or three ideas, he picks. What already exists for it: the satchel that opens (he: "looks great"), 133 things and all gear in 3D (tools/art/items3d), cards that lie like real cards (`scripts/card_lie.gd`), the camp's
  "Arms and runes" mockup (pics/eof_camp_4_arms_runes.jpg), the camera that leans in, every hero's own thing. An obvious first idea: the satchel is opened and laid out on a cloth, one hero at a time, things are picked up and given to a hero.
- It must agree with the camp and the shop tables: the same thing always looks and moves the same.
