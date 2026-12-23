'use strict';
// Conflux (EA, 2026-12-22). The paved point where two rivers meet. Out of a foe's breast four courses are torn at once, each by its own way -> they meet in his open palm and tie themselves into one white knot -> its kick throws the foe back
// off its feet. Drawn with him at the left, turned over at the end. Layers: rivers, point -> foe -> four streams -> him -> knot on his palm.
const { K, A, PV, M, E6, V3, hy, f, smooth, G, foe7, him7, iceRush, riverPoint, whiteKnot, shadow } = require('../parts_el7');
module.exports = (course = 'fire') => {
  const C = hy.card('el_conflux', { land: [520, 260], course }), cl = M.CC[course][3], i0 = M.COURSES.indexOf(course), CS = [0, 1, 3, 4].map(k => M.COURSES[(i0 + k) % 6]), c = riverPoint(C);
  const F = foe7(C, c, [1.3, 2.5], { L: [540, 280], lit: '#fff0d0', glow: 0.4, bend: [-40, -10, 30, 78, 106], dy: [0, 6, 18, 34, 46], face: -1, head: -16, eyes: 'wide', seed: 5, near: { sh: [66, -252], el: [6, -316], wr: [-14, -398], hand: 'open' }, far: { sh: [112, -240], el: [186, -206], wr: [246, -258], hand: 'open' } });
  const h = F.at(18, 0.35), knot = [405, 186], ways = [[-120, 0.5], [-46, 0.42], [58, 0.5], [158, 0.46]], ord = [1, 0, 2, 3];
  ways.forEach(([dy, u], i) => { const cs = CS[ord[i]], a = [h[0] - 4, h[1] - 14 + i * 15], m = [a[0] + (knot[0] - a[0]) * u, a[1] + (knot[1] - a[1]) * u + dy], q = [a, [(a[0] + m[0]) / 2, (a[1] + m[1]) / 2 + dy * 0.28], m, [(m[0] + knot[0]) / 2, (m[1] + knot[1]) / 2 + dy * 0.3], [knot[0] + 6, knot[1]]];
    if (cs === 'frost') { for (let j = 0; j < 4; j++) iceRush(C, q[j], q[j + 1], 6 + j * 3, 9 + j * 3, 15, { seed: 5 + j }); } else if (cs === 'toxin') V3.slimeFlow(C, M, q, 17, { seed: 5 + i, w0: 0.4, hang: [[0.3, 30, 7], [0.5, 46, 9], [0.72, 26, 6]] }); else M.cast(C, cs, q[0], q[4], { path: q, w: 36, seed: 4 + i }); });
  M.light(C, course, h, 60, 0.7); C.raw(`<path d="${smooth([[-3, -34], [1, -20], [6, -13], [2, -4], [7, 6], [3, 15], [8, 24], [-2, 44], [-4, 26], [-8, 15], [-4, 5], [-9, -6], [-5, -17]].map(([x, y]) => [h[0] + x, h[1] + 8 + y]), true, 0.4)}" fill="#ffffff" stroke="#1a100c" stroke-width="2.4"/>`); PV.halo(C, [h[0], h[1] + 8], 44, 0.8, '#ffffff'); F.eyes();
  const m = him7(C, c, [-1.36, 2.5], { torso: -4, head: 2 }, { course, legs: { n: -78, f: 72 }, hipY: 280 }, (a, s) => ({ n: { to: [374, 220], open: true, spread: 0.6, curl: 0.3, wrist: 8, bend: 1, len: 1, tips: [CS[0], CS[1], CS[2], CS[3], CS[0]] }, f: { to: [a[0] + 60 * s, a[1] - 70 * s], grip: 30, bend: 1 } })); m.shadow(m.p[0], m.p[1] + 2, 160); m.draw(); m.eye(); m.veins('n');
  PV.halo(C, knot, 120, 0.8, '#ffffff'); whiteKnot(C, knot, 28, CS, { from: 0.35 });
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
