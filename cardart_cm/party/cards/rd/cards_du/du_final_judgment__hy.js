'use strict';
// Final Judgment (batch du-b1, 2026-12-22). A market square in low sun. He has sprung from the steps of the market cross, the whole of him in the air, the great blade in both hands, point first -> on the armed foe under him, which looks up too late -> over them the town's great bell swings in its arch.
// Anchor: him and the blade falling. Layers: houses, tower, bell, cross -> shadow, foe -> him, blade.
const K = require('../r2kit'), F7 = require('../parts_fix7'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), F1 = require('../parts_fix1'), Y = require('../parts_x2'), T = require('../parts_du3'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_final_judgment', { land: [720, 330] }), L = [420, 200], lit = '#ffe0a8'; T.marketSquare(C); X.greatBell(C, [964, 0], 206, 104, -15, { lx: -1 });
  C.raw('<ellipse cx="830" cy="592" rx="210" ry="22" fill="#000" opacity="0.5" filter="url(#soft)"/>');
  const M = Y.foe(C, [[862, 612], [862, 552], [856, 488], [840, 430], [820, 394]], 0.72, -1, { L, lit, eyes: 'wide', seed: 5, head: -34, rimW: 4, glow: 0.12 });
  M.arm([814, 452], [744, 476], [704, 428], 'open', true); M.axe([882, 452], [946, 474], [990, 422], -62, 92, 64, -1, 90);
  const g = [622, 250], o = { at: [380, 280], scale: 0.86, rot: 24, hide: ['rapier', 'dagger'] }, T2 = [806, 424], d = U.ang(g, T2), u = [Math.cos(d * U.D2), Math.sin(d * U.D2)];
  PV.arcStreak(C, [[150, 190], [250, 130], [360, 104], [450, 120]], 2, 14, { col: '#fff4d4', op: 0.6 });
  const R = U.fit(C, 'duelist', { torso: 18, head: 2, cape: 66, sash: 50 }, o, { n: g, f: [g[0] - u[0] * 44, g[1] - u[1] * 44], feet: { n: [384, 470], f: [196, 420] }, heel: { n: 34, f: 50 } });
  // the point is home: in under the throat, the torn cloth round it, blood down the robe
  const wy = [790, T2[1] - (T2[0] - 790) * u[1] / u[0]]; F1.stab(C, wy, u, 0.95, { runs: [[-9, 34, 4.6], [3, 82, 6.4], [15, 52, 4.4]], rim: lit });
  K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: '#ffe0a8' }); const B = [g[0] + u[0] * 54, g[1] + u[1] * 54]; F7.broadBlade(C, B, d, Math.hypot(wy[0] - B[0], wy[1] - B[1]) + 2, 15, { lit: '#ffffff' }); F7.hilt(C, g, d, { G: 50, P: 62, w: 8, span: 50, brass: '#8a8478', lit: '#fff0d0' }); R.top(['hand_f', 'hand_n']);
  return C.svg();
};
