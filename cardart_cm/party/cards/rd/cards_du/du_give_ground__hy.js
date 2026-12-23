'use strict';
// Give Ground (helper E, 2026-12-22). A brook in a green wood, a felled trunk across it. The foe has chopped at his leading foot -> he has drawn it up and back a hand's height out of the way -> the axe stands sunk in the trunk just where the foot was, bark and yellow chips flying, and his point is already in its face.
// Anchor: the axe in the log under the lifted boot. Layers: wood, brook, banks -> foe -> axe -> log over the axe's edge, cleft -> him -> chips -> ferns.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), X = require('../parts_x1'), T = require('../parts_du5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_give_ground', { land: [566, 470] }), L = [560, 0], lit = '#f4f4c8'; const F = T.forestBrook(C, { lx: 290, rx: 850, by: 500 });
  const M = Y.foe(C, [[196, 496], [204, 410], [228, 326], [268, 252], [302, 210]], 0.84, 1, { L, lit, eyes: 'wide', seed: 5, head: 8, rimW: 4, glow: 0.14 });
  const b = [622, 402], u = [0.883, 0.469], h1 = [b[0] - u[0] * 176, b[1] - u[1] * 176];
  M.arm([246, 300], [300, 392], [b[0] - u[0] * 250, b[1] - u[1] * 250], null); M.axe([292, 286], [372, 356], h1, 28, 176, 104, 1, 120); M.grip([b[0] - u[0] * 250, b[1] - u[1] * 250], 28);
  T.felledLog(C, 176, 1010, 484, 64);
  T.axeBite(C, [576, 488], 46, 34);
  const o = { at: [866, 264], scale: 0.78, mirror: true, hide: ['rapier', 'dagger'] }, g = [762, 214]; C.raw('<ellipse cx="930" cy="492" rx="66" ry="8" fill="#0a0804" opacity="0.6" filter="url(#soft)"/>');
  const R = U.fit(C, 'duelist', { torso: -8, head: 6, cape: 40, sash: 40, foot_n: 24 }, o, { n: g, f: [972, 176], feet: { n: [716, 372], f: [930, 466] } }); K.lit(C, () => R.draw(), { dx: 4, dy: 7, rim: '#f4f4c8' });
  U.rapier(C, [774, 209], 187, 250, { k: 1.35, up: 1 }); R.top(['hand_n']);
  T.barkFly(C, [566, 476], [[-150, 92, 50, 18, 1], [-124, 74, 34, 11, 0], [-166, 126, 34, 12, 0], [-137, 134, 34, 14, 1], [-16, 170, 30, 10, 0], [-46, 176, 24, 10, 0], [-108, 128, 26, 10, 0]]);
  F.ferns();
  return C.svg();
};
