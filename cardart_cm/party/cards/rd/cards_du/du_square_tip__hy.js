'use strict';
// Square Tip (batch du-H, 2026-12-22). The steps of a courthouse after rain, from the ground. The broad blade of the great sword is set down on the flags before us, its end cut straight across -> in its polish stands the foe it is meant for, hood and eyes -> the wet stone gives both back.
// Anchor: the square end on the stone. Layers: front, steps -> his boots -> image in the wet -> blade -> mirrored foe inside it.
const K = require('../r2kit'), U = require('../parts_du2'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_square_tip', { land: [520, 300] }); H.courtFront(C);
  const o = { at: [900, -56], scale: 1.9, mirror: true, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { cape: 6, sash: 4 }, o, { feet: { n: [838, 480], f: [1010, 470] } }); U.feetShadow(C, [806, 980], 566, 1.5); K.lit(C, () => R.draw(), { dx: -7, dy: 4, rim: '#e4ecf4' });
  H.mirrorBlade(C, [384, 556], 150, [420, 50], 50); return C.svg(); };
