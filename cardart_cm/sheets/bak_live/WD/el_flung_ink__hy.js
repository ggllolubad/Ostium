'use strict';
// Spatter (el-p1, 2026-12-22). A painter's loft under a skylight. He has whipped a great loaded bristle brush across at full stretch, hairs sprung loose from its belly -> one long
// uneven spatter of the course goes off it across the room, thick clots and fine drops, and takes three foes, each somewhere else.
// Drawn with him at the left and turned over at the end. Layers: loft -> far foes -> near foe -> spatter -> hits -> him -> brush -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), E5 = require('../parts_el5'), E6 = require('../parts_el6'), X = require('../parts_el14'), { hy, f, smooth } = K;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
const N9 = require('../parts_el29'); // VD, 23 Dec: the spatter in frost, lightning, slime and shadow
module.exports = (course = 'fire') => {
  const sol = course === 'fire' ? (c0, F0, fn) => fn() : X.solid; // glow and haze stay outside the foes; fire keeps its own glow
  const C = hy.card('el_flung_ink', { land: [760, 320], course }), cl = M.CC[course][3], c = E5.paintersLoft(C), r = PV.rng11(6);
  const S = (x, z, o) => { const p = c.P(x, 0, z), k = c.s(z) * 1.8 / 490; E5.shadow(C, p[0], p[1], 110 * k, 13 * k); return X.foe10(C, c, [x, z], Object.assign({ L: [520, 200], lit: cl, eyes: 'wide', glow: 0.3 }, o)); };
  const F = [S(0.58, 3.6, { bend: [0, 4, 10, 26, 40], face: -1, head: 18, seed: 4, near: { el: [-62, -178], wr: [-86, -92], hand: 'open', sh: [6, -250] }, far: { el: [112, -184], wr: [124, -96], hand: 'open', sh: [58, -250] } }), S(1.29, 2.95, { bend: [-6, 0, 14, 40, 66], face: -1, head: 24, seed: 8, near: { el: [-40, -196], wr: [-34, -306], hand: 'open', sh: [26, -254] }, far: { el: [96, -214], wr: [0, -322], hand: null, sh: [76, -252] } }), S(1.62, 2.12, { bend: [10, 0, -6, -10, 6], face: -1, head: 4, seed: 11, near: { el: [-76, -168], wr: [-104, -92], hand: 'open', sh: [-22, -252] }, far: { el: [96, -180], wr: [120, -100], hand: 'open', sh: [34, -250] } })];
  const at = [F[0].at(19, 0.4), F[1].at(17, 0.3), F[2].at(11, 0.2)], br = [448, 176], R0 = [54, 48, 60]; 
  // three throws off the bristles, one to each foe, over the hoods, open air between them (no line that ties them)
  const FL = [[[588, 165], [596, 218], [612, 268], at[0]], [[588, 165], [654, 142], [728, 190], [750, 268], at[1]], [[588, 165], [712, 86], [838, 118], [898, 236], at[2]]];
  const own = !['fire', 'water'].includes(course); if (own) F.forEach(q => (C._foes = C._foes || []).push(q.outline)); else sol(C, F, () => { F.forEach((q, i) => T18(C, course, q, at[i], R0[i], () => E6.take6(C, course, q, { c: [at[i][0], at[i][1] + 16], r: 58 * q.k + 10 }, { seed: 5 + i, k: 0.8 }), { bolt: false, burn: 1, seed: 5 + i }));
  FL.forEach((q, i) => N9.flight29(C, course, q, [22, 24, 27][i], { seed: 4 + i * 4 }));
  F.forEach((q, i) => { E6.hit6(C, course, at[i], R0[i], { dir: [0.9, 0.3], avoid: q.eyesAt.map(e => [...e, 30]), seed: 5 + i * 4 }); }); }); F.forEach(q => q.eyes());
  // VD: each throw in its own matter
  if (own) { FL.forEach((q, i) => N9.flight29(C, course, q, [22, 24, 27][i], { seed: 4 + i * 4 }));
    F.forEach((q, i) => { N9.strike29(C, course, q, at[i], R0[i] * 0.98, { seed: 5 + i * 4, a: [8, -6, 5][i], ways: [[[[-1.4, -0.4], [0, 0.03], [1.4, 0.3], 1], [[0.3, 0.12], [0, 0.9], [0.3, 2], 0.66]], [[[-1.3, 0.3], [0, 0], [1.4, -0.36], 1], [[-0.7, 0.8], [0, 0.6], [0.9, 0.86], 0.6]], [[[-1.5, -0.24], [0, 0], [1.4, 0.44], 1], [[-0.9, 0.86], [-0.1, 0.62], [0.8, 0.94], 0.6], [[-0.36, 0.2], [-0.1, 1], [-0.34, 2], 0.6]]][i], runs: [[[-0.5, 0.3, 0.09], [-0.12, 1.4, 0.12], [0.4, 0.6, 0.09]], [[-0.6, 0.8, 0.09], [-0.1, 0.24, 0.07], [0.34, 1.6, 0.12], [0.66, 0.3, 0.07]], undefined][i] }); q.eyes(); }); }
  const m = M.mage(C, { torso: 20, head: 0 }, { at: [220, 330], scale: 0.98, course, legs: { n: { a: [120, 580] }, f: { a: [338, 566] } } }, { n: { to: [340, 206], grip: -14, bend: 1, len: 1.12 }, f: { to: [96, 250], open: true, spread: 0.8, curl: 0.2, wrist: 0, bend: 1, len: 1.05 } });
  E5.shadow(C, 230, 598, 170, 13); const dr = () => m.draw({ near: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, br, 460, 1, cl), { op: 0.9, edge: [-16, 4] }); m.eye(); m.top('n', ['mouth', 'fore', 'sleeve'], true); E5.bigBrush(C, br, -14, 1.02, course); m.top('n', ['hand']); m.veins('n');
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;
