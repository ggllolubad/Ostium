# Day of 2026-12-24: brief for every helper (this wins over TEAM.md where they differ)
Ostium is Cole's game. The art pass goes on in branch sharp-4k. The workspace is new since this morning; everything is laid out as TEAM.md says.
**Read:** this page, art/process/GRADING.md, the first part of /home/claude/team/TEAM.md ("Day shift", "Rules for every helper", the fault lists), then the handover notes named in your task. Skip the rest.

## Rules
- Never push to living-ink. Publish only with `/home/claude/team/ship -m "message" path...` (it pulls first, then pushes to sharp-4k). In the message: what changed, a blank line, `Patch-Note: <plain line for players>` or `Patch-Note: none`,
  a blank line, `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`. Ship often: this machine can vanish. Exactly your own files, never folders others work in.
- In /home/claude/ostium never run git checkout, reset, stash, clean, pull or commit: nine others edit there. Do not edit a shared kit others import: use the new functions made for it, or your own file. The card chat owns heroes' modules, `dirAC*.js` and all cards: read, never edit.
- Machine: 2 cores, 15 GB for ten people. Think first, draft small, `/home/claude/team/r --quick` for drafts, all finals on GitHub: ship the scripts, `/home/claude/team/render '<line>' ['<line>' ...]`, then `python3 art/process/render/fetch.py --wait <part of name>`.
  Batch several pieces in one `render` call. Go on with the next piece while GitHub draws. `gh api` works for reading (`gh auth status` says it does not: ignore that).
- The first Godot import in /home/claude/play runs until about 09:30. Until `/home/claude/team/import.done` exists do not call `look`, `strip` or Godot here; use GitHub's `look ...` / `cmd ...` lines.
- Never print long logs or long files: always `| tail`, `| head`, `| cut -c1-200`. Never wait with a tight loop: `sleep 60` or fetch.py --wait.
- Look at every final yourself with Read, whole and then zoomed on hands, faces, joins and edges. Then the reviewer. Nothing counts as done on its maker's word: figures A-, everything else B+.
- **Getting graded:** when a batch is ready, append one entry to /home/claude/team/review/inbox.md: your name, the pieces, what kind, absolute paths of the finished pictures (whole plus 1:1 crops of hands or other delicate places), and what it is meant to be, in one line. No own grade, no excuses.
  The answer comes in /home/claude/team/review/<your name>.md. Look there between pieces. Mend what it names and hand it in again. After 8 rounds on a piece write it to bank/ and go on.
- Content: grim is fine; avoid only what mirrors American slavery or lynching directly. The world's Tooth is never shown. Lore: art/party/bible, data/enemies.json. No eyes by accident (ring or oval round a dark centre).
- A real decision that is Cole's: /home/claude/team/bank/<your name>.md, take the safest course, carry on. Do not ask, do not start other agents.
- Works on Windows and Mac, both renderers.
- Keep your handover note current as you go (the file named in your task): state, what waits, traps. Ship it.
- Scratch: /home/claude/team/tmp/<your name>/.
## Report at the end
Under 150 words: done with the reviewer's grades, not done, banked, paths of one or two sheets worth showing Cole (he reads on a phone).
