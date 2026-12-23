'use strict';
// The Scourged Hand (repair 2026-12-22, redrawn closer). A bare stone passage: a foe has come at him with a cleaver and reached for him -> his gauntlet has come down on its forearm and shut: solid black sleeve, its hand sprawled open beyond the grip
// -> the iron thorns set on his fingers and knuckles have gone into the arm, one wound at each, the blood running off it. Anchor: the plated fingers over the sleeve. Layers: wall -> foe, cleaver -> him -> his forearm, its cuff -> the foe's arm across it -> fingers, thorns -> blood.
const K = require('../r2kit'), V = require('../parts_lvb'), F2 = require('../parts_fix2'), W = require('../parts_bw'), PV = require('../parts_pv'), Y = require('../parts_x2'), G2 = require('../parts_grip'), Q4 = require('../parts_fix4'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_the_scourged_hand', { land: [600, 300] }), L = [600, 120], lit = '#ffd9a0'; PV.stoneRoom(C, { floorY: null, L: [600, 230], R: 700, warm: '#8a6844', cold: '#110d0b', bw: 128, bh: 62, seed: 12 }); PV.halo(C, [600, 260], 330, 0.45, '#ffd08c');
  const k = 1.3, M = Y.foe(C, [[930, 700], [946, 580], [940, 470], [916, 380], [904, 340]], k, -1, { L, lit, seed: 8, head: 8, eyes: 'wide', shadow: false, rimW: 4 }); M.cleaver([970, 440], [1056, 380], [1040, 236], -96, -1, 0.95);
  // the arm he has caught, its middle line, its lower edge
  const a0 = [790, 422], a1 = [566, 362], l0 = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]), u = [(a1[0] - a0[0]) / l0, (a1[1] - a0[1]) / l0], dn = [u[1], -u[0]], at = (t, o) => [a0[0] + (a1[0] - a0[0]) * t + dn[0] * o, a0[1] + (a1[1] - a0[1]) * t + dn[1] * o], up = Math.atan2(-dn[1], -dn[0]) / V.D2;
  const g = at(0.62, 27), kk = 1.95, s = 0.4 * kk, R = W.him(C, { torso: 10, head: 2 }, { at: [262, 664], scale: 1.46 }, { n: { to: [g[0] + dn[0] * 26 - 4, g[1] + dn[1] * 26], len: 1.45, bend: 1 }, f: { to: [540, 574], len: 1.4, bend: 1, grip: 60, maxBend: 90 } });
  V.whole(C, {}, () => F2.noFists(C, R, () => R.draw(), ['n']));
  PV.sleeve(C, [880, 440], a0, a1, k, { col: '#090605', rim: M.rim, op: 1, drop: 10, hand: 'open', lw: 4 });
  // his forearm comes up under it; the plated fingers close up over its front, a thorn from each fingertip and from two knuckles gone into the arm
  V.still(C, () => F2.noFists(C, R, () => R.top('n', ['fore', 'hand'], true), ['n']));
  // the fingers' own frame: x along the arm, y the way they point
  const F = (x, y) => [g[0] - u[0] * x * s - dn[0] * y * s, g[1] - u[1] * x * s - dn[1] * y * s];
  G2.overEdge(C, g, up, kk);
  for (const [x, y, da, run, sd] of [[-54, 58, 14, 60, 3], [-18, 70, 4, 104, 5], [18, 66, -6, 76, 8], [54, 52, -16, 48, 11]]) Q4.thornIn(C, F(x, y), up + da, 24, 6.6, run, { seed: sd });
  for (const [x, y, da, run, sd] of [[-86, 6, 40, 84, 14], [88, 4, -42, 72, 17]]) Q4.thornIn(C, F(x, y), up + da, 30, 7.4, run, { seed: sd });
  return C.svg();
};
