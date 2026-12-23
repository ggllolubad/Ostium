'use strict';
// Stored Breath (el-p2, 2026-12-22; repaired by EI, 2026-12-23). An organ loft over a dark church. A great wedge bellows lies hinged before the pipes, full to bursting: its folds stand out and the course shows in every seam
// -> he hangs his weight on both of its poles, strapped with iron along the upper board, to hold it shut, and it will not go down.
// Anchor: the upper board's open end. Layers: loft -> bellows -> far pole, straps -> far fist -> him -> near pole, straps -> near fist.
const Z = require('../parts_el15'), { E9, PV, M, E4, E6, hy, G, him7, lerp } = Z;
const N9 = require('../parts_el29'); // VD, 23 Dec: the course in the folds, each in its own matter
module.exports = (course = 'fire') => {
  const C = hy.card('el_stored_breath', { land: [560, 360], course }), cl = M.CC[course][3]; E6.organLoft(C);
  const H = [980, 502], U = [470, 292], B = [452, 548], o = [46, -46]; if (['water', 'toxin'].includes(course)) E6.wedgeBellows(C, H, U, B, o, course); else N9.seams29(C, course, N9.bellows29(C, H, U, B, o, course));
  const Uh = [H[0], H[1] - 18], bd = (t, w, up = 0) => { const q = lerp(U, Uh, t); return [q[0] + o[0] * w, q[1] + o[1] * w - up]; }, near = Z.pole15(C, t => bd(t, 0.2, 11), [-0.27, 0.36], [0.07, 0.29], 24), far = Z.pole15(C, t => bd(t, 0.84, 9), [-0.25, 0.36], [0.07, 0.29], 20), ga = Math.atan2(Uh[1] - U[1], Uh[0] - U[0]) * 57.3;
  const m = him7(C, null, [], { torso: 32, head: -10 }, { p: [164, 596], k: 0.98, course, legs: { n: -104, f: 74 }, hipY: 272 }, { n: { to: near.at(-0.16), grip: ga, bend: 1, len: 1 }, f: { to: far.at(-0.15), grip: ga, bend: 1, len: 1.1 } });
  far.draw(); far.straps(); m.shadow(158, 600, 180); m.draw({ near: false }); E4.onFig(C, () => m.draw({ near: false }), () => PV.halo(C, [420, 420], 440, 1, cl), { op: 0.8, edge: [-16, -6] }); m.eye(); far.draw([-0.25, -0.02]); m.top('f', ['hand']); near.draw(); near.straps(); m.top('n'); m.veins('n');
  return C.svg();
};
module.exports.courses = true;
