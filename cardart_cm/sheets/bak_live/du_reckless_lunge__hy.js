'use strict';
// Reckless Lunge (repair 2026-12-21). Rooftops, a great moon. The duelist has thrown himself full length off the ridge: body flat out in the air past any balance, back
// foot leaving the tiles -> his whole blade is through the foe, which folds over it; slates he kicked loose slide away. Anchor: the blade's line.
// Layers: sky, moon, roofs, chimneys -> near roof -> foe -> blade beyond it -> him -> blade -> fist -> flying slates.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_reckless_lunge', { land: [420, 210] }), r = PV.rng11(5), L = [430, 200], lit = '#d8e2ea'; U.rooftops(C, { moon: L, mr: 150 });
  const g0 = [684, 304], a = 8, F = { spine: [[958, 520], [968, 440], [956, 368], [912, 300], [838, 262]], k: 1.02, face: -1, head: -6, L, lit, eyes: 'wide', seed: 5, glow: 0.35, shadow: false, wind: 0.3, far: { el: [770, 210], wr: [700, 172], hand: 'open' } }, M = PV.cloakAt(C, F), q = [Math.cos(a * U.D2), Math.sin(a * U.D2)], X = A && PV.crossings(M.outline, g0, q), ent = [g0[0] + q[0] * X[0], g0[1] + q[1] * X[0]], ex = X[X.length - 1];
  PV.cloak(C, F); C.raw('<ellipse cx="960" cy="524" rx="120" ry="14" fill="#000" opacity="0.5" filter="url(#soft)"/>');
  // out of its back: the last of the blade, wet
  { const b = [g0[0] + q[0] * (ex - 6), g0[1] + q[1] * (ex - 6)], e = [b[0] + q[0] * 84, b[1] + q[1] * 84], n = [-q[1], q[0]]; C.raw(`<path d="${U.D([[b[0] + n[0] * 5, b[1] + n[1] * 5], e, [b[0] - n[0] * 5, b[1] - n[1] * 5]])}" fill="#c8ced2" stroke="${INK}" stroke-width="3.4"/><path d="${U.D([[b[0] + n[0] * 5, b[1] + n[1] * 5], [b[0] + q[0] * 70, b[1] + q[1] * 70 + 1], [b[0], b[1] - 1]])}" fill="#9c150e"/>`); U.drops(C, [e[0] - 10, e[1]], [e[0] + 46, e[1] + 26], 8, { r0: 7, seed: 6 }); U.runs(C, [[b[0] + 6, b[1] + 6, 56, 6]]); }
  const o = { at: [344, 330], scale: 1.02, rot: 64, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 4, head: -44, thigh_n: 16, shin_n: 74, foot_n: 30, cape: -30, sash: -20 }, o, { n: g0, f: [410, 150], aimN: a, feet: { f: [84, 432] }, heel: { f: 46 } }); K.lit(C, () => R.draw(), { dx: -5, dy: 6, rim: '#e4ecf2' });
  U.rapier(C, g0, a, X[0] + 8, { k: 1.1, wet: [0.62, 0.99] }); U.rent(C, [[ent[0] + 2, ent[1] - 26], [ent[0] + 7, ent[1] - 6], [ent[0] + 4, ent[1] + 22]], 8, [], { lit, flap: 0, seed: 4 }); U.rapier(C, g0, a, X[0] + 8, { k: 1.1, wet: [0.62, 0.99], part: 'blade' }); U.runs(C, [[ent[0] + 6, ent[1] + 20, 74, 7], [ent[0] + 20, ent[1] + 14, 40, 5]]); U.rapier(C, g0, a, X[0] + 8, { k: 1.1, part: 'hilt' }); R.top(['hand_n']);
  U.LOG('foot n ' + R.J('foot_n').map(Math.round) + ' f ' + R.J('foot_f').map(Math.round) + ' entry ' + ent.map(Math.round));
  for (const [x, y, t, k] of [[40, 414, -40, 0.72], [176, 434, 34, 0.85], [92, 500, -18, 1.1], [30, 470, 22, 0.9], [196, 512, 14, 1], [132, 560, 26, 1.15], [262, 566, 8, 1.05], [214, 400, 64, 0.6]]) U.slate(C, [x, y], t, k, x);
  return C.svg();
};
