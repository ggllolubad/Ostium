'use strict';
// Flurry (helper E, 2026-12-22). A timber pier in falling snow. The foe has got down behind its round shield -> five cuts are in the boards already and the last one's chips fly off among the flakes -> his arm is up for the next.
// Anchor: the shield. Layers: sea, pier -> foe -> shield, cuts -> its hand -> him, blade -> chips -> near snow.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), B2 = require('../parts_bm2'), T = require('../parts_du5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_in_the_wake', { land: [724, 350] }), L = [600, 120], lit = '#f4f8fa'; T.snowPier(C); PV.snowFall(C, 120, 5);
  const M = Y.foe(C, [[900, 598], [904, 516], [896, 436], [872, 362], [846, 312]], 0.94, -1, { L, lit, eyes: 'wide', seed: 5, head: 8, rimW: 4.4, glow: 0.14 });
  M.sword([940, 400], [1014, 470], [1010, 384], -66, 190, 12);
  const c = [744, 432], Rr = 118; PV.roundShield(C, c, 100, Rr, 6, { t: 18, side: 1, wood: '#4c6478', lit: '#f4f8fa', seed: 5 });
  T.scored(C, [[720, 356, 57, 38], [752, 366, 52, 46], [692, 458, 46, 40], [782, 474, 60, 44], [808, 402, 68, 26]]);
  const o = { at: [380, 384], scale: 0.9, hide: ['rapier', 'dagger'] }, g = [556, 116]; U.feetShadow(C, [250, 520], 588, 0.9);
  const R = U.fit(C, 'duelist', { torso: 20, head: -10, cape: 46, sash: 42 }, o, { n: g, f: [276, 318], feet: { n: [510, 566], f: [238, 566] }, heel: { f: 18 } }); T.dag(C, [276, 318], 150, 0.9, { L: 150, q: 40 }); K.lit(C, () => R.draw(), { dx: 5, dy: 6, rim: '#f4f8fa' });
  U.rapier(C, g, -20, 250, { k: 1.45 }); R.top(['hand_n']);
  T.barkFly(C, [712, 346], [[-150, 60, 34, 11, 0], [-122, 92, 26, 9, 0], [-168, 110, 30, 10, 0], [-96, 74, 22, 8, 0], [170, 74, 22, 8, 0], [-138, 138, 20, 7, 0]]); T.flakes(C, 70, 9);
  return C.svg();
};
