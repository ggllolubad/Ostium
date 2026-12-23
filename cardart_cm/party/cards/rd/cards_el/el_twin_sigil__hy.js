'use strict';
// Twin Glyphs (repair 2026-12-22; repaired by EI, 2026-12-23). The mouth of a rock-cut vault with two great slab leaves, a glyph cut deep into each, one alight with the course, one with the next: the foe has got half way out between them
// -> he throws his whole weight on the right leaf, one palm high, one low, and shuts the door on it -> from both glyphs the courses strike into the foe caught in the gap.
// Anchor: the two free edges of the leaves; the glyphs lie on the leaves' own planes. Layers: cliff, passage -> foe -> leaves with glyphs (they hide its sides) -> its arm over the edge -> streams, hits -> him.
const Z = require('../parts_el15'), { E9, PV, M, E4, hy, G, f, foe7, him7, solid } = Z;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
const N22 = require('../parts_el22'); // EN, 23 Dec: the new signs of the courses (no runes)
module.exports = (course = 'fire') => N22.plain22(() => {
  const C = hy.card('el_twin_sigil', { land: [540, 330], course }), nx = M.NEXT[course], cl = M.CC[course][3], c = E4.stoneDoor(C, {});
  const l1 = c.lp(0, 1, 1.2), r1 = c.lp(1, 1, 1.2), mx = (l1[0] + r1[0]) / 2, foot = c.P(0, 0, 2.55), k = c.s(2.55) * 1.98 / 490;
  PV.halo(C, [mx, 260], 230, 0.5, '#8a9ab0'); const F = foe7(C, null, [], { p: [mx + 2, foot[1]], k, w: [92, 88, 84, 80, 44].map(v => v * 0.72 / 0.64), bend: [4, 4, 6, 4, -2], face: -1, head: 6, L: [300, 200], lit: cl, eyes: 'wide', seed: 5, glow: 0.3, shadow: false });
  const hits = [[mx - 20, foot[1] - 268 * k], [mx + 24, foot[1] - 226 * k]];
  solid(C, F, () => { T18(C, course, F, hits[0], 37, () => Z.take11(C, course, F, { c: [hits[0][0], hits[0][1] + 66], r: 30 }, { k: 0.5, seed: 4 }, hits[0], 30), { bolt: false, burn: 1 }); T18(C, nx, F, hits[1], 37, () => Z.take11(C, nx, F, { c: [hits[1][0], hits[1][1] + 66], r: 30 }, { k: 0.5, seed: 9 }, hits[1], 30), { bolt: false, burn: 1 }); });
  c.leaf(0); c.leaf(1); const g0 = (c.glyph(0, course, 0.5, 1.8, 0.86), c.lp(0, 0.56, 1.3)), g1 = (c.glyph(1, nx, 0.5, 1.8, 0.86), c.lp(1, 0.58, 1.3));
  // its arm is through: over the left leaf's edge, clawing at the face of the stone
  F.arm([-16, -262], [-92, -196], [-158, -222], 'open');
  const S = (cs, a, h, sd) => solid(C, F, () => { Z.str15(C, cs, [a, [(a[0] + h[0]) / 2, (a[1] + h[1]) / 2 - 12], h], 17, { seed: sd, w0: 0.3, n: 16 }); Z.hit11(C, cs, h, 37, { dir: [h[0] > a[0] ? 1 : -1, 0.5], avoid: F.keep(30), seed: sd }); });
  S(nx, g1, hits[1], 7); S(course, g0, hits[0], 4); F.eyes();
  const z = 2.12, sc = c.s(z) * 1.75 / 606, ft = c.P(1.7, 0, z), hf = c.lp(1, 0.36, 1.34), hn = c.lp(1, 0.14, 0.86);
  for (const h of [hf, hn]) C.raw(`<ellipse cx="${f(h[0] - 6)}" cy="${f(h[1] - 14)}" rx="15" ry="26" fill="#000" opacity="0.6" filter="url(#soft)"/>`);
  const R = him7(C, null, [], { torso: 27, head: -14 }, { p: [ft[0] + 2, ft[1]], k: sc, mirror: true, course, legs: { n: -84, f: 104 }, hipY: 262 }, { n: { to: hn, open: true, spread: 0.42, curl: 0, wrist: -74, bend: 1, len: 1.1, hand: 28 }, f: { to: hf, open: true, spread: 0.42, curl: 0, wrist: -74, bend: 1, len: 1.3, hand: 28 } }); R.shadow(ft[0], ft[1] + 2, 170); R.draw(); R.eye(); R.veins('n');
  return C.svg();
});
module.exports.courses = true;
