'use strict';
// Coffin Nail (hasten_the_end; hx-c K, 2026-12-22). A coffin-maker's shop, late sun across the boards. A finished coffin lies along the picture on its bier. She holds the lid down with one hand and brings a wooden mallet down on a great square nail, half driven -> the lid jumps at its foot, dust and splits run out -> and the foe on the far side staggers back, a square bleeding hole in its own breast, a hand flying to it.
// Anchor: the nail under the mallet. Layers: shop, coffins on end -> foe -> her -> coffin, lid -> far hand -> nail -> mallet -> near fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), Z = require('../parts_hx5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('hasten_the_end', { land: [560, 340] }), lit = '#ffe2ac'; Z.joinerShop(C, { L: [470, 230] }); Z.toolRail(C, 372, 620, 84, 0.95);
  Z.coffinUp(C, [1000, 570], 452, 80, 3, { seed: 4 }); Z.coffinUp(C, [1106, 580], 400, 72, 6, { seed: 7, col: '#74502e' });
  const M = Y.foe(C, [[790, 640], [792, 520], [800, 410], [826, 312], [850, 250]], 0.86, -1, { L: [500, 240], lit, eyes: 'wide', head: -12, seed: 5, rimW: 3.8, alw: 3.4 });
  M.cleaver([888, 318], [962, 350], [990, 262], -52, 1, 1.0);
  M.arm([804, 318], [718, 346], [716, 268], 'open', true);
  Z.nailWound(C, [834, 340], 17, { seed: 5 });
  const o = { at: [196, 452], scale: 1.16, hide: ['pin', 'poppet'] }, gn = [448, 306], gf = [430, 442], R = U.fit(C, 'hexweaver', { torso: 14, head: 4 }, o, { n: gn, f: gf }); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  const T = Z.coffinLid(C, 236, 1010, 476, 66, { gap: 18 }).T, p = T(0.44, -0.05); C.raw('<ellipse cx="392" cy="464" rx="86" ry="9" fill="#1c0e06" opacity="0.6" filter="url(#soft)"/>'); Z.clipTo(C, 'M200,400H700V612H200Z', () => R.top(['upperarm_f'])); R.top(['forearm_f', 'hand_f']);
  const n = Z.squareNail(C, p, 104, 32, 3); Z.dustPuff(C, [p[0], p[1] - 4], -160, 90, { seed: 4 }); Z.dustPuff(C, [p[0], p[1] - 4], -20, 100, { seed: 6 }); Z.dustPuff(C, [T(1, 0.3)[0] - 20, T(1, 0.3)[1] + 26], 10, 90, { seed: 8, op: 0.5 });
  const h = [n.head[0], n.head[1] - 45]; Z.maul5(C, gn, h, { L: 88, W: 100 }); Z.ding(C, [n.head[0] - 34, n.head[1]], 60, [150, 205], 3, { glow: '#fff0c8' }); Z.ding(C, [n.head[0] + 34, n.head[1]], 60, [-25, 30], 3, { seed: 6 }); R.top(['hand_n']);
  return C.svg();
};
