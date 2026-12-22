'use strict';
// Full Letting (batch du-b1, 2026-12-22). An old bath-house open to the sky. The foe came round the basin at him with its axe up; he has gone in low under it and past, one deep cut across it from shoulder to ribs -> everything in it comes out over the edge at once, a torn red curtain, into the clear water of the bath, which goes red.
// Anchor: the pour. Layers: arches, floor, basin -> foe -> cut -> pour -> him, low at the right, blade swept out behind.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du3'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_full_letting', { land: [660, 340] }), L = [560, 20], lit = '#e8f0ec'; const pool = T.bathHouse(C);
  const M = Y.foe(C, [[770, 494], [768, 420], [752, 330], [716, 240], [682, 186]], 0.86, -1, { L, lit, eyes: 'wide', seed: 5, head: 2, rimW: 4, glow: 0.12, wind: 0.3 });
  M.axe([776, 262], [872, 210], [866, 112], -112, 104, 84, 1, 100);
  T.redPool(C, [690, 560], 170); T.curtain(C, [672, 264], [798, 320], 560, { n: 6, seed: 8, drift: -34, narrow: 1.12, join: 0.42, w: 1.35 }); U.rent(C, [[664, 248], [712, 284], [768, 308], [812, 312]], 19, [], { seed: 6, lit: '#ffd0b8' });
  M.arm([676, 246], [590, 270], [548, 200], 'open', true);
  const o = { at: [272, 424], scale: 0.86, hide: ['rapier', 'dagger'] }, g = [230, 345]; U.feetShadow(C, [84, 396], 600, 0.8);
  const R = U.fit(C, 'duelist', { torso: 46, head: -26, cape: 40, sash: 30 }, o, { n: [420, 372], f: g, feet: { n: [372, 568], f: [90, 572] }, heel: { f: 14 } });
  U.rapier(C, g, -160, 226, { k: 1.05, wet: [0.45, 0.98] }); K.lit(C, () => R.draw(), { dx: 5, dy: 5, rim: '#e8f0ec' }); R.top(['hand_f']);
  PV.flipCard(C); return C.svg();
};
