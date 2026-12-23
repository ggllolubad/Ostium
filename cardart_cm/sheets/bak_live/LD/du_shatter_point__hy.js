'use strict';
// Shiver (batch du-H, 2026-12-22). An ice house, close. The foe has frozen where it stands, its great blade held across it in a skin of ice -> his point touches the middle of that blade, lightly -> it flies to pieces along its whole length, from the hilt in the frozen fist to the tip.
// Anchor: the touch. Layers: vault, ice blocks, straw -> foe (rime) -> stump in its fist -> pieces in the air -> him, blade -> frost dust.
const K = require('../r2kit'), PV = require('../parts_pv'), P = require('../r2parts'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_shatter_point', { land: [500, 300] }), L = [470, 60], lit = '#d8f0ff'; H.iceHouse(C);
  const M = Y.foe(C, [[196, 760], [204, 620], [208, 480], [212, 350], [232, 276]], 1.12, 1, { L, lit, eyes: 'wide', glow: 0.3, rimW: 5, head: -4, seed: 4, shadow: false });
  M.arm([146, 380], [70, 470], [40, 350], 'open'); H.rimed(C, M, 1.12, 5);
  const T = [496, 312], a = -58, g = [T[0] - Math.cos(a * U.D2) * 262, T[1] - Math.sin(a * U.D2) * 262]; M.arm([250, 372], [300, 470], g, null);
  H.shatteredBlade(C, g, a, 540, { mid: 262 }); M.grip(g, a, 1.12); H.frostSleeve(C, [250, 372], [300, 470], g, 1.12);
  const o = { at: [880, 640], scale: 1.62, mirror: true, hide: ['rapier', 'dagger'] }, h = [668, 430], d = U.ang(h, T);
  const R = U.fit(C, 'duelist', { torso: 12, head: -6, cape: 14 }, o, { n: h, f: [1010, 560], feet: { n: [800, 1100], f: [980, 1100] } });
  const l = Math.hypot(T[0] - h[0], T[1] - h[1]); U.rapier(C, h, d, l - 6, { k: 1.75 }); K.lit(C, () => R.draw(), { dx: -7, dy: 5, rim: '#e4f4ff' }); R.top(['hand_n']); H.touch(C, T);
  return C.svg(); };
