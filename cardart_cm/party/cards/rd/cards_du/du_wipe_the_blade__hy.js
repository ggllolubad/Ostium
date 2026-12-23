'use strict';
// Sheathe (batch du-b2, 2026-12-22). A road at sunset, the fight over. From the waist up, front quarter: he has wiped the blade, the red cloth is still in his far hand, and the steel goes home into the scabbard held out at his side -> down the road behind him, a dropped black cloak and an axe.
// Anchor: blade and scabbard. Layers: sky, road -> cloak, axe -> him -> scabbard, blade -> fists, cloth.
const K = require('../r2kit'), F7 = require('../parts_fix7'), PV = require('../parts_pv'), U = require('../parts_du2'), T = require('../parts_du4'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_wipe_the_blade', { land: [560, 330] }); require('../parts_fix2').quietly(C, () => T.sunsetRoad(C), /fill="#2c1a24" stroke="#150a10"/); for (const [x, y, h] of [[1064, 402, 206], [962, 372, 120], [898, 358, 78]]) F7.cypress(C, x, y, h); T.emptyCloak(C, [850, 476], 1.08);
  const o = { at: [330, 580], scale: 1.6, hide: ['rapier', 'dagger'] }, g = [588, 258], R = U.fit(C, 'duelist', { torso: 0, head: 6, cape: 14, sash: 8 }, o, { n: g, f: [140, 420], feet: { n: [400, 1100], f: [280, 1100] } }); K.lit(C, () => R.draw(), { dx: 8, dy: 4, rim: '#ffc890' });
  T.redCloth(C, [140, 420]); R.top(['hand_f']);
  F7.strap(C, [424, 486], [544, 420], { sag: 34, t: 0.4 }); F7.strap(C, [420, 508], [516, 566], { sag: 22, t: 0.36 });
  { const u = [Math.cos(101 * U.D2), Math.sin(101 * U.D2)]; F7.broadBlade(C, [g[0] + u[0] * 54, g[1] + u[1] * 54], 101, 150, 14, { lit: '#ffe4b0' }); T.scabbardAt(C, [g[0] + u[0] * 146, g[1] + u[1] * 146], 101, 400, 24); F7.hilt(C, g, 101, { G: 54, P: 50, w: 9, span: 48 }); } R.top(['hand_n']);
  return C.svg();
};
