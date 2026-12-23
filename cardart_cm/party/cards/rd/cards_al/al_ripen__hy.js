'use strict';
// Ripen, "Overripe" (repair 2026-12-21). An orchard at evening, windfalls rotting in the grass. Seen from behind the biggest foe: on its shoulder
// one huge boil, the skin drawn tight, veined, yellow at the head. He drives a long lancet into the head of it -> it bursts -> and what was in it
// spatters the two foes either side, one throwing up its arms, one turning its face away.
// Layers: orchard -> the two foes -> him -> big foe from behind, boil -> burst -> lancet -> fists -> windfalls near us.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M4 = require('../parts_al4'), A5 = require('../parts_al5'), Y = require('../parts_fxf'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_ripen', { land: [560, 260] }), L = [420, 60], lit = '#f4e4a8', r = PV.rng11(6), PS = { body: '#b8a83c', lite: '#fdf6b8', deep: '#4a3e10' }, PB = { body: '#b8a83c', core: '#fdf6b8', shade: '#4a3e10' };
  A.orchard(C, {});
  const F1 = { spine: [[500, 560], [506, 480], [500, 400], [474, 330], [444, 304]], k: 0.7, face: 1, head: -22, L, lit, eyes: 'wide', seed: 5, glow: 0.26, near: { el: [548, 300], wr: [532, 206], hand: 'open', sh: [494, 360] }, far: { el: [430, 430], wr: [404, 490], hand: 'open', sh: [464, 356] } }, F2 = { spine: [[1010, 600], [1018, 510], [1026, 420], [1048, 346], [1076, 318]], k: 0.78, face: 1, head: 30, L, lit, eyes: 'shut', seed: 12, glow: 0.26, near: { el: [972, 330], wr: [1004, 250], hand: 'open', sh: [1026, 376] }, far: { el: [1122, 440], wr: [1138, 520], hand: 'open', sh: [1062, 372] } };
  C.raw('<g transform="translate(56,0)">'); PV.cloak(C, F1); C.raw('</g>'); PV.cloak(C, F2);
  const F = { spine: [[726, 800], [728, 650], [724, 520], [716, 410], [726, 356]], k: 1.3, face: 1, head: 14, eyes: 'wide', L, lit, seed: 8, glow: 0.3 }, bp = [690, 486], BR = 84, SW = { s: [-140, 0.42], tilt: -24, rim: lit, PS }, hd = [bp[0] + Math.cos(-140 / 57.3) * BR * 0.42, bp[1] + Math.sin(-140 / 57.3) * BR * 0.42 * 0.86];
  // him, in close, his weight behind it
  const u = [0.93, 0.37], P = t => [hd[0] - u[0] * t, hd[1] - u[1] * t], o = { at: [190, 424], scale: 1.12, hide: ['flask', 'apron'] }, ga = Math.atan2(u[1], u[0]) * 57.3, R = M4.man(C, { torso: 20, head: -4, thigh_n: 18, thigh_f: -34, shin_f: 22 }, { ...o, fore: [1, 1.3], lit: { dx: 7, dy: 4, rim: lit } }, { n: { to: P(262), grip: ga }, f: { to: P(166), grip: ga, front: true } }); R.put();
  // the big one: hood, shoulders, its arm thrown up; the swelling stands out under the robe on its near shoulder and has split at the point of the lancet
  const M = PV.cloak(C, F);
  Y.ripeSwell(C, bp, BR, { ...SW, part: 'back' });
  A5.foeArm(C, M, M.at(23, 0.66), [882, 512], [886, 398], 1.0, { hand: 'open', r: [38, 31, 21] });
  Y.thickSpray(C, hd, [[-170, 230, 14], [-140, 270, 17], [-108, 240, 15], [-30, 250, 16]], { ...PS, g: 80, seed: 7, along: [22, -10] });
  { const q = PV.rng11(21), n = [], ey = [[790, 300], [822, 316], [462, 266], [462, 284]]; for (let i = 0; i < 80; i++) { const a = (-184 + 190 * q()) / 57.3, d = 34 + Math.pow(q(), 0.8) * 230, x = hd[0] + Math.cos(a) * d, y = hd[1] + Math.sin(a) * d * 0.82 + d * d * 0.0011; if (ey.every(e => Math.hypot(e[0] - x, e[1] - y) > 32)) n.push([x, y, 1.4 + Math.pow(q(), 2.6) * 11 * (1.15 - d / 300), a + d * 0.0012, 1.3 + q() * 0.8]); } A.gobs(C, n, PS); }
  // the lancet, its blade in the head of the boil
  { const n2 = [-u[1], u[0]], Q = (t, w) => { const p = P(t); return [p[0] + n2[0] * w, p[1] + n2[1] * w]; }, D = q => 'M' + q.map(p => p.map(f).join(',')).join('L') + 'Z'; A.tube(C, [P(292), P(200), P(110)], 15, 13, { col: '#6a4a2c', dark: '#1c1008', lite: '#d8b080', w: 3 }); A.tube(C, [P(112), P(94)], 20, 16, { col: '#a8843c', dark: '#2a1c08', lite: '#f8e0a0', w: 3 }); C.raw(`<path d="${D([Q(96, -7), Q(40, -10), Q(-14, 0), Q(40, 9), Q(96, 7)])}" fill="#8e989c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="${D([Q(94, -5), Q(40, -8), Q(-10, 0), Q(92, 0)])}" fill="#e8eef0"/>`); }
  Y.ripeSwell(C, bp, BR, { ...SW, part: 'front' });
  // what has landed on the two of them
  C.raw('<g transform="translate(56,0)">'); A.meltRopes(C, [{ p: [500, 394], L: 60, w: 26 }, { p: [518, 398], L: 38, w: 18 }, { p: [482, 396], L: 34, w: 18 }], { col: PS.body, rim: PS.deep, lite: PS.lite, seed: 5, lw: 1.6, join: smooth([[466, 394], [472, 376], [490, 380], [502, 373], [516, 377], [534, 384], [526, 400], [512, 402], [498, 410], [480, 402]], true, 0.9) }); C.raw('</g>'); A.meltRopes(C, [{ p: [1006, 400], L: 84, w: 32 }, { p: [1030, 404], L: 50, w: 24 }, { p: [984, 398], L: 46, w: 20 }], { col: PS.body, rim: PS.deep, lite: PS.lite, seed: 8, lw: 1.6, join: smooth([[964, 396], [978, 378], [998, 374], [1016, 366], [1036, 374], [1056, 382], [1046, 398], [1028, 406], [1010, 416], [988, 406]], true, 1) });

  R.put({ arms: true });
  for (const [x, y, z, k] of [[60, 584, 24, 0.5], [330, 596, 20, 0], [420, 580, 15, 0.45], [474, 600, 22, 0.4], [1040, 590, 24, 0.5], [1090, 576, 15, 0]]) A.windfall(C, [x, y], z, { rot: k, seed: x }); PV.grassFront(C, { seed: 6, edge: [[-20, 612], [300, 616], [620, 618], [1140, 612]], n: 110, lit: '#d8d088', dark: '#1c2010', h: 30 });
  return C.svg();
};
