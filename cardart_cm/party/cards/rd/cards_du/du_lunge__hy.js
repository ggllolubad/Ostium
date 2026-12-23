'use strict';
// Lunge (helper E, 2026-12-22). A palace court, white gravel, a fountain. He began at the left edge -> one stride has carried him right across the picture, his back boot tearing a long dark groove through the gravel -> low under the foe's axe, his blade runs up through its raised forearm.
// Anchor: the forearm on the blade. Layers: court, fountain -> groove -> foe -> blade beyond the arm -> arm -> him, near part of the blade -> thrown stones.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T3 = require('../parts_du3'), T = require('../parts_du5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_lunge', { land: [864, 186] }), L = [300, -60], lit = '#fff4d4'; T.palaceCourt(C); T.basinFountain(C, [262, 438], 0.86);
  T.scrape(C, [[26, 530], [110, 548], [210, 560], [328, 570]], 29, 19, { earth: '#3a2210', shade: '#54401f' });
  const M = Y.foe(C, [[1014, 588], [1020, 500], [1024, 410], [1030, 330], [1046, 272]], 0.86, -1, { L, lit, eyes: 'wide', seed: 5, head: -4, rimW: 4, glow: 0.14 });
  const g = [772, 352], h = [900, 206], a = Math.atan2(h[1] - g[1], h[0] - g[0]) / U.D2, u = [Math.cos(a * U.D2), Math.sin(a * U.D2)], P = d => [h[0] + u[0] * d, h[1] + u[1] * d];
  U.feetShadow(C, [346, 736], 584, 0.9);
  // the point beyond the arm, then the arm, then the near steel up to where it goes in
  const B = U.rapier(C, g, a, 296, { k: 1.8, part: 'blade' }); T.smear(C, g, a, 296, 1.8, 0.66);
  M.axe([974, 336], [904, 290], [896, 134], -50, 122, 76, 1, 44);
  const o = { at: [574, 446], scale: 0.8, rot: 2, hide: ['rapier', 'dagger'] };
  const R = U.fit(C, 'duelist', { torso: 33, head: -24, cape: 58, sash: 48 }, o, { n: g, f: [510, 356], feet: { n: [730, 562], f: [326, 558] }, heel: { f: 26 } }); K.lit(C, () => R.draw(), { dx: 4, dy: 7, rim: '#fff4d4' });
  const e = P(-19); T.cutBlade(C, g, a, Math.hypot(e[0] - g[0], e[1] - g[1]) + 13, 1.8); U.rapier(C, g, a, 60, { k: 1.25, part: 'hilt' }); R.top(['hand_n']);
  C.raw(`<path d="M${P(-24).map(f)}l6,-9l14,4l2,11l-12,8Z" fill="#4a0806" stroke="#120202" stroke-width="2.4" stroke-linejoin="round"/>`); T3.thinRun(C, [P(-13), [892, 246], [896, 274]], 6); T3.thinRun(C, [P(22), [917, 208], [916, 234]], 5);
  C.raw('<path d="M898,290q5,7 0,13q-5,-6 0,-13Z" fill="#b01812" stroke="#2a0202" stroke-width="2"/>');
  T.stones(C, [312, 562], 200, 200, 52);
  return C.svg();
};
