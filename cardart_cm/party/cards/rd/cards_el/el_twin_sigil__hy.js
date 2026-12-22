'use strict';
// Twin Glyphs (repair 2026-12-22). The mouth of a rock-cut vault with two great slab leaves, a glyph cut deep into each, one alight with the course, one with the next: the foe has got half way out between them -> he throws his
// whole weight on the right leaf and shuts the door on it -> from both glyphs the courses strike into the foe caught in the gap.
// Anchor: the two free edges of the leaves; the glyphs lie on the leaves' own planes. Layers: cliff, passage -> foe -> leaves with glyphs (they hide its sides) -> its arm over the edge -> casts, hits -> him.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_twin_sigil', { land: [540, 330], course }), nx = M.NEXT[course], cl = M.CC[course][3], c = E4.stoneDoor(C, {});
  const l1 = c.lp(0, 1, 1.2), r1 = c.lp(1, 1, 1.2), mx = (l1[0] + r1[0]) / 2, foot = c.P(0, 0, 2.55), k = c.s(2.55) * 2.12 / 490;
  PV.halo(C, [mx, 260], 230, 0.5, '#8a9ab0'); const F = E.stand(C, [mx + 4, foot[1]], k, { bend: [6, 6, 6, 4, 0], face: -1, head: 12, L: [300, 200], lit: cl, eyes: 'wide', seed: 5, glow: 0.3, shadow: false });
  M.take(C, course, F, { c: [mx - 26, 440], r: 34 }, { k: 0.5 }); M.take(C, nx, F, { c: [mx + 32, 410], r: 34 }, { k: 0.5, seed: 9 });
  c.leaf(0); c.leaf(1); const g0 = c.glyph(0, course, 0.5, 1.72, 0.74), g1 = c.glyph(1, nx, 0.46, 1.86, 0.6);
  // its arm is through: over the left leaf's edge, clawing at the face of the stone
  PV.sleeve(C, [mx - 40, 380], [mx - 84, 440], [l1[0] - 84, 404], k * 1.02, { col: F.col, rim: F.rim, op: 0.9, hand: 'open', drop: 12 });
  const hits = [[mx - 30, 350], [mx + 40, 372]], av = F.eyesAt.map(e => [...e, 34]);
  M.cast(C, course, g0, hits[0], { w: 44, sag: -10, seed: 4 }); M.hit(C, course, hits[0], 40, { dir: [1, 0.5], avoid: av, seed: 4 }); M.cast(C, nx, g1, hits[1], { w: 40, sag: -10, seed: 7 }); M.hit(C, nx, hits[1], 38, { dir: [-1, 0.5], avoid: av, seed: 7 }); E.eyes(C, F, k);
  const z = 2.12, sc = c.s(z) * 1.75 / 606, ft = c.P(1.52, 0, z), h1 = c.lp(1, 0.78, 1.22), h2 = c.lp(1, 0.62, 0.98);
  const R = M.mage(C, { torso: 30, head: -12 }, { at: [ft[0] - 6, ft[1] - 268 * sc], scale: sc, mirror: true, course, legs: { n: { a: [ft[0] - 74, ft[1] - 28 * sc] }, f: { a: [ft[0] + 86, ft[1] - 34 * sc] } } }, { n: { to: h2, open: true, spread: 0.3, curl: 0, wrist: 50, bend: 1, len: 1 }, f: { to: h1, open: true, spread: 0.3, curl: 0, wrist: 50, bend: 1, len: 1.1 } }); R.shadow(ft[0], ft[1], 170); R.draw(); R.eye(); R.veins('n');
  return C.svg();
};
module.exports.courses = true;
