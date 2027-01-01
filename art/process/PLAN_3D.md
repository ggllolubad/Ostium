# The 3D art pass (started 2026-12-30). Branch `art-3d`
**Cole, 2026-12-30:** "I want to do the full 3D turned in 2D space ... anything else is just going to be a Band-Aid fix." Every figure is built as a solid, lit, then drawn in ink from the fight's angle. The game shows pictures and stays side-on. The designs stay; the old drawing is the blueprint. Several weeks of usage are fine. "Work from what you see the most to what you see the least."
Status (2026-12-31, 22:00): GO. Stage 1 running. **Bulwarks and Duelists closed: A+ all eight, at rest, in the current and in the new motions, in four rooms** (`grades/solid_first_eight_closing_2026-12-31.md`); a note of Cole's opens a man again. Every loose thing on them swings. **Elementalist, Accumulator, Catalyst, Prismatic: three rounds used (chat 2, 22:00): Catalyst A, Prismatic A at rest and A- in motion, the other two A-**; in the game's files on this branch, every loose thing swings. What is open stands at the top of `grades/solid_elementalist_calling_2026-12-31.md` and five points of it are being mended at Cole's word (23:00). **After them the Hexweaver and her paths, in chat 3: do not open it before Cole says so** (his word, 2026-12-31). Grades in `grades/solid_*`, lessons in `LESSONS_3D.md`.

## Rules
- All work on `art-3d` (made from `hero-solids`, which came from `sharp-4k`). Never push to living-ink without asking him. Bring living-ink in regularly.
- Bar: heroes and paths A+, all else A, graded by someone who did not make it, in groups and beside the Bulwark. Three rounds at most, then it goes to Cole with a picture (Cole, 2026-12-31, on the passes: "We seriously need to find a way to cut down on this"; how: `LESSONS_3D.md`).
- Materials read as the material; equipment works; middle contrast (heroes a touch down, foes a touch up); no bold border.
- **No light in the drawing (Cole, 2026-12-30).** "We can't go back to what we originally did, where we lit everybody within the render." `rig_out.py` writes a figure's own colour, which way each point looks, and what shades it from each side; `shaders/rig_solid.gdshader` lays the room's measured light on it at the place it stands and only then draws tones and hatching. A sun shaft lights whoever stands in it, the room's colour falls on everyone. Judge a figure in rooms, never only on grey.
- Show Cole every picture; he grades along with the reviewer. Check foes against their native rooms now and then.
- **Animations are made at the same time in another chat (branch `motion-revamp`).** Keep every bone's name, parent and place, and what each hand holds. Its new Bulwark set was tried on the solid one on 2026-12-30: no errors. Tell that chat before a stance changes much.
- Every path has its own stance, one that says who he is; the room's colour is on them but steel stays steel (both Cole, 2026-12-30).
- Things tied round a limb: `parts.wrap` finds where they lie. Never a guessed distance (it clips).
- Cole's notes of 2026-12-30 (in SOLID_FIGURES.md in full): no thumb seen on a hand from its back; the near arm lies on the body, not in it; the Bulwarks' doors face the enemies (`DYAW` 62).
- Builders: two at a time on one machine (two processors, all it carries). More, on more machines, only after the Duelists pass and `ART_STANDARD_3D.md` is written. One grader for all, always beside the Bulwark calling.
- Moving to a new chat: the rule for every chat in `CLAUDE.md` (Cole, 2026-12-31). Cole pastes the message himself; chats no longer open the next one.
- Track in the Ostium Hub. Report milestones only.

