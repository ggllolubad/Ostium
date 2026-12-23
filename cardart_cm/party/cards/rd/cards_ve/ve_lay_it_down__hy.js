'use strict';
// Bier. On the ramp of a church, torches flaring in the rain, he heaves up the shafts of a tall draped bier: it tips over its axle, the pall flies up off it, one corner still caught on its edge, and the heaped light of all his courses slides down on to a foe.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), EL = require('../parts_el2'), E4 = require('../parts_el4'), E9 = require('../parts_el9'), V3 = require('../parts_ve3'), D = require('../parts_ve7'), { hy } = K;
module.exports = () => { const C = hy.card('ve_lay_it_down', { land: [860, 330] }), lit = '#ffcf90', G = D.churchRamp(C, {});
  const ax = [606, 474], R0 = 70, b = D.wheeledBier(C, ax, 20, R0, 'back'), Q = b.Q, T = b.top, U = (u, v) => Q(u, T - v);
  // the foe under it: thrown back on its heels, arm up, sword still in its fist
  V.shade(C, 990, 596, 120, 13, 0.6); const F = B.foe(C, [966, 596], 520, -1, { bend: [-10, -4, 8, 26, 40], dy: [0, 0, 2, 6, 10], head: 4, L: [760, 220], lit, eyes: 'wide', seed: 6 });
  V.dagger(C, F, F.sh(-1), [1084, 336], [1072, 244], -76, 128, 0.95);
  // the pall, torn off by the wind of it
  D.softPall(C, [U(-250, 6), U(-262, 60), [392, 156], [452, 78], [544, 40], [640, 48], [724, 92]], [U(-120, 4), U(-112, 40), [520, 262], [566, 224], [622, 206], [676, 214], [722, 196]]);
  // the heap of his courses on the board, each its own matter
  PV.halo(C, U(40, 60), 250, 0.85, '#ffe2b0'); PV.halo(C, U(60, 40), 130, 0.9, '#fff6e0');
  E4.torn(C, [U(-196, 6), U(-190, 52), U(-150, 86), U(-104, 80), U(-76, 40), U(-84, 4)], { seed: 4, rim: 5, jit: 6 });
  PV.flames(C, Array.from({ length: 9 }, (_, i) => ({ b: U(22 + i * 13, 44 + (i % 3) * 6), a: -78 + (i % 4) * 7, L: 74 + (i * 37) % 50, w: 19, s: (i % 2 ? 9 : -8) })), { glow: 0.7 });
  [[-66, 0, -118, 92, 34, 3], [-26, 2, -84, 104, 38, 5], [-50, 0, -96, 66, 30, 8], [8, 0, -62, 78, 32, 9], [-88, 0, -140, 58, 26, 11]].forEach(([u, v, g, l, w, sd]) => EL.chunk(C, U(u, v), g, l, w, { seed: sd }));
  D.wheeledBier(C, ax, 20, R0, 'front'); D.pallCorner(C, [U(-236, 16), U(-150, 14), U(-138, -34), U(-158, -74), U(-184, -58), U(-206, -84), U(-236, -52), U(-246, -20)]);
  V3.mass(C, [[U(-2, 2), U(8, 20), U(30, 26), U(52, 46), U(80, 40), U(98, 24), U(128, 22), U(146, 4), U(124, -9), U(84, -7), U(56, -14), U(18, -8)]], [[[U(38, -8), U(40, -40), U(36, -74)], 14], [[U(76, -10), U(78, -34), U(80, -50)], 11], [[U(108, -8), U(110, -52), U(106, -96)], 15]], { col: '#86ba2c', dp: '#1c340a', lt: '#f0ffb0', lo: '#557f1a', lw: 2.4 }, { seed: 5 });
  // over its end and on to the foe
  F.arm(F.sh(1), [902, 318], [868, 226], 'open');
  E9.flame9(C, [U(70, 70), [772, 310], [850, 304], [926, 336], [962, 392]], 34, { seed: 5, w0: 0.5, end: 0.7, licks: 11 });
  B.waterRun(C, [U(112, 26), [790, 384], [850, 386], [912, 424], [934, 470]], [12, 26, 24, 24, 12], { seed: 8, drops: 16, jit: 0.42 });
  B.noWash(C, () => EL.hit(C, 'water', [944, 478], 62, { dir: [0.7, 0.6], seed: 7 }));
  for (const [x, y, g, l, w, sd] of [[812, 342, 24, 44, 26, 21], [872, 350, 70, 50, 30, 23], [800, 446, 130, 40, 24, 25], [872, 478, 40, 46, 28, 27], [918, 366, -20, 36, 24, 29]]) EL.chunk(C, [x, y], g, l, w, { seed: sd });
  EL.arc(C, U(-120, 78), U(60, 100), { w: 8, w1: 6, seed: 5, br: 4 }); EL.arc(C, U(60, 100), [884, 288], { w: 7, w1: 5, seed: 9, br: 3 }); EL.arc(C, [884, 288], [956, 384], { w: 6, w1: 3, seed: 12, br: 3 });
  // him: both fists on the shaft ends, heaving them up
  const gn = Q(-326, T + 6), gf = Q(-276, T - 22), pole = (u0, u1, v, w, col, lite) => A.tube(C, [Q(u0, v), Q((u0 + u1) / 2, v), Q(u1, v)], w, w, { col, dark: '#1a0e07', lite, w: 4 });
  const R = M.monk(C, { torso: 2, head: 6 }, { at: [246, 350], scale: 0.8, lit: { dx: 7, rim: lit }, legs: { n: { a: [152, 526] }, f: { a: [318, 540] } } }, { n: { to: gn, grip: 20, bend: 1, drop: 30 }, f: { to: gf, grip: 20, bend: 1, drop: 30, } });
  R.shadow(156, 550, 70); R.shadow(322, 562, 70); V.bright(C, 1.2, () => R.draw({ near: false }), [1.04, 1, 0.92]); pole(-322, -246, T - 22, 13, '#6a4628', '#d89c60'); V.bright(C, 1.2, () => R.top('f', ['hand']), [1.04, 1, 0.92]); pole(-370, -246, T + 6, 16, '#8a5c34', '#ffc888'); V.bright(C, 1.2, () => R.top('n'), [1.04, 1, 0.92]);
  B.rainSlant(C, 90, 5, 0.42);
  return C.svg(); };
