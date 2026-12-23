'use strict';
// Second Intention (helper E, 2026-12-22). An antechamber hung with tapestry. He let the foe see the rapier high -> its shield is flung wide and up to meet it, steel scraping on the painted boards -> under the arm that lifted it the dagger has already gone in.
// Anchor: the armpit. Layers: room -> foe -> dagger, wound -> him -> shield arm, shield -> rapier over the shield's face.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T3 = require('../parts_du3'), T = require('../parts_du5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_second_intention', { land: [860, 316] }), L = [560, 40], lit = '#ffdca4'; T.tapestryRoom(C);
  const M = Y.foe(C, [[1020, 600], [1016, 500], [1006, 402], [992, 312], [984, 246]], 0.98, -1, { L, lit, eyes: 'none', seed: 5, head: 4, rimW: 4.4, glow: 0.16 }); T.eyesDown(C, M);
  M.sword([1040, 330], [1100, 430], [1086, 330], -78, 220, 12);
  const gf = [662, 330], p = [922, 376], gn = [664, 146]; U.feetShadow(C, [300, 620], 600, 0.9);
  const o = { at: [468, 420], scale: 0.98, hide: ['rapier', 'dagger'] };
  const R = U.fit(C, 'duelist', { torso: 30, head: -20, cape: 26, sash: 40 }, o, { n: gn, f: gf, feet: { n: [600, 580], f: [270, 578] }, heel: { f: 22 } });
  const a = Math.atan2(p[1] - gf[1], p[0] - gf[0]) / U.D2, len = Math.hypot(p[0] - gf[0], p[1] - gf[1]);
  T.dag(C, [gf[0] - 15, gf[1] - 3], a, 1, { L: len + 20, q: 44 }); T.poke(C, p, a, 1, { run: 46 }); K.lit(C, () => R.draw(), { dx: 5, dy: 6, rim: '#ffdca4' });
  M.arm([960, 312], [862, 240], [806, 166], 'fist'); PV.roundShield(C, [802, 126], 74, 92, 12, { t: 16, side: 1, wood: '#8a3a28', seed: 5 });
  U.rapier(C, gn, -5, 208, { k: 1.45 }); R.top(['hand_n']); T.grind(C, [868, 128], -30, 0.8, { n: 6 });
  return C.svg();
};
