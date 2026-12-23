'use strict';
// Sheathe (batch du-b2, 2026-12-22). A road at sunset, the fight over. From the waist up, front quarter: he has wiped the blade, the red cloth is still in his far hand, and the steel goes home into the scabbard held out at his side -> down the road behind him, a dropped black cloak and an axe.
// Anchor: blade and scabbard. Layers: sky, road -> cloak, axe -> him -> scabbard, blade -> fists, cloth.
const K = require('../r2kit'), F7 = require('../parts_fix7'), W = require('../parts_bw'), F8 = require('../parts_fix8'), F5 = require('../parts_fix5'), PV = require('../parts_pv'), U = require('../parts_du2'), T = require('../parts_du4'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_wipe_the_blade', { land: [560, 330] }); require('../parts_fix2').quietly(C, () => T.sunsetRoad(C), /fill="#2c1a24" stroke="#150a10"/); for (const [x, y, h] of [[1064, 402, 206], [962, 372, 120], [898, 358, 78]]) F7.cypress(C, x, y, h);
  { const rim = { L: [790, 300], lit: '#ffc890', glow: 0.16, rimW: 3.2 }, M0 = F8.lyingFoe(C, { back: [[926, 518], [864, 496], [788, 480], [718, 492], [676, 514]], k: 0.74, w: [62, 74, 82, 74, 40], head: -84, legs: [[[908, 508], [972, 494], [1016, 530], 60], [[912, 530], [978, 542], [1036, 542], 36]], arm: [[730, 514], [668, 562], [596, 556]], ...rim }); void M0; }
  W.battleAxe(C, [956, 584], [778, 596], { sd: 1, W: 44 });
  const o = { at: [330, 580], scale: 1.6, hide: ['rapier', 'dagger'] }, g = [580, 226], A = 112, u = [Math.cos(A * U.D2), Math.sin(A * U.D2)], m = [g[0] + u[0] * 206, g[1] + u[1] * 206], hf = [m[0] + u[0] * 38 - 4, m[1] + u[1] * 38];
  const R = U.fit(C, 'duelist', { torso: 0, head: 6, cape: 14, sash: 8 }, o, { n: g, f: hf, feet: { n: [400, 1100], f: [280, 1100] } }), him = () => K.lit(C, () => R.draw(), { dx: 8, dy: 4, rim: '#ffc890' });
  him(); T.scabbardAt(C, m, A, 460, 24); F5.noGlow(C, him);   // the scabbard hangs at his far hip and slants away behind him; his left hand holds its mouth
  F7.broadBlade(C, [g[0] + u[0] * 64, g[1] + u[1] * 64], A, 190, 14, { lit: '#ffe4b0' }); F8.clip(C, F8.PL([[m[0] - 60, m[1] - 60], [m[0] + 60, m[1] - 60], [560, 520], [440, 470], [m[0] - 90, m[1] + 20]]), () => T.scabbardAt(C, m, A, 460, 24)); F7.hilt(C, g, A, { G: 64, P: 50, w: 9, span: 48 }); F5.inked(C, () => R.top(['hand_f'])); F5.inked(C, () => R.top(['forearm_n', 'hand_n']));
  return C.svg();
};
