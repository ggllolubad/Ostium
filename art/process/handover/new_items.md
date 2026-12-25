# Weapons for the Billman, the Pursuivant and the Vessel, and four relics (helper items, 2026-12-24, 18:50)
**On sharp-4k and working:** rules, texts, inventory, forge, all shop tables, floors, icons, test. Weapon list: Cole's, approved 16:26. No balance simulation was run (his wish).
| Relic | Tier, for | Effect |
|---|---|---|
| Boarding Grapnel | Common, Billman | The Billman gains 4 Block the first time each round it pulls a foe |
| Eel-Spear | Uncommon, Billman | Whenever the Billman pulls a foe, that foe gains 1 Bleed |
| Windlass Crank | Common, Pursuivant | The first time each round the bow is Spanned, the Pursuivant's next Shot deals 3 more |
| Splintered Pavise | Uncommon, Pursuivant | The Pursuivant gains 3 Block each time the bow is Spanned |

## Cole must know
1. **Ward does nothing for the Vessel.** Courses settle on its skin and Ward is never asked, so the 1 Ward of the Chrism Jar and the 2 of the Empty Monstrance are empty words (true of every Ward it gets). **Done, 19:10, with Cole's yes: 4 and 6 Block instead.** Other Ward the Vessel gets (armour, runes, relics) still does nothing.
2. An Arbalester of level 4 begins Spanned anyway, so all three bows give him only their Might (and the rare one its Pierce), until his mastery lets the bow hold two.
3. 27 weapons instead of 18 in the same draw: a found weapon fits the company less often than before.
4. Found missing, larger, not made: the Vessel's three paths have no passives at levels 4, 7, 10 ("no passive"); Billman and Pursuivant have no card sounds of their own (they play the common one) and no voice entry.

## How it is made
- Rules: `Combat._apply_start_setup`, `_start_held` (random course from the fight's own numbers, the same for both players), `Relics.pulled`, `Relics.spanned`; new stats `front_block spanned shot_pierce held held_apart`. A bow brought Spanned answers no relic. `Run.calling_known`: nothing of the Vessel's is found or sold before it has come (the secret).
- Things: `tools/art/items3d/callings.py`. **New things on every table: `JOBS=3 python3 tools/art/items3d/addto.py [--only smithy,...] [--place mid_gear] <ids>`**, then import files as their neighbours have.
- Settings: `CampView.SOCKET_AT` (across, down, degrees, size). Tests: `tests/new_gear_test.gd` (in the gate); pictures: `tests/new_gear_shot.gd` (cases in its head).
- `shoot.lay` now lets a thing that is tipped back down until the front of its foot touches; the places (`o`) of the older tipped things were moved to match, not redrawn. Not done for Cellarium and Infirmarium: they settle when next drawn. `cast=True` on a part: only its shadow is seen.

## Reviewer, 18:06: 12 of 13 pass at B+; Empty Monstrance B. All mended since, NOT yet looked at again
Mended: foot round, shadow joined to it, settings on its two leaves; Long Bill's spike; Hedge Bill's edge; Gate Hook's settings a third smaller; Pavise thicker; grapnel and crank lighter and larger; relics larger in the inventory; "Witch-Finder's Bow" in two lines; Fenn's cloth: hook, monstrance, jar and ewer smaller.
Open: 1. hand in again: monstrance on the green cloth, floor and forge, Long Bill 1:1 (`/home/claude/team/review/inbox.md`; I had not seen its last shadow in the game myself). 2. The company's things on the Smithy's leather are dark (old and new alike). 3. Gate `items` (on 7bc0533572, before the mends) FAILED on one line only seen so far: camp_test, "everybody sits on the floor", mire_drown, resting figures: the camp grounds, not these items. Order a new `look gate`.
Not checked: Vulkan, a real card, Windows, Mac; two machines playing with the new weapons. Passed here: new_gear, bag, camp, merchant_table, table_shops, table_view, relics, relics2, abbey, abandon, callings, events, stops (after the last mends only new_gear, bag, camp).

## The Vessel's paths have no passives: a proposal (2026-12-24, 20:00). Cole decides, nothing is built
Made only of effects the game has; the size of each measured on the other callings' paths.
| Path | Level 4 | Level 7 | Level 10 |
|---|---|---|---|
| Hearth (shelters the others) | Each hero beside you begins each fight with 2 Block | 2 Block more, and you hold 1 Fire | Every other hero gains 4 Block |
| Mouth (gives courses back) | Begin each fight holding 2 stacks of one course | Your largest held course: 1 stack on the front foe | Hold 2 stacks more; +1 Focus |
| Whole (carries all six) | Begin each fight holding 1 stack each of 2 courses | 2 courses more | 1 stack of all six, so you begin Whole; draw 1 more on the first round |
