# Card-art workspace (orphan branch, not the game)

The card-art redraw's working tools, card sources, traces, cheat sheets and handoff, moved out of a chat workspace
(2026-12-17) so any session can continue. No renders or outputs (rebuild them).

## Set up in a new session
```
git clone https://github.com/ggllolubad/ostium /home/claude/ostium          # the game repo, living-ink (if not there)
git clone -b cardart-workspace --single-branch https://github.com/ggllolubad/ostium /home/claude/cardart_ws
ln -s /home/claude/cardart_ws/cardart_cm /home/claude/cardart_cm            # scripts expect this path
# dot_cardart (references, older docs) is read in place; docs that say /home/claude/.cardart mean this folder
export NODE_PATH=$(npm root -g); mkdir -p /home/claude/ostium/build/emblem2/_objcut; [ -f /home/claude/ostium/build/emblem2/_objcut/meta.json ] || echo '{}' > /home/claude/ostium/build/emblem2/_objcut/meta.json
cd /home/claude/ostium/art/party && npm ci 2>/dev/null || true             # playwright etc. if missing
```
- `cardart_cm/party/*` holds symlinks into `/home/claude/ostium/art/party`, so the game repo must sit at that path.
- The object library `build/emblem2/_objcut/<id>.png` is not in git (gitignored, 441 MB). Rebuild the ones a batch
  needs, WITHOUT effects (the traces and card files measure the bare object; the default keeps the element effects,
  which pads the crop and shifts every pinned point): `cd /home/claude/cardart_cm/party/cards && NOFX=1 node
  rd/objcut.js <id>...`, then `python3 rd/tools/objmeta.py /home/claude/ostium/build/emblem2/_objcut` (writes meta.json,
  which every card loads). Check: trace/*.json carry the cut-out's w and h; they must match meta.json.
- Then read `cardart_cm/HANDOFF.md`.

## Saving work
Commit card sources and tool changes back to this branch (not living-ink); ship finished art to living-ink with
`cardart_cm/ship.py`, as HANDOFF.md says.
