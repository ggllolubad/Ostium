# Art work order: new card art, batch 2 (2026-12-09)

For the art chat. 25 new cards from the card audit ("Ostium: card and legendary audit by path"): 21 legendaries, a third for every path, and four bridge cards that join two paths. Each borrows a near card's picture until its own arrives (the `art` key in `data/cards.json`); when a picture is done, point that card's `art` key at its own id.

## How to draw them
- Hybrid style, as every card: `tools/art/cards/rd/HYBRID_STYLE.md` and the logic pass (`art/party/LOGIC_PASS.md`). One composer per card, `tools/art/cards/rd/cards/<id>__hy.js`, exported to `assets/art/cards/<id>.jpg`.
- Palette by the kit's rule (`hy.courseOf` / `hy.palOf`), never by hand. The course below is what the rule should give; if it gives something else, the rule wins and tell Claude.
- Legendaries get the gold frame the game already draws; the picture itself should feel like a capstone: a wider scene, a clear moment, the calling at full stretch.
- Each card must read differently from the cards under "Not like".

## Animation and effects
None of these needs a new animation or effect. Each card picks its motion from what it does (`scripts/card_motion.gd`), and every effect it has (courses laid, statuses, damage, healing, Block, Ward) already has its own effect in the fight. When a Rite fires, the game shows the card's name over its owner, as for every Rite. Two Rites now answer new moments (a course turned into another, HP paid to your own card); they use the same flash.

## Legendaries

### 1. The Leech-Book (`al_leech_book`)
- **Who:** Alchemist, Apothecary.
- **Card:** Every hero heals 3. Rite: at the end of each round, the most wounded hero heals 2 and every hero sheds 2 stress.
- **Course:** physical (a skill with healing).
- **Picture:** night at the company's camp. The Apothecary sits by a lamp with a fat herbal open across her knees, reading aloud; the company rest around her, bandaged. A jar of leeches sits open at her elbow.
- **Not like:** Physick Garden (pots of herbs sprouting along the back rank in a fight). No herbs growing, no fight: this is the camp at rest.
- **Logic:** the lamp is the only light; it falls on the page and her face first.

