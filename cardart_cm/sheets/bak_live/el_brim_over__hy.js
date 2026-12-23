'use strict';
// Font (el-p1, 2026-12-22). A crypt of squat columns. He bears down with both fists on the back of a wide stone font -> the course in it wells up over the whole rim,
// comes down its sides in a sheet and runs out across the flags round three foes, who stand in it.
// Layers: crypt -> far foe -> him -> the run on the floor -> near foes -> font -> sheet over the rim -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), E5 = require('../parts_el5'), E6 = require('../parts_el6'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_brim_over', { land: [620, 480], course }), cl = M.CC[course][3], c = E5.columnCrypt(C), F0 = [330, 318], R = 212, y1 = 560, T = E5.stoneFont(C, F0, R, y1, course);
  const s = 0.98, m = M.mage(C, { torso: 20, head: 8 }, { at: [262, 300], scale: s, course, hide: ['foot_n', 'foot_f'] }, { n: { to: [F0[0] - 62, F0[1] - 26], grip: 20, bend: -1, len: 1.05 }, f: { to: [F0[0] + 92, F0[1] - 30], grip: 20, bend: 1, len: 1.2 } });
  const ft = [[1.5, 3.7, { bend: [0, 6, 14, 26, 34], face: -1, head: 14, near: { el: [-60, -190], wr: [-20, -110], hand: 'open', sh: [6, -250] }, far: { el: [110, -210], wr: [142, -130], hand: 'open', sh: [50, -250] } }], [0.5, 2.6, { bend: [10, 0, -6, -24, -40], face: -1, head: -14, near: { el: [-86, -176], wr: [-112, -92], hand: 'open', sh: [-30, -246] } }], [1.44, 2.12, { bend: [-20, -6, 10, 40, 64], face: -1, head: 20, near: { el: [-46, -200], wr: [-70, -290], hand: 'open', sh: [24, -252] }, far: { el: [130, -200], wr: [150, -110], hand: 'open', sh: [76, -248] } }]].map(([x, z, o]) => ({ p: c.P(x, 0, z), k: c.s(z) * 1.8 / 490, o }));
  // over the floor
  const run = [[F0[0] + 60, y1 - 10], [560, 556], [700, 540], [860, 528], [1010, 516], [1130, 500]]; M.sweep(C, course, run, { h: 46, w: 66, seed: 6, part: ft.map(q => [q.p[0], q.p[1], 76 * q.k]) });
  ft.forEach((q, i) => { const F = E.stand(C, q.p, q.k, Object.assign({ L: [F0[0] + 100, 420], lit: cl, eyes: 'wide', seed: 5 + i * 3, glow: 0.3 }, q.o)); E6.take6(C, course, F, { c: F.at(4 + i, 0), r: 62 * q.k + 14 }, { k: 0.7, seed: 6 + i }); E.eyes(C, F, q.k); const lk = (...a) => course === 'water' ? A.foamEdge(C, [[a[2][0] - 26, a[2][1]], [a[2][0] + 26, a[2][1] + 2]], [4, 7, 4], { seed: a[4].seed, n: 26, spread: 9 }) : M.lick(...a); lk(C, course, [q.p[0] - 66 * q.k, q.p[1] + 6], 40 * q.k, { seed: i + 3 }); lk(C, course, [q.p[0] + 60 * q.k, q.p[1] + 8], 30 * q.k, { seed: i + 7 }); });
  const dr = () => m.draw({ near: false }); PV.halo(C, [280, 190], 260, 0.5, '#0a0806'); dr(); E4.onFig(C, dr, () => PV.halo(C, F0, 460, 1, cl), { op: 0.7, edge: [-8, -14] }); T.bowl(); m.top('f', ['fore', 'hand']); m.eye(); m.top('n');
  // over the rim, all along its near side, and down
  const arc = (t0, t1, k, dy) => Array.from({ length: 9 }, (_, i) => { const p = T.P(t0 + (t1 - t0) * i / 8, k); return [p[0], p[1] + dy]; }); course !== 'lightning' ? E6.falls(C, course, arc(0.49, 0.01, 1.0, -3), arc(0.48, 0.02, 0.86, 200), [[0.05, 26, 0.72], [0.17, 58, 1.02], [0.315, 22, 0.5], [0.43, 78, 1.04], [0.62, 34, 0.8], [0.76, 64, 1.0], [0.9, 24, 0.62], [0.97, 34, 1.0]], { seed: 7, k: 1.1 }) : E5.veil(C, course, arc(0.47, 0.03, 1.0, -4), arc(0.46, 0.04, 0.9, 196), { seed: 7, W: 13, k: 1.1 });
  m.veins('n'); m.veins('f');
  return C.svg();
};
module.exports.courses = true;
