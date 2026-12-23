'use strict';
// Flurry (helper E, 2026-12-22). A timber pier in falling snow. The foe has got down behind its round shield -> four cuts cross in its boards already, the air still white where they came -> the fifth has just gone in, chips flying among the flakes.
// Anchor: the shield. Layers: sea, pier -> foe -> shield, cuts -> its hand -> him, blade -> chips -> near snow.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), W = require('../parts_bw'), B2 = require('../parts_bm2'), T = require('../parts_du5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_in_the_wake', { land: [724, 350] }), L = [600, 120], lit = '#f4f8fa'; T.snowPier(C, { ship: [92, 0.62] }); PV.snowFall(C, 120, 5);
  const M = Y.foe(C, [[900, 598], [904, 516], [896, 436], [872, 362], [846, 312]], 0.94, -1, { L, lit, eyes: 'wide', seed: 5, head: 8, rimW: 4.4, glow: 0.14 });
  T.limb5(C, M, [930, 404], [1014, 480], [1010, 392], 0.94); W.sword(C, [1010, 380], [1084, 206], { w: 12 }); M.grip([1010, 384], -67);
  const c = [744, 432]; PV.roundShield(C, c, 100, 118, 6, { t: 18, side: 1, wood: '#4c6478', lit: '#f4f8fa', seed: 5 });
  for (const [q, w, s] of [[[[660, 392], [682, 450], [712, 512]], 4.6, 3], [[[656, 486], [692, 476], [736, 484]], 4, 4], [[[778, 346], [800, 396], [812, 462]], 4.4, 5], [[[836, 404], [806, 424], [772, 470]], 4, 6]]) T.gouge(C, q, w, { seed: s });
  const o = { at: [380, 384], scale: 0.9, hide: ['rapier', 'dagger'] }, g = [566, 154], e = [720, 354], a = Math.atan2(e[1] - g[1], e[0] - g[0]) / U.D2, l = Math.hypot(e[0] - g[0], e[1] - g[1]); U.feetShadow(C, [250, 520], 588, 0.9);
  B2.swish(C, [470, 220], 286, 286, -72, 26, 52, { op: 0.85, col: '#ffffff' }); B2.trail(C, [[520, 604], [604, 592], [648, 550], [657, 492]], 30, { col: '#ffffff', op: 1 }); B2.trail(C, [[556, 340], [604, 318], [642, 340], [660, 388]], 26, { col: '#ffffff', op: 1 });
  const R = T.fig5(C, { torso: 20, head: -10, cape: 46, sash: 42 }, o, { n: g, f: [276, 318], feet: { n: [510, 566], f: [238, 566] }, heel: { f: 18 } }, { dx: 5, dy: 6, rim: '#f4f8fa' }); T.dag(C, [276, 318], 150, 0.9, { L: 150, q: 40 }); T.rimmed(C, () => R.top(['hand_f']), { from: R.J('forearm_f'), R: 60 });
  U.rapier(C, g, a, l + 8, { k: 1.45 }); R.top(['hand_n']); T.gouge(C, [[694, 334], [722, 358], [758, 376]], 4.6, { seed: 8 });
  T.barkFly(C, [720, 352], [[-168, 44, 30, 9, 0], [-150, 72, 24, 8, 0], [172, 86, 26, 8, 0], [-128, 60, 24, 8, 0], [-158, 104, 20, 7, 0]]); T.flakes(C, 70, 12, 24, [[420, 110, 520, 230], [760, 180, 880, 320]]);
  return C.svg();
};
