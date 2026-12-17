# Card-art redraw: start a new chat here (updated 2026-12-17)

## Paste this as the first message of the new chat
> Continue the Ostium card-art redraw. Set up the workspace from the `cardart-workspace` branch of ggllolubad/ostium
> (its README.md), then read cardart_cm/MIGRATION.md and follow it. Keep usage low: one drawing helper and one
> independent reviewer, both kept warm with SendMessage; review every card at full size before it ships; push in
> logical groups; prune after every shipment. Report only big milestones.


## 0. Latest (2026-12-17, session 3) -- read this first
- PRIORITY (Cole 14:26): the Pursuivant and Billman cards (no art at all) come before everything else.
- Learning loop (Cole 14:28): AGENT_TASK "plan -> approve -> draw -> self-review". The helper sends plans plus
  blockouts; the director approves or redirects before drawing. Every rejection goes into FAULTS.md + gallery/ (crop +
  one line), every fix that works goes into party/cards/rd/fx_common.js (shared), and every attempt into
  sheets/firstpass.tsv.
- Pursuivant: batch 1 shipped (pv_quarrel, heavy_quarrel, snap_shot, goats_foot_lever, pavise, silvered_quarrel,
  aspergill, windlass). Batch 2 is in planning (pv_cranequin, name_the_witch, tinder, steady_hands, bodkin, broadhead,
  yield_ground, point_blank). cheat/pv.md, parts_pv.js (aim, bow states 'loosed'/'empty', pavise drop, foeArm,
  bolt helpers). Specs: newcall/*.md; each card's brief is its `note` in data/cards.json.
- Billman: not started. Batch code bm; write cheat/bm.md from a probe first (as pv did).
- Alchemist: shipped al_transmute, al_alkahest, al_solve_et_coagula (director, reviewer-passed), al_beak_mask, al_chaser,
  fl_fire, fl_blast. Parked with notes in DIRECTOR.md: fl_brine, fl_acid, al_waxed_apron, al_calcination.

## 1. Set up (about 15 minutes, mostly the cut-out build)
1. Follow the branch README: clone the game repo (`living-ink`) to /home/claude/ostium and this branch to
   /home/claude/cardart_ws; link /home/claude/cardart_cm; copy dot_cardart to /home/claude/.cardart.
2. Cut-outs are NOT in git. Build them WITHOUT effects (the traces measure the bare object):
   `cd /home/claude/cardart_cm/party/cards && NOFX=1 node rd/objcut.js <ids>` then
   `python3 rd/tools/objmeta.py /home/claude/ostium/build/emblem2/_objcut`. An empty meta.json (`{}`) must exist before
   any card loads. Build only the ids a batch needs; ids not in float_cards are hero cards with no cut-out.
   Check: trace/*.json carry w and h; they must match meta.json (all but or_entrails do).
3. Some patched copies are rebuilt by scripts: `cd CM/trace && mkdir -p or_fix ex_fix && python3 t_or_fix.py` (and
   t_or_fix2..5, t_ex__fix_glass). Two debug paths in old cards need
   `mkdir -p /tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/{orx,alw}`.
4. No Godot in the cloud: `artcheck.py` (in CM) stands in for artcheck.gd; the playtest workflow imports the art.

## 2. How we work (Cole, 2026-12-17)
- ONE drawing helper at a time (prompt: AGENT_TASK.md + its calling's cheat sheet), kept warm with SendMessage across
  batches of 8. The director (you) reviews every helper card at full size (`pairs.py <B> <ids>` = two full renders per
  image; `rv.py` adds the shipped art and the card text). Send failures back to the same helper with exact faults.
- ONE independent reviewer agent (REVIEW_BRIEF.md) grades anything the director made or changed itself, in batches,
  also kept warm. Its report decides; fix and resend until it passes.
- Ship: add `{id: "out/<B>/<id>.jpg"}` to ship_rerender.json, `python3 ship.py`, `python3 artcheck.py`, commit in
  /home/claude/ostium with a Patch-Note, pull --rebase, push, `python3 prune.py`. Commit card sources and tool changes
  to `cardart-workspace` (never renders).
- Report to Cole only on big milestones (a calling finished, something big), or when you need him.
- Move to a fresh chat when the current one gets long, after the running agents finish and everything is committed:
  a new chat has a fresh workspace, so anything not pushed is lost.

## 3. Rules added today (all in cheat/FAULTS.md and ART_METHOD.md)
- FAULTS 8, floors: a floor never ends in a hard line against the backdrop; it fades in over 60-120 px from nothing
  (surf `floorFade`, `fadeMask`; parts_or `flags` and parts_ey `floor` do it). Any full-width shape under a floor
  (a dust film, an ash strip) must sit inside the fade too: the reviewer caught two that didn't.
- FAULTS 9, rests: rig.js OLD_REST rebases old card poses for alchemist*, duelist*, oracle_augur and
  elementalist_prismatic* so reviewed cards render as drawn. New cards put `newRest: true` in those poses.
- Hero looks changed Dec 15-17. Probe sheets: `CM/rb.sh pr pr_<calling>` (cards_pr). Billman and Pursuivant are in
  rig.js (`billman`, `billman_hookman`, ..., `pursuivant_inquisitor`, ...).

## 4. State
| Calling | Redrawn and in the game (or passed) | Interim art |
|---|---|---|
| Alchemist | 89 of 116 | 0 |
| Oracle | 67 of 102 | 5 |
| Elementalist | 53 of 103 (47 of them passed but not shipped: element variants) | 10 |
| Hexweaver | 50 of 106 | 5 |
| Bulwark | 48 of 102 | 3 |
| Duelist | 47 of 102 | 0 |
| Vessel | 14 of 105 | 4 |
| Shared | 2 of 45 | 2 |
| World | 0 of 67 | 0 |
| Pursuivant, Billman | 0 of 209 | 0 |
Remaining ids per calling: run the count in DIRECTOR.md's last section, or compare data/cards.json with
ship_passed_paths.json + ship_rerender.json + ship_newids.txt (interim).

## 5. Next, in order
1. Alchemist: al_solve_et_coagula, al_transmute, al_alkahest (failed 3 times; notes in DIRECTOR.md's last section; the
   next attempt is the director's own, then the independent reviewer grades it), then the rest of the Alchemist.
2. Oracle (30 left; or_accelerate needs its old object or a new drawing), Hexweaver (51), then Vessel (87), Elementalist
   (40 + the 47 element-variant cards: render each with `<id>@<course>`), Bulwark, Duelist.
3. The interim Exhaust and curse cards (29, ship_newids.txt).
4. Shared, then world cards.
5. Pursuivant and Billman (209): spec and art briefs in the Claude Docs doc
   https://claude.ai/artifact/Jife8gwpWm3EVpqTT4bonW (tabs: Pursuivant cards, Billman cards); figures
   art/party/worlds/hero_pursuivant.js and hero_billman.js; game data on living-ink (marked wip until art lands).
   Write a cheat sheet for each new calling first (rig limits, stances, gear to hide) from a probe sheet.
