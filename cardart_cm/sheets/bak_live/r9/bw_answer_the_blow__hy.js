'use strict';
// Reprisal (helper C, 2026-12-22). A burial crypt under water to the shin, seen from low down. Down on one knee, he holds his door over himself on his far arm while an axe, a cleaver and a sword come down on it -> he is already rising, and the mace comes up from the water under another foe's chin guard -> the guard is driven up into the helm, its head snaps back.
// Anchor: the mace head under the chin guard. Layers: crypt, water -> arms from above -> door -> foe -> him, mace -> water.
const K = require('../r2kit'), W = require('../parts_bw'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), { strapGrip } = require('../parts_grip'), Q4 = require('../parts_fix4'), PV = require('../parts_pv'), X = require('../parts_x1'), HX = require('../parts_hx'), Z = require('../parts_bw7'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_answer_the_blow', { land: [396, 236] }), L = [372, 90], lit = '#e8ffdc';
  Z.floodCrypt(C, { L });
  let AX;
  // the one with the axe: up on a tomb chest behind them, bent forward over the door, both fists on the haft
  { const lx = (x0, y0, x1, y1, o) => X.block(C, x0, y0, x1, y1, Object.assign({ dark: '#0a1010', lite: '#cfe0c4', w: 4 }, o)); lx(836, 356, 1016, 500, { col: '#4e5c54', seed: 3 }); for (const x of [856, 912, 968]) lx(x, 384, x + 42, 484, { col: '#3e4a44', seed: x }); lx(820, 334, 1032, 360, { col: '#75877a', seed: 5 }); C.raw('<ellipse cx="914" cy="338" rx="70" ry="7" fill="#000" opacity="0.6" filter="url(#soft)"/>');
    const M = Y.foe(C, [[926, 342], [934, 272], [934, 208], [928, 150], [920, 126]], 0.69, -1, { L: [560, 40], lit, seed: 11, head: -8, eyes: 'open', col0: '#1c1a16', shadow: false }), hf = t => Z.L2([694, 80], [858, 128], t); AX = () => { M.arm([896, 150], [836, 146], hf(0.44), null); W.battleAxe(C, hf(1), hf(0), { W: 88, sd: -1 }); M.grip(hf(0.41), 16, 1.25); M.arm([946, 186], [894, 206], hf(0.79), null); M.grip(hf(0.76), 16, 1.25); }; }
  // the third foe, further back at the right, its sword on the door's low end
  { const k = 0.62, M = Y.foe(C, [[1078, 548], [1080, 466], [1080, 394], [1072, 334], [1064, 312]], k, -1, { L, lit, seed: 5, head: 4, eyes: 'open' }); M.arm([1062, 352], [1096, 268], [1044, 188], null); }
  const P = Z.door(C, [[546, 92], [576, 152], [908, 262], [944, 210]], [6, -26], { L, seed: 9, bands: [0.1, 0.5, 0.9], bw: 0.05 });
  // its axe is a hand deep in the edge of the boards
  AX();
  { Z.clip(C, Z.PL([P(-0.02, 0.3), P(1, 0.3), P(1, 0.445), P(-0.02, 0.445)]), () => Q4.grainRun(C, P(0.24, 0.38), P(0.23, 0.7), 13, { seed: 8 })); Z.clip(C, Z.PL([P(-0.02, 0.555), P(1, 0.555), P(1, 1), P(-0.02, 1)]), () => Q4.grainRun(C, P(0.23, 0.4), P(0.25, 0.74), 15, { seed: 4 })); W.chips(C, [636, 128], -140, 5, { spread: 60, R: 50, seed: 8, big: 0.9 }); }
  { const g = [1044, 188]; W.sword(C, g, [924, 208], { w: 11 }); PV.gripFist(C, g, [-0.98, 0.19], 0.62, { col: '#0c0807', rim: lit }); }
  for (const [t, d, n] of [[0.95, -20, 5]]) { const p = P(0, t); W.chips(C, [p[0] + 4, p[1] - 26], d, n, { spread: 60, R: 34, seed: n, big: 0.8 }); }
  { const k = 0.8, M = Y.foe(C, [[322, 640], [334, 520], [334, 410], [322, 330], [316, 298]], k, 1, { L, lit, seed: 8, eyes: 'none', head: 4, shadow: false }); M.sword([278, 348], [186, 340], [132, 266], -106, 170, 9); M.arm([352, 358], [414, 432], [384, 512], 'fist'); Z.spaulder(C, [292, 344], 0.9, 1, -8, { lit }); }
  const R = W.him(C, { torso: 16, head: -12 }, { at: [724, 468], scale: 0.88, mirror: true, feet: { n: [602, 570], f: [888, 578] } }, { n: { to: [486, 424], len: 1.45, bend: 1, mace: true, grip: -120, maxBend: 110 }, f: { to: [800, 206], len: 1.4, bend: -1, grip: 20, maxBend: 90 } }); Z.wake(C, [[1040, 536, 60]]);
  R.draw({ near: false }); Q4.unlit(() => R.top('n', ['upper', 'fore'])); Z.wake(C, [[604, 588, 60], [872, 594, 80], [304, 590, 90]], { seed: 7 });
  strapGrip(C, [800, 214], 20, 0.95); Q4.unlit(() => R.top('f', ['hand']));
  // its helm, its face to us, thrown back; the chin guard under it buckled up off its rivets by the mace
  { const c = [308, 180]; Z.helm(C, c, 0.62, -22, 1, { lit }); const Q = (x, y) => { const a = -20 * Z.D2; return [340 + x * Math.cos(a) - y * Math.sin(a), 262 + x * Math.sin(a) + y * Math.cos(a)]; }; Z.body(C, K.smooth([[-84, -22], [-40, -4], [10, 0], [46, -16], [58, -34], [64, -4], [44, 30], [6, 44], [-44, 36], [-82, 10]].map(e => Q(...e)), true, 0.6), { col: '#a4aeb4', dark: '#14171a', lite: '#ffffff', w: 6, r: 10, sh: [-3, 8] }); Z.line(C, [Q(-70, 2), Q(-30, 18), Q(8, 20), Q(48, 0)], 3, '#1a1d20', 0.8); for (const [x, y] of [[-66, -8], [48, -14]]) PV.rivet(C, Q(x, y), 6, '#dfe6e8'); }
  Z.spit(C, [420, 200], -60, 40); PV.halo(C, [388, 236], 90, 0.5, '#fff0c0'); { const m = R.maceHead_n, w = R.wr_n, l = Math.hypot(m[0] - w[0], m[1] - w[1]), v = [(m[0] - w[0]) / l, (m[1] - w[1]) / l]; Q4.darkHaft(C, [w[0] - v[0] * 32, w[1] - v[1] * 32], [m[0] - v[0] * 50, m[1] - v[1] * 50], 11); } Z.maceOn(C, R, 1.12); Q4.unlit(() => R.top('n', ['hand']));
  return C.svg();
};
