'use strict';
// Heft (EF, 2026-12-23). A potter's yard in the morning. A full amphora by both its handles, he has swung it round with his whole body -> its foot goes into the foe's chest -> its striking end breaks open, thick jagged clay, and the course bursts out of the break and seeps from the cracks behind it.
// EV1, 23 Dec: round ragged holes, uneven slime. Anchor: the foot of the jar on the breast. Layers: yard -> foe -> course on it -> his far side -> jar, broken off -> cracks -> both hands -> blow.
const N = require('../parts_el24'), X = require('../parts_el17'), { E9, K, A, PV, M, hy, G, lerp, foe10, him7 } = X;
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_weight_of_the_vessel', { land: [700, 300], course }), cl = M.CC[course][3], c = X.potteryYard(C), z = 2.32, k = c.s(z) * 1.8 / 606;
  X.feet(C, c, -0.7, z); X.feet(C, c, 0.92, z);
  const F = foe10(C, c, [0.92, z], { L: [620, 300], lit: cl, glow: 0.4, bend: [-26, -10, 14, 50, 72], dy: [0, 2, 8, 20, 30], face: -1, head: -16, eyes: 'wide', seed: 5, back: { arm: [[88, -232], [158, -262], [170, -356]], axe: [-70, 92, 64, -1, 60] } });
  const h = F.at(18.6, 0.5); F.solid(() => { if (course === 'void') A.clipTo(C, F.outline, () => { N.hole24(C, [h[0] + 28, h[1] + 96], 21, 25, { seed: 5, a: 10 }); N.hole24(C, [h[0] - 6, h[1] + 142], 11, 13, { seed: 8 }); }); else if (course === 'toxin') N.slime24(C, [h[0] + 26, h[1] + 128], 34, { seed: 9, F, runs: N.RUNS_S }); else X.take17(C, course, F, [h[0] + 12, h[1] + 6], 58, { seed: 6, c: [h[0] + 34, h[1] + 112], drift: 0.3 }); }); F.front([20, -232], [-66, -262], [-92, -346], 'open');
  const L = 284, deg = 183, foot = [h[0] - 4, h[1] - 14], J = X.amphora12(C, foot, deg, L, { R: 0.255 });
  const n = J.h(1), u = J.h(-1), lo = n[1] > u[1] ? n : u, up = n[1] > u[1] ? u : n;
  const m = him7(C, c, [-0.7, z], { torso: 18, head: -14 }, { course, bag: false, legs: { n: -120, f: 104 }, hipY: 272, lit: { rim: cl } }, { n: { to: lo, grip: deg - 90, bend: 1, len: 1.05 }, f: { to: up, grip: deg - 90, bend: 1, len: 1.2 } });
  m.draw(); X.broken17(C, J, [[-0.3, 0.17], [-0.2, 0.2], [-0.14, 0.31], [-0.06, 0.22], [0.02, 0.26], [0.08, 0.19], [0.15, 0.29], [0.21, 0.23], [0.3, 0.2]], course, o => { const e = [foot[0] + 4, foot[1] + 2], b = [o[0] - 26, o[1]]; if (course === 'frost') { for (const [dy, a, l, w] of [[-34, -34, 76, 26], [30, 24, 70, 24], [-14, -12, 92, 30], [14, 8, 84, 28], [-2, -58, 58, 22]]) M.chunk(C, [b[0], b[1] + dy], a, l, w, { seed: 40 + dy }); } else if (course === 'lightning') { for (const [dy, s] of [[-26, 3], [18, 6]]) X.bolt17(C, [[b[0], b[1] + dy], [(b[0] + e[0]) / 2, b[1] + dy * 0.8], e], 9, { seed: s, step: 16, twigs: [[0.5, dy < 0 ? -1 : 1, 0.6]] }); } else E9.strand9(C, course, [b, [(b[0] + e[0]) / 2, b[1] - 6], [e[0] + 10, e[1]]], course === 'fire' || course === 'void' ? 40 : 27, { seed: 5, w0: 0.9, end: 0.95, drops: 10 }); });
  const q = (a, b) => J.Q(a, b * J.rAt(a));
  X.clip(C, J.outline, () => { for (const [a, w, s, runs, licks] of [[[q(0.3, 0.6), q(0.42, 0.5), q(0.52, 0.56), q(0.68, 0.36)], 13, 3, [[0.16, 46, 3], [0.55, 24, -2]], [[0.2, 30]]], [[q(0.21, 0.24), q(0.33, 0.1), q(0.44, 0.12)], 9, 12, [[0.4, 26, 2]], []], [[q(0.26, -0.3), q(0.38, -0.42), q(0.48, -0.36), q(0.62, -0.52)], 13, 8, [[0.2, 40, 4], [0.6, 24, -3]], [[0.34, 26]]]]) X.crack17(C, course, a, w, { seed: s, runs, licks: course === 'fire' ? licks : [] }); });
  F.solid(() => { X.hit10(C, course, [foot[0] + 8, foot[1]], 58, { dir: [1, -0.1], seed: 5, avoid: F.keep(56) }); });
  for (const [x, y, z, a, bd] of [[-30, -62, 17, 20, 1], [-66, 78, 20, -30, 0], [6, -96, 11, 60, 0], [-20, 104, 12, 10, 0], [-104, -84, 9, 40, 0]]) X.sherd12(C, [foot[0] + x, foot[1] + y], z, a, { seed: Math.round(z), band: !!bd });
  m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n'); F.eyes();
  return C.svg();
});
module.exports.courses = true;
