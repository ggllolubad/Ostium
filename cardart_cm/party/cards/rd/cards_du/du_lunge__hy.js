'use strict';
// Lunge (helper E, 2026-12-22). A palace court, white gravel, a fountain. He began at the left edge -> one stride has carried him right across the picture, his back boot tearing a long dark groove through the gravel -> low under the foe's axe, his blade runs up through its raised forearm.
// Anchor: the forearm on the blade. Layers: court, fountain -> groove -> foe -> blade beyond the arm -> arm -> him, near part of the blade -> thrown stones.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T3 = require('../parts_du3'), T = require('../parts_du5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_lunge', { land: [864, 186] }), L = [300, -60], lit = '#fff4d4'; T.palaceCourt(C); T.basinFountain(C, [262, 438], 0.86);
  T.scrape(C, [[26, 530], [110, 548], [220, 562], [352, 570]], 21, 13, { earth: '#4a301a' });
  const M = Y.foe(C, [[1014, 588], [1020, 500], [1024, 410], [1030, 330], [1046, 272]], 0.86, -1, { L, lit, eyes: 'wide', seed: 5, head: -4, rimW: 4, glow: 0.14 });
  const g = [800, 350], h = [893, 226], a = Math.atan2(h[1] - g[1], h[0] - g[0]) / U.D2, u = [Math.cos(a * U.D2), Math.sin(a * U.D2)], P = d => [h[0] + u[0] * d, h[1] + u[1] * d];
  U.feetShadow(C, [372, 762], 584, 0.9);
  // the point beyond the arm, then the arm, then the near steel up to where it goes in
  const B = U.rapier(C, g, a, 262, { k: 1.8, part: 'blade', wet: [0.6, 1] });
  M.axe([974, 336], [898, 290], [890, 150], -50, 122, 76, 1, 44);
  const o = { at: [600, 446], scale: 0.8, hide: ['rapier', 'dagger'] };
  const R = U.fit(C, 'duelist', { torso: 33, head: -24, cape: 58, sash: 48 }, o, { n: g, f: [536, 356], feet: { n: [756, 562], f: [352, 558] }, heel: { f: 26 } }); K.lit(C, () => R.draw(), { dx: 4, dy: 7, rim: '#fff4d4' });
  const e = P(-19); T.cutBlade(C, g, a, Math.hypot(e[0] - g[0], e[1] - g[1]) + 6, 1.8); U.rapier(C, g, a, 60, { k: 1.25, part: 'hilt' }); R.top(['hand_n']);
  C.raw(`<path d="M${P(-24).map(f)}l6,-9l14,4l2,11l-12,8Z" fill="#4a0806" stroke="#120202" stroke-width="2.4" stroke-linejoin="round"/>`); T3.thinRun(C, [P(-13), [884, 262], [889, 288]], 6); T3.thinRun(C, [P(22), [911, 226], [910, 250]], 5);
  C.raw('<path d="M905,302q5,7 0,13q-5,-6 0,-13Z" fill="#b01812" stroke="#2a0202" stroke-width="2"/>');
  T.stones(C, [336, 562], 200, 200, 52);
  return C.svg();
};
