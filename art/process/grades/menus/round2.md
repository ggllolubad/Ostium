# Menus, round 2: independent grades of six pieces (2027-01-01)
Graded afresh by `GRADING.md` section 0 and `GRADER_BRIEF.md`, from the new pictures. Weakest first.

**Result: 0 of 6 pass A-.** One at B, five at B+. Strike and Upgrade are close: each is held back by its film only, not by its screens.

| Piece | Grade | Passes A-? |
|---|---|---|
| Great door, unlocking | B | no |
| Finds of the hidden cache | B+ | no |
| Finds of the shrine | B+ | no |
| New cards | B+ | no |
| Strike a card | B+ | no |
| Upgrade a card | B+ | no |

How to read it
- Places are pixels of the 1600 x 1000 picture (x,y). "f 48" is frame 48 of the mp4, 24 a second. F = fault, T = touch-up.
- Anchor: `opengl3-1600x1000/anchor/deck.jpg`. Its card edges show the same slight sawtooth and its small print the same size as here, so neither is counted as a fault.
- Hover labels in the middle of the window are ignored, as told.
- **Caps of section 4:** as in round 1, a small prop that "reads as something else" is counted by its weight in the piece and not as a D. No ruling on this has reached me.
- Renderers: each Vulkan still at 1600x1000 was compared with its OpenGL twin by measured difference (mean 0.1 to 2.3 of 255; the larger ones are other names and finds). No fault belongs to one renderer.

---

## 1. Great door, unlocking: B
`Great door, unlocking: B | seen: film frame by frame (320), 14 stills in 3 sizes, close | faults: F1-F6 | touch-ups: T1, T2 | not seen: with sound, at 60 frames a second`
Seen first: a big lock on heavy chains, a wooden-looking fist with a gold key, then a hall of doors, the chains fall, a bright whirl of worlds opens.
- **F1. The hand is carved wood.** f 36-91, 880-1160,540-800: brown skin with straight grain, whorls on the knuckles and small black knots. Reads as "a mannequin's hand" or "a knitted glove". Costs: it is the largest living thing in the scene, and it is wrong at once.
- **F2. The fist does not hold the key.** f 36-80: all fingers closed, the shank comes out between the knuckles, no thumb or finger on the bow. f 82-88: the hand leaves without opening, and the bow comes out through the closed fist (870-960,600-670). Costs: the one gesture of the scene.
- **F3. A gap at the wrist.** f 80, about 935-950,785-805: the cuff stands off the turned wrist and shows black; hand and sleeve look like two parts.
- **F4. f 91 to f 92 is a hard cut** with the hand still in the picture, and then nothing at all moves until f 106 (measured 0.0 for 14 frames, 0.6 s). Costs: the turn of the key and the fall of the lock come apart; for a moment it looks as if the game had stopped.
- **F5. The fallen lock reads as "a tin with a candle in it"** or "a little boat with a mast": f 118-172, 775-855,860-960, lying flat with the key straight up. It stays in the middle of the picture for over two seconds.
- **F6. The start blinks.** f 0-5 the picture burns open, with the church's columns showing through in f 0-2; f 6-7 it is black again; then the same picture comes up a second time.
- T1 f 92-146, 632-968,852-870: a flat black strip between the foot of the doors and the floor; with the light on (f 150) there are paving stones there. T2 The white slit between the leaves (800,330-850) is ruled.
- Good, to be kept: the close view of lock and chains, the chains really passing through the shackle, the bit going into the hole, ice flaking off; the fall and swing of the chains f 106-146; the lilac light on wall and floor; the worlds in the whirl, now clean and recognisable, and the paving that leads in.
- Axes: Form -1, Material -1 (hand), Construction -1, Detail +1, Character +1, Finish 0.
- **Shortest way to A-:** (1) a hand of skin, or a plain leather glove, thumb and forefinger on the bow, that opens before it leaves, with a closed cuff; (2) let the hand leave the picture before the cut, and begin the fall 2 to 4 frames after it; (3) the lock falls on its side with the shackle in view, or into the snow; (4) one opening, not two.

