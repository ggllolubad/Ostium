'use strict';
// Ripen, "Overripe" (repair 2026-12-21). An orchard at evening, windfalls rotting in the grass. Seen from behind the biggest foe: on its shoulder
// one huge boil, the skin drawn tight, veined, yellow at the head. He drives a long lancet into the head of it -> it bursts -> and what was in it
// spatters the two foes either side, one throwing up its arms, one turning its face away.
// Layers: orchard -> the two foes -> him -> big foe from behind, boil -> burst -> lancet -> fists -> windfalls near us.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_ripen', { land: [560, 260] }), L = [420, 60], lit = '#f4e4a8', r = PV.rng11(6), PS = { body: '#b8a83c', lite: '#fdf6b8', deep: '#4a3e10' }, PB = { body: '#b8a83c', core: '#fdf6b8', shade: '#4a3e10' };
  A.orchard(C, {});
  const F1 = { spine: [[500, 560], [506, 480], [500, 400], [474, 330], [444, 304]], k: 0.7, face: 1, head: -22, L, lit, eyes: 'wide', seed: 5, glow: 0.26, near: { el: [548, 300], wr: [532, 206], hand: 'open', sh: [494, 360] }, far: { el: [430, 430], wr: [404, 490], hand: 'open', sh: [464, 356] } }, F2 = { spine: [[968, 600], [976, 510], [984, 420], [1006, 346], [1034, 318]], k: 0.78, face: 1, head: 30, L, lit, eyes: 'shut', seed: 12, glow: 0.26, near: { el: [930, 330], wr: [962, 250], hand: 'open', sh: [984, 376] }, far: { el: [1080, 440], wr: [1096, 520], hand: 'open', sh: [1020, 372] } };
  PV.cloak(C, F1); PV.cloak(C, F2);
  const F = { spine: [[716, 900], [716, 730], [712, 580], [708, 456], [722, 396]], k: 1.58, face: 1, head: 6, rear: true, L, lit, seed: 8, glow: 0.3, near: { el: [890, 640], wr: [930, 760], hand: null, sh: [806, 524] }, far: { el: [560, 640], wr: [520, 760], hand: null, sh: [620, 540] } }, M = PV.cloakAt(C, F), bp = [606, 470], n = [-0.52, -0.854], BR = 104, hd = [bp[0] + n[0] * BR * 0.84, bp[1] + n[1] * BR * 0.84];
  // him, in close, his weight behind it
  const u = [0.93, 0.37], P = t => [hd[0] - u[0] * t, hd[1] - u[1] * t], o = { at: [156, 440], scale: 1.12, hide: ['flask', 'apron'] }, R = A.fig(C, { torso: 20, head: -4, thigh_n: 18, thigh_f: -34, shin_f: 22 }, o, { n: P(178), f: P(244) }); PV.log('al_ripen', `hd ${hd.map(Math.round)} dn ${R.dn} df ${R.df}`); K.lit(C, () => R.draw(), { dx: 7 });
  PV.cloak(C, F); A.boil(C, bp, BR, n, { seed: 5 }); for (const [x, y, R1, a] of [[560, 548, 17, -50], [676, 520, 14, 10], [640, 566, 10, 0], [604, 588, 13, -20]]) A.blister(C, [x, y], R1, { a, col: '#6a3a2c', lite: '#d0a868', dark: '#1c0c0a', gloss: 0.5 });
  // the burst: out of the head, up and to either side
  PV.halo(C, hd, 110, 0.6, '#f0e070'); [[-152, 190, 13, 0.05], [-122, 260, 17, 0.075], [-96, 230, 14, 0.09], [-70, 330, 19, 0.07], [-46, 390, 17, 0.06], [-24, 210, 12, 0.07]].forEach(([a, l, z, g0], i) => A.gobArc(C, [hd[0] + (i - 2.5) * 5, hd[1] + 2], a, l, z, Object.assign({ seed: 5 + i * 4, g0 }, PS))); A.gobs(C, [[hd[0] - 4, hd[1] - 4, 25, -1.4, 1.1], [hd[0] + 18, hd[1] - 14, 15, -0.7, 1.3], [hd[0] - 22, hd[1] - 14, 14, -2.3, 1.3], [hd[0] + 4, hd[1] - 30, 11, -1.4, 1.5]], PS);
  // the lancet, its blade in the head of the boil
  { const n2 = [-u[1], u[0]], Q = (t, w) => { const p = P(t); return [p[0] + n2[0] * w, p[1] + n2[1] * w]; }, D = q => 'M' + q.map(p => p.map(f).join(',')).join('L') + 'Z'; A.tube(C, [P(292), P(200), P(110)], 15, 13, { col: '#6a4a2c', dark: '#1c1008', lite: '#d8b080', w: 3 }); A.tube(C, [P(112), P(94)], 20, 16, { col: '#a8843c', dark: '#2a1c08', lite: '#f8e0a0', w: 3 }); C.raw(`<path d="${D([Q(96, -7), Q(40, -10), Q(-14, 0), Q(40, 9), Q(96, 7)])}" fill="#8e989c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="${D([Q(94, -5), Q(40, -8), Q(-10, 0), Q(92, 0)])}" fill="#e8eef0"/>`); }
  // what has landed on the two of them
  A.meltRopes(C, [{ p: [500, 394], L: 60, w: 26 }, { p: [518, 398], L: 38, w: 18 }, { p: [482, 396], L: 34, w: 18 }], { col: PS.body, rim: PS.deep, lite: PS.lite, seed: 5, lw: 1.6, join: smooth([[466, 394], [472, 376], [490, 380], [502, 364], [516, 376], [534, 384], [526, 400], [512, 402], [498, 410], [480, 402]], true, 0.9) }); A.meltRopes(C, [{ p: [964, 400], L: 84, w: 32 }, { p: [988, 404], L: 50, w: 24 }, { p: [942, 398], L: 46, w: 20 }], { col: PS.body, rim: PS.deep, lite: PS.lite, seed: 8, lw: 1.6, join: smooth([[924, 398], [936, 374], [956, 380], [970, 356], [990, 372], [1016, 376], [1004, 398], [986, 404], [968, 418], [946, 406]], true, 0.9) });
  A.meltRopes(C, [{ p: [hd[0] + 6, hd[1] + 14], L: 74, w: 24, dx: -4 }, { p: [hd[0] - 12, hd[1] + 22], L: 110, w: 26, dx: -14 }, { p: [hd[0] + 34, hd[1] + 12], L: 48, w: 20, dx: 4 }], { col: PS.body, rim: PS.deep, lite: PS.lite, seed: 3, lw: 1.6 });
  R.top(['hand_f', 'hand_n']);
  for (const [x, y, z, k] of [[60, 584, 24, 0.5], [330, 596, 20, 0], [420, 580, 15, 0.45], [474, 600, 22, 0.4], [1040, 590, 24, 0.5], [1090, 576, 15, 0]]) A.windfall(C, [x, y], z, { rot: k, seed: x }); PV.grassFront(C, { seed: 6, edge: [[-20, 612], [300, 616], [620, 618], [1140, 612]], n: 110, lit: '#d8d088', dark: '#1c2010', h: 30 });
  return C.svg();
};
