'use strict';
// Stained Fingers (repair 2026-12-22). A house door at night, the foe filling it: his bare hand, each finger stained with another course, has raked down across its breast from the far shoulder -> five lines follow the five
// fingertips, and each bites the cloth in its own way. The foe braces itself on the jamb.
// Anchor: the five fingertips; each line starts at its own. Layers: wall, door -> foe -> its hand on the jamb -> lines -> him -> hand.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_six_inks', { land: [640, 380], course }), cl = M.CC[course][3], c = E4.darkDoor(C, {}), i0 = M.COURSES.indexOf(course), five = [1, 0, 2, 3, 4].map(i => M.COURSES[(i0 + i) % 6]);
  const F = PV.cloak(C, { spine: [[690, 860], [684, 700], [684, 530], [706, 376], [734, 268]], w: [116, 116, 120, 122, 46], k: 1.5, face: -1, head: -14, L: [420, 330], lit: '#c8d4e4', eyes: 'wide', seed: 6, glow: 0.24, far: { sh: [860, 390], el: [938, 520], wr: [934, 430], hand: 'fist' } });
  const wr = [462, 596], H = M.handBack(C, wr, -36, 1.12, { side: 1, course, tips: five, spread: 1.05 });
  M.light(C, course, [660, 420], 260, 0.35); (C._foes = C._foes || []).push(F.outline);
  A.clipTo(C, F.outline, () => H.tips.map((t, i) => [t, i]).sort((a, b) => [0, 4, 1, 3, 2].indexOf(a[1]) - [0, 4, 1, 3, 2].indexOf(b[1])).forEach(([t, i]) => { const l = [84, 128, 176, 200, 186][i], g = (-62 + i * 5) * Math.PI / 180, e = [t[0] + Math.cos(g) * l, t[1] + Math.sin(g) * l], q = PV.curve([e, [(t[0] + e[0]) / 2 + 8, (t[1] + e[1]) / 2 + 9], [t[0] - 4, t[1] + 2]], 60); E4.living(C, q, 17, five[i], { seed: 5 + i * 3, k: 0.8 }); }));
  E.eyes(C, F, 1.5);
  const R = M.mage(C, { torso: 12, head: -4 }, { at: [172, 710], scale: 1.5, course, legs: null, bag: false }, { n: { to: wr, open: true, bend: 1, len: 1.05 } }); R.draw({ near: false }); R.eye(); R.top('n', ['mouth', 'fore', 'sleeve'], true); H.draw(); R.veins('n', course, 1, 0.46, 0.95);
  return C.svg();
};
module.exports.courses = true;
