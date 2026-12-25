# Ostium: the rest of the sound effects, described before they are built

Written 2026-12-03 for Cole's request: "finish off sounds, do verbal descriptions for each and then build the sound from
that". Every sound below is built from these lines. The rules learned in review apply throughout (README "Style rules"):
UI and cards are paper, wax, wood, quills and latches, never game-y electronic blips; nothing bright or harsh on top;
no boomy sub under small events; dry and close, the room comes from the World bus.

Lengths are what the player hears before the tail. "Tell" means a short sound that names an event without drawing
attention away from combat. Loudness follows the bus (SFX -16 LUFS, UI -20); tells sit lower (about -21).

## 1. Wind-ups (an action starts; the hit follows)

Quiet, short (0.20 to 0.35 s), all motion and no impact: they lead into the hit sounds, which already carry the strike.

| Event | Description |
|---|---|
| `act` | Any action starting: a short cloth-and-air movement, a body shifting its weight. |
| `act.swing` | A heavy weapon drawn back and brought round: a low, rising whoosh with a leather creak at the start. |
| `act.cleave` | A great axe hauled back overhead: a slow, low whoosh with a deep air rumble under it, cut off just before the blow. |
| `act.stab` | A short, tight jab of air, a blade pulled back and driven forward; quick and narrow. |
| `act.thrust` | A spear pulled back and pushed: a longer, straight-line whoosh, thin and pointed. |
| `act.lash` | A whip or tentacle drawn back: a light, rising whistle of air, no crack (the hit has the crack). |
| `act.slam` | Something huge lifted to crash down: a slow, low rush of air with weight, like a boulder raised. |
| `act.throw` | An arm winding and releasing: a quick double whoosh, the object leaving the hand. |
| `act.bite` | Jaws opening wide: a wet, low intake of breath and the creak of a jaw, no snarl. |
| `act.claw` | Claws raised and raking: a fast, gritty swipe of air with a dry scrape at the end. |
| `act.grab` | Reaching to seize: a quick cloth-and-skin lunge, fingers closing. |
| `act.pinch` | A pincer opening: a hard chitin click-click, then a short snap of air. |
| `act.reel` | Pulling something in on a line: a rope running fast, a short ratchet. |
| `act.raise` | Raising a hand, staff or relic to work something: a soft rising air and fabric, a faint hum. |
| `act.cast` | Gathering a spell: a thin glass-rim tone drawn in reverse with a faint high flute under it, swelling for a third of a second and cut off as the spell leaves the hand. |
| `act.ring` | Lifting a bell or striking up a call: a small metal rattle as it is raised, the clapper swinging. |
| `act.wail` | Drawing up to keen: a reversed shriek that swells out of nothing into the cry. Voice, not breath. |
| `act.block` | Raising a metal shield: the iron rim scrapes against mail and settles with a dull knock of metal. |

## 2. Combat states and events

| Event | Description |
|---|---|
| `hit` | Any hit with no sound of its own: the plain blunt thud already chosen. |
| `hit.zero` | An attack that does nothing: a dull, padded thump, like a fist into a sack, short and low in level. |
| `block.gain` | Block gained: a metal shield struck once, a firm iron clang damped quickly by a hand on the boss. |
| `armor.gain` | Armor plating gained: two or three heavy metal plates settling and buckling into place, a solid clank. |
| `dodge` | A dodge: a fast whoosh going past, a quick footstep scuff, the miss. |
| `riposte` | A counter-strike: a steel parry ring followed straight away by a short slicing return. |
| `thorns` | Thorns biting the attacker: a dry, crunchy prick, like hands closing on bramble, with a small wince of wood. |
| `stun` | A unit stunned: a hollow knock to the head and a short, ringing, dizzy wobble that fades. |
| `frozen` | A unit frozen solid: ice snaps hard across the body in one stroke, then a few small crystals tinkle and settle. |
| `shatter` | A frozen target shattering: a sharp crack and a spray of ice fragments, glassy and bright but short. |
| `move` | Ranks shifting: two or three footsteps on stone and gear shuffling, no more than half a second. |
| `summon` | A creature called into the fight: a low, rising rush that breaks into a soft thud of arrival and a little debris. |
| `death.foe` | A foe falls: a body dropping, a heavy slump onto stone with gear rattling, no scream (the voice handles that). |
| `death.hero` | A hero dies: the body falls, a sword drops on stone, and one low toll of a far bell. |
| `deaths_door` | A hero at Death's Door: two slow, heavy heartbeats and a thin glass ampoule cracking. |
| `phase` | A ruler changes phase: a deep, rising groan of the world, a single huge drum and a braam swelling up. |
| `round.start` | A new round: a short low drum stroke with a faint metal shimmer; steady, not alarming. |
| `intent.attack` | A foe shows it will attack: a blade drawn a few inches from a scabbard, quiet. |
| `intent.buff` | A foe readies itself: a low, warm swell, a breath drawn in. |
| `intent.debuff` | A foe prepares a curse: a hushed, sour whisper of air with a reversed shimmer. |
| `vigour.spend` | Vigour spent: a small, soft exhale of embers, a puff of breath through a fire. |
| `course.pick` | Picking a course for attunement: a quill tapping a vial, a short glassy note. |

