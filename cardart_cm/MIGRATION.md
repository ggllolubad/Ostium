## 000000. DAY CHAT, 23 Dec (from 08:20). Newer than 00000 below; read this first.
**MERGED INTO sharp-4k, 23 Dec, about 17:45 (Cole, 16:39: "ready to merge and finalize"; Bright Margin stays as it is).** Two commits on sharp-4k: hero patch baked (elementalist, prismatic, vessel and paths; without the joint rims figures_dense adds), and all 1,615 card pictures at 840 x 459 with web demo limit 560. Before the push: 46 release tests passed, art_density: cards at least 2.86 px per stage px (4K needs 2.16), reward card, album card and unlock screen looked at in 3840 x 2160. NOT done: living-ink (needs Cole's word once the art chat is finished; sharp-4k still had shops, merchant, spoils, maps and plates open at 17:35), Vulkan screenshots.
**CLOSED 23 Dec, 16:50:** Cole asked (12:53) for a review of ALL element versions of the Elementalist's cards (93 cards x 6 = 558). Four full looks (m146-m151: 90 faults, m152-m157: 49, m158/m159: 61, m160/m161: 45), then looks at whatever had changed (m162/m163: 29, m164/m165: 17, m166: none). Every version has passed a reviewer in its present state. The old block-shaped frost stamp and the loose drip marks were replaced at their source, also on 12 Vessel cards, codex_page and 7 single-picture Elementalist cards (these 20: director's look only). Export: 1,615 pictures at 840 x 459 in /home/claude/card_export (rebuild with sheets/export_final.py). NEXT: only the merge, after Cole says the art pass is finished. Next free round: m167. Builders' rules per element: sheets/brief_versions.md.
- **State, 23 Dec, midday: THE QUEUE OF 00000 IS EMPTY.** All 1,057 cards are on night_clean.txt. Rounds m129 to m141, m144, m145 (blind), m142 and m143 (all six element versions of the Elementalist) and the last blind look over all cards (m201 to m230) are filed and their rows cured.
- **Cole said yes to the merge on 23 Dec, 11:56, on condition that sharp-4k is final. It was checked and is NOT: its art/process/HANDOFF.md still has an open list. Check that file and its newest commits first.**
- **FINAL EXPORT: 840 x 459** (4K chat, passed on by Cole, 23 Dec 12:06), not 560 x 306. `python3 sheets/export_final.py` writes every picture, element versions included (1,615), from the 1120 x 612 renders to /home/claude/card_export; with <game>/assets/art/cards as argument it writes into the game (only at the merge). Trial run 23 Dec: no faults, 165 MB (the live ones: 76 MB). artcheck.py and ship_t1.py now expect 840 x 459.
  Checked in sharp-4k's code: ui_card.gd and ui_slot.gd scale the picture to fit, no change needed. Two new names need an import: el_ring_turn_frost, el_ring_turn_lightning (missing in the game today).
  In the game repo at the merge: tools/web_demo_filter.py WEB_LIMIT gets "assets/art/cards": 560, or the browser demo grows; the old generators tools/art/card_art.gd (OUT) and tools/art/cards/downscale.py still write 560 x 306.
  After the import: tests/art_density.gd, then look at a reward card, a card opened in the album and a newly unlocked card at 3840 x 2160.
- **Hold the merge until Cole says the art pass is finished** (same message).
- **Only the merge is left, and it waits for Cole's word.** Nothing goes to living-ink or main before it. On his word: (1) fetch sharp-4k, compare the hero files again (last taken over: hero_elementalist_X.js and kit_flesh3.js; nothing newer at 12:10 on 23 Dec); our local changes in dirAC.js, dirAC2.js, hex_head.js, kit_touch2.js stay; (2) `python3 sheets/rerender.py all` renders everything into out2/ and names what changed (edges shifted by less than a pixel are normal when eight cards share a browser); look at real changes; (3) ship the pictures at the size the game takes, with the new hero figures, in one go.
- **Cole answered both hero questions, 23 Dec 12:11: yes and yes. DONE on every card:** Frost's sign on the Elementalist's hem is a ring with a dot (kit_touch2.js hemRings, hero_paths_A.js glyph); the Vessel's SKIN is #ce9870 (kit_vessel.js, and the copies in parts_ve4/5/6/8, parts_vez, parts_vs2). All cards rendered again and compared: nothing else changed. Export to /home/claude/card_export is up to date.
  sharp-4k does NOT have it yet: the patch for it is sheets/hero_patch (Cole passes it on). Before the merge: check that it was applied there and both heroes baked again, else fights and cards differ.
