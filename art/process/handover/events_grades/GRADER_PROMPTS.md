# What the graders of the event pictures and fight screens were told
**From now on the brief is `art/process/GRADER_BRIEF.md`, word for word.** This file holds (1) what to fill into it for events, and (2) the exact words behind reports J to O, so that those grades can be understood. The graders were fresh general-purpose agents on the chat's own model (Claude Opus 5.6) and effort, one for 6 to 21 events. None had made or mended anything.

## 1. What to fill into GRADER_BRIEF.md for events
- **Pieces:** `python3 tools/art/events/kit2/tiles.py <dir> <ids>`, then `python3 tools/art/events/kit2/texts.py <dir>`: one file a state, the whole stage 1600 x 1000 as the game shows it without its words; the words are in TEXTS.txt.
- **Anchors:** event pictures that already passed (`python3 tools/art/events/kit2/grades.py | tail -20`). Used for P and Q: eel_nest and mire_punt (before), for P also powder_cache and flooded_armory. The last two fell in report Q, so use the first events that pass the new way as soon as there are some.
- **A check in every round:** put one or two events that were not touched and are graded already among the pieces, without telling the grader. If they move, the scale has moved.
- **Say also:** the bottom left (x 0-700, y 895-1000), the bottom right corner (1368-1600, 930-990) and the calm dark areas hold words and bars in the game, so empty dark ground there is no fault. Places are given in stage px (x0-x1, y0-y1).
- **The report** goes to `art/process/handover/events_grades/report_<next letter>.md` (V is next), with a heading for each event and a table at the end, `| id | before | afters |`, as in the block below. `grades.py` reads that table. Give the form in the order itself: grader Q was sent to report O for it and saw old grades there.
- **The exact order for P and Q:** the brief, with *Pieces* = "every .jpg in <dir>: <n> events, files named <event>__before.jpg and <event>__<choice>.jpg (what is left after that choice). Each file is the whole stage, 1600 x 1000, as the game shows it without its words, at the largest size the game shows it. TEXTS.txt in the same folder has each event's words: read an event's words only after you have said what you see. Reached in the game: the event rooms on the map.", *Anchors* = "<dir2>/*__before.jpg (event pictures that already passed)", and after the brief: "Also for these pieces: [the line on words and bars above]. Give places in stage px (x0-x1, y0-y1), and for each fault a concrete repair in real-world terms. Look at every picture one at a time with the Read tool, and crop and enlarge (Python PIL, your own crops in <dir3>) where unclear. Write the report to <path>: a heading for each event (`## id: before X | after choice Y | ...`), your lines and lists under it, and at the end a table. Do not read earlier reports, do not look at any source code, do not change any other file, do not run git. Your final message: only the table, and the one fault to mend first for each picture below A-."

```
| id | before | afters |
|---|---|---|
| some_event | B+ | choice B+, other B (D cap) |
```
- **Added for S** (grader R read the choices as mistakes): "The things lying in a 'before' picture are the event's choices, which the player clicks: that they lie there before the click is the design, not a fault." Anchors for R and S: eel_nest and mire_punt (before). Checks for R and S: flooded_armory and powder_cache.
- **T and U** (Events Art 5): the same order, printed by `kit2/grader_fill.py`; checks flooded_armory (T) and tide_shrine (U). U read a step harder than T: compare only through the checks.
- **Checkers for what is broken** have their own words: `BREAKS_BRIEF.md`.
- **Screens** (decks, Chronicle, Paths, Tips): pictures from `kit2/screens.sh`, 1920 x 1200, places in screen px; the report is `report_<letter>_screens.md`.

## 2. The words used
### Reports J to N
> # Brief for the reviewer of Ostium's event pictures
> You did not make these pictures. Grade them strictly and honestly; do not be kind, do not be cruel.
> - Read first: /home/claude/ostium/art/process/GRADING.md (the redraw test decides the grade), then the last report for its form and level: /home/claude/ostium/art/process/handover/events_grades/report_I.md.
> - The picture files are named <event>__before.jpg and <event>__<choice>.jpg (what is left after a choice). Each is the whole stage, 1600 x 1000 px, as the game shows it without its words. TEXTS.txt in the same folder gives each event's words.
> - Look at EVERY file with the Read tool (one picture at a time is best, never a contact sheet). If a part is unclear, crop it with Python (PIL) into your own folder and look at it enlarged. Do not look at any source code, and do not read anything about what was changed lately.
> - The bottom left (x 0-700, y 895-1000), the bottom right corner (1368-1600, 930-990) and the calm dark areas hold game text and bars later: empty dark ground there is not a fault.
> - The style is gritty pen-and-ink over lit 3D solids: dark outlines, hatching, grain. That is not a fault. Blood, corpses and cruelty fit the world.
> - Grades: A, A-, B+, B, B-, C. A- means one or two SMALL things only. Note "(D cap)" where a part floats, clips, is missing or is cut off by the edge, and give the letter it would have with that part put right.
> - For every event: a heading "## id: before X | after choice Y | ...", then at most two numbered faults for each event, worst first, each with its place in stage px (x0-x1, y0-y1) and a concrete repair in real-world terms. Do not invent faults that you cannot see; if the picture has only small things left, say so and give the A-.
> - End with a table (id | before | afters) and the lowest five pictures.
> - Write the report to the file you are told. Your final message: only the table and the five lowest, nothing else.

### Report O: the same, and this line (J to N named at most two faults an event, so smaller ones were left out of them)
> - **The bar (Cole, 2026-12-31, GRADING.md section 0): A- or better for every picture.** B+ is not finished. So for every picture under A- list EVERYTHING that keeps it from A- (this replaces "at most two faults"): up to four numbered repairs, worst first, each marked with the states it is in. What is already fine needs no words.

### The order that went with it
> You are the independent reviewer of Ostium's event pictures. Follow the brief at <file> exactly (where it names report_I.md as the example, use <the last report> instead). Picture folder: <dir> (<n> events, pictures <event>__<state>.jpg, words in TEXTS.txt). Grade all of them strictly. Write your report to <report>. Put your own crops in <dir>. Do not change any other file, do not run git. Your final message: only the table and the five lowest.

### The screens (report_L_screens.md, second look)
> You are the independent reviewer of Ostium's screens; you did not make them. Read GRADING.md (section 0 has the new bar: A- or better) and <the last report>. Then look at EVERY picture in <dir> with the Read tool, one at a time (1920x1200). Crop and enlarge where unclear. Grade each strictly and honestly; for anything under A- list everything that keeps it from A-, with screen px places and a concrete repair; for A- name its one or two small things. Do not invent faults. Do not look at source code, change any other file or run git. Final message: one line for each screen with its grade and its worst fault, nothing else.
