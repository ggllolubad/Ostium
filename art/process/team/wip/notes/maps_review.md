# Review of the fifteen world maps (independent reviewer, 2026-12-23)
Judged: `sheets/maps_<world>.jpg` (1920 x 1200), whole, in crops at 1.5x, at two thirds size (1280 x 800), and at 640 wide with a blur. Marked crops: `sheets/maps_review.jpg`.
Standard: `art/process/GRADING.md` (the brief named `art/process/team/GRADING.md`, which does not exist). Pass mark B+. No map was compared with a pinned anchor: the standard has none for backgrounds, so the fifteen were held against each other and against the redraw test. The cap "the same drawing repeated side by side: B" was applied where the map's main landmark is the thing repeated; not to the Rime, where a repeated motif is how weaving works.
Boxes are x0,y0 - x1,y1 in the 1920 x 1200 picture. Rooms and roads fall elsewhere on another run; every fault below is one of the sheet or of the marks' rules, not of this one draw, unless it says so.

| Map | Grade | Worst fault |
|---|---|---|
| Sundered Rime | **B+** | Shuttle lies on the compass; everything but the mountains vanishes on the charred half |
| Drowned Kingdom | **B+** | The eel is a feather with a small fish on a string |
| Icebound Fleet | B | Cracks run like roads; one ship drawn about a dozen times |
| Stilled Spire | B | Same observatory five times; mountains end on a ruled line |
| Stormwrack Coast | B | Landmarks are scribbles; stitched patch sits under the roads |
| Hollow Barrow | B | Land too faint to see; one barrow ten times; the funeral does not read |
| Sulphur Pits | B | Chalk galleries and shafts read as roads |
| Venom Spires | B | Raised strands bury the unscouted roads; flat black and white comb |
| White Silence | B | Bear badly drawn; fur reads as metal shards |
| Storm Foundry | B- | Railway reads as a road, unscouted roads are weak, one factory six times |
| Black Pyre | B- | Cart road, houses and hard weave under the roads; flat violet flames |
| Blighted Garden | B- | Not a leaf at a glance; its midrib reads as the main road |
| Boiling Baths | B- | Black crack is the darkest line on the map; noisiest ground of all |
| Rotmire | B- | Fifteen stitched seams that look like unscouted roads |
| Torn Sky | **C** | Crack net as dark as the unscouted roads; does not read as gold |

Strongest: Rime (one bold idea, seen from across the room), then Drowned. Weakest: Torn Sky.

