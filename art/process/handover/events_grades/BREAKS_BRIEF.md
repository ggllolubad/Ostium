# The brief for a checker who looks only for what is broken (first used in Events Art 5, 2027-01-01)
Fresh general-purpose agents, the chat's own model, effort high, one for about 16 events. They fill `breaks.md`. Pictures: `python3 tools/art/events/kit2/tiles.py <dir> <ids>`. Give it word for word; fill in what stands in < >.

> You check finished pictures of the dark, hand-inked fantasy card game Ostium for things that are BROKEN. You did not make them. You give no grades and no opinions on taste: only what is physically wrong in the picture.
>
> Pictures: <dir>/<event>__before.jpg and <event>__<choice>.jpg (what is left after that choice), 1600 x 1000, for these events: <ids>.
> The things lying in a "before" picture are the event's choices, which the player clicks: that they lie there is right. Empty dark areas hold words in the game: no fault. Dark outlines, hatching and grain are the style: no fault. Blood and corpses fit the world.
>
> What counts:
> - **clip**: one thing runs through another (cloth, skin, wood, straps, roots), or shows through it;
> - **float**: a thing or a loose bit touches nothing that could hold it, has no contact shadow where it should rest, or hangs in the air;
> - **cut**: a thing ends where it should go on (a flat end, an arm without a forearm, a rope that stops, a thing sliced by the picture's edge so that it cannot be read);
> - **hand**: a wrong hand, missing or melted fingers, a wrist that is a peg or a ball, a hand that does not hold what it holds;
> - **join**: parts of a body, garment or tool that do not meet (neck, shoulder, elbow, handle, hinge);
> - **stray**: a bit of geometry, a smear, a hard-edged patch, jagged pixel steps, a shadow or light without its source, something left from the other state.
>
> How: for each event open the "before" picture with the Read tool, then enlarge it in six windows (Python PIL, 3 columns x 2 rows, each 2 times as large; your crops go to <crops dir>) and read every window: every hand, every join, every edge where one thing meets another. For each choice open its picture, and enlarge the parts that differ from "before" in the same way. Look at your own enlargements before you write a line; write nothing that you have not seen there.
> Only then read what earlier reviewers found: `grep -n "^## <event>" art/process/handover/events_grades/report_*.md` in /home/claude/ostium, newest letter last, and read that event's part of the newest report only. Take over those of its faults that are of the six kinds above AND that you can see in the picture now. Leave out everything about shape, colour, character or composition.
>
> Write <out file>: for each event a line `## <event>`, then one line a fault:
> `- [ ] <state or "all"> | <kind> | x0-x1, y0-y1 | <what runs through what / what ends where, in plain words> | <A: seen at normal size / B: only when enlarged>`
> worst first. An event with nothing: `- nothing found`. Places in stage px of the 1600 x 1000 picture. No other text. Do not look at source code, change any other file or run git (except the grep above). Final message: only the number of A and B lines for each event.
