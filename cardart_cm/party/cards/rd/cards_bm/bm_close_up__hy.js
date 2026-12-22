'use strict';
// Close Up (bm, 2026-12-22). The street of a burnt village. The Duelist is hurt and was in front -> the Billman has stepped through past them, his shoulder putting them back behind him -> the haft is already level, its point between the two swords that were coming.
// Anchor: the bill between the swords. Light: fires still in the houses, right and behind. Layers: street -> foes -> duelist -> him, bill -> embers.
const K = require('../r2kit'), BM = require('../parts_bm'), PV = require('../parts_pv'), Y = require('../parts_x2'), U = require('../parts_du2'), { hy } = K;
module.exports = () => { const C = hy.card('bm_close_up', { land: [700, 260] }), lit = '#ffb878', L = [720, 260]; BM.burntStreet(C);
  BM.shade(C, 200, 586, 130); BM.shade(C, 500, 596, 180); BM.shade(C, 930, 592, 150); const F = { L, lit, glow: 0.1, rimW: 4 };
  { const M = Y.foe(C, [[1110, 590], [1106, 490], [1096, 390], [1080, 300], [1068, 246]], 0.84, -1, { ...F, eyes: 'slit', seed: 9, head: 6 }); M.sword([1070, 300], [1000, 250], [960, 160], -146, 190, 11); }
  { const M = Y.foe(C, [[968, 612], [962, 510], [950, 410], [926, 320], [908, 262]], 0.88, -1, { ...F, eyes: 'open', seed: 6, head: 6, }); M.sword([926, 330], [890, 440], [824, 418], -172, 196, 11); }
  const D = BM.duel(C, { torso: -8, head: 10, cape: 4 }, { at: [226, 380], scale: 0.84 }, { n: [272, 262], f: [306, 356], feet: { n: [150, 570], f: [286, 570] } }, { lit }); U.rapier(C, D.fist('f'), 66, 170, {}); D.put(); D.top(['hand_f']); BM.bleedDown(C, [[236, 272], [254, 284], [272, 280]], [[-10, 46, 8], [6, 74, 9]]); D.top(['hand_n']);
  const b = BM.bill(C, [330, 322], [846, 296], { side: 1, k: 0.86, hk: 1.4 }), P = BM.man(C, { at: [482, 380], scale: 0.88, pose: { torso: 12, head: -4 }, feet: { n: [366, 570], f: [620, 570] }, bill: b, n: 0.24, f: 0.74, lit }); P.put();
  for (let i = 0, r = PV.rng11(6); i < 34; i++) PV.fleck(C, [r() * 1120, r() * 520], 1.4 + r() * 2.4, [(r() - 0.5), -1], 4, 0.9); return C.svg(); };
