> **New chat? Read MIGRATION.md first.** It supersedes the setup and state below (2026-12-17).

# Card-art redraw: handoff (2026-12-17)

## Where everything is
- **New session?** First set up the workspace from the `cardart-workspace` branch (its README.md): clone it to
  /home/claude/cardart_ws and link /home/claude/cardart_cm to its cardart_cm folder. Object cut-outs are rebuilt with
  `NOFX=1 node rd/objcut.js` from CM/party/cards, then rd/tools/objmeta.py (not in git; see the README).
- **Workspace (CM): `/home/claude/cardart_cm`.** It moved here on Dec 17 from the old session scratchpad; the old
  path is a symlink to it, and every script's paths were updated. Backups of older tool versions:
  `/home/claude/.cardart/backup/`.
- **Read first:**
  - `CM/AGENT_TASK.md`: the helper's task.
  - `CM/ART_METHOD.md` (the same as the repo's `art/process/ART_METHOD.md`).
  - `CM/DIRECTOR.md`: policy, queue and history.
  - `CM/cheat/FAULTS.md` and `CM/cheat/<calling>.md`.
  - The repo's `art/START_HERE.md` for the whole art process.
- **Rendering:**
  - Card files: `CM/party/cards/rd/cards_<batch>/<id>__hy.js`.
  - Render with `CM/rb.sh <batch> <id>...`, which writes `CM/out/<batch>/_full/<id>.png`.
- **Shipping:**
  1. `python3 CM/ship.py`
  2. `godot --headless --import`
  3. `artcheck.gd`
  4. Commit with a `Patch-Note:` and push.
  5. `python3 CM/prune.py`, which deletes the big renders of shipped cards.

## State
352 of 1,057 cards have been redrawn, reviewed and shipped. The rest show older art.

| Calling | Redrawn and shipped |
|---|---|
| Alchemist | 76 of 116 |
| Oracle | 67 of 102 |
| Elementalist | 53 of 103 |
| Hexweaver | 50 of 106 |
| Bulwark | 48 of 102 |
| Duelist | 44 of 102 |
| Vessel | 14 of 105 |
| Shared | 0 of 45 |
| World cards | 0 of 70 |
| Pursuivant | 0 of 105 |
| Billman | 0 of 104 |

- Batches stopped mid-way and the interim list are in DIRECTOR.md (from "PAUSED 2026-12-11").
- Card helpers have been stopped since Dec 16, 12:51.
- Every hero and every path look has since been redesigned and signed off. See `art/party/revision/README.md` in the repo.

## Step 1: DONE 2026-12-17 (see DIRECTOR.md, last section; redo list REDO_STEP1.md)

## Step 1 (as briefed): put the new hero models into the existing cards
Cards draw heroes live from the repo's hero source (`rd/rig.js`, which uses `FIG` / `figOf`). The art files are
symlinked into `CM/party`, so re-rendering a card picks up the new design by itself. This is mostly re-render and look.
1. **Check the mapping first:** render one probe card per hero and per path.
   - Confirm each `FIG` entry draws the current base: vessel (`worlds/hero_vessel`), hexweaver and oracle
     (`dirAC2`), elementalist (`dirAC`, `elementalist_fire`).
   - Check that path keys resolve. Paths go through `hero_paths_A`/`B`, which now hand off to `hero_elementalist_X`,
     `hero_alchemist`, `hero_oracle_X`, `hero_hexweaver_X` and `hero_vessel_X`.
   - Add `billman` and `pursuivant` entries (`worlds/hero_billman`, `worlds/hero_pursuivant`).
   - Fix the mapping before anything else, not per card.
2. **List the cards that show a hero:** grep `cards_*/` for `rigFig` / `heroProbe`. Re-render them by calling, in batches.
3. **Look at each one at full size** (method rule 5). What can break:
   - Poses keyed on an old rest. The Duelist's raised far arm moved to a high guard. The Alchemist has a new idle
     (the other chat already updated its card poses).
   - `hide` / `only` lists naming parts a new figure no longer has (the Catalyst has no satchel; the Bloodletter
     has no scabbard).
   - Props placed against old gear.
   - Card ideas that depended on a removed look. Exhaust and curse briefs name old path looks; check them against the
     new ones. For example, the Elementalist paths are now a charge-porter, a living ward and a star-gazer.
4. **Sort the results:** a card that still reads goes on the sheet as it is. A card whose idea no longer fits the new
   look goes on a short redo list. Most cards should need no redraw.
5. **Ship per calling** (the shipping steps above). Patch note: "Card art shows the heroes' new looks."

## Step 2: continue the redraw queue
Priorities are in DIRECTOR.md:
1. The stopped batches (or, al, hx).
2. The vessel and el batches.
3. The 40 exhaust and curse interim cards.
4. Shared, then world cards.
5. The 47 element-variant cards.

## Step 3: the Pursuivant's and Billman's 209 cards
- **Spec and art briefs:** https://claude.ai/artifact/Jife8gwpWm3EVpqTT4bonW (tabs: Pursuivant cards, Billman cards).
- **Their figures:** `art/party/worlds/hero_billman.js` and `hero_pursuivant.js`, signed off.
- **Their game data:** on the `new-callings` branch (or already merged; check). The cards are marked WIP.

## Standing rules (Cole)
- At most 3 helpers at a time. Retain quality, reduce usage.
- Every card is reviewed at full size before it ships.
- Push in logical groups.
- Disk is tight: it was full on Dec 17. Prune after every shipment, and delete probe renders.
