'use strict';
// Confessional (pv-b1, 2026-12-22; id pv_iron_collar). A dim church. In an oak confessional the Pursuivant sits in profile, hat on, his ear toward the pierced screen, quill on the open book -> beyond the screen a foe has come in by itself and leans close: eyes at the holes, finger ends through them -> what it says comes through as green breath and settles on his page as writing that still glows.
// Its side stands open: no door, a curtain drawn back. Anchor: the breath from the screen to the page. Layers: nave, panelled back -> foe's side, foe, curtain -> screen, fingers -> him -> desk, book, breath -> fist, quill.
const K = require('../r2kit'), P9 = require('../parts_pvz'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_iron_collar', { land: [560, 260] }), G = Z.confessional(C), lit = '#ffd8a0', gr = '#8fe8c0', { P, H, c } = G; G.back(); Z.taperLit(C, [548, 250], 48, 19, { glow: 240 });
  // the penitent's side: its own back wall in the green light, the curtain drawn back at the right
  { const a = P(1.36, 0, 2.3), b = P(3.4, 2.2, 2.3); C.raw(`<rect x="${a[0]}" y="-10" width="700" height="640" fill="${Z.rg(C, [930, 220], 460, [[0, '#8ce0b8'], [0.5, '#3c7c66'], [1, '#08110f']])}"/>`); for (let i = 0; i < 9; i++) X.line(C, [[620 + i * 66, -10], [620 + i * 66, 640]], 4, '#0a1a16', 0.8); }
  const M = Y.foe(C, [[1044, 800], [1038, 660], [1008, 510], [936, 396], [858, 330]], 1.24, -1, { L: [900, 120], lit: gr, eyes: 'none', seed: 5, head: -6, glow: 0.2 });
  G.screen();
  // its eyes at two holes, and finger ends hooked through two more
  for (const [i, j, k] of [[1, 1, 1.35], [2, 1, 1.2]]) { const p = H(i, j); PV.halo(C, p, 60, 0.9, '#ffd890'); C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${10 * k}" ry="${12.5 * k}" fill="#fff4c8"/>`); }
  P9.slatGrip(C, H(0, 2), H(1, 2), 1.15);
  Z.drawnCurtain(C, [1030, 1180, -20], [1112, 300], 640, { side: 1, lite: '#b8d0a0' });
  const SP = [[418, 300], [462, 296], [462, 366], [440, 372], [426, 364]]; // a stray point of his sleeve behind the forearm
  const s = 0.95, o = { at: [312, 514], scale: s }, R = Z.him(C, { torso: 12, head: 8, thigh_n: -78, thigh_f: -82, shin_n: 80, shin_f: 84 }, o, { n: [526, 424], f: [520, 556] }, { lit, cut: { 22: SP, 21: SP } }); R.put();
  // the desk, and the book lying on it turned to HIM: foot toward him, head toward the screen, spine running away from him; his right page is the one nearer us
  const q = [[424, 530], [914, 548], [762, 426], [366, 416]]; X.body(C, 'M' + q.map(p => p.join(',')).join('L') + 'Z', { col: '#8a5c38', dark: '#1a0f08', lite: '#ffd49a', w: 5 }); Z.grain(C, [q[3], q[2], q[1], q[0]], 9, { seed: 6, op: 0.3 }); PV.fbar(C, [[420, 541], [660, 549], [916, 558]], 26, { pal: Z.WD, t: 9, grain: 8 });
  C.raw(`<path d="M430,520L690,528L700,540L440,534Z" fill="#000" opacity="0.6" filter="url(#soft)"/>`);
  const B = Z.book3(C, [438, 470], [27, 49], [226, -6], [-3, -24], { bow: 0.95, th: 0.5 }), Lp = (u, v) => B(-1, 1 - u, v), Rp = (u, v) => B(1, u, v);   // u along a line as he reads it (far to near), v from the head to the foot
  { const gt = [0, 0.33, 0.66, 1].map(v => B(1, 0, v)); X.line(C, gt, 22, '#3a2410', 0.55, 'filter="url(#soft)"'); X.line(C, gt, 6, '#1c0f06'); X.line(C, gt.map(p => [p[0] + 3, p[1] + 9]), 3, '#fff6d8', 0.8); }
  const row = (M, v0, v1, n, green, u1 = 0.92) => Z.script(C, M, { rows: n, u0: 0.14, u1, v0, v1, h: 0.03, step: 0.05, w: 2.1, ragged: 0.1, seed: n + Math.round(v0 * 90) + (green ? 3 : 0), col: green ? '#0a7a54' : '#3a2414', glow: green ? '#7fffd0' : null });
  row(Lp, 0.05, 0.42, 5, true); row(Lp, 0.42, 0.62, 3, false); row(Rp, 0.05, 0.53, 6, true); row(Rp, 0.53, 0.62, 1, true, 0.5);
  const nib = Rp(0.5, 0.58); PV.log('pv_iron_collar', JSON.stringify(nib));
  // the breath, out at the holes beside its mouth, down on to the head of the page
  for (const [p, e, w] of [[H(3, 1), [600, 446], 8], [H(2, 2), [632, 466], 11], [H(3, 2), [650, 486], 8]]) PV.steamJet(C, [p, [p[0] - 34, p[1] - 6], [(p[0] + e[0]) / 2 - 14, (p[1] + e[1]) / 2 - 30], [e[0] + 8, e[1] - 34], e], w, w * 2.2, { op: 0.8, col: '#a8ffdc', cool: '#3ca880', hot: '#e8fff4', seed: 3 + w, licks: [[0.35, 44, -18], [0.6, 40, -10]] });
  PV.halo(C, [622, 470], 80, 0.45, '#7fffd0');
  const g = R.fistAt('n'); Z.quillPen(C, nib, [g[0] + 4, g[1] + 4], 112, 13, { ink: '#0a5a40', sw: 6 }); C.raw(`<ellipse cx="${f(g[0])}" cy="${f(g[1] + 20)}" rx="34" ry="8" fill="#2a1a0c" opacity="0.5" filter="url(#soft)"/>`); P9.bare(C, () => R.over(['forearm_n', 'hand_n']));
  return C.svg();
};
