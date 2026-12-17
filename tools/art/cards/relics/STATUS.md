# Relic icon pass: state and how to resume

Owner rulings (Cole, 2026-12-16): draw all 79 new relics in the Claude Doc "Ostium relics: the new set"
(https://claude.ai/artifact/7Zbhvh1pr5EQsdapR6keEs) at the Ironbound card bar, then redo the 24 old relic icons to match.
The director may change any look line that breaks a house rule and lists each change (RELICS.md "Look change").
An independent reviewer grades each batch until every relic is A-; Cole then sees one sheet per batch; icons are
committed to living-ink only after he passes that sheet.

## Pipeline
- Staging: /home/claude/stage holds symlinks to art/party/* plus `cards` -> tools/art/cards (node needs
  NODE_PRESERVE_SYMLINKS=1 and --preserve-symlinks --preserve-symlinks-main). Recreate with:
  `mkdir -p /home/claude/stage && cd /home/claude/stage && for f in /home/claude/ostium/art/party/*; do ln -sf "$f" .; done && rm -f cards && ln -s /home/claude/ostium/tools/art/cards cards`
- /home/claude/rl.sh [ids]: rl_build.js (SVG, object only, padded canvas) -> rl_grade.py (cut out, grade, frame, shadow,
  512 master + 128 game copy) into /tmp/rl/outN. Sheets: rl_sheet.py. Reviewer brief template: REVIEW_RELICS.md.
- Helpers read HELPER_BRIEF.md, FAULTS.md (every recurring rejection), RELICS.md, TOOLS.md.
- Batch files: rl_defs_hoard.js (batch 1), rl_defs_b2.js (batch 2), rl_defs_b<N>.js for later batches.

## State (2026-12-17, evening)
- Batch 1 (rl_defs_hoard.js): ALL 8 cleared at A- (token last, r15). Sheet sent to Cole (relics_batch1_hoard.png); awaiting his pass before commit.
  Look changes laid as suggestions in the Claude Doc (signet silver, token turned, wick pricket, astrolabe disc, Figurehead's Eye -> Hand rename).
- Batch 2 (rl_defs_b2.js): ALL 8 cleared (weathervane last, b2r11). Sheet sent to Cole (relics_batch2_hoard.png); arm-ring look change laid as a doc suggestion.
- Batch 3 (rl_defs_b3.js): round 2 review running.
- Batch 4 (rl_defs_b4.js): being drawn.
- Batches 5-10 (47 relics) not started. Delivery sheets: /tmp/rl/deliver/. Old 24 redo not started. Nothing committed.
- Review findings per round: /tmp/rl/review/*_findings.md. rl_build loads each batch file on its own (a half-saved file only warns).

## 2026-12-17 late
- Batches 1-2: cleared, sheets sent to Cole (awaiting his pass).
- Batch 3: ALL 8 CLEARED; sheet relics_batch3.png sent; doc suggestions for lens, candle, penny.
- Batch 4: ALL 8 CLEARED; sheet relics_batch4.png sent to Cole; doc suggestions laid for the dish and bridle look changes.
- Batch 5 (rl_defs_b5.js): hangman's knot cleared; the other seven in review round 2.
- Batch 6: ALL 8 CLEARED; sheet relics_batch6.png sent.
- Batch 8: ALL 8 CLEARED; sheet sent. Batch 7: ALL 8 CLEARED; sheet sent.
- Batches 9-10 not started.

## 2026-12-17 end of day
- ALL 79 new relics cleared at A- by the independent reviewer. Delivery sheets /tmp/rl/deliver/relics_batch1_hoard.png, relics_batch2_hoard.png, relics_batch3..10.png sent to Cole. Look changes laid as suggestions in the doc.
- PASSED by Cole 2026-12-17; 79 icons (128 px) on living-ink. 14 were first saved under the rl_defs ids and renamed to the game ids in the follow-up commit (map in TOOLS.md). Every relic in data/run.json now has an icon.
- Then: redo the existing 24 relic icons to this bar.
- Masters (512 + 128/) and delivery sheets copied to /home/claude/rl_masters/ (outside /tmp). The defs regenerate every master via /home/claude/rl.sh.

## Queued (2026-12-17)
- When a helper slot frees (max 3): launch a helper on /tmp/rl/redo5_brief.md (figurehead eye, gold signet, witch bottle face, skull lamp, gold teeth), then review, sheet to Cole, commit with a Patch-Note on pass.
- Old-24 redo running: rl_defs_old1.js, old2, old3 (helpers told of the loosened gold/eye rules).

## 2026-12-17: old 24 and the five redos
- Cleared at A- and sent to Cole for a pass. These are 21 of the old 24: drowned_lantern, tidestone, saints_finger, reliquary, salt_crown, hooked_heart, bell_clapper, hourglass, pilgrim_badge, black_pearl, censer_chain, anchor_link, smoked_glass, eel_skin, thurible, barbed_rosary, door_wedge, tithe_box, whetstone_psalter, warding_salt and beggars_bowl.
- Also cleared: the five reverted redraws (charnel_lamp, witch_bottle, drowned_signet, figurehead_eye, gamblers_teeth).
- KEEP OLD: kraken_beak, knotted_cord and mourning_veil. They were still C+ after 6 to 8 rounds, so the final review kept the in-game icons. Their defs stay in old1/2/3 for a future attempt.
- Sheets: /home/claude/rl_masters/deliver (copied from /tmp/rl/deliver). No new icons are copied into assets until Cole passes them.