- `livingSkin` in parts_mx.js is not used; the skin comes from the figure.
- Set-up traps of a new container: cut-outs: `ONLY=/tmp/used.txt NOFX=1 node rd/objcut_all.js <part> <parts>` (25 minutes, two processes), objmeta.py, then trace/t_or_fix*.py. Folders /tmp/bl /tmp/pp /tmp/sp must exist. The push needs the repository added to the session (add_repo, push).
- Tools: `sheets/rend.sh <B> ids` renders; `sheets/rendall.py [folders]` renders every clean card whose picture is missing or older than its source; `sheets/elvers.py` (element versions: unseen / unrendered) with `sheets/rendel.sh`; `sheets/six_v.py <tag> [skip ids]` = one sheet a card with its six versions, only what changed since the last look; `sheets/two.py` = two pictures at 1120 px; `sheets/final_full.py` = clean cards not yet looked at at 1120 px; `sheets/clean.sh`; `sheets/save.sh "message"`.
- Builders' brief: sheets/brief_day.md. At most FOUR builders and TWO reviewers at once (Cole, 23 Dec). Open small cures: sheets/day_notes.md.
- The eight self-damage pictures Cole approved keep their ideas, blood_debt_token included.
- A pre-push hook in both clones allows only cardart-workspace.

## 00000. START HERE (23 Dec, 08:20). This replaces the first message and the NIGHT QUEUE further down.
Cole moves to a new chat. Rulings, THE BAR and the limits below still hold: nothing to living-ink or main; heroes unchanged; self-harm rule; his yes for imagery changes.

**State:** 1,057 cards. 824 clean in their last blind round, 800 of these looked at by the director in the present render. 158 have a repair list. 75 older finished cards had no round. Lists: `python3 sheets/audit/state.py` (states), `sheets/night_clean.txt`, `sheets/seen.txt` (what the director looked at, by md5), `python3 sheets/final.py` (clean cards still to look at). Renders do not travel with the branch: everything in out/ must be rendered again in a new container.

**Queue**
1. **Repairs cut off by the usage limit at 05:55.** The sources may be HALF CHANGED: render each card, look, compare with its row, then go on from there or start again from the old source in sheets/bak_live/<folder>. Parts file and folder of each builder:
   - Bulwark, m118 + m119 (25), also bw_break_the_ice, bw_bleed_for_them: parts_lvb.js, LB. Common cause: his halo lies over his own arms and props.
   - Billman, m120 + m121 (23), also bm_over_the_shoulder: parts_lvm.js, LM. Front hand lost under the shoulder plate, halo haze.
   - Duelist, m122 + m123 (18), then a search of ALL sources for parts of the old female Duelist (eyes on his sleeve): parts_lvd.js, LD.
   - Elementalist, m115 (19) + m127 (3): parts_el19.js, EK (chimney_fire to chain_of_ink); parts_el20.js, EL (the rest).
   - Elementalist, m128 (6), then m116 (12): parts_el21.js, EM.
   - Elementalist, sweep over all cards for lightning like a stick man, loose frost, sharp signs: parts_el18.js, EJ. It was putting back eight cards that belonged to EK and EL.
   - Oracle, m125 (8), or_the_bone_pouch, or_read_the_bones; al_calx (wound to the upper arm, self-harm rule); ve_speak_to_all (lightning): parts_orz.js, OZ.
   - Pursuivant and others, m117 (15): parts_pvz.js, PZ. Hexweaver and World, m126 (13): parts_hxz.js, HZ.
   - Vessel and afflictions, m124 (ve, aff): parts_vez.js, VZ. Alchemist, m124 (al): parts_alz.js, AZ. aff_baths stays as it is.
   A folder or parts file that does not exist means that builder had not begun.
2. **The 75 cards without a round** (state.py names them): render with the new heroes, blind rounds m129 and m130.
3. **New belt slip of the Elementalist** (dirAC.js line 471): render ALL his cards again, all versions. Review saw only two of the six element versions of most cards: look at the other four.
4. Blind round for every heavy repair, my full-size look for the rest, `final.py` empty.
5. Bulwark, Billman and Duelist clean cards were looked at 780 px wide only (four.py): look at 1120.
6. Before the merge: take over newer figures from sharp-4k, render everything again, last blind look over all 1,057; ship once, on Cole's word.

**How it runs:** next free round m129; `blind.py` (skips pictures that have no render: check its count), reviewer orders `review_night.md`, `file_round.py mNN`, builder brief `brief_night_fix.md`. Two CPU cores: about eight builders is the most that helps. Usage: the night's 12 builders and 4 reviewers at high effort used up the weekly limit; ask Cole how much to spend.
**Told to Cole on 23 Dec:** Mend the Seals, Tithe of Blood, Calx (self-harm rule), Keelhaul.

# Card-art redraw: start a new chat here (updated 2026-12-22, 23:10)

## Paste this as the first message of the new chat
> Continue the Ostium card art through the night: work without stopping until 8:00 a.m. Pacific, and do not wait for me. Set up the workspace from the `cardart-workspace` branch of ggllolubad/ostium (its README.md), then read cardart_cm/MIGRATION.md down to the end of section 0000 and the last 50 lines of cardart_cm/sheets/for_cole.md, and follow its NIGHT QUEUE.
> I have plenty of usage: run four builders at once and independent reviewers, all kept warm with SendMessage; look at every card full size before it counts as finished. Push nothing to living-ink: finished cards go on the clean lists, sources and tools go to `cardart-workspace` after every round. Decide yourself; write questions for me into sheets/for_cole.md. Report at 8:00, or earlier only if everything is finished or blocked.

