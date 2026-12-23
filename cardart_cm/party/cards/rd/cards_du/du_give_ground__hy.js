'use strict';
// Give Ground (helper E, 2026-12-22). A brook in a green wood, a felled trunk across it. The foe has chopped at his leading foot -> he has slid it back along the trunk and is going back low, his rear foot already on the bank -> the axe stands sunk in the trunk just where the foot was, bark and yellow chips flying, and his level point stays before its face.
// Anchor: the axe in the log before his front boot. Layers: wood, brook, banks -> foe -> axe -> log over the axe's edge, cleft -> him -> chips -> ferns.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), Y = require('../parts_x2'), X = require('../parts_x1'), T = require('../parts_du5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_give_ground', { land: [566, 470] }), L = [560, 0], lit = '#f4f4c8'; const F = T.forestBrook(C, { lx: 290, rx: 850, by: 500 });
  const M = Y.foe(C, [[170, 496], [178, 410], [202, 326], [242, 252], [276, 210]], 0.84, 1, { L, lit, eyes: 'wide', seed: 5, head: 8, rimW: 4, glow: 0.14 });
  const b = [556, 402], u = [0.883, 0.469], H = d => [b[0] - u[0] * d, b[1] - u[1] * d];
  T.limb5(C, M, [210, 306], [284, 402], H(256), 0.84); W.battleAxe(C, H(300), b, { sd: 1, W: 104 }); M.grip(H(256), 28); T.limb5(C, M, [236, 290], [324, 372], H(182), 0.84); M.grip(H(182), 28);
  T.felledLog(C, 176, 1010, 484, 64); T.mossScuff(C, 430, 740, 482, [[588, 44], [648, 42]]); T.axeBite(C, [508, 488], 40, 34);
  const o = { at: [934, 356], scale: 0.8, mirror: true, hide: ['rapier', 'dagger'] }, g = [864, 264]; C.raw('<ellipse cx="988" cy="500" rx="70" ry="9" fill="#0a0804" opacity="0.65" filter="url(#soft)"/><ellipse cx="726" cy="490" rx="56" ry="7" fill="#0a0804" opacity="0.6" filter="url(#soft)"/>');
  const R = T.fig5(C, { torso: -24, head: 17, cape: -8, sash: -14 }, o, { n: g, f: [1086, 170], flip: 'f', feet: { n: [744, 461], f: [982, 474] }, heel: { n: -10 } }, { dx: 4, dy: 7, rim: '#f4f4c8' });
  U.rapier(C, g, 160, 226, { k: 1.4, up: 1 }); T.rimmed(C, () => R.top(['forearm_n', 'hand_n']), { from: R.J('forearm_n'), R: 60 });
  T.barkFly(C, [498, 476], [[-150, 92, 50, 18, 1], [-124, 74, 34, 11, 0], [-166, 126, 34, 12, 0], [-137, 134, 34, 14, 1], [-108, 128, 26, 10, 0]]);
  F.ferns();
  return C.svg();
};
