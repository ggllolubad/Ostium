'use strict';
// Spatter (el-p1, 2026-12-22). A painter's loft under a skylight. He has whipped a great loaded bristle brush across at full stretch, hairs sprung loose from its belly -> one long
// uneven spatter of the course goes off it across the room, thick clots and fine drops, and takes three foes, each somewhere else.
// Drawn with him at the left and turned over at the end. Layers: loft -> far foes -> near foe -> spatter -> hits -> him -> brush -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), E5 = require('../parts_el5'), E6 = require('../parts_el6'), X = require('../parts_el14'), { hy, f, smooth } = K;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
module.exports = (course = 'fire') => {
  const sol = course === 'fire' ? (c0, F0, fn) => fn() : X.solid; // glow and haze stay outside the foes; fire keeps its own glow
  const C = hy.card('el_flung_ink', { land: [760, 320], course }), cl = M.CC[course][3], c = E5.paintersLoft(C), r = PV.rng11(6);
  const S = (x, z, o) => { const p = c.P(x, 0, z), k = c.s(z) * 1.8 / 490; E5.shadow(C, p[0], p[1], 110 * k, 13 * k); return X.foe10(C, c, [x, z], Object.assign({ L: [520, 200], lit: cl, eyes: 'wide', glow: 0.3 }, o)); };
  const F = [S(0.58, 3.6, { bend: [0, 4, 10, 26, 40], face: -1, head: 18, seed: 4, near: { el: [-62, -178], wr: [-86, -92], hand: 'open', sh: [6, -250] }, far: { el: [112, -184], wr: [124, -96], hand: 'open', sh: [58, -250] } }), S(1.29, 2.95, { bend: [-6, 0, 14, 40, 66], face: -1, head: 24, seed: 8, near: { el: [-40, -196], wr: [-34, -306], hand: 'open', sh: [26, -254] }, far: { el: [96, -214], wr: [0, -322], hand: null, sh: [76, -252] } }), S(1.62, 2.12, { bend: [10, 0, -6, -10, 6], face: -1, head: 4, seed: 11, near: { el: [-76, -168], wr: [-104, -92], hand: 'open', sh: [-22, -252] }, far: { el: [96, -180], wr: [120, -100], hand: 'open', sh: [34, -250] } })];
  const at = [F[0].at(19, 0.4), F[1].at(17, 0.3), F[2].at(11, 0.2)], br = [448, 176], R0 = [54, 48, 60]; sol(C, F, () => { F.forEach((q, i) => T18(C, course, q, at[i], R0[i], () => E6.take6(C, course, q, { c: [at[i][0], at[i][1] + 16], r: 58 * q.k + 10 }, { seed: 5 + i, k: 0.8 }), { bolt: false, burn: 1, seed: 5 + i }));
  // the spatter: clots strung along an arc from the bristles, breaking up as it goes, with fine drops round it
  const T = [[590, 174], [606, 236], [644, 298], [740, 340], [880, 330], [1010, 372]], cv = PV.curve(T, 60), pc = [[0, 9, [5, 15, 10]], [11, 17, [8, 13, 5]], [20, 30, [6, 17, 14, 5]], [33, 38, [6, 9, 4]], [41, 50, [5, 13, 9, 3]]]; E5.flow(C, course, pc.map(([a, b, W]) => ({ q: cv.slice(a, b + 1).filter((_, i, l) => i % 2 === 0 || i === l.length - 1), W })), { seed: 6, up: 20, lively: 0.8, k: 0.8 });
  for (const [a, b, w] of [[[650, 316], at[1], 34]]) M.cast(C, course, a, [b[0] - 10, b[1] - 6], { w, sag: -26, seed: 9 }); for (let i = 0; i < 26; i++) { const q = cv[Math.floor(r() * 60)], p = [q[0] + (r() - 0.5) * 60, q[1] + (r() - 0.4) * 90]; if (F.some(e => e.eyesAt.some(z => Math.hypot(z[0] - p[0], z[1] - p[1]) < 40))) continue; M.grain(C, course, p, 2 + r() * 4, { dir: [1, 0.3], seed: i }); }
  F.forEach((q, i) => { E6.hit6(C, course, at[i], R0[i], { dir: [0.9, 0.3], avoid: q.eyesAt.map(e => [...e, 30]), seed: 5 + i * 4 }); }); }); F.forEach(q => q.eyes());
  const m = M.mage(C, { torso: 20, head: 0 }, { at: [220, 330], scale: 0.98, course, legs: { n: { a: [120, 580] }, f: { a: [338, 566] } } }, { n: { to: [340, 206], grip: -14, bend: 1, len: 1.12 }, f: { to: [96, 250], open: true, spread: 0.8, curl: 0.2, wrist: 0, bend: 1, len: 1.05 } });
  E5.shadow(C, 230, 598, 170, 13); const dr = () => m.draw({ near: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, br, 460, 1, cl), { op: 0.9, edge: [-16, 4] }); m.eye(); m.top('n', ['mouth', 'fore', 'sleeve'], true); E5.bigBrush(C, br, -14, 1.02, course); m.top('n', ['hand']); m.veins('n');
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
