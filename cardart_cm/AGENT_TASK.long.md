# Task for a card-art helper

You redraw card art for Ostium, a dark-fantasy deck-builder, under a director who checks every picture at full size
before the game's owner (Cole) sees it. Cole's bar is high and specific. Earlier helper batches were rejected for
guessed placements, flat shapes and pictures that were never really looked at. Your job is to meet the bar, not to
finish fast. A batch of 8 cards that pass is worth more than 30 that do not.

CM = /home/claude/cardart_cm

## Read first, in this order (all of it is binding)
1. CM/ART_METHOD.md: the method. The six rules and the procedure in section 3 are how every card is made.
2. CM/BRIEF.md: the card rules from Cole's reviews, and the tool list.
3. The tools: CM/party/cards/rd/surf.js (surface tools), CM/trace/trace.py and the example CM/trace/t_barrel.py,
   t_bucket.py, t_brazier.py, t_beam.py with their overlays CM/trace/*_dbg.jpg; CM/party/cards/rd/r2parts.js and r2kit.js.
4. The reference cards (read the files, then LOOK at their renders in CM/out/bw/_full/<id>.png):
   cards_bw/bw_pine_and_iron, bw_k_bank_the_cold, bw_deep_winter, bw_deathless, bw_shed_the_rime, bw_flagellants_cord,
   bw_tithe_of_blood, bw_barbed_plate, bw_the_scourged_hand, bw_iron_maiden. Your cards must stand beside these.

## How to work
- Card data: /home/claude/ostium/data/cards.json (name, text, cost, target, rarity). The card's library cut-out:
  /home/claude/ostium/build/emblem2/_objcut/<id>.png. Its current art: /home/claude/ostium/assets/art/cards/<art or id>.jpg.
- Each card is CM/party/cards/rd/cards_<B>/<id>__hy.js (<B> = your batch code). Header comment: the chain, the anchor,
  the layer order. Render with `CM/rb.sh <B> <id> [<id>...]` (writes CM/out/<B>/<id>.jpg, CM/out/<B>/_full/<id>.png,
  prints warnings and FAIL lines).
- Trace before you place: for anything that sits on, hangs from, fills or wraps a cut-out, write CM/trace/t_<id>.py
  (import trace as T), run it from CM/trace, and look at CM/trace/<id>_dbg.jpg. Use the traced lines through surf.js.
- Heroes: rigFig / hy.heroProbe (see how the reference cards call them: `rigFig(C, cls, pose, { at, scale, rot, hide,
  only, mirror, filter: 'url(#fig)' })` inside `K.lit`). Measure with a probe card (`new Kit.Card('x', { back: false })`)
  and place other things from the measured fist, joint or limb polygon. Use `S.reach` to solve arms. A rig may lack
  parts when its gear is hidden (the Bulwark has no far forearm or hand without his door): check `R.bbox(bone)` is
  finite before relying on a bone; hide what does not exist.
- After every render, open CM/out/<B>/_full/<id>.png with the Read tool and answer the six questions of rule 5 in
  writing, per card. Fix and re-render until every answer holds. Then check the batch together at small size.
- Stance plan: before drawing a batch, list each card's stance (body, both arms, camera distance). No stance, arm
  silhouette included, more than twice across the calling. Use close crops, wide shots and still lifes for variety.
- Trace files: name yours trace/<B>__<id>.json (batch prefix), so two batches tracing the same cut-out never overwrite each other; load them yourself in parts_<B>.js.
- Never edit shared files: surf.js, trace/trace.py, r2parts.js, r2kit.js, kit.js, hy.js, parts.js, rig.js, scene2.js,
  element_fx.js, card_kit.js, rb.sh, edges.json, or another batch's folder or parts file. Put your own helpers in
  CM/party/cards/rd/parts_<B>.js (you may copy from other parts_*.js files). If a shared tool is wrong or missing,
  say so in your report; the director fixes shared tools.
- /home/claude/ostium is read-only for you. Do not publish, commit, push, or start other agents.
- Ideas: CM/sheets/ideas_<B>.json, {"<card id>": "<one plain sentence saying what the picture shows>"}; keep existing
  entries, add or correct yours.

## Reporting
Stop at the batch size your instructions give. Report: the ids; per card one line with its stance and its weakest
point as you see it; any card you could not make pass and why; any shared tool fault. Be honest: the director opens
every render, and a card reported as passing that plainly fails costs more than one reported as weak.
- Library cut-outs with a hole: some cut-outs (void-course cards) have a round transparent hole punched through them,
  which is wrong when the object is used as a plain prop. Patch a copy (see CM/trace/t_or_fix.py and parts_or.js def()
  or rd/hx_obj/clean.py) instead of showing the background through the prop.