## NIGHT QUEUE (in this order; four builders, so four lines run side by side)
1. **Line A, Elementalist:** first the causes, once each, before any single card: the halo drawn inside the figure (m50 A), the black clot under his nose facing right (m53 A), poison as a smooth tube (m53 B), water and shadow as cloth (m53 C), white hole in splashes (m50 D). Then `m53_repairs.md` + `el_A_look2.md` (group A; first the chain-like vine of Bright Margin void and the masts of Clouded Eye), `m50_repairs.md` (group B), then groups C and D of `el_pictures.md` (20 cards), then `el_repairs.md` (61). Seven versions a card.
2. **Line B, Vessel:** his arms, girdle, thumb and sleeve stub at the source first, then `ve_pictures.md` groups A to H (85), `ve_repairs.md` (18). Brief: `brief_ve.md`.
3. **Line C, Oracle, then Alchemist:** her arms at the source first (`or_repairs.md` says how), then `or_pictures.md` A to C (30), `or_repairs.md` (72), `al_pictures.md` (20), `al_repairs4.md` (45).
4. **Line D, World and Shared:** `wo_pictures.md` (60, a world at a time), `sh_pictures.md` (49).
5. **Between them, small jobs, first of all `last_round.md`** (62 cards drawn, not yet reviewed), `m54_repairs.md` (5 left; m52 is otherwise done), al_quicklime (`bw_scourge.md`, last line), `m51_repairs.md` (13 Pursuivant), `newhero_look.md`, `pv_repairs.md` from pv_incendiary_quarrel to the end (31; pv_witness_against_it and pv_cleansing_flame are done), `hx_repairs.md` "ALL (after m38)", `hx_live.md` ROUND 2, live_repairs 9, 11, 15, 18, 21, 24, blank backgrounds.
6. **When the lists are empty:** render every finished card with the new heroes, look at each (`newhero_look.md`), then a last blind look over all 1,057.
**Older Oracle and exhaust cards** pin patched cut-outs from trace/or_fix and trace/ex_fix, which are not on the branch: rebuild the cut-outs they name (README, objcut.js), then trace/t_or_fix.py and AFTER it t_or_entrails.py; a card without its cut-out renders with a hole, so look before judging it.
A builder takes 8 to 10 cards a round and its own parts file; retire it near 600,000 tokens and start a fresh one with the same brief. Copy `brief_ve.md` for a hero without a brief.
**Staying awake:** never end a turn while no helper is running. Before a turn ends with helpers at work, set a check-in in this chat for 25 minutes later (send_later), so a lost message cannot stop the night. Save the branch after every round. The container may be lost: only what is on the branch survives (renders do not travel).
**Limits of the night:** no push to living-ink or main; no change to heroes; a picture that would need Cole's yes is written down in for_cole.md and skipped.

## Ruling
> **RULING (Cole, 2026-12-22 07:48). This replaces every content ban written in the night of 12-21/22.**
> - The foes MAY be hurt: shot, cut, bled, burned, frozen, killed, sick. Morbid and gory is fine.
> - The one thing to avoid is a picture that reads as slavery or a hanging (a possible dog whistle, because the foes are black hooded figures): a foe in a noose or on a gallows, led or tied by a
>   rope, cord or chain, shackled or collared, whipped, or branded. Find another picture for those cards. A noose or gallows with nobody in it is acceptable to him.
> - The 35 restaged cards in the game stay as they are. Card names stay unless he says so (Noose is now Snare).
> - Anything else that seems doubtful (gas, executions, witch-hunt themes): draw it as the card asks and mention it to him. Never restage a passed card without asking.
> - Not affected: crude shapes, real hate symbols, and all drawing-quality faults.

## Later rulings of the same night (full text in sheets/for_cole.md)
- **Backgrounds:** every card gets a real drawn place behind it, old ones too (`sheets/blank_bg.txt`, 112).
- **Self-harm:** the session's own limit: no picture of a hero cutting, piercing or burning himself, or of fresh wounds he made. Cole's standing rule for it (21:53): keep the card's idea and its blood, take the act away from the hero; the injury is from the fight, a foe, or unclear.
  Do it without asking, tell him which cards. Never straight cuts, nothing on the inner forearm. A picture where nothing says self-inflicted (Bleed for Them) is fine. Say plainly what a limit is and where it comes from; never call it a choice about his game.
