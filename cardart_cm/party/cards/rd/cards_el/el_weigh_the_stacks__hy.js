'use strict';
// Plumb (repair 2026-12-22). A building yard at dusk, seen from low down: on the scaffold he has just let go the line, his hand still open -> over the block it runs out, and a great lead plumb-bob comes straight down -> its steel
// point drives between the shoulders of the foe, who is already bowed under heaps of the course, and beats them up on both sides.
// Anchor: the bob's point on the foe's back. Layers: sky, wall, back poles -> planks, him, front poles -> beam, block -> foe -> course on its back -> bob, line -> what it throws up.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_weigh_the_stacks', { land: [640, 380], course }), cl = M.CC[course][3], c = E4.buildingSite(C, {}), tip = [628, 388];
  c.planks(); const z = 3.2, sc = c.s(z) * 1.95 / 606, foot = c.P(-1.95, c.deck, z), pb = [611, 44], q = [pb[0] - 17, pb[1] + 4], hand = [382, 170];
  const Rr = M.mage(C, { torso: 12, head: 10 }, { at: [foot[0], foot[1] - 292 * sc], scale: sc, course, legs: { n: { a: [foot[0] - 56, foot[1] - 28 * sc] }, f: { a: [foot[0] + 66, foot[1] - 28 * sc - 6] } } }, { n: { to: [foot[0] + 118, foot[1] - 372 * sc], open: true, spread: 0.55, curl: 0, wrist: -20, bend: 1, len: 1.1 }, f: { to: [foot[0] + 60, foot[1] - 250 * sc], open: true, curl: 0.5, bend: 1 } }); Rr.shadow(foot[0], foot[1], 130); Rr.draw(); Rr.eye(); Rr.veins('n');
  c.front(); c.boom();
  const F = PV.cloak(C, { spine: [[520, 588], [508, 506], [530, 434], [600, 396], [676, 398]], k: 0.9, face: 1, head: -16, L: [640, 260], lit: cl, eyes: 'wide', seed: 5, glow: 0.3, near: { el: [634, 500], wr: [690, 536], hand: 'open', sh: [612, 448] }, far: { el: [768, 486], wr: [838, 446], hand: 'open' } });
  M.take(C, course, F, { c: [560, 500], r: 36 }, {});
  for (const [x, y, R, s] of [[500, 456, 34, 9], [546, 434, 42, 4]]) M.hit(C, course, [x, y], R, { dir: [0.1, 1], seed: s, avoid: F.eyesAt });
  M.hit(C, course, [tip[0], tip[1] + 14], 62, { dir: [0, 1], seed: 6, avoid: F.eyesAt });
  const eye = E4.plumbBob(C, tip, 62, 224); E4.cord(C, [eye, [pb[0] + 17, eye[1] - 60], [pb[0] + 17, pb[1] + 4]]); { const h = Rr.wr_n, t = Rr.fa_n * Math.PI / 180, e = [h[0] + Math.cos(t) * 34 * sc, h[1] + Math.sin(t) * 34 * sc]; E4.cord(C, [q, [540, 66], [480, 78], [432, 132], [e[0] + 44, e[1] - 26], [e[0] + 12, e[1] + 2], [e[0] + 16, e[1] + 26]], 5); for (const [x, y] of [[10, 36], [17, 38], [23, 34]]) C.raw(`<path d="M${f(e[0] + 16)},${f(e[1] + 24)}L${f(e[0] + x)},${f(e[1] + y)}" stroke="#d0b080" stroke-width="2.4" stroke-linecap="round"/>`); } E4.pulley(C, pb, 1);
  return C.svg();
};
module.exports.courses = true;