## Order
| Stage | What | Count |
|---|---|---|
| 0 | Pilot: the base Bulwark through the whole chain: A+, cut to the rig, light maps, every motion, a real fight on both renderers | 1 |
| 1 | Heroes and paths, a calling at a time; Cole looks at each calling. Resting poses, portraits and hub poses come from the same models | 36, and 36 resting poses |
| 2 | `ART_STANDARD_3D.md`: what makes it A+, a list to check against (first edition written 2026-12-30; add to it with every note of Cole's), in the repo and as a Project doc | |
| 3 | The Abbey: keepers and folk, then its scenes checked beside them | 17 figures |
| 4 | The Crypt | 5 foes |
| 5 | The Drowned Kingdom | 19 foes |
| 6 | Boiling Baths, Rotmire; Storm Foundry, Sulphur Pits, Stormwrack Coast; Sundered Rime, Icebound Fleet, Hollow Barrow; Stilled Spire, White Silence, Venom Spires; Black Pyre, Torn Sky, Blighted Garden | 19 foes each, 266 |
| 7 | What shows old figures: events, cards, cover and store pictures | decide with Cole |
Rooms: the 70 fight rooms are already built as solids. Grade each world's rooms beside its new foes; mend the near and middle layers there (hub item `room-layer-art`).

## Open risks
- Elementalists, for the animation chat: the casting hand is empty by design, the burning course is theirs to draw; its place is the bone `sign` (over the palm; on the Prismatic the empty heart of the sphere). The old pictures of it are gone from the four rigs, so until then nothing burns in his hand on this branch. The Prismatic's staff goes 7 to 18 pixels under the floor in cast, hit_heavy, invoke, sweep_arc and the first death; the Catalyst's near arm covers his face in cast, point and sweep_arc; in the last death picture the two hands of each man run into each other.
- Motions, for the animation chat (`motion-revamp`): its new sets were tried on all eight solid men on 2026-12-31: no errors, no torn pieces beyond our own. Its places to mend: list at the end of `grades/solid_duelist_calling_2026-12-30.md`; the Bulwarks' raised arm covers the visor in rally and taunt, and their doors sink 8 to 26 pixels into the floor in the death and in leans. Cole, 2026-12-31: no drawing is bent or stretched; what should swing must be a whole piece of its own. New on 2026-12-31, 19:10: in the new set the Bloodletter's far hand goes behind his body and the saw sticks out with no hand on it (new 4, 9, 11, 15, 17, 20, 21; 17 is a stance he holds): bring that arm further back so that the fist shows, as at rest. Full list: end of `grades/solid_first_eight_closing_2026-12-31.md`.
- Shadows of a limb leave with it (two sets of shading a layer, `shade` in the rig, BoneRig._draw). A shoulder plate still turns with the whole arm on the highest swings.
- Not done for the two in the game: portraits (`full.webp`), resting poses, given weapons on a solid rig, the release gate (Vulkan seen with lavapipe on 2026-12-30: the same picture), speed on a weak graphics card.
- Size: the Windows file was 1,904 MB on 2026-12-24, the limit is 2,147 (Cole: own website or Steam are ways out). New parts replace old ones (411 MB of rigs now). No baked film frames.
- Fur, skin, plants and ghosts are not in the pen's materials yet.

## Moving to a new chat
At a group's end, or when the chat gets heavy: push everything, bring this file and the Hub up to date, then give Cole the message below with X one higher. **Chat 1: Bulwarks and Duelists. Chat 2: Elementalist. Chat 3: Hexweaver.**
Cole, 2026-12-31, late: stop at a sensible point without asking, notify him and give him the message; he pastes it himself (`CLAUDE.md`, "stop in time and hand over"). This replaces chats opening the next one. Never more than one hero ahead of what he has seen: the next hero is built only as a rough until he has looked at the last one.
Found 2026-12-31: a chat that a schedule started may not set up the next one unless Cole has just answered in it. The message for chat 3 lies ready in `NEXT_CHAT_3_HEXWEAVER.md`.
Two chats at once: `git pull --rebase` before every push, commit only your own hero's files and new functions in the kit; never change what an existing kit function does.
> Continue the Ostium 3D art pass. First name this chat "3D character art X" (rename_conversation). Clone ggllolubad/Ostium, branch `art-3d`, and read art/process/START_3D.md, then the files it names in that order. Run `echo $CLAUDE_EFFORT` first: if it does not say high, tell me and do only the set-up and rough bodies. Run its set-up. Never push to living-ink without asking me. Next: <the next job>.
