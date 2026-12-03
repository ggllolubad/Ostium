# Ostium music: the vibe of every place

Written 2026-12-03 when Cole asked for all the music at once, with a warning not to let the game settle into one
sound. Each area below gets its own mode, tempo, meter, instruments and signature colour, so two worlds never share
a palette. The specs in `scores/music_catalog.py` follow this document; change the words here first, then the spec.

Everything is played by the VS Chamber Orchestra samples (CC0): strings (sections and solo violin), woodwinds, brass,
harp, organ, piano, timpani and a percussion kit (bass drum, snare, gong, suspended cymbal bowed and struck, anvil,
brake drum, log drums, hand drums, ratchet, guiro, triangle, bell tree, tubular bells, glockenspiel, xylophone).
Bells are allowed everywhere except the abbey: its bell fell into the Drowned Kingdom.

## Already chosen (Cole, rounds 14 to 17)

| Piece | What it is |
|---|---|
| Abbey (hub) | D dorian, 60 bpm. Organ pedal, low string chorale, harp, a plainchant melody on solo violin. Eerie but alive: the last bastion. |
| Combat (generic) | E minor with a phrygian F, 84 bpm. Spiccato cello ostinato, low brass doubled an octave down, tremolo drone, tuba pedal. The darkest take won. |
| Map (generic) | A minor, 72 bpm. Pizzicato walk, low strings, harp, the melody on muted horn with a bassoon under it. |

Lessons from those: avoid hopeful major lifts in danger music, keep the top end dark, give melodies a chant-like,
stepwise shape, and let low winds and muted brass carry tunes instead of bright solo lines.

## The roles, for every world

Every world has eight pieces. They share the world's mode, instruments and motif, and differ in how they are arranged.

| Role | When it plays | Arrangement |
|---|---|---|
| Map | choosing the next room | the world at walking pace; melody enters midway; light or no percussion |
| Combat | ordinary fights | the world's ostinato drives; bass pulse; percussion; motif in the low brass or strings |
| Elite | elite fights | combat made heavier: lower and darker chords, extra low brass and drums, faster |
| Rulers | any ruler of that world (fallback) | broad and full: everything plays, gong and cymbal swells at section turns |
| Event | an event on the road | no drums; suspended harmony; one solo colour instrument; the motif as a question |
| Merchant | the merchant's stall | wry, plucked, lighter; woodwind lead; small percussion (claves, tambourine, log drum) |
| Shrine | a shrine | slow chorale (organ or strings), drone, the motif made into a prayer |
| Camp | field camp and waypoint | warm and slow: harp, low strings, a lifted (major) colour of the world's mode |

Each ruler has its own theme on top of these, built from its world but shaped by what the ruler is (below).

## How music and ambience share a place (Cole, 2026-12-03)

| Where | Mix |
|---|---|
| The road (map), events, the abbey and its rooms | Taking turns: the music plays 45 to 90 s, stops at the end of a phrase (fading over 5 s), leaves the ambience alone and 4 dB louder for 20 to 40 s, then returns where it left off. |
| Fights: ordinary, elite, rulers | Layered: both play all the time, the ambience 8 dB under the music. |
| Shrines and camps | Ambience forward: the music 6 dB down, the ambience 4 dB up. |
| Merchant, title | Layered. |

The rules live in `scripts/audio.gd` (MIX_BY_PREFIX; an event can override with a "mix" field). Phrase ends come from
each piece's sections ("phrases" in data/audio_events.json).

## The worlds

**The Drowned Kingdom** (act 1). A cathedral kingdom at the bottom of the sea; the bells still ring for the drowned.
Mournful, liturgical, submerged. B-flat aeolian, slow 6/4 sway like a tide, 52 to 76 bpm. Organ, low strings, harp,
tubular bells and glockenspiel heard as through water (the top end filtered, a slow chorus on the pads). Motif: a
falling bell figure. Rulers: the Drowned King (a drowned court's procession), the Bell Below (bells and a choir of
low brass), Mother of Brine (a lullaby that turns).

