# The Scriptorium's table: handover (2026-12-24, helper shops3)
Brother Lucan's writing desk: a real slope of 24 degrees, the Codex open on it, the Album beside it. Read `shop_tables.md` first.
- `art/abbey_mock/ink3/table_scriptorium_lay.py` writes `assets/art/hub/tables/scriptorium/table.json` (places, cameras, light). Change numbers there, run it, draw again.
- `art/abbey_mock/ink3/table_scriptorium.py` builds it. Things on the slope are built flat (x across, y out of the wood, z up it) and laid on it with `lay_on` / `On`.
- `scripts/table_scriptorium.gd`: every page is written anew for this book (not `_codex_*` of the panel, which stay for `--old-panels`), larger letters, nothing to scroll: a long account has a second part ("it goes on").
- The eye looks at the slope at 87 degrees: a page is as good as straight on, so the words are laid flat on it and stay sharp.
- The small desk in Lucan's own drawing is hidden (`HIDE`); a small copy desk stands on the shelf where his hands are.
- The two brothers at the carrels were missing when GitHub draws a room (`art/party/out` is not in git). They are now in `art/abbey_mock/ink3/folk/seated4`, `seated5`. **Guesthouse:** its folk 0 to 3 lie drawn in the same folder here, not shipped by me.
## Traps
- Lay the leaves out at their own height (`TOPN`), not at the board's: perspective pushes them outward by 14 px and hides the covers.
- Shadows of things on the slope need a sloping ground: `_things_ground` puts one under `shoot.things`.
