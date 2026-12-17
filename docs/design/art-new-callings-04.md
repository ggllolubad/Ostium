# Art work order: the Pursuivant and the Billman (2026-12-12)

For the art team. Two new callings are in the data ahead of their engine work, so their art can start now. The design is "Ostium new callings: Pursuivant and Billman (design spec)". The card text there is final for the art, but numbers may still move in the sim.

## What is in the repo (updated 2026-12-17)
- `data/heroes.json`: `pursuivant` and `billman`, with stats, starter deck, kit, paths, blurb, the deed that brings each to the abbey (`unlock`) and the line said when it comes (`arrival`). No longer `wip`.
- `data/cards.json`: 209 cards (104 Pursuivant `pv_`, 103 Billman `bm_`, and one self-made curse each), now with real effects. Each has its text, upgrade, ranks, path (`sub`), course (`cat`) and a one-line art brief (`note`). The Billman's starter `bm_bill_hook` was renamed `bm_hook_the_knee` ("Hook the Knee"), since the Bulwark already has a Billhook.
- The engine, paths, starting decks, locked cards, Codex lessons and tests are done. **The callings are playable now; only their art is missing.**
- `assets/art/pursuivant.png` and `assets/art/billman.png`: grey placeholder figures (520 x 700), to be replaced.
- Missing until the art lands: `assets/art/ui/portraits/<key>.png`, `<key>_oval.png` and `<key>_full.png` (the portraits the abbey, the Callings tab and the company screens show; the Callings tab falls back to the placeholder figure), the Living Ink rigs, hub poses, card-play motions and card-play audio.

The rigs are signed off in `art/party/worlds/hero_pursuivant.js` and `hero_billman.js` (base and three paths each) but are not exported yet: add the six keys to `import_living_ink.py` `HEROES`, run `python3 tools/art/relight_all.py --only <keys> --force --jobs 2`, then `tools/anim/hero_motions.py` and `lint.py`.

## What to make
1. **Portraits**: `assets/art/<key>.png`, 520 x 700 with transparency, like the cast. Set `face` in `heroes.json` to the face crop once drawn.
2. **Living Ink rigs**: `data/rigs_li/<key>.json` with parts in `assets/art/rigs_li/<key>/`, plus one per path (`<key>__<path>`), as the seven callings have. The paths are `pursuivant__arbalester`, `pursuivant__inquisitor`, `pursuivant__pyrewarden`, `billman__hookman`, `billman__shieldmate` and `billman__breaker`. The card kit (`tools/art/cards/rd/hy.js`, `hero()`) draws heroes from these rigs, so the base rigs come before the card art.
3. **Card art**: one picture per card, `assets/art/cards/<id>.jpg`. Each card's `art` key already names its own id, and until its picture exists the game shows the generic card frame. Use the hybrid style as for every card (`tools/art/cards/rd/HYBRID_STYLE.md`, `art/party/LOGIC_PASS.md`), one composer per card at `tools/art/cards/rd/cards/<id>__hy.js`. Pick the palette with `hy.courseOf` / `hy.palOf`, which read each card's `cat`.
4. **Later**: hub poses, card-play motions (`data/motions/hero_<key>.json`), and audio for card play. These can wait until the engine work lands.

