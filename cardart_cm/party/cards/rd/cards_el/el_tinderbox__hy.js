'use strict';
// Tinderbox (repair 2026-12-22). Night, a storm over the moor: he has crept in under a great leaning rock and knelt with his back to the rain's side of it -> on a flat stone before him stands an open tinderbox, a course new-born in the
// tinder -> he holds both hands round it against the wind; it is the only light, and it lights his face from below.
// Anchor: the box's mouth. Layers: sky, moor, thorn -> rock -> floor -> far hand -> stone, box -> what burns in it -> him -> near hand -> rain.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), W = require('../parts_bw'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_tinderbox', { land: [560, 430], course }), cl = M.CC[course][3], S = E4.rockShelter(C, {}), p = [556, 448];
  M.light(C, course, [p[0], p[1] - 40], 420, course === 'void' ? 0.9 : 0.6);
  const R = M.mage(C, { torso: 26, head: 6 }, { at: [812, 446], scale: 1.12, mirror: true, course, legs: { n: { a: [950, 566], k: [812, 566] }, f: { a: [690, 566] } } }, { n: { to: [p[0] + 92, p[1] + 6], open: true, spread: 0.3, curl: 0.5, wrist: -34, bend: 1, len: 1.1, hand: 27 }, f: { to: [p[0] - 10, p[1] - 92], open: true, curl: 0.55, spread: 0.3, wrist: 58, bend: 1, len: 1.3, hand: 27 } });
  R.shadow(820, 598, 190); R.draw({ near: false });
  E4.onFig(C, () => R.draw({ near: false }), () => PV.halo(C, p, 420, 1, cl), { op: 0.95, edge: [22, -18] });
  { const q = [[-122, 74], [-108, 50], [-84, 36], [-30, 30], [40, 33], [86, 40], [116, 58], [128, 92], [118, 136], [-112, 140], [-132, 108]].map(e => [p[0] + e[0], p[1] + e[1]]), t = [...q.slice(0, 7), [p[0] + 60, p[1] + 72], [p[0] - 40, p[1] + 80]], P = z => 'M' + z.map(e => e.map(f).join(',')).join('L') + 'Z'; C.raw(`<path d="${smooth(q, true, 0.45)}" fill="#3e362e" stroke="#0a0807" stroke-width="5" stroke-linejoin="round"/><path d="${smooth(t, true, 0.45)}" fill="#8a7862" stroke="#0a0807" stroke-width="2.4"/><path d="M${f(p[0] - 40)},${f(p[1] + 82)}l12,26 -10,30M${f(p[0] + 66)},${f(p[1] + 74)}l-8,44M${f(p[0] - 90)},${f(p[1] + 84)}l-10,24" stroke="#14100c" stroke-width="3" fill="none"/>`); }
  E4.tinderBox(C, p, 46); if (course === 'void') { for (const [x, w, h, b, sd] of [[-14, 13, 74, -20, 4], [12, 18, 108, 16, 9], [28, 9, 52, 20, 15]]) E4.spurt(C, [[p[0] + x, p[1] + 2], [p[0] + x + b * 0.2, p[1] - h * 0.5], [p[0] + x + b, p[1] - h]], w, { seed: sd, rim: 3 }); } else if (course === 'water') { for (const [x, y, z] of [[-24, 62, 5], [6, 78, 7], [26, 58, 4], [-8, 96, 4], [18, 104, 3], [36, 82, 3], [-34, 88, 3]]) PV.bead(C, [p[0] + x, p[1] - y], z, [x * 0.02, -1], { long: 1.7 }); M.lick(C, course, [p[0], p[1] - 4], 50, { seed: 4 }); } else M.lick(C, course, [p[0], p[1] - 6], 78, { seed: 4 }); PV.halo(C, [p[0], p[1] - 34], 90, 0.6, M.CC[course][course === 'void' ? 3 : 1]);
  R.eye(); R.top('n'); E4.onFig(C, () => R.top('n'), () => PV.halo(C, p, 420, 1, cl), { op: 0.9, edge: [12, -10] }); R.veins('n'); S.rain();
  return C.svg();
};
module.exports.courses = true;
