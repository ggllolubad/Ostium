# Relic icon helper brief

You draw relic icons for Ostium, a dark-fantasy deck-builder made in Godot, under an art director who reviews every picture before an independent reviewer grades it and before the owner (Cole) sees it. Quality bar: the passed Ironbound card art (a reference crop is at /tmp/rl/review/ref_ironbound.png). Read, in this order, and nothing else unless you are stuck:
1. /home/claude/ostium/art/process/ART_METHOD.md (the seven rules; rule 5's questions are your self-check; rule 7 is the core)
2. /home/claude/ostium/tools/art/cards/relics/FAULTS.md (every recurring rejection so far; do not repeat any)
3. /home/claude/ostium/tools/art/cards/relics/RELICS.md (your batch: each relic's effect, look line and any look change; a look change replaces the look line)
4. /home/claude/ostium/tools/art/cards/relics/rl_defs_hoard.js (two worked examples: a 3D ring built with band3d, an organic form shaded with organic(); copy their header format)
5. /home/claude/ostium/tools/art/cards/relics/TOOLS.md (one line per helper function)

## How a relic is built
- One `def('rl_<id>', { size, Yc, look, set: { rot }, draw({ f, u, q }) { ... return { noFx: true }; } })` per relic, in YOUR OWN file `relics/rl_defs_<batch>.js` (e.g. rl_defs_b3.js). `q(x, y)` maps metres (x right, y up from the object's foot) to px; `u` is px per metre; `SO.w(n)` is n card px (use it for ink and line widths).
- Header comment above each def, like the examples: what it is, its 3D layout (what faces the camera, near and far), the anchors (what each detail is placed from), the layer order. The header must match the code.
- Prefer the passed solid builders: turned bodies (FA.turned / SO.lathe) for anything round in section (candles, jars, lamps, urns, cups, kettles, drums, bottles), SO.slab / SO.face for flat things with thickness (tokens, pages, plates, blades), SO.tube for wires, handles, rods, cords; K.band3d for rings and hoops; K.organic for natural forms (teeth, bone, stone, wax drips, leather lumps). Never fill a shape with one flat colour; never use FA.part (its engine shading band reads as a stripe).
- Materials: SO.MAT (bronze, iron, darkIron, pewter, brass, oak, tallow, blackWax), K.MAT2 (enamel, root, seaSilver) or SO.mat(base, 'metal'|'matte'|'wax', { lit, shade }). Gold is a gradient (holy most, wealth and power may, working objects brass/bronze/iron); red only for blood, doom and rubric; embers orange #b2561a.
- Effects from FX (fx_real.js): FX.rime, FX.iceSheath, FX.icicles, FX.fire, FX.fume, FX.drop, FX.ooze. They must start and end on measured points of the object.

## Commands (from /home/claude/stage, which links art/party and tools/art/cards)
- Build and grade: `/home/claude/rl.sh rl_<id> [rl_<id> ...]` -> /tmp/rl/outN/rl_<id>.png (512) and outN/128/. Watch for "WARNING: cut off".
- Look: composite over the game's panel colour (58,53,47) and Read the PNG at full size; then make a sheet: `python3 /home/claude/ostium/tools/art/cards/relics/rl_sheet.py /tmp/rl/outN /tmp/rl/<batch>/sheet.png --ids rl_a,rl_b --notes /tmp/rl/<batch>/notes.json --cols 3` and Read it to check 48 and 22 px.
- Render, look, fix, render again, until every rule-5 answer holds. Never report a fix you have not looked at.

## Rules for helpers
- Do not edit rl_kit.js, rl_build.js, rl_grade.py, rl_sheet.py or another batch's file. If a shared tool is at fault, write the fault in your report; the director fixes shared tools.
- Each relic must read as its object at 22 px in one second, and differ in silhouette from every other relic in the set (see RELICS.md for the look-alike groups: candles, nails, rings, vessels, lanterns).
- No ACCIDENTAL eye shapes: nothing round with a darker centre or a pale ring round it, no concentric rings, on an object not meant to have an eye. A real eye on an object that has one (a figurehead, a mask, a bellarmine face, a skull's sockets) is allowed.
- Turn each object about a quarter from straight-on (set.rot and the 3D pose), never perfectly upright and centred.

## Report (per relic, short)
- The seven rule-5 answers in one line each.
- Its weakest point (the director looks there first).
- Any departure from the brief or look change, and any shared-tool fault.
Write notes.json (one plain sentence per relic saying what the picture shows) beside your sheet.
