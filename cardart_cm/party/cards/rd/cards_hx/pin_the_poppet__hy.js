'use strict';
// Pin the Poppet (hx-J 2026-12-22). Right up at a cottage window at noon. A sackcloth poppet lies on a stuffed pin board on the sill; her fist, come in from the right, has just driven her long iron pin through its breast -> past the window a foe walking the lane doubles forward at the same moment, a hand clapped to the same place, blood through its fingers.
// Anchor: the pin in the doll's breast. Layers: lane -> foe -> frame, sill -> board, doll -> pin's shaft -> arm, fist -> pin's head -> herbs.
const K = require('../r2kit'), PV = require('../parts_pv'), E3 = require('../parts_el3'), Y = require('../parts_x2'), B7 = require('../parts_bm7'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K, { line, body, shade, PL } = H;
module.exports = () => {
  const C = hy.card('pin_the_poppet', { land: [520, 440] }); J.herbSill(C);
  { const M = Y.foe(C, [[322, 358], [338, 298], [330, 246], [298, 208], [264, 188]], 0.56, -1, { L: [500, 60], lit: '#fff0c8', eyes: 'wide', seed: 4, rimW: 3.6, alw: 3.4, head: -4 }); M.arm([340, 212], [392, 214], [410, 162], 'open', true); J.stabMark(C, [338, 252]); M.arm([302, 232], [262, 292], [308, 268], 'open'); J.stabBlood(C, [334, 262]); }
  J.herbSillFront(C);
  J.pinBoard(C, [[86, 566], [206, 416], [742, 416], [800, 566]], 26);
  C.g(`translate(640,490) matrix(0,-0.62,1,0,0,0)`, C2 => { B7.sewnDoll(C2, [0, 0], -90, 430, { arms: { l: 116, r: 62 }, legs: [100, 80] }); });
  const B = [496, 490], a = 172, wr = [664, 306], F = E3.handFist(C, wr, a, 1.12, { sk: J.SK, light: 0, side: -1, thumb: 'over' }), g = F.grip, u = [(B[0] - g[0]), (B[1] - g[1])], l = Math.hypot(...u), e = [u[0] / l, u[1] / l], hd = [g[0] - e[0] * 96, g[1] - e[1] * 96];
  J.pinHole(C, B, e); J.longPin(C, hd, B, e);
  J.wrapArm(C, [1180, 196], [wr[0] + 22, wr[1] - 4], 74, 44); J.plain(C, () => F.draw()); J.wristRag(C, [wr[0] + 12, wr[1] - 2], a, 43); J.pinHead(C, hd, e);
  for (const [x, y, l2, k, s] of [[196, -8, 92, 'leaf', 3], [486, -10, 84, 'seed', 5], [760, -8, 92, 'flower', 7], [890, -6, 104, 'leaf', 9]]) B7.herbBunch(C, [x, y], l2, k, { seed: s, col: ['#6c7440', '#a08a50', '#7a5a78', '#5c6e4a'][s % 4] });
  return C.svg();
};
