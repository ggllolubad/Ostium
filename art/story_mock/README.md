# ON HOLD: do not merge `lore-pass`

Cole, 2026-12-24: nothing on this branch is part of the big Christmas update. Do not merge it, or cherry-pick from it, into `sharp-4k` or `living-ink`. He wants to come back to it some time after the week of 2026-12-28. Merging needs his word first.

## What is on the branch
- **The story told as it is played** (`aac58a938`): finished. The full gate passed on `sharp-4k` as it stood on the morning of 2026-12-24. Pictures were checked on OpenGL only; Vulkan and macOS were not run. See `docs/DEVELOPMENT.md`, "The story as it is played".
- **The Tooth choice, the altar board and the Seal and Lay rewards:** not started in code. This folder holds the five sketches Cole was shown.

## The sketches
`choice_a.jpg` between the two men, `choice_b.jpg` on the altar, `board_a.jpg` the arch, `board_b.jpg` rows by course, `fight.jpg` the rewards in a fight. Cole has not picked. They show layout and wording only, not art: read `art/process/NEW_SCREEN_GUIDE.md` on `sharp-4k`, last section, before drawing them again.
`gen.py` made them (HTML through a browser). It needs pictures cut from the game's art that are not kept here, so use it for the wording and positions.

## Picking it up again
1. Read the project docs `claude/ostium/teeth-and-finale-proposal.md` (section 8 first) and `claude/ostium/story-in-play.md`.
2. Rebase onto the branch that then carries the update. A trial rebase onto `sharp-4k` `d1d8a0408` (2026-12-24, 16:47) had one conflict, the test list in `tools/run_tests.sh`: take the newer list and put `tale_test` after `press_on_test`. The rebased version was never tested and was not pushed.
3. Import, run the full gate, and check the church: `run_ui.show_hub` has changed since, for the rulers' stone table.
