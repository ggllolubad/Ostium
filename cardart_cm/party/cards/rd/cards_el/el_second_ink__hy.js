'use strict';
// Inkhorn (repair 2026-12-21). A river landing at evening: from the end of the jetty he slings the ink of a great ox-horn over the water -> in the air it is the course -> it takes a foe standing in a rowing boat full on
// the breast; the boat rocks, it sits back on the air with a hand out for the gunwale. His other hand has the second horn already up, the next course licking out of its mouth.
// Anchor: the horn's mouth and the foe's breast. Layers: river -> boat's inside -> foe -> boat's side -> stream -> jetty -> far horn -> him -> near horn, fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_second_ink', { land: [430, 260], course }), nx = M.NEXT[course], cl = M.CC[course][3], c = E.riverLanding(C, {});
  const bp = [286, 520], BL = 236, B = E.rowBoat(C, bp, BL, -7); B.back(); const ft = B.P(-0.02, -0.2), k = 0.84, mouth = [606, 214];
  const F = E.stand(C, ft, k, { bend: [4, 10, -16, -52, -66], dy: [0, 4, 14, 30, 44], face: 1, head: -4, L: mouth, lit: cl, eyes: 'wide', seed: 5, glow: 0.32, near: { el: [-140, -190], wr: [-176, -104], hand: 'open', sh: [-74, -238] }, far: { el: [44, -220], wr: [88, -286], hand: 'open', sh: [-20, -240] } }); M.take(C, course, F, { c: F.at(12, 0.1), r: 66 }, {}); B.front();
  E.jetty(C, c, { y: 0.3, x0: 0.8 });
  const q = F.at(18, 0.6); M.cast(C, course, mouth, [q[0] + 12, q[1] - 4], { w: 92, sag: -46, seed: 6 }); M.hit(C, course, q, 72, { dir: [-1, 0.3], avoid: F.eyesAt.map(e => [...e, 34]) }); E.eyes(C, F, k);
  // him on the jetty's end
  const p = c.P(1.5, 0.3, 2.95), s = 0.72, hp = [p[0] + 20, p[1] - 296 * s], fN = [mouth[0] + 80, mouth[1] - 4], fF = [hp[0] - 128, hp[1] - 172], mk = arms => M.mage(C, { torso: 8, head: -4 }, { at: hp, scale: s, mirror: true, course, legs: { n: { a: [hp[0] - 70, p[1] - 22] }, f: { a: [hp[0] + 66, p[1] - 22] } } }, arms);
  const H2 = [fF[0] - 16, fF[1] - 50]; const R = mk({ n: { to: fN, grip: 100, bend: 1, len: 1.2 }, f: { to: fF, grip: 200, bend: 1, len: 1.1 } }); R.shadow(hp[0], p[1] - 2, 130); R.farArm();
  E.oxHorn(C, H2, -104, 24, 132, 1, { course: nx }); M.light(C, nx, H2, 90, 0.8); M.lick(C, nx, [H2[0], H2[1] - 4], 36); R.top('f', ['hand']); R.veins('f', nx, 0.9, 0.55); R.draw({ far: false, near: false });
  R.top('n', ['mouth', 'fore', 'sleeve'], true); E.oxHorn(C, mouth, 186, 29, 156, -1, { course }); R.top('n', ['hand']); R.eye(); R.veins('n', course, 1, 0.42, 0.95); M.light(C, course, mouth, 80, 0.8);
  return C.svg();
};
module.exports.courses = true;
