'use strict';
// Wring Out (WB, 2026-12-22). The great stair of the drowned cathedral. The Duelist and the Billman have the Billman's sodden cloak by its two ends and wring it -> far more sea comes out than a cloak can hold, with fish in it -> it runs off over the landing; the Billman's own coat is dry again.
// Layers: stair, window -> falling water, fish -> twisted cloak -> the two men, their fists over the cloth. Anchor: the pour under the twist.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), W5 = require('../parts_bw5'), H = require('../parts_wo2'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_drowned_wring_out', { land: [560, 420] }), rim = '#c8f4dc';
  const c = H.stairwell(C, {}), z = 3.0, s = c.s(z), fy = c.P(0, 0, z)[1];
  const g = { a1: [392, 214], a2: [340, 210], b1: [706, 218], b2: [768, 214] };
  const D = BM.duel(C, { torso: 2, head: 0, cape: 8 }, { at: [262, fy - 325 * 0.76], scale: 0.76 }, { n: g.a1, f: g.a2, aimN: 0, aimF: 0, feet: { n: [196, fy - 34], f: [308, fy - 38] } }, { lit: rim, dx: 5 });
  const b = BM.bill(C, [900, 212], [600, 219], { k: 0.8 }), M = BM.man(C, { at: [890, fy - 262 * 0.82], scale: 0.82, mirror: true, pose: { torso: -8, head: 4 }, feet: { n: [946, fy - 26], f: [828, fy - 30] }, bill: b, noBill: true, n: g.b2, f: g.b1, lit: rim, dx: -5 });
  G.shade(C, 250, fy + 2, 120, 12); G.shade(C, 888, fy + 2, 120, 12); D.put(); M.put();
  H.wash(C, [[226, 572], [300, 556], [380, 560], [450, 544], [566, 540], [690, 546], [770, 560], [850, 552], [916, 570], [850, 588], [800, 630], [430, 634], [330, 590]], { foam: 7 });
  H.pour(C, [[474, 250, 412, 552, 13], [500, 262, 462, 554, 34], [540, 272, 526, 556, 64], [588, 274, 606, 556, 48], [622, 266, 664, 554, 28], [650, 254, 716, 552, 15]], { join: 0.24, cols: ['#f0fff8', '#6cc0ac', '#174e44'] });
  H.fish(C, [552, 436], 80, 122, { bend: 26 }); H.fish(C, [634, 500], 116, 84, { bend: -20, flip: true });
  H.crownLow(C, [566, 570], 200, 78, { n: 17 }); W5.foam(C, [[370, 566], [450, 580], [566, 588], [680, 580], [762, 566]], 12, 12, { seed: 6, n: 60 });
  H.twist(C, [336, 211], [790, 213], 78, { sag: 34, ends: [0, 34], turns: 9, col: '#8c4e3a', dark: '#1e0d0a', lite: '#ffe0cc' });
  D.top(['hand_f']); D.top(['forearm_n']); D.top(['hand_n']); M.over(['fist_f', 'arm_n', 'spaulder', 'fist_n']);
  return C.svg(); };
