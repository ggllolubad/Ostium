'use strict';
// Close Up (bm, 2026-12-22). The street of a burnt village. The Duelist is hurt and was in front -> the Billman has stepped through past them, his shoulder putting them back behind him -> the haft is already level, its point between the two swords that were coming.
// Anchor: the bill between the swords. Light: fires still in the houses, right and behind. Layers: street -> foes -> duelist -> him, bill -> embers.
const K = require('../r2kit'), BM = require('../parts_bm'), PV = require('../parts_pv'), Y = require('../parts_x2'), U = require('../parts_du2'), { hy } = K;
module.exports = () => { const C = hy.card('bm_close_up', { land: [700, 260] }), lit = '#ffb878', L = [720, 260]; BM.burntStreet(C);
  BM.shade(C, 190, 570, 110); BM.shade(C, 520, 598, 180); BM.shade(C, 900, 600, 140); BM.shade(C, 1068, 566, 90); const F = { L, lit, glow: 0.1, rimW: 4 };
  { const M = Y.foe(C, [[1070, 566], [1070, 470], [1068, 380], [1062, 306], [1056, 262]], 0.74, -1, { ...F, eyes: 'slit', seed: 9, head: 4 }); M.sword([1040, 312], [978, 366], [964, 280], -93, 176, 10); }
  { const M = Y.foe(C, [[900, 612], [900, 510], [888, 410], [864, 320], [846, 262]], 0.88, -1, { ...F, eyes: 'open', seed: 6, head: 6 }); M.sword([866, 336], [846, 446], [786, 380], -106, 156, 11); }
  const D = BM.duel(C, { torso: -4, head: 16, cape: 4 }, { at: [210, 392], scale: 0.74 }, { n: [262, 300], f: [286, 388], feet: { n: [140, 552], f: [262, 552] } }, { lit }); U.rapier(C, D.fist('f'), 74, 150, {}); D.put(); D.top(['hand_f']); BM.bleedDown(C, [[232, 304], [248, 314], [262, 312]], [[-8, 46, 8], [6, 70, 8]]); D.top(['hand_n']);
  const b = BM.bill(C, [366, 440], [752, 122], { side: 1, k: 0.86, hk: 1.42 }), P = BM.man(C, { at: [498, 380], scale: 0.88, pose: { torso: 6, head: -2 }, feet: { n: [376, 572], f: [640, 572] }, bill: b, n: [306, 262], f: 0.66, open: { n: 170 }, lit, noBill: true, el: { n: -1 } }); P.putWith(b, 214);
  for (let i = 0, r = PV.rng11(6); i < 34; i++) PV.fleck(C, [r() * 1120, r() * 520], 1.4 + r() * 2.4, [(r() - 0.5), -1], 4, 0.9); return C.svg(); };