## 3. Statuses (when one is applied)

Tells, 0.3 to 0.5 s. Buffs lean warm and rising, debuffs dry and falling, so the two read apart even unheard.

| Event | Description |
|---|---|
| `status` | Any status change: a quiet parchment rustle with a tiny wax tap. |
| `status.buff` | A blessing taken on: a soft, rising harp figure of two notes. |
| `status.debuff` | An affliction laid on: a low, falling pair of plucked strings, a little sour. |
| `status.might` | Might: strength surging up, a horn swell rising a fifth, capped by a leather-and-buckle snap. |
| `status.empower` | Empower: a quick, bright rising sweep of air ending in a bell tap. |
| `status.focus` | Focus: one clear, quiet glass tone, like a fingertip on a rim. |
| `status.fortify` | Fortify: stone set on stone, a heavy block settling with a short grind. |
| `status.momentum` | Momentum: a fast run of three footsteps and a short rush of air. |
| `status.riposte` | Riposte: a blade turned in the hand, a quick steel slide and a small ring. |
| `status.taunt` | Taunt: a sword struck against a shield, one loud clang, a challenge. |
| `status.thorns` | Thorns: a bramble twisting tight, dry wooden creaks and small snaps. |
| `status.thrift` | Thrift: two coins set quietly down on wood. |
| `status.regen` | Regeneration: a gentle rising harp figure and a few soft water droplets. No breath. |
| `status.dodge` | Dodge: a light, quick step and a flick of cloth. |
| `status.anchor` | Anchor: a great weight set down hard, a deep dull iron thud that settles with a short rattle of grit. |
| `status.charge` | Charge: a low hum rising in pitch over half a second, building. |
| `status.bleed` | Bleed: a short wet drip and a soft cut, not gory. |
| `status.blight` | Blight: a dry, withering crackle, like dead leaves crushed in a fist. |
| `status.doom` | Doom: one low, distant bell toll, muffled. |
| `status.hex` | Hex: a hissed whisper and a small, dark, reversed swell. |
| `status.lockdown` | Lockdown: a heavy latch dropping shut, a key turning. |
| `status.mark` | Mark: a quick chalk or charcoal scratch, a sign drawn on the target. |
| `status.neuro` | Neuro: nerves misfiring, a dry static crackle stuttering on and off like a radio between stations. |
| `status.stun` | Stun applied: a short ringing knock, a thin dizzy tone. |
| `status.vulnerable` | Vulnerable: armor straps snapping loose, a buckle falling open. |

## 4. The mind: stress, virtues, afflictions, levels

| Event | Description |
|---|---|
| `stress.gain` | Stress rising: a sharp, short dread sting, low strings scraping up a semitone and a held breath. |
| `stress.relief` | Stress shed: a long, slow exhale and a soft warm chord resolving. |
| `affliction` | A hero breaks: a harsh, dissonant string cluster swelling and a single heavy heartbeat, unsettling, 2 s. |
| `virtue` | A hero rises to a virtue: a bright brass and choir-like chord swelling up, triumphant but short, 2 s. |
| `levelup` | A hero levels up: a rising harp run into a warm horn note, 1.5 s. |

## 5. Cards and the Ordo

Soft paper and felt, nothing sharp or rip-like (round 1 notes). The queue, draw and commit sounds already chosen set the
palette.

