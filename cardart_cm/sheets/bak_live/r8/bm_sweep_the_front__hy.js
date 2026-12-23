'use strict';
// Sweep the Front (live repair 2026-12-22). A threshing floor by moonlight, chaff in the air. From a wide stance he has swept the bill low across the front -> the first foe is already flat on its back at the right, knees up; the blade has just caught the second behind the
// shins and thrown its legs up: it goes over backward, head lower than its feet, arms out, its sword flying. Anchor: shins on the blade. Light: the open barn door behind.
const K = require('../r2kit'), BM = require('../parts_bm'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), D4 = require('../parts_du4'), D5 = require('../parts_du5'), { hy } = K;
module.exports = () => { const C = hy.card('bm_sweep_the_front', { land: [620, 220] }), lit = '#ffe0a8', L = [620, 120]; X.threshBarn(C, {}); PV.halo(C, [620, 330], 520, 0.45, '#ffd898');
  BM.shade(C, 180, 596, 180); BM.shade(C, 740, 566, 170, 0.45); BM.shade(C, 930, 598, 200, 0.6);
  const F = { L, lit, glow: 0.12, rimW: 4, shadow: false }, M0 = PV.cloak(C, { spine: [[-300, 0], [-300, 10], [-300, 20], [-300, 30], [-300, 40]], k: 0.1, ...F });
  // the first, down: flat on its back, head to the right, knees up, one arm flung out behind its head
  { D4.dustPuffs(C, [[706, 592, 26], [1070, 590, 30]], 5); BM.foeLeg(C, M0, [772, 562], [716, 500], [690, 570], -174, 0.6); BM.foeLeg(C, M0, [776, 572], [718, 556], [654, 588], -108, 0.6);
    const M = Y.foe(C, [[766, 566], [818, 560], [868, 560], [910, 562], [938, 564]], 0.6, -1, { ...F, eyes: 'wide', seed: 9, head: 4, w: [74, 84, 86, 80, 42] }); D5.limb5(C, M, [904, 546], [968, 502], [1036, 492], 0.6, { hand: 'open' }); D5.limb5(C, M, [916, 574], [850, 586], [888, 548], 0.6, { hand: 'fist', fade: 135 }); }
  const b = BM.bill(C, [-6, 208], [610, 432], { side: -1, k: 0.92, hk: 1.45 }), h = b.heel;
  PV.arcStreak(C, PV.curve([[380, 604], [500, 598], [600, 564], [650, 500], [630, 428]], 40), 2, 16, { col: '#fff0c8', op: 0.4 });
  // the second, going over
  BM.foeLeg(C, M0, [668, 372], [588, 300], [520, 262], -118, 0.74); b.put();
  BM.foeLeg(C, M0, [668, 396], [602, 330], [h[0] - 6, h[1] - 14], -128, 0.74); b.over([[90, 34], [106, 14], [205, 12], [210, 95], [90, 95]]);
  { const M = Y.foe(C, [[640, 378], [696, 366], [750, 366], [800, 380], [830, 396]], 0.7, -1, { ...F, eyes: 'wide', seed: 5, head: 6, w: [78, 86, 86, 80, 42], far: { el: [842, 268], wr: [856, 194], hand: 'open' } }); D5.limb5(C, M, [766, 372], [722, 292], [752, 214], 0.7, { hand: 'open' }); }
  const P = BM.man(C, { at: [176, 382], scale: 0.86, pose: { torso: 14, head: 0 }, feet: { n: [40, 566], f: [318, 566] }, bill: b, n: 0.18, f: 0.6, lit, noBill: true, el: { n: 1 } }); P.put(); C.def('<clipPath id="sw"><path d="M-20,-20H400V640H-20Z"/></clipPath>'); C.raw('<g clip-path="url(#sw)">'); b.put(); C.raw('</g>'); P.over(['fist_f', 'arm_n', 'spaulder', 'fist_n']);
  W.sword(C, [984, 226], [1060, 130], { w: 11 }); for (let i = 0, r = PV.rng11(8); i < 60; i++) { const x = 330 + r() * 780, y = 380 + r() * 210, s = 4 + r() * 8, a = r() * 3.1; if (x > 900 && y > 490) continue; X.line(C, [[x, y], [x + Math.cos(a) * s, y + Math.sin(a) * s]], 2.2, i % 3 ? '#f4d898' : '#8a6a3c', 0.85); } return C.svg(); };