- **Imagery:** raise only what an ordinary player would see unprompted or what he ruled out by name. "Defenceless foe with raised hands" is far-fetched to him: no weapon rule.
- **Hexweaver:** face A2 is approved for everywhere. Here: her cards only. Her in-game figure, three paths, portraits and cover are the OTHER chat's work (sheets/hexface/install/INSTALL.md); do not touch the heroes here.
- Judgment is mine on the rest: Witness Against It, Auto-da-fe, Blood Feather get the new pictures; Under Oath, Line Them Up, Clean Copy, Censer, Borrowed Strength, Stolen Hour keep theirs.
- **The eight redrawn self-damage cards are APPROVED (Cole, 22:45)** (Blood Offering, Blood Pact, Crow Skull, Old Wounds, Pricked Thumb, Blood Debt, Cleansing Flame, Blood Feather): blood sacrifice reads, the act is not shown. Keep the pictures; mend only the drawing faults of m50. They are the model for later cards of this kind.

## THE BAR (Cole, 2026-12-22, 19:47). Replaces every softer reading of "A-"
> "I want little to no comment of criticism on any of the art in the game." A- means the only remarks left are matters of taste or finish: a hue that might differ, how one part of a garment looks, an item that may not suit this character best.
> It does NOT allow missing limbs, "or even smaller issues than that".
- So these are all BELOW A-, however good the rest is: a limb, joint, neck, grip or strap that does not work; a hand not really holding; a contact point hidden or unclear; a foe or prop that reads as something else, or only on close study;
  something floating, clipped by the frame or merged; a wrong scale or depth; an effect without its cause; a name that needs its text to be understood.
- "A- (just)" does not exist. If the weakest point is one of those, the card goes back.
- **Permission:** graphical and quality faults may be redrawn on ANY card, live or not, without asking. Only redraws for IMAGERY concerns (how a picture might be taken) need his yes.

## THE PLAN (agreed with Cole, 2026-12-22, 19:51: "I trust your judgment in how to progress with finishing and assessing all of the cards")
1. Bulwark refresh: all 53 graded again at THE BAR by a fresh reviewer; repair, push together. If more than about half need real repairs, tell Cole that number before going on.
2. (Confirmed by Cole at 20:00 after the Bulwark check: 38 of 53 below THE BAR.) Draw the 389 never-redrawn (Duelist 54, Hexweaver 51, Vessel 85+, World 60+, Elementalist 40, Oracle 30, shared and the rest) at THE BAR; the reviewer works through the 668 redone cards alongside -> sheets/audit_bar.tsv (id, class, faults).
3. Serious faults (missing limb, broken neck) are fixed as they turn up and ship with the next group; imagery concerns go to Cole first.
4. Repair the rest from the list; last look across all 1,057.

