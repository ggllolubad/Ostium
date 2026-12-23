'use strict';
// Press (helper E, 2026-12-22). The stone floor of a flour mill. Hilts locked, he has walked the foe backward the length of the room -> its shoulders have met the great post of the running millstone's frame -> chest to chest, both upright, they lean on the crossed blades, faces a hand apart.
// Anchor: the crossing under both faces. Layers: mill -> stones, frame -> foe -> its blade -> him -> his blade, fists -> meal in the air.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_follow_through', { land: [600, 380] }), L = [240, 40], lit = '#ffecc0'; const F = T.flourMill(C, { stone: [116, 430, 196], win: [150, 92], wheel: [900, 74, 156] }); F.frame(); F.meal();
  const M = Y.foe(C, [[452, 900], [450, 720], [446, 560], [446, 430], [456, 330]], 1.24, 1, { L, lit, eyes: 'wide', seed: 5, head: -2, rimW: 4.6, glow: 0.16 });
  const x0 = [634, 258], g = [684, 440], fw = [584, 444], aN = Math.atan2(x0[1] - g[1], x0[0] - g[0]) / U.D2, aF = Math.atan2(x0[1] - fw[1], x0[0] - fw[0]) / U.D2;
  const o = { at: [862, 660], scale: 1.45, mirror: true, hide: ['rapier', 'dagger'] };
  const R = U.fit(C, 'duelist', { torso: 8, head: -4, cape: 24, sash: 8 }, o, { n: g, f: [1040, 540] }); K.lit(C, () => R.draw(), { dx: 7, dy: 6, rim: '#ffecc0' });
  T.limb5(C, M, [432, 474], [500, 592], fw, 1.24, { fade: 132 }); const q5 = d => [fw[0] + Math.cos(aF * U.D2) * d, fw[1] + Math.sin(aF * U.D2) * d]; T.bentSword(C, [q5(36), q5(120), q5(220), q5(318)], 13, { cross: 40 }); M.grip(fw, aF);
  U.rapier(C, g, aN, 326, { k: 1.8, up: 1 }); R.top(['hand_n']); T.grind(C, x0, -90, 0.9, { n: 6 });
  return C.svg();
};
