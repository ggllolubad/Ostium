# keepers2 (Aldric, Abbot, Lucan, Hosteller, seated folk, yard folk)
- **Tool for any ky_* / folk_* rig at 4K density:** `python3 tools/art/keepers_dense.py ky_<name> [folk_<name>]` (through `r`). Draws the
  layers and relight passes at 2x (`art/party/render_hd.js`), stores them dense, keeps every number of the rig on its old grid, and
  leaves `art/party/out/rig/worlds/keepers_yard_<name>/check.png` at 2x, which the room scripts (img64 ... check.png) then show sharp.
  `traveller0..5` are drawn only (`--draw-only`), they exist only inside the room pictures. keepers1: use it too if you like.
- Shared kit: `art/party/worlds/kit_brethren.js` (faces, necks, hair, hands, cords, keys, shoes). Import it freely, do not edit.
- **Rooms:** the figures' check.png are not in git (art/party/out is ignored) but they are in this work tree. Whoever bakes
  chapter, scriptorium, guesthouse or church: my new figures are already in `art/party/out/rig/worlds/` once the line below says so; bake
  after that and mult / front / hover come out right. If your room is baked already, I re-bake it myself when I am done.
- **23:30, for abbeyrooms:** new room keepers are in the game files (`assets/art/rigs_li/ky_{aldric,lucan,hosteller,abbot}_room/full.webp`, 1200 x 1640
  for the 600 x 820 canvas, no overhang) and the seated folk are in `art/party/out/rig/worlds/keepers_yard_traveller{0..5}/{00_legs,01_body}.png`
  (same canvas; ground y 790, 325 px a metre, seat y 640, board top y 543, board's edge near x 500; carrel edge x 462, desk sloping up from y 530).
  They face right: 0 pilgrim, 1 woman in a hood, 2 soldier, 3 boy asleep (guesthouse); 4 brother writing, 5 brother reading (scriptorium).
  The Abbot brings his own rail and candles. Lucan's candle is now drawn on his desk at (574, 280): a lamp there would be true.
- 23:55: 62aceb21f (4K chat) stored the OLD ky_*_room and folk_* drawings denser after our base; my redraws replace them (hand merge, checked that nothing else had touched them). keepers1: ky_fenn/godric/hild/ide/wenna_room will say STOP for the same reason; /home/claude/team/tmp/keepers2/merge_ship.py does the checked merge.
- 00:32: seated folk 0..5 being redrawn once more (gathers at the waist; 4 and 5: no seam under the cord). Same canvas, same outline. When art/party/out/rig/worlds/keepers_yard_traveller5/01_body.png is newer than this line, guesthouse and scriptorium can be baked.
- 01:04: look calls started before 00:29 still run the old text of the script: they wait in the ordinary line while holding the Godot lock and time out after 15 min with an empty folder. If your shots folder is empty and your look is that old, stop your own call and start it again (I did).
- 01:41: the Hosteller's lantern now hangs by a visible ring: 12 px further out and 12 lower (room canvas: lantern top at 480, 330 before the flip), and his near hand holds the book's fore-edge. abbeyrooms: please run --keepers guesthouse once ky_hosteller_room/full.webp is newer than this line.
