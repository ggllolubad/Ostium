'use strict';
// Canker (rot_from_within; hx-c K, 2026-12-22). A storm-wrecked oak wood under a sick low sky. One great trunk has burst open from the inside, black rot and green light in its hollow -> a foe out for timber put its hand on the bark to lean there -> the rot runs over the bark into its hand and up its sleeve, and its own robe splits the same way from shoulder to hem, the same black and green inside.
// Anchor: the split oak. Layers: wood -> foe, axe -> oak -> rot over the bark -> its near arm, hand on the bark -> the seam down the robe -> grass.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_hx5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('rot_from_within', { land: [620, 330] }), lit = '#e4e8ac'; Z.felledWood(C);
  Z.shade(C, 850, 598, 130, 16); const M = Y.foe(C, [[862, 596], [856, 490], [832, 392], [792, 314], [760, 268]], 0.84, -1, { L: [640, 300], lit, eyes: 'wide', head: 6, seed: 5, rimW: 3.8, alw: 3.4 });
  M.axe([852, 322], [966, 366], [1022, 450], 96, 70, 62, 1, 92);
  const T = Z.splitOak(C, { pts: [[446, -30], [414, 60], [430, 150], [392, 236], [416, 330], [388, 420], [402, 520]], W: [84, 62, 74, 50, 58, 26, 2] });
  Z.clipTo(C, T.full, () => { Z.mould(C, [[486, 296], [530, 306], [566, 316], [600, 326]], 44, 26, { seed: 5 }); Z.mould(C, [[520, 280], [552, 236], [560, 190], [576, 150]], 22, 7, { seed: 9 }); Z.mould(C, [[524, 340], [546, 390], [540, 440], [562, 480]], 22, 7, { seed: 11 }); });
  M.arm([780, 324], [692, 374], [612, 330], 'open', true);
  Z.mould(C, [[572, 312], [612, 330], [692, 366], [744, 346], [790, 326]], 9, 19, { seed: 8, bare: true, den: 1.5 });
  Z.rift(C, [[790, 322], [828, 376], [822, 432], [864, 490], [846, 548], [868, 598]], [10, 27, 34, 25, 33, 20], { seed: 6, lip: '#f0e8a8', inner: '#3a3222', stuff: '#080604', flaps: 5, flap: 30, strings: 2, lw: 4.4, seg: 44, jag: 0.55, drip: [[0.5, 46, 5]] });
  Y.grass(C, [[-10, 340, 616, 612, 60, 40], [560, 1130, 616, 612, 70, 34]], { lit: '#c8cc8c', dark: '#0a0c06', mid: '#4a5232' });
  return C.svg();
};
