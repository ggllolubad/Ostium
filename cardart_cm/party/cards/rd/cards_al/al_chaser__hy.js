'use strict';
// Chaser (repair 2026-12-21). A tavern cellar, barrels stacked behind. He has just drunk one off (the tankard still in his far fist, held out to
// the side, its last drops flying) and the second he breaks over the foe's hood: the bottle bursts on the crown, glass and red drink flying,
// and the foe buckles at the knees. (Deal 5; Dosed: 3 more.)
// Tight two-figure shot, him at the left, big. Layers: cellar -> foe -> tankard arm, him -> drink running down the hood -> bottle, shards -> fist.
const K = require('../r2kit'), A = require('../parts_al'), M4 = require('../parts_al4'), A5 = require('../parts_al5'), PV = require('../parts_pv'), { hy, f, smooth, INK } = K;
// ale: what slops out of a tankard held nearly upright at tk: foam heaped over its rim, a tongue of it and ale going over the far lip, drops
const ale = (C, tk) => { const a = 14 / 57.2958, Q = (x, y) => [tk[0] + (x * Math.cos(a) - y * Math.sin(a)) * 0.94, tk[1] + (x * Math.sin(a) + y * Math.cos(a)) * 0.94], S = q => q.map(e => Q(...e));
  A.meltRopes(C, [{ p: Q(112, -46), L: 62, w: 20 }, { p: Q(96, -40), L: 34, w: 14 }], { col: '#c8822c', rim: '#4a2408', lite: '#ffe8b0', seed: 4, lw: 2, join: smooth(S([[84, -56], [108, -60], [124, -46], [118, -30], [92, -34]]), true, 0.8) });
  C.raw(`<path d="${smooth(S([[32, -46], [30, -62], [44, -74], [60, -72], [74, -82], [92, -74], [108, -74], [122, -60], [126, -44], [118, -32], [108, -40], [96, -36], [84, -44], [72, -38], [58, -44], [46, -38]]), true, 0.85)}" fill="#fbf0d4" stroke="#4a3418" stroke-width="3.4"/>`); A.froth(C, Q(40, -56), Q(114, -52), 15, 120, { seed: 4, lite: '#ffffff', mid: '#e8d4a8' }); A.gobs(C, [[Q(142, -44), 6, 0.6], [Q(152, -14), 5, 1.2], [Q(132, 34), 6, 1.5], [Q(146, 52), 4, 1.5]].map(([p, z, b]) => [p[0], p[1], z, b, 1.5]), { body: '#d8923c', lite: '#fff0c0', deep: '#4a2408' }); };
module.exports = () => {
  const C = hy.card('al_chaser', { land: [700, 200] }), L = [600, 70], lit = '#ffc888', r = PV.rng11(5);
  A.tavern(C, {});
  const F = { spine: [[908, 690], [926, 570], [916, 456], [880, 364], [846, 322]], k: 1.12, face: -1, head: 24, L, lit, eyes: 'shut', seed: 7, glow: 0.08, far: { el: [1036, 520], wr: [1064, 622], hand: 'open', sh: [928, 426] } }, m0 = PV.cloakAt(C, F), crown = m0.H(-24, -168); PV.halo(C, [860, 270], 330, 0.4, '#ffb060'); const MM = PV.cloak(C, F); A5.foeArm(C, MM, [868, 452], [806, 560], [738, 470], 1.12, { flip: true });
  const o = { at: [276, 520], scale: 1.34, fore: [1, 1.3], hide: ['apron'], lit: { dx: -7, dy: 4, rim: lit } }, fist = [crown[0] - 98, crown[1] - 84], tk = [482, 424], ax = -76, d = [fist[0] - crown[0], fist[1] - crown[1]], ba = Math.atan2(d[0], -d[1]) * 180 / Math.PI, l = Math.hypot(...d), base = [crown[0] - d[0] / l * 34, crown[1] - d[1] / l * 34], GL = { tint: '#5a8a4a', far: '#1c3018', rimDark: '#0c180a', lite: '#f0ffe0' };
  // the bottle: its neck in his fist, its belly gone on the crown
  const BOT = C2 => A5.brokenBottle(C2, base, ba, [[0, 40], [14, 48], [84, 48], [112, 28], [130, 18], [186, 16], [196, 21]], Object.assign({ w: 4, inside: C3 => C3.raw('<rect x="-80" y="-104" width="160" height="110" fill="#a8641e" opacity="0.75"/>') }, GL));
  const R = M4.man(C, { torso: 14, head: 2, thigh_n: 10, thigh_f: -26 }, o, { f: { to: fist, grip: ba - 90, held: BOT, front: true, maxBend: 70 }, n: { to: tk, grip: ax, held: C2 => A5.tankard(C2, tk, ax, 0.94, { sideSign: 1 }) } }); R.put();
  ale(C, tk);
  // the drink breaking over the hood: up and out from the crown, and running down it
  const WN = { body: '#b8722a', deep: '#3a1c08', lite: '#fff0c0', beads: { body: '#b8722a', core: '#fff0c0', shade: '#5a300c' } }; PV.halo(C, crown, 170, 0.6, '#ffb070');
  A.meltRopes(C, [[-34, 24, 66, 30], [-8, 16, 176, 36], [20, 14, 78, 34], [50, 10, 58, 30], [82, 26, 96, 34], [108, 30, 50, 26]].map(([x, y, l, w]) => ({ p: [crown[0] + x, crown[1] + y], L: l, w, dx: x * 0.3 })), { col: WN.body, rim: WN.deep, lite: '#fff0c0', seed: 8, lw: 2, drops: false, join: smooth([[crown[0] - 52, crown[1] + 26], [crown[0] - 28, crown[1] - 6], [crown[0] + 14, crown[1] - 18], [crown[0] + 66, crown[1] - 8], [crown[0] + 108, crown[1] + 26], [crown[0] + 84, crown[1] + 40], [crown[0] + 30, crown[1] + 18], [crown[0] - 20, crown[1] + 40]], true, 0.9) });
  A.spurts(C, [[-168, 120, 16], [-146, 90, 13], [-112, 96, 14], [-88, 150, 18], [-66, 110, 14], [-46, 168, 20], [-26, 130, 16], [-8, 160, 17], [10, 96, 13]].map(([a, l, w]) => [[crown[0] + 6, crown[1] - 8], a, l, w]), { seed: 9, g0: 0.08, op: 0.95, drops: 4, body: WN.body, lite: WN.lite, deep: WN.deep, dropCol: WN.beads }); A.froth(C, [crown[0] - 30, crown[1] + 6], [crown[0] + 60, crown[1]], 26, 160, { seed: 5, lite: '#fff4d0', mid: '#e8b868' });
  for (const [x, y, a, z, v] of [[-72, 30, 200, 40, 0], [44, -84, 300, 54, 0], [104, -50, 20, 34, 1], [148, -8, 70, 44, 3], [-30, -128, 250, 22, 2], [82, -146, 140, 30, 1], [190, -76, 350, 26, 2], [-104, 76, 40, 26, 3], [158, 50, 100, 30, 0]]) A.bottleShard(C, [crown[0] + x, crown[1] + y], a, z, { v }); A.bottleFoot(C, [crown[0] + 132, crown[1] - 108], 28, 32);
  R.put({ arms: 'f' });
  return C.svg();
};
