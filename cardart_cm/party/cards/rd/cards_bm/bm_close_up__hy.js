'use strict';
// Close Up (bm, 2026-12-22). The street of a burnt village. The Duelist is hurt and was in front -> the Billman has stepped through past them, his shoulder putting them back behind him -> the haft is already level, its point between the two swords that were coming.
// Anchor: the bill between the swords. Light: fires still in the houses, right and behind. Layers: street -> foes -> duelist -> him, bill -> embers.
const K = require('../r2kit'), LV = require('../parts_lvm'), F5 = require('../parts_fix5'), BM = require('../parts_bm'), PV = require('../parts_pv'), Y = require('../parts_x2'), U = require('../parts_du2'), D5 = require('../parts_du5'), D3 = require('../parts_du3'), { hy } = K;
module.exports = () => { const C = hy.card('bm_close_up', { land: [700, 260] }), lit = '#ffb878', L = [720, 260]; BM.burntStreet(C);
  BM.shade(C, 190, 570, 110); BM.shade(C, 520, 598, 180); BM.shade(C, 900, 600, 140); BM.shade(C, 1068, 566, 90); const F = { L, lit, glow: 0.1, rimW: 4 };
  { const M = Y.foe(C, [[1070, 566], [1070, 470], [1068, 380], [1062, 306], [1056, 262]], 0.74, -1, { ...F, eyes: 'slit', seed: 9, head: 4 }); M.sword([1040, 312], [978, 366], [964, 280], -93, 176, 10); }
  { const M = Y.foe(C, [[900, 612], [900, 510], [888, 410], [864, 320], [846, 262]], 0.88, -1, { ...F, eyes: 'open', seed: 6, head: 6 }); M.sword([866, 336], [846, 446], [786, 380], -106, 156, 11); }
  // the Billman's glow first, then the Duelist, then the Billman again without it: his hand lies on that shoulder
  const F8 = require('../parts_fix8'), b = BM.bill(C, [408, 366], [760, 92], { side: 1, k: 0.86, hk: 1.42 }), hand = [334, 292], P = BM.man(C, { at: [498, 380], scale: 0.88, pose: { torso: 6, head: -2 }, feet: { n: [404, 572], f: [640, 572] }, bill: b, n: hand, f: 0.62, open: { n: 176 }, lit, noBill: true, el: { n: -1, f: -1 } }); P.put();
  const D = BM.duel(C, { torso: -4, head: 16, cape: 4 }, { at: [284, 392], scale: 0.74 }, { n: [232, 346], f: [336, 340], feet: { n: [206, 552], f: [326, 552] } }, { lit }); D.put(); U.rapier(C, D.fist('n'), 112, 150, { k: 0.9 }); D.top(['hand_n']);
  { const a = D.J('thigh_n'), z = D.J('shin_n'), q = (s, o) => [a[0] + (z[0] - a[0]) * s + o, a[1] + (z[1] - a[1]) * s]; BM.cut(C, [q(0.36, -17), q(0.43, -6), q(0.47, 6), q(0.55, 19)], 11, [[-9, 30, 4], [0, 52, 5], [8, 22, 3.4]], { seed: 5, rim: '#d8a078' }); }   // the cut across his thigh
  LV.again(C, () => P.put()); LV.putWith(C, P, b, 214, { put: false }); F8.foreOver(C, P, 'f', 0.88); F8.layGlove(C, hand, 184, 0.74, { lit, flip: true, col: '#543a29', fan: 0.7 });
  for (let i = 0, r = PV.rng11(6); i < 34; i++) PV.fleck(C, [r() * 1120, r() * 520], 1.4 + r() * 2.4, [(r() - 0.5), -1], 4, 0.9); return C.svg(); };
