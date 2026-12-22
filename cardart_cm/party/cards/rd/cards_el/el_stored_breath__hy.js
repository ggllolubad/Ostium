'use strict';
// Stored Breath (el-p2, 2026-12-22). An organ loft over a dark church. A great wedge bellows lies hinged before the pipes, full to bursting: its folds stand out and the course shows in every seam
// -> he hangs his weight on both of its poles to hold it shut, and it will not go down.
// Anchor: the upper board's open end. Layers: loft -> far pole, far hand -> him -> bellows -> near pole, near fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E4 = require('../parts_el4'), E6 = require('../parts_el6'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_stored_breath', { land: [560, 360], course }), cl = M.CC[course][3], c = E6.organLoft(C);
  const H = [966, 502], U = [446, 284], B = [430, 548], o = [46, -46], T = E6.wedgeBellows(C, H, U, B, o, course), at = ([p, b], t) => [p[0] + (b[0] - p[0]) * t, p[1] + (b[1] - p[1]) * t], gn = at(T.near, 0.74), gf = at(T.far, 0.7);
  const m = M.mage(C, { torso: 36, head: -8 }, { at: [148, 306], scale: 0.98, course, legs: { n: { a: [66, 566] }, f: { a: [212, 560] } } }, { n: { to: gn, grip: 15, bend: 1, len: 1 }, f: { to: gf, grip: 15, bend: 1, len: 1.05 } });
  T.pole(T.far); m.shadow(140, 592, 170); const dr = () => m.draw({ near: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, [400, 420], 440, 1, cl), { op: 0.9, edge: [-16, -6] }); m.eye(); T.pole(T.far); m.top('f', ['hand']); T.pole(T.near); m.top('n'); m.veins('n');
  return C.svg();
};
module.exports.courses = true;
