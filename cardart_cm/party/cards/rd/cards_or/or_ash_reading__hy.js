'use strict';
// Ash Reading (OS, 2026-12-23). A castle's yard at first grey light. The night watch's iron brazier has been knocked over, its short bent legs in the air -> its ash has run out of its mouth across the flags in a low soft drift, a few specks still alive in it ->
// the Oracle kneels at it, a hand on the stone to hold herself, and draws in the ash with a bone stylus: an eye, its upper lid just being closed -> she reads what is coming in it.
// Anchor: the stylus's point, on the lid's inner corner. Layers: yard -> brazier -> ash, embers -> the eye -> her -> stylus -> her near hand.
const { K, PV, Q, hy, f, INK, line, body, path, S, clip, rng, rg, lg, SOFT, D2, castleWard, under, LOG, P2 } = require('../parts_ors');
module.exports = () => {
  const C = hy.card('or_ash_reading', { land: [700, 380] }), r = rng(5), lit = '#ffe8d0'; castleWard(C);
  // the brazier on its side, its mouth to us and to the left
  const iron = { col: '#5c5a62', dark: '#121218', lite: '#e8dcd8', w: 5, r: 11 }, pal = { base: '#54525c', dark: '#121218', lite: '#a8a4ac', edge: '#f0e4dc' }, M = [904, 408], A = -14, Z = (x, y) => [M[0] + x * Math.cos(A * D2) - y * Math.sin(A * D2), M[1] + x * Math.sin(A * D2) + y * Math.cos(A * D2)];
  under(C, 960, 506, 150, 16, 0.7);
  const leg = (q, w) => { PV.fbar(C, q.map(p => Z(...p)), [w * 1.2, w, w * 0.9, w * 0.9], { pal, t: 3, seed: 4 }); const e = Z(...q[3]), d = Z(...q[2]), a = Math.atan2(e[1] - d[1], e[0] - d[0]), n = (x, y) => [e[0] + Math.cos(a) * x - Math.sin(a) * y, e[1] + Math.sin(a) * x + Math.cos(a) * y]; body(C, S([n(-8, -10), n(4, -15), n(12, -13), n(12, 13), n(4, 15), n(-8, 10)], 0.5), { ...iron, w: 4, r: 4 }); };
  leg([[88, -40], [128, -66], [140, -92], [170, -104]], 7.5);
  body(C, S([Z(-14, -92), Z(30, -90), Z(78, -66), Z(104, -26), Z(108, 14), Z(86, 58), Z(40, 86), Z(-8, 92)], 0.75), { ...iron, r: 18, sh: [-9, -10], inside: () => { for (const x of [26, 66]) line(C, [Z(x, -96), Z(x + 13, 0), Z(x, 96)], 7, '#26262e', 0.8); for (const x of [26, 66]) for (const y of [-60, -20, 22, 58]) { const p = Z(x + 11 - Math.abs(y) * 0.12, y); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="4.4" fill="#8c8890" stroke="${INK}" stroke-width="2"/>`); } } });
  leg([[96, 20], [142, 22], [158, 0], [192, 4]], 8.5); leg([[70, 66], [106, 86], [136, 82], [164, 92]], 8.5);
  const el = (a, b) => S(Array.from({ length: 26 }, (_, i) => { const t = i / 26 * 6.2832; return Z(-10 + Math.cos(t) * a, Math.sin(t) * b); }), 0.9); path(C, el(40, 96), '#8c8890', `stroke="${INK}" stroke-width="5"`); path(C, el(31, 84), rg(C, [[0, '#ff9c40'], [0.3, '#a8441c'], [0.75, '#2c1a1c'], [1, '#141016']], Z(-4, 50), 110), `stroke="${INK}" stroke-width="3.4"`);
  // the ash: out of the mouth, a heap there, then a wide low drift toward her
  const top = [[466, 566], [500, 540], [560, 524], [640, 512], [720, 498], [790, 480], [838, 452], [872, 428], [902, 452], [914, 500], [930, 534], [900, 562], [800, 582], [660, 592], [540, 588]], d = S(top, 0.7); C.raw(`<path d="${d}" fill="#000" opacity="0.4" transform="translate(4,8)" ${SOFT}/>`); path(C, d, lg(C, [[0, '#a4a6ac'], [0.5, '#8c8e94'], [1, '#6a6c74']], 0, 430, 0, 592), 'stroke="#33343c" stroke-width="3"');
  clip(C, d, () => { for (const [a, b, e, o] of [[[600, 540], [740, 518], [860, 470], 26], [[520, 560], [700, 560], [900, 530], 22]]) { line(C, [a, b, e], o, '#c4c6ca', 0.4, SOFT); line(C, [[a[0], a[1] + 34], [b[0], b[1] + 40], [e[0], e[1] + 44]], o, '#4c4e58', 0.4, SOFT); } let g = ''; for (let i = 0; i < 2600; i++) { const x = 460 + r() * 480, y = 420 + r() * 180; g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.7 + r() * r() * 2.2)}" fill="${['#d4d6da', '#4c4e56', '#74767e', '#b0b2b8'][Math.floor(r() * 4)]}" opacity="${f(0.4 + r() * 0.5)}"/>`; } C.raw(g);
    for (let i = 0; i < 16; i++) { const x = 780 + r() * 130, y = 470 + r() * 90; body(C, S([[x - 6, y], [x - 1, y - 5], [x + 6, y - 2], [x + 5, y + 4], [x - 3, y + 4]], 0.4), { col: '#34323a', dark: '#0c0c10', lite: '#8c8890', w: 2, r: 2 }); }
    for (const [x, y, k] of [[846, 484, 6], [878, 512, 5], [816, 512, 4], [890, 470, 6], [860, 540, 4], [786, 540, 3.4]]) { PV.halo(C, [x, y], 26, 0.8, '#ff8030'); C.raw(`<circle cx="${x}" cy="${y}" r="${k}" fill="#ff9a3c"/><circle cx="${x}" cy="${y - 1}" r="${k * 0.5}" fill="#ffe0a0"/>`); } });
  // the eye cut in it: a groove, dark, its far lip lit, crumbs pushed out
  const E = [672, 552], gr = (q, w) => { line(C, q.map(p => [p[0], p[1] - w * 0.55]), w * 0.6, '#dcdee2', 0.9); line(C, q, w, '#26262e'); line(C, q.map(p => [p[0], p[1] + w * 0.6]), w * 0.4, '#c4c6cc', 0.8); }, lid = (s, t1 = 1) => Array.from({ length: 12 }, (_, i) => { const t = i / 11 * t1; return [E[0] + 108 - 216 * t, E[1] + s * 25 * Math.sin(Math.PI * t)]; });
  gr(lid(1), 8); gr(lid(-1, 0.97), 8); gr(Array.from({ length: 22 }, (_, i) => { const t = i / 21 * 6.2832; return [E[0] + Math.cos(t) * 25, E[1] + Math.sin(t) * 13]; }), 6.5); C.raw(`<ellipse cx="${E[0]}" cy="${E[1]}" rx="8" ry="5" fill="#18181e"/>`);
  // her, kneeling
  const tip = [E[0] - 102, E[1] - 6], ta = 66 * D2, g = [tip[0] - Math.cos(ta) * 74, tip[1] - Math.sin(ta) * 74], lt = { dx: -5, dy: 5, rim: lit }; under(C, 290, 582, 200, 15, 0.6);
  const R = Q.seer(C, { at: [268, 392], scale: 1.3, kneel: 1, torso: 30, head: 14, lit: lt }, { n: { to: g, hand: 'pinch', abs: 24, dir: [-0.3, 1] }, f: { to: [452, 566], hand: 'flat', abs: 30, dir: [1, 0] } }); LOG(`ash g ${P2(g)} nS ${P2(R.n.S)} nE ${P2(R.n.E)} fS ${P2(R.f.S)} fE ${P2(R.f.E)}`);
  const u = [Math.cos(ta), Math.sin(ta)], P = (s, o) => [tip[0] - u[0] * s - u[1] * o, tip[1] - u[1] * s + u[0] * o];
  R.draw({ mid: () => body(C, S([P(0, 0), P(18, -4), P(90, -5.5), P(150, -6), P(172, -10), P(188, -7), P(188, 7), P(172, 10), P(150, 6), P(90, 5.5), P(18, 4)], 0.4), { col: '#e8dcc0', dark: '#6c5c44', lite: '#ffffff', w: 4, r: 3, sh: [2, 2] }) });
  body(C, S([[tip[0] + 2, tip[1] + 5], [tip[0] + 10, tip[1] - 3], [tip[0] + 20, tip[1] + 1], [tip[0] + 18, tip[1] + 8]], 0.7), { col: '#a8aab0', dark: '#4c4e56', lite: '#fff', w: 2, r: 3 });
  void K; return C.svg();
};
