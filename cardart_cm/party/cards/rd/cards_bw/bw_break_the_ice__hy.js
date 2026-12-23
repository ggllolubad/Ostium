'use strict';
// Brunt (helper D, 2026-12-22). A frozen river in a birch wood, wide. He has walked out on the ice behind his door -> heaves it up and drives its rimed lower edge straight down into the river with all his weight -> the ice splits from that edge, a rift opens across the river
// and the two plates the foes stand on tip: one goes over backward, one slides feet first into black water. Anchor: the door's lower edge in the ice. Drawn facing right, then flipped (he is at the right).
// Layers: river, birches -> rift -> plates, foes far to near -> him -> door -> his hands -> burst, thrown ice.
const K = require('../r2kit'), V = require('../parts_lvb'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), Z = require('../parts_bw8'), { hy, f, smooth, INK } = K;
const G = require('../parts_grip');
module.exports = () => {
  const C = hy.card('bw_break_the_ice', { land: [700, 420], course: 'frost' }), L = [420, 150], lit = '#ffe8c4'; Z.birchRiver(C, { hor: 226, sun: [560, 128] });
  Z.birch(C, [1086, 330], 420, 40, { lean: -30, seed: 8, br: 8 }); W.driftOver(C, [[930, 352], [1010, 330], [1140, 318]], { lit: '#f4f4f0', shade: '#7fa8c8' });
  // the rift: from the door's edge out under both of them
  Z.iceRift(C, [[436, 524], [506, 474], [590, 452], [690, 380], [830, 330], [1000, 322], [1096, 366], [1070, 452], [950, 524], [810, 572], [650, 582], [530, 556]], { th: 17, seed: 6 });
  Z.iceSplit(C, [[830, 332], [880, 300], [960, 288], [1040, 262]], 15, 2, { seed: 4 }); Z.iceSplit(C, [[538, 520], [556, 478], [582, 432], [618, 388], [646, 350], [690, 318], [722, 292]], 19, 1, { seed: 9, m: 5 }); Z.iceSplit(C, [[1070, 450], [1110, 470], [1160, 474]], 18, 8, { seed: 12 }); Z.iceSplit(C, [[470, 540], [400, 566], [350, 562], [262, 590], [180, 588]], 20, 2, { seed: 14 }); Z.iceSplit(C, [[560, 566], [600, 592], [690, 622]], 16, 8, { seed: 15 });
  const S = (q, t, o) => W.iceSlab(C, q, t, Object.assign({ L: [400, 100], cracks: 1, deep: '#1c5480', mid: '#7cb8d8', lite: '#f0fbff' }, o));
  // far plate: its near end kicked up, the foe on it going over backward
  S([[806, 352], [872, 318], [1048, 402], [1010, 446], [880, 430]], [-6, 25], { seed: 5, snow: [[[806, 352], [872, 318], 7]] });
  { const M = Y.foe(C, [[930, 398], [946, 346], [976, 296], [1012, 258], [1034, 240]], 0.52, -1, { L, lit, eyes: 'wide', seed: 4, head: 30, shadow: false, rimW: 3 }); M.arm([996, 270], [950, 240], [916, 190], 'open'); M.axe([1016, 282], [1056, 262], [1070, 212], -50, 66, 34, 1, 36); S([[866, 432], [884, 388], [920, 396], [956, 402], [1000, 418], [1014, 446], [940, 458], [890, 450]], [0, 14], { seed: 8, cracks: 0, op: 0.97 }); W.crust(C, [[880, 392], [920, 396], [958, 402], [1002, 420]], 9, { seed: 5 }); }
  // near plate: its far end up, the foe going down it feet first
  S([[606, 546], [660, 484], [836, 404], [880, 440], [806, 530], [690, 566]], [-4, 26], { seed: 11, snow: [[[660, 484], [836, 404], 7]] });
  { const M = Y.foe(C, [[684, 552], [708, 494], [744, 430], [784, 376], [796, 346]], 0.66, -1, { L, lit, eyes: 'wide', seed: 9, head: 10, shadow: false, rimW: 3.2 }); M.arm([800, 398], [850, 372], [880, 316], 'open'); M.sword([756, 396], [696, 372], [664, 312], -118, 104, 7); C.raw(`<path d="${Z.PL([[614, 560], [640, 546], [664, 553], [700, 546], [736, 554], [770, 544], [800, 552], [770, 578], [640, 582]])}" fill="#071a2e"/><path d="${smooth([[618, 556], [644, 545], [668, 551], [704, 545], [738, 552], [772, 544]], false)}" stroke="#e8f8ff" stroke-width="4" fill="none"/>`); W.iceBurst(C, [672, 548], 50, { seed: 14, n: 7, dir: -110, spread: 150 }); }
  // him
  const R = W.him(C, { torso: 21, head: 6 }, { at: [214, 330], scale: 0.77, feet: { n: [96, 540], f: [308, 530] }, lit: { rim: '#fff0d4' } }, { n: { to: [396, 366], len: 1.6, bend: 1, grip: 76 }, f: { to: [462, 206], len: 1.5, bend: -1, grip: 12 } }); R.shadow(574);
  V.calm(C, () => R.farArm()); V.calm(C, () => R.draw({ far: false }));
  const D = Z.doorBox(C, [380, 206], [116, 24], [56, 318], [-26, 8], { seed: 5 }), E0 = D(0, 1), E1 = D(1, 1), m = [(E0[0] + E1[0]) / 2, (E0[1] + E1[1]) / 2];
  Z.clip(C, Z.PL([D(0, 0.7), D(1, 0.72), D(1, 1), D(0, 1)]), () => W.frostCreep(C, D(0.5, 1), [-0.16, -0.98], 104, 70, { seed: 8 })); W.crust(C, [D(0, 0.86), D(0.4, 0.83), D(1, 0.86)], 12, { seed: 4 }); W.crust(C, [D(-0.02, 0.1), D(0.5, 0.098), D(1, 0.1)], 7, { seed: 9 }); W.crust(C, [D(0, 0), D(0.5, -0.005), D(1, 0)], 10, { seed: 6 });
  G.overEdge(C, D(-0.02, 0.48), 4, 0.94); G.overEdge(C, D(0.66, -0.01), 96, 0.94);
  // the river's ice thrown up round the edge
  PV.halo(C, m, 170, 0.7, '#e8f8ff'); for (const [q, t, sd] of [[[[-60, 26], [-150, -2], [-128, -30], [-34, -14]], [-4, 16], 21], [[[-52, 34], [-96, -58], [-40, -76], [-4, 20]], [-9, 10], 22], [[[-10, 44], [-26, -8], [30, -30], [52, 26]], [2, 16], 23], [[[40, 32], [70, -96], [124, -62], [96, 22]], [10, 9], 25], [[[84, 30], [120, -14], [188, -10], [170, 24]], [4, 15], 27]]) S(q.map(p => [m[0] + p[0], m[1] + p[1]]), t, { seed: sd, cracks: 0 });
  W.iceBurst(C, [m[0], m[1] - 30], 190, { seed: 5, n: 17, dir: -84, spread: 190 });
  PV.snowFall(C, 26, 4); PV.flipCard(C); return C.svg();
};
