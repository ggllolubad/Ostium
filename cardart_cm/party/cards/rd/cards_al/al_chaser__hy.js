'use strict';
// Chaser (repair 2026-12-21). A tavern cellar, barrels stacked behind. He has just drunk one off (the tankard still in his far fist, held out to
// the side, its last drops flying) and the second he breaks over the foe's hood: the bottle bursts on the crown, glass and red drink flying,
// and the foe buckles at the knees. (Deal 5; Dosed: 3 more.)
// Tight two-figure shot, him at the left, big. Layers: cellar -> foe -> tankard arm, him -> drink running down the hood -> bottle, shards -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_chaser', { land: [700, 200] }), L = [600, 70], lit = '#ffc888', r = PV.rng11(5);
  A.tavern(C, {});
  const F = { spine: [[908, 690], [926, 570], [916, 456], [880, 364], [846, 322]], k: 1.12, face: -1, head: 24, L, lit, eyes: 'shut', seed: 7, glow: 0.32, near: { el: [786, 570], wr: [716, 498], hand: 'open', sh: [858, 436] }, far: { el: [1036, 520], wr: [1064, 622], hand: 'open', sh: [928, 426] } }, m0 = PV.cloakAt(C, F), crown = m0.H(-24, -168); PV.halo(C, [860, 270], 330, 0.4, '#ffb060'); PV.cloak(C, F);
  const o = { at: [292, 512], scale: 1.36, hide: ['flask', 'apron'] }, fist = [crown[0] - 98, crown[1] - 84], tk = [548, 470], R = A.fig(C, { torso: 16, head: -2, thigh_n: 10, thigh_f: -26 }, o, { n: fist, f: tk });
   K.lit(C, () => R.draw());
  // the tankard, drained, tipped out at his side: staves of pewter, a handle through his fist, the last drops leaving it
  C.g(`translate(${tk[0] + 58},${tk[1] + 14}) rotate(122)`, C2 => { const v = A.lathe(C2, [0, 52], [[0, 46], [8, 48], [90, 40], [104, 42]], { e: 0.32, col: '#8a8a88', dark: '#242428', lite: '#f0ece0', lx: -1, top: 'open', inside: '#241410', w: 4 }); A.seam(C2, v, 12, { nr: 0, groove: '#1c1c20', lip: '#fff4dc' }); A.seam(C2, v, 88, { nr: 0, groove: '#1c1c20', lip: '#fff4dc' }); });
  A.tube(C, [[tk[0] + 44, tk[1] - 40], [tk[0] - 2, tk[1] - 30], [tk[0] - 12, tk[1] + 14], [tk[0] + 18, tk[1] + 40]], 14, 12, { col: '#8a8a88', dark: '#242428', lite: '#f0ece0', w: 3 });
  for (const [x, y, z] of [[120, 66, 6], [126, 96, 5], [112, 128, 6.5]]) A.bead(C, [tk[0] + x, tk[1] + y], z, [0.1, 1], { body: '#b8722a', core: '#fff0c0', shade: '#5a300c' }); R.top(['hand_f']);
  // the drink breaking over the hood: up and out from the crown, and running down it
  const WN = { body: '#b8722a', deep: '#3a1c08', lite: '#fff0c0', beads: { body: '#b8722a', core: '#fff0c0', shade: '#5a300c' } }; PV.halo(C, crown, 170, 0.6, '#ffb070');
  A.meltRopes(C, [[-34, 24, 66, 30], [-8, 16, 176, 36], [20, 14, 78, 34], [50, 10, 58, 30], [82, 26, 96, 34], [108, 30, 50, 26]].map(([x, y, l, w]) => ({ p: [crown[0] + x, crown[1] + y], L: l, w, dx: x * 0.3 })), { col: WN.body, rim: WN.deep, lite: '#fff0c0', seed: 8, lw: 2, drops: false, join: smooth([[crown[0] - 52, crown[1] + 26], [crown[0] - 28, crown[1] - 6], [crown[0] + 14, crown[1] - 18], [crown[0] + 66, crown[1] - 8], [crown[0] + 108, crown[1] + 26], [crown[0] + 84, crown[1] + 40], [crown[0] + 30, crown[1] + 18], [crown[0] - 20, crown[1] + 40]], true, 0.9) });
  A.spurts(C, [[-168, 120, 16], [-146, 90, 13], [-112, 96, 14], [-88, 150, 18], [-66, 110, 14], [-46, 168, 20], [-26, 130, 16], [-8, 160, 17], [10, 96, 13]].map(([a, l, w]) => [[crown[0] + 6, crown[1] - 8], a, l, w]), { seed: 9, g0: 0.08, op: 0.95, drops: 4, body: WN.body, lite: WN.lite, deep: WN.deep, dropCol: WN.beads }); A.froth(C, [crown[0] - 30, crown[1] + 6], [crown[0] + 60, crown[1]], 26, 160, { seed: 5, lite: '#fff4d0', mid: '#e8b868' });
  // the bottle: its neck in his fist, its belly gone on the crown
  const d = [fist[0] - crown[0], fist[1] - crown[1]], ba = Math.atan2(d[0], -d[1]) * 180 / Math.PI, l = Math.hypot(...d), base = [crown[0] - d[0] / l * 34, crown[1] - d[1] / l * 34], G = { tint: '#5a8a4a', far: '#1c3018', rimDark: '#0c180a', lite: '#f0ffe0' };
  A.glassVessel(C, base, ba, [[0, 40], [14, 48], [84, 48], [112, 28], [130, 18], [186, 16], [196, 21]], Object.assign({ brk: { h: 54, amp: 15, n: 9 }, w: 4, inside: C2 => C2.raw('<rect x="-80" y="-104" width="160" height="110" fill="#a8641e" opacity="0.75"/>') }, G));
  for (const [x, y, a, z, v] of [[-72, 30, 200, 40, 0], [44, -84, 300, 54, 0], [104, -50, 20, 34, 1], [148, -8, 70, 44, 3], [-30, -128, 250, 22, 2], [82, -146, 140, 30, 1], [190, -76, 350, 26, 2], [-104, 76, 40, 26, 3], [158, 50, 100, 30, 0]]) A.bottleShard(C, [crown[0] + x, crown[1] + y], a, z, { v }); A.bottleFoot(C, [crown[0] + 132, crown[1] - 108], 28, 32);
  R.top(['hand_n']);
  return C.svg();
};