## Measured
Bare ground (the game's own sheet without marks), x 240-1640, y 270-960. Lightness L 0-100. "sd" = middle value of the standard deviation in 40 px windows. "Lines" = share of the ground that differs by more than 8 L from its surroundings at the width of a road. "Road" = contrast of the road's colour, at its alpha, against the ground round it (scouted / unscouted). "Step / sd" = how many times a road's step in lightness exceeds the ground's own noise (scouted / unscouted).

| Map | sd | Lines % | Road | Step / sd |
|---|---|---|---|---|
| **Baths** | **15.5** | **28.9** | 5.5 / 3.1 | **3.3 / 2.4** |
| **Rotmire** | **11.3** | **18.2** | 8.3 / 6.1 | 5.6 / 5.4 |
| **Venom Spires** | **10.0** | **15.2** | 6.8 / 3.6 | 5.6 / 4.3 |
| Rime (pale half) | 12.2 | 5.4 | 4.9 / 7.1 | 3.9 / 13.6 |
| **Pyre** | 7.9 | **12.5** | 6.2 / 3.6 | 7.0 / 5.3 |
| **Sky** | 7.2 | 10.1 | **3.1 / 2.2** | **5.1 / 3.6** |
| Silence | 6.0 | 4.8 | 9.4 / 4.9 | 11.1 / 8.3 |
| Garden | 5.7 | 7.4 | 7.8 / 6.6 | 10.8 / 11.2 |
| Drowned | 4.8 | 3.2 | 7.0 / 5.9 | 11.8 / 11.1 |
| **Foundry** | 4.5 | 8.2 | **3.4 / 2.2** | 9.1 / 6.6 |
| Coast | 3.4 | 3.9 | 4.5 / 4.5 | 13.7 / 16.7 |
| Pits | 3.3 | 7.7 | 9.1 / 7.1 | 20.4 / 20.2 |
| Spire | 3.0 | 4.3 | 12.3 / 8.3 | 25.4 / 55.7 |
| Fleet | 2.9 | 3.9 | 6.6 / 3.4 | 19.6 / 12.1 |
| Barrow | 2.3 | 3.2 | 5.6 / 5.0 | 23.4 / 20.6 |

The number misses single false roads (Pits, Garden, Foundry); those were judged by eye. The Rime's sd is its fine even weave; it does not disturb the eye.
**Target:** sd at most 6, lines at most 5 %, unscouted road at least 3 : 1. Drowned shows that a rich ground can meet it.

## Faults several maps share (fix once, in `world_map.gd` or the pen)
1. **False roads.** Long lines, near a road's width, inside the room field: Rotmire seams, Pits galleries, Foundry railway, Pyre and Venom Spires cart roads, Garden midrib, Baths and Sky cracks, Fleet cracks. Rule: inside x 230-1660, y 260-930 no line of the land longer than about 120 px that is over 1.4 : 1 against its ground; no double line; no dashed or stitched line.
2. **The ruler's name on dark maps has no band** (Drowned, Rotmire, Pits, Rime, Barrow, Spire, Garden), and the dotted road from below runs through the letters. Example Spire 1665,690 - 1815,720. Put the same dark brush band behind it as on the light maps, and end every road 12 px short of the name.
3. **Where you stand is weak.** The room looks like any unvisited room; only a 30 px flag differs, in the same red as the rings, often lying on a red road (Coast 735,600 - 770,665; Foundry 735,795 - 770,860; Sky 735,695 - 770,740). At 640 wide it is gone. Give the room its own sign in the road's colour (a full solid ring or a double ring), make the flag 1.5 times as large, and set it on the side where no open road leaves.
4. **Roads run through rooms they do not join**: Coast 300,680 - 330,760 (dotted road over a spent room), Silence 590,450 - 625,560 (the red road over a fight room). They tell the player a wrong way. Bend a road round any room nearer than 65 px.
5. **Unscouted clouds lie on drawings**: Foundry 1450,515 - 1590,565, Venom Spires 1325,310 - 1375,345, Barrow 1280,670 - 1370,720, Pyre 1590,745 - 1635,780. Only 0.24 (light) or 0.42 (dark) of the ground is rubbed there. Raise it to about 0.7 and put the clouds one step further from the ground's tone.
6. **The ruler's picture is another hand**: a fine grey engraving, on light maps in a white glow like a sticker (Baths 1655,410 - 1815,545; Rime 1670,375 - 1820,525). Reduce it to two or three tones in the map's own ink, with a thicker outline; drop the glow.
7. **One stamp, many times.** Left and right top corners hold the same landmark (Pits, Foundry, Garden, Spire, Rotmire, Barrow). Each map needs one left landmark and a different right one; small copies in the middle can mostly go.
8. **Set.** Foundry and Sky are both flat ochre with black ink and get mixed up; make the Sky real gold. Coast, Barrow and Pits are three blue-greys; push the Pits to near-black with more sulphur, leave the Barrow cold grey-green. Fleet and Silence, Pyre and Venom Spires stay apart by their edges.
9. **Table things.** Recognised at once: wasp, shell, shuttle, nails, candle, poppy heads, key, tallow light, feather, tongs. Not recognised: Baths towel and strigil, Pyre iron, Garden knife (only the handle shows), Venom Spires burnt stick, Pits lamp (reads as a teapot from above), Drowned sounding lead. Show at least two thirds of each and turn its telling side to the viewer. Things that lie right of x 1500 at the foot sink into the dark table: give them a rim of light.

---
## Rotmire: B-
Cole is right, and the numbers say so: 15 seams, one about every 62 px; a stitch every 11.4 px in a bone tone (L 60-66) beside an unscouted road with a dash every 14.4 px (L 74). It also reads as stained planks, not leaves.
1. **Whole sheet 30,125 - 1885,1110.** 16 leaves of 62 px become **5 or 6 leaves, 170-210 px at their widest**, so 4 or 5 seams. Let them taper and overlap like real leaves, so that no two seams are parallel or run level across the whole map.
2. **Seams.** Replace the comb of short strokes by one dark twine lacing with a crossing every 45-60 px, uneven, L 8-14 on a ground of L 23 (under 1.5 : 1). The overlap's shadow shows the join; the thread is secondary. No pale thread anywhere in x 230-1660, y 260-930.
3. **Short upright stitched patches** at 960,125 - 985,155; 1290,205 - 1308,245; 945,455 - 960,515; 918,530 - 935,580; 813,640 - 832,680; 567,765 - 585,815; 975,825 - 995,875: remove. At most one mend, outside the room field.
4. **Leaf surface**: the one straight black line down each leaf makes the plank. Give each a soft pale midrib and fine ribs along the leaf at under 1.3 : 1, dry brown split tips, one or two leaves turned over at the end, two lengths of tip on both sides.
5. **Hut on the right 1555,775 - 1885,1000**: roof and floor cut by three seams and the leaf tips. With larger leaves draw it whole on one leaf, and keep it left of x 1840.
6. **Huts 85,130 - 510,300 and 1345,145 - 1655,305**: the same hut five times with the same comb of piles. Keep the left village; on the right put something else of this world (a drowned tree hung with offerings, eel traps on poles).
7. **Lens-shaped pools** 1140,400 - 1290,450; 1375,640 - 1540,690; 940,735 - 1110,800: empty ovals with a dash inside. Two or three ripples and reeds, or leave them out.
8. **Eel hook 1800,1055 - 1920,1120**: dark on dark; rim of light, 60 px further onto the map.

## Torn Sky: C
1. **Crack net, all of 60,240 - 1870,960**: cracks at L 11-19 beside unscouted roads at L 13; the roads are 2.2 : 1, the weakest pair of all. It reads as dried mud. Real gilding cracks in fine, mostly straight, parallel lines across the panel with a few long splits along the boards. Keep strong cracks in the outer 120 px; inside, hairlines under 1.3 : 1.
2. **Gold.** It is brown crumpled paper: no shine. Make smooth leaf squares with overlapping edges, a broad moving sheen from pale yellow to dark amber, rubbed corners with red clay beneath. Raise the ground to about L 50; that also lifts the roads above 3 : 1.
3. **Violet strikes 35,755 - 230,1030; 1560,680 - 1760,765; 1780,410 - 1885,600**: one flat violet stroke, crossing compass, name and road. Make it a rip in the leaf: black wood, burnt edge, a thin violet light deep inside; only at the outer rim, never behind the ruler or the compass.
4. **Black holes 80,755 - 118,815; 245,935 - 330,1000; 920,932 - 995,985; 1495,932 - 1582,1005**: flat straight-sided cut-outs. Lost leaf has torn, flaking edges and shows red clay, then wood grain.
5. **Bush-like clouds along the foot 175,940 - 1510,1000**: one zigzag five times. Replace by torn cloud banks of different height, or leave gold.
6. **Islands 80,145 - 600,345 and 1295,140 - 1860,305**: flat outlines, a wedge with hatching under every one, nothing of a broken holy city. Draw three with depth: broken arches seen at an angle, a stair with thickness, rubble falling. Remove most of the seven ghosts in the room field.
7. **Wheel 1625,790 - 1855,990**: a cut cake. Draw a broken halo or armillary ring with thickness and a missing piece, or take it out.

## Boiling Baths: B-
1. **Crack 825,130 - 1035,1075**: L 4-5, darker than a scouted road (L 13), 4-5 px thick, 940 px long, with branches that meet the rooms. It reads as the main road. Keep the crack to the top edge and the lower right corner; if one crosses, make it a step in the stones without a black line, under 1.4 : 1.
2. **Ground**: joints and strewn dark stones give the highest noise (sd 15.5), and an unscouted road is only 2.4 times as strong. In the room field lower the joints by half and the strewn stones to a tenth of their number in close tones. Keep the full mosaic at the rim.
3. **Dolphins 285,915 - 1490,1010**: five brown loaves with a broken leg; tails run under the key band. Use smaller stones for the figures (as real mosaics do), draw two dolphins with beak, eye and fin, above y 985.
4. **Ghosts of the land** 1265,625 - 1420,710; 1535,455 - 1600,525; 335,705 - 465,785; 1010,810 - 1070,880: faded blobs like stains. Remove.
5. **Two bath houses 82,165 - 575,305 and 1628,160 - 1860,305**: the same dome; black window blobs. Keep the left with clear arches; right: the aqueduct alone, or steam and a colonnade.
6. **Things**: the towel 0,585 - 70,760 reads as a wooden box, the strigil 1800,1035 - 1920,1110 as a paint brush. Towel: soft folds and a hanging corner. Strigil: the curved bronze blade fully in view.

## Storm Foundry: B-
1. **Railway 130,615 - 1700,800**: a double line from the left edge into the ruler's room. Remove, or keep a short stretch with sleepers at the foot, y over 930.
2. **Unscouted roads x 1280-1660**: 2.2 : 1 (scouted 3.4). Polish the bronze lighter in the room field (ground about L 52) and take the darkening on the right out.
3. **One factory six times**: 90,140 - 600,318; 1300,135 - 1845,318; 780,285 - 940,400; 300,535 - 470,650; 1120,630 - 1285,745; 1475,450 - 1640,570. Keep the left one, redrawn in perspective with a lit furnace mouth. Right: something else, such as the great wheel or a crane over a crucible. Remove the four in the field.
4. **Anvil 1610,868 - 1860,1003**: a black cut-out like a mushroom on a crate. Give it a face, a horn, a waist, a highlight, a strapped block.
5. **Lightning rods**, about fifteen tripods with a ball: they read as tripods. One tall mast on the shed with stays and a strike says it once.
6. **Strike 550,820 - 665,1090** runs through a man and under the key row. End it at y 1000 and move the man. The one at 1650,390 - 1885,590 crowds the ruler; move it into the top right corner.

## Black Pyre: B-
1. **Cart road 130,620 - 1690,850 and 930,380 - 990,570**: a double line straight to the ruler's room. Remove from the room field.
2. **Weave 70,150 - 1850,1060**: coarse crossed bands (12.5 % of the ground counts as lines). Halve the slub contrast behind the rooms; let folds and scorch marks carry the cloth.
3. **Violet flames 35,335 - 85,540; 1830,190 - 1880,360; 1715,765 - 1885,1085**: flat black shapes with an even violet outline; the largest touches the key row. Draw the edge as charred thread with a dim violet glow behind it, broken and uneven, nothing below y 1000.
4. **Small land in the unscouted part 1040,340 - 1690,880**: five houses, trees, hills, stumps under four crossing roads. Leave two at most.
5. **Stakes and houses along the foot 265,935 - 1495,1005**: ten equal spikes, two mirrored houses. One group with a story: a felled stake, a ladder, a cart, three of differing height.
6. **Four equal pyres** at the top 495,165 - 1780,345: vary them: one burning high, one cold and fallen, one half built.
7. **Iron 0,1055 - 190,1092**: only a rusty bar. Turn it so that the branding mark is on the cloth.

## Blighted Garden: B-
1. **Midrib 30,600 - 1920,670**: a pale band 14-18 px wide from the threshold through the waypoint to the ruler, the route a player expects. Side ribs run 100-400 px beside real roads (550,280 - 700,420; 1250,300 - 1600,560). Put the midrib above or below the rooms (y about 240 or 950) or make it a dark furrow under 1.3 : 1; ribs the same.
2. **Outline 30,130 - 1890,1095**: a rounded rectangle with a violet rim and a leather grain: a mouse pad. It needs a stalk at the left, a drip tip at the right, saw teeth, one side curled over with its paler back showing, real bites out of the edge.
3. **Mushrooms** (eight groups; 1620,165 - 1860,325; 748,910 - 915,1008): nursery-book toadstools with dots. Draw blighted fungi: brackets, split caps, dripping gills, one with something growing out of it.
4. **Gate twice** 112,162 - 505,325 and 1302,185 - 1595,335: keep the left, ajar and overgrown. Right: a broken glasshouse or a statue taken by roots.
5. **Maze 1620,835 - 1865,1000**: seven bare strokes on a slant to nothing. Hedge walls with thickness from above, or remove.
6. **Lollipop trees and flowers** (about 20, 40-60 px): remove from the room field.
7. **Pruning knife 1830,430 - 1920,510**: only a handle; bring the hooked blade onto the leaf.

## Sulphur Pits: B
1. **Galleries** 238,488 - 745,525; 840,452 - 1405,490; 985,658 - 1405,692; 895,855 - 1405,882; 1425,525 - 1800,550; 238,742 - 600,780; 1438,743 - 1705,777, **and shafts** 218,320 - 242,960; 1405,310 - 1428,960: chalk at L 61-64 beside unscouted roads at L 79; ladders and film strips. The cut through the mine is the map's best idea; keep it, but as rubbed, half wiped chalk (under 1.5 : 1): a gallery is a smudged dark tunnel with uneven roof, a prop here and there. Full chalk only above y 325 and below y 930.
2. **Two winding wheels 150,145 - 415,310 and 1345,150 - 1590,310, two smoking heaps 415,130 - 592,320 and 1680,125 - 1850,328, a third 1635,778 - 1862,1000**: left copied to the right. Keep the left wheel; right: the fire pit with its fumes, or the overseer's house.
3. **Heaps** read as volcanoes: lower, slumped, with a ladder and a figure for size.
4. **Slate**: the ripples read as dark cloth or water. Flat split faces with sharp steps, a few pale scratches and drill holes.
5. **Men** 830,955 - 925,998; 1200,950 - 1298,998: chess pawns; bent backs with baskets.

## Venom Spires: B
1. **Strands, all of the sheet**: relief as strong as a drawn line; unscouted roads x 1290-1660 sink in it (4.3 times the noise). In the room field halve the relief, make the strands finer and let the colour bands of grey, buff and brown carry it. It then stops looking like raked sand.
2. **Loose comb 1785,725 - 1920,910 and 0,995 - 92,1118**: a flat chessboard of black and white hexagons. Cells need walls, depth, a shadow side, some capped. The right one lies on the drawn comb 1725,850 - 1885,1000: keep one of the two.
3. **Lightning 180,140 - 280,245; 1437,140 - 1500,245; 1712,145 - 1775,230**: thick zigzags. Finer, forked, or only the burn on the tower.
4. **Violet scratches 1650,150 - 1900,360**: a tangle over the best tower. Remove or draw one clear fern burn.
5. **Cart road** 90,740 - 1880,870 and 930,360 - 990,790: faint double lines, only noise. Remove.
6. **Burnt stick 1815,1030 - 1920,1090**: a black bar at the end of the key row. Move it down 40 px, with ash and a split end.

## White Silence: B
1. **Bear 1632,880 - 1865,1012**: a sack on two arches, no shoulder, legs with no joints. Redraw: long neck, low head, high rump, four legs in a stride, few strokes. The reindeer show the hand can do it.
2. **Fur rim 0,115 - 1920,150 and 0,1085 - 1920,1115**: stiff grey triangles with outlines, like foil. Tufts of long soft strokes lying one way, tips lost in the dark, clumped with ice.
3. **Folds 1090,150 - 1430,960 and 60,680 - 560,870**: long straight creases beside the roads; soften to half.
4. **Ruler's picture 1690,405 - 1785,540**: a black disc with a slit and a camp the size of a thumbnail. Crop to the star with its eye, twice as large, with rays.
5. **Black sun 190,145 - 435,330**: the best landmark, under a room in this draw. Its place is above a column where rooms often fall; move it to x 90-250 or make it larger.
6. **Mends 25,755 - 255,805 and 1820,145 - 1865,380**: the left one runs into a road. Keep the right one.

## Hollow Barrow: B
Reads safest of all after the Spire; there is room for bolder land.
1. **All drawings**: grey scratches on grey lead; at 640 wide only the black doors remain. Bright, freshly cut scratches at the rim (about 3 : 1), with a dark side and a burr of lead.
2. **The funeral 478,950 - 702,1005**: three pale posts and two coffins held by nobody. One coffin, four bent bearers, a priest, a dug grave.
3. **Barrows**: one mound ten times (60,235 - 625,320; 1300,238 - 1862,320; six in the field). Vary: one broken open, one with a ring of stones, one with a road of torches; remove most in the field.
4. **Gravestones in pairs along the foot 270,945 - 1450,1005**: equal, upright, evenly spaced. Leaning, sunk, broken, in two groups.
5. **Creases 360, 430, 900, 1310, 1690 (x), top to bottom**: five dark upright lines, evenly spaced. Two would do, one of them with a corner folded over.
6. **Rue 1825,730 - 1920,855**: lost on the dark; move 50 px onto the lead.

## Stormwrack Coast: B
1. **Ships 475,200 - 607,300; 552,905 - 668,1008; 1315,918 - 1412,1000; five ghosts**: a dark trough with a scribble; the rigging is no rig. Draw one wreck properly: broken back, heeled over, masts by the board. One more in distress. The Fleet's ships are the measure.
2. **Whale skeleton 1618,905 - 1858,1005**: a tangle of hooks. A spine, ribs in perspective, a skull.
3. **Stitched patch 1255,705 - 1435,830**: a dashed frame crossed by three dashed roads. Move it to the rim or sew it with thread of the cloth's own tone. The other, 310,345 - 412,440, the same.
4. **Whale 935,955 - 1132,1012**: belly under the key band; a black cut-out. Raise it 25 px; give it a mouth line and scars.
5. **Dark smears on the pale cross** 130,560 - 240,680 and 615,280 - 730,930: the rubbed ground is dark blue there and looks like dirt. Use the band's own pale rub, as for the roads.
6. **Cliffs 100,200 - 415,305 and 1565,200 - 1870,300**: an outline with loose hatching, no mass. Fill the rock face.

## Stilled Spire: B (nearest to B+)
Reads best of all.
1. **Observatory five times**: 150,152 - 230,255; 278,925 - 335,1005; 338,935 - 390,1005; 1142,925 - 1200,1005; 1430,930 - 1485,1005. The small ones look like mugs with a spoon. Keep the great one, larger, with a real dome slit and telescope; along the foot one long range with a single frozen town.
2. **Mountains end on a level cut**: 55,322 - 610,325 (aurora and fill stop on a ruled line) and 410,1003 - 700,1006. Let them fade downward. The right side 1310,215 - 1860,322 repeats the left; give it the Spire itself, tall, its clock stopped.
3. **Orbits 420,330 - 1500,895**: long thin ovals crossing eight roads. Quiet enough here; lower a third where they pass under rooms.
4. **Frost 1650,155 - 1865,330 and 55,960 - 200,1070**: torn grey clouds. Needles growing inward from the brass.

## Icebound Fleet: B (nearest to B+)
Best material of the pale maps.
1. **Cracks** in the field: 175,235 - 660,500; 925,230 - 960,920; 1210,430 - 1640,1010: white and dark double line, partly along unscouted roads (1430,350 - 1520,560). Half as strong and thinner inside the field; bold ones only from the rim to 150 px inward.
2. **One ship a dozen times**: three in a row 105,150 - 650,315, three 1318,150 - 1845,315, seven smaller. Same three masts, same side view. Change three: one crushed and heeled over, one seen from the bow, one dismasted with a lantern; remove four ghosts.
3. **Whale 1565,912 - 1870,1010**: a grey balloon with a peg. A shape under ice: soft edge, fluke seen from above, an eye.
4. **Floes**, about sixteen empty ovals: broken plates that fit each other, or fewer.
5. **Marks 650,970 - 742,1000 and 1285,978 - 1328,1000**: seals or slugs? Draw seals with a raised head, or remove.
6. **Spyglass 1775,1110 - 1920,1175**: touches the end of the line of help at the foot. Raise it onto the ice.

## Drowned Kingdom: B+
1. **Eel 295,920 - 905,1003**: a leaf shape with a feather's barbs, then a thread, then a small fish as head. One body from a blunt head with jaw and eye to a flat tail, a long fin along the back, 15-20 % thicker at the head.
2. **Tide lines 1280,610 - 1880,1000 and 380,840 - 1000,1080**: long pale curves among the unscouted roads and through the key row. Lower a third inside the field; none below y 1005.
3. **Houses 100,260 - 645,330**: drawn through one another (165-255 and 320-385), all of one kind. One outline in front hides the next; one roof fallen in, one chimney with a fish.
4. **Hand bell 0,115 - 105,250**: half off the screen, half under the header, its shadow a separate black ball at 60,200 - 170,310. Bring it 60 px in and down, shadow touching it.
5. **Sounding lead 1795,1060 - 1920,1160** reads as a grey bar: show the hollow end with tallow and the marked line.

## Sundered Rime: B+
1. **Shuttle 0,745 - 118,930** covers the edge of the compass (from x 98, y 880). Move it up 60 px.
2. **Charred half**: riders and elk 1215,925 - 1522,1000 are black on dark brown and cannot be seen. A dull ember thread or lighter ash tone, about 1.8 : 1.
3. **Spearmen 250,920 - 735,1000**: identical nine times. Repeats suit weaving, but let the row do something: a sledge, a fallen man, a leader.
4. **Hoarfrost along the burn 950,140 - 1320,1010**: grey crumbs; crystals along the threads would say ice. Keep the orange seam exactly as it is.
5. **Ruler's name and picture**: see shared faults 2 and 6; here most visible.
