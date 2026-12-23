'use strict';
// Peal (toll_of_bells; hx-M 2026-12-22). Evening on a churchyard hill, seen from the grass. A timber bell cage as high as a house stands in the open -> its four bells, great to small, swing all at once, each at its own angle, clappers at the wall, pigeons bursting out -> at its foot three foes stop dead, hands clamped to their hoods, one gone down on its knees.
// Anchor: the four bells. Layers: sky, roofs, grass -> posts -> pigeons far -> bells -> head beam -> foes -> near pigeon.
const K = require('../r2kit'), PV = require('../parts_pv'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z6 = require('../parts_hx6'), Z = require('../parts_hx7'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('toll_of_bells', { land: [540, 250] }), lit = '#fff0c0'; Z.bellYard(C);
  Z.timber(C, [616, 566], [616, 40], 40, { seed: 5 }); Z.timber(C, [22, 590], [58, 30], 50, { seed: 6 }); Z.timber(C, [1100, 590], [1064, 30], 50, { seed: 7 });
  Z.timber(C, [616, 176], [506, 50], 24, { seed: 8 }); Z.timber(C, [616, 176], [726, 50], 24, { seed: 9 }); Z.timber(C, [-20, 30], [1140, 30], 40, { seed: 11, t: 12 });
  for (const [x, y, w] of [[616, 566, 34], [24, 590, 42], [1098, 590, 42]]) Z.postFoot(C, x, y, w);
  for (const [p, a, k, u] of [[[404, 128], -38, 0.5, 1], [[884, 262], -22, 0.52, -1], [[396, 372], -150, 0.42, 1]]) Z.pigeon(C, p, a, k, u);
  const bells = [[[262, 44], 236, 116, 32, 1], [[486, 44], 196, 92, -17, -1], [[820, 44], 172, 82, 57, 1], [[944, 44], 150, 70, -40, -1]];
  bells.forEach(([h, L, w, a, s], i) => { const t = a * Math.PI / 180, c = [h[0] - Math.sin(t) * L, h[1] + Math.cos(t) * L], q = [c[0] - Math.cos(t) * w * 0.6 * s - Math.sin(t) * w * 0.3, c[1] - Math.sin(t) * w * 0.6 * s + Math.cos(t) * w * 0.3]; H.bellBelow(C, c, w, L, a, q, { e: 0.4, col: ['#8a6a34', '#9a6e30', '#7c7040', '#a07838'][i], R: w * 0.2, seed: i + 3 }); H.clang(C, c, 90 + a * 0.8, 40, [w * 1.12, w * 1.4, w * 1.7], { col: '#fff8dc', w: 7.5, seed: i, seg: 40 }); Z.headstock(C, [h[0], h[1] - 6], a, w * 0.6); });
  const o = { L: [360, 440], lit, eyes: 'wide', rimW: 3.4, alw: 3 };
  { Z6.shade(C, 262, 596, 84, 10, 0.75); const M = Y.foe(C, [[262, 594], [262, 536], [264, 480], [270, 432], [278, 404]], 0.5, 1, { ...o, seed: 4, head: 8 }); Z.earHands(C, M, [272, 366], [248, 450], [290, 450]); }
  { Z6.shade(C, 500, 604, 84, 10, 0.75); const M = Y.foe(C, [[498, 602], [496, 566], [496, 530], [502, 498], [512, 474]], 0.5, 1, { ...o, seed: 7, head: 16, w: [138, 112, 90, 80, 42] }); Z.earHands(C, M, [514, 440], [482, 520], [524, 520]); }
  { Z6.shade(C, 842, 600, 84, 10, 0.75); const M = Y.foe(C, [[840, 598], [840, 540], [838, 484], [832, 436], [824, 408]], 0.5, -1, { ...o, seed: 9, head: 8 }); Z.earHands(C, M, [828, 370], [812, 454], [856, 454]); }
  Z.pigeon(C, [708, 420], -24, 0.62, 1, '#c8c4c0');
  return C.svg();
};
