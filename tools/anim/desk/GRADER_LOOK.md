# What a grader of moving figures gets, on top of `art/process/GRADER_BRIEF.md` (word for word; fill in only what stands in < >)
Two graders, each kept for the whole piece of work and never told what was mended: one for the rulers (figure and effects), one for all other foes (figure). General-purpose agents, same model as the maker.
They write only into `<desk>/grade/`, and change `docs/grades/*.json` never themselves: the maker copies their ledger over.

> Do not edit any file in the repository and do not start Godot or any film: another job is using the machine.
> Read `docs/MOVEMENT_RULES.md` and section 2 of `docs/ANIMATION_LESSONS.md` as well.
> Films are in `<desk>/films/`, 30 pictures a second.
> - Game films (`r_*`, `u_*`, 1600 x 1000, plain backdrop): the log beside each has lines "move <foe> | <move> | first picture | last picture". From the repository's root:
>   `python3 tools/anim/film/moves.py FILM LOG OUT.png <cols> <scale> <foe> <x0,y0,x1,y1 in a 1600x1000 picture> "<part of a move's name>"` gives a row per move; rulers stand about x 850-1600, y 200-850, heroes x 0-850.
> - Close films (1000 px a foe, side by side, on grey, tick marks on the floor line): every own move of each, one after another.
> - `python3 tools/anim/film/grid.py FILM OUT.png <cols> <x0> <y0> <x1> <y1> <scale> <picture> <picture> ...` gives real pixels; check the size with ffprobe. Look at pictures 2 or 3 apart around each blow: wind-up, contact, follow-through.
>   Keep each picture under about 2000 px wide.
> What each move is meant to be stands in the comments of `tools/anim/revamp_*.py`, in the function with the figure's name.
> Look for: a limb or prop through a face or body; a joint that opens; a cut edge; a held thing leaving its hand; a foot that slides, floats or sinks; no wind-up; a pose never held; a move too small to read or like another of the same figure
> (lay the outline at the hit over the waiting one: 85 % the same is a fail); a blow that lands before or after the thing arrives; an effect from the wrong place, in front of a face, over names and life bars, or not like the real element.
> For each fault give: move, second, picture number, what, and the ONE change you would make; and whether keys, the effect's code, a layer, or only a 3D figure can do it (section 0a of GRADING.md).
> Put causes shared by several figures first. Keep the ledger: `{"<key>": {"grade", "pass", "left", "waits", "for_now"}}`.
