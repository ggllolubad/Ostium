'use strict';
// Haemorrhage (new picture, 2026-12-22; the bucket is gone). A castle court under snow at dusk. The duelist's point has gone in high in the foe's shoulder -> the blood comes down the black cloak in one wet sheet that parts into runs -> and
// spreads out from its hem in a broad red pool on the white snow; its sword has dropped.
// Anchor: the red down the cloak and on the snow. Layers: wall, gate, snow -> pool, sword -> foe -> blood -> its hand at the wound -> him -> rapier.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), W = require('../parts_bw'), T = require('../parts_tu'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_haemorrhage', { land: [400, 330] }), lit = '#f4ecf4', L = [620, 60]; T.snowCourt(C);
  const w = [420, 326], g = [712, 268];
  T.flatPool(C, [372, 580], 250, 34, { seed: 7, soak: '#d87a74' }); T.flatPool(C, [640, 594], 40, 7, { seed: 3, soak: '#d87a74' });
  W.sword(C, [150, 552], [40, 590], { w: 11 });
  const M = Y.foe(C, [[336, 584], [338, 498], [346, 410], [362, 312], [374, 254]], 0.86, 1, { L, lit, eyes: 'wide', seed: 5, head: -12, rimW: 4.4, glow: 0.1, shadow: false, far: { sh: [404, 330], el: [470, 424], wr: [512, 366], hand: 'open' } });
  M.arm([326, 332], [262, 408], [262, 496], 'open', true);
  T.bloodSheet(C, M.outline, [w[0] - 12, w[1] + 2], [[-1.0, 312, 500, 13], [-0.8, 332, 606, 22], [-0.5, 350, 470, 11], [-0.3, 362, 608, 28], [0, 382, 540, 14], [0.2, 396, 610, 26], [0.5, 416, 606, 16], [-0.9, 318, 430, 9]], { seed: 6, w: 34, h: 34 });
  const a = Math.atan2(w[1] - g[1], w[0] - g[0]) / U.D2, Lb = Math.hypot(w[0] - g[0], w[1] - g[1]) + 8;
  const o = { at: [846, 376], scale: 0.9, mirror: true, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 6, head: -4, cape: 26, sash: 22 }, o, { n: g, f: [960, 262], feet: { n: [738, 594], f: [986, 588] }, heel: { f: 10 } }); U.feetShadow(C, [742, 990], 606, 0.9);
  K.lit(C, () => R.draw(), { dx: -5, dy: 5, rim: lit });
  U.rapier(C, g, a, Lb, { k: 1.25, wet: [0.72, 1], lit: '#ffffff' }); U.rent(C, [[w[0] - 6, w[1] - 20], [w[0], w[1]], [w[0] - 5, w[1] + 20]], 7, [], { lit, flap: 0, seed: 4 }); R.top(['hand_n']);
  T.snowDots(C, 60, 9);
  return C.svg();
};
