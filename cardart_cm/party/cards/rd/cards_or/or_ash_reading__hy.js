'use strict';
// Ash Reading (OS, 2026-12-23). A castle's yard at first grey light. The night watch's iron brazier has been knocked over, its short bent legs in the air -> its ash has run out of its mouth across the flags in a loose heap that thins to dust, a few specks still alive in it ->
// the Oracle kneels at it, a hand on the stone to hold herself, and draws in the ash with a bone stylus: an eye, its upper lid just being closed -> she reads what is coming in it.
// Anchor: the stylus's point, on the lid's inner corner. Layers: yard -> brazier -> ash, embers -> the eye -> her -> stylus -> her near hand.
const { K, PV, Q, hy, f, INK, line, body, path, S, clip, rng, rg, lg, SOFT, D2, castleWard, looseAsh, under, LOG, P2 } = require('../parts_ors');
module.exports = () => {
  const OZ = require('../parts_orz'), C = hy.card('or_ash_reading', { land: [700, 380] }), r = rng(5), lit = '#ffe8d0'; castleWard(C);
  // the brazier on its side, its mouth to us and to the left
  const iron = { col: '#5c5a62', dark: '#121218', lite: '#e8dcd8', w: 5, r: 11 }, pal = { base: '#54525c', dark: '#121218', lite: '#a8a4ac', edge: '#f0e4dc' }, M = [904, 408], A = -14, Z = (x, y) => [M[0] + x * Math.cos(A * D2) - y * Math.sin(A * D2), M[1] + x * Math.sin(A * D2) + y * Math.cos(A * D2)];
  under(C, 960, 506, 150, 16, 0.7);
  const leg = (q, w) => OZ.bowLeg(C, q.map(p => Z(...p)), w);
  leg([[74, -52], [112, -80], [152, -96], [190, -98]], 6.5);
  body(C, S([Z(-14, -92), Z(30, -90), Z(78, -66), Z(104, -26), Z(108, 14), Z(86, 58), Z(40, 86), Z(-8, 92)], 0.75), { ...iron, r: 18, sh: [-9, -10], inside: () => { for (const x of [26, 66]) line(C, [Z(x, -96), Z(x + 13, 0), Z(x, 96)], 7, '#26262e', 0.8); for (const x of [26, 66]) for (const y of [-60, -20, 22, 58]) { const p = Z(x + 11 - Math.abs(y) * 0.12, y); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="4.4" fill="#8c8890" stroke="${INK}" stroke-width="2"/>`); } } });
  leg([[96, 8], [138, 14], [176, 10], [210, -4]], 7.5); leg([[74, 62], [110, 92], [146, 112], [180, 120]], 7.5);
  const el = (a, b) => S(Array.from({ length: 26 }, (_, i) => { const t = i / 26 * 6.2832; return Z(-10 + Math.cos(t) * a, Math.sin(t) * b); }), 0.9); path(C, el(40, 96), '#8c8890', `stroke="${INK}" stroke-width="5"`); path(C, el(31, 84), rg(C, [[0, '#ff9c40'], [0.3, '#a8441c'], [0.75, '#2c1a1c'], [1, '#141016']], Z(-4, 50), 110), `stroke="${INK}" stroke-width="3.4"`);
  // the ash: heaped where it fell out of the mouth, run out from there in a thin drift toward her
  const hg = x => 62 * Math.exp(-Math.pow((x - 872) / 74, 2)) + 9 * Math.exp(-Math.pow((x - 740) / 90, 2)) + 3; looseAsh(C, [[448, 560, 566], [500, 538, 582], [580, 520, 594], [700, 512, 598], [800, 508, 592], [880, 506, 576], [936, 508, 560], [966, 522, 536]], hg);
  // more of it still sliding over the dish's lip
  { let g = ''; for (let i = 0; i < 260; i++) { const t = r(), x = 896 - t * 20 + (r() - 0.5) * (18 + t * 26), y = 446 + t * 28 + (r() - 0.5) * 12; g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.8 + r() * 1.8)}" fill="${['#dadce0', '#8c8e96', '#5c5e66'][i % 3]}"/>`; } C.raw(g); }
  for (let i = 0; i < 13; i++) { const x = 800 + r() * 130, y = 500 + r() * 66; body(C, S([[x - 6, y], [x - 1, y - 5], [x + 6, y - 2], [x + 5, y + 4], [x - 3, y + 4]], 0.4), { col: '#34323a', dark: '#0c0c10', lite: '#8c8890', w: 2, r: 2 }); }
  for (const [x, y, k] of [[866, 478, 6], [894, 500, 5], [838, 512, 4], [908, 528, 6], [872, 546, 4], [812, 540, 3.4]]) { PV.halo(C, [x, y], 26, 0.8, '#ff8030'); C.raw(`<circle cx="${x}" cy="${y}" r="${k}" fill="#ff9a3c"/><circle cx="${x}" cy="${y - 1}" r="${k * 0.5}" fill="#ffe0a0"/>`); }
  // the eye scraped in it: the bare dark stone at the bottom of each groove, the ash pushed up in small ridges on both sides
  const E = [672, 554], ridge = (q, w, o) => { const c = PV.curve(q, Math.round(q.length * 7)); let g = '', h = ''; c.forEach((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; for (const s of [-1, 1]) { const k = 2.2 + r() * 3.2, x = p[0] + n[0] * s * (w * 0.62 + r() * 3), y = p[1] + n[1] * s * (w * 0.5 + r() * 2.4); g += `<ellipse cx="${f(x + 1)}" cy="${f(y + 2)}" rx="${f(k * 1.3)}" ry="${f(k * 0.8)}" fill="#4a4c54"/>`; h += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(k * 1.2)}" ry="${f(k * 0.75)}" fill="${r() < 0.6 ? '#c8cad0' : '#e8eaee'}"/>`; } }); C.raw(g + h); line(C, q, w, '#1c1c24', o); line(C, q.map(p => [p[0] + 1, p[1] + w * 0.2]), w * 0.4, '#3c3a40', 0.9); }, lid = (s, t1 = 1) => Array.from({ length: 12 }, (_, i) => { const t = i / 11 * t1; return [E[0] + 108 - 216 * t, E[1] + s * 25 * Math.sin(Math.PI * t)]; });
  ridge(lid(1), 7, 1); ridge(lid(-1, 0.97), 7, 1); ridge(Array.from({ length: 14 }, (_, i) => { const t = i / 13 * 6.2832; return [E[0] + Math.cos(t) * 25, E[1] + Math.sin(t) * 13]; }), 5.5, 1); C.raw(`<ellipse cx="${E[0]}" cy="${E[1]}" rx="8" ry="5" fill="#18181e"/>`);
  // her, kneeling
  const tip = [E[0] - 102, E[1] - 6], ta = 66 * D2, g = [tip[0] - Math.cos(ta) * 74, tip[1] - Math.sin(ta) * 74], lt = { dx: -5, dy: 5, rim: lit }; under(C, 290, 582, 200, 15, 0.6);
  const R = Q.seer(C, { at: [268, 392], scale: 1.3, kneel: 1, torso: 30, head: 14, lit: lt }, { n: { to: g, hand: 'pinch', abs: 24, dir: [-0.3, 1] }, f: { to: [452, 566], hand: 'flat', abs: 30, dir: [1, 0] } }); LOG(`ash g ${P2(g)} nS ${P2(R.n.S)} nE ${P2(R.n.E)} fS ${P2(R.f.S)} fE ${P2(R.f.E)}`);
  const u = [Math.cos(ta), Math.sin(ta)], P = (s, o) => [tip[0] - u[0] * s - u[1] * o, tip[1] - u[1] * s + u[0] * o];
  R.draw({ mid: () => body(C, S([P(0, 0), P(18, -4), P(90, -5.5), P(150, -6), P(172, -10), P(188, -7), P(188, 7), P(172, 10), P(150, 6), P(90, 5.5), P(18, 4)], 0.4), { col: '#e8dcc0', dark: '#6c5c44', lite: '#ffffff', w: 4, r: 3, sh: [2, 2] }) });
  body(C, S([[tip[0] + 2, tip[1] + 5], [tip[0] + 10, tip[1] - 3], [tip[0] + 20, tip[1] + 1], [tip[0] + 18, tip[1] + 8]], 0.7), { col: '#a8aab0', dark: '#4c4e56', lite: '#fff', w: 2, r: 3 });
  void K; return C.svg();
};