| Event | Description |
|---|---|
| `card.hover` | Hovering a card: the faintest paper brush, barely there. |
| `card.pick` | Picking up a card: a soft card lifted off felt, a small paper flex. |
| `card.play` | A card resolves: the card laid down firmly on wood with a soft paper slap. |
| `card.play.bulwark` | A Bulwark card: laid down with a heavy iron knock under the paper, a gauntlet set on a shield. |
| `card.play.duelist` | A Duelist card: laid down with a quick steel whisper, a blade half drawn. |
| `card.play.elementalist` | An Elementalist card: laid down as a match flares, a scratch and a small whump of flame. |
| `card.play.alchemist` | An Alchemist card: laid down with a small glass vial clink and a liquid slosh. |
| `card.play.hexweaver` | A Hexweaver card: laid down with a dry whisper and a bead rattle. |
| `card.play.oracle` | An Oracle card: laid down with a single soft bell tone. |
| `card.play.vessel` | A Vessel card: laid down with a low knock on an empty vessel, a short hollow tone. |
| `card.invalid` | A card that can't be played: the card tapped back down twice on wood, dull and short. |
| `card.unqueue` | A card taken out of the Ordo: the queue sound in reverse, a soft slide off. |
| `card.reorder` | An Ordo slot moved: a card slid a short way across felt. |

## 6. Interface

Paper, wax, wood and quills; quiet; never electronic.

| Event | Description |
|---|---|
| `ui.hover` | Hovering a button: a very soft parchment tick. |
| `ui.press` | Pressing a button: a quill tapped on wood, a small dry click. |
| `ui.back` | Back: a soft page turned back. |
| `ui.close` | A panel closing: a parchment folded shut with a soft thump. |
| `ui.open` | A panel opening: parchment unrolled, a short dry unfurl. |
| `ui.tab` | Switching tabs: a single quick page turn. |
| `ui.toggle` | A toggle changed: a small wooden latch flipped. |
| `ui.tooltip` | A tooltip appearing: the faintest paper slide. |
| `ui.error` | A refused action: a dull wooden knock, twice, low. |

## 7. The road, the abbey and the stops

| Event | Description |
|---|---|
| `map.node.hover` | Hovering a map node: a quill hovering, a tiny paper scratch. |
| `map.node.select` | Choosing a node: an ink mark made with a quill, a short confident scratch. |
| `map.travel` | The company travels: four or five footsteps on a dirt road with gear jingling, under 1.5 s. |
| `event.open` | An event page opens: a heavy book opened and a page settling. |
| `door.open` | A world door opens: a huge stone door grinding open, then a low breath of wind out of the world beyond, 3 s. |
| `door.unlock` | A new door unlocks: a heavy old lock turning, a bolt drawn back with a deep clunk and a chain falling away. |
| `hub.building.hover` | Hovering a building in the garth: a soft rustle, very quiet. |
| `hub.building.enter` | Entering a building: a wooden door unlatched and opened on its hinge, one footstep. |
| `hub.building.enter.<room>` | Each room opens its own door: smithy a heavy iron-banded door; infirmarium a soft door and a jar clink; almonry a door with coins shifting; cellarium a low cellar door with a creak down; sacristy a door and a censer chain; scriptorium a door and pages stirring; chapter a large oak door; guesthouse a light door and a fire crackle. |
| `hub.building.exit` | Leaving a building: the door closing behind with a soft latch. |
| `hub.hero.hover` | Hovering a hero: a quiet cloth rustle. |
| `hub.hero.select` | Selecting a hero: a footstep and a buckle settling, as they step forward. |
| `hub.church` | Entering the church: a great iron-bound door groans open and shuts with a deep clank, then the hush of a stone nave and a low organ note fading in. |
| `forge.upgrade` | The smithy upgrades a card: three ringing hammer blows on an anvil and a quench hiss. |
| `infirmary.treat` | The Infirmarium treats a hero: linen bandage wrapped and torn, a salve jar opened. |
| `recruit` | A recruit joins: a quill signing a name, and a stamp pressed onto the page. |
| `camp.rest` | Resting at camp: a fire crackling up as a log is added. No exhale. |
| `shop.buy` | Buying: coins counted out onto wood, three or four. |
| `shop.sell` | Selling: a full coin purse set down on the counter, a soft leather thud with a muffled jingle inside. |
| `shop.cant_afford` | Not enough Ostia: a near-empty purse shaken, one coin rattling. |
| `relic.gain` | A relic or gear gained: a heavy object set down on cloth, a small metal shimmer. |
| `reward.card` | Taking a card reward: a card slid into the deck. |
| `reward.ostia` | Ostia gained: three heavy coins dropped one after another onto a wooden table, each ringing a moment. |

## 8. Stingers

| Event | Description |
|---|---|
| `victory` | A fight won: a short orchestral flourish, low brass and timpani rising to a major chord, 2.5 s. |
| `defeat` | The company wiped: a falling low string line and a single tolling bell, dark and final, 4 s. |