### 2. The Plague Pyre (`al_plague_pyre`)
- **Who:** Alchemist, Plaguewright.
- **Card:** Apply 3 Toxin. Rite: at the end of each round, each foe with 3 or more Toxin gains 1 Volatile Fire.
- **Course:** toxin.
- **Picture:** a line of sick foes, green fumes rising from them; where the fumes are thickest they catch alight in small blue tongues of flame. The Plaguewright, beak mask on, watches from the side.
- **Not like:** Marsh Lights (will-o'-the-wisps drifting over a fen) and Miasmatic Cloud (a green cloud rolling over the foes). The fire here starts on the foes themselves.
- **Logic:** the flame rises from the sick foes' bodies, not from a thrown pot; light falls from the flames onto the fumes.

### 3. The Chymical Wedding (`al_chymical_wedding`)
- **Who:** Alchemist, Transmuter.
- **Card:** Apply 2 Fire and 2 Water to every foe. Rite: the first two times each round the company sets off a Conjunction on a foe, apply 1 Fire and 1 Water to it again.
- **Course:** fire.
- **Picture:** the Transmuter holds two great flasks high, one red, one clear, and pours them together over the foes' line in two crossing arcs; where they meet over the foes, steam and flame burst up together.
- **Not like:** Athanor (the furnace at the foes' feet) and Superheat. Two pours meeting in the air, not a furnace.
- **Logic:** both streams fall under gravity from the flasks' mouths; the burst is where they cross.

### 4. The Anvil (`bw_the_anvil`)
- **Who:** Bulwark, Ironwarden.
- **Card:** Gain 6 Block. Rite: at the end of each round, deal half your Block to the front foe, up to 15.
- **Course:** physical.
- **Picture:** the Ironwarden has set his shield on the ground like an anvil and braces behind it; a foe's hammer rings off it, and the shock runs back up the hammer's haft into the foe, who is in `recoil`.
- **Not like:** Battering Ram (the Bulwark charging behind his shield). He does not move here.
- **Logic:** sparks at the point of contact; the recoil goes back along the haft.

### 5. Sanctuary (`bw_sanctuary`)
- **Who:** Bulwark, Last Bastion.
- **Card:** Taunt. Gain 5 Block. Rite: at the start of each round, Taunt, and every other hero gains 1 Ward, or 2 while you are at Death's Door.
- **Course:** physical.
- **Picture:** the Last Bastion stands in a church doorway, arms and shield spread across it, wounded; the company shelter in the candlelit nave behind him. A foe looms outside in the dark.
- **Not like:** Church Door (the door itself as a shield over the company). Here the man is the door.
- **Logic:** candlelight from behind him, so he stands in silhouette edged with light.

### 6. The Rime Briar (`bw_rime_briar`)
- **Who:** Bulwark, Thornguard.
- **Card:** Gain 4 Thorns. Rite: the first 3 times each round a foe carrying Frost strikes you, deal damage equal to your Thorns to it again.
- **Course:** frost.
- **Picture:** the Thornguard's mail is grown over with briars rimed white; a frost-covered foe that struck him reels back, torn twice over, ice and blood on the thorns.
- **Not like:** Crown of Thorns (a crown of welded barbs) and Rime Coat (frost forming on plain armour). Living briar, frozen.
- **Logic:** the frost sits on the thorns' tips; the torn hand is the one that touched them.

### 7. Saint Elmo's Fire (`du_st_elmos_fire`)
- **Who:** Duelist, Bladedancer.
- **Card:** Gain 1 Momentum. Rite: three times a round, a physical card you play on a foe applies 1 Lightning to it; at 3 or more Lightning, you also gain 1 Momentum.
- **Course:** physical (a self card; the picture carries the lightning).
- **Picture:** blue fire crawls along the Bladedancer's blade mid-turn and leaps in small arcs to each foe she has touched; the same light shows in her eyes.
- **Not like:** Lightning Step (the Duelist advancing in a flash). Here the light clings to the blade and she is mid-dance, not lunging.
- **Logic:** the blue light is the strongest source; it lights her face from below.

### 8. Blood for Blood (`du_blood_for_blood`)
- **Who:** Duelist, Bloodletter.
- **Card:** Gain Riposte 3. Rite: the first 3 times each round a foe strikes you, apply 2 Bleed to it.
- **Course:** physical.
- **Picture:** the Bloodletter turns a foe's blow on her blade's edge, and the foe's own swing draws the steel across its wrist; a thin line of blood follows the blade.
- **Not like:** Answering Steel (a plain parry and return). The cut here comes from the foe's own swing.
- **Logic:** the foe's arm is still moving forward; the blood trails behind the cut.

### 9. Found Wanting (`du_found_wanting`)
- **Who:** Duelist, Executioner.
- **Card:** Retain. Deal 5, plus 1 for every 4 HP the target is missing, up to 25.
- **Course:** physical.
- **Picture:** the hooded Executioner holds up a small brass scale toward a badly wounded foe, blade already drawn in the other hand; in one pan, a single drop of the foe's blood outweighs the other pan.
- **Not like:** Weigh the Wound (the Duelist sizing up a wound). The scale is the subject.
- **Logic:** the heavy pan is down; the scale hangs from his fingers.

### 10. Bottomless Inkwell (`el_bottomless_inkwell`)
- **Who:** Elementalist, Accumulator.
- **Card:** Gain 3 Focus. Rite: at the start of each round, apply 1 of your attuned course to every foe, plus 1 more for every 3 Focus you hold, up to 3.
- **Course:** attuned (the kit's rule picks the colour).
- **Picture:** the Accumulator's inkwell brims and runs over; the ink creeps across the floor in fine rivulets toward the foes' feet.
- **Not like:** Inkhorn (a horn of ink at the belt). The well overflows; the ink travels.
- **Logic:** ink flows downhill and along the floor's cracks.

### 11. Grand Conjunction (`el_grand_conjunction`)
- **Who:** Elementalist, Catalyst.
- **Card:** Rite: the first time each round the company sets off a Conjunction, every foe takes 4.
- **Course:** attuned.
- **Picture:** six inks wheel in the air above the foes like planets in an orrery; where two cross, the whole sky flashes white and every foe flinches.
- **Not like:** Backdraft (a burst of fire back down the foes' line). A sky of turning colours.
- **Logic:** the flash is the brightest point; the foes are lit from above.

### 12. The Painted Sky (`el_painted_sky`)
- **Who:** Elementalist, Prismatic.
- **Card:** Every hero gains 1 Ward. Rite: at the start of each round, every foe gains 1 of a course it lacks.
- **Course:** attuned.
- **Picture:** the Prismatic raises both hands and the sky over the field breaks into bands of colour that rain down on the foes, each foe stained a different hue.
- **Not like:** Every Colour (one strike that paints one foe). The whole sky does it here.
- **Logic:** the bands fall straight down like rain; each foe is lit by its own colour.

### 13. The Charnel House (`charnel_house`)
- **Who:** Hexweaver, Doomsayer.
- **Card:** Apply 3 Toxin. Rite: at the start of each round, every foe with Toxin gains 1 more Toxin and 1 Doom.
- **Course:** toxin.
- **Picture:** behind the foes stands a bone-house with its door open; the sick foes lean toward it, one step at a time, as if pulled. The Doomsayer stands aside, holding the door's key.
- **Not like:** Rotting Word (a curse spoken at one foe). A building and its pull.
- **Logic:** cold light from inside the door; the foes' shadows fall toward the viewer.

### 14. The Hag's Bargain (`hags_bargain`)
- **Who:** Hexweaver, Pactbound.
- **Card:** Lose 3 HP. Apply 2 Hex to every foe. Rite: the first two times each round you lose HP to your own card, apply 2 Hex to every foe.
- **Course:** void.
- **Picture:** the Pactbound presses her cut palm to a hag-stone (a stone with a hole through it); every foe in the line flinches as if the blood were theirs.
- **Not like:** Red Hand (a bloody handprint) and Hag Stone. The stone is held up and bled on.
- **Logic:** the blood runs from her palm down the stone; the foes' flinch is all the same moment.

### 15. The Briar Mirror (`briar_mirror`)
- **Who:** Hexweaver, Mirrorhex.
- **Card:** Taunt. Gain 3 Thorns. Rite: the first 3 times each round a foe strikes you, it gains 2 Hex.
- **Course:** void.
- **Picture:** the Mirrorhex stands forward, holding up a hand mirror framed in briars; a foe's blow lands on the glass and the briars close round its arm, leaving dark Hex marks.
- **Not like:** Mirror Shard (a shard of glass) and Looking Glass. She takes the blow herself; the frame's briars are the point.
- **Logic:** the arm is caught where it met the glass.

### 16. The Hollow Hour (`or_hollow_hour`)
- **Who:** Oracle, Chronomancer.
- **Card:** Apply 2 Void to every foe. Rite: at the end of each round, each foe that was Delayed this round gains 2 Void.
- **Course:** void.
- **Picture:** a great hourglass hangs empty over the foes; where its sand should run, darkness pours down onto the foes held still beneath it.
- **Not like:** Hold the Hour (a hand stopping a clock) and Turned Glass. An empty glass, darkness in place of sand.
- **Logic:** the darkness falls in a thin stream like sand; the frozen foes show no motion.

### 17. The Watch-Fire (`or_watch_fire`)
- **Who:** Oracle, Augur.
- **Card:** Every hero sheds 5 stress. Rite: at the start of each round, every hero sheds 2 stress, and each hero left with no stress gains 1 Ward.
- **Course:** void.
- **Picture:** the Augur sits by a small fire at the camp's edge, staring into the dark; the company sleep easy around it, faces calm.
- **Not like:** Vigil Candles (candles in a chapel). An open fire under the sky.
- **Logic:** firelight on the near side of every figure; the dark beyond is deep.

### 18. The Measured Thread (`or_measured_thread`)
- **Who:** Oracle, Fatebinder.
- **Card:** Prime 3. Rite: at the start of each round, Prime 2, and every other hero gains 1 Focus.
- **Course:** void.
- **Picture:** the Fatebinder draws a red thread from a spindle and measures it against each companion in turn, an arm's length at a time.
- **Not like:** Red Letter (a written page) and Spindle. The thread is held against people.
- **Logic:** the thread sags slightly between hands.

### 19. The Common Table (`ve_common_table`)
- **Who:** Vessel, Hearth.
- **Card:** Take every course stack from every other hero. Rite: at the end of each round, every other hero heals 1 per 2 stacks you hold, up to 3.
- **Course:** physical.
- **Picture:** a long table in the Guesthouse; the company eat bread, and the inks on their skin drain off them and into the Hearth Vessel at the table's head.
- **Not like:** Hearth Kept (the Vessel at the hearth at dawn). A shared meal at a table.
- **Logic:** the inks flow toward the Vessel along the table.

### 20. The Last Word (`ve_last_word`)
- **Who:** Vessel, Mouth.
- **Card:** Give up to 3 stacks of your largest held course to the target, Volatile. Rite: at the end of each round, every foe takes 1 for each course on it.
- **Course:** physical.
- **Picture:** the Mouth Vessel speaks one word at a foe and a stream of her largest ink pours out with it; behind that foe, every other foe's painted markings smoulder and smoke.
- **Not like:** Almsgiving (inks given gently from open hands) and The Whole Conjunction (everything given at once). One word, one ink, and the smouldering marks.
- **Logic:** the stream comes from her mouth; the smoke rises from the colours already on the foes.

### 21. The Unbroken Circle (`ve_unbroken_circle`)
- **Who:** Vessel, Whole.
- **Card:** Gain 4 Block. Rite: at the start of each round, if you are Whole, every hero gains 2 Block and 1 Ward, and you Prime 2.
- **Course:** physical.
- **Picture:** the Whole Vessel, every ink on her skin at once, stands in a ring of six coloured lights that turn slowly about her; the company stand inside the ring with her, shielded.
- **Not like:** Six Seals (six seals on a page). A ring of light around people.
- **Logic:** each light colours the figures nearest it.

## Bridge cards

### 22. Hoarfrost Barbs (`bw_hoarfrost_barbs`)
- **Who:** Bulwark, uncommon (Ironwarden and Thornguard).
- **Card:** Gain 2 Thorns, plus 1 for each foe carrying Frost, up to 5. Apply 1 Frost to each foe that means to strike you.
- **Course:** frost.
- **Picture:** ice has formed along every spike of the Bulwark's armour, long and sharp as nails; a foe's sword arm catches on them.
- **Not like:** The Rime Briar (living briars) and Rime Coat. Ice spikes on metal.
- **Logic:** the icicles hang down from the spikes.

### 23. Icebound Retort (`bw_icebound_retort`)
- **Who:** Bulwark, rare (Thornguard and Ironwarden).
- **Card:** Deal damage equal to your Thorns, up to 12, plus 1 for each Frost on the target, up to 8 more. Apply 2 Frost.
- **Course:** frost.
- **Picture:** the Bulwark slams his spiked, frosted shield into a foe already white with rime; shards of ice and blood fly together.
- **Not like:** Penance (a spiked blow) and Shatterguard. The foe is frosted before the blow.
- **Logic:** shards fly away from the point of impact.

### 24. Mourning Pin (`mourning_pin`)
- **Who:** Hexweaver, common (Doomsayer and Pactbound).
- **Card:** Lose 2 HP. Apply 2 Doom, plus 1 per ailment you carry, up to 5.
- **Course:** void.
- **Picture:** the Hexweaver draws a long black mourning pin from her hood, pricks her thumb on it and drives it into a foe's cloak.
- **Not like:** Bad Tidings and Black Crape (mourning cloth). A pin, and her own blood on it.
- **Logic:** a drop of blood on the pin's point.

### 25. Knell Glass (`knell_glass`)
- **Who:** Hexweaver, uncommon (Mirrorhex and Doomsayer).
- **Card:** If the target means to attack, its attack strikes a foe beside it instead, and each foe beside it gains 2 Doom.
- **Course:** void.
- **Picture:** a foe swings at the company, but the Hexweaver's dark hand mirror turns the blow into the foe beside it; in the glass, a funeral bell swings over both foes' heads.
- **Not like:** Looking Glass (a foe's blow turned aside, no bell) and Handbell. The bell is only in the reflection.
- **Logic:** the turned blow lands on the neighbour; the bell appears in the glass, not in the room.
