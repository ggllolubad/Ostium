# Director's standing policy (Cole, 2026-12-11 20:21: "retain the quality ... reduce the amount of usage, even if it takes a little longer")
- At most 3 helpers running at once. Let running batches finish (stopping mid-batch wastes what they spent); restart
  only up to 3. Priority: callings in progress (al, hx, or, vs), then exhaust/curses, then shared, then world.
- Every helper prompt is short and points at AGENT_TASK.md + cheat/<calling>.md + cheat/FAULTS.md + cheat/API_*.md.
  Re-run cheat/make_api.py after any tool change.
- Every rejection reason that recurs goes into cheat/FAULTS.md (and a calling-specific one into cheat/<calling>.md)
  before the next batch starts.
- Review stays as strict as before: every card at full size, nothing on a sheet that has not passed.
- Not in scope unless Cole says: skipping redraws of older-method cards (option 4), lowering helper effort (option 5).
- A card that fails a 4th attempt is drawn by the director.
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
- 2026-12-16 Billman design decisions (Cole): base look = Ref C, but a brigandine (not a breastplate), keeping enough
  steel to read armoured (mail collar, small spaulders, couters, gauntlets, poleyns, mail skirt, padded linen tassets,
  quilted ochre sleeves, russet brigandine with brass rivets, livery badge). HELMET: kettle hat with a LESS pronounced
  brim than Ref C so it doesn't read close to the Pursuivant's capotain (overrides the spec's sallet). Weapon: English
  bill (flat narrow head, forward hook at the top of the edge, flat top spike, small back spike, ash haft ~6 ft).
  Path looks proposed (awaiting Cole): Hookman (light, rope + grapnel), Shieldmate (more steel, forearm buckler,
  livery tabard), Breaker (heavier chipped bill with hammer back, torn brigandine). Mock-ups: scratchpad/heroes/
  billman_v2.png, billman_v3.png; refs in /home/claude/.cardart/refs/new_heroes/.
- 2026-12-16: Cole wants all hero/path designs off reference AND historically accurate. Rough path sheet: refs/new_heroes/billman_paths_v1.png (b4.py).
- Cole likes the hounskull bascinet; refs 6 (sallet, quilted jack with chain splints, gauntlets, buckler) and 7 (war hammer, beak + spike) are pull-from resources, not to mimic.
- 2026-12-16 12:22 Cole: considering the hounskull for the BULWARK (existing heroes will get a new art pass anyway);
  wants a FULL design of the 4 Billman looks (base + Hookman, Shieldmate, Breaker) in the game's proper style, pushed
  to a new benchmark, skipping another rough sheet. Asked me for questions first (answer pending).
- 2026-12-16 12:40-12:43 Cole on the Billman (and ALL existing heroes, for their art pass): every hero needs a visible
  NECK (heads sit too close to shoulders); figures must be built in 3D first: assign his left/right, decide which is
  near/far from the camera, then let occlusion follow. Facing screen-right with the chest toward camera shows his RIGHT
  side: right (near) shoulder at the back edge, left (far) shoulder at the front edge. Right-handed bill guard = right
  hand low at the right hip, left hand and left foot forward. Proportion: shoulders wider than hips, a waist, torso not
  long, head big enough. Don't lean on existing hero construction: the new ones must beat them.
  Billman file: art/party/worlds/hero_billman.js (canvas 700x820). Design sheet v1: scratchpad/heroes/billman_design_v1.jpg.
- 2026-12-16 ~13:00 shipped c4e0eb7ea (Oracle 5 + Hexweaver 8). Patch note said "Turn the Glass"; the card is named
  Glamour (turn_the_glass). or_cassandra rejected (rod too small), given to the el helper. Spawned hx round 8
  (silver_tongue..harbinger) and el final five + or_cassandra.
- 2026-12-16 12:51 Cole: too much neck in v1; proportions must be MEASURED (limbs vs body vs objects); pauldrons too
  close to the Bulwark's; show more of the Ref C cloth underskirt. Done in v2 (billman_design_v2.jpg): written canon
  (7h standing; chin-shoulder 0.37h, torso 2.03h, thigh 1.75h, shin 1.57h, upper arm 1.43h, forearm+fist 1.35h;
  bill 7.95h, hands 3h apart), limbs by two-bone IK, measured back from the rig. Brigandine-cloth spaulders, short mail
  over a long quilted linen skirt (two panels + back panel between the legs). Canvas 790x820 for the bill.
  The three card helpers (al round 10, hx round 8, el+cassandra) were stopped by Cole/app at 12:51; NOT restarted.
- 2026-12-16 13:00 Cole: show other heroes with the new accurate proportions; heights may differ, proportions must
  be logical. Proportion study: art/party/worlds/proportion_lineup.js -> refs/new_heroes/proportion_lineup.jpg.
  Proposed heights: Bulwark 190/7.3h heavy, Duelist 180/7.4h lean, Elementalist 172/7h, Billman 175/7h, Alchemist
  172/6.9h stocky, Oracle 166/7.1h woman, Hexweaver 155/6.6h stooped, Vessel 183/7.4h gaunt. Scale 3.84 px/cm.
- 2026-12-16 13:05 Cole: the 7-head lineup does NOT look better; leave all other heroes as they are (animations depend
  on them). Billman in the SAME stylised look: chosen stature = a touch shorter than the Duelist (95%), thick-set,
  wide 45-degree guard. Built at HH 96 (same head as the cast), 6.25 heads, measured segments in that style.
  13:07 Cole: use an independent review agent on hero work (like the card reviews), then apply edits as he sees fit.
