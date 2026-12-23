'use strict';
// Close Up (bm, 2026-12-22). The street of a burnt village. The Duelist is hurt and was in front -> the Billman has stepped through past them, his shoulder putting them back behind him -> the haft is already level, its point between the two swords that were coming.
// Anchor: the bill between the swords. Light: fires still in the houses, right and behind. Layers: street -> foes -> duelist -> him, bill -> embers.
const K = require('../r2kit'), F5 = require('../parts_fix5'), BM = require('../parts_bm'), PV = require('../parts_pv'), Y = require('../parts_x2'), U = require('../parts_du2'), D5 = require('../parts_du5'), D3 = require('../parts_du3'), { hy } = K;
module.exports = () => { const C = hy.card('bm_close_up', { land: [700, 260] }), lit = '#ffb878', L = [720, 260]; BM.burntStreet(C);
  BM.shade(C, 190, 570, 110); BM.shade(C, 520, 598, 180); BM.shade(C, 900, 600, 140); BM.shade(C, 1068, 566, 90); const F = { L, lit, glow: 0.1, rimW: 4 };
  { const M = Y.foe(C, [[1070, 566], [1070, 470], [1068, 380], [1062, 306], [1056, 262]], 0.74, -1, { ...F, eyes: 'slit', seed: 9, head: 4 }); M.sword([1040, 312], [978, 366], [964, 280], -93, 176, 10); }
  { const M = Y.foe(C, [[900, 612], [900, 510], [888, 410], [864, 320], [846, 262]], 0.88, -1, { ...F, eyes: 'open', seed: 6, head: 6 }); M.sword([866, 336], [846, 446], [786, 380], -106, 156, 11); }
  // the Billman's glow first, then the Duelist, then the Billman again without it: his hand lies on that shoulder
  const b = BM.bill(C, [372, 398], [760, 92], { side: 1, k: 0.86, hk: 1.42 }), P = BM.man(C, { at: [498, 380], scale: 0.88, pose: { torso: 6, head: -2 }, feet: { n: [376, 572], f: [640, 572] }, bill: b, n: [290, 250], f: 0.6, open: { n: 170 }, lit, noBill: true, el: { n: -1 } }); P.put();
  const D = BM.duel(C, { torso: -4, head: 16, cape: 4 }, { at: [254, 392], scale: 0.74 }, { n: [276, 326], f: [340, 366], feet: { n: [184, 552], f: [306, 552] } }, { lit }); D.put(); U.rapier(C, D.fist('f'), 62, 150, { k: 0.9 }); D.top(['hand_f']); D3.slit(C, [[230, 424], [246, 432], [266, 432], [280, 426]], 5); D3.thinRun(C, [[246, 432], [245, 456], [248, 484]], 4.4, 3); D3.thinRun(C, [[264, 432], [266, 450], [264, 466]], 3.4, 6);
  F5.noGlow(C, () => P.putWith(b, 214)); D5.rimmed(C, () => P.over(['fist_f']), { r: 1.4, col: '#ffd8a0', op: 0.45 });
  for (let i = 0, r = PV.rng11(6); i < 34; i++) PV.fleck(C, [r() * 1120, r() * 520], 1.4 + r() * 2.4, [(r() - 0.5), -1], 4, 0.9); return C.svg(); };