## 2. Finds of the hidden cache: B+
`Finds of the hidden cache: B+ | seen: stills in 3 worlds, 3 sizes, 2 renderers, close | faults: F1-F5 | touch-ups: T1, T2 | not seen: the prying open in motion`
Seen first: the company resting round a big iron-bound chest in a real place, a blanket in front with the tools and the price.
- **F1. The inside of the lid is unfinished.** `cache_open` 668-684,280-342 and 930-938,284-348: two bent black strokes, "brackets" or "hairs", where the stays should be; they have no thickness and no fixing. The planks of lid and back run on as one wall (660-965,145-370) without a hinge line. Costs: the open chest is the pay-off, and its middle is flat.
- **F2. Loose bits under the rim.** `cache_open` 762-788,385-412: a flat brown square, tied to nothing, with a scrap of cloth and a string of pearls above it. "A label", "a piece of chocolate". It should be the hasp with the lock.
- **F3. Little treasure.** `cache_open` 740-930,345-372: a thin dark strip of coins in a chest 360 px wide, no light on it, duller than the coins on the blanket. Costs: the moment of opening.
- **F4. A name lies on the lantern.** `opengl3-1280x800/finds_rime/cache`: the R of "Renaud" on the lantern's side (stage about 1045,463). "Thibault" in `vulkan-1600x1000/finds_rime/cache` misses it by a few pixels (1058). Any longer name will lie on it.
- **F5. 21:9: a line across the picture's edges.** `opengl3-2560x1080`, all shrine and cache files, y 704 from x 0 to about 560 and the same at the right: one bright row of pixels (measured 31 against 4), and below it the floor simply stops in black.
- T1 The pebbles before the chest (630-945,478-502) lie in a row like a string of beads. T2 Nothing but the heap at the left (500-605,330-465) says that the chest was hidden.
- Good, to be kept: the three worlds, the lantern's light, tools and price on the folded card, gold and rune now lying on the blanket with their cards, the same chest shut and open.
- Axes: Form -1 (lid), Material 0, Construction -1, Detail 0, Character +1, Finish 0.
- **Shortest way to A-:** (1) real stays (chain or iron) and a hinge line inside the lid; (2) a proper hasp with the lock instead of the square; (3) two or three times the gold, catching the lantern; (4) start the second hero's name at least 20 px right of the lantern; (5) remove the line at y 704 and let the floor fade.

## 3. Finds of the shrine: B+
`Finds of the shrine: B+ | seen: stills in 3 worlds, all four outcomes, 3 sizes, 2 renderers, close | faults: F1-F5 | touch-ups: T1, T2 | not seen: motion`
Seen first: a lit wayside shrine with a faceless saint and a font, the company beside it, three folded cards with a bowl of blood, a ladle, a candle.
- **F1. The coins given read as olives.** `shrine_prayer` 828-853,339-355: two dark green balls in the dish, blurred at the edge, before the brightest place in the picture. Costs: what the 30 gold did.
- **F2. The wax runs hang on nothing.** 775-905,352-390 in every shrine file: pale curled strips on the face of the ledge, not joined to the candles above, all of one colour and width. "Worms", "macaroni".
- **F3. The spike on the font's rim.** 650-660,282-320: a brown thorn, red after the offering. It cannot be told what it is or why it stands there ("a quill", "a thorn").
- **F4. What it cost stands on the edge of the blanket.** Notes at y 508: "max HP 48 to 42" (72-200), "+18 stress" (118-186; 1165-1232; 1430-1498), "-10 stress" (1170-1238). The blanket's hem runs through or close under the letters, half on light floor, half on brown; small, pale lilac and pale green. Costs: the price of the choice is the hardest thing to read.
- **F5. 21:9:** the line at y 704, as the cache's F5.
- T1 The shrine has the same warm stone and green moss in the ice (`finds_rime/shrine`): some snow on roof and steps would make it stand there. T2 `shrine_prayer` says "Wounds close a little" when nobody was hurt.
- Good, to be kept: the whole idea of the three things that stand for the three choices, the font turning red, the candles lit after the prayer, the find on the blanket with its card, the saint, the light on the steps.
- Axes: Form 0, Material 0, Construction -1 (wax), Detail +1, Character +1, Finish 0.
- **Shortest way to A-:** (1) gold coins in the dish; (2) let the wax start at the candles and run over the ledge, in different lengths, or leave it out; (3) make the spike a known thing (a knife on a chain) or remove it; (4) put the notes wholly on the floor beside the bars, or on a slip; (5) the 21:9 line.

## 4. New cards: B+
`New cards: B+ | seen: stills in 3 sizes, 2 renderers, close; film seals frame by frame | faults: F1, F2 | touch-ups: T1, T2 | not seen: with sound`
Seen first: eight card backs on a red leather cloth, each under a wax seal with a door, red, bronze, silver and gold.
- **F1. The broken pieces read as food.** Film f 35-51, 480-840,110-500; `cards_open` 1095-1140,200-420 and 1265-1450,120-465: curved lumps with bright parallel stripes, "bacon", "prawns", "boiled sweets". They stay on the cloth for the rest of the screen, more with each seal. Costs: the last picture of the scene is a cloth strewn with them.
- **F2. The seal does not hold up at its largest.** `cards_one` 697-915,370-592: the gold is flat yellow with a sandy speckle, without the highlight and shade of metal; the left rim breaks into dashes like a zebra crossing (697-740,425-560); a pale see-through patch lies over the door's arch (760-840,415-470). At the small size in `cards` it is right.
- T1 The sill of the door printed on the card looks out under the seal (`cards_one` 730-880,578; 320-395,358 and the others). T2 The title strip's lower edge is greenish (490-1110,95-112).
- Good, to be kept: the small seals, rarity told at a glance, the door in each; the crack, the dust, the turn of the card f 45-49, the wave of "Break every seal"; the cloth with its seams; the lower strip that tells how a card was earned. Passes the anchor in clarity.
- Axes: Form 0, Material -1, Construction 0, Detail 0, Character +1, Finish 0.
- **Shortest way to A-:** (1) pieces with a thick broken edge in plain wax colour and the metal only as a thin remnant on top, no parallel stripes; fewer of them; (2) for the large seal, metal with light from one side and a whole rim at the left, and no pale patch.

