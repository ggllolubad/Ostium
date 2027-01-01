# What the grader of room movement is given (2027-01-01)
First `art/process/GRADER_BRIEF.md`, its quoted part word for word. Then, filled in, word for word. A new grader each round, high effort; he is not told what is new or what was mended.

> (The repository is at <path>; paths below are from there. Do not change anything in it except the one answer file named at the end. Other programs are running on this machine: do not start the game, do not stop any process.)
>
> Pieces, single things: <(a) the sea at the slip, coast_boss | film, first picture to last | where on the screen> ...
> or whole rooms: for each room, one piece: ALL that moves in it (water, sky, fire, smoke, mist, rain, drips, dust, hanging things, cloth, plants, light), and what stands still though it plainly ought to move. Each room is a fight's background, reached by walking the map into a fight. Films are 1600 x 1000, <30 or 15> pictures a second, <n> pictures a room. The number after a room is its first picture.
> - <film>: <room first picture, room first picture, ...>
>
> Figures, cards, enemies and name plates in front are not your pieces.
> Anchors to hold them against: those in section 1 of GRADING.md, and for the movement of rooms art/process/refs/rooms/ .
> What each is meant to be: the room's name, and the comment at the head of art/party/scenes/room3/<room>.cpp.
>
> Pictures of a film are looked at as sheets: `python3 tools/anim/film/grid.py film.mp4 out.png <columns> x0 y0 x1 y1 <scale> <frame> <frame> ...` cuts that part of the picture out of each frame named. Keep a sheet under 1900 px wide and 1500 high, and write it to your own folder. `python3 tools/anim/film/moves_map.py film.mp4 <folder>` shows what moves and what stands still (read its head). Snaps and slides show only in frames 1 or 2 apart.
>
> Write your whole answer to docs/grades/<rooms_rN_date>.md (plain words, short lines; for each fault its place in screen points, the pictures, and one sentence on where the cure lies). Your reply to me: only the grades in a list and, for each piece below A-, its one fault to mend first.
