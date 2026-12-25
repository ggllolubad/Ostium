# People who sit or stand at furniture in the Abbey's rooms (2026-12-24, helper rooms2)
Cole: "guests in guest house not interacting with table/ floating". The old figures were flat drawings placed beside a modelled table; their hands never met it.
## How it is done now
1. `art/abbey_mock/ink3/seats.py`: every sitter as a small skeleton in metres, measured from the table's edge (hips on the bench, elbows, wrists, hands on the wood). Change a pose THERE, then
   `python3 art/abbey_mock/ink3/seats.py` (writes art/party/worlds/seats.json) and `python3 tools/art/seated_draw.py --px 3 <name>` (writes ink3/folk/<name>/).
2. `art/party/worlds/keeper_seated2.js`: the drawn body along those joints, in layers legs / far / body / near. No hands in it.
3. `art/abbey_mock/ink3/seated_hands.py`: hands, cups, bread as solids that touch the wood; unseen limbs that throw the shadows (`shade`); dark seams where cloth lies on wood.
   Each layer is laid by its joints, so it stays with its hands also while the camera goes down (`_layer`).
Names: soldier, woman, pilgrim, boy (Guesthouse), reader, writer (Scriptorium). `FOLK = False` in the room's script leaves them out (view over the table).
## Traps
- A layer whose name is not legs / far / body / near stops the room. `BIAS`: how far before its own middle each layer lies.
- `folk/seated*` and `folk/traveller*` are the old pictures: nothing reads them any more.
- Draw the bodies at --px 3 before shipping; 1.5 is for drafts.
- `ship` copies folders and never deletes: when a figure's layers get other names, name the old files in the ship call too, or GitHub draws both (a second head showed behind the soldier's).
- `_layer`: a figure is only turned, scaled and moved, never bent (an affine fit tore the sleeper into bars when the camera passed over him). After any change look at the way too: moments .15 .3 .4 .5 .58 .66, not only at the room.
