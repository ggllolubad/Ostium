# Director's standing policy (Cole, 2026-12-11 20:21: "retain the quality ... reduce the amount of usage, even if it takes a little longer")
- At most 3 helpers running at once. Let running batches finish (stopping mid-batch wastes what they spent); restart
  only up to 3. Priority: callings in progress (al, hx, or, vs), then exhaust/curses, then shared, then world.
- Every helper prompt is short and points at AGENT_TASK.md + cheat/<calling>.md + cheat/FAULTS.md + cheat/API_*.md.
  Re-run cheat/make_api.py after any tool change.
- Every rejection reason that recurs goes into cheat/FAULTS.md (and a calling-specific one into cheat/<calling>.md)
  before the next batch starts.
- Review stays as strict as before: every card at full size, nothing on a sheet that has not passed.
- Not in scope unless Cole says: skipping redraws of older-method cards (option 4), lowering helper effort (option 5).
- A card that fails a 4th attempt is drawn by the director. Past 8 attempts in all, it goes to Cole to clear or continue (15:57, 2026-12-17).
- Queue when a slot frees (ex helper finished 2026-12-11 ~21:10): ex redos or_small_hours (use a large wall/standing
  clock face she drags the hour hand back on; foes solid, not ghosts) and bw_hot_rivet (closer crop on fist and chin,
  rivet big and glowing, foe readable); then bw_slag_plate, bw_knock_off_the_scale, then curse cards.
- interim (ship as placeholder, redo in audit): bw_slag_plate, bw_knock_off_the_scale, el_burn_the_notes, el_paper_spill, el_tinderbox, el_flashover (foe turns tan), el_chimney_fire (M-shaped fire), or_borrowed_hours, ve_banked_fire, ash_circle, bad_bargain, settle_up, or_small_hours, bw_hot_rivet, ledger, blood_debt_token, el_soot, el_clinker. parts_el hero().over() ignores mirror; oracle_chronomancer robe_front hangs from the far hand (hide it when the far arm moves).
- 2026-12-11 ~21:45 ET: pushed 280b4b1ae (all 848 cards have art; 240 redrawn incl. 40 interim first passes; build passed).
  ship.py ships passed sheet cards + interim art; skips cards with element variants (47). Resumed after restart: al, or, hx.
  Still stopped (resume when a slot frees): vs a3a47508899d17740, el a5e3b9c8535f8ffe9, ey a0802e96b043be03b
  (ey: its redos and new 4 were rendered before the restart and shipped as interim; resume only for el_burn_the_notes etc.? no: ex covered those; ey has nothing left but review).

## PAUSED 2026-12-11 22:15 ET at Cole's request (usage). Pushed be18259ac (16 more redraws). Resume checklist:
1. Cap 3 helpers. Fresh spawns (old transcripts are large); prompts point at AGENT_TASK + cheat/<calling>.md + FAULTS + API.
2. Stopped mid-batch (partial files on disk, unreviewed; re-render and review before trusting):
   - or: or_blind_spot, or_wind_the_spring redos + or_fulfil_the_omen, or_unheeded_warning, or_trade_on_tomorrow,
     or_tapestry, or_red_ink, or_gathering_thread.
   - al: al_leech_jar (fastened leeches, no flying), al_alembic (draw it, no split shading), al_tasting_spoon,
     al_ironbark_rub (close two-shot) + al_stink_pot, al_superheat, al_athanor, al_prima_materia.
   - hx: mirror_mirror (one foe + reflection), bind_the_fear (real horseshoe, no punch) + twofold_curse, contagion,
     hedge_charm, blight_bloom, weeping_sores, witchs_ladder.
3. Not started this round: vs (ve_lift redo + ve_stand_near ... ve_spit; earlier transcript a3a47508899d17740),
   el (el_bright_margin, el_chain_of_sigils redos + el_quickened_hand, el_sixfold_ring, el_clouded_eye_saw),
   exhaust/curse interim redraws (40 cards, list above), shared (38), world (64), 47 element-variant cards.
4. Ship: python3 ship.py (ships the reviewed sheet images + interim art), godot --headless --import, artcheck.gd, commit with Patch-Note, push.

