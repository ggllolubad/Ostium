'use strict';
// Flagellant's Cord (restaged 2026-12-23, director: he may not do it to himself). A bare hall by night, foes all round him with drawn blades (Taunt). The nearest one at the right has flung its thorned cord: it has snagged round the plates of his raised forearm, and the foe leans back
// and hauls on the taut other end with both fists -> he stands fast and pulls back, his other fist low and shut. The blood is from the fight: a hit on the shoulder, one on the helm, a drop where one thorn found a gap by the elbow (Lose HP). Anchor: the cord, tight between them. Layers: hall -> ring of foes -> the hauler -> him -> cord -> its fists.
const K = require('../r2kit'), V = require('../parts_lvb'), W = require('../parts_bw'), PV = require('../parts_pv'), Y = require('../parts_x2'), U = require('../parts_du2'), X = require('../parts_x1'), Q4 = require('../parts_fix4'), F6 = require('../parts_fix6'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_flagellants_cord', { land: [640, 220] }), L = [600, 240], lit = '#ffcf90'; PV.stoneRoom(C, { floorY: 430, L: [600, 250], R: 720, warm: '#86643e', cold: '#0f0c0b', floorWarm: '#74532f', floorCold: '#0c0a09', bw: 104, bh: 50, seed: 5 }); PV.halo(C, [620, 260], 340, 0.5, '#ffd08c');
  // the five, on the floor behind him, each with two arms and a weapon, all looking at him
  const sp = (x, y, k, d) => [[x, y], [x, y - 100 * k], [x + d * 3 * k, y - 198 * k], [x + d * 10 * k, y - 282 * k], [x + d * 14 * k, y - 318 * k]], F = (x, y, k, d, o, fn) => fn(Y.foe(C, sp(x, y, k, d), k, d, Object.assign({ L, lit, eyes: 'open', rimW: 3 }, o)), (a, b) => [x + d * a * k, y + b * k]);
  F(170, 500, 0.62, 1, { seed: 4 }, (M, q) => { M.arm(q(-20, -256), q(-72, -186), q(-6, -200), 'fist'); M.sword(q(30, -258), q(98, -214), q(124, -300), -84, 120, 9); });
  F(82, 548, 0.78, 1, { seed: 9 }, (M, q) => { M.sword(q(-14, -262), q(-70, -216), q(-64, -308), -94, 132, 10); M.arm(q(34, -256), q(74, -186), q(8, -202), 'fist'); });
  F(822, 496, 0.72, -1, { seed: 7 }, (M, q) => { M.arm(q(-20, -256), q(-72, -186), q(-6, -200), 'fist'); M.sword(q(34, -258), q(122, -222), q(124, -322), -97, 112, 9); });
  F(1098, 520, 0.66, -1, { seed: 12 }, (M, q) => { M.arm(q(34, -256), q(74, -186), q(8, -202), 'fist'); M.sword(q(-14, -262), q(-66, -214), q(-58, -304), -84, 112, 9); });
  // the one that threw it: near, leaning back with its whole weight
  const g1 = [884, 340], g2 = [950, 349], H = Y.foe(C, [[962, 640], [982, 520], [1014, 410], [1044, 318], [1052, 276]], 0.96, -1, { L, lit, eyes: 'open', rimW: 3.6, seed: 15, head: 8, alw: 3.4 });
  H.arm([1040, 356], [1002, 444], g2, null);
  const R = W.him(C, { torso: 1, head: 4 }, { at: [362, 730], scale: 1.66 }, { n: { to: [646, 220], len: 1.5, bend: 1 }, f: { to: [650, 566], len: 1.4, bend: 1 } });
  V.whole(C, {}, () => R.draw()); 
  const a = R.el_n, b = R.wr_n, T = Q4.cordWind(C, a, b, 40, 3, { w: 16, t0: 0.38, t1: 0.68 }), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], at = (t, x) => [a[0] + u[0] * l * t - u[1] * x, a[1] + u[1] * l * t + u[0] * x];
  const knot = (p, d, k = 1) => { for (const z of [d, d + 180]) W.ironSpike(C, p, z, 25 * k, 5.8 * k); const c = Math.cos((d - 90) * V.D2), n = Math.sin((d - 90) * V.D2), r = 8 * k; X.line(C, [[p[0] - c * r, p[1] - n * r], [p[0] + c * r, p[1] + n * r]], 20 * k, '#22170c'); X.line(C, [[p[0] - c * r, p[1] - n * r], [p[0] + c * r, p[1] + n * r]], 14 * k, '#a08254'); X.line(C, [[p[0] - c * r * 0.6 - 2, p[1] - n * r - 4], [p[0] + c * r * 0.4, p[1] + n * r * 0.5 - 5]], 3 * k, '#f0dcae', 0.8); };
  // taut: from the middle turn straight to its fists, a short loose end behind them
  const e = T[1].q[4], un = Math.atan2(g1[1] - e[1], g1[0] - e[0]) / V.D2, m = t => [e[0] + (g1[0] - e[0]) * t, e[1] + (g1[1] - e[1]) * t];
  U.ropeLine(C, [[e[0] - 8, e[1]], m(0.5), g1, g2], 18, { col: '#c09a62' });
  knot(m(0.3), un - 62, 1.35); knot(m(0.7), un - 104, 1.35);
  H.arm([1014, 352], [946, 424], g1, null); U.ropeLine(C, [m(0.86), g1, [g1[0] + 32, g1[1] + 4]], 18, { col: '#c09a62' }); U.ropeLine(C, [g2, [g2[0] + 34, g2[1] + 4], [g2[0] + 46, g2[1] + 36], [g2[0] + 40, g2[1] + 92]], 12); H.grip(g2, un + 4, 1.0); H.grip(g1, un, 1.0);
  // the thorns on his plates; one has found the gap over the elbow
  knot(T[0].at(-0.3), -70, 0.95); knot(T[1].at(0.2), -112, 0.95); knot(T[2].at(-0.2), -58, 0.95);
  F6.trickle(C, [at(0.33, -14), at(0.26, -12), at(0.19, -14), at(0.13, -12)], 4.6, 5);
  // the fight's wounds: a hit through the shoulder plate, a cut brow under the helm
  C.raw(`<path d="${V.smooth([[354, 338], [364, 336], [375, 342], [386, 350], [389, 360], [380, 366], [368, 360], [357, 349]], true, 1)}" fill="#8e1810" stroke="#2c0403" stroke-width="2.6"/>`); F6.trickle(C, [[379, 355], [382, 380], [378, 408], [381, 440]], 5.2, 4); F6.trickle(C, [[530, 352], [532, 366], [529, 380], [531, 396]], 4.4, 6);
  return C.svg();
};
