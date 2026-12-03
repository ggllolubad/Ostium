# Ostium repository notes

- Every push to `living-ink` becomes a playtest build whose patch notes are written from the commit messages (`tools/patch_notes.py`, see README "Patch notes"). When a commit changes anything players will notice, add one or more `Patch-Note:` trailers with plain, player-facing lines (no internal take numbers, sim names or people's names). Use `Patch-Note: none` for commits players would not notice, even when they touch shipped files.
