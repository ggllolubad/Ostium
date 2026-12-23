'use strict';
// Through and Through (urgent2 2026-12-22). A gorge by day. Four foes with cleavers charge him in file along a narrow plank bridge -> from one knee on the near cliff he has loosed one great bolt down the length of it -> it has gone in at every breast and out at every back, and flies on
// over the far cliff, wet. Anchor: the bolt. Layers: gorge, cliffs, bridge -> flight line -> foes far to near, wounds -> bolt -> him, bow.
const K = require('../r2kit'), A = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), S9 = require('../parts_pvs'), N = require('../parts_pvu'), G9 = S9.G, { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_through_and_through', { land: [640, 250] }), s = 0.58, lit = '#fff0c8', L = [560, 20], r = A.rng11(5); Y.gorgeDay(C); Y.plankBridge(C, 214, 1010, 452);
  const base = { torso: 3, thigh_f: -63, shin_f: 44, thigh_n: -18, shin_n: 78 }, him = G9.bowman(C, base, { at: [124, 402], scale: s, lit: { dx: -4, dy: 3, rim: lit } }, { deg: 0.4, cant: 42, span: 1.3 }), m = him.X.muzzle, u = him.X.u, P1 = a => [m[0] + u[0] * a, m[1] + u[1] * a], yAt = x => m[1] + u[1] / u[0] * (x - m[0]);
  const tip = [1110, yAt(1110)]; C.raw(`<path d="M${m.map(f)}L${tip.map(f)}" stroke="#fffaf0" stroke-width="12" opacity="0.4" filter="url(#soft)"/>`); A.arcStreak(C, [P1(20), P1(300), P1(600), [1000, yAt(1000)]], 3, 5, { col: '#ffffff', op: 0.95 });
  const G = [[914, 0.53, 9, 0], [768, 0.535, 6, 1], [622, 0.54, 4, 2], [470, 0.55, 3, 3]];
  for (const [x, k, sd, i] of G) { const y = 452, le = [6, 18, 26, 30][i], sp = [[x + le, y], [x + le * 0.8, y - 118 * k], [x + le * 0.3, y - 224 * k], [x - le * 0.5, y - 312 * k], [x - le * 1.3, y - 362 * k]], M = Y.foe(C, sp, k, -1, { L, lit, eyes: 'wide', seed: sd, head: [-14, 4, -4, 8][i], wind: 0.35, rimW: 3 }), S = (a, b) => [x + a * k, y + b * k], yb = yAt(x);
    if (i === 3) { M.cleaver(S(44, -316), S(84, -404), S(26, -478), -84, 1, 1.1); M.arm(S(-54, -296), S(-104, -210), S(-146, -140), 'open'); }
    if (i === 2) { M.arm(S(-54, -300), S(-96, -214), S(-40, -186), 'open', true); M.cleaver(S(46, -310), S(92, -338), S(88, -430), -94, 1, 1.1); }
    if (i === 1) { M.cleaver(S(50, -316), S(118, -380), S(66, -474), -94, 1, 1.1); M.arm(S(-50, -300), S(-104, -220), S(-150, -166), 'open'); }
    if (i === 0) { M.arm(S(-52, -300), S(-104, -226), S(-34, -196), 'open', true); M.cleaver(S(56, -300), S(130, -290), S(160, -210), 50, -1, 1.15); }
    // in at the breast, out at the back
    const e = [x - 14 * k + le * 0.2, yb]; S9.gore(C, e, 0.62, { runs: [[2, 104, 3.6], [-7, 40, 3]], seed: sd }); N.exitWound(C, [x + 80 * k, yAt(x + 80 * k)], u, 0.72, { seed: sd + 2 }); }
  A.bolt(C, tip, u, 124, { w: 11, head: 'broad', vane: '#e8dcb8' }); U.drops(C, [tip[0] - 130, tip[1] + 6], [tip[0] - 40, tip[1] + 34], 7, { r0: 4, spread: 12, sag: 10 }); X.line(C, [[tip[0] - 40, tip[1] - 2], [tip[0] - 66, tip[1] - 3]], 6, '#a01c12');
  X.body(C, smooth([[-20, 508], [60, 502], [180, 504], [286, 512], [316, 530], [296, 570], [312, 640], [-20, 640]], true, 0.3), { col: '#4c5046', dark: '#141a18', lite: '#f0e8c0', w: 7, r: 14 }); Y.grass(C, [[-10, 300, 510, 512, 90, 22]], { lit: '#d8d4a0', dark: '#1c2018', mid: '#5c6a44' }); C.raw(`<ellipse cx="146" cy="512" rx="130" ry="11" fill="#000" opacity="0.5" filter="url(#soft)"/>`); him.put();
  return C.svg();
};
