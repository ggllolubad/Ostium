'use strict';
// Void Glimpse (OA, 2026-12-22). A farmhouse passage by lamplight. She has pulled open the little larder door in its wall -> behind it no shelves, only deep black full of stars -> its cold light falls on the foe that has just leaned in to look; its axe sinks.
// Anchor: the opening. Layers: wall, floor -> opening -> foe -> door leaf -> her, fingers over the leaf's edge.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), Y = require('../parts_x2'), U = require('../parts_du2'), F5 = require('../parts_fix5'), Q = require('../parts_or4'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK } = Q.T;
const F5b = (C, p, h) => { const [x, y] = p, w = h * 0.42; body(C, S([[x - w * 0.55, y - h], [x + w * 0.55, y - h], [x + w * 0.5, y - h * 0.84], [x + w * 0.95, y - h * 0.62], [x + w * 0.8, y - 2], [x, y], [x - w * 0.8, y - 2], [x - w * 0.95, y - h * 0.62], [x - w * 0.5, y - h * 0.84]], 0.6), { col: '#9a6a48', dark: '#2c140a', lite: '#e8dcff', w: 4, r: 5, sh: [-4, 2] }); body(C, S([[x - w * 0.6, y - h - 5], [x + w * 0.6, y - h - 5], [x + w * 0.66, y - h * 0.86], [x - w * 0.66, y - h * 0.86]], 0.4), { col: '#e4d8bc', dark: '#5a4c38', lite: '#fff', w: 3.4, r: 3 }); };
module.exports = () => {
  const C = hy.card('or_void_glimpse', { land: [590, 260] }), r = rng(8), cold = '#c9bcff';
  U.plaster(C, { L: [60, 170], R: 1000, col: [176, 138, 96], fy: 540, seed: 6, dark: 0.2, cracks: 8 });
  // flags, their far joint softened into the wall's foot
  path(C, 'M-10,536H1130V640H-10Z', lg(C, [[0, '#2a2018'], [0.4, '#5c4836'], [1, '#3c2e22']], 0, 536, 0, 640)); for (const [y, n, o] of [[560, 9, 0], [590, 7, 60]]) { line(C, [[-10, y], [560, y + 1], [1130, y]], 2.4, '#140d08', 0.8); for (let i = 0; i <= n; i++) { const x = -40 + o + i * 1240 / n; line(C, [[x + (560 - x) * 0.05, y - 24], [x, y + (y > 580 ? 30 : 0)]], 2.2, '#140d08', 0.7); } } line(C, [[-10, 590], [1130, 592]], 2.4, '#140d08', 0.7); path(C, 'M-10,526H1130V552H-10Z', '#0c0805', `opacity="0.65" ${SOFT}`);
  // skirting stones, wall posts, the beam with its hooks
  for (const x of [22, 1060]) PV.fbar(C, [[x, -20], [x + 3, 270], [x, 545]], [22, 23, 24], { pal: PV.PAL ? PV.PAL.wood : { base: '#5a3c26', dark: '#1c1009', lite: '#94704c', edge: '#d8ac74' }, t: 9, grain: 8, seed: x });
  PV.fbar(C, [[-20, 26], [560, 22], [1140, 28]], [24, 25, 24], { pal: { base: '#553823', dark: '#180d07', lite: '#94704c', edge: '#e0b47c' }, t: 9, grain: 14, seed: 4 });
  const hang = (x, y) => { line(C, [[x, 44], [x + 1, y]], 5, INK); line(C, [[x, 44], [x + 1, y]], 2.4, '#b8a078'); };
  hang(396, 58); F5.ham(C, [396, 88], 66, -1); hang(956, 74); F5.ham(C, [958, 122], 96, -1);
  for (const [x, n] of [[1024, 5]]) { hang(x, 70); for (let i = 0; i < n; i++) body(C, S([[x - 12, 70 + i * 22], [x - 2, 60 + i * 22], [x + 12, 68 + i * 22], [x + 14, 82 + i * 22], [x, 92 + i * 22], [x - 14, 84 + i * 22]]), { col: i % 2 ? '#c8a878' : '#b88c60', dark: '#2c1a0c', lite: '#fff0c8', w: 3.4, r: 5, sh: [4, 3] }); }
  require('../parts_bw6').hornLantern(C, [58, 96], 1.15);
  // copper pans on their nails
  for (const [x, y, R] of [[968, 292, 42], [1016, 388, 34]]) { line(C, [[x + 2, y - R - 46], [x + 1, y - R * 0.6]], 12, INK); line(C, [[x + 2, y - R - 46], [x + 1, y - R * 0.6]], 7, '#8a5228'); C.raw(`<circle cx="${x + 2}" cy="${y - R - 46}" r="6" fill="none" stroke="${INK}" stroke-width="6"/><circle cx="${x + 2}" cy="${y - R - 46}" r="6" fill="none" stroke="#a8683a" stroke-width="2.6"/>`); body(C, S(Array.from({ length: 18 }, (_, i) => [x + Math.cos(i * 0.349) * R, y + Math.sin(i * 0.349) * R * 0.98])), { col: '#b4683a', dark: '#35150a', lite: '#ffd8a0', w: 4.4, r: 12, sh: [-6, 7], inside: () => { C.raw(`<circle cx="${x}" cy="${y}" r="${R * 0.76}" fill="none" stroke="#5c2a14" stroke-width="3" opacity="0.8"/>`); line(C, [[x - R * 0.5, y + R * 0.1], [x - R * 0.36, y - R * 0.36], [x, y - R * 0.55]], 5, '#ffe8c0', 0.65); } }); }
  // the larder: a timber frame let into the wall, the dark behind it
  const O0 = [474, 676, 128, 404]; C.raw(`<rect x="440" y="94" width="270" height="346" fill="#000" opacity="0.45" ${SOFT}/>`);
  PV.halo(C, [580, 262], 330, 0.75, '#8c78ff');
  const wd = { pal: { base: '#6e4c30', dark: '#1e1109', lite: '#a88058', edge: '#e4d4ff' }, t: 7, grain: 6 };
  for (const [a, b] of [[[462, 112], [462, 428]], [[690, 112], [690, 428]], [[446, 114], [706, 114]]]) PV.fbar(C, [a, U.L2(a, b, 0.5), b], [15, 15, 15], { ...wd, seed: a[0] });
  Q.starDark(C, `M${O0[0]},${O0[2]}H${O0[1]}V${O0[3]}H${O0[0]}Z`, [O0[0], O0[2], O0[1], O0[3]], { seed: 12, n: 130 });
  clip(C, `M${O0[0]},${O0[2]}H${O0[1]}V${O0[3]}H${O0[0]}Z`, () => { path(C, `M${O0[0]},${O0[3]}h202l-22,-20h-160Z`, '#8470b8', 'opacity="0.55"'); path(C, `M${O0[1]},${O0[2]}v276l-22,-20v-242Z`, '#5c4c8c', 'opacity="0.5"'); for (const [x0, y0, x1, y1] of [[496, 384, 654, 384], [654, 142, 654, 384]]) line(C, [[x0, y0], [x1, y1]], 2, '#e8e0ff', 0.7); });
  // what is left of the larder: two snapped shelf ends, a jar on one; a loaf and a board drifting off into the deep
  clip(C, `M${O0[0]},${O0[2]}H${O0[1]}V${O0[3]}H${O0[0]}Z`, () => { const sh = q => { body(C, PL(q), { col: '#7a5636', dark: '#1e1109', lite: '#e8dcff', w: 4, r: 4, sh: [0, -3] }); };
    sh([[660, 214], [612, 214], [604, 219], [614, 222], [607, 228], [660, 228]]); sh([[470, 300], [524, 300], [516, 305], [530, 308], [518, 314], [470, 314]]);
    F5b(C, [636, 214], 46); body(C, S([[478, 300], [478, 276], [498, 268], [514, 280], [514, 300]], 0.5), { col: '#d8b058', dark: '#4a300c', lite: '#fff0c0', w: 4, r: 5 });
    C.g('translate(560,196) rotate(-28)', C2 => body(C2, S([[-26, 6], [-22, -9], [0, -15], [22, -9], [26, 6], [0, 11]]), { col: '#b07c48', dark: '#3a200c', lite: '#f0e0ff', w: 4, r: 5, inside: () => { for (const x of [-10, 2, 13]) line(C2, [[x - 3, -11], [x + 3, 1]], 2.6, '#f0d8b0', 0.8); } })); C.g('translate(574,342) rotate(24)', C2 => body(C2, PL([[-30, -5], [22, -5], [30, -1], [20, 5], [-30, 5]]), { col: '#6a4a30', dark: '#1e1109', lite: '#e0d0ff', w: 3.4, r: 3 })); });
  PV.fbar(C, [[438, 418], [575, 420], [714, 418]], [17, 17, 17], { ...wd, seed: 9 });
  // the light it gives: on the floor and the wall
  path(C, 'M480,420L300,640H920L676,420Z', lg(C, [[0, '#a894ff', 0.34], [1, '#a894ff', 0.05]], 0, 420, 0, 640), SOFT);
  // the foe, leaning in
  const M = Y.foe(C, [[884, 604], [886, 496], [868, 402], [824, 316], [776, 266]], 1.0, -1, { L: [560, 262], lit: cold, eyes: 'wide', seed: 5, head: -14, rimW: 4.4, glow: 0.42, near: { sh: [784, 334], el: [764, 436], wr: [692, 424], hand: 'open', drop: 0 } });
  Q.foeAxe(C, M, [876, 330], [1004, 392], [1050, 466], 1.0, 82, 76, { W: 62, sd: 1, back: 70, rim: '#d8a468' });
  // her
  const o = { at: [164, 328], scale: 0.93, torso: 5, head: 3, lit: { dx: -6, dy: 4, rim: cold } }, R = Q.seer(C, o, { n: { to: [348, 250], hand: 'hook', a: 6 }, f: { to: [304, 322], hand: 'fist', a: 30, dir: [0.3, 1] } });
  // far fist: the larder's key on its ring
  const keys = () => { const g = [312, 306]; for (const [w, c] of [[8, INK], [4, '#c0a060']]) C.raw(`<circle cx="${g[0] + 4}" cy="${g[1] + 26}" r="22" fill="none" stroke="${c}" stroke-width="${w}"/>`); for (const [a, l] of [[78, 50], [108, 44]]) { const t = a * Math.PI / 180, b = [g[0] + 4 + Math.cos(t) * 22, g[1] + 26 + Math.sin(t) * 22], e = [b[0] + Math.cos(t) * l, b[1] + Math.sin(t) * l], n = [-Math.sin(t), Math.cos(t)]; for (const [w, c] of [[10, INK], [5, '#a8acb0']]) { line(C, [b, e], w, c); line(C, [e, [e[0] - n[0] * 12, e[1] - n[1] * 12]], w, c); line(C, [U.L2(b, e, 0.78), [U.L2(b, e, 0.78)[0] - n[0] * 10, U.L2(b, e, 0.78)[1] - n[1] * 10]], w, c); } } }; R.draw(); keys(); K.lit(C, () => R.over('f', ['index']), { dx: 1, dy: 1, rim: '#8a7c70' });
  // the door leaf, swung out on its hinges toward her
  const q = [[352, 100], [470, 126], [470, 408], [352, 446]], P = (u, v) => U.L2(U.L2(q[0], q[1], u), U.L2(q[3], q[2], u), v);
  path(C, PL([[352, 446], [470, 408], [474, 430], [360, 480]]), '#000', `opacity="0.4" ${SOFT}`);
  body(C, PL([[340, 100], [352, 100], [352, 446], [340, 443]]), { col: '#3a2415', dark: '#120a05', lite: '#ffc880', w: 4, r: 4 });
  body(C, PL(q), { col: '#8a6240', dark: '#1e1109', lite: '#e8dcff', w: 5, r: 12, sh: [-8, 6], inside: () => { for (const u of [0.27, 0.52, 0.77]) { line(C, [P(u, 0), P(u, 1)], 4, '#1e1109'); line(C, [P(u + 0.025, 0), P(u + 0.025, 1)], 1.8, '#c8a884', 0.6); } for (let i = 0; i < 16; i++) { const u = r(), v = r() * 0.8; line(C, [P(u, v), P(u + 0.01, v + 0.08), P(u, v + 0.16)], 1.6, '#3a2414', 0.7); } for (const v of [0.16, 0.8]) { path(C, PL([P(0.04, v), P(0.98, v), P(0.98, v + 0.09), P(0.04, v + 0.09)]), '#75502f', `stroke="${INK}" stroke-width="3.4"`); for (const u of [0.14, 0.4, 0.64, 0.88]) { const p = P(u, v + 0.045); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="3.4" fill="#2c2622" stroke="#d8c8b0" stroke-width="1.2"/>`); } } } });
  K.lit(C, () => R.over('n', ['index', 'middle', 'ring', 'little']), { dx: 1, dy: 1, rim: '#8a7c70' });
  return C.svg();
};
