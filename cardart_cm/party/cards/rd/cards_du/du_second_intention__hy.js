'use strict';
// Second Intention (helper E, 2026-12-22). An antechamber hung with tapestry. He let the foe see the rapier high -> its shield is flung wide and up to meet it, steel scraping on the painted boards -> under the arm that lifted it the dagger has already gone in.
// Anchor: the armpit. Layers: room -> foe -> dagger, wound -> him -> shield arm, shield -> rapier over the shield's face.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), W = require('../parts_bw'), T3 = require('../parts_du3'), T = require('../parts_du5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_second_intention', { land: [860, 316] }), L = [560, 40], lit = '#ffdca4'; T.tapestryRoom(C);
  const M = Y.foe(C, [[996, 600], [994, 506], [986, 414], [974, 330], [966, 268]], 0.92, -1, { L, lit, eyes: 'none', seed: 5, head: 4, rimW: 4.4, glow: 0.16 }); T.eyesDown(C, M);
  T.limb5(C, M, [1010, 350], [1078, 436], [1056, 352], 0.92); W.sword(C, [1056, 340], [1046, 134], { w: 12 }); M.grip([1056, 344], -93);
  const gf = [768, 334], p = [912, 372], gn = [752, 160]; U.feetShadow(C, [410, 700], 600, 0.9);
  const o = { at: [588, 430], scale: 0.94, hide: ['rapier', 'dagger'] };
  const a = Math.atan2(p[1] - gf[1], p[0] - gf[0]) / U.D2, len = Math.hypot(p[0] - gf[0], p[1] - gf[1]);
  const R = T.fig5(C, { torso: 30, head: -20, cape: 26, sash: 40 }, o, { n: gn, f: gf, feet: { n: [690, 580], f: [396, 578] }, heel: { f: 22 } }, { dx: 5, dy: 6, rim: '#ffdca4' });
  T.dag(C, gf, a, 1, { L: len + 8, q: 40 }); R.top(['hand_f']); T.poke(C, p, a, 0.95, { run: 48 });
  T.limb5(C, M, [952, 340], [872, 266], [858, 166], 0.92, { hand: 'fist' }); PV.roundShield(C, [858, 122], 64, 84, 10, { t: 16, side: 1, wood: '#8a3a28', seed: 5 });
  U.rapier(C, gn, -14, 172, { k: 1.45 }); R.top(['hand_n']); T.grind(C, [916, 118], -40, 0.8, { n: 5 });
  return C.svg();
};
