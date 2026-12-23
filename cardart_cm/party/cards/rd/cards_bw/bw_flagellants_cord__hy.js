'use strict';
// Flagellant's Cord (repair 2026-12-22). A bare hall by night: he has put down door and mace and wound a barbed cord round his own forearm -> he holds the arm up, fist shut, and hauls the cord's tail tight with the other hand: the barbs bite, and blood runs from under every turn (Lose HP)
// -> all round him in the dark they have stopped and turned to look (Taunt): five hooded foes, armed, whole. Anchor: the wound forearm. Layers: hall -> foes on its floor -> him -> tail, far fist -> near arm -> turns, barbs, blood.
const K = require('../r2kit'), V = require('../parts_lvb'), W = require('../parts_bw'), PV = require('../parts_pv'), Y = require('../parts_x2'), U = require('../parts_du2'), X = require('../parts_x1'), Q4 = require('../parts_fix4'), F6 = require('../parts_fix6'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_flagellants_cord', { land: [640, 220] }), L = [600, 240], lit = '#ffcf90'; PV.stoneRoom(C, { floorY: 430, L: [600, 250], R: 720, warm: '#86643e', cold: '#0f0c0b', floorWarm: '#74532f', floorCold: '#0c0a09', bw: 104, bh: 50, seed: 5 }); PV.halo(C, [620, 260], 340, 0.5, '#ffd08c');
  // the five, on the floor behind him, each with two arms and a weapon, all looking at him
  const sp = (x, y, k, d) => [[x, y], [x, y - 100 * k], [x + d * 3 * k, y - 198 * k], [x + d * 10 * k, y - 282 * k], [x + d * 14 * k, y - 318 * k]], F = (x, y, k, d, o, fn) => fn(Y.foe(C, sp(x, y, k, d), k, d, Object.assign({ L, lit, eyes: 'open', rimW: 3 }, o)), (a, b) => [x + d * a * k, y + b * k]);
  F(190, 500, 0.62, 1, { seed: 4 }, (M, q) => { M.arm(q(-20, -256), q(-72, -186), q(-6, -200), 'fist'); M.sword(q(30, -258), q(98, -214), q(124, -300), -84, 120, 9); });
  F(96, 548, 0.78, 1, { seed: 9 }, (M, q) => { M.sword(q(-14, -262), q(-70, -216), q(-64, -308), -94, 132, 10); M.arm(q(34, -256), q(74, -186), q(8, -202), 'fist'); });
  F(826, 478, 0.56, -1, { seed: 7 }, (M, q) => { M.arm(q(-20, -256), q(-72, -186), q(-6, -200), 'fist'); M.sword(q(30, -258), q(94, -212), q(118, -290), -92, 100, 8); });
  F(940, 514, 0.68, -1, { seed: 12 }, (M, q) => { M.arm(q(-20, -256), q(-72, -186), q(-6, -200), 'fist'); M.sword(q(30, -258), q(96, -212), q(120, -294), -98, 122, 9); });
  F(1046, 560, 0.8, -1, { seed: 15 }, (M, q) => { M.sword(q(-14, -262), q(-68, -216), q(-62, -308), -88, 134, 10); M.arm(q(34, -256), q(74, -186), q(8, -202), 'fist'); });
  const R = W.him(C, { torso: 3, head: 4 }, { at: [398, 730], scale: 1.66 }, { n: { to: [692, 214], len: 1.5, bend: 1 }, f: { to: [742, 520], len: 1.5, bend: 1, grip: 60, maxBend: 90 } });
  V.still(C, () => V.calm(C, () => R.farArm())); V.calm(C, () => R.draw({ far: false, near: false })); V.still(C, () => R.top('n', ['upper', 'fore', 'hand']));
  const a = R.el_n, b = R.wr_n, T = Q4.cordWind(C, a, b, 40, 5, { w: 14, t0: 0.24, t1: 0.84 });
  // the tail: off the lowest turn, taut to the other fist, its end hanging out below
  const e = T[0].q[4], g = R.wr_f; U.ropeLine(C, [e, [(e[0] + g[0]) / 2, (e[1] + g[1]) / 2 + 5], g], 13); U.ropeLine(C, [g, [g[0] + 10, g[1] + 34], [g[0] + 4, g[1] + 84]], 13); V.still(C, () => R.top('f', ['hand']));
  for (const t of [0.36, 0.7]) { const p = [e[0] + (g[0] - e[0]) * t, e[1] + (g[1] - e[1]) * t + 4]; W.ironSpike(C, p, -50, 24, 5.4); W.ironSpike(C, p, 130, 24, 5.4); X.line(C, [[p[0] - 8, p[1] - 6], [p[0] + 8, p[1] + 6]], 19, '#22170c'); X.line(C, [[p[0] - 7, p[1] - 6], [p[0] + 7, p[1] + 5]], 13, '#a8895c'); }
  // a barb knotted into each turn, its point down in the arm; the blood it draws
  T.forEach((t, i) => { const s = [-0.45, 0.35, -0.1, 0.5, -0.5][i], p = t.at(s); { const l = [64, 92, 58, 78, 50][i], u = [(a[0] - b[0]) / Math.hypot(a[0] - b[0], a[1] - b[1]), (a[1] - b[1]) / Math.hypot(a[0] - b[0], a[1] - b[1])], K1 = [0, 0.25, 0.5, 0.75, 1].map((z, j) => [p[0] + 2 + u[0] * l * z + (j % 2 ? 1.6 : -1.2) * (j && j < 4 ? 1 : 0), p[1] + 6 + u[1] * l * z]); F6.trickle(C, K1, 4.2, i * 3 + 2); } W.ironSpike(C, p, -90 + s * 70, 26, 5.6); W.ironSpike(C, p, 90 + s * 40, 15, 5.2, { wet: 0.7 }); X.line(C, [[p[0] - 7, p[1] - 3], [p[0] + 7, p[1] + 3]], 20, '#22170c'); X.line(C, [[p[0] - 6, p[1] - 3], [p[0] + 6, p[1] + 2]], 14, '#93744a'); X.line(C, [[p[0] - 1, p[1] - 8], [p[0] + 2, p[1] + 7]], 2.4, '#2c1d0e'); X.line(C, [[p[0] - 4, p[1] - 7], [p[0] + 5, p[1] - 4]], 3, '#f0dcae', 0.8); });
  return C.svg();
};