## 0000. Where it stands (22:20)
**PRE-RELEASE (Cole, 22:33): push nothing to living-ink.** Cards and the art team's branch `sharp-4k` are finished separately and merged together, on his word. Finished cards go on the clean lists; their sources live on this branch.
**NEW HEROES (Cole, 22:22):** every card shows the nine redrawn heroes of `sharp-4k`. They are installed here (party/*.js, party/worlds/*.js are real files; our few changes are listed in sheets/for_cole.md, 22:22). Before the merge: fetch sharp-4k again, take over newer figures, render EVERY card anew (the live ones too), look at each. First full render: out/n4/<hero> (script in this section's spirit: render_all.js per cards_<hero> folder), check not begun at 22:35.
**Live:** Bulwark, Billman, Duelist complete; 45 more repaired older cards (group 3, build 51259903870 passed). 1,057 cards, 0 faults in artcheck.
**Clean, not shipped:** `sheets/live_clean.txt` (older cards), `sheets/hx_clean.txt`, `sheets/hx_wait_face.txt` (hers; face A2 is in now: look, then clean). Their renders did not travel: render again before shipping.
**Picture tables, all decided:** el, ve, or, al, sh (shared, afflictions, tokens), wo (world). Nothing is left without a picture.
**State of the last helpers of the old chat:** all finished and saved; nothing was half done.
**The new Duelist is a bearded man** (pony tail, red sash). Old hand-drawn close-ups show a woman: mend them.
**At the end:** renders again for the shared cleaver and hand; last look over all 1,057.
**How a round goes:** builder reports -> I look at every card full size (`sheets/two.py`) -> `sheets/audit/blind.py mNN B:id ...` (next free: m55) -> strict reviewer who saw no source -> faults to the builder -> clean ids to live_clean -> ship about 40 to 60 at once (steps: README, `ship.py`, `mkimport.py`, `artcheck.py`, Patch-Note trailer, push to living-ink, both builds must pass).
**Do not:** let helpers write through symlinks into the game repo; edit party/dirAC2.js as if it were the game's (here it is a real file with the new head).

### Before that
- **2026-12-22, 19:00: THE BILLMAN IS FINISHED.** All 104 cards live (C to F in bd74c980, G to J in the next art commit), every one A- or better from the blind reviewer. Every card in the game has art.
- **USAGE (Cole, 2026-12-22, 17:36): he has a lot of usage now and wants more builders at once, same quality.** What worked: three builders with 8 cards each side by side (15 minutes), one reviewer on all of it, one round of named
  faults to all three at once (4 minutes), then a last look. Each builder gets its own parts file and renders only its own ids (sheets/brief_bm.md, point 3). Four builders should also fit (2 CPU cores were idle most of the time).
- **NEXT: the Bulwark's 51 never-redrawn cards: every picture is decided in sheets/bw_pictures.md** (5 groups; split it 8 cards a builder). Copy sheets/brief_bm.md to brief_bw.md and change the cheat sheet, passed cards and folder
  (cards_bw, out/bw). Then Duelist 54, Hexweaver 51, Vessel 87, Elementalist 40, Oracle 30, Alchemist 20, Shared 40, World 67: write one picture table a calling first, the same way (sheets/interim_t1.json has the ids).
- Roughly half of the first drafts passed; nearly all the rest passed after one or two rounds of named faults. The faults that cost most: the hero behind a lower, bent figure (FAULTS 11); a strap or loose scrap on the hook; the break not shown at the
  blade; things of the wrong century (light bulbs, T-shirts, wine bottles, round green helmets, ball pins); repairs that make a new fault beside the old one.
- Guard Stance and Triage were repainted with Cole's yes (2026-12-22, 19:00): both stand side by side; Triage in a field infirmary (B5.infirmaryTent). No open questions. A hand-built tube arm failed: use the rig's own arm (al_triage).
- Not done: the blind comparison of the Billman's cards with the rest (the reviewer had one to three shipped cards of other callings mixed into most sets: they graded the same, A- to A).
- parts_bm2 to parts_bm7.js: helpers of this session, listed in cheat/bm.md. sheets/ship list: done.py out/bm <ids>, ship.py <ids>, mkimport.py, artcheck.py.

### Older notes
- DONE and live: every redone card of all nine callings but the Billman. sheets/audit/QUEUE.tsv is empty. Everything graded A- or better by the reviewer.
- Changed by Cole today: Noose is Snare; Iron Collar is Confessional (new picture); Witch's Bridle is a horse's bridle; four books turned to face the one who writes.
- 2026-12-22 afternoon (his answers: sheets/for_cole.md). LIVE in c2585f8d: all ~440 never-redrawn cards re-rendered with foe2 (hooded foe with arms: party/cards/rd/foe2.js, `C.foe2 = true` or
  env FOE2=1), current hero looks and the new ice (elem.js frost = parts_el2.frostHit); rivulet = parts_ve3.drip; no cord or chain round a foe (hy_objects `bind` throws the object instead);
  dial; four names. They are INTERIM: list in sheets/interim_t1.json, render `FOE2=1 rb.sh t1 <id>[@course]` (cards_t1 is a link to rd/cards), ship with sheets/ship_t1.py.
- `sheets/rediff.py <tag> <id>[@course]...` re-renders redone cards from their own folder and makes before/after sheets /tmp/pp/<tag>_N.jpg.
- Cut-outs: a missing one stops a whole objcut.js call: build one id per call. About 35 hero cards have none and need none.
- el_ward_sigil: the source in cards_el draws an OLDER picture than the live one: do not re-render it.
- 2026-12-22 evening: the fix round is DONE and live (ac007c14), 26 cards. TOUCH-UPS ARE FINISHED. sheets/fix_round.md is history.
- BILLMAN: batches A and B (20 cards) are live. NEXT: batch C (10), then D to J: 84 left. Pictures, places, shots and sides of all 104 are decided in sheets/bm_pictures.md; rig, bill, helpers and the
  reviewer's lessons are in cheat/bm.md; code in parts_bm.js (BM.man, BM.bill, putWith, clothPeak, grapnel). First pass of B: 7 of 10 at A- after the lessons of A; one round of named faults finished both.
  A fresh helper starts at C (the A/B helper ended at 500k tokens). Two batches per helper. Brief for it: the prompt pattern in "Brief to copy" plus "read cheat/bm.md whole; do batch C of bm_pictures.md".
- AFTER the Billman: a blind comparison of his cards with the rest, then the ~440 never-redrawn cards (sheets/interim_t1.json; Vessel 87, World 67, Duelist 55, Bulwark 51, Hexweaver 51, Shared 41, Elementalist 40, Oracle 30, Alchemist 20).
- View six at a time: sheets/view.py <tag> B:id ... -> /tmp/pp/<tag>_N.jpg. Sleep in short steps while a helper draws: a finished helper does not always end a long sleep.
- (Settled 2026-12-22: repainted.) al_triage (passed, live) has a man leaning over a seated, hunched man from behind (the reviewer calls it crude under FAULTS 11): not restaged without asking.
- What works: the director writes a two-line picture with a real PLACE; the helper draws at once, no plan step; the director looks at every card full size; the reviewer grades blind;
  one round of named faults; ship. 10-15 cards a batch, two batches per helper (about 650k tokens), then a fresh helper with the same short brief. Two helpers on different callings can
  run side by side if each has its own parts file. About 75% pass first time.
- Brief to copy for a helper: read AGENT_TASK.md (skip its plan step), FAULTS.md (ruling, 11 to 13), the calling's cheat sheet, API_shared.md, three passed cards; new helpers in a NEW
  parts file; no shipping or committing; check at full size and at 117 px; report once.
- Look: `sheets/mix.py code:id ...` -> /tmp/pp/m_N.jpg; element versions `sheets/versions.py <ids>` -> /tmp/pp/v_<id>.jpg. Blind set: `sheets/audit/blind.py <round> code:id ... G:id`.
  Before and after against any commit: `sheets/ba.py` (edit its lists).
- Ship: done.py out/<B> ids; ship.py ids (ALWAYS name ids); mkimport.py; artcheck.py; commit with Patch-Note; push; prune.py. A name change: data/cards.json, data/audio_events.json (desc),
  docs/design/names/renames_round3.csv, then tools/content/check_data.py.
- Attuned Elementalist cards (cat "attuned"): plain file (= fire) + six versions.
- BUILDS: a push while one is queued cancels the queued one. tests/settings_test.gd ("and comes to rest where it started") failed once on timing, not because of art.
- Newest tools: parts_x1/x2 (crane, horses, pool, lane), parts_bw3/bw4, parts_du3/du4, parts_hx3, parts_or3 (books on a desk, sleeves with hands), parts_pv3 (confessional, horse, writs),
  parts_ve3 (drips, ice crust, slag). `ang` in parts_bw.js is radians, `U.ang` in parts_du2.js degrees.
- Question that catches most faults: "what animal, plant, tool, body part or sign could this effect be?"

## 000. Next step (2026-12-21, 20:00, end of session 6)
- The Pursuivant has nothing below B+ (28 cards keep one named fault each). Left in QUEUE.tsv: 124 at B or C (Alchemist 33,
  Elementalist 35, Bulwark 22, Vessel 12, Oracle 8, Duelist 7, Hexweaver 6, shared 1) and 193 at B+ with one named fault.
- Last 22 Pursuivant repairs, graded blind: 8 A, 11 A-, 3 B+. Pace: about 12 cards in 45 minutes with one helper.
- NEXT: Alchemist C and B cards (fresh helper: AGENT_TASK.md, cheat/al.md, cheat/pv.md sections 8-11 for the shared look, FAULTS.md), then
  Bulwark, Vessel, Elementalist (22 of its 35 are among the 45 unshipped redraws), Oracle, Duelist, Hexweaver; then every B+ fault.
  The new tools live in parts_pv.js: load them from another calling's card with require('../parts_pv').
- Batch recipe: 10-13 cards per message, each with its queue fault AND a one-line picture idea; no two cards in a batch share a setting;
  director looks at pairs.py output; `python3 sheets/audit/done.py out/<B> <ids>`; ship.py; artcheck.py; commit; push; reviewer grades.
- Sessions restart without warning: push cardart-workspace after every batch. Read a restarted helper's files before redoing anything.
- Files kept only on disk (rebuild if missing): build/emblem2/_objcut (NOFX objcut.js, ids checked against float_cards first, or one bad id
  stops the rest), trace/or_fix (or_entrails needs its mirrored basin: see cheat/pv.md).

## 00. NOW (2026-12-21 evening): the consistency pass. Read this before section 0
- RULE (Cole, 2026-12-21): NO new redraws (the Billman included) until every card already redone is finalized at one consistent quality.
- RULING (Cole, 2026-12-21): the new hooded foe is on every card. It is the default in hy.foe / hy.foeAt (FOE=plain draws the old one);
  parts_pv `cloak` + `sleeve` are for a foe with its own pose. Shipped on 236 cards (living-ink 7ae2b1cd).
- Work list: sheets/audit/QUEUE.tsv (calling, card, grade, fault). Bar: nothing below B+, and every B+ with a named fault fixed. Remove a
  row when its fix ships. All grades: sheets/audit/grades_2026-12-21.json.
- Loop that works: helper repairs about 12 cards against their named faults -> director looks at every one full size -> reviewer grades
  them blind with 4-8 anchors -> ship. Twelve repairs moved from B to A-/A this way.
- Tools: parts_pv `bow3`/`bowman` (readable crossbow: use on every grey-knot bow), `cloak`, `sleeve`, `flames`, `smokeMass`, waterSheet;
  sheets/before_after.py (shipped against new, four per sheet); bulk renders six cards per browser (a crash loses little).
- Only ship ids that are in the redone set (grades file). Other ids have half-finished sources in cards_*: rendering those changes heroes
  and pictures nobody reviewed.
- Not renderable: or_accelerate, bw_shed_the_rime (cut-outs missing), or_small_hours, or_stroke_of_twelve (chestClock is empty).
- 45 Elementalist redraws never shipped (each needs six element versions, <art>_<element>.jpg); 25 grade below B+: repair first, then make
  the versions (only 4 card files take a course today). knell and or_bind were held back by a ship.py bug, now fixed.
- Hand-drawn plain foes still to convert: pv_brand, pv_stripped_bare, pv_pitch_soaked_bolt, pv_silence_the_caster, or_collapse;
  eyes-in-the-dark hoods: bw_k_come_on_then, bw_undying_watch, bw_last_ditch, bw_draw_their_eyes, bw_the_long_night, pv_siege_engine.

## 0. Latest (2026-12-21, end of session 6)
- PURSUIVANT COMPLETE: 105 of 105 in the game (living-ink). Billman 0 of 104: START HERE, batch code bm.
- Session 6: batches 11-13 (25 cards). First pass 1/8, 5/8, 6/10 (incl. burn_the_book's third try); all passed by attempt 4.
- Cole (2026-12-21): when a calling is finished, compare it against the other redrawn art and touch up whatever falls short.
  Method: a BLIND review by the independent reviewer (shuffled numbered sheets of new cards, older cards of the calling and
  other callings, Ironbound included; key kept from it). Result: new Pursuivant 3.70, older Pursuivant 3.22, other callings
  2.99 (A = 4.0). Every fault it named is in sheets/blind_review_2026-12-21.md: the list for the final look-back pass
  (6 C, 17 B, only a sample of each calling was graded). Do the same when the Billman is finished.
- What lifted the grade (put these in every plan): real settings instead of rays and cloud; foes with hoods, folds, hands and
  firelight (parts_pv `sleeve`, hooded back views); weapons side-on or top-down, never edge-on; hands ONLY from hero rigs
  (drawn hands always failed); no stock burst; never hide a rig part under a painted patch (clip or skip the run).
- New parts_pv helpers worth copying to parts_bm: flames, fleck, halo, coalBed, smokeMass, sleeve, waterSheet/dropsArc.
- Billman step 0 (fresh helper): read newcall/billman_cards.md for the batch's cards only, probe the rig, write cheat/bm.md
  (sides, joints, reach, how to hide gear, bill head hook/blade/beak/spike positions, bill side-on states) and
  sheets/stance_bm.txt. The probe sheet with four rigs in one picture shows the last three partly faded: probe one rig per
  card and check whether two Billman rigs in one card share gradient ids before planning any company card with two of them.
- Billman watch-list: most cards are "bill + one or two foes", so layouts will repeat. Plan all 104 stances in one table
  first (camera, side, distance, who is in frame). His companions vary (Bulwark, Duelist, Pursuivant, Vessel, Hexweaver).
  Pull = hook in the foe with the foe off balance; push = butt or flat; Breaker = plates and shields visibly breaking.
- Setup facts: `export NODE_PATH=$(npm root -g)` before rendering; build/emblem2/_objcut/meta.json must exist (`{}`);
  no cut-outs were needed for the Pursuivant. /home/claude/.cardart may be blocked by the session's rules: nothing needs it,
  read the same files in /home/claude/cardart_ws/dot_cardart. Check the toolchain by re-rendering one shipped card:
  the picture must match the shipped jpg exactly.
- The session 6 helper ended near 740k tokens after 3 batches: use a fresh one.

## 0a. Session 5 (2026-12-18)
- Session 5 shipped batches 9 and 10 (16 cards; living-ink 71f3546a). Pursuivant 80 of 105; Billman 0 of 104.
  First pass 3/8 (b9), 2/8 (b10); every card passed by attempt 3.
- Next pv batch 11 (data/cards.json order, no art yet): pv_burning_quarrel pv_ash_on_the_wind pv_smoke_the_witch
  pv_torch_the_rafters pv_blessed_font pv_pyre_watch pv_pyre_of_the_damned pv_trial_by_water (25 left).
  Watch: pyre_watch / pyre_of_the_damned must not repeat auto_da_fe or heretics_stake; trial_by_water vs
  ordeal_by_water (DUNK); blessed_font vs under_oath; burning_quarrel vs incendiary/kindling/lantern quarrels.
- Batch 10 codes (1 each): SLOSH SOW BRAND POUR HIGH IMPACT; FLOOR now 2/2. New pv standards in parts_pv.js +
  cheat/pv.md: waterDrop/waterSheet/dropsArc/splashSmall (water: round drops, no dark outline, sheet tears into drops),
  steamSoft (no outlines, irregular rising bursts), strawHeap, faggot (side-on), chainLinks/catenary, charm2, darkFoe,
  wardSkin/wardGutter. Batch 10 faults: ribbon water, shard drops, chopstick bolt, barrel fists, merged foes,
  popcorn steam, fishbone steam.
- The session 5 helper ended near 700k tokens after 2 batches with fix rounds: start a fresh helper each session
  (AGENT_TASK.md + cheat/pv.md + gallery/INDEX.md); swap chats every ~2 batches.

## 0b. Session 5, batch 9
- Batch 9 shipped (living-ink 17d49423): no_sanctuary, stripped_bare, silence_the_caster, witness_against_it,
  auto_da_fe, pursuivants_writ, book_of_names, incendiary_quarrel. First pass 3/8; all passed by attempt 3
  (silence_the_caster took 3).
- New codes used (1 each): TEAR PULL CLAMP STAND HOLD-UP->PROCLAIM SHIELD; objects: wide square scene, floating book.
- New faults (cheat/pv.md s7 + gallery): gingerbread poppets, sock mail, grill/robot bridle (box heads: hoods must
  be soft cloth, bands thin), thumb witnesses (cowls need peaks + shoulders), cookie faggots (draw bundles side-on).
- Workspace path note: README's layout is required (game repo at /home/claude/ostium on living-ink, this branch at
  /home/claude/cardart_ws). Cloning this branch to /home/claude/ostium first breaks the party/ symlinks.

## 0. Session 4 notes (2026-12-18, end of session 4)
- Session 4 shipped Pursuivant batches 6, 7, 8 (24 cards; living-ink 44426700). Pursuivant 64 of 105; Billman 0 of 104.
- Next pv batch 9 (data/cards.json order, no art yet): pv_no_sanctuary pv_stripped_bare pv_silence_the_caster
  pv_witness_against_it pv_auto_da_fe pv_pursuivants_writ pv_book_of_names pv_incendiary_quarrel (41 left).
- Stance codes FULL (2/2): ACCUSE CLOSE CLOSE-MECH CROUCH FG-CROP FIRE FLIGHT FOE-SIDE HIP KICK KNEEL LOAD LOW RAISE
  RECOIL SIT SPAN; pavise cards used up (3). New codes still open: LEVER BENCH PORT HAUL STARE DUNK DOWNSHOT PRESS PIN
  (1 each), OBJECT (no two share a layout; 10 object cards so far, layouts in plan_pv.md). Free codes are getting
  scarce: plan wide shots, still lifes with a story beat, foe-side cameras, company cards.
- Session 4 worked well: ONE helper kept warm across 3 batches (plan -> blockouts -> director approves with per-card
  notes -> draw -> full-size review -> fix rounds). First-pass rate 3/8, 5/8, 4/8; every card passed by attempt 3.
  The independent reviewer was not needed (the director drew nothing). New parts_pv helpers: xbow (hand-drawn bow
  with cant/bend/loosed string), xstring, drum (gear-case), claw, goatLever, wardShell. Recurring faults (all in
  cheat/pv.md section 7 + gallery/): props reading as other things (key-lever, loaf cushion, hilt poppet, cookie coals,
  skull writ, slab book), hands meeting fist-to-fist, the rig's elbow-cop spikes in close crops, edge-on rig bows.
- GitHub: the repo now redirects to ggllolubad/Ostium (pushes to the old URL still work).
- PRIORITY (Cole): the Pursuivant and Billman cards (no art) come first.
- Learning loop (Cole): AGENT_TASK "plan -> approve -> draw -> self-review". The helper sends plans plus blockouts; the
  director approves or redirects before drawing, then reviews every render at full size. Every rejection goes into
  cheat/FAULTS.md (or the calling's cheat sheet) + gallery/ (crop + one line); every fix that works goes into a shared
  tool (fx_common.js) or the calling's parts file; every attempt goes into sheets/firstpass.tsv. Pursuivant first-attempt
  pass rate went from 1/8 (batch 1) to 8/8 (batch 5).
- RULE (Cole): a card past 8 attempts goes to Cole with its render and open faults; he clears it or says continue.
- Pursuivant: cheat/pv.md is a standalone guide (rig, crossbow, foes, objects, pitfalls, every rejection). parts_pv.js
  holds aim(), bow states, pavise drop, foeArm, bolt, burntPage, bookOpen, rubbleWall, hero free:true (prone).
  sheets/stance_pv.txt has the counts; full (2 of 2): FIRE, HIP, KNEEL, CROUCH, SPAN, CLOSE, FOE-SIDE, FG-CROP; pavise
  cards are at 3, no more. Next: the next 8 pv ids in data/cards.json order with no art (65 left).
- Billman: not started. Batch code bm. Step 0: probe rb.sh pr pr_billman and write cheat/bm.md as pv did; spec in
  newcall/design.md (look) and newcall/billman_cards.md; each card's brief is its `note` in data/cards.json.
- Alchemist: parked with notes in DIRECTOR.md: fl_brine, fl_acid, al_waxed_apron, al_calcination (+18 not started).
- A fresh helper: give it AGENT_TASK.md + cheat/pv.md (or bm.md) + gallery/INDEX.md; it needs nothing from this chat.

## 1. Set up (about 15 minutes, mostly the cut-out build)
1. Follow the branch README: clone the game repo (`living-ink`) to /home/claude/ostium and this branch to
   /home/claude/cardart_ws; link /home/claude/cardart_cm; (dot_cardart can be read in place).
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
- RULE (Cole, 2026-12-17): the director decides when the swap is optimal (a batch boundary, everything shipped and
  pushed, context getting long). Then: update section 0 of this file (state, next batch ids, lessons), refresh the
  paste-prompt at the top if it changed, commit + push cardart-workspace, and tell Cole "swap now" with the paste-prompt.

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
| Pursuivant | 105 of 105 | 0 |
| Billman | 0 of 104 | 0 |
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
