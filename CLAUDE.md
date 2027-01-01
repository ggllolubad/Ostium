# Ostium repository notes

- Every push to `living-ink` becomes a playtest build whose patch notes are written from the commit messages (`tools/patch_notes.py`, see docs/DEVELOPMENT.md "Patch notes"). When a commit changes anything players will notice, add one or more `Patch-Note:` trailers with plain, player-facing lines (no internal take numbers, sim names or people's names). Use `Patch-Note: none` for commits players would not notice, even when they touch shipped files.
- Ostium ships for **Windows and macOS** (universal: Intel and Apple Silicon); every change must work on both (Cole, 2026-12-04). Before pushing anything players will run: no Windows-only paths, separators, keys or APIs without a macOS branch (`OS.has_feature("windows")` / `"macos"`; Cmd as well as Ctrl, e.g. `meta_pressed`); file paths through `SaveIO` / `path_join`; shaders and rendering checked on both the Forward+ (Vulkan/Metal) and Compatibility (OpenGL) renderers (`--rendering-driver vulkan` with lavapipe and `opengl3` in the container); and the playtest workflow's Windows and macOS exports must both pass. Player-facing text that names a download, a key or a folder says the Mac equivalent too.
- Update notices send players back to where their copy came from (`UpdateCheck.detect_source()`): itch-app installs are updated by the itch app, itch downloads go to the itch page, everything else to the GitHub release. Never point an itch copy at GitHub.
- Anything public about the game (devlogs, the itch page and its pictures, the cover, the README, Discord posts) follows `docs/PROMOTION.md`. Add new rules Cole sets for these there.
## Art of figures (heroes, folk, foes): solid 3D models, from 2026-12-30
- **Start at `art/process/START_3D.md`** (branch `art-3d`): set-up, reading order, the loop, all tools. It replaces the sharp-4k way for every character; `HERO_DESIGN_LESSONS.md` is kept for the designs.
- Whatever a chat learns, builds or is told by Cole about this goes into those files the same hour: the next chat has only the repository.
- Heroes and paths A+, all else A, graded by someone who did not make it. All work on `art-3d`; never push to living-ink without asking Cole.
## Art: the sharp-4k process is the default
Applies to all other new or changed art (rooms, screens, cards), including mockups.
- Read first: art/process/NEW_SCREEN_GUIDE.md, ART_METHOD.md and GRADING.md. Rooms: ROOM_METHOD.md. Heroes: HERO_DESIGN_LESSONS.md. Current state: HANDOFF.md.
- Setup: bash art/process/team/setup_here.sh, on branch sharp-4k (bring it up to living-ink first).
- Build solids in metres, light them from the scene, then ink them. No flat shapes, icons or crops of other pictures. Final renders run on GitHub.
- Someone other than the maker grades it. The pass mark is **A- for everything** (what that means: art/process/GRADING.md, section 0). Only the 3D figures have a higher one (A, heroes A+).
- New screens: mockups and questions first.
- Never push to living-ink without asking Cole.
