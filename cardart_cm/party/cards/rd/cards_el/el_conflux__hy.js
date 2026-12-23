'use strict';
// Conflux (EA, 2026-12-22). The paved point where two rivers meet. Out of a foe's breast four courses are torn at once, each by its own way -> they meet in his open palm and tie themselves into one white knot -> its kick throws the foe back
// off its feet. Drawn with him at the left, turned over at the end. Layers: rivers, point -> foe -> four streams -> him -> knot on his palm.
const { K, A, PV, M, E6, V3, hy, f, smooth, G, foe7, him7, iceRush, riverPoint, meeting, curlTo, rent, shadow } = require('../parts_el7');
module.exports = (course = 'fire') => {
  const C = hy.card('el_conflux', { land: [520, 260], course }), cl = M.CC[course][3], i0 = M.COURSES.indexOf(course), CS = [0, 1, 3, 4].map(k => M.COURSES[(i0 + k) % 6]), c = riverPoint(C);
  const F = foe7(C, c, [1.3, 2.5], { L: [540, 280], lit: '#fff0d0', glow: 0.4, bend: [-40, -10, 30, 78, 106], dy: [0, 6, 18, 34, 46], face: -1, head: -16, eyes: 'wide', seed: 5, near: { sh: [66, -252], el: [6, -316], wr: [-14, -398], hand: 'open' }, far: { sh: [112, -240], el: [186, -206], wr: [246, -258], hand: 'open' } });
  const h = F.at(18, 0.35), knot = [394, 192], ways = [[-120, 0.5], [-46, 0.42], [58, 0.5], [158, 0.46]], ord = [1, 0, 2, 3];
  ways.forEach(([dy, u], i) => { const cs = CS[ord[i]], a = [h[0] - 4, h[1] - 14 + i * 15], m = [a[0] + (knot[0] - a[0]) * u, a[1] + (knot[1] - a[1]) * u + dy], q = [a, [(a[0] + m[0]) / 2, (a[1] + m[1]) / 2 + dy * 0.28], m, [(m[0] + knot[0]) / 2, (m[1] + knot[1]) / 2 + dy * 0.3], [knot[0] + 40 * Math.cos([-1.1, -0.35, 0.35, 1.1][i]), knot[1] + 40 * Math.sin([-1.1, -0.35, 0.35, 1.1][i])]], qc = curlTo(q, knot, 40, 12, i % 2 ? 2.6 : -2.6);
    if (cs === 'frost') { for (let j = 0; j < 4; j++) iceRush(C, q[j], q[j + 1], 6 + j * 3, 9 + j * 3, 15, { seed: 5 + j }); for (let j = 4; j < qc.length - 2; j++) iceRush(C, qc[j], qc[j + 1], 11, 9, 6, { seed: 15 + j }); } else if (cs === 'toxin') V3.slimeFlow(C, M, qc, 17, { seed: 5 + i, w0: 0.4, hang: [[0.3, 30, 7], [0.5, 46, 9], [0.72, 26, 6]] }); else M.cast(C, cs, q[0], cs === 'fire' ? [knot[0], knot[1]] : qc[qc.length - 1], { path: cs === 'fire' ? [...q.slice(0, 4), [knot[0] + 6, knot[1]]] : qc, w: 36, seed: 4 + i }); });
  rent(C, [h[0], h[1] + 6], 27, CS.map(k => M.CC[k][3])); F.eyes();
  const m = him7(C, c, [-1.36, 2.5], { torso: -4, head: 2 }, { course, legs: { n: -78, f: 72 }, hipY: 280 }, (a, s) => ({ n: { to: [374, 220], open: true, spread: 0.6, curl: 0.3, wrist: 8, bend: 1, len: 1, tips: [CS[0], CS[1], CS[2], CS[3], CS[0]] }, f: { to: [a[0] + 60 * s, a[1] - 70 * s], grip: 30, bend: 1 } })); m.shadow(m.p[0], m.p[1] + 2, 160); m.draw(); m.eye(); m.veins('n');
  meeting(C, knot, 17);
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
