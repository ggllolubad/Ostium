# Trophies of the slain rulers (new wish of Cole's, 2026-12-23, 23:16; mockups 2026-12-24, nothing built)
His words: "we're already doing all the work to make these really beautiful 3D items, we should make a trophy haul or something, or some way where we can display and later view these little trophies of the various bosses that the player has killed. That would
also be a great achievement opportunity. If we ever get the game to Steam, we could have an achievement for defeat all bosses from the Drowned Kingdom ... whether it's like a display case or by the doors or somewhere else ... Let me know what you think would work best."
Proposed to him, and he said (23:26): "Yeah, that sounds like a good idea. We can clear up exactly what we want it to look like in the new chat."
- **Place: the church, at the doors.** Every world's door has a niche with three places, one for each of its rulers. Not yet slain: empty, only an outline in the dust.
- Click the niche and the view leans in, as at the shop tables: the things lie on cloth by candlelight, one can be picked up and turned.
- A small tag: whose it was, which heroes brought it back, when.
- All three of a world: a candle is lit in that niche for good, so the church shows at a glance how far you have come.
- Achievements: one a world (its three rulers), one for all 45. Record from the first day (who, when, which company), so nobody loses progress if Steam comes.
**First step: mockups and questions, he picks** (his rule for every new screen). Open: how large the niches can be beside the fifteen doors; how the thing turns (24 pictures round from `tools/art/items3d/shoot.py`, or a light live model: see things_3d notes); what
old saves get (`scripts/run.gd` pays for `s.slain`; `scripts/abbey.gd` line 587 on keeps a Codex level per foe: 2 = slain, so earlier kills are known, without date and company).

## Cole on the first round (2026-12-24, 11:22)
- "the trophies at the foot of the door block entry which feels illogical so i think we should find a different method. i  like the cubard the next best but it feels too disconnected".
- So: nothing before a door, and the things must belong to their doors. Of the leaned-in view (tro_4, tro_5) he said nothing against it: kept.
- 11:38: "i think the slots above the doors makes the most sense with how churches would store bones and such in stone slots but i also agree it's out of the way so idk i still want to see if you have some other ideas for how to store and present the trophies". So: relics in stone slots in the wall is the idea he believes in; the fault to cure is that they are out of the way. Not decided.

## Cole on the second round (2026-12-24)
- "the slots above the doors are obscuring the door frames and don't fit very well honestly." In between he thought of a cupboard in the Sacristy, where the relics lie; that is replaced by:
- 14:06, his last word: "actualy i lied i liked the table in the middle of the church jsut make sure its low enough that its not majorly obscuring the doors and doesnt feel like a blocking presence".
- So: **the stone shrine in the nave, made low.** Old saves: "in the first days" on the tag (decided by the director, not a question).
- Third round: `pics/tro3_*.jpg`, source `trophies_src/low_shrine.py`.

## Third round: the low table (2026-12-24, `pics/tro3_*.jpg`)
- **The thing:** 2.84 m wide, 1.40 m deep, near edge 34 cm high, far edge 63 cm, so the top leans 12 degrees toward us and can be read; a step for the knees with candles at its ends, fifteen small blind arches on the front. It stands 6 m into the nave, the doors at 14 m. In the picture its far edge is at y 763, the lowest doorstep at 715: no door is touched. Free way past it: about 1.4 m on each side to the piers' feet.
- **Fifteen sunk places** in the order of the doors, nine behind and six before, the sealed door among the six, each in its door's stone, shape and sign, red cloth; a candle stub each, lit for good when all three are in. Outlines only at doors that are open.
- **The screen had to move:** the wide sheet (x 112 to 972, y 702 to 988) lay exactly there. It becomes a tall leaf at the left (x 24 to 408, its foot at y 976, as long as its text) over the pier and the stair, where nothing is pressed; everything it said is still on it, the rulers' portraits too. The red button goes to the right foot (1204, 840, 372 x 70), Settings and Back under it. The two iron candle stands (x -2.62 and 2.38) go: they stood in the way past the table. A second row of buttons (Cast lots, Abandon the descent) has room above the red one (y 770 to 820): not drawn.
- **Use:** pointing at the table says "Brought back: 16 of 45"; a press leans in over the whole (tro3_3); a press on a place goes near (tro3_4, _5), a thing pressed is taken up and turned (tro_5). With a door chosen its place is lit. The last door stays chosen when one comes in, as today; a press on it again puts the leaf away.
- **To build:** `low_shrine.shrine(S)` into `room_church.build`, bake the church anew; `church_low.gd` shows the new layout with the game's own functions (take `sheet` over into `run_ui.show_hub`); things as small pictures per place and state on the baked empty table; the top view and one near view for each world as stills (1 + 15), things over them by state.
- Draw again on GitHub: `cmd lo_half python3 .../low_shrine.py church /tmp/shots/lo_half low_half half 2.0`, `cmd lt_half ... top /tmp/shots/lt_half half 2.0`; near: `low_shrine.py near <dir> 2 [lit]`, 3 minutes here; then church_low.gd in the game (screen 2600x1200, some 4 to 9 minutes), then `low_shrine.py pages <dir> <pics>`.

