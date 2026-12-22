'use strict';
// Reed Pen (repair 2026-12-22). A hall of old mosaics: with a reed pen as long as his forearm he has drawn one stroke right across the foe's breast, from a patch of the course at one shoulder to a patch of the next at the other ->
// each course runs in along the line from its own end -> in the middle they meet and break out. The foe is backed against a column, one arm flung round it.
// Anchor: the stroke on the breast; the pen's nib is at its end, the fist on the pen. Layers: hall -> foe -> patches, stroke -> outbreak -> him -> pen -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_conjoin', { land: [430, 400], course }), nx = M.NEXT[course], cl = M.CC[course][3]; E4.mosaicHall(C, {});
  PV.halo(C, [380, 300], 330, 0.4, '#d8c8a0'); const F = PV.cloak(C, { spine: [[440, 860], [440, 700], [430, 550], [402, 392], [360, 290]], w: [104, 102, 104, 106, 46], k: 1.4, face: 1, head: -26, L: [560, 420], lit: cl, eyes: 'wide', seed: 6, glow: 0.3, far: { el: [572, 600], wr: [596, 700], hand: 'fist' }, near: { el: [180, 500], wr: [104, 396], hand: 'open' } });
  const a = [268, 432], b = [548, 392], m = [398, 446], q = PV.curve([[252, 420], [318, 452], [392, 448], [470, 408], b], 60), av = F.eyesAt.map(e => [...e, 50]);
  M.take(C, course, F, { c: [m[0] - 10, m[1] + 120], r: 44 }, { k: 0.5 });
  // one long thin line of the pen: it starts at an uneven blot, runs dry and wet, and is another course from its middle on
  if (nx === 'void') C.raw(`<path d="${smooth(q.slice(29).filter((_, i) => i % 5 === 0), false)}" stroke="#b070ff" stroke-width="26" fill="none" opacity="0.85" filter="url(#soft)"/>`); E4.inkStroke(C, q.slice(29), nx === 'void' ? 13 : 8, nx, { rim: 6, seed: 6, ks: [0.7, 0.5, 0.62, 0.42, 0.5, 0.3] }); E4.inkStroke(C, q.slice(0, 32), 8, course, { ks: [0.1, 0.72, 0.42, 0.6, 0.5, 0.66] });
  for (const [cs, i0, i1] of [[course, 3, 25], [nx, 36, 57]]) if (cs === 'frost') { let n = 0; for (let i = i0; i < i1; i += 2 + (n++ % 3)) M.chunk(C, q[i], -90 + (n * 47 % 70) - 35, 7 + (n * 5 % 9), 6 + n % 4, { seed: n }); }
  M.hit(C, course, [m[0] - 15, m[1] + 4], 25, { dir: [0.4, 1], avoid: av, seed: 5 }); M.hit(C, nx, [m[0] + 15, m[1] - 6], 24, { dir: [-0.4, 1], avoid: av, seed: 8 });
  const g = -64, l = 236, dq = d => [b[0] + 4 + Math.cos(g * Math.PI / 180) * d, b[1] - 2 + Math.sin(g * Math.PI / 180) * d], fist = dq(112);
  const R = M.mage(C, { torso: 12, head: 2 }, { at: [946, 668], scale: 1.46, mirror: true, course, legs: null, bag: false }, { n: { to: fist, grip: g, bend: 1, len: 1.2 }, f: { to: [812, 588], grip: 20, bend: 1, len: 1 } });
  R.draw({ near: false }); R.eye(); E4.reedPen(C, dq(0), g, l, 20); R.top('n'); R.veins('n');
  return C.svg();
};
module.exports.courses = true;
