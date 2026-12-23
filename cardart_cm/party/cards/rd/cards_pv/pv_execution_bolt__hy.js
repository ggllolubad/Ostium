'use strict';
// Execution Bolt (urgent2 2026-12-22). A castle courtyard by torchlight. The foe, a chalk cross slashed on its breast, comes charging at us across the cobbles with its axe swung up over its head -> from the wall-walk far behind the steps he has loosed -> the great broadheaded bolt is an arm's length from the cross.
// It is on its feet and nearly on us. Anchor: the bolt and the cross. Layers: night, wall, steps, torch -> him, small, on the wall -> flight -> foe -> bolt.
const K = require('../r2kit'), T9 = require('../parts_pvt'), A = require('../parts_pv'), S = require('../parts_pvs'), G = S.G, X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_execution_bolt', { land: [690, 380] }), L = [600, 200], lit = '#ffc07a'; require('../parts_fxe').courtSteps(448, 330).courtSteps(C);
  const mk = [926, 452], s = 0.33, o = { at: [150, 140], scale: s, lit: { dx: 3, dy: 2, rim: '#ffc890' } }, sh = [150, 78], dg = Math.atan2(mk[1] - sh[1], mk[0] - sh[0]) * 57.3; A.halo(C, [150, 110], 180, 0.55, '#ffb060'); const R = G.bowman(C, { torso: 10, head: 8, thigh_f: -10, thigh_n: 8 }, o, { deg: dg, cant: 44, span: 1.4 }); R.put(); const m = R.X.muzzle, l = Math.hypot(mk[0] - m[0], mk[1] - m[1]), u = [(mk[0] - m[0]) / l, (mk[1] - m[1]) / l];
  // the wall's edge hides his feet
  for (const [x0, y0, x1, y1] of [[84, 170, 128, 204], [128, 170, 172, 204], [62, 205, 126, 239], [126, 205, 200, 239]]) X.block(C, x0, y0, x1, y1, { col: '#8a6c4a', dark: '#1c120c', lite: '#ffdca8', w: 3.2, seed: x0 }); C.raw(`<path d="M-10,240H92V270H-10Z" fill="#4c3c2e"/><path d="M-10,240H90" stroke="${INK}" stroke-width="4"/>`);
  A.arcStreak(C, [m, [(m[0] + mk[0]) / 2, (m[1] + mk[1]) / 2], [mk[0] - u[0] * 300, mk[1] - u[1] * 300]], 2, 9, { col: '#fff0cc', op: 0.8 });
  const M = Y.foe(C, [[1040, 740], [1030, 620], [992, 500], [930, 386], [884, 318]], 1.12, -1, { L, lit, eyes: 'slit', seed: 5, head: 6, wind: 0.3, rimW: 4, alw: 3.8 });
  M.arm([866, 432], [766, 548], [680, 520], 'open', true);
  Y.chalkX(C, [mk[0] + 14, mk[1] + 10], 46, -8, 5);
  M.axe([996, 396], [1090, 316], [1046, 186], -97, 112, 88, -1, 110);
  const t = [mk[0] - u[0] * 152, mk[1] - u[1] * 152]; A.bolt(C, t, u, 250, { w: 17, head: 'broad', vane: '#e8dcb8' });
  return C.svg();
};
