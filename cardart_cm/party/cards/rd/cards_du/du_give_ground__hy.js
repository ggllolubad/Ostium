'use strict';
// Give Ground (helper E, 2026-12-22). A brook in a green wood, a felled trunk across it. The foe has chopped at his leading foot -> he has slid it back along the trunk and is going back low, his rear foot already on the bank -> the axe stands sunk in the trunk just where the foot was, bark and yellow chips flying, and his level point stays before its face.
// Anchor: the axe in the log before his front boot. Layers: wood, brook, banks -> foe -> axe -> log over the axe's edge, cleft -> him -> chips -> ferns.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), X = require('../parts_x1'), T = require('../parts_du5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_give_ground', { land: [566, 470] }), L = [560, 0], lit = '#f4f4c8'; const F = T.forestBrook(C, { lx: 290, rx: 850, by: 500 });
  const M = Y.foe(C, [[196, 496], [204, 410], [228, 326], [268, 252], [302, 210]], 0.84, 1, { L, lit, eyes: 'wide', seed: 5, head: 8, rimW: 4, glow: 0.14 });
  const b = [622, 402], u = [0.883, 0.469], h1 = [b[0] - u[0] * 176, b[1] - u[1] * 176];
  M.arm([246, 300], [300, 392], [b[0] - u[0] * 250, b[1] - u[1] * 250], null); M.axe([292, 286], [372, 356], h1, 28, 176, 104, 1, 120); M.grip([b[0] - u[0] * 250, b[1] - u[1] * 250], 28);
  T.felledLog(C, 176, 1010, 484, 64);
  T.axeBite(C, [576, 488], 46, 34);
  const o = { at: [838, 322], scale: 0.8, mirror: true, hide: ['rapier', 'dagger'] }, g = [698, 204]; C.raw('<ellipse cx="990" cy="502" rx="74" ry="9" fill="#0a0804" opacity="0.6" filter="url(#soft)"/><ellipse cx="712" cy="490" rx="60" ry="7" fill="#0a0804" opacity="0.6" filter="url(#soft)"/>');
  const R = U.fit(C, 'duelist', { torso: -3, head: 4, cape: 34, sash: 36 }, o, { n: g, f: [962, 116], flip: 'f', feet: { n: [716, 464], f: [990, 476] } }); K.lit(C, () => R.draw(), { dx: 4, dy: 7, rim: '#f4f4c8' });
  U.rapier(C, g, 183, 262, { k: 1.4, up: 1 }); R.top(['hand_n']);
  T.barkFly(C, [566, 476], [[-150, 92, 50, 18, 1], [-124, 74, 34, 11, 0], [-166, 126, 34, 12, 0], [-137, 134, 34, 14, 1], [-108, 128, 26, 10, 0]]);
  F.ferns();
  return C.svg();
};
