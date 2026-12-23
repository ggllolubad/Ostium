'use strict';
// Wildfire (EA, 2026-12-22). A reaped hillside in a hard wind. He has let the lit brand fall into the root of a dry hedge -> the course runs down the hedge before the wind, stack by stack and foe by foe -> two stacks and two foes have
// caught, it is just reaching the third. Layers: hill -> stacks, far to near -> hedge -> running course -> foes, far to near -> him -> brand -> straw.
const { K, A, PV, M, E, E6, hy, f, smooth, foe7, him7, stubbleHill, dryHedge, brand, strawInWind } = require('../parts_el7'), { haycock } = require('../parts_fix6');
module.exports = (course = 'fire') => {
  const C = hy.card('el_chain_of_sigils', { land: [640, 420], course }), cl = M.CC[course][3], c = stubbleHill(C), P = (x, z) => c.P(x, 0, z), hh = z => c.s(z);
  const st = [[1.75, 7.4, 2.0], [0.55, 5.5, 2.0], [-1.0, 4.4, 1.9]].map(([x, z, h]) => ({ p: P(x, z), h: h * hh(z) }));
  st.forEach((q, i) => haycock(C, q.p[0], q.p[1], q.h, { seed: 5 + i * 3, lx: 1 }));
  const L = [[-2.35, 3.5], [-1.2, 3.75], [0, 4.2], [1.3, 4.9], [2.8, 5.9], [4.4, 7.0]].map(([x, z]) => [...P(x, z), 0.75 * hh(z)]); dryHedge(C, L, { seed: 6 });
  st.slice(1).forEach((q, i) => { const o = [[-0.9, 0], [-0.8, 0.45], [-0.4, 0.85], [0, 1], [0.4, 0.85], [0.8, 0.45], [0.95, 0]].map(([u, v]) => [q.p[0] + u * q.h * 0.62, q.p[1] - v * q.h]); E6.take6(C, course, { outline: o }, { c: [q.p[0] + 6, q.p[1] - q.h * 0.42], r: q.h * 0.3 }, { seed: 3 + i, k: 0.7 }); E6.hit6(C, course, [q.p[0] + 4, q.p[1] - q.h * 0.62], q.h * 0.36, { dir: [1, -0.4], seed: 5 + i * 4 }); });
  const path = L.slice(0, 5).map(q => [q[0], q[1] - 6]); path[4] = [path[4][0] - 40, path[4][1] + 6];
  const ft = [[2.3, 5.25], [0.98, 4.2], [-0.42, 3.35]].map(([x, z]) => ({ x, z, p: P(x, z), k: hh(z) * 1.8 / 490 }));
  M.sweep(C, course, path, { h: 104, w: 44, seed: 6, part: course === 'toxin' ? ft.map(q => [q.p[0], q.p[1], 80 * q.k]) : undefined });
  const base = { lit: cl, glow: 0.3 }, F3 = foe7(C, c, [ft[0].x, ft[0].z], { ...base, L: [700, 420], bend: [10, 6, 10, 20, 26], face: -1, head: 2, eyes: 'wide', seed: 9, near: { sh: [10, -248], el: [-62, -208], wr: [-80, -300], hand: 'open' }, far: { sh: [40, -248], el: [106, -190], wr: [120, -110], hand: 'fist' } });
  const F2 = foe7(C, c, [ft[1].x, ft[1].z], { ...base, L: [560, 420], bend: [0, 6, 24, 52, 70], dy: [0, 0, 6, 14, 22], face: -1, head: -10, eyes: 'wide', seed: 7, near: { sh: [56, -232], el: [2, -178], wr: [-52, -236], hand: 'open' } }); F2.axe([82, -236], [150, -260], [176, -344], -66, 96, 60, 1, 60);
  const F1 = foe7(C, c, [ft[2].x, ft[2].z], { ...base, L: [420, 460], bend: [-16, 4, 30, 62, 80], dy: [0, 0, 8, 20, 28], face: 1, head: 14, eyes: 'wide', seed: 5, far: { sh: [90, -236], el: [150, -178], wr: [206, -226], hand: 'open' }, near: { sh: [44, -236], el: [-26, -196], wr: [-36, -104], hand: 'fist' } });
  for (const [F, i, o, r, s] of [[F2, 9, 0.86, 44, 6], [F1, 9, -0.8, 60, 4]]) { const h = F.at(i, o); E6.take6(C, course, F, { c: F.at(6, 0), r: r * 0.9 }, { seed: s + 3 }); E6.hit6(C, course, h, r, { dir: [1, -0.3], seed: s, avoid: F.eyesAt.map(e => [...e, 34]) }); E.eyes(C, F, F.k); }
  // him, up-wind of it: the arm still out, the hand open, the brand on its way down
  const m = him7(C, c, [-2.72, 3.3], { torso: 10, head: 4 }, { course, legs: { n: -70, f: 60 }, hipY: 284, lit: { dx: -4, dy: 3 } }, (at, s) => ({ n: { to: [at[0] + 176 * s, at[1] - 196 * s], open: true, spread: 0.5, curl: 0.05, wrist: 16, bend: 1, len: 1.05 }, f: { to: [at[0] - 40 * s, at[1] - 60 * s], grip: 60, bend: 1 } })); m.shadow(m.p[0], m.p[1] + 2, 150); m.draw(); m.eye(); m.veins('n');
  brand(C, course, [m.wr_n[0] + 34, m.wr_n[1] + 74], 62, 74, { seed: 5 }); strawInWind(C, 26);
  return C.svg();
};
module.exports.courses = true;
