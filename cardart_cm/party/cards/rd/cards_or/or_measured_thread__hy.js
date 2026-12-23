'use strict';
// Fate's Skein (OC, 2026-12-23). A kitchen garden at evening. The Billman holds out both hands with a thick red hank over them, patient as a grandson -> the yarn runs across to her -> she winds it into a ball; three finished balls shine on the wall between them.
// Anchor: the hank between the hands. Layers: sky, cottage, garden wall, beds -> him, hank -> his hands -> her, ball -> the low wall in front with the three balls.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B6 = require('../parts_bm6'), Q = require('../parts_or4'), V = require('../parts_or5'), G = require('../parts_or6'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T, { dir, add, mul, sub, frame } = G.T6;
module.exports = () => {
  const C = hy.card('or_measured_thread', { land: [600, 330] }), r = rng(5), lit = '#ffd898';
  A2.sky(C, 330, '#6c88a8', '#ffd898'); PV.halo(C, [600, 250], 460, 0.95, '#ffe0a0'); C.raw('<circle cx="600" cy="262" r="42" fill="#ffe49c"/>');
  for (const [x, y, w] of [[300, 70, 230], [820, 50, 250], [560, 130, 220], [1040, 150, 160]]) for (const [k, c] of [[1, '#b08c94'], [0.62, '#ffe0b0']]) C.raw(`<ellipse cx="${f(x + (1 - k) * 80)}" cy="${f(y + (1 - k) * 12)}" rx="${f(w * k)}" ry="${f(12 * k)}" fill="${c}" opacity="0.6" ${SOFT}/>`);
  path(C, S([[-20, 300], [180, 276], [420, 300], [600, 288], [800, 304], [1140, 270], [1140, 400], [-20, 400]], 0.7), '#a89c84', 'stroke="#6c604c" stroke-width="2"');
  const st = { col: '#a08c70', dark: '#3c2c20', lite: '#ffe4b0', w: 4, r: 8 };
  // a cottage in its field beyond the wall, its foot hidden by it; a hedge, an old tree
  C.g('translate(6,36)', () => {
  C.raw(`<path d="${S([[118, 176], [126, 140], [112, 108], [134, 76], [128, 40], [146, 44], [152, 80], [134, 112], [146, 142], [136, 178]])}" fill="#e8d0b8" opacity="0.4" ${SOFT}/>`); body(C, PL([[36, 320], [36, 256], [206, 256], [206, 320]]), { ...st, col: '#c8b090' }); body(C, PL([[112, 212], [112, 172], [140, 172], [140, 212]]), { ...st, r: 4 }); body(C, S([[16, 262], [62, 196], [180, 194], [226, 260], [170, 268], [120, 264], [70, 268]], 0.3), { col: '#a88450', dark: '#3c2812', lite: '#ffe8a8', w: 4.4, r: 8, inside: () => { for (let i = 0; i < 26; i++) line(C, [[66 + i * 4.6, 194], [22 + i * 8, 266]], 2, i % 2 ? '#6c4c24' : '#d8b470', 0.7); } }); body(C, PL([[84, 278], [112, 278], [112, 304], [84, 304]]), { col: '#ffd070', dark: '#c87830', lite: '#fff8d0', w: 4, r: 4 }); line(C, [[98, 278], [98, 304]], 3, INK);
  });
  { const r3 = rng(7); for (let i = 0; i < 46; i++) { const x = i < 30 ? 214 + i * 7 + r3() * 8 : -10 + (i - 30) * 3.4, y = 318 - r3() * (i < 30 ? 20 : 26); C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(10 + r3() * 8)}" ry="${f(9 + r3() * 7)}" fill="${['#7c8450', '#646c40', '#949c60'][i % 3]}" stroke="#38401f" stroke-width="1.6"/>`); } }
  // the garden wall, a bean row and cabbages this side of it
  body(C, 'M-20,330H1140V424H-20Z', { ...st, inside: () => G.masonry(C, (a, b) => [a, b], -20, 1140, 426, 326, { h: 25, bw: 52, col: ['#a4907a', '#94806a', '#b49e84', '#8a765e'], joint: '#443424', lite: '#ffe8bc', seed: 5, w: 3 }) }); body(C, 'M-20,318H1140V334H-20Z', { ...st, col: '#b8a488', r: 4 }); V.tufts(C, [[-10, 322], [560, 320], [1130, 322]], 60, 12, { seed: 5, w: 2 });
  path(C, 'M-10,422H1130V640H-10Z', lg(C, [[0, '#7c6440'], [1, '#4c3824']], 0, 422, 0, 612)); for (let i = 0; i < 160; i++) { const x = r() * 1120, y = 428 + r() * 110; C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(2 + r() * 5)}" ry="${f(1.4 + r() * 2)}" fill="${i % 2 ? '#a48458' : '#3c2a18'}" opacity="0.7"/>`); }
  for (const [x, h, s] of [[20, 250, 3], [1100, 250, 5], [60, 240, 6], [1060, 236, 8]]) G.beanPole(C, x, 470, h, { seed: s });
  for (const [x, y, R] of [[470, 452, 25], [540, 444, 22], [606, 450, 25], [676, 446, 23], [742, 454, 25], [500, 492, 32], [588, 498, 33], [680, 494, 32]]) B2.cabbage(C, [x, y], R, Math.round(x));
  // him
  const A1 = [462, 398], B1 = [572, 284], P = BM.man(C, { at: [226, 526], scale: 1.2, pose: { torso: 2, head: 8 }, lit, dx: -5, noBill: true, free: { n: A1, f: B1 }, open: { n: -14, f: -14 } }); P.put();
  const sx = -14, a1 = [A1[0] + sx, A1[1]], b1 = [B1[0] + 4, B1[1]];
  // the hank stretched over his two hands: behind the far one, across the back of the near one, its lower side slack
  const N = [[596, 326], [606, 296], [598, 266], [572, 250], [542, 282], [512, 326], [480, 362], [464, 384], [464, 410], [478, 432], [510, 444], [552, 426], [582, 380], [596, 326], [606, 296]]; void a1; void b1;
  G.skein(C, N.slice(0, 5), 9, 27, { seed: 5 }); G.skein(C, N.slice(9), 9, 27, { seed: 5 }); P.over(['arm_f', 'fist_f']); G.skein(C, N.slice(3, 9), 9, 27, { seed: 5 });
  P.over(['arm_n', 'spaulder', 'fist_n']); G.skein(C, N.slice(6, 11), 9, 27, { seed: 5 });
  // her, winding
  const bl = [756, 326], hw = [702, 282], o = { at: [898, 506], scale: 1.18, mirror: true, torso: 4, head: 6, lit: { dx: 5, dy: 3, rim: lit } }, R0 = Q.seer(C, o, { n: { to: [776, 372], hand: 'cup', a: -10 }, f: { to: hw, hand: 'pinch', a: 0, dir: [0.3, 1] } });
  G.yarn6(C, [[590, 262], [612, 276], [640, 290], [672, 290], hw], 7); R0.wrap(() => { R0.arm('f'); R0.body(); R0.arm('n'); }); G.woolBall(C, bl, 46, { seed: 6 });
  clip(C, S(V.ell(bl, 47, 47, 30)) + 'M690,268H726V304H690Z', () => G.yarn6(C, [add(hw, [2, 0]), [722, 284], [748, 284], [776, 296], [796, 320], [806, 350]], 7));
  // the low wall in front, the finished balls
  body(C, 'M-20,556H1140V650H-20Z', { ...st, col: '#94806a', inside: () => G.masonry(C, (a, b) => [a, b], -20, 1140, 650, 556, { h: 40, bw: 120, col: ['#94806a', '#84705a', '#a48e76'], joint: '#3c2c1c', lite: '#ffe0b0', seed: 8, w: 3.6 }) }); body(C, S([[-20, 534], [300, 530], [600, 534], [900, 530], [1140, 534], [1140, 560], [-20, 560]], 0.4), { ...st, col: '#c0a888', r: 6 });
  for (const [x, R, s] of [[574, 33, 3], [654, 35, 7], [736, 32, 11]]) { V.under(C, x, 544, R * 1.1, 7, 0.55); G.woolBall(C, [x, 543 - R], R, { seed: s, shine: 1 }); }
  return C.svg();
};
