# The menus that were sheets of parchment

Cole, 2026-12-30: everything that reads as a big rectangle of parchment with buttons becomes a place in the world. First pass: setting out, starting deck, press on, endless mode (setting out and the waystone), path choice, level-up, cards from events, strike and upgrade. Events later, as one job. Settings stays text.

State: mockups shown to Cole, nothing of this is in the game yet. Build only what he picks.

| Screen | How it is drawn | Mockup |
|---|---|---|
| Setting out, press on, endless, starting deck | the church (`room_church.py`) with a table before the open door | `art/abbey_mock/ink3/menus_mock.py <scene>` then `tests/menus_mock.gd` for words and cards |
| Waystone, path choice | the camp's own scene, `CampScene.pitch_lantern(room)` | `tests/menus_mock.gd waystone path` |
| Level-up | the floor after a fight, `SpoilsView`, a thing for each talent | `tests/menus_mock.gd levelup` |
| Strike (knife), upgrade (hammer) | over the camp's Strike and Hone pages | `tests/strike_clip.gd knife hammer`, run with `--fixed-fps 30` |

- The heroes at ease come from `tests/ease_still.gd` (set `EASE` to its folder); the waystone, vows, knife, hammer and talents' things from `menus_things.py`.
- The burning card is `burn` and `wound` in `shaders/card_lie.gdshader` and `burn` in `card_lie_shadow.gdshader`; both do nothing at 0.
- Event cards, event level-ups, the merchant's strike and upgrade and the Purge need no new art: send them to the same scenes (`SpoilsView.PAGES` and `SpoilsView.again()` send them to paper now; the merchant goes through `ui._pick_removal` and `ui._pick_upgrade`).
- For the finals: the five commissions are borrowed relics (horn, boot, drum, cage, badge) and need things of their own; four more talents need a thing (Hard to Kill, Iron Hide, Steady Nerves, Quick Hands); the painted rulers' boards are the game's own portraits laid in.
- Endless mode's code is on branch `endless-mode` (`scripts/endless_ui.gd`, `mark()` is the waystone).
