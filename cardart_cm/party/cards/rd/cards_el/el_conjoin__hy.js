'use strict';
// Reed Pen (repair 2026-12-22). A hall of old mosaics: with a reed pen as long as his forearm he has drawn one stroke right across the foe's breast, from a patch of the course at one shoulder to a patch of the next at the other ->
// each course runs in along the line from its own end -> in the middle they meet and break out. The foe is backed against a column, one arm flung round it.
// Anchor: the stroke on the breast; the pen's nib is at its end, the fist on the pen. Layers: hall -> foe -> patches, stroke -> outbreak -> him -> pen -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_conjoin', { land: [430, 400], course }), nx = M.NEXT[course], cl = M.CC[course][3]; E4.mosaicHall(C, {});
  PV.halo(C, [380, 300], 330, 0.4, '#d8c8a0'); const F = PV.cloak(C, { spine: [[440, 860], [440, 700], [430, 550], [402, 392], [360, 290]], w: [104, 102, 104, 106, 46], k: 1.4, face: 1, head: -26, L: [560, 420], lit: cl, eyes: 'wide', seed: 6, glow: 0.3, far: { el: [572, 600], wr: [596, 700], hand: 'fist' }, near: { el: [180, 500], wr: [104, 396], hand: 'open' } });
  const a = [284, 462], b = [546, 394], m = [416, 446], q = PV.curve([a, [350, 474], m, [486, 424], b], 40), av = F.eyesAt.map(e => [...e, 50]);
  M.take(C, course, F, { c: [m[0] - 10, m[1] + 120], r: 44 }, { k: 0.5 });
  M.hit(C, course, a, 34, { dir: [1, 0.3], avoid: av, seed: 4 }); M.hit(C, nx, [b[0] - 6, b[1] + 6], 32, { dir: [-1, 0.3], avoid: av, seed: 7 });
  E4.inkStroke(C, q.slice(20), 25, nx, { flip: true, seed: 6 }); E4.inkStroke(C, q.slice(0, 21), 25, course);
  M.hit(C, course, [m[0] - 20, m[1] + 4], 50, { dir: [0.4, 1], avoid: av, seed: 5 }); M.hit(C, nx, [m[0] + 22, m[1] - 6], 48, { dir: [-0.4, 1], avoid: av, seed: 8 });
  const g = -64, l = 236, dq = d => [b[0] + 4 + Math.cos(g * Math.PI / 180) * d, b[1] - 2 + Math.sin(g * Math.PI / 180) * d], fist = dq(112);
  const R = M.mage(C, { torso: 12, head: 2 }, { at: [946, 668], scale: 1.46, mirror: true, course, legs: null, bag: false }, { n: { to: fist, grip: g, bend: 1, len: 1.2 }, f: { to: [812, 588], grip: 20, bend: 1, len: 1 } });
  R.draw({ near: false }); R.eye(); E4.reedPen(C, dq(0), g, l, 20); R.top('n'); R.veins('n');
  return C.svg();
};
module.exports.courses = true;
