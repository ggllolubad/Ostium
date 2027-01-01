# Ostium repository notes

- Every push to `living-ink` becomes a playtest build whose patch notes are written from the commit messages (`tools/patch_notes.py`, see docs/DEVELOPMENT.md "Patch notes"). When a commit changes anything players will notice, add one or more `Patch-Note:` trailers with plain, player-facing lines (no internal take numbers, sim names or people's names). Use `Patch-Note: none` for commits players would not notice, even when they touch shipped files.
- Ostium ships for **Windows and macOS** (universal: Intel and Apple Silicon); every change must work on both (Cole, 2026-12-04). Before pushing anything players will run: no Windows-only paths, separators, keys or APIs without a macOS branch (`OS.has_feature("windows")` / `"macos"`; Cmd as well as Ctrl, e.g. `meta_pressed`); file paths through `SaveIO` / `path_join`; shaders and rendering checked on both the Forward+ (Vulkan/Metal) and Compatibility (OpenGL) renderers (`--rendering-driver vulkan` with lavapipe and `opengl3` in the container); and the playtest workflow's Windows and macOS exports must both pass. Player-facing text that names a download, a key or a folder says the Mac equivalent too.
- Update notices send players back to where their copy came from (`UpdateCheck.detect_source()`): itch-app installs are updated by the itch app, itch downloads go to the itch page, everything else to the GitHub release. Never point an itch copy at GitHub.
- Anything public about the game (devlogs, the itch page and its pictures, the cover, the README, Discord posts) follows `docs/PROMOTION.md`. Add new rules Cole sets for these there.
## Every chat, any kind of work: stop in time and hand over (Cole, 2026-12-31)
A long chat re-reads itself at every step and burns usage. So every working chat ends itself at a sensible point and gives Cole a message to paste into a new chat. **Do this without asking; no approval is needed.**
- **Stop when** a batch or piece is finished, graded or its state written down, pushed, and nothing is running (renders, tests, graders), **and** one of these is true:
  the conversation has been compacted (summarised) once; about three batches are done; or what comes next is a different kind of work that needs other files.
  Compacted twice: stop at the next safe point, even inside a batch.
- **Do not stop** with unpushed work, or when what is left is small: then finish the job and say it is finished. Short question-and-answer chats need none of this.
- **Before stopping:** everything the next chat needs goes into the repository's handover file and the Hub item, never only into the chat. In the Hub item write `<this chat> handed over to <next chat>`.
- **Then, as the last thing:** send a push notification if there is a tool for it ("Events 2 has reached its stopping point. Ready to migrate to Events 3."), and write a short reply: what is done, what is left,
  what waits for Cole's answer, and the message below in a code block. Then stop. Do not open the next chat yourself, and start nothing new.
- **Names count up:** `<Topic> <number>`, the next chat is this one's number plus one (Events 2, then Events 3). One topic, one chat at a time; work that is split off gets a topic of its own, starting at 1.
  The name is the first line of the message. The running numbers are in the Project doc `claude/ostium/chat-migration.md`: update it when handing over.

### Nothing lives in only one chat (Cole, 2026-12-31: very important)
Every next chat must have the same tools, instructions and examples, so that the same order gives the same result and quality never slips from chat to chat.
A chat's own folders (`/tmp`, the scratchpad, `/home/claude/...` outside the clone) are gone for the next one.
- **Save it when it proves useful, not at the end.** Goes into the repository, in the topic's tools folder: every script and helper (the small ones too: queues, sheets, film and compare tools), settings, seeds, lists of picks,
  and **the exact prompts given to makers and graders**. Graders get `art/process/GRADER_BRIEF.md` (3D figures: `art/process/solid/BRIEFS.md`), not one written anew.
- **It must run elsewhere:** paths from the repository's root or given as arguments, never a chat's own folder; packages and versions written down; one set-up command.
- **A section "Toolkit" in the topic's handover file** lists each tool: what it is for, the exact command, what comes out. Also the model and effort used for the chat, the makers and the graders.
  A tool that is not listed there does not exist for the next chat.
- **What may not go into this public repository** (downloaded sound packs, anything licensed, keys) is named with where it lies, how to get it and which files were picked.
- **A reference piece:** one or two finished, passed pieces with the command that made them. New work is held against those and the anchors in `art/process/GRADING.md`, never only against the last chat's newest piece: that is how quality drifts.
- **Before handing over, the old chat checks:** every script or prompt it used more than once is in the repository and in the Toolkit; nothing is unpushed.
- **Before new work, the new chat checks:** set up from the Toolkit alone, make one small reference piece again and compare. Same script and settings: the same picture, film or sound. Where judgement is part of it: no worse, side by side.
  If it does not match, or a tool is missing, tell Cole and mend that first.

The message to paste:
```
<Topic> <number>
This chat continues <Topic> <number minus 1>. Name this chat "<Topic> <number>".
Repository ggllolubad/ostium, branch <branch>. Hub item: work/<id>.
Model and effort: <as used here>. Set up: <command>. Read first: <files, in order>. Tools: section "Toolkit" in <handover file>.
First, before new work: make <reference piece> again with <command>, compare it with <path>, and tell me if it does not match.
Where it stands: <two or three lines>.
Do next, in this order: 1. ... 2. ... 3. ...
Waiting for my answer: <questions, or none>.
Rules: <only those special to this work>. Never push to living-ink without my yes.
When you reach a sensible stopping point, hand over the same way, to <Topic> <number plus 1>.
```

## Art: the sharp-4k process is the default
Applies to all new or changed art, including mockups.
- Read first: art/process/NEW_SCREEN_GUIDE.md, ART_METHOD.md and GRADING.md. Rooms: ROOM_METHOD.md. Heroes: HERO_DESIGN_LESSONS.md. Current state: HANDOFF.md.
- Setup: bash art/process/team/setup_here.sh, on branch sharp-4k (bring it up to living-ink first).
- Build solids in metres, light them from the scene, then ink them. No flat shapes, icons or crops of other pictures. Final renders run on GitHub.
- Someone other than the maker grades it. The pass mark is **A- for everything** (what that means: art/process/GRADING.md, section 0). Only the 3D figures have a higher one (A, heroes A+).
- New screens: mockups and questions first.
- Never push to living-ink without asking Cole.
## Animation and effects: the learning loop is the default
Applies to every motion, idle, attack, spell, moving room and film.
- Read first, every time: docs/ANIMATION_LESSONS.md (what goes wrong and why, the loop), docs/MOVEMENT_RULES.md, docs/ANIMATION.md. Where it stands: docs/ANIMATION_HANDOFF.md.
- **No drawing is ever bent, warped or stretched** (Cole, 2026-12-31). A picture may be moved and turned whole, on a bone of its own. `BoneRig.BENDS` stays false until he says otherwise.
  void can do some bending and warping (Cole, 2027-01-01)
- Look at the figure as a whole (tools/anim/whole.py), list everything loose on it (tools/anim/loose.py), then the limbs. What is a piece of its own is swung whole by physics; what is painted on a bigger part waits for the 3D figure.
- Before handing over: tests/anim_check.gd and tests/close_film.gd. Someone other than the maker grades.
- After feedback: sort every fault as seen, missed, known or new in ANIMATION_LESSONS.md, find the cause, look for it on every figure the same hour. Named twice: a tool. Three times: a check.
