# Hexweaver head A2: install for the card rig (from CM = /home/claude/cardart_cm, G = /home/claude/ostium)
    cp CM/sheets/hexface/install/hexhead.js  G/art/party/hexhead.js            # new; CM/party needs no link to it (node follows dirAC2's link)
    cp CM/sheets/hexface/install/dirAC2.js   G/art/party/dirAC2.js             # CM/party/dirAC2.js is a link to it
    cp CM/sheets/hexface/install/card_kit.js CM/party/cards/card_kit.js        # place 1: the live card kit (a real file)
    cp CM/sheets/hexface/install/card_kit.js G/tools/art/cards/card_kit.js     # place 2: the repo's copy (identical to place 1 before this)
    cp CM/sheets/hexface/install/rig.js      CM/party/cards/rd/rig.js          # ONLY here: the repo's rd/rig.js is an older file, leave it
    cp CM/sheets/hexface/install/sour_milk__hy.js CM/party/cards/rd/cards_hx/sour_milk__hy.js   # the toothed grin over her mouth taken out
- Made from the files as they stood on 2026-12-22 about 22:00; if one has changed since, merge (each has under 25 changed lines).
- card_kit.js: the plait hangs plumb; pose `{ drained: true }` draws her second state, e.g. U.fit(C, 'hexweaver', { drained: true, torso: 10 }, ...).
- rig.js: R.top / R.only / hide with 'head' take 'plait' along; the plait also hangs plumb when the whole figure is turned (rot).
- Look again at every card that shows her; drink_deep loses the end of the plait. Spite is drawn by hand and keeps the old face.
- dirAC2.js also feeds the game's rig export: do not re-export assets/art/rigs_li/hexweaver until `plait` has motion. Her three paths still have the old head.
- The trial cards (blood_offering, old_wounds; helpers in party/cards/rd/parts_hxt.js, already in place) need these files first; blood_offering uses `drained`.
