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
## State (2026-12-24, 15:50)
- **Done. Reviewer: B+, passes.** Points 1 to 8 of the touch-up list were made afterwards; that version has not been graded again. Point 9 (the candle leans, as on three other tables) is the camera's own perspective: left.
- Release gate passed (job sc9, before the last redrawing of the tongues' picture); co-op passed (sca_coop); stills at 1920x1200, 1280x800, 2560x1080, 1600x1200 (and 1600x900 before the touch-ups), both renderers.
- `table_shops_test.gd scriptorium` opens every foe, tip and world and fails if a line of any of them does not fit its page.
- A study costs 10 in `data/abbey.json` (the notes say 40): the table reads the data.
- Each part has its own ivy and beast (`limning`, `BEASTS`): three small pictures each, so that the sheet stays small.
- Keys and pad: the test asks KeyWalk and it reaches every tongue, slip, corner, line and the Album. A real gamepad was not tried by hand.