## QUEUED 2026-12-12 16:33 ET (Cole): new callings Pursuivant and Billman. DO NOT START until Cole says begin.
- Spec: Claude Docs doc "Ostium new callings: Pursuivant and Billman (design spec)",
  https://claude.ai/artifact/Jife8gwpWm3EVpqTT4bonW (tabs: Design; Pursuivant cards; Billman cards). Read the Design
  tab's "Look: first direction" section (head shape, table, "Avoid a lift": capotain + long coat + crossbow is a stock
  witch-hunter look; keep it Ostium's with the pavise, spanning tools (Windlass kit), abbey iconography) and the kits
  (Pursuivant: Windlass; Billman: Hook) before designing.
- Cole's reference images: /home/claude/.cardart/refs/new_heroes/ (crossbow hunter in teal ruins; witch hunter with
  capotain and crossbow; billman in kettle hat and riveted brigandine with a bill; halberdier in morion).
- Order (Cole): FIRST the two hero designs (rigs, as foundational as the existing hero rigs: built for posing, with
  near/far limbs, hands that grip, the weapon as a rig part), reviewed with Cole before any card; THEN all their cards
  (and the remaining queue) as judged best. Same method, cap 3 helpers, usage rules.
- 2026-12-16 09:15 PT: Cole said continue card art runs; new character art revisited later (not started). Resumed or a2fc1f7e9956c62f5, al a036f15d0de1cc750, hx a10a71c4fa7f2c710.
- Cole 2026-12-16: push to the repo in logical groups to conserve space. After each reviewed group (a calling's batch,
  or the exhaust/curse redos): ship.py -> godot import -> artcheck -> commit (Patch-Note) -> push -> prune.py (deletes
  the big PNG renders of shipped cards, keeps cheat-sheet references). Sheets keep their small jpgs.

## 2026-12-17: moved to /home/claude/cardart_cm (old scratchpad path is a symlink). Next session starts from HANDOFF.md.

## 2026-12-17 (new session, workspace from the cardart-workspace branch): Step 1 done
- Cut-outs must be built with NOFX=1 (traces measure the bare object); the default fx build shifted 53 objects.
- rig.js: Billman/Pursuivant in FIG/figOf; OLD_REST rebases card poses written against old rests (Alchemist idle,
  Duelist high guard, Augur near arm, Prismatic near hand), so reviewed compositions re-render as drawn.
- Re-rendered every shipped card that shows a hero (census.js lists them), compared with the shipped art (dif.py),
  reviewed every changed card at full size. Shipped: 70 Alchemist, 22 Oracle path cards, curse/exhaust touch-ups.
  Unchanged (no ship): Duelist, Bulwark, Hexweaver base, Elementalist base, Vessel.
- Cole 2026-12-17: floors never end in a hard line against the backdrop (FAULTS 8). flags/floor fade; surf floorFade,
  fadeMask; 8 hand-drawn floors fixed; all reshipped.
- Redo list: REDO_STEP1.md. Stopped al batch reviewed: shipped herb_bag, snatch_from_the_door, the_great_work,
  war_tonics, second_dose; redo al_measured_dose (cup not gripped, Block absent), al_solve_et_coagula (staff not
  gripped, fire stream reads as a worm, busy), al_triage (alchemist and duelist merge; stool unreadable).
- Interim cards (ship_newids) are never reshipped by Step 1; they wait for their Step 2 redraw.

## Policy update (Cole, 2026-12-17 12:30): slower is fine, usage first
- ONE helper at a time (not 3). Keep the same helper warm across batches with SendMessage (it keeps its reading), and
  start a fresh one only when its context gets long. The director reviews every card at full size as before.
- New cards: every pose for alchemist*, duelist*, oracle_augur, elementalist_prismatic* carries { newRest: true }, so the
  figure's rest is its current look (rig.js rebases old card poses otherwise).

