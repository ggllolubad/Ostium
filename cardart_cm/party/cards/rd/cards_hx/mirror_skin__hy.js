'use strict';
// Mirrored Cowl (mirror_skin; hx-M 2026-12-22). The tiled court of an old bath house, sun from the left. Bulwark and duelist stand back to back, each under a cowl of small mirrors laid like roof tiles -> the foe's axe comes down on the bulwark's shoulder and skids off in sparks, and in the plates where it struck the foe meets its own eyes -> at the right she sets the last plate on the duelist's shoulder.
// Anchor: the two mirrored cowls. Layers: court -> duelist, his cowl -> bulwark, his cowl -> foe, axe -> her, the last plate.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), Y = require('../parts_x2'), O = require('../parts_or2'), J = require('../parts_hx4'), Z = require('../parts_hx7'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('mirror_skin', { land: [360, 250] }), lit = '#f4fff0'; Z.bathCourt(C);
  const D = U.fit(C, 'duelist', { torso: 2, head: 2, cape: 0 }, { at: [650, 436], scale: 1.0, hide: ['rapier', 'dagger'] }, { n: [752, 424], f: [716, 330] }); K.lit(C, () => D.draw(), { dx: -5, dy: 4, rim: lit });
  const B = W.him(C, { torso: 0, head: 2 }, { at: [452, 440], scale: 0.96, mirror: true, lit: { dx: -6, dy: 5, rim: lit } }, { n: { to: [330, 440], len: 1.3, bend: -1, grip: 100, mace: true }, f: { to: [300, 330], len: 1.3, bend: -1, open: true } }); B.draw();
  for (const q of [B.J('head'), B.sh_n, D.J('head'), D.J('upperarm_n'), D.J('upperarm_f')]) C.raw(`<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="#f0f"/>`);
  const M = Y.foe(C, [[96, 660], [100, 540], [108, 430], [124, 340], [146, 292]], 0.98, 1, { L: [380, -100], lit, eyes: 'wide', seed: 5, head: 2, rimW: 4, alw: 3.4 });
  const R = U.fit(C, 'hexweaver', { torso: 8, head: 0, skirt: 22 }, { at: [946, 440], scale: 1.06, mirror: true, hide: ['pin', 'poppet'] }, { n: [762, 288], f: [742, 236] }); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  return C.svg();
};
