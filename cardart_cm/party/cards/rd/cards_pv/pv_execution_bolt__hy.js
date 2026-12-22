'use strict';
// Execution Bolt (urgent2 2026-12-22). A castle courtyard by torchlight. The foe, a chalk cross slashed on its breast, comes charging at us across the cobbles with its axe swung up over its head -> from the wall-walk far behind the steps he has loosed -> the great broadheaded bolt is an arm's length from the cross.
// It is on its feet and nearly on us. Anchor: the bolt and the cross. Layers: night, wall, steps, torch -> him, small, on the wall -> flight -> foe -> bolt.
const K = require('../r2kit'), A = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_execution_bolt', { land: [690, 380] }), L = [600, 200], lit = '#ffc07a'; Y.courtSteps(C);
  const mk = [800, 404], s = 0.42, o = { at: [150, 108], scale: s, rot: 0, free: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige] }, base = { torso: 12, thigh_f: -10, thigh_n: 8 }, R0 = A.hero(C, base, o), hj = R0.J('head'), bt = [hj[0] + 14 * s, hj[1] - 18 * s], dg = Math.round(Math.atan2(mk[1] - bt[1], mk[0] - bt[0]) * 57.2958), Q = A.aim(C, base, o, { butt: bt, deg: dg, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] }); A.halo(C, [150, 90], 190, 0.55, '#ffb060'); const B = A.bowman(C, Q, o, { s, state: 'loosed', cant: 44, span: 1.4 }), m = B.muzzle, l = Math.hypot(mk[0] - m[0], mk[1] - m[1]), u = [(mk[0] - m[0]) / l, (mk[1] - m[1]) / l];
  // the wall's edge hides his feet
  C.raw(`<rect x="60" y="206" width="180" height="34" fill="#7a5e42" stroke="${INK}" stroke-width="4"/>`); X.line(C, [[62, 208], [238, 208]], 4, '#ffdca8', 0.7);
  A.arcStreak(C, [m, [(m[0] + mk[0]) / 2, (m[1] + mk[1]) / 2], [mk[0] - u[0] * 300, mk[1] - u[1] * 300]], 2, 9, { col: '#fff0cc', op: 0.8 });
  const M = Y.foe(C, [[1010, 740], [996, 620], [952, 494], [880, 376], [828, 306]], 1.12, -1, { L, lit, eyes: 'slit', seed: 5, head: 6, wind: 0.3, rimW: 4, alw: 3.8 });
  M.arm([800, 420], [702, 508], [640, 470], 'open', true);
  Y.chalkX(C, [mk[0] + 22, mk[1] + 22], 46, -8, 5);
  M.axe([946, 384], [1050, 318], [1010, 190], -122, 124, 92, 1, 120);
  const t = [mk[0] - u[0] * 86, mk[1] - u[1] * 86]; A.bolt(C, t, u, 250, { w: 17, head: 'broad', vane: '#e8dcb8' });
  return C.svg();
};
