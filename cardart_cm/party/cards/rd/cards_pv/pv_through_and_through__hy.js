'use strict';
// Through and Through (urgent2 2026-12-22). A gorge by day. Four foes with cleavers charge him in file along a narrow plank bridge -> from one knee on the near cliff he has loosed one great bolt down the length of it -> it has gone in at every breast and out at every back, and flies on
// over the far cliff, wet. Anchor: the bolt. Layers: gorge, cliffs, bridge -> flight line -> foes far to near, wounds -> bolt -> him, bow.
const K = require('../r2kit'), A = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_through_and_through', { land: [640, 250] }), s = 0.64, lit = '#fff0c8', L = [560, 20], r = A.rng11(5); Y.gorgeDay(C); Y.plankBridge(C, 214, 1010, 452);
  const o = { at: [112, 398], scale: s, rot: 0, free: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige] }, base = { torso: 3, thigh_f: -63, shin_f: 44, thigh_n: -18, shin_n: 78 }, R0 = A.hero(C, base, o), hj = R0.J('head'), Q = A.aim(C, base, o, { butt: [hj[0] + 14 * s, hj[1] - 18 * s], deg: 3, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] });
  A.log('pv_through_and_through', `shin ${Math.max(...R0.pts('shin_n').map(p => p[1])).toFixed(0)} d ${Q.d}`);
  const XB = A.bow3(C, Q.B, { s, state: 'loosed', cant: 42, span: 1.3 }), m = XB.muzzle, u = Q.B.dir, P1 = a => [m[0] + u[0] * a, m[1] + u[1] * a], yAt = x => m[1] + u[1] / u[0] * (x - m[0]);
  const tip = [1106, yAt(1106)]; C.raw(`<path d="M${m.map(f)}L${tip.map(f)}" stroke="#fffaf0" stroke-width="12" opacity="0.4" filter="url(#soft)"/>`); A.arcStreak(C, [P1(20), P1(300), P1(600), [1000, yAt(1000)]], 3, 5, { col: '#ffffff', op: 0.95 });
  const G = [[884, 0.55, 9, 0], [746, 0.555, 6, 1], [604, 0.56, 4, 2], [462, 0.57, 3, 3]];
  for (const [x, k, sd, i] of G) { const y = 452, le = [6, 18, 26, 30][i], sp = [[x + le, y], [x + le * 0.8, y - 118 * k], [x + le * 0.3, y - 224 * k], [x - le * 0.5, y - 312 * k], [x - le * 1.3, y - 362 * k]], M = Y.foe(C, sp, k, -1, { L, lit, eyes: 'wide', seed: sd, head: [-14, 4, -4, 8][i], wind: 0.35, rimW: 3 }), S = (a, b) => [x + a * k, y + b * k], yb = yAt(x);
    if (i === 3) { M.cleaver(S(40, -316), S(96, -392), S(30, -470), -122, -1, 1.15); M.arm(S(-60, -300), S(-128, -250), S(-190, -290), 'open'); }
    if (i === 2) { M.arm(S(-54, -300), S(-110, -230), S(-160, -262), 'open'); M.cleaver(S(46, -306), S(104, -250), S(96, -160), 96, -1, 1.15); }
    if (i === 1) { M.cleaver(S(50, -316), S(118, -380), S(82, -470), -100, -1, 1.15); M.arm(S(-50, -300), S(-96, -214), S(-44, -190), 'open', true); }
    if (i === 0) { M.arm(S(-50, -300), S(-120, -336), S(-150, -424), 'open'); M.cleaver(S(56, -300), S(130, -290), S(160, -210), 50, -1, 1.15); }
    // in at the breast, out at the back
    const e = [x - 14 * k + le * 0.2, yb]; A.pierce(C, e, u, 0.52, { runs: [[-3, 60], [6, 92]], lit, seed: sd }); const b = [x + 84 * k, yAt(x + 84 * k)]; for (let j = 0; j < 9; j++) { const a = (r() - 0.5) * 0.75 + 0.06, l = 16 + r() * 42; A.fleck(C, [b[0] + Math.cos(a) * l, b[1] + Math.sin(a) * l + l * 0.12], 1.8 + r() * 2.8, [Math.cos(a), Math.sin(a)], 3.4, 0); X.line(C, [[b[0] + Math.cos(a) * l * 0.35, b[1] + Math.sin(a) * l * 0.35], [b[0] + Math.cos(a) * l, b[1] + Math.sin(a) * l + 2]], 2.4 + r() * 2.6, r() < 0.7 ? '#a01c12' : '#5a0a08'); } }
  A.bolt(C, tip, u, 128, { w: 11, head: 'broad', vane: '#e8dcb8' }); U.drops(C, [tip[0] - 130, tip[1] + 6], [tip[0] - 40, tip[1] + 34], 7, { r0: 4, spread: 12, sag: 10 }); X.line(C, [[tip[0] - 40, tip[1] - 2], [tip[0] - 66, tip[1] - 3]], 6, '#a01c12');
  X.body(C, smooth([[-20, 508], [60, 502], [180, 504], [286, 512], [316, 530], [296, 570], [312, 640], [-20, 640]], true, 0.3), { col: '#4c5046', dark: '#141a18', lite: '#f0e8c0', w: 7, r: 14 }); Y.grass(C, [[-10, 300, 510, 512, 90, 22]], { lit: '#d8d4a0', dark: '#1c2018', mid: '#5c6a44' }); C.raw(`<ellipse cx="124" cy="512" rx="130" ry="11" fill="#000" opacity="0.5" filter="url(#soft)"/>`); A.bowman(C, Q, o, { s, state: 'loosed', cant: 42, span: 1.3 });
  return C.svg();
};