## Look
| | Pursuivant | Billman |
| --- | --- | --- |
| Who | A disgraced churchman who hunts by his own practice of the faith. Cloaked, lightly armoured, grimly religious. | A medium-armoured English soldier, between the Bulwark's plate and the Duelist's doublet. |
| Head | Wide-brimmed capotain over a hood, or a scarf across the face. He is the only broad brim in the cast. | Sallet or open helm. Not a kettle hat, so he does not share a brim with the Pursuivant or echo the Alchemist's cap. |
| Body | Long coat and a short shoulder cape over a breastplate or brigandine, with a gorget and leather bracers. | Brigandine (riveted plates under cloth), mail sleeves and skirt, padded jack, plate only at the knees and elbows. |
| Weapon | A real heavy crossbow with a steel prod and a stirrup. The spanning tool (goat's-foot lever or cranequin) hangs on his belt, because Span shows on cards and in animation. | An English bill: blade, top spike and a hook. The hook matches the Hook kit. |
| Kit | Pavise slung on his back, aspergill and holy-water flasks, silvered bolts, a sealed writ of accusation, beads on the stock. | Butt spike, falchion or long knife, a livery badge. |
| Colour | Black leather and soot grey. Gold on his old church kit is tarnished and worn, never the Vessel's clean gilt. | Ochre or faded livery cloth on the brigandine. Blue is taken by the Bulwark's tabard and the Oracle. |

Avoid a lift: a capotain, a long coat and a crossbow together are a stock look (Warhammer's witch hunters, Van Helsing). The pavise, the spanning tools and the abbey's own iconography are what keep him Ostium's. Both heroes get the cast's heavy veteran bodies in Living Ink.

## Path silhouettes
- **Arbalester**: the heavier bow, a cranequin on the belt, a second bow on his back at mastery.
- **Inquisitor**: the writ, a witch-pricker's needle, an iron collar on the belt.
- **Pyrewarden**: holy-water flasks, a brand, soot on the coat.
- **Hookman**: rope and gaff hooks, wet to the knee.
- **Shieldmate**: a livery shield slung on the back, standing beside someone.
- **Breaker**: a heavier bill head with a notched beak, a whetstone.

These are suggestions, not decided. Change them freely if a better read turns up.

## Pursuivant cards

### Core (32)

| Id | Name | Rarity | Course | Picture |
| --- | --- | --- | --- | --- |
| `pv_aspergill` | Aspergill | Starter | water | He flicks a tarnished aspergill and holy water arcs over two foes in a line. |
| `pv_goats_foot_lever` | Goat's-Foot Lever | Starter | physical | The goat's-foot lever floats alone, its forked claws hooked over a taut crossbow string. |
| `pv_heavy_quarrel` | Heavy Quarrel | Starter | physical | Braced on one knee, he fires a thick iron-headed bolt that snaps a foe's guard aside. |
| `pv_pavise` | Pavise | Starter | physical | He crouches behind a battered painted pavise planted in the mud, bow resting on its rim. |
| `pv_quarrel` | Quarrel | Starter | physical | The Pursuivant looses a plain bolt that punches through a hooded foe's shoulder toward the one behind. |
| `pv_silvered_quarrel` | Silvered Quarrel | Starter | physical | A silver-tipped bolt shatters a pale ward-sigil in front of a hooded caster. |
| `pv_snap_shot` | Snap Shot | Starter | physical | He fires from the hip at point-blank range, the stock still tucked under his arm. |
| `pv_windlass` | Windlass | Kit | physical | A windlass hangs floating, its twin cranks and cords wound tight. |
| `pv_asperges` | Asperges | Common | water | Holy water from his aspergill hisses where it strikes a foe's faint ward-glow. |
| `pv_bodkin` | Bodkin | Common | physical | A needle-pointed bodkin bolt bursts through a foe's raised buckler. |
| `pv_brace_and_loose` | Brace and Loose | Common | physical | Stock braced on the pavise rim, he fires a bolt that carries clean through two foes. |
| `pv_broadhead` | Broadhead | Common | physical | A barbed broadhead buries in a foe's thigh, blood running down the shaft. |
| `pv_hold_steady` | Hold Steady | Common | physical | Half-hidden behind his pavise, he hooks the lever over the string. |
| `pv_nailing_shot` | Nailing Shot | Common | physical | A bolt pins a foe's foot to the floorboards mid-step. |
| `pv_point_blank` | Point Blank | Common | physical | He jams the crossbow's nose against a foe's chest and pulls the tiller. |
| `pv_quick_quarrel` | Quick Quarrel | Common | physical | A short quarrel leaves the bow almost before he has it raised. |
| `pv_set_the_pavise` | Set the Pavise | Common | physical | He drives the pavise's spike into the ground in front of himself and a companion. |
| `pv_steady_hands` | Steady Hands | Common | physical | He spans the bow with eyes shut a moment, breath fogging over the string. |
| `pv_yield_ground` | Yield Ground | Common | physical | He steps backward through the company, waving the next hero forward past him. |
| `pv_break_the_circle` | Break the Circle | Uncommon | physical | He kicks through a chalk ward-circle, its glowing lines scattering into dust. |
| `pv_double_charge` | Double Charge | Uncommon | physical | He forces two bolts into one groove, iron grinding on iron. |
| `pv_from_the_ashes` | From the Ashes | Uncommon | physical | He fires through the smoke of a burnt-out card, the bolt trailing ash. |
| `pv_hasty_reload` | Hasty Reload | Uncommon | physical | He jams the lever over the string one-handed, fumbling a bolt into the groove. |
| `pv_long_shot` | Long Shot | Uncommon | physical | From the very back he sights over the whole company at a hooded figure far behind the foe line. |
| `pv_overdraw` | Overdraw | Uncommon | physical | The prod bends far past safe as he fires, a splinter flying off the tiller. |
| `pv_spent_quarrels` | Spent Quarrels | Uncommon | physical | He shoots from a quiver of mismatched, re-fletched bolts gathered off the floor. |
| `pv_watchful` | Watchful | Uncommon | physical | He keeps the loaded bow trained on the dark, the bolt's tip catching candlelight. |
| `pv_clean_the_lock` | Clean the Lock | Rare | physical | He picks a rusted bolt out of the crossbow's lock with a bodkin point. |
| `pv_empty_quiver` | Empty Quiver | Rare | physical | An empty, tattered quiver floats beside its last bolt. |
| `pv_lantern_quarrel` | Lantern Quarrel | Rare | physical | A bolt with a burning rag tied behind its head lights the dark as it flies. |
| `pv_shepherds_shot` | Shepherd's Shot | Rare | physical | He fires over a cowering pilgrim's head into the foe lunging at him. |
| `pv_vow_of_silver` | Vow of Silver | Rare | physical | A silver bolt engraved with a vow lies across an open breviary, floating. |

### Arbalester (19)

| Id | Name | Rarity | Course | Picture |
| --- | --- | --- | --- | --- |
| `pv_cranequin` | Cranequin | Kit | physical | He turns the cranequin's handle, its toothed rack drawing the steel prod back. |
| `pv_patient_aim` | Patient Aim | Common | physical | He holds the aim, cheek on the stock, while the foe line shuffles closer. |
| `pv_volley` | Volley | Common | physical | He looses bolt after bolt from a rack of loaded crossbows set up behind the pavise. |
| `pv_wind_and_hold` | Wind and Hold | Common | physical | He sets a long war-bolt into the groove and thumbs the nut closed over the string. |
| `pv_windlass_turn` | Windlass Turn | Common | physical | He winds the windlass slowly, counting the clicks of the ratchet. |
| `pv_arbalest_bolt` | Arbalest Bolt | Uncommon | physical | A great steel-prodded arbalest kicks in his arms as the bolt leaves. |
| `pv_cranked_tight` | Cranked Tight | Uncommon | physical | The cranequin floats alone, its rack drawn to the last tooth. |
| `pv_kill_zone` | Kill Zone | Uncommon | physical | The second foe in line crumples while he is already reaching for the lever. |
| `pv_steady_the_stock` | Steady the Stock | Rare | physical | He fits a padded cheek-rest and a new sight to the stock, unhurried. |
| `pv_through_and_through` | Through and Through | Rare | physical | One bolt skewers a whole file of hooded foes in a narrow passage. |
| `pv_bolt_after_bolt` | Bolt After Bolt | Path | physical | He fires and is already slotting the next bolt as the first strikes home. |
| `pv_cranequin_drill` | Cranequin Drill | Path | physical | He cranks with practised speed, two loaded bolts laid ready on the pavise. |
| `pv_deep_draw` | Deep Draw | Path | physical | He draws the prod to its limit after a round of steady work, the bow creaking. |
| `pv_line_them_up` | Line Them Up | Path | physical | A companion's hook drags a foe into line as his bolt flies down it. |
| `pv_patient_hunter` | Patient Hunter | Path | physical | A loaded crossbow rests across his knees as he waits in the dark. |
| `pv_siege_quarrel` | Siege Quarrel | Path | physical | A bolt as thick as a thumb splits a foe's shield board in two. |
| `pv_kill_shot` | Kill Shot | Legendary | physical | The bolt bursts out of one foe's back and keeps going down the line. |
| `pv_siege_engine` | Siege Engine | Legendary | physical | He lashes the crossbow to the pavise as a standing engine aimed at the foe line. |
| `pv_the_arbalest` | The Arbalest | Legendary | physical | He hauls out a second, heavier crossbow wrapped in oilcloth from his pack. |

### Inquisitor (19)

| Id | Name | Rarity | Course | Picture |
| --- | --- | --- | --- | --- |
| `pv_name_the_witch` | Name the Witch | Kit | physical | He points a gloved finger at a hooded foe, a crumpled writ in his other fist. |
| `pv_accusing_shot` | Accusing Shot | Common | physical | He fires with the writ still clenched against the stock, the bolt breaking a ward-glow. |
| `pv_ordeal_by_water` | Ordeal by Water | Common | water | A bound, hooded foe is dunked in a black font, water pouring off its sleeves. |
| `pv_searching_gaze` | Searching Gaze | Common | physical | He stares down a hooded caster through the brim's shadow, the company steadying behind him. |
| `pv_show_your_hand` | Show Your Hand | Common | physical | He kicks over a foe's ritual table, candles and charms scattering. |
| `pv_ordeal_by_fire` | Ordeal by Fire | Uncommon | fire | A heated iron brand floats over a bed of coals. |
| `pv_recant` | Recant | Uncommon | physical | Pale ward-light peels off a hooded foe and settles over a companion's shoulders. |
| `pv_writ_of_accusation` | Writ of Accusation | Uncommon | physical | A long writ with a dozen dangling seals unrolls in the air. |
| `pv_the_pricking` | The Pricking | Rare | physical | A long witch-pricker's needle floats point-down over a scrap of skin-coloured vellum. |
| `pv_under_oath` | Under Oath | Rare | physical | A foe's gauntleted hand is pressed flat on an iron-bound Bible. |
| `pv_iron_collar` | Iron Collar | Path | physical | A heavy iron confession collar floats open on its hinge. |
| `pv_no_sanctuary` | No Sanctuary | Path | physical | He tears down a shrine's warding charms while the foes behind it flinch. |
| `pv_prickers_needle` | Pricker's Needle | Path | physical | He drives a long needle into a struggling foe's forearm, ward-light bleeding out of the wound. |
| `pv_silence_the_caster` | Silence the Caster | Path | physical | He clamps a scold's bridle over a hooded caster's mouth. |
| `pv_stripped_bare` | Stripped Bare | Path | physical | He rips the charms and the rusted mail off a kneeling foe in one pull. |
| `pv_witness_against_it` | Witness Against It | Path | physical | Three hooded witnesses point at a foe from the shadows behind him. |
| `pv_auto_da_fe` | Auto-da-fe | Legendary | physical | A pyre stands ready in a town square, the crowd only silhouettes. |
| `pv_book_of_names` | Book of Names | Legendary | physical | A thick ledger of names floats open, the newest entry still wet. |
| `pv_pursuivants_writ` | Pursuivant's Writ | Legendary | physical | He holds up a writ heavy with seals, and every foe's ward-light gutters out at once. |

### Pyrewarden (19)

| Id | Name | Rarity | Course | Picture |
| --- | --- | --- | --- | --- |
| `pv_tinder` | Tinder | Kit | fire | A tinderbox floats open, a spark catching on a pitch-soaked rag. |
| `pv_incendiary_quarrel` | Incendiary Quarrel | Common | fire | A bolt wrapped in burning tow streaks through one foe and sets the next alight. |
| `pv_pitch_soaked_bolt` | Pitch-Soaked Bolt | Common | fire | A black, dripping bolt bursts into flame on impact. |
| `pv_sprinkle_the_line` | Sprinkle the Line | Common | water | He swings the aspergill in a wide arc, holy water spattering the whole foe line. |
| `pv_wet_the_kindling` | Wet the Kindling | Common | physical | He sloshes a bucket of holy water down a line of hooded foes standing in smouldering straw. |
| `pv_brand` | Brand | Uncommon | physical | He presses a glowing brand to a foe's shoulder, steam rising where it was wet. |
| `pv_cleansing_rain` | Cleansing Rain | Uncommon | water | He empties a holy-water flask over a companion's burns, the runoff hissing toward a foe. |
| `pv_kindling_line` | Kindling Line | Uncommon | fire | A burning bolt leaves a line of fire across the floor through every foe in its path. |
| `pv_heretics_stake` | Heretic's Stake | Rare | fire | A charred stake rises from a heap of kindling, chains hanging slack. |
| `pv_scald_the_line` | Scald the Line | Rare | water | A bolt trailing scalding steam bursts through a line of foes already smouldering. |
| `pv_ash_on_the_wind` | Ash on the Wind | Path | physical | Ash and embers drift over a dark field toward a row of hooded figures. |
| `pv_blessed_font` | Blessed Font | Path | water | A stone font floats, brimming with water that holds a cold blue light. |
| `pv_burning_quarrel` | Burning Quarrel | Path | fire | A bolt trailing a ribbon of fire passes through a foe and lights the one behind. |
| `pv_pyre_watch` | Pyre Watch | Path | fire | He sits by a low fire at night, a bolt's head resting in the coals. |
| `pv_smoke_the_witch` | Smoke the Witch | Path | physical | A smouldering bundle of green wood belches smoke over a coughing caster. |
| `pv_torch_the_rafters` | Torch the Rafters | Path | fire | He fires a burning bolt into the rafters and flaming thatch falls on the foes below. |
| `pv_ashfall` | Ashfall | Legendary | fire | Ash falls like snow on a burning town, every ember flaring as it lands. |
| `pv_pyre_of_the_damned` | Pyre of the Damned | Legendary | fire | A whole line of foes goes up in one roaring column of flame. |
| `pv_trial_by_water` | Trial by Water | Legendary | water | A ducking stool hangs over black water, its chair empty and dripping. |

### Hybrids and ties to other callings (15)

| Id | Name | Rarity | Course | Picture |
| --- | --- | --- | --- | --- |
| `pv_hissing_quarrel` | Hissing Quarrel | Common | water | A bolt sheathed in a dripping waxed sleeve bursts in a spray of holy water. |
| `pv_lined_up` | Lined Up | Common | physical | A foe dragged forward by a bill-hook stumbles straight into his line of fire. |
| `pv_burn_the_book` | Burn the Book | Uncommon | fire | A grimoire floats open, its pages curling in green-edged flame. |
| `pv_called_shot` | Called Shot | Uncommon | physical | An hourglass's falling sand lines up with his sights as he fires. |
| `pv_cleansing_flame` | Cleansing Flame | Uncommon | fire | He passes a companion's wound through a candle flame while staring down a foe. |
| `pv_execution_bolt` | Execution Bolt | Uncommon | physical | He fires at a foe a duellist has already cut and singled out. |
| `pv_fire_lance_bolt` | Fire-Lance Bolt | Uncommon | fire | A long bolt with a burning sleeve drives through two foes and leaves both alight. |
| `pv_hunters_patience` | Hunter's Patience | Uncommon | physical | He waits in a ruined doorway while a hooded caster chants, bow already loaded. |
| `pv_reliquary_bolt` | Reliquary Bolt | Uncommon | physical | A bolt with a tiny relic-case for a head glows with many colours as it flies. |
| `pv_silvered_bodkin` | Silvered Bodkin | Uncommon | physical | A silver-washed bodkin point punches through mail and ward-light together. |
| `pv_spark_rod` | Spark Rod | Uncommon | physical | A copper-tipped bolt crackles as it strikes a soaked foe and arcs to the next. |
| `pv_dipped_quarrel` | Dipped Quarrel | Rare | physical | He dips a bolt's head into an alchemist's open flask before loading. |
| `pv_standing_accusation` | Standing Accusation | Rare | physical | A nailed-up writ of accusation flutters on a church door, half its names struck through. |
| `pv_the_long_hunt` | The Long Hunt | Rare | physical | A long trail of ash and broken charms leads to him standing over a fallen witch. |
| `pv_witchs_bridle` | Witch's Bridle | Rare | fire | An iron scold's bridle floats, its gag-plate glowing red from the coals. |

### Self-made curse (1)

| Id | Name | Rarity | Course | Picture |
| --- | --- | --- | --- | --- |
| `pv_fouled_bolt` | Fouled Bolt | Curse | physical | A crossbow bolt jammed crooked in the groove, its fletching torn and the string fouled around it. |

## Billman cards

### Core (31)

| Id | Name | Rarity | Course | Picture |
| --- | --- | --- | --- | --- |
| `bm_beak_spike` | Beak Spike | Starter | physical | The bill's back spike punches a hole through a foe's buckler. |
| `bm_hook_the_knee` | Hook the Knee | Starter | physical | The bill's hook catches a foe behind the knee and drags it out of the line. |
| `bm_hewing_stroke` | Hewing Stroke | Starter | physical | He swings the bill in a flat arc that catches two hooded foes at once. |
| `bm_hold_the_haft` | Hold the Haft | Starter | physical | He holds the bill's haft crosswise, catching a blow aimed past a companion. |
| `bm_over_the_shoulder` | Over the Shoulder | Starter | physical | From the second rank he thrusts past a companion's shoulder at the foe lunging for them. |
| `bm_thrust` | Thrust | Starter | physical | The Billman drives the bill's top spike past a front foe's shoulder into the one behind it. |
| `bm_hook` | Hook | Kit | physical | The hooked head of an English bill floats alone, its edge nicked and oiled. |
| `bm_bill_and_hook` | Bill and Hook | Common | physical | He hooks a foe's shield rim and yanks it stumbling into the front rank. |
| `bm_butt_spike` | Butt Spike | Common | physical | He reverses the bill and rams its iron-shod butt into a foe's chest. |
| `bm_chop` | Chop | Common | physical | A short, hard chop with the bill's blade bites into a foe's shield edge. |
| `bm_frost_rimed_edge` | Frost-Rimed Edge | Common | frost | Frost creeps along the bill's blade as it rakes across two foes in the second rank. |
| `bm_guard_stance` | Guard Stance | Common | physical | He settles into a low guard, the bill angled over a companion's head. |
| `bm_haft_block` | Haft Block | Common | physical | He catches a falling blade on the bill's ash haft, splinters flying. |
| `bm_long_reach` | Long Reach | Common | physical | Fully extended, the bill's spike finds a foe skulking at the back of the line. |
| `bm_plant_the_butt` | Plant the Butt | Common | physical | He grounds the bill's butt in the earth and braces against it. |
| `bm_shoulder_check` | Shoulder Check | Common | physical | He shoulders past a companion and slams the haft into the foe in front. |
| `bm_sweep_the_front` | Sweep the Front | Common | physical | A low sweep of the bill clears two foes' feet from under them. |
| `bm_trip` | Trip | Common | physical | The hook sweeps a foe's ankle and it pitches forward onto its face. |
| `bm_all_or_nothing` | All or Nothing | Uncommon | physical | He throws his whole weight into one wild sweep, gear flying off his belt. |
| `bm_force_the_haft` | Force the Haft | Uncommon | physical | He braces the haft against a hammer blow until the ash groans. |
| `bm_hold_the_breach` | Hold the Breach | Uncommon | physical | He plants himself in a broken doorway, bill across it, kit dropped at his feet. |
| `bm_overswing` | Overswing | Uncommon | physical | The bill's haft cracks as it bites into two foes at once. |
| `bm_reaching_cut` | Reaching Cut | Uncommon | physical | The bill's blade hooks a back-rank foe's cloak and drags it forward. |
| `bm_splintered_hafts` | Splintered Hafts | Uncommon | physical | He fights on with a broken haft, the old head lashed to a fresh pole. |
| `bm_stab_through_the_gap` | Stab Through the Gap | Uncommon | physical | The spike slips through the gap between a foe's shield and helm. |
| `bm_sweep_the_line` | Sweep the Line | Uncommon | physical | He spins the bill in a full flat circle, catching one foe after another down the line. |
| `bm_broken_shaft` | Broken Shaft | Rare | physical | A snapped bill head floats beside its splintered pole. |
| `bm_long_days_work` | Long Day's Work | Rare | physical | Bloodied and grinning, he swings the bill through a whole row of foes. |
| `bm_mend_the_haft` | Mend the Haft | Rare | physical | He binds a cracked haft with wet rawhide by a campfire. |
| `bm_road_warden` | Road Warden | Rare | physical | He walks at the head of a company on a long road, bill on his shoulder. |
| `bm_vow_of_the_line` | Vow of the Line | Rare | physical | He bangs the bill's butt on the floor three times, daring the foes to come. |

### Hookman (19)

| Id | Name | Rarity | Course | Picture |
| --- | --- | --- | --- | --- |
| `bm_drag_under` | Drag Under | Kit | physical | He hauls a soaked, sparking foe forward and its courses flare as it stumbles. |
| `bm_drag_down` | Drag Down | Common | physical | The hook bites into a back-rank foe's collar and hauls it two places forward. |
| `bm_hooked` | Hooked | Common | physical | A stumbling foe, just dragged forward, meets the bill's spike. |
| `bm_reel_in` | Reel In | Common | physical | He reels a foe in hand over hand along the haft while keeping his guard up. |
| `bm_shove_back` | Shove Back | Common | physical | He shoves a foe back down the line with the flat of the bill's blade. |
| `bm_gaff_wound` | Gaff Wound | Uncommon | physical | The hook tears free of a foe's side, leaving a ragged wound. |
| `bm_into_the_press` | Into the Press | Uncommon | physical | A hooded caster is dragged into the crush of the front rank, arms flailing. |
| `bm_trade_places` | Trade Places | Uncommon | physical | He hooks one foe and drags it past another, the two tangling together. |
| `bm_hold_the_rank` | Hold the Rank | Rare | physical | He stands at the line's edge with the bill levelled at the empty front rank. |
| `bm_rivermans_habit` | Riverman's Habit | Rare | water | He wrings river water out of the bill's hook rope, its fibres dark and swollen. |
| `bm_catch_and_drag` | Catch and Drag | Path | physical | He yanks a foe off its feet and it lands dazed in the front rank. |
| `bm_fishermans_knot` | Fisherman's Knot | Path | physical | A rope with a fisherman's knot floats, tied to an iron hook. |
| `bm_lead_by_the_nose` | Lead by the Nose | Path | physical | He drags a foe along by the hook while the others he has shifted reel. |
| `bm_soak_and_hold` | Soak and Hold | Path | water | He drags a foe through a flooded ditch on the hook and pins it there, dripping. |
| `bm_through_the_gap` | Through the Gap | Path | physical | He wrenches two foes past each other, both off balance. |
| `bm_unhorse` | Unhorse | Path | physical | The hook drags a mounted foe from the saddle and the blade follows it down. |
| `bm_hauled_to_judgement` | Hauled to Judgement | Legendary | physical | He drags a ruler-sized silhouette down the line by its chains. |
| `bm_net_and_bill` | Net and Bill | Legendary | physical | A weighted net drapes the foe line while his bill waits at its edge. |
| `bm_the_long_gaff` | The Long Gaff | Legendary | physical | An absurdly long gaff pole spans the room, its hook in a foe's back. |

### Shieldmate (19)

| Id | Name | Rarity | Course | Picture |
| --- | --- | --- | --- | --- |
| `bm_close_up` | Close Up | Kit | physical | He steps up beside a wounded companion and shoulders them back behind his haft. |
| `bm_cover` | Cover | Common | physical | He lowers the haft across a stumbling companion's back to catch a blow. |
| `bm_over_the_top` | Over the Top | Common | physical | The bill comes down over his companion's head onto the second foe in line. |
| `bm_shield_and_spear` | Shield and Spear | Common | physical | He thrusts past a companion's raised shield while it takes the foe's blow. |
| `bm_take_the_front` | Take the Front | Common | physical | He steps through a gap in the line, bill leading, as his companion falls back. |
| `bm_borrowed_thorns` | Borrowed Thorns | Uncommon | physical | His bill's head is wrapped in the same barbed wire as the armour in front of him. |
| `bm_ease_their_burden` | Ease Their Burden | Uncommon | physical | He grips a shaking companion's shoulder from behind, steady as a post. |
| `bm_step_up` | Step Up | Uncommon | physical | He shoulders a wounded companion back and takes their place in the front. |
| `bm_second_wind_for_two` | Second Wind for Two | Rare | physical | Two battered fighters lean back to back for a breath between blows. |
| `bm_two_as_one` | Two as One | Rare | physical | Two blades, his bill and a companion's, strike the same foe in one motion. |
| `bm_feed_the_line` | Feed the Line | Path | physical | He strikes the instant his companion's blow lands, into the same opening. |
| `bm_lean_in` | Lean In | Path | physical | He puts his weight behind a companion's swing, hand on their back. |
| `bm_over_two_shoulders` | Over Two Shoulders | Path | physical | From the third rank, the full length of the bill reaches past two companions. |
| `bm_rotate` | Rotate | Path | physical | Two companions rotate through the front rank like a drilled pike block. |
| `bm_steady_them` | Steady Them | Path | physical | A steadying hand on a companion's pauldron from behind. |
| `bm_their_fight_is_mine` | Their Fight Is Mine | Path | physical | He glares past a companion at the three foes closing on them. |
| `bm_brothers_in_the_line` | Brothers in the Line | Legendary | physical | Two fighters' badges, the same livery, pinned side by side on a torn tabard. |
| `bm_hold_them_up` | Hold Them Up | Legendary | physical | He hauls a collapsing companion upright by the collar, bill braced against the ground. |
| `bm_the_schiltron` | The Schiltron | Legendary | physical | A ring of levelled bills bristles around two fighters standing back to back. |

### Breaker (19)

| Id | Name | Rarity | Course | Picture |
| --- | --- | --- | --- | --- |
| `bm_overhead` | Overhead | Kit | physical | He brings the bill down two-handed on a foe's helm, the plate folding. |
| `bm_batter` | Batter | Common | frost | He batters a foe's guard aside with the haft. |
| `bm_crack_the_shell` | Crack the Shell | Common | physical | The bill's beak splits a foe's raised shield down the middle. |
| `bm_hack` | Hack | Common | physical | The bill's blade hacks into a frost-rimed foe, ice cracking off it. |
| `bm_wide_swing` | Wide Swing | Common | physical | A wide swing of the bill catches the second and third foes across their shields. |
| `bm_rime_splitter` | Rime Splitter | Uncommon | frost | A frozen foe bursts into shards under the bill's blade. |
| `bm_shell_breaker` | Shell Breaker | Uncommon | physical | Shield boards splinter outward from the bill's beak. |
| `bm_sundering_blow` | Sundering Blow | Uncommon | physical | An overhead blow folds a foe's breastplate inward. |
| `bm_grindstone` | Grindstone | Rare | physical | A treadle grindstone floats, sparks flying off a bill's edge pressed to it. |
| `bm_shatter_the_guard` | Shatter the Guard | Rare | physical | A foe's whole guard, shield and plate, breaks apart in one blow. |
| `bm_bill_overhead` | Bill Overhead | Path | physical | Two-handed, he brings the bill straight down through a foe's guard. |
| `bm_hoarfrost_edge` | Hoarfrost Edge | Path | physical | Frost creeps along the bill's blade as it cuts a soaked foe. |
| `bm_notch_the_edge` | Notch the Edge | Path | physical | He files a fresh notch into the bill's beak on a whetstone. |
| `bm_peel_the_plate` | Peel the Plate | Path | physical | The hook prises a plate off a foe's shoulder, rivets popping. |
| `bm_tarred_edge` | Tarred Edge | Path | physical | The bill's pitch-smeared blade bursts into flame as it bites a soaked foe, steam and fire together. |
| `bm_two_rank_sweep` | Two-Rank Sweep | Path | physical | The bill's edge catches two foes at chest height in one stroke. |
| `bm_breaking_wheel` | Breaking Wheel | Legendary | physical | A full circle of the bill smashes through three foes' guards at once. |
| `bm_gatebreaker` | Gatebreaker | Legendary | physical | The bill bites through a ruler's armoured gauntlet and the plate falls away. |
| `bm_shatterpoint` | Shatterpoint | Legendary | physical | A frozen foe cracks like a dropped plate, its armour falling away in pieces. |

### Hybrids and ties to other callings (15)

| Id | Name | Rarity | Course | Picture |
| --- | --- | --- | --- | --- |
| `bm_beside_the_wall` | Beside the Wall | Common | physical | He stands at the shoulder of a knight bearing a great door for a shield. |
| `bm_hook_the_shield` | Hook the Shield | Common | physical | The hook catches a shield's rim and tears it out of the foe's grip. |
| `bm_bill_to_the_ground` | Bill to the Ground | Uncommon | physical | A foe hauled into the front rank is thrown flat, its shield skittering away. |
| `bm_drag_over_the_rocks` | Drag Over the Rocks | Uncommon | physical | He drags a foe across broken stone and its armour scrapes and buckles. |
| `bm_hags_reach` | Hag's Reach | Uncommon | physical | A foe tangled in a cunning-woman's red threads is hooked forward. |
| `bm_into_their_reach` | Into Their Reach | Uncommon | physical | He hauls a foe straight onto a companion's waiting blade. |
| `bm_pin_for_the_blade` | Pin for the Blade | Uncommon | physical | He holds a foe on the hook while a duellist's rapier finds it. |
| `bm_swap_and_pull` | Swap and Pull | Uncommon | physical | He steps up into the front rank, hooking a foe toward him as he comes. |
| `bm_wait_for_it` | Wait for It | Uncommon | physical | He holds the swing while a foe stands frozen in an hourglass's pale light. |
| `bm_wall_and_wedge` | Wall and Wedge | Uncommon | physical | Behind a companion's shield wall, his bill sweeps the front of the foe line. |
| `bm_wet_iron` | Wet Iron | Uncommon | water | Steam bursts off a soaked foe as the cold bill blade bites. |
| `bm_feed_them_the_point` | Feed Them the Point | Rare | physical | A foe dragged into the front rank finds two blades already waiting. |
| `bm_set_them_in_a_row` | Set Them in a Row | Rare | physical | He drags a foe into line just as a crossbow bolt flies down it. |
| `bm_splinter_their_line` | Splinter Their Line | Rare | physical | From behind a companion, he breaks the foes' shield wall plank by plank. |
| `bm_the_billmens_way` | The Billmen's Way | Rare | physical | A drilled company of billmen advances as one, hooks out and blades level. |

### Self-made curse (1)

| Id | Name | Rarity | Course | Picture |
| --- | --- | --- | --- | --- |
| `bm_cracked_haft` | Cracked Haft | Curse | physical | A bill's ash haft split along the grain, bound with a hasty twist of wire that will not hold. |

## Renamed before this handoff
These eight cards were renamed because their names clashed with existing cards or ran past the 20-character limit. The design doc uses the new names.

| Was | Now |
| --- | --- |
| Fall Back | Yield Ground |
| Hew | Hewing Stroke |
| Step Through | Take the Front |
| Ice Breaker | Rime Splitter |
| Witch-Pricker's Needle | Pricker's Needle |
| The Pursuivant's Writ | Pursuivant's Writ |
| Pyre of the Condemned | Pyre of the Damned |
| Drag Into Their Reach | Into Their Reach |
