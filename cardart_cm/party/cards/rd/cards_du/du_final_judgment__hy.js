'use strict';
// Final Judgment (batch du-b1, 2026-12-22). A market square in low sun. He has sprung from the steps of the market cross, the whole of him in the air, the great blade in both hands, point first -> on the armed foe under him, which looks up too late -> over them the town's great bell swings in its arch.
// Anchor: him and the blade falling. Layers: houses, tower, bell, cross -> shadow, foe -> him, blade.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), T = require('../parts_du3'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_final_judgment', { land: [720, 330] }), L = [420, 200], lit = '#ffe0a8'; T.marketSquare(C); X.greatBell(C, [964, 0], 206, 104, -15, { lx: -1 });
  C.raw('<ellipse cx="760" cy="592" rx="210" ry="22" fill="#000" opacity="0.5" filter="url(#soft)"/>');
  const M = Y.foe(C, [[800, 606], [800, 540], [796, 470], [782, 410], [764, 372]], 0.72, -1, { L, lit, eyes: 'wide', seed: 5, head: -34, rimW: 4, glow: 0.12 });
  M.arm([758, 432], [690, 452], [650, 400], 'open', true); M.axe([826, 432], [888, 452], [930, 400], -62, 92, 64, 1, 90);
  const g = [540, 196], o = { at: [380, 280], scale: 0.86, rot: 24, hide: ['rapier', 'dagger'] }, d = U.ang(g, [742, 336]), u = [Math.cos(d * U.D2), Math.sin(d * U.D2)];
  PV.arcStreak(C, [[150, 190], [250, 130], [360, 104], [450, 120]], 2, 14, { col: '#fff4d4', op: 0.6 });
  const R = U.fit(C, 'duelist', { torso: 18, head: 2, cape: 66, sash: 50 }, o, { n: g, f: [g[0] - u[0] * 40, g[1] - u[1] * 40], feet: { n: [384, 470], f: [196, 420] }, heel: { n: 34, f: 50 } });
  Y.greatSword(C, g, d, 214, { k: 1.05, w: 15, lit: '#ffffff' }); K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: '#ffe0a8' }); R.top(['hand_f', 'hand_n']);
  return C.svg();
};
