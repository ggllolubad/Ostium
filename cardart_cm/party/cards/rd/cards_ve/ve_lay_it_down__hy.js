'use strict';
// Bier. On the ramp of a church, torches flaring in the rain, he heaves up the shafts of a tall draped bier: it tips over its axle, the pall with its cross slides back along the plain coffin, and the heaped light of all his courses pours from under the coffin's foot on to a foe.
const FX1 = require('../parts_fxa'), K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), EL = require('../parts_el2'), E4 = require('../parts_el4'), E9 = require('../parts_el9'), V3 = require('../parts_ve3'), D = require('../parts_ve7'), { hy } = K;
const N30 = require('../parts_el30'); // VF, 23 Dec: no blunt ice blocks, pointed crystals out of one bank of rime
module.exports = () => N30.frost30(() => { const C = hy.card('ve_lay_it_down', { land: [860, 330] }), lit = '#ffcf90', G = D.churchRamp(C, {});
  const ax = [606, 474], R0 = 70, b = FX1.planeBier(C, ax, 20, R0, 'back'), Q = b.Q, T = b.top, U = (u, v) => Q(u, T - v);
  // the foe under it: thrown back on its heels, arm up, sword still in its fist
  V.shade(C, 990, 596, 120, 13, 0.6); const F = B.foe(C, [966, 596], 520, -1, { bend: [-10, -4, 8, 26, 40], dy: [0, 0, 2, 6, 10], head: 4, L: [760, 220], lit, eyes: 'wide', seed: 6 });
  V.dagger(C, F, F.sh(-1), [1084, 336], [1072, 244], -76, 128, 0.95);
  // under the lifted foot of the coffin: the light of his courses
  PV.halo(C, U(96, 16), 210, 0.9, '#ffe2b0'); PV.halo(C, U(96, 14), 90, 1, '#fffbe8');
  require('../parts_ve12').windStream(C, [U(76, 34), [716, 300], [764, 262], [830, 256], [930, 268]], 12, 26, 'void', { seed: 5 });
  [[84, 26, -58, 78, 30, 9], [112, 20, -30, 70, 28, 3], [60, 40, -84, 66, 26, 5]].forEach(([u, v, g, l, w, sd]) => EL.chunk(C, U(u, v), g, l, w, { seed: sd }));
  FX1.coffin(C, U, -206, 92, 78, 62, { lift: 26 });
  FX1.planeBier(C, ax, 20, R0, 'side');
  // the pall slides off it toward him, its corner still caught over the shaft: it hangs plumb, border, fringe and cross
  FX1.hungPall(C, [U(-240, 10), U(-222, 62), U(-202, 80), U(-160, 80), U(-96, 81)], s => 138 - 34 * s + 10 * Math.sin(s * 9), { cross: [0.6, 0.17], sway: -16, waves: 4 });
  FX1.planeBier(C, ax, 20, R0, 'wheel');
  V3.mass(C, [[U(66, 2), U(84, 15), U(108, 18), U(130, 26), U(152, 22), U(172, 14), U(192, 2), U(184, -12), U(150, -9), U(120, -13), U(88, -9), U(70, -8)]], [[[U(90, -8), U(96, -40), U(108, -70)], 12], [[U(128, -10), U(134, -34), U(142, -50)], 10], [[U(168, -8), U(182, -52), U(200, -92)], 14]], { col: '#86ba2c', dp: '#1c340a', lt: '#f0ffb0', lo: '#557f1a', lw: 2.4 }, { seed: 5 });
  // over its end and on to the foe
  F.arm(F.sh(1), [902, 318], [868, 226], 'open');
  E9.flame9(C, [U(88, 22), [762, 330], [850, 304], [926, 336], [962, 392]], 34, { seed: 5, w0: 0.5, end: 0.7, licks: 11 });
  B.waterRun(C, [U(104, 12), [790, 392], [850, 386], [912, 424], [934, 470]], [12, 26, 24, 24, 12], { seed: 8, drops: 16, jit: 0.42 });
  B.noWash(C, () => EL.hit(C, 'water', [944, 478], 62, { dir: [0.7, 0.6], seed: 7 }));
  for (const [x, y, g, l, w, sd] of [[812, 342, 24, 44, 26, 21], [872, 350, 70, 50, 30, 23], [800, 446, 130, 40, 24, 25], [872, 478, 40, 46, 28, 27], [918, 366, -20, 36, 24, 29]]) EL.splinter(C, [x, y], g, l * 1.35, w, { seed: sd });
  EL.arc(C, U(92, 20), [884, 288], { w: 7, w1: 5, seed: 9, br: 3 }); EL.arc(C, [884, 288], [956, 384], { w: 6, w1: 3, seed: 12, br: 3 });
  // him: both fists on the shaft ends, heaving them up
  const gn = Q(-326, T + 6), gf = Q(-276, T - 22), pole = (u0, u1, v, w, col, lite) => A.tube(C, [Q(u0, v), Q((u0 + u1) / 2, v), Q(u1, v)], w, w, { col, dark: '#1a0e07', lite, w: 4 });
  const R = M.monk(C, { torso: 2, head: 6 }, { at: [246, 350], scale: 0.8, lit: { dx: 7, rim: lit }, legs: { n: { a: [152, 526] }, f: { a: [318, 540] } } }, { n: { to: gn, grip: 20, bend: 1, drop: 30 }, f: { to: gf, grip: 20, bend: 1, drop: 30, } });
  R.shadow(156, 550, 70); R.shadow(322, 562, 70); FX1.crisp(C, () => R.draw({ near: false })); pole(-322, -246, T - 22, 13, '#6a4628', '#d89c60'); FX1.crisp(C, () => R.top('f', ['hand'])); pole(-370, -246, T + 6, 16, '#8a5c34', '#ffc888'); FX1.crisp(C, () => R.top('n'));
  B.rainSlant(C, 90, 5, 0.42);
  return C.svg(); });
