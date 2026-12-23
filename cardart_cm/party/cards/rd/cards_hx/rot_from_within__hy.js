'use strict';
// Canker (rot_from_within; hx-c K, 2026-12-22). A storm-wrecked oak wood under a sick low sky. One great trunk has burst open from the inside, black rot and green light in its hollow -> a foe out for timber put its hand on the bark to lean there -> the rot runs over the bark into its hand and up its sleeve, and its own robe splits the same way from shoulder to hem, the same black and green inside.
// Anchor: the split oak. Layers: wood -> foe, axe -> oak -> rot over the bark -> its near arm, hand on the bark -> the seam down the robe -> grass.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_hx5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('rot_from_within', { land: [620, 330] }), lit = '#e4e8ac'; Z.felledWood(C);
  Z.shade(C, 850, 598, 130, 16); const M = Y.foe(C, [[866, 596], [862, 490], [848, 392], [820, 312], [796, 262]], 0.84, -1, { L: [640, 300], lit, eyes: 'wide', head: 6, seed: 5, rimW: 3.8, alw: 3.4 });
  M.axe([876, 322], [972, 372], [1016, 452], 96, 70, 62, 1, 92);
  Z.splitOak(C, { pts: [[446, -30], [414, 60], [430, 150], [392, 236], [416, 330], [388, 420], [402, 520]], W: [84, 62, 74, 50, 58, 26, 2] });
  Z.creep(C, [[450, 282], [506, 262], [552, 288], [606, 300], [646, 318]], 6, { seed: 5, br: 7 }); Z.creep(C, [[462, 344], [514, 366], [566, 338], [610, 340], [644, 332]], 5, { seed: 9, br: 6 }); Z.creep(C, [[590, 306], [600, 256], [584, 214], [596, 170]], 4, { seed: 12, br: 4 }); Z.creep(C, [[574, 342], [588, 396], [572, 440], [584, 480]], 4, { seed: 14, br: 4 });
  M.arm([806, 322], [728, 372], [650, 334], 'open', true);
  Z.creep(C, [[628, 324], [664, 336], [726, 364], [772, 346], [806, 326]], 5, { seed: 8, br: 7 }); Z.creep(C, [[690, 352], [728, 372], [768, 350]], 3.4, { seed: 18, br: 4 });
  Z.rift(C, [[846, 372], [890, 392], [918, 372]], [8, 5, 1], { seed: 15, lip: '#e8e0a0', inner: '#2c2418', flaps: 1, flap: 14, strings: 0, lw: 3.4, seg: 18 }); Z.rift(C, [[852, 470], [812, 498], [800, 536]], [9, 6, 1], { seed: 17, lip: '#e8e0a0', inner: '#2c2418', flaps: 1, flap: 14, strings: 0, lw: 3.4, seg: 18 });
  Z.rift(C, [[800, 322], [830, 356], [842, 410], [870, 452], [862, 510], [890, 552], [896, 594]], [4, 13, 20, 14, 24, 15, 6], { seed: 6, lip: '#e8e0a0', inner: '#2c2418', flaps: 8, flap: 26, strings: 2, lw: 4.6, seg: 26, drip: [[0.42, 50, 5], [0.7, 34, 5]] });
  Y.grass(C, [[-10, 340, 616, 612, 60, 40], [560, 1130, 616, 612, 70, 34]], { lit: '#c8cc8c', dark: '#0a0c06', mid: '#4a5232' });
  return C.svg();
};
