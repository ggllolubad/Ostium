'use strict';
// Sheathe (batch du-b2, 2026-12-22). A road at sunset, the fight over. From the waist up, front quarter: he has wiped the blade, the red cloth is still in his far hand, and the steel goes home into the scabbard held out at his side -> down the road behind him, a dropped black cloak and an axe.
// Anchor: blade and scabbard. Layers: sky, road -> cloak, axe -> him -> scabbard, blade -> fists, cloth.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), T = require('../parts_du4'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_wipe_the_blade', { land: [560, 330] }); T.sunsetRoad(C); T.emptyCloak(C, [850, 476], 1.08);
  const o = { at: [330, 580], scale: 1.6, hide: ['rapier', 'dagger'] }, g = [588, 258], R = U.fit(C, 'duelist', { torso: 0, head: 6, cape: 14, sash: 8 }, o, { n: g, f: [140, 420], feet: { n: [400, 1100], f: [280, 1100] } }); K.lit(C, () => R.draw(), { dx: 8, dy: 4, rim: '#ffc890' });
  T.redCloth(C, [140, 420]); R.top(['hand_f']);
  T.hanger(C, [[430, 520], [500, 540], [566, 520]]); T.sheathing(C, g, 101, 140, 400); R.top(['hand_n']);
  return C.svg();
};
