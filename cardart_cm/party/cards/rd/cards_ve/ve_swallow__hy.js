'use strict';
// Swallow. At a fair among lit tents a foe thrusts a torch at his face; he leans in and drinks the fire off it in one long lick: the torch is bare black wood already, and the fire goes down his throat.
// Anchor: the lick of fire from the torch's head to his open lips. Layers: fair, tents -> foe, far arm -> torch, its fist -> him -> fire -> his lips, throat.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), G = require('../parts_ve10'), { hy } = K;
module.exports = () => { const C = hy.card('ve_swallow', { land: [560, 200] }), lit = '#ffc074'; G.fairGround(C, {});
  G.pavilion(C, [536, 470], 92, 196, { seed: 4, door: -0.1, pen: '#4c7ca0', stripe: '#3c5c80' }); G.pavilion(C, [70, 520], 150, 380, { seed: 6, door: 0.3 }); G.pavilion(C, [1066, 520], 140, 360, { seed: 8, door: -0.4, stripe: '#4c6c3c', pen: '#a83c2c' });
  const R = M.monk(C, { torso: 14, head: -4 }, { at: [236, 640], scale: 1.66, lit: { dx: -5, rim: lit } }, { n: { to: [316, 720], grip: -90, bend: 1, drop: 40 }, f: { to: [540, 430], open: true, view: 'palm', point: -60, bend: 1, drop: 40, curls: [0.2, 0.25, 0.3, 0.4] } }), m0 = R.mouth(), m = [m0[0] - 4, m0[1] - 12];
  const F = B.foe(C, [930, 1010], 960, -1, { bend: [40, 30, 10, -4, -14], dy: [0, 0, 0, 4, 8], head: 6, L: [560, 180], lit, eyes: 'wide', seed: 5, rimW: 4.4 });
  V.dagger(C, F, F.sh(-1), [1090, 520], [1076, 340], -98, 230, 1.6);
  const fist = [742, 372], T = G.charTorch(C, fist, -122, 196, 34, 90);
  F.arm(F.sh(1), [806, 540], fist, null); G.charTorch(C, fist, -122, 196, 34, 90); F.grip(fist, -122, 1.1);
  C6.inked(C, () => R.draw(), { k: 1.16, tint: [1.05, 1, 0.9], w: 4 });
  // the fire gone down his throat, and its light on his face
  const t = R.throat(), b = R.breast(); PV.halo(C, b, 170, 0.5, '#ff8a2a'); PV.halo(C, [t[0] + 8, t[1] - 2], 84, 0.75, '#ff7a1c'); PV.halo(C, [t[0] + 10, t[1] - 8], 34, 0.8, '#ffd070');
  for (const [q, w] of [[[[24, -34], [14, -16], [20, 4], [8, 26]], 7], [[[17, -10], [2, -2], [-4, 14], [-14, 26]], 4.4], [[[19, 0], [31, 8], [30, 22]], 4], [[[-1, 4], [-14, 2], [-22, 10]], 3]]) { const p = q.map(e => [t[0] + e[0], t[1] + e[1]]); G.torn(C, () => { G.L(C, p, w, '#c84c10', 0.8); G.L(C, p, w * 0.45, '#ffe49c', 1); }, { k: 6, freq: 0.05, seed: 3 }); }
  PV.halo(C, [m[0] - 16, m[1] - 16], 80, 0.55, '#ff9a3a'); G.P(C, G.S([[m[0] - 26, m[1] - 2], [m[0] - 12, m[1] - 12], [m[0] + 2, m[1] - 11], [m[0] + 3, m[1] + 9], [m[0] - 8, m[1] + 12], [m[0] - 20, m[1] + 8]], true, 0.8), '#5a1408', G.ST(3.4)); PV.halo(C, [m[0] - 6, m[1]], 14, 1, '#ffd070');
  G.fireLick(C, [T.head, [604, 138], [546, 112], [486, 140], [458, 204], [430, 256], [m[0] + 2, m[1]]], 30);
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
