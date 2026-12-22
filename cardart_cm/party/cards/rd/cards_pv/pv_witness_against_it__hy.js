'use strict';
// Witness Against It (repair 2026-12-21). A timber hall by day: the accused stands in the light in the middle of the floor -> three townsfolk, one at
// the left and two at the right, each on their own, have put out an arm and point -> it shrinks from them, bent, both hands up to its hood -> and
// behind them all, by the wall, the hunter stands and says nothing, bow nose-down before him.
// 3D: the accused nearest the middle, the witnesses round it a stride off, the hunter two paces deeper, between it and the right-hand two.
// Layers: hall -> hunter -> far witness -> accused -> near witnesses.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_witness_against_it', { land: [420, 220] }), L = [420, 60], lit = '#ffe8c0';
  A.hall(C, { L: [420, 220], win: [[250, 40], [560, 40], [870, 40]] });
  A.halo(C, [400, 470], 330, 0.45, '#ffe8c0'); C.raw('<ellipse cx="400" cy="584" rx="190" ry="26" fill="#ffe8c0" opacity="0.3" filter="url(#soft)"/>');
  // him, deeper, still
  { const s = 0.56, o = { at: [600, 366], scale: s, rot: 0, free: true, mirror: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige], hide: ['crossbow'] }, base = { head: 3, thigh_f: 10, shin_f: -4, thigh_n: -8, shin_n: 2 }, R0 = A.hero(C, base, o), c = R0.J('torso'), B = { butt: [c[0] - 18, c[1] - 62], dir: [-0.05, 0.9987] }, b3 = { s: s * 0.94, state: 'empty', cant: 74, span: 1.1, drop: 0 }, X = A.bow3(C, B, b3), op = Object.assign({ bend: [-150, 0] }, o), Qf = A.reach(C, base, 'f', X.P(0.5, 4, 0), op), Qn = A.reach(C, Qf.pose, 'n', X.P(1.25, 4, 0), op), R = A.hero(C, Qn.pose, o), fo = { hide: ['crossbow'], skip: o.skip, bow: 'loosed', filter: null };
    A.log('pv_witness_against_it', `f ${Qf.d.toFixed(1)} n ${Qn.d.toFixed(1)}`); const q = R0.J('foot_n'); C.raw(`<ellipse cx="600" cy="${f(q[1] + 12)}" rx="80" ry="9" fill="#000" opacity="0.55" filter="url(#soft)"/>`); R.put(); X.back(); X.front(); A.figDraw(C, R, Qn.pose, Object.assign({ only: ['hand_f', 'hand_n'] }, fo)); }
  // the accused
  A.cloak(C, { spine: [[404, 596], [412, 510], [418, 430], [404, 366], [378, 336]], k: 0.72, face: -1, head: 14, L, lit, eyes: 'wide', seed: 9, glow: 0.24, near: { el: [352, 446], wr: [322, 366], hand: 'open', sh: [396, 392] }, far: { el: [470, 400], wr: [452, 296], hand: 'open', sh: [424, 384] } });
  // the witnesses: townsfolk, in brown, grey-blue and russet, faces lost under their hoods
  const W = (sp, k, face, col0, sd, arm, ex) => A.cloak(C, Object.assign({ spine: sp, k, face, col0, L, lit, eyes: 'none', seed: sd, glow: 0.4, rimW: 3, nearTop: true, near: Object.assign({ hand: 'point' }, arm) }, ex));
  W([[838, 596], [838, 506], [834, 410], [830, 330], [822, 290]], 0.76, -1, '#4a4c58', 14, { el: [744, 394], wr: [664, 386], sh: [814, 366], flip: true }, { head: 4 });
  W([[118, 606], [120, 512], [126, 412], [134, 326], [146, 284]], 0.79, 1, '#5a4028', 5, { el: [212, 414], wr: [262, 404], sh: [150, 370] }, { head: 6 });
  W([[1026, 612], [1026, 520], [1020, 420], [1014, 332], [1004, 290]], 0.82, -1, '#6a3626', 21, { el: [950, 440], wr: [902, 470], sh: [1000, 384], flip: true }, { head: 6 });
  return C.svg();
};
