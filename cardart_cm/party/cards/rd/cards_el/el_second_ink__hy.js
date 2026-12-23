'use strict';
// Inkhorn (repair 2026-12-21). A river landing at evening: from the end of the jetty he slings the ink of a great ox-horn over the water -> in the air it is the course -> it takes a foe standing in a rowing boat full on
// the breast; the boat rocks, it sits back on the air with a hand out for the gunwale. His other hand has the second horn already up, the next course licking out of its mouth.
// Anchor: the horn's mouth and the foe's breast. Layers: river -> boat's inside -> foe -> boat's side -> stream -> jetty -> far horn -> him -> near horn, fist.
const Z = require('../parts_el21'), K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), X = require('../parts_el14'), { hy, f, smooth } = K;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
const N22 = require('../parts_el22');
module.exports = (course = 'fire') => {
  const C = hy.card('el_second_ink', { land: [430, 260], course }), nx = M.NEXT[course], cl = M.CC[course][3], c = E.riverLanding(C, {}); { let n = 0; const keep = C.body.filter(s => !(/fill="#2a241e" stroke="#0c0a08"/.test(s) && n++ < 9)); C.body.length = 0; C.body.push(...keep); } Z.sail21(C, [1046, 262], 0.92); // no moored boats behind the foe or hanging under the raised horn; one under sail at the right
  const bp = [286, 520], BL = 236, B = E.rowBoat(C, bp, BL, -7); B.back(); const ft = B.P(-0.02, -0.2), k = 0.84, mouth = [496, 158];
  const F = X.foe10(C, null, [], { p: ft, k, bend: [4, 10, -16, -52, -66], dy: [0, 4, 14, 30, 44], face: 1, head: -4, L: mouth, lit: cl, eyes: 'wide', seed: 5, glow: 0.32, near: { el: [-140, -190], wr: [-176, -104], hand: 'open', sh: [-74, -238] } }); T18(C, course, F, F.at(18, 0.6), 76, () => M.take(C, course, F, { c: F.at(12, 0.1), r: 66 }, {}), { bolt: false, drift: -0.2, k: 0.85 }); B.front();
  E.jetty(C, c, { y: 0.3, x0: 0.8 });
  const q = F.at(18, 0.6); const mid = [[mouth[0] - 4, mouth[1]], [(mouth[0] * 2 + q[0]) / 3, mouth[1] - 14], [(mouth[0] + q[0] * 2) / 3, (mouth[1] + q[1]) / 2 - 16], [q[0] + 8, q[1] - 2]]; if (course === 'fire') X.fire10(C, mid.map(([x, y], i) => [x, y - 13 - i * 9]), mid.map(([x, y], i) => [x, y + 15 + i * 12]), { seed: 6, lick: 30, n: 8 }); else if (course === 'frost') { X.iceRush(C, mid[0], mid[2], 16, 30, 34, { seed: 5, z: 0.8 }); X.iceRush(C, mid[2], mid[3], 30, 36, 16, { seed: 8, z: 0.8 }); } else X.stream10(C, course, mid, 34, { seed: 6, w0: 0.5 }); F.front([-24, -238], [78, -160], [152, -112], 'open'); M.hit(C, course, q, 76, { dir: [-1, 0.3], avoid: F.eyesAt.map(e => [...e, 34]) }); F.eyes();
  // him on the jetty's end
  const p = c.P(1.5, 0.3, 2.95), s = 0.72, hp = [p[0] + 20, p[1] - 296 * s], HS = Z.hornSpine21(mouth, 190, 156, 1), fN = HS.q[8], fF = [hp[0] + 112, hp[1] - 186], mk = arms => M.mage(C, { torso: 8, head: -4 }, { at: hp, scale: s, mirror: true, course, legs: { n: { a: [hp[0] - 70, p[1] - 22] }, f: { a: [hp[0] + 66, p[1] - 22] } } }, arms);
  const H2 = [fF[0] + 10, fF[1] - 54]; const R = mk({ n: { to: fN, grip: HS.d[8], bend: 1, len: 1.2 }, f: { to: fF, grip: 100, bend: -1, len: 1.1 } }); R.shadow(hp[0], p[1] - 2, 130); R.farArm();
  M.light(C, nx, H2, 80, 0.7); E.oxHorn(C, H2, -78, 24, 132, -1, { course: nx }); nx === 'water' || nx === 'toxin' ? N22.brim22(C, nx, [H2[0], H2[1] - 1], 25) : M.lick(C, nx, [H2[0], H2[1] - 1], 32); R.top('f', ['hand']); R.veins('f', nx, 0.9, 0.55); R.draw({ far: false, near: false });
  R.top('n', ['mouth', 'fore', 'sleeve'], true); E.oxHorn(C, mouth, 190, 29, 156, 1, { course }); R.top('n', ['hand']); R.eye(); R.veins('n', course, 1, 0.42, 0.95); M.light(C, course, mouth, 80, 0.8);
  return C.svg();
};
module.exports.courses = true;
