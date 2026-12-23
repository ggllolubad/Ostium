'use strict';
// First Touch (helper E, 2026-12-22). A clipped garden in morning mist. Both stand quite still. The rapier's point rests in the cloth of the foe's shoulder -> one red drop has run back along the steel toward his fist -> the foe looks down at it, its cleaver still low.
// Anchor: the point in the shoulder cloth. Layers: garden -> foe, cleaver -> him -> blade, pinched cloth, drop -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), X = require('../parts_x1'), T = require('../parts_du5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_first_touch', { land: [830, 330] }), L = [560, 60], lit = '#f6f2dc'; T.hedgeGarden(C);
  const M = Y.foe(C, [[966, 860], [958, 690], [940, 520], [914, 390], [884, 300]], 1.22, -1, { L, lit, eyes: 'none', seed: 5, head: 13, rimW: 4.5, glow: 0.14 });
  M.cleaver([996, 430], [1096, 640], [1046, 512], -80, 1, 1.05); T.eyesDown(C, M);
  const g = [470, 462], p = [846, 402], a = Math.atan2(p[1] - g[1], p[0] - g[0]) / U.D2, len = Math.hypot(p[0] - g[0], p[1] - g[1]);
  const o = { at: [236, 632], scale: 1.42, rot: 2, hide: ['rapier', 'dagger'] };
  const R = U.fit(C, 'duelist', { torso: 4, head: 0, cape: 8, sash: 4 }, o, { n: g, f: [70, 600] }); K.lit(C, () => R.draw(), { dx: 6, dy: 6, rim: '#f6f2dc' });
  const B = U.rapier(C, g, a, len + 12, { k: 1.7 }); R.top(['hand_n']);
  T.beadBack(C, B.at, 0.93, 0.52, 6, 8.5); T.poke(C, p, a, 1.2, { run: 30 });
  return C.svg();
};
