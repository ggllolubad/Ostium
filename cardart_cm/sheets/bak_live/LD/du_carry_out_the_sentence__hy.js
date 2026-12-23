'use strict';
// Behead (batch du-H, 2026-12-22). The sluice of an old mill dam, dead poplars standing in the pond. He has come right round with the great sword, level -> it has gone through and out at the other side -> the foe still stands, its axe still up, and its hood lifts off its shoulders on one rope of blood.
// Anchor: the gap between hood and shoulders. Layers: pond, poplars, mill -> dam -> foe's body -> blood -> blade -> hood -> him.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), B2 = require('../parts_bm2'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_carry_out_the_sentence', { land: [420, 250] }), L = [620, 160], lit = '#e8ecd8'; H.millDam(C);
  const M = H.headless(C, [[330, 640], [334, 560], [338, 470], [346, 390], [356, 336]], 0.96, 1, { L, lit, glow: 0.24, rimW: 4.6, seed: 5 });
  M.axe([296, 388], [188, 366], [160, 252], -98, 104, 76, -1, 90); M.arm([384, 418], [462, 478], [540, 424], 'open', true);
  const g = [742, 274], a = 181, k = 1.08; H.neckGush(C, [362, 332], [312, 196]); 
  H.heading(C, g, a, 498, { k, w: 21, part: 'blade' }); H.edgeSmear(C, g, a, 272, 452, 21, k, { drips: [[0.16, 26, 6], [0.47, 40, 7], [0.62, 17, 5], [0.86, 30, 6]] }); H.flyHood(C, [304, 178], 0.96, -40, { L, lit, seed: 5 });
  const o = { at: [900, 390], scale: 0.98, mirror: true, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [790, 1010], 606);
  const R = U.fit(C, 'duelist', { torso: 18, head: -4, cape: 50, sash: 40 }, o, { f: g, n: H.rearOf(g, a, k), feet: { n: [768, 578], f: [1036, 580] }, heel: { f: 24 } });
  H.twoHand(C, R, { dx: -6, dy: 4, rim: '#f0f0dc' }, () => H.heading(C, g, a, 498, { k, part: 'hilt' })); return C.svg(); };
