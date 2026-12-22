'use strict';
// Hook the Knee (bm, 2026-12-22). A sheepfold in the snow. A swordsman stood with its back to a hurdle -> he is down low, the bill run in at shin height -> its hook is round behind the knee and he heaves it toward him -> the leg is jerked out from under, the foe goes over backward across the hurdle.
// Anchor: the hook behind the knee. Light: low winter sun, left. Layers: fold -> near hurdle -> second leg -> foe -> bill -> hooked leg -> the hook's crook in front of it -> him.
const K = require('../r2kit'), BM = require('../parts_bm'), PV = require('../parts_pv'), Y = require('../parts_x2'), W = require('../parts_bw'), { hy } = K;
module.exports = () => { const C = hy.card('bm_hook_the_knee', { land: [300, 260] }), lit = '#fff0d0', L = [260, 240]; BM.sheepfold(C);
  BM.shade(C, 230, 606, 210, 0.45); BM.shade(C, 840, 606, 200, 0.45); BM.hurdle(C, [850, 596], [1190, 586], 176, { seed: 9, n: 8, rows: 11, w: 11 });
  const b = BM.bill(C, [20, 350], [806, 474], { side: -1, k: 0.98, hk: 1.42 }), h = b.heel;
  const F = { L, lit, glow: 0.1, rimW: 4.4, wind: 0.2, shadow: false }, M = PV.cloak(C, { spine: [[-300, 0], [-300, 10], [-300, 20], [-300, 30], [-300, 40]], k: 0.1, ...F });
  BM.foeLeg(C, M, [800, 440], [748, 540], [790, 590], 176, 0.92);
  const N = Y.foe(C, [[744, 452], [796, 430], [856, 388], [916, 330], [962, 282]], 0.92, -1, { ...F, eyes: 'wide', seed: 5, head: -8, far: { el: [900, 206], wr: [846, 124], hand: 'open' } });
  N.arm([924, 366], [1030, 424], [1090, 356], 'open'); W.sword(C, [716, 176], [586, 40], { w: 13 });
  b.put(); BM.foeLeg(C, N, [800, 420], [h[0] - 16, h[1] - 50], [h[0] - 104, h[1] - 142], -62, 1.0); b.over([[106, 30], [128, 10], [200, 10], [210, 90], [112, 90]]);
  const P = BM.man(C, { at: [200, 432], scale: 0.98, pose: { torso: 20, head: -12 }, feet: { n: [48, 580], f: [392, 580] }, bill: b, n: 0.19, f: 0.66, lit, noBill: true }); P.put();
  return C.svg(); };
