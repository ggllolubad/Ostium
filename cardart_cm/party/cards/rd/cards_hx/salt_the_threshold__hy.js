'use strict';
// Salted Threshold (hx-J 2026-12-22). From the floor of a farmhouse kitchen, out through its wide door into moonlight. Her arm comes down from the right, the narrow end of an ox-horn scoop in her fist; salt runs off its lip on to the worn doorstep and finishes one clean white line from jamb to jamb -> outside three foes have come to it and stop a hand short, stooping to look, one snatching its hand back.
// Anchor: the salt line. Layers: yard -> foes -> doorstep, jambs, floor -> line -> scoop -> fall -> arm, fist.
const K = require('../r2kit'), PV = require('../parts_pv'), E3 = require('../parts_el3'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('salt_the_threshold', { land: [560, 480] }), c = J.farmDoor(C, { xw: 0.9 }), L = [430, 60], lit = '#dcecff', o = { L, lit, eyes: 'wide', rimW: 4, alw: 3.6 };
  { const M = Y.foe(C, [[286, 416], [284, 336], [282, 256], [290, 186], [306, 146]], 0.76, 1, { ...o, seed: 4, head: 12 }); M.cleaver([318, 212], [388, 268], [404, 204], -84, 1, 1); M.arm([250, 214], [206, 290], [214, 352], 'open', true); }
  { const M = Y.foe(C, [[838, 418], [842, 336], [842, 256], [830, 188], [812, 150]], 0.76, -1, { ...o, seed: 8, head: 12 }); M.arm([872, 214], [914, 292], [906, 356], 'open'); M.arm([806, 216], [744, 282], [806, 270], 'open', true); }
  { const M = Y.foe(C, [[572, 436], [578, 352], [580, 268], [564, 200], [540, 164]], 0.82, -1, { ...o, seed: 6, head: 10 }); M.arm([540, 236], [480, 300], [486, 362], 'open'); M.arm([606, 230], [668, 288], [676, 206], 'open', true); }
  c.front(); J.besom(C, [46, 596], [88, 150], { k: 1 });
  const end = [894, 503]; J.saltLine(C, [[176, 498], [380, 502], [560, 507], [760, 505], end], 13);
  const wr = [1052, 296], a = 112, F = E3.handFist(C, wr, a, 0.9, { sk: J.SK, light: 0, side: -1, thumb: 'over' }), g = F.grip;
  const sc = J.hornScoop(C, [[g[0] + 66, g[1] + 34], g, [g[0] - 58, g[1] - 14], [g[0] - 104, g[1] - 2], [end[0] + 34, end[1] - 92]], 13, 36);
  J.saltFall(C, [sc.lip[0], sc.lip[1]], [end[0] - 2, end[1] - 8]);
  J.wrapArm(C, [1204, -84], [wr[0] + 7, wr[1] - 18], 62, 35); J.plain(C, () => F.draw()); J.wristRag(C, [wr[0] + 3, wr[1] - 8], a, 36);
  return C.svg();
};