## Second round (2026-12-24, 12:38): `pics/tro2_*.jpg`, source `trophies_src/church_ways2.py`
**Correction to round one:** the game lays a sheet over the church (x 112 to 972, y 702 to 988) and its button beside it (1010 to 1490, 736 to 812). My first pictures showed bare floor there. Whatever stands on that floor is hidden. Round two is drawn with a real shot of the screen (`UI` in the script; made by opening the church with ten doors open).
How real churches did it: relics lay in a chest on a stone base; "foramina" shrines had round openings through which pilgrims touched the tomb; bases had places to kneel (thebecketstory.org.uk/pilgrimage/shrines); aumbries are cupboards let into the wall.
| | How | Good | Bad |
|---|---|---|---|
| **tro2_1 over the doors (recommended)** | the gallery's front already had little arches: they become slots. Six hang right over the lower doors, nine lie at the feet of the upper doors on the outer side of the rail. **The chosen door's slot comes near by itself**, in its world's stone, where the sheet lists the three rulers today | stone slots as he likes them; in the middle of the picture; seen at every choice without a press; 60 to 65 px wide each | the near slot takes the place of the three small portraits of the rulers; the rail is a little higher |
| tro2_2 beside the doors | three slots over one another in the wall by the jamb, breast height | nearest to a real wall of bones, within reach | only 40 cm of wall between two doors: things are 17 px; whose they are must be learnt (left half: on the left, right half: on the right) |
| tro2_3 shrine in the nave | fifteen openings, nine over six, the shut door among them | largest of all, all at one glance, one walks up to it | stands where the sheet lies: the sheet would have to wait until a door is chosen; hides the Abbot's feet; again a thing apart from the doors, though both light up together |
Reviewer 12:35: 1 B+, 2 and 3 B (the shrine is in the way and detached again). Mended since in 1: each door's shield and stone on its slot, bigger candles, fainter outlines, the near slot in one stone with things lying in it; new picture tro2_1c (an upper door chosen). Reviewer 12:53: way 1 B+, not in the way, not detached. When it is built: the shield 4 px smaller (it covers the middle arch), a warm edge on dark things in the near slot (the heron's beak). **Waiting for Cole.**
Thrown away: the crypt's stair (another room, seen by few), the altar's front (there is no altar; the sealed door has its place), a stone screen over the sealed door (compartments of 20 px, hides its crown), a camera that glides up to slots above the crowns (a press and a wait for what tro2_1 gives at once).
**To build tro2_1:** gallery and slots into `room_church.py` (functions `front`, `cell`), the church baked anew; things as pictures laid in the slots by state (15 x 3, two states: there, outline), candle per slot; `slab` once for each world's stone; in `run_ui.show_hub` the rulers' list (from `rx` on) becomes the slab. Pressing it opens the leaned-in view (tro_4, tro_5), where a thing is turned.
- Outlines are shown only at doors that are open. Draw again on GitHub: `cmd t_front python3 art/process/handover/trophies_src/church_ways2.py draw front /tmp/shots/t_front`, then `church_ways2.py pages front <dir> a.jpg b.jpg` with CHURCH_UI=<shot of the church>.
- Trap: `plate` with a bevel closes small arches (use .003). A thing must stand at the front edge of its slot, or it seems to hang below it.

## First round, mockups (2026-12-24): `pics/tro_*.jpg`, sources `trophies_src/` (they import `inventory_src/invkit.py`)
Measured in the church picture (1600 x 1000): a door is about 110 px wide, its opening about 45; six below, nine on the gallery. Three things side by side at a door are 15 to 25 px each: seen as "something lies there", never as which thing. So near is for looking, far is for counting: the lit candle must carry it.
| | Good | Bad |
|---|---|---|
| tro_1 a niche over every door | tidy, out of the way of the doors | farthest from the eye; covers the painted words and touches the window; only about 45 px wide |
| **tro_2 at the foot of each door** | laid down where it came from, in the light, on the way of the eye to the doors; the candle joins those that burn there | the gallery's nine lie on the parapet, before their doors |
| tro_3 one aumbry beside us | largest, all fifteen at one glance, set out like the doors | not at the doors; hides the left pier and part of the stair |
Leaned in (tro_4, tro_5): the threshold of that world in its own stone, a red cloth, tags on cords, an outline in the dust for what is missing, the candle at the right dark or lit. A thing pressed comes up and is turned (24 pictures round, see things_3d.md).
Reviewer 10:53: leaned in A-, tro_2 B+, tro_1 and tro_3 B (the place itself, not a mend); mended (things half as large again, warm edge, missing ones as a pale outline, ledges on the parapet, candle upright). Waiting for Cole: questions in the bank note, repeated here: where; is it right that the things lie across the threshold; what old saves show (ruler known, date and company not).
For the maker of the things: the barnacles cover letters on the bell's rim (rx_bell_below), and puddles (`b.nofit`) are left out here with `skip`.
**Maker's recommendation then: tro_2 (Cole refused it).**
- Clicking: the step and the door lie one over the other. The step needs its own spot (about 95 x 30 px, on a small screen 76 x 24): lift it, name it ("The Drowned Kingdom, two of three") and let the keys and the pad stop there.
- Draw again on GitHub: `cmd mock_foot python3 art/process/handover/trophies_src/church_ways.py draw foot /tmp/shots/mock_foot` (over, pier alike), then `church_ways.py compose foot <dir> out.jpg`. Leaned in: `leaned.py out.jpg two|turn 2`, a minute here.
- Trap: a thing a few px wide drawn by the pen at that size is a black blot. `small` draws it large and lays it in small.
- The Drowned King's crown now has a solid (rulers_a.py).
