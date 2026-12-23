'use strict';
// Salted Threshold (hx-J 2026-12-22). From the floor of a farmhouse kitchen, out through its wide door into moonlight. Her arm comes down from the right, the narrow end of an ox-horn scoop in her fist; salt runs off its lip on to the worn doorstep and finishes one clean white line from jamb to jamb -> outside three foes have come to it and stop a hand short, stooping to look, one snatching its hand back.
// Anchor: the salt line. Layers: yard -> foes -> doorstep, jambs, floor -> line -> scoop -> fall -> arm, fist.
const K = require('../r2kit'), PV = require('../parts_pv'), E3 = require('../parts_el3'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('salt_the_threshold', { land: [560, 480] }), c = J.farmDoor(C, { xw: 0.9 }), L = [430, 60], lit = '#dcecff', o = { L, lit, eyes: 'wide', rimW: 4, alw: 3.6 };
  { const M = Y.foe(C, [[286, 416], [284, 336], [282, 256], [290, 186], [306, 146]], 0.76, 1, { ...o, seed: 4, head: 12 }); M.arm([318, 212], [380, 284], [398, 226], 'open'); M.arm([250, 214], [206, 290], [214, 352], 'open', true); }
  { const M = Y.foe(C, [[826, 418], [830, 336], [830, 256], [818, 188], [800, 150]], 0.76, -1, { ...o, seed: 8, head: 12 }); M.arm([862, 214], [906, 280], [872, 312], 'open'); M.arm([800, 210], [754, 272], [812, 240], 'open', true); }
  { const M = Y.foe(C, [[586, 436], [592, 352], [594, 268], [578, 200], [554, 164]], 0.82, -1, { ...o, seed: 6, head: 10 }); M.cleaver([554, 236], [492, 290], [470, 346], 112, -1, 0.9); M.arm([616, 232], [660, 296], [654, 224], 'open', true); }
  c.front(); PV.halo(C, [1110, 560], 420, 0.5, '#ffb868'); PV.halo(C, [0, 590], 340, 0.34, '#ffb868'); J.besom(C, [46, 596], [88, 150], { k: 1 });
  const end = [872, 504]; J.saltLine(C, [[176, 498], [380, 502], [560, 507], [760, 505], end], 13);
  const wr = [1052, 256], a = 112, F = E3.handFist(C, wr, a, 0.9, { sk: J.SK, light: 0, side: -1, thumb: 'over' }), g = F.grip;
  const sc = J.hornScoop(C, [[g[0] + 68, g[1] + 30], g, [g[0] - 62, g[1] - 4], [g[0] - 108, g[1] + 22], [g[0] - 134, g[1] + 66]], 12, 34);
  J.saltFall(C, [sc.lip[0], sc.lip[1]], [end[0] - 2, end[1] - 8]);
  J.wrapArm(C, [1186, -84], [wr[0] + 7, wr[1] - 18], 62, 35); J.plain(C, () => F.draw()); J.wristRag(C, [wr[0] + 3, wr[1] - 8], a, 36);
  return C.svg();
};