## 5. Strike a card: B+
`Strike a card: B+ | seen: stills in 3 sizes, 2 renderers, close; films fate/strike and fate/floor_strike frame by frame | faults: F1, F2 | touch-ups: T1 | not seen: with sound`
Seen first: five cards on a dark stitched cloth, a dagger beside the strip; the dagger pins the card, it burns from the cut outwards, embers, gone.
- **F1. The flames are cut off along straight lines.** f 48-51: at the right the fire ends in an upright edge at x about 968-975 (y 270-440 and 540-675), at the left at x about 650 in f 49-51, below in a level edge at y about 675 in f 49. The card stands aslant, so the cut runs beside the card, in the air. Costs: for four frames, at its brightest, one sees the box the fire is painted in.
- **F2. f 75 to f 76 is a hard cut** from the darkest picture to the bright camp, or to the map (mean change 38 and 48 in one frame, against under 5 before). Costs: a flash at the end of a quiet moment; the card's going is not allowed to end.
- T1 The empty cloth above the row (120-1480,185-320) could be shorter when there are only five cards.
- Good, to be kept: the screens themselves, which are at the anchor's level: one title, one plain instruction, cards bright and easy to read, stones holding the strip. In the film the fall of the dagger f 22-24, the torn lip at its point, the dagger drawn out before the fire, drawn flames with a scorched rim, the glow that dies f 52-70.
- Axes: Form 0, Material 0, Construction 0, Detail 0, Character +1, Finish -1 (film).
- **Shortest way to A-:** (1) give the fire room, at least 40 px beyond the card on all sides, or let it follow the card's own slanted edge; (2) fade or dissolve of 6 to 8 frames into the camp and the map.

## 6. Upgrade a card: B+
`Upgrade a card: B+ | seen: stills in 3 sizes, 2 renderers, close; swap; films fate/hone and fate/merchant_hone frame by frame | faults: F1 | touch-ups: T1, T2 | not seen: with sound`
Seen first: ten cards on a dark cloth and a hammer; the card as it is and as it will be, "Block 6 becomes 8"; the hammer falls, sparks, the better card.
- **F1. f 63 to f 64 is a hard cut** from the dark picture with the finished card to the bright next deck (hone, mean change 68 in one frame, the largest jump in either film) or the merchant's table (49). The darkness has just begun to lift at f 58. Costs: the finished card is snatched away, and the next deck flashes up in its place.
- T1 The hammer lying at the top (1328-1372,46-115) is two blocks on each other, seen end on; turned a little it would show its head as it does in the film. T2 `hone_floor` "Leave this deck as it is" stands at y 892, every other way out at y 942.
- Good, to be kept: `hone_sure` with its slip, the best screen of the six: it says what changes, what it costs and how to go back. The swing with its pause f 9-22, the light on the card at the blow, the sparks that fall and cool f 24-40, the better card coming forward. `swap` is clear.
- Axes: Form 0, Material 0, Construction 0, Detail 0, Character +1, Finish -1 (film).
- **Shortest way to A-:** (1) the same fade of 6 to 8 frames at the end as for Strike, best with the card going back into its place. Nothing else is needed.

---

## What I could not look at
- **Motion without a film:** the cache pried open, the shrine's font, candles and finds appearing, pointing at things.
- **The films** exist at 1600x1000 in OpenGL only, 24 frames a second, without sound. The hard cuts do not depend on that; how F4 and F6 of the door feel at 60 frames I cannot say.
- **States not pictured:** other worlds than Drowned Kingdom, Rime and Foundry; the open cache and the shrine's outcomes in Rime and Foundry; heroes who are hurt or stressed; no tools or too little gold (locked choices); decks of more than ten cards; a fourth hero; four long names side by side.
- **No blind test** (section 5), and I graded these pieces in round 1 too. A grader who has not seen them before would be the better check for a pass.
- The running game itself: only pictures and films of it.
