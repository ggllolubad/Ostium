# Card-art workspace (orphan branch, not the game)

The card-art redraw's working tools, card sources, traces, cheat sheets and handoff, moved out of a chat workspace
(2026-12-17) so any session can continue. No renders or outputs (rebuild them).

## Set up in a new session
```
git clone https://github.com/ggllolubad/ostium /home/claude/ostium          # the game repo, living-ink (if not there)
git clone -b cardart-workspace --single-branch https://github.com/ggllolubad/ostium /home/claude/cardart_ws
ln -s /home/claude/cardart_ws/cardart_cm /home/claude/cardart_cm            # scripts expect this path
mkdir -p /home/claude/.cardart && cp -r /home/claude/cardart_ws/dot_cardart/* /home/claude/.cardart/
cd /home/claude/ostium/art/party && npm ci 2>/dev/null || true             # playwright etc. if missing
```
- `cardart_cm/party/*` holds symlinks into `/home/claude/ostium/art/party`, so the game repo must sit at that path.
- The object library `build/emblem2/_objcut/<id>.png` is not in git (gitignored, 441 MB). Rebuild the ones a batch
  needs: `cd /home/claude/ostium/tools/art/cards && node rd/objcut.js <id>...` (from the repo's float_cards models).
- Then read `cardart_cm/HANDOFF.md`.

## Saving work
Commit card sources and tool changes back to this branch (not living-ink); ship finished art to living-ink with
`cardart_cm/ship.py`, as HANDOFF.md says.
