'use strict';
// The Scourged Hand (repair 2026-12-22, redrawn closer). A bare stone passage: a foe has come at him with a cleaver and reached for him -> his gauntlet has come down on its forearm and shut: solid black sleeve, its hand sprawled open beyond the grip
// -> the iron thorns set on his fingers and knuckles have gone into the arm, one wound at each, the blood running off it. Anchor: the plated fingers over the sleeve. Layers: wall -> foe, cleaver -> him -> his forearm, its cuff -> the foe's arm across it -> fingers, thorns -> blood.
const K = require('../r2kit'), V = require('../parts_lvb'), W = require('../parts_bw'), PV = require('../parts_pv'), Y = require('../parts_x2'), G2 = require('../parts_grip'), Q4 = require('../parts_fix4'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_the_scourged_hand', { land: [600, 300] }), L = [600, 120], lit = '#ffd9a0'; PV.stoneRoom(C, { floorY: null, L: [600, 230], R: 700, warm: '#8a6844', cold: '#110d0b', bw: 128, bh: 62, seed: 12 }); PV.halo(C, [600, 260], 330, 0.45, '#ffd08c');
  const k = 1.3, M = Y.foe(C, [[930, 700], [946, 580], [940, 470], [916, 380], [904, 340]], k, -1, { L, lit, seed: 8, head: 8, eyes: 'wide', shadow: false, rimW: 4 }); M.cleaver([970, 440], [1056, 380], [1040, 236], -96, -1, 0.95);
  const g = [642, 384], R = W.him(C, { torso: 10, head: 2 }, { at: [262, 664], scale: 1.46 }, { n: { to: [g[0] - 14, g[1] - 34], len: 1.45, bend: 1 }, f: { to: [540, 574], len: 1.4, bend: 1, grip: 60, maxBend: 90 } });
  V.still(C, () => V.calm(C, () => R.farArm())); V.calm(C, () => R.draw({ far: false, near: false })); V.still(C, () => R.top('n', ['upper', 'fore']));
  // the arm he has caught
  PV.sleeve(C, [880, 440], [790, 422], [566, 362], k, { col: '#090605', rim: M.rim, op: 1, drop: 10, hand: 'open', lw: 4 });
  // plated fingers over it, thorns in it
  G2.overEdge(C, [g[0], g[1] - 34], 104, 2.1);
  const v = [Math.cos(14 * Math.PI / 180), Math.sin(14 * Math.PI / 180)]; for (const [t, y, a, l, run, s] of [[-44, 30, 100, 26, 54, 3], [-14, 40, 104, 28, 92, 5], [16, 42, 96, 26, 66, 8], [46, 38, 108, 24, 40, 11]]) Q4.thornIn(C, [g[0] + v[0] * t - v[1] * (y - 34), g[1] + v[1] * t + v[0] * (y - 34)], a, l, 6.4, run, { seed: s });
  for (const [x, y, a, l, run, s] of [[g[0] - 62, g[1] - 34, 128, 32, 70, 14], [g[0] + 66, g[1] - 4, 40, 32, 84, 17]]) Q4.thornIn(C, [x, y], a, l, 7.4, run, { seed: s });
  return C.svg();
};
