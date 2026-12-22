'use strict';
// Confessional (pv-b1, 2026-12-22; id pv_iron_collar). A dim church. In an oak confessional the Pursuivant sits in profile, hat on, his ear toward the pierced screen, quill on the open book -> beyond the screen a foe has come in by itself and leans close: eyes at the holes, finger ends through them -> what it says comes through as green breath and settles on his page as writing that still glows.
// Its side stands open: no door, a curtain drawn back. Anchor: the breath from the screen to the page. Layers: nave, panelled back -> foe's side, foe, curtain -> screen, fingers -> him -> desk, book, breath -> fist, quill.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_iron_collar', { land: [560, 260] }), G = Z.confessional(C), lit = '#ffd8a0', gr = '#8fe8c0', { P, H, c } = G; G.back(); Z.taperLit(C, [548, 250], 48, 19, { glow: 240 });
  // the penitent's side: its own back wall in the green light, the curtain drawn back at the right
  { const a = P(1.36, 0, 2.3), b = P(3.4, 2.2, 2.3); C.raw(`<rect x="${a[0]}" y="-10" width="700" height="640" fill="${Z.rg(C, [930, 220], 460, [[0, '#8ce0b8'], [0.5, '#3c7c66'], [1, '#08110f']])}"/>`); for (let i = 0; i < 9; i++) X.line(C, [[620 + i * 66, -10], [620 + i * 66, 640]], 4, '#0a1a16', 0.8); }
  const M = Y.foe(C, [[1044, 800], [1038, 660], [1008, 510], [936, 396], [858, 330]], 1.24, -1, { L: [900, 120], lit: gr, eyes: 'none', seed: 5, head: -6, glow: 0.2 });
  G.screen();
  // its eyes at two holes, and finger ends hooked through two more
  for (const [i, j, k] of [[1, 1, 1.35], [2, 1, 1.2]]) { const p = H(i, j); PV.halo(C, p, 60, 0.9, '#ffd890'); C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${10 * k}" ry="${12.5 * k}" fill="#fff4c8"/>`); }
  Z.fingerHook(C, H(1, 2), 1.25, 2, { a: 8 }); Z.fingerHook(C, H(0, 2), 1.4, 2, { a: 8 });
  Z.drawnCurtain(C, [1030, 1180, -20], [1112, 300], 640, { side: 1, lite: '#b8d0a0' });
  const s = 0.95, o = { at: [312, 514], scale: s }, R = Z.him(C, { torso: 12, head: 8, thigh_n: -78, thigh_f: -82, shin_n: 80, shin_f: 84 }, o, { n: [532, 392], f: [436, 436] }, { lit }); R.put();
  // the desk and the book
  const q = [[430, 488], [900, 500], [760, 428], [396, 424]]; X.body(C, 'M' + q.map(p => p.join(',')).join('L') + 'Z', { col: '#8a5c38', dark: '#1a0f08', lite: '#ffd49a', w: 5 }); PV.fbar(C, [[426, 498], [660, 504], [902, 510]], 26, { pal: Z.WD, t: 9, grain: 8 });
  const B = Z.book3(C, [562, 482], [122, 3], [-6, -98], [0, -20], {}); for (const sd of [-1, 1]) Z.script(C, (u, v) => B(sd, sd > 0 ? u : 1 - u, v), { rows: 6, h: 0.05, u0: 0.12, u1: 0.9, v0: 0.08, v1: 0.92, step: 0.022, col: sd > 0 ? '#0c6a4c' : '#3a2414', glow: sd > 0 ? '#7fffd0' : null, seed: 4 + sd });
  // the breath, out at the holes beside its mouth, down on to the page
  for (const [p, e, w] of [[H(3, 1), [608, 404], 8], [H(2, 2), [640, 430], 11], [H(3, 2), [664, 450], 8]]) PV.steamJet(C, [p, [p[0] - 34, p[1] - 6], [(p[0] + e[0]) / 2 - 24, (p[1] + e[1]) / 2 - 26], [e[0] + 8, e[1] - 34], e], w, w * 2.2, { op: 0.8, col: '#a8ffdc', cool: '#3ca880', hot: '#e8fff4', seed: 3 + w, licks: [[0.35, 44, -18], [0.6, 40, -10]] });
  PV.halo(C, [650, 430], 90, 0.4, '#7fffd0');
  const g = R.fistAt('n'); Y.plume(C, [g[0] + 4, g[1] + 4], -112, 128, 13, '#f0e8d4', { seed: 5 }); X.line(C, [[574, 432], [g[0] + 4, g[1] + 4]], 5, '#2a1c12'); X.line(C, [[572, 431], [g[0] + 2, g[1] + 4]], 2, '#f0e8d4'); R.over(['forearm_n', 'hand_n']); R.over(['hand_f']);
  return C.svg();
};