## 9. Creature voices

Every foe speaks with its family's voice. `attack`: a short effortful shout or cry as it strikes (0.4 to 0.8 s).
`hurt`: a short pained grunt when hit (0.2 to 0.5 s; it plays often, so it is quieter and plain). `death`: a longer
falling cry (1 to 1.5 s). `idle`: a low, quiet sound of the creature waiting (breath, a murmur, a click). Heroes have
no idle.

| Family | Character |
|---|---|
| `aquatic` | Wet, gurgling, deep; a sea beast heard through water. Groans and bubbling throats. |
| `beast` | Big predator: growls, roars and huffs, heavy and low. |
| `bird` | Shrill screeches and raptor cries, sharp and high, a flutter of wings on death. |
| `canine` | Dogs and wolves: snarls, barks, yelps when hurt, a whimper on death. |
| `celestial` | Not of flesh: airy, tonal, choir-like breaths and shimmering cries. |
| `construct` | Machines and golems: servo whines, metal groans, joints grinding, a collapse of plates on death. |
| `elemental` | Living fire, stone and storm: roaring rushes of fire and grinding rock rather than a throat. |
| `fungal` | Spore things: wet squelches, puffing spore bursts, slow tearing of soft growth. |
| `giant` | Huge humanoids: very deep, slow bellows and grunts, pitched far down. |
| `hero` | The company: human effort, grunts and short shouts, men and women both; death is a gasp, not a scream. |
| `human_female` | Women foes: battle yells, pained grunts, a dying cry. |
| `human_male` | Men foes: battle yells, pained grunts, a dying cry. |
| `insect` | Chitin and wings: clicking mandibles, buzzing, hissing trills. |
| `undead` | Dead things: rasping, broken, stuttering moans and hisses; dry. |
| `vermin` | Rats and small pests: squeals, chitters and hisses, high and quick. |

## 10. Round 39 rebuilds (sounds Cole sent back, rebuilt from the ground up)

| Event | Sound |
|---|---|
| `hub.building.enter.guesthouse` | Entering the guesthouse: a wooden latch lifts and a light door swings in on warm low talk and laughter, a clink of cups at the end. |
| `voice.canine.death` | Canine death: a sharp yelp that breaks and sinks into a fading whine. |
| `voice.elemental.death` | Elemental death: a deep tonal groan collapsing into falling stone and a last hiss of steam. |
| `voice.hero_male.attack` | A man's effort on a blow: a single hard, angry shouted grunt. Used by the men on physical blows and throws; a man casting a spell (the Elementalist) makes no sound. |
| `voice.hero_female.attack` | A heroine casting (the Oracle and Hexweaver are casters, not fighters): two syllables of a woman's voice murmured backwards, low and quick; an incantation, not an effort. Plays on every attack they make. |
| `voice.human_female.attack` | A woman foe lashing out: the hard front of an angry yell, a grown woman's shout, no held scream. |
| `voice.vermin.idle` | Vermin waiting: a tiny squeak and quick dry sniffs, twitchy and small. |
| `voice.hero_male.cast` | A man casting (the Elementalist): two syllables of a man's voice murmured backwards, low and quick; an incantation, not an effort. |

## 11. The Billman and the Pursuivant (2026-12-25)

Their signature card sounds, their weapons in place of a sword's and a rapier's, and the events only they had silent. Cut from the bundles in
`C:\Ostium Audio Files` by `callings2.py`. Voices stay the men's shared set.

| Event | Sound |
|---|---|
| `card.play.billman` | A Billman card: laid down with the butt of a long bill knocked on boards, and a breath of its steel. |
| `act.bill` | The bill brought round: a long, heavy pass of a pole through air, with leather or a little steel in it. |
| `act.hook` | The hook of the bill catching and hauling: a bite of metal, then a drag. |
| `hit.bill` | A heavy polearm blade landing: a chop with weight behind it and a short ring. |
| `armor.break` | Armor torn loose: a strap gives, metal scrapes or drops. |
| `card.play.pursuivant` | A Pursuivant card: laid down as a windlass clicks over and the lock of a crossbow catches. |
| `status.spanned` | A crossbow spanned: the windlass or lever, a creak of the prod, and the string dropping into the nut. |
| `act.bolt` | A heavy crossbow let off: the nut turns, the string slams home, the bolt is gone. |
| `hit.bolt` | A crossbow bolt striking home: a hard, deep thock, and the shaft shivering. |
| `confess` | A confession taken down: a murmur, a pen, a page, the seal. |
