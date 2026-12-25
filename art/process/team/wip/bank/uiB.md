# uiB, for Cole (2026-12-23)
- **Forge: choose which rune goes into a socket.** Shipped, because the old screen's fault was that each piece of gear offered only the first rune held. Every rune held now
  waits as a stone under an open socket, and one press sets it. No rule, price or limit changed. Picture: uiB_forge.jpg. To go back: show only the first rune in `show_forge` (scripts/run_ui.gd).

## 2026-12-23 evening: three things that show differently (all live on sharp-4k; no rule or price changed)
- Church: the chosen door's sheet shows its rulers with a face each and "and 16 kinds of foe within"; the foes' names are in the tooltip, not a printed list.
- The Company: a deck is a row of small overlapping cards with the number of copies, not a list of names; pointing at one shows it large.
- Paths sheet (once main.gd takes up scripts/fight_sheets.gd): hybrids not yet found are only counted ("6 hybrids not yet found"), not listed.
Pictures: sheets/uiB_7_review.jpg. To go back: commit fdaf60bb73, functions show_hub, _deck_fan, and FightSheets.paths.
