'use strict';
// Thorn Hedge. Chain: a comrade's sword stands point-down in the ground -> the bulwark has lashed a thorn branch along its
// blade with twine -> the blade now bristles with thorns for its next blow (Thorns, and its next hit deals more).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), S = require('../scene2'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('bw_thorn_hedge', { land: [560, 220] });
  const sw = 'into_the_gap', tipI = [43, 965], guardI = [480, 170], s = 0.6, a = -4, tip = [560, 600];
  P.ground(C, 560, 120);
  P.pin(C, sw, tipI, tip, a, s, { filter: 'url(#fig)' });
  const g = P.pinAt(tipI, tip, a, s, guardI), dir = [g[0] - tip[0], g[1] - tip[1]], ang = Math.atan2(dir[1], dir[0]) * 180 / Math.PI;
  // the branch along the blade, from near the point up to the guard, bound on with twine at three places
  const id = 'bw_thorn_hedge', L = Math.hypot(dir[0], dir[1]) * 0.95, mid = [tip[0] + dir[0] * 0.5, tip[1] + dir[1] * 0.5];
  K.obj(C, id, { at: mid, h: 448 * L / 1339 * 1.1, rot: ang + 10 });
  for (const t of [0.25, 0.5, 0.75]) { const q = [tip[0] + dir[0] * t, tip[1] + dir[1] * t]; P.at(C, q, ang, 1, C2 => { for (const dx of [-6, 0, 6]) C2.cel(poly([[dx - 3, -22], [dx + 3, -22], [dx + 5, 22], [dx - 1, 22]]), '#c8b080', { w: 2, tone: 0, rough: false }); }); }
  P.crack(C, [tip[0] - 4, 598], [-1, 0.05], 80, { w: 5 }); P.crack(C, [tip[0] + 4, 598], [1, 0.05], 70, { w: 5 });
  return C.svg();
};