## Batch al 9 (helper, 2026-12-17): shipped al_triage, al_lance_the_boil, al_black_bile, al_draw_the_venom.
Sent back: al_measured_dose (no action: hand the dram over), al_solve_et_coagula (link courses -> ring -> target, short
paths), al_transmute (frozen flames read as paper/rock; the alchemist must act), al_alkahest (show the solvent; crate
too big). Helper notes: alchemist stance silhouettes are all used up (close crops, cover, two-shots from now on);
the alchemist can't put a fist at chest height with the elbow above the shoulder; stooped, his near hand falls 60-90 px
short of a seated figure's waist; the bulwark's near arm can't reach back across his body; hy.foe needs measure:true
on a blank probe card.

## Batch al 9 redo round (2026-12-17): shipped al_measured_dose (he pours into the measure the bulwark holds).
Still open (3rd attempt failed; next attempt is the director's own, rule: a 4th failure is drawn by the director):
- al_solve_et_coagula: the course threads read as a bundle of wires/cables; the fire gobs read as drops or seeds. Keep
  one foe; make the courses short torn wisps of each course's own material, and the fire one short arc of real flame.
- al_transmute: the second flask over his shoulder reads as a balloon on a string; no throw reads. The frozen flames read
  as white puffs/crumpled paper: draw ice as clear blue glass in flame shapes with a dark inner edge and a catch-light.
- al_alkahest: the solvent splash is a near-flat light-green shape (FAULTS: no flat shapes): give it volume, wet rim,
  thickness, and runs; the crate is still the biggest thing near him.

## 2026-12-17 (session 3): director drew al_transmute, al_alkahest, al_solve_et_coagula (cards_dir/, copied to cards_al/)
- Independent reviewer passed all three in round 3 (grade A-). Transmute is now a close pour (SIGHT) with see-through
  ice flames (iceFlame in its card: a real flame silhouette from FXR.fire filled as clear ice); Alkahest a hole with a
  green-glowing eaten rim behind a stone parapet (no splash sheet); Solve et Coagula: leaning staff, three course gobs
  with trails into the ouroboros, a real fire jet (fireO rotated) onto the foe.
- Reviewer lessons: liquid with an even width and a dark outline reads as a rod or wire; a ring of beads on a rim reads as
  a wreath; drip lips under a hole read as teeth; the stock foe (hy.foe) is not a fault in itself.
- Helper batch 1 (fl_fire, fl_brine, fl_acid, fl_blast, al_waxed_apron, al_beak_mask, al_calcination, al_chaser) running.
- Batch al 10 (helper): shipped al_beak_mask, al_chaser, fl_fire, fl_blast. PARKED (Cole 14:26: new callings first):
  fl_brine (the water's right tongue ends in four fingers: reads as a green hand; break it into drops, thinner sheet),
  fl_acid (alchemist folded stiffly, far from the action; hem bites read as small green flames; bubbles too even),
  al_waxed_apron (the apron reads as a wooden plank: needs hanging leather, folds, sag, gloss), al_calcination
  (crucible still reads as a cup/cone; stains as flat patches). Alchemist left after these: 18 + these 4.
- 2026-12-17 14:26 Cole: the Pursuivant and Billman cards (no art at all) are top priority now.
- Learning loop set up (Cole 14:28): AGENT_TASK "plan -> approve -> draw -> self-review" (concept gate with blockouts),
  fx_common.js (shared tools promoted from passed cards), gallery/ (crops of rejected elements + INDEX.md),
  sheets/firstpass.tsv (pass/fail per attempt and fault; batch al 10 first-pass 2/8). Review every rejection into
  FAULTS + gallery, and every working fix into fx_common, before the next batch.
- New callings: specs saved as newcall/{design,pursuivant_cards,billman_cards}.md (from the Claude Docs doc). Card art
  briefs are in each card's `note` in data/cards.json. Batch codes pv (Pursuivant), bm (Billman).
- RULE (Cole 2026-12-17 15:57): a card that goes past 8 attempts (helper and director attempts together; see
  sheets/firstpass.tsv) is presented to Cole (render + the open faults) and he decides: clear it or keep working.
  Don't keep cycling it. Current counts: al_transmute 6, al_alkahest 5, al_solve_et_coagula 5 (all shipped);
  parked fl_brine, fl_acid, al_waxed_apron, al_calcination at 2 helper attempts this session (plus earlier ones, if any).
