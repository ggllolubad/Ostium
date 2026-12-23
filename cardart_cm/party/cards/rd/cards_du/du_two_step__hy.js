'use strict';
// Two-Step (helper E, 2026-12-22). A tavern floor seen from a hand above the boards. The steps of a dance are chalked on it in a ring round the foe's planted boots -> his boots follow them, one crossing before the other -> with each step the rapier has gone once through the hem beside him: two fresh cuts.
// Anchor: his crossed feet on the chalk. Layers: tavern -> chalk -> foe's boots, robe -> cuts -> blade -> his legs.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), BM = require('../parts_bm'), T3 = require('../parts_du3'), T = require('../parts_du5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_two_step', { land: [600, 380] }), L = [960, 160], lit = '#ffd79a'; const c = T.danceFloor(C);
  const RG = [566, 44], RA = 50, o = { at: [318, 26], scale: 1.55, rot: 2, hide: ['rapier', 'dagger', 'cape'] }, R = U.fit(C, 'duelist', { torso: 34, sash: 26 }, o, { n: RG, feet: { n: [256, 458], f: [414, 424] } });
  // his soles on the boards, from the ankles (sole 78 under the joint, 145 long): a print lies under each
  const sole = s => { const b = R.J('foot_' + s), x = b[0] + 24, y = b[1] + 78, z = 0.95 * 620 / (y + 2 - 70); return { x, y, w: 145, X: (x + 6 - 600) * z / 620, z }; }, sn = sole('n'), sf = sole('f');
  // the ring of steps: round the front of the foe's boots and away behind
  for (const [x, z, a, l, len] of [[-0.98, 1.62, -52, true], [sn.X, sn.z, 0, false, 0.37], [sf.X, sf.z, 0, true, 0.37], [0.02, 1.17, -4, false], [0.4, 1.19, 10, true], [0.76, 1.36, 42, false], [0.92, 1.7, 78, true], [0.8, 2.1, 112, false], [-0.42, 2.3, 215, true]]) T.soleMark(C, c, x, z, a, { left: l, L: len || 0.32 }); T.stepLine(C, c, [[-0.2, 1.24], [0.2, 1.24], [0.56, 1.32], [0.74, 1.56], [0.74, 1.86]]);
  const M0 = { rim: '#d8a868' }; C.raw('<ellipse cx="750" cy="474" rx="190" ry="20" fill="#0a0402" opacity="0.7" filter="url(#soft)"/>');
  BM.foeLeg(C, M0, [806, 240], [808, 310], [812, 408], 170, 1.2); BM.foeLeg(C, M0, [704, 240], [698, 320], [692, 426], 186, 1.3);
  const M = Y.foe(C, [[752, 384], [750, 230], [742, 60], [730, -110], [724, -200]], 1.42, -1, { L, lit, eyes: 'none', seed: 5, rimW: 5, glow: 0.2, folds: 6, shadow: false });
  T.slashOn(C, [624, 300], [742, 236], 9, [[0.3, 34, 5], [0.62, 22, 4]]); T.slashOn(C, [660, 366], [812, 284], 11, [[0.22, 26, 5], [0.5, 44, 6], [0.76, 24, 4]]);
  for (const q of [sf, sn]) C.raw(`<ellipse cx="${f(q.x + 14)}" cy="${f(q.y - 3)}" rx="${f(q.w * 0.6)}" ry="9" fill="#0a0402" opacity="0.5" filter="url(#soft)"/><ellipse cx="${f(q.x)}" cy="${f(q.y - 4)}" rx="${f(q.w * 0.5)}" ry="4.5" fill="#060201" opacity="0.8" filter="url(#soft)"/>`);
  K.lit(C, () => R.draw(), { dx: 8, dy: 6, rim: '#ffd79a' });
  U.rapier(C, RG, RA, 316, { k: 2 }); T.smear(C, RG, RA, 316, 2, 0.55); R.top(['hand_n']);
  return C.svg();
};
