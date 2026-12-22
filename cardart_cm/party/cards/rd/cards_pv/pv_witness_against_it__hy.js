'use strict';
// Witness Against It (repair 2026-12-21). A timber hall by day: the accused stands in the light in the middle of the floor -> three townsfolk, two at
// the left and one at the right, each apart from the others, have put out an arm and point -> it shrinks from them, bent, both hands up to its hood
// -> and at the far right, near us, the hunter stands and says nothing, bow nose-down before him.
// 3D: the accused in the middle, the witnesses round it, the grey one a pace deeper than the brown; the hunter a pace nearer than all of them.
// Layers: hall -> deeper witness -> accused -> near witnesses -> hunter, bow, fists.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_witness_against_it', { land: [420, 220] }), L = [590, 40], lit = '#ffe8c0';
  A.hall(C, { L: [420, 220], win: [[250, 40], [560, 40], [870, 40]] });
  A.halo(C, [590, 470], 330, 0.45, '#ffe8c0'); C.raw('<ellipse cx="590" cy="584" rx="190" ry="26" fill="#ffe8c0" opacity="0.3" filter="url(#soft)"/>');
  // the accused
  // the witnesses: townsfolk, in brown, grey-blue and russet, faces lost under their hoods
  const W = (sp, k, face, col0, sd, arm, ex) => A.cloak(C, Object.assign({ spine: sp, k, face, col0, L, lit, eyes: 'none', seed: sd, glow: 0.4, rimW: 3, nearTop: true, near: Object.assign({ hand: 'point' }, arm) }, ex));
  W([[320, 552], [320, 480], [324, 404], [330, 338], [340, 304]], 0.6, 1, '#4a4c58', 14, { el: [388, 404], wr: [432, 392], sh: [338, 370] }, { head: 5 });
  A.cloak(C, { spine: [[590, 594], [596, 510], [602, 432], [592, 368], [566, 338]], k: 0.7, face: -1, head: 14, L, lit, eyes: 'wide', seed: 9, glow: 0.24, near: { el: [540, 446], wr: [512, 366], hand: 'open', sh: [582, 394] }, far: { el: [662, 402], wr: [646, 300], hand: 'open', sh: [610, 386] } });
  W([[96, 604], [98, 512], [102, 412], [108, 326], [118, 284]], 0.78, 1, '#5a4028', 5, { el: [164, 424], wr: [200, 402], sh: [122, 372] }, { head: 6 });
  W([[832, 598], [832, 508], [828, 412], [822, 332], [812, 292]], 0.76, -1, '#6a3626', 21, { el: [764, 424], wr: [722, 400], sh: [810, 372], flip: true }, { head: 5 });
  // him, nearest, still
  { const s = 0.73, o = { at: [1026, 372], scale: s, rot: 0, free: true, mirror: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige], hide: ['crossbow'] }, base = { head: 3, thigh_f: 10, shin_f: -4, thigh_n: -8, shin_n: 2 }, R0 = A.hero(C, base, o), c = R0.J('torso'), B = { butt: [c[0] - 26, c[1] - 78], dir: [-0.05, 0.9987] }, b3 = { s: s * 0.94, state: 'empty', cant: 74, span: 1.1, drop: 0 }, X = A.bow3(C, B, b3), op = Object.assign({ bend: [-150, 0] }, o), Qf = A.reach(C, base, 'f', X.P(0.5, 4, 0), op), Qn = A.reach(C, Qf.pose, 'n', X.P(1.25, 4, 0), op), R = A.hero(C, Qn.pose, o), fo = { hide: ['crossbow'], skip: o.skip, bow: 'loosed', filter: null };
    A.log('pv_witness_against_it', `f ${Qf.d.toFixed(1)} n ${Qn.d.toFixed(1)}`); const q = R0.J('foot_n'); C.raw(`<ellipse cx="1012" cy="${f(q[1] + 12)}" rx="80" ry="9" fill="#000" opacity="0.55" filter="url(#soft)"/>`); R.put(); X.back(); X.front(); A.figDraw(C, R, Qn.pose, Object.assign({ only: ['hand_f', 'hand_n'] }, fo)); }
  return C.svg();
};
