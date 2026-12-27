Where the Ostium hub is and how to use it.

- Address: https://claude.ai/artifact/4Uq5dUjrC88EabMfdYG7bN
- Id (slug): 1c2e20c4-f29c-493e-a006-f578bf8895e9
- Capabilities: db, assets. Private to Cole. Page source: board/index.html. It cannot wake Claude; read it when a chat is open.
- Tabs: Home, Questions, To-do, Ideas, Journal, Project, then the library (Heroes, Foes, Cards, Rooms, Events, Relics and gear, Menus).

Collections
- entries/<id>: {title, body, kind: update|proposal|question|idea, area, by: claude|cole, created, updated, items?, imgs?, files?, links?: [{t,url}]}. One per piece of work or idea. In body, "Label: text" lines are highlighted and "- " lines are bullets.
- work/<id>: {title, status: todo|doing|hold|done, area, note, img?, imgs?, rank?, created, updated}. rank is Cole's order; keep it.
- cards/q-<name>: {tab:"q", cat:"Questions", group, order, title, text, more, options:[{v,label,note}], rec, see, seeword, rev}.
- items/<id>: overrides or adds a library picture (the base list is board/catalog.json, built by tools/board_build.py).
- verdicts and notes are written by the page; Claude changes only a note's answer and done. A note's item is a card, entry or library id.

Each session: read all verdicts and notes, act on new ones, answer in one sentence, set done. A yes is final: list it under approved below. New posts by Cole (entries by "cole" without seen) get read and marked seen.

Updating the page: publish only the files that changed (patch mode). The picture sheets (board/img/sheets) are not in Git; tools/board_build.py rebuilds them.

Approved: push branch design-board (2026-12-27, done). Vessel passives with stronger Mouth (2026-12-27, not built). No designs approved yet.
