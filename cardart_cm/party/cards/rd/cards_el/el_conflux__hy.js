'use strict';
// Conflux (EA, 2026-12-22). The paved point where two rivers meet. Out of a foe's breast four courses are torn at once, each by its own way -> they meet in his open palm and tie themselves into one white knot -> its kick throws the foe back
// off its feet. Drawn with him at the left, turned over at the end. Layers: rivers, point -> foe -> four streams -> him -> knot on his palm.
const N = require('../parts_el28'); // VC, 23 Dec: frost a dense run of shards in snow, lightning one thin bolt, void smoke
const E9 = require('../parts_el9'), { K, A, PV, M, E6, V3, hy, f, smooth, G, foe7, him7, iceRush, riverPoint, meeting, curlTo, rent, shadow } = require('../parts_el7');
const V26 = require('../parts_el26'); // VA, 23 Dec, third look: slime (and the lowest water) flung in separate gouts, no rope between the two men
module.exports = (course = 'fire') => {
  const C = hy.card('el_conflux', { land: [520, 260], course }), cl = M.CC[course][3], i0 = M.COURSES.indexOf(course), CS = [0, 1, 3, 4].map(k => M.COURSES[(i0 + k) % 6]), c = riverPoint(C);
  const F = foe7(C, c, [1.3, 2.5], { L: [540, 280], lit: '#fff0d0', glow: 0.4, bend: [-40, -10, 30, 78, 106], dy: [0, 6, 18, 34, 46], face: -1, head: -16, eyes: 'wide', seed: 5, near: { sh: [66, -252], el: [6, -316], wr: [-14, -398], hand: 'open' }, far: { sh: [112, -240], el: [186, -206], wr: [246, -258], hand: 'open' } });
  const h = F.at(18, 0.35), knot = [394, 192], ways = [[-128, 0.5], [-40, 0.46], [52, 0.5], [160, 0.48]], ord = [1, 0, 2, 3];
  ways.forEach(([dy, u], i) => { const cs = CS[ord[i]], a = [h[0] - 4, h[1] - 14 + i * 15], m = [a[0] + (knot[0] - a[0]) * u, a[1] + (knot[1] - a[1]) * u + dy], g = [-0.95, -0.3, 0.45, 1.1][i], b = [knot[0] + 13 * Math.cos(g), knot[1] + 13 * Math.sin(g)], qe = [a, [(a[0] + m[0]) / 2, (a[1] + m[1]) / 2 + dy * 0.28], m, [(m[0] + b[0]) / 2, (m[1] + b[1]) / 2 + dy * 0.26], b];
    if (cs === 'frost') N.shards28(C, qe, 8, 21, { seed: 5 + i, z: 40, from: 0.05, to: 0.93 }); else if (cs === 'void' && i === 3) { const v = PV.curve(qe, 60); for (const [t0, t1, w, sd] of [[0, 0.3, 24, 9], [0.4, 0.68, 31, 14], [0.78, 0.97, 19, 21]]) N.nightDrift28(C, [0, 0.33, 0.66, 1].map(t => v[Math.round((t0 + (t1 - t0) * t) * 60)]), w, { seed: sd, stars: 12 }); } else if (cs === 'void') N.nightDrift28(C, qe, 26, { seed: 6 + i }); else if (cs === 'lightning') N.bolt24(C, qe.slice().reverse(), 8.5, { seed: 5 + i, w0: 0.85, step: 15, wild: 1.15, forks: [[0.2, 1, 0.12], [0.44, -1, 0.15], [0.68, 1, 0.12]] }); else if (cs === 'toxin' || (cs === 'water' && i === 3)) V26.gouts26(C, cs, qe, 18, { seed: 5 + i }); else E9.strand9(C, cs, qe, 19, { seed: 5 + i, w0: 0.35, drops: 8, end: cs === 'fire' ? 0.7 : 0.94, hang: [[0.3, 1.5, 0.3], [0.5, 2.4, 0.36], [0.72, 1.2, 0.26]] }); });
  rent(C, [h[0], h[1] + 6], 27, CS.map(k => M.CC[k][3])); F.eyes();
  const m = him7(C, c, [-1.36, 2.5], { torso: -4, head: 2 }, { course, legs: { n: -78, f: 72 }, hipY: 280 }, (a, s) => ({ n: { to: [374, 220], open: true, spread: 0.6, curl: 0.3, wrist: 8, bend: 1, len: 1, tips: [CS[0], CS[1], CS[2], CS[3], CS[0]] }, f: { to: [a[0] + 60 * s, a[1] - 70 * s], grip: 30, bend: 1 } })); m.shadow(m.p[0], m.p[1] + 2, 160); m.draw(); m.eye(); m.veins('n');
  meeting(C, knot, 21); m.top('n', ['hand']); m.top('n', ['fore', 'sleeve']); m.veins('n');
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