**The Boiling Baths** (act 1). A temple of baths for the nobility; the water never stopped heating. Decayed elegance,
a ballroom gone to steam. E harmonic minor, a warped waltz in 3/4, 84 to 120 bpm. Solo violin, clarinet, harp,
pizzicato, glockenspiel like glass, tremolo strings for steam. Motif: a sighing waltz turn. Rulers: the Simmering
Matron (heavy, simmering), the Best Families (a pompous minuet), the Great Copper (a boiler's pistons).

**The Rotmire** (act 1). A drowned fen of poison water where the bodies don't rot; the hags live on stilts. Folk horror.
G phrygian, a limping 5/4, 72 to 108 bpm. Contrabass tremolo drone, hand drums, bassoon and low clarinet, guiro and
ratchet croaks, spiccato like sticks. Motif: a crooked three-note charm. Rulers: the Mire Mother (a coven's chant),
the Stilt Hall (a wading, lurching march), the Old Heron (a patient, stalking pulse).

**The Storm Foundry** (act 2). A forge inside a thunderhead; the smiths never stop. Relentless and mechanical. C dorian
with a thunderous tritone, 7/8 (seven quick beats), 116 to 150 bpm. Anvils, brake drum, timpani, trombones and tuba,
spiccato cellos, snare rolls for thunder. Motif: a hammered four-note cell. Rulers: the Anvil Titan (slow and
colossal), the Crucible (molten, rising), the Storm-Catcher (lightning: fast and electric).

**The Sulphur Pits** (act 2). Brimstone mines where the air burns; the miners stopped breathing. Oppressive and
choking, a trudge. F-sharp phrygian dominant, heavy 4/4, 60 to 96 bpm. Bassoon, tuba, contrabass, trumpets in harmon
mute (sickly), bass drum and brake drum like picks. Motif: a sliding, sulphurous semitone. Rulers: the Burning Lung
(the mine breathing: swells in and out), the Owner (a hanged foreman, swinging), the Powder Mill (a millstone's
circle).

**The Stormwrack Coast** (act 2). Cliffs in an endless storm; wreckers light false lights. Rolling, sea-shanty darkness.
B dorian, 6/8 swell, 92 to 132 bpm. Surging low strings, horns, snare rolls, cymbal swells for wind, and a lone
piccolo or flute for the false light. Motif: a shanty's rising call. Rulers: the Thunder Whale (vast and singing), the
Last Prize (a wrecked carrack's broadside), the Wind-Seller (knots tied and loosed: a spinning figure).

**The Sundered Rime** (act 3). A glacier split by fire beneath; half frozen, half burning. Norse and elemental. C-sharp
aeolian over open-fifth drones, 4/4, 76 to 120 bpm. Ice above (glockenspiel, triangle, high violin tremolo) against
fire below (timpani, war drums, low brass). Motif: a horn call in fifths. Rulers: the Riven Jarl (a war-chief's
march), the Sleeper Under the Hold (a breathing drone that wakes), the Firstbreaker (giant blows).

**The Icebound Fleet** (act 3). A war fleet frozen mid-battle; the crews still at their posts. A naval march frozen in
time. F minor, a slowed march in 4/4, 64 to 104 bpm. Snare patterns, muted trumpets far off, cold sustained strings,
creaking (slow ratchet, guiro). Motif: a bugle call stuck on its third note. Rulers: the Leviathan in the Ice (an
eye opening: huge and slow), the Broadside (cannon volleys), the Shrouds (rigging full of men: a swinging chant).

**The Hollow Barrow** (act 3). Burial mounds of a plague kingdom, kept fresh by the cold. A medieval dirge. A dorian in
open fifths, a slow 3/4 sarabande, 56 to 100 bpm. Muffled funeral drum, low horns, solo viola lament, bowed cymbal.
Motif: a lament that keeps returning to the same note. Rulers: the Barrow King (a grave-throne's ceremony), the Rat
King (a scurrying swarm), the Dead-Cart (a circular cart-wheel ostinato, coming round again).

**The Stilled Spire** (act 4). An observatory where time was stopped; the clocks still tick inside the ice. Precise,
suspended, uncanny. E-flat lydian, ticking 4/4, 88 to 128 bpm. Claves, log drums, xylophone, glockenspiel and
pizzicato ticking; reversed swells (time running backward); chords that hang without resolving. Motif: a clock's
escapement figure. Rulers: the Last Hour (a countdown that speeds up), the Stilled College (a frozen academic
procession), the Great Refractor (a slow, focused beam: one note growing).

**The White Silence** (act 4). A tundra under a black star; nothing makes a sound. The quietest music in the game.
D phrygian, very slow (44 to 72 bpm), long silences. Bowed cymbal, high violin and flute, contrabass far below, a
frame drum like a heartbeat. Motif: two notes, far apart. Rulers: the Cold Star (it comes down: a descending
cluster), the Unspoken Bear (don't speak of her: a held breath), the Hearth Grandmother (a terrible, tender lullaby).

**The Venom Spires** (act 4). Hive towers on a lightning plain; the venom stops the heart. Insectile and skittering.
A-flat octatonic, fast 5/8 swarms, 104 to 150 bpm. Tremolo strings filtered thin (buzzing), spiccato swarms,
xylophone, ratchet, harmon-muted trumpet. Motif: a twitching chromatic cell. Rulers: the Hive Queen (a throbbing
court), the Procession (pilgrims carrying a saint: a sick hymn), the Cicada Under the Road (a rising drone and a
road heaving).

**The Torn Sky** (act 5). A heaven torn open by a war of gods; something looks in through the tears. Vast and
terrible, the grandest music in the game. C lydian over chromatic-mediant chords (C, A-flat, E), broad 4/4, 60 to 100
bpm. Full brass, loud organ, high violins, gongs, bell tree, strange sampled effects. Motif: a rising fanfare with a
raised fourth. Rulers: the Shattered God (fragments of a hymn), the Wheel of Thrones (a turning, cyclic engine), the
Fourfold Beast (four instrument groups answering from four sides).

**The Black Pyre** (act 5). A cathedral where the saints were burned and refused to finish; black fire that gives no
light. Sacred horror. C-sharp phrygian dominant, 4/4, 58 to 112 bpm. Loud organ, tubular bells (a cathedral, not
the abbey), a trombone and horn chorale like a choir, crackle. Motif: a chant that bends down a semitone. Rulers:
the Saint Unending (burning and praying: a hymn in flames), the Iron Bull (a charging brazen beast), the Confessor
(a whispered litany).

**The Blighted Garden** (act 5). A fey garden gone to rot; the spores grow minds, and the minds grow wrong. A music box
that has learned to think. A-flat whole-tone and lydian, a sick waltz in 3/4, 80 to 132 bpm. Glockenspiel and high
piano like a music box, harp, flute and bassoon, a slightly detuned double of the lead. Motif: a sweet tune that
slips a whole tone. Rulers: the Antlered Mother (a grown, ancient hymn), the Lady of the Bower (a courtly dance gone
wrong), the Green Lion (a hedge that roars: a lumbering beast).

## The abbey rooms

Chamber music in the abbey's D dorian family, each room with its own lead so the hub never sounds the same twice.
No bells.

| Room | Vibe | Lead and colour |
|---|---|---|
| Smithy | work and warmth, a steady 6/8 | low strings, horn, soft anvil taps |
| Infirmarium | tender care, vinegar and smoke | solo cello and harp, slow |
| Almonry | modest trade of gear and alms | clarinet over pizzicato, walking |
| Cellarium | stores, bread and candles; earthy | bassoon, plucked bass, a rustic 3/4 |
| Sacristy | relics; reverent and mysterious | quiet organ, viola, glockenspiel |
| Scriptorium | study by candlelight | flute over harp figures, soft pizzicato like a quill |
| Chapter | the company is chosen; solemn council | horn chorale over low strings |
| Guesthouse | a hearth for travellers | solo violin folk tune, harp, cello drone, 3/4 |

## The rest

| Piece | Vibe |
|---|---|
| Title | the game's main theme: the abbey chant made grand (full orchestra, organ), D dorian |
| Generic event / merchant / shrine / camp | fallbacks only, in neutral keys, so a missing world piece still sounds right |
| Generic elite and rulers | built on the generic combat material (E minor, phrygian), heavier and broader |
| Victory | a short cue that ends: bittersweet brass and strings resolving into D major |
| Defeat | a short cue that ends: low strings falling away under a fragment of the chant, left unresolved |

## Ambience (Cole, 2026-12-03: "ambience for everything in the same way we have music for everything")

Built by `ambient.py` from `scores/amb_catalog.py`: beds (long library recordings, cut, pitched, filtered, swaying),
scattered events (drips, creaks, far bells, thunder), held tones from the orchestra sampler (bowed cymbal, low
brass), shaped noise, and the room's acoustics. Rolled off above about 2.5 kHz and below 45 Hz by default: the
approved ambiences are dark and sparse.

| Kind | Id | What it is |
|---|---|---|
| World | `amb.<world>` | the road and events on it. Kept: abbey, coast, drowned, foundry, rime, silence (rounds 11 to 13). |
| Fight room | `amb.room.<room>` | the world's bed heard in that room (open, hall, interior, deep, tight, high) plus the room's sounds |
| Stop | `amb.merchant|shrine|camp.<world>` | the world pulled back; a stall (embers, cloth, coins, creaks), a shrine (candles, bowed cymbal, hush), a camp (the fire) |
| Abbey room | `amb.abbey.<room>` | the garth through the walls, the room's work in front (smithy: furnace, hammer, bellows; scriptorium: pages, candles, a clock) |

New world beds:

| World | Bed |
|---|---|
| Boiling Baths | simmering water, steam hiss, bubbling, a marble hall that rings |
| Rotmire | low insects, frogs, slow water, stilts creaking |
| Sulphur Pits | a deep rumble, the mine breathing, fire far below, picks far off |
| Icebound Fleet | wind over the ice, frozen timbers groaning, rigging rattling, ice snapping |
| Hollow Barrow | cold wind over the mounds, a low dirge tone, bowed cymbal, something knocking inside |
| Stilled Spire | clocks ticking inside ice, thin cold air, high string harmonics, reversed chimes |
| Venom Spires | a living buzz, chitter, sparks, distant thunder |
| Torn Sky | a vast wind, the flow through the tears, far thunder, chimes in the ruins, gong scrapes |
| Black Pyre | a low roar of black fire, evil air, far bells pitched down, distant banging |
| Blighted Garden | a humming grove, odd birds, a music box that slips and plays backward |

