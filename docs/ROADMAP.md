# Ostium roadmap and to-do (from 2026-11-26)

The running to-do list. Phase order agreed 2026-11-26: card art, a quick display options pass, a card-locking balance pass, animations, sound, the full options menu, tutorial, final balance, Steam release. Each item is marked Cole or Claude, and [x] means done.
Decisions still open are under "Open questions".

## 0. Playtest pipeline (in place)
- [x] GitHub builds the Windows exe on every push to `living-ink` and publishes the release "Ostium playtest (latest)" (Claude)
- [x] README download link; Debug mode unlocks every calling and world (Claude)
- [x] Saves persist across closing and new builds, with versioned migration (Claude)
- [ ] Add playtesters as repo collaborators; set the default branch to `living-ink` (Cole)
- [ ] Confirm the Mobile renderer (anti-aliasing) launches and looks right on Cole's laptop (Cole)
- [ ] Optional: smaller download (full quality on card art and UI only); own save folder `%APPDATA%\Grey Lantern Productions\Ostium` (Claude)

## 1. Card art (finish)
- [x] Hero cards: 152, matching test 78%, every calling passes
- [x] Elements: fire, frost, lightning, water, toxin, void drawn as shapes; attuned cards follow the hero's element
- [x] Vessel and Alchemist object cards pass matching (69% and 67%)
- [ ] Object cards, round 13: render the re-picked objects for Hexweaver, Bulwark, shared, Oracle, Duelist and Elementalist (text pretest passed 96%); picture-matching test; install (Claude)
- [ ] Missing variants: el_ring_turn frost and lightning (Claude)
- [ ] Hero card polish fixes rendered in the final install (Brunt, Transmute, Interpose and others) (Claude)
- [ ] Card text tightening: 41 cards. Needs Cole's answers on dropping "Exhaust." from Rite cards and on the three new phrasings (Cole, then Claude)
- [ ] Remaining flat UI pieces textured: hand plates, Ordo summary, intent tags, camp screen (Claude)
- [x] Card presentation pass (2026-11-28): lit procedural frame per rarity metal (iron, bronze, silver, ember-inlaid legendary, corroded curse, gilt Vessel), printed-paper overlay, element wash, contact shadow, ink-bleed outline on playable cards, hover sheen and element motes, spring lift and idle sway, dimmed unplayable cards, wax seal and rubrication on upgraded cards, card back with deal-in flip, play splatter, Exhaust burn (Claude)
- [x] Interface flair pass (2026-11-28), across hub, run screens, shops and fight (`scripts/ui_flair.gd`): stamp-press and ink-soak on every button; grain and foxing on every parchment panel; titles written in; tooltips and keyword tips written out; wax-seal main buttons that crack when pressed; HP and stress as liquid InkBars with a draining lag; lit cameo frames and HP wear (cracks, blood, black at Death's Door) on portraits; stamped combat numbers and parchment ribbons for statuses; Ordo ribbon on queue and burn mark on resolve; ink screen wipes; map road inked in by quill; illuminated initials on event and story text; dust motes in the Abbey and fights; candle flicker in the lighting shader; near-death vignette (Claude)
- [ ] Deckled edges and nailed corners on parchment panels (needs per-panel size; not in the global paper pass) (Claude)
- [ ] Fight lighting (tabled 2026-11-29): rooms lit by their painted light sources, figures shaded and shadowed by them. Code is in (scripts/room_light.gd, shaders/room_lit, room_glow, unit_lit, unit_shadow, tools/art/room_lights.py) but off: a room is lit only when data/rooms/<room>_lights.json exists, and the three prototype files are parked in docs/design/lighting_prototype/. Open issues: rigs carry painted upper-left shading that clashes with other light directions (repaint flat or generate normal maps); candle and moon rooms read dimmer rather than dramatic (Claude)
- [ ] Card tilt with art parallax on hover: render the hovered card into a SubViewport on a perspective quad (Claude)
- [ ] Raised or lowered numbers coloured in card text: needs combat to hand each card its current values (Claude)

## 2. Display options (quick pass)
- [ ] Fullscreen or windowed, resolution, UI scale, on the doors screen or the pause menu (Claude)

## 3. Card-locking balance pass
- [ ] Simulator pass against the 50% clear target; fix company F, the outlier at 17% (Claude)
- [ ] Re-measure after the 2026-11-27 targeting change: front, rank 2, rank 3 and back intents now hit whoever holds that rank when they land, so Swap can move heroes into or out of a blow (Claude)
- [ ] Fold in Cole's and friends' playtest notes; cut or rework cards now, so no animation work is wasted (Cole, then Claude)
- [ ] No dominant deck, no dead cards (redesign plan exit criteria); card list locked at the end

## 4. Animations
- [x] Keyframed motion engine for the Living Ink rigs: clips in data, leg IK, cloth trailing, levelled and floor-standing props, per-clip draw order, impact and release timing (docs/ANIMATION.md) (Claude, 2026-12-04)
- [x] Per-calling motion sets: each calling has its own idle, Death's Door idle, hit, heavy hit, death, step and 6 to 9 action clips; paths share their calling's set (Claude, 2026-12-04)
- [x] Every card routed to a clip of its calling by what it does and whom it targets; effects timed to the clip (melee on impact, flasks, bolts, sand and light thrown on release, flurries on each hit) (Claude, 2026-12-04)
- [x] Foe archetype sets by body plan (humanoid, beast, flier, coil, mass) on every foe rig; intents routed the same way (Claude, 2026-12-04)
- [x] The Elementalist's sign turns over when his course changes (Claude, 2026-12-04)
- [x] Physics and logic pass (2026-12-04): gravity pendulums on cloth, hair, sleeves and hanging props; planted feet that step; two-handed holds by arm IK; elbow limits; floor contact for robes, doors, props and limbs; two review rounds (logic and art direction) on every hero clip; tools/anim/lint.py and tests/motion_audit.gd (Claude)
- [ ] Cole's review of the hero motions in a build; next pass on his notes (Cole, then Claude)
- [ ] Rulers' signature moves: a set of their own for each world's rulers and elites, first the Drowned King (seated), the Crucible and the Green Lion; multi-figure rulers (The Shrouds, Stilled College, The Broadside, The Procession, The Last Prize, Best Families, Rat King) need a channel per figure (Claude)
- [ ] Foe sets, second pass: beasts walk (four-leg planting), crab claws as the striking chain, distinct strike / heavy / sweep poses for humanoids, mass creatures that scatter and regroup; remaining floor contacts on the largest rulers (Thunder Whale, Leviathan in the Ice, Rift Leviathan) belong to their own sets (Claude)
- [ ] Per-card exceptions where the slot rule picks badly (data/motions/cards.json) (Claude)
- [ ] Two-handed holds by arm IK (Executioner, Doomsayer and Chronomancer staffs) (Claude)
- [ ] Conjunction effects: a signature effect per course pair (Claude)

## 5. Sound
- [ ] Sound effects for cards, hits, elements, UI, map and hub (sourcing plan to be agreed with Cole: library, commissioned or generated)
- [ ] Music: hub, map, combat, rulers (same decision)

## 6. Full options menu
- [ ] Audio: master, music and effects volume (Claude)
- [ ] Gameplay: text speed, combat speed, Debug mode moved here (Claude)

## 7. Tutorial
- [ ] First descent guidance: Ordo, vigour, Conjunctions, Swap, kit skills (Claude, with Cole's review of wording)
- [ ] Hover help everywhere (keywords already in place)

## 8. Final balance
- [ ] A lighter tuning pass after animations, sound and tutorial, from fresh playtests (Cole, then Claude)

## Later: art refresh (no phase yet)
- [ ] An environment painting for every event in every world, so each event screen shows its own place instead of the world's shared room (Cole's call, 2026-11-28)
- [ ] A larger Abbey refresh: the hero figures are now the current Living Ink rigs, the rest of the Abbey art is still the older set (Cole's call, 2026-11-28)

## 9. Release decision (later, once the game is finished)
- [ ] Decide whether to sell it at all: market check (comparable games, wishlists or interest from a free playtest), price, effort to launch. Until then, playtests go through the public GitHub link (Cole and Claude)
- [ ] Only if selling: business setup (individual or LLC, accountant check), then the Steam steps below

## 10. Steam release (only if the decision above is yes)
- [ ] Steamworks account, app fee, App ID (Cole)
- [ ] CI upload to Steam: beta branch per push, default branch on approval (Claude, after Cole adds credentials)
- [ ] Steam Playtest (removes the SmartScreen warning); Steam Cloud saves
- [ ] Store page: capsule art, screenshots, trailer, description; live as Coming Soon at least 2 weeks before release
- [ ] Optional code signing (Azure Artifact Signing, about $10 a month) for copies downloaded outside Steam

## Open questions
- Card text: drop "Exhaust." from Rite cards? Approve "attuned Volatile", "each course you lack", "belt flask"?
- Company F (Thornguard, Prismatic, Transmuter) clears 17%: leave or tune?
